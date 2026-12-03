"""Web server for the director. Run with: uvicorn main:app --port 8000"""

from fastapi import FastAPI, Request
from pydantic_ai.ui import StateDeps
from pydantic_ai.ui.ag_ui import AGUIAdapter

from director import director
from state import Board

app = FastAPI()


@app.post("/")
async def run(request: Request):
    # reads the message + current board from the website, runs the director,
    # and streams AG-UI events (text, tool calls, new board) back
    return await AGUIAdapter.dispatch_request(request, agent=director, deps=StateDeps(Board()))
