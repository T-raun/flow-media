from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.schemas import GenerateStreamRequest
from app.services.media_payload import PayloadError, build_upstream_request
from app.services.stream_proxy import proxy_stream

app = FastAPI(title='Flow Media Demo Backend')

app.add_middleware(
    CORSMiddleware,
    allow_origins=['http://127.0.0.1:5173', 'http://localhost:5173'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)


@app.get('/health')
async def health() -> dict:
    return {'status': 'ok'}


@app.post('/api/generate/stream')
async def generate_stream(payload: GenerateStreamRequest):
    try:
        upstream_request = build_upstream_request(payload)
    except PayloadError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error

    return await proxy_stream(upstream_request)
