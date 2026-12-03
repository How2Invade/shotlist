"""The storyboard data. The website and the agent both read and write this exact shape."""

from pydantic import BaseModel, Field


class Shot(BaseModel):
    # the descriptions are not just docs, Gemini reads them to know how to fill each field
    id: str = Field(description='Short unique id like "s1". Keep the ids of existing shots.')
    shot: str = Field(description="Shot size, e.g. Wide, Medium, Close-up, Insert, POV")
    action: str = Field(description="What happens in frame, one short line")
    seconds: float = Field(description="Length of the shot in seconds")
    camera: str = Field(description='Movement and lens, e.g. "Handheld, 35mm"')
    audio: str = Field(default="", description="Music beat, voiceover or sound cue")
    locked: bool = Field(default=False, description="Set by the user. Never change locked shots.")


class Board(BaseModel):
    title: str = ""
    target_seconds: int = 30
    shots: list[Shot] = []
