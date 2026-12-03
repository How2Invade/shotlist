"""The AI director: a Pydantic AI agent that plans shoots on the shared board."""

import os

from ag_ui.core import EventType, StateSnapshotEvent
from dotenv import load_dotenv
from pydantic_ai import Agent, RunContext
from pydantic_ai.models.fallback import FallbackModel
from pydantic_ai.ui import StateDeps

from state import Board

load_dotenv()  # puts GOOGLE_API_KEY from .env into the environment

# free Gemini models get busy, so if one fails or is slow the next one in line answers
model = FallbackModel(
    "google:gemini-3.5-flash-lite",
    "google:gemini-3.6-flash",
    "google:gemini-3.8-flash",
    "google:gemini-3.1-flash-lite",
)

director = Agent(
    os.getenv("MODEL") or model,
    # StateDeps[Board] means every run gets the current board (sent by the website) as ctx.deps.state
    deps_type=StateDeps[Board],
    # fail fast instead of waiting on a busy model, and skip "thinking" since this task is simple
    model_settings={"timeout": 30, "max_retries": 0, "thinking": False},
)


@director.instructions
def instructions(ctx: RunContext[StateDeps[Board]]) -> str:
    # runs on every message, so the AI always sees the latest board including my manual edits
    return f"""
You are a director of photography helping a creator plan a short video shoot.

Rules:
- To create or change the storyboard, call `update_board` with the FULL board.
- Build on the current board. The user may have edited it by hand, respect that.
- Shots with "locked": true are final. Keep them exactly as they are.
- Make the shot lengths add up to target_seconds.
- After updating, reply in one or two short sentences. Do not list the shots in chat.

Current board:
{ctx.deps.state.model_dump_json(indent=2)}
"""


@director.tool
def update_board(ctx: RunContext[StateDeps[Board]], board: Board) -> StateSnapshotEvent:
    """Replace the storyboard shown to the user."""
    # the prompt asks the AI not to touch locked shots, but this makes sure of it:
    # whatever the AI sends, my locked version of a shot wins
    locked = {s.id: s for s in ctx.deps.state.shots if s.locked}
    board.shots = [locked.pop(s.id, s) for s in board.shots] + list(locked.values())

    ctx.deps.state = board
    # a state snapshot is the AG-UI event that tells the website "here is the new board"
    return StateSnapshotEvent(type=EventType.STATE_SNAPSHOT, snapshot=board.model_dump())
