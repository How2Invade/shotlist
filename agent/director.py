"""The AI director: a Pydantic AI agent that plans shoots on the shared board."""

import os

from pydantic_ai import Agent, RunContext
from pydantic_ai.ui import StateDeps

from state import Board

# StateDeps[Board] means every run gets the current board (sent by the website) as ctx.deps.state
director = Agent(
    os.getenv("MODEL", "google-gla:gemini-flash-latest"),
    deps_type=StateDeps[Board],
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
