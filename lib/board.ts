// Same shape as Board in agent/state.py, so both sides agree on the data.
export type Shot = {
  id: string;
  shot: string;
  action: string;
  seconds: number;
  camera: string;
  audio: string;
  locked: boolean;
};

export type Board = {
  title: string;
  target_seconds: number;
  shots: Shot[];
};

export const EMPTY_BOARD: Board = { title: "", target_seconds: 30, shots: [] };

export const totalSeconds = (b: Board) => b.shots.reduce((sum, s) => sum + (Number(s.seconds) || 0), 0);

export const newShot = (): Shot => ({
  id: "u" + Date.now().toString(36),
  shot: "Medium",
  action: "",
  seconds: 2,
  camera: "Handheld",
  audio: "",
  locked: false,
});
