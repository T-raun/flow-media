from __future__ import annotations

import os

from dotenv import load_dotenv

from app.schemas import GenerateMode, GenerateStreamRequest

load_dotenv()


class PayloadError(ValueError):
    pass


MODE_IMAGE_LIMITS = {
    GenerateMode.image_text: (0, 1),
    GenerateMode.video_text: (0, 0),
    GenerateMode.video_frames: (1, 2),
    GenerateMode.video_multi: (2, 3),
}

UPSTREAM_BASE_URL = os.getenv('UPSTREAM_BASE_URL', 'http://23.138.148.5:8000').rstrip('/')
UPSTREAM_API_KEY = os.getenv('UPSTREAM_API_KEY', 'han1234')
GENERATE_CONTENT_IMAGE_MODEL = os.getenv('GENERATE_CONTENT_IMAGE_MODEL', 'gemini-3.1-flash-image')
OPENAI_COMPAT_URL = f'{UPSTREAM_BASE_URL}/v1/chat/completions'
GENERATE_CONTENT_URL = f'{UPSTREAM_BASE_URL}/models/{GENERATE_CONTENT_IMAGE_MODEL}:generateContent'


def _validate_image_count(payload: GenerateStreamRequest) -> None:
    min_images, max_images = MODE_IMAGE_LIMITS[payload.mode]
    image_count = len(payload.images)

    if image_count < min_images:
        raise PayloadError(f'当前模式至少需要上传 {min_images} 张图片')
    if image_count > max_images:
        raise PayloadError(f'当前模式最多支持上传 {max_images} 张图片')



def _image_item(data_url: str) -> dict:
    return {
        'type': 'image_url',
        'image_url': {
            'url': data_url,
        },
    }



def _extract_data_url_parts(data_url: str) -> tuple[str, str]:
    if not data_url.startswith('data:') or ',' not in data_url:
        raise PayloadError('图片格式错误，需使用 Data URL')

    header, encoded = data_url.split(',', 1)
    mime_type = header[5:].split(';', 1)[0] or 'image/png'
    return mime_type, encoded



def build_messages(payload: GenerateStreamRequest) -> list[dict]:
    if payload.mode in {GenerateMode.image_text, GenerateMode.video_text} and len(payload.images) == 0:
        content: str | list[dict] = payload.prompt
    else:
        content = [{'type': 'text', 'text': payload.prompt}]
        content.extend(_image_item(image) for image in payload.images)

    return [
        {
            'role': 'user',
            'content': content,
        }
    ]



def build_generate_content_request(payload: GenerateStreamRequest) -> dict:
    parts: list[dict] = [{'text': payload.prompt}]
    for image in payload.images:
        mime_type, data = _extract_data_url_parts(image)
        parts.append(
            {
                'inlineData': {
                    'mimeType': mime_type,
                    'data': data,
                }
            }
        )

    return {
        'url': GENERATE_CONTENT_URL,
        'headers': {
            'x-goog-api-key': UPSTREAM_API_KEY,
            'Content-Type': 'application/json',
        },
        'json': {
            'systemInstruction': {
                'parts': [
                    {
                        'text': 'Return an image only.',
                    }
                ]
            },
            'contents': [
                {
                    'role': 'user',
                    'parts': parts,
                }
            ],
            'generationConfig': {
                'responseModalities': ['IMAGE'],
                'imageConfig': {
                    'aspectRatio': '1:1',
                    'imageSize': '1K',
                },
            },
        },
        'stream': False,
        'response_format': 'gemini_image',
    }



def build_openai_compat_request(payload: GenerateStreamRequest) -> dict:
    return {
        'url': OPENAI_COMPAT_URL,
        'headers': {
            'x-goog-api-key': UPSTREAM_API_KEY,
            'Content-Type': 'application/json',
        },
        'json': {
            'model': payload.model,
            'messages': build_messages(payload),
            'stream': True,
        },
        'stream': True,
        'response_format': 'openai_sse',
    }



def build_upstream_request(payload: GenerateStreamRequest) -> dict:
    _validate_image_count(payload)

    if payload.mode is GenerateMode.image_text and payload.model == GENERATE_CONTENT_IMAGE_MODEL:
        return build_generate_content_request(payload)

    return build_openai_compat_request(payload)
