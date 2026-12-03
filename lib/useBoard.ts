"use client";
import { useAgent, UseAgentUpdate } from "@copilotkit/react-core/v2";
import { Board, EMPTY_BOARD } from "./board";

// One place to read and write the shared board.
// agent.state is the single source of truth: the AI writes to it through the
// update_board tool, the UI writes to it with setState, and both see the same thing.
export function useBoard() {
  const { agent } = useAgent({
    updates: [UseAgentUpdate.OnStateChanged, UseAgentUpdate.OnRunStatusChanged],
  });

  const board: Board = { ...EMPTY_BOARD, ...(agent.state as Partial<Board>) };
  const setBoard = (next: Board) => agent.setState(next);

  return { board, setBoard, isRunning: agent.isRunning };
}
