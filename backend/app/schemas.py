from enum import Enum

from pydantic import BaseModel, Field


class GenerateMode(str, Enum):
    image_text = 'image_text'
    video_text = 'video_text'
    video_frames = 'video_frames'
    video_multi = 'video_multi'


class GenerateStreamRequest(BaseModel):
    mode: GenerateMode
    model: str = Field(..., min_length=1)
    prompt: str = Field(..., min_length=1)
    images: list[str] = Field(default_factory=list)
