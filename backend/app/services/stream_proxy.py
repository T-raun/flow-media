from __future__ import annotations

import json

import httpx
from starlette.responses import StreamingResponse


def _build_error_event(message: str, *, code: str = 'upstream_error', status_code: int = 500, error_type: str = 'server_error') -> bytes:
    payload = {
        'error': {
            'message': message,
            'code': code,
            'type': error_type,
            'status_code': status_code,
        }
    }
    return f"data: {json.dumps(payload, ensure_ascii=False)}\n\n".encode('utf-8')


def _build_text_event(message: str) -> bytes:
    payload = {
        'choices': [
            {
                'delta': {
                    'content': message,
                }
            }
        ]
    }
    return f"data: {json.dumps(payload, ensure_ascii=False)}\n\n".encode('utf-8')


def _build_done_event() -> bytes:
    return b'data: [DONE]\n\n'


def _extract_error_message(raw_text: str, status_code: int) -> str:
    text = raw_text.strip()
    if not text:
        return f'上游接口请求失败，HTTP {status_code}'

    try:
        data = json.loads(text)
    except json.JSONDecodeError:
        return text

    if isinstance(data, dict):
        nested_error = data.get('error')
        if isinstance(nested_error, dict):
            return str(nested_error.get('message') or text)
        if isinstance(nested_error, str) and nested_error:
            return nested_error
        if isinstance(data.get('message'), str) and data['message']:
            return data['message']

    return text


def _extract_gemini_image_data(payload: dict) -> str:
    for candidate in payload.get('candidates', []):
        content = candidate.get('content') or {}
        for part in content.get('parts', []):
            inline_data = part.get('inlineData') or part.get('inline_data')
            if not isinstance(inline_data, dict):
                continue
            mime_type = inline_data.get('mimeType') or inline_data.get('mime_type') or 'image/png'
            data = inline_data.get('data')
            if data:
                return f'data:{mime_type};base64,{data}'
    return ''


async def proxy_stream(upstream_request: dict) -> StreamingResponse:
    client = httpx.AsyncClient(timeout=None)

    async def event_generator():
        try:
            if upstream_request.get('stream'):
                async with client.stream(
                    'POST',
                    upstream_request['url'],
                    headers=upstream_request['headers'],
                    json=upstream_request['json'],
                ) as response:
                    if response.status_code >= 400:
                        body = await response.aread()
                        detail = _extract_error_message(body.decode('utf-8', errors='ignore'), response.status_code)
                        yield _build_error_event(detail, code='generation_failed', status_code=response.status_code)
                        return

                    async for chunk in response.aiter_bytes():
                        if chunk:
                            yield chunk
                    return

            response = await client.post(
                upstream_request['url'],
                headers=upstream_request['headers'],
                json=upstream_request['json'],
            )
            if response.status_code >= 400:
                detail = _extract_error_message(response.text, response.status_code)
                yield _build_error_event(detail, code='generation_failed', status_code=response.status_code)
                return

            payload = response.json()
            if upstream_request.get('response_format') == 'gemini_image':
                final_media_url = _extract_gemini_image_data(payload)
                if not final_media_url:
                    yield _build_error_event('上游未返回图片数据', code='empty_image_result', status_code=502)
                    return
                yield _build_text_event(f'![generated-image]({final_media_url})')
                yield _build_done_event()
                return

            yield _build_error_event('暂不支持的上游响应格式', code='unsupported_response_format', status_code=500)
        except httpx.TimeoutException as error:
            yield _build_error_event(f'上游请求超时：{error}', code='upstream_timeout', status_code=504, error_type='timeout_error')
        except httpx.HTTPError as error:
            yield _build_error_event(f'请求上游失败：{error}', code='upstream_stream_failed', status_code=502)
        finally:
            await client.aclose()

    return StreamingResponse(
        event_generator(),
        media_type='text/event-stream',
        headers={
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
            'X-Accel-Buffering': 'no',
        },
    )
