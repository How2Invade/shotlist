# Shotlist

Plan a video shoot by chatting with an AI director. You and the AI edit the same storyboard.

I shoot and edit videos for brands, and the most annoying part is always pre-production: turning a vague brief like "30 sec reel, moody, handheld" into an actual shot list that adds up to the right length. Then the client says "make it 15 seconds" and you redo everything. So I built the tool I wanted.

**Stack:** Next.js + CopilotKit (frontend), Pydantic AI (agent), AG-UI (the protocol between them).

## What it does

- Describe the shoot in chat. The AI builds a storyboard: shot size, action, length, camera and audio cue for every shot.
- Edit anything on the board yourself: rename the title, rewrite a shot, change its length, drag to reorder, add or delete shots.
- Ask for changes ("cut it to 15 sec", "add slow-mo B-roll"). The AI works from **your edited version**, not the one it last generated.
- **Lock** a shot you love. The AI will not touch it, and the timeline shows it outlined.
- The timeline at the top shows each shot's share of the video and a red line for the target length, so you can see at a glance if you are over or under.
- Cards the AI just changed flash, so you can see what it did without reading the chat.

## How shared state works

```
  You type "30 sec cafe reel"            You edit, lock or drag a shot
              │                                       │
              ▼                                       ▼
 ┌───────────────────────────────────────────────────────────────┐
 │  Website (Next.js + CopilotKit)                               │
 │  Chat on the left, storyboard on the right                    │
 │  Holds the ONE shared board that both sides edit              │
 └───────────────────────────────────────────────────────────────┘
              │  sends: your message + the current board
              ▼
 ┌───────────────────────────────────────────────────────────────┐
 │  Agent (Python + Pydantic AI)                                 │
 │  Reads the board, asks Gemini, calls update_board()           │
 │  Locked shots are restored here, whatever the AI sends        │
 └───────────────────────────────────────────────────────────────┘
              │  sends back: chat reply + the new board (AG-UI events)
              ▼
     The storyboard redraws, and changed cards flash
```

There is one source of truth: the AG-UI agent state (`agent.state`).

1. **UI to AI:** every edit calls `agent.setState(...)`. On the next message the whole board is sent with the request, and Pydantic AI's `AGUIAdapter` loads it into `ctx.deps.state`. The agent's instructions include that board as JSON, so the model always sees the latest version, including manual edits.
2. **AI to UI:** the agent has one tool, `update_board(board)`. It returns a `STATE_SNAPSHOT` event, which CopilotKit applies to `agent.state`, and React re-renders.

## Design decisions

- **One tool that replaces the full board** instead of many small tools (add_shot, move_shot...). The model reasons about the video as a whole (pacing, total length), and one tool is easier to make reliable. Boards are small, so sending the full thing costs very little.
- **Locks are enforced on the server too.** The prompt tells the model not to change locked shots, but prompts are suggestions. `update_board` puts the user's locked version back no matter what the model sends. The UI disables inputs on locked cards, so the rule holds on both sides.
- **The state shape lives in two places on purpose:** `Board` in `agent/state.py` (Pydantic, which also gives the model the schema and descriptions) and `lib/board.ts` (TypeScript). Field descriptions double as instructions for the model.
- **Components are small and dumb.** `useBoard` is the only place that talks to the agent. `Storyboard` owns the edit logic, while `ShotCard` and `Timeline` just render props and report changes.
- **Backup models:** free Gemini models sometimes return 503 ("high demand"). The agent uses Pydantic AI's `FallbackModel`, so if one model is busy the next one answers and the user never sees the error.
- **Agent split into three files:** data (`state.py`), brain (`director.py`) and server (`main.py`). Each one has a single job, so the agent can be tested without the server and swapped without touching the data.
- **Look and feel:** paper-like shot cards, like a printed storyboard, and a timeline borrowed from editing apps, since that is how creators already think about length. One sans-serif typeface, with mono only for numbers. Light and dark themes use the same CSS variable names, so one class on `<html>` switches the whole app and components never need to know which theme is on. Fonts are bundled from npm, so nothing depends on Google Fonts loading.

## Project structure

```
agent/state.py            Shot and Board models (the shared state)
agent/director.py         Pydantic AI agent, its instructions and the update_board tool
agent/main.py             FastAPI server that streams AG-UI events
app/api/copilotkit/...    CopilotKit runtime, forwards to the agent over AG-UI
app/page.tsx              Layout: chat on the left, storyboard on the right
lib/useBoard.ts           Shared state hook (read board, write board, isRunning)
lib/board.ts              Types and helpers
components/Storyboard.tsx Board header, edits, drag to reorder, AI change highlight
components/ShotCard.tsx   One editable shot
components/Timeline.tsx   Length bar
components/ThemeToggle.tsx Light / dark switch, remembered per browser
```

## Run it locally

You need Node 20+, Python 3.11+ and a Gemini API key (free at aistudio.google.com/apikey).

1. Create `agent/.env` with your key:

```
GOOGLE_API_KEY=your_key
```

2. Start the agent:

```bash
cd agent
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m uvicorn main:app --port 8000
```

3. Start the frontend in a new terminal, from the repo root:

```bash
npm install
npm run dev
```

Open http://localhost:3000.

The frontend finds the agent at `http://localhost:8000/` by default. When deploying, set `AGENT_URL` to the agent's public URL. To force a single model, set `MODEL` in `agent/.env`, e.g. `MODEL=google:gemini-3.5-flash-lite`.

## What I would add next

- Stream the board as the model writes it (AG-UI state deltas), so shots appear one by one.
- Export to a PDF call sheet or share link for the crew.
- Undo history for AI edits.
- Reference frames: attach a photo to a shot and let the AI suggest framing.
