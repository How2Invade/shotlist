"use client";
import { useEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { useBoard } from "@/lib/useBoard";
import { Shot, newShot, totalSeconds } from "@/lib/board";
import Timeline from "./Timeline";
import ShotCard from "./ShotCard";

export default function Storyboard() {
  const { board, setBoard, isRunning } = useBoard();
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const fresh = useAiChanges(board.shots, isRunning);

  // every edit makes a new board and hands it to setBoard, so the AI sees it on the next message
  const setShots = (shots: Shot[]) => setBoard({ ...board, shots });
  const editShot = (i: number, patch: Partial<Shot>) =>
    setShots(board.shots.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const removeShot = (i: number) => setShots(board.shots.filter((_, j) => j !== i));
  const moveShot = (from: number, to: number) => {
    const shots = [...board.shots];
    shots.splice(to, 0, shots.splice(from, 1)[0]);
    setShots(shots);
  };

  const total = totalSeconds(board);
  const onTarget = Math.abs(total - board.target_seconds) <= 1;

  return (
    <section className="board">
      <header className="board-head">
        <input
          className="title"
          aria-label="Shoot title"
          placeholder="Untitled shoot"
          value={board.title}
          onChange={(e) => setBoard({ ...board, title: e.target.value })}
        />
        <div className="meta">
          {isRunning && <span className="working">Directing</span>}
          <span className={onTarget ? "ok" : "warn"}>{total.toFixed(1)}s</span>
          <span className="dim">of</span>
          <input
            type="number"
            min={5}
            aria-label="Target length in seconds"
            value={board.target_seconds}
            onChange={(e) => setBoard({ ...board, target_seconds: Number(e.target.value) })}
          />
          <span className="dim">s</span>
        </div>
      </header>

      <Timeline board={board} />

      {board.shots.length === 0 ? (
        <div className="empty">
          <p className="big">Nothing on the board yet</p>
          <p>Tell the director what you are shooting, or add the first shot yourself.</p>
        </div>
      ) : (
        <ol className="shots">
          {board.shots.map((s, i) => (
            <ShotCard
              key={s.id}
              shot={s}
              index={i}
              fresh={fresh.has(s.id)}
              onChange={(patch) => editShot(i, patch)}
              onRemove={() => removeShot(i)}
              onDragStart={() => setDragFrom(i)}
              onDrop={() => dragFrom !== null && moveShot(dragFrom, i)}
            />
          ))}
        </ol>
      )}

      <button className="add" onClick={() => setShots([...board.shots, newShot()])}>
        <Plus size={15} /> Add shot
      </button>

      <footer className="credit">
        Made by Meet Mangaonkar ·{" "}
        <a href="https://github.com/How2Invade" target="_blank" rel="noreferrer">GitHub</a> ·{" "}
        <a href="https://meetmangaonkar.me" target="_blank" rel="noreferrer">Portfolio</a>
      </footer>
    </section>
  );
}

// Returns the ids of shots the AI just added or changed, so those cards can flash.
// Only counts changes that happen while the AI is running, not my own typing.
function useAiChanges(shots: Shot[], isRunning: boolean) {
  const prev = useRef(new Map<string, string>());
  const timer = useRef<number>(undefined);
  const [fresh, setFresh] = useState(new Set<string>());

  useEffect(() => {
    const now = new Map(shots.map((s) => [s.id, JSON.stringify(s)]));
    const changed = shots.filter((s) => prev.current.get(s.id) !== now.get(s.id)).map((s) => s.id);
    prev.current = now;

    if (isRunning && changed.length) {
      setFresh(new Set(changed));
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setFresh(new Set()), 1500);
    }
  }, [shots, isRunning]);

  return fresh;
}
