import { Board, totalSeconds } from "@/lib/board";

// Like the timeline in an editing app: each clip's width is its share of the video,
// and the red line marks the target length.
export default function Timeline({ board }: { board: Board }) {
  const scale = Math.max(totalSeconds(board), board.target_seconds) || 1;
  const pct = (seconds: number) => `${(seconds / scale) * 100}%`;
  const ticks = Array.from({ length: Math.floor(scale / 5) + 1 }, (_, i) => i * 5);

  return (
    <div className="timeline">
      <div className="ruler" aria-hidden>
        {ticks.map((t) => (
          <span key={t} style={{ left: pct(t) }}>{t}s</span>
        ))}
      </div>
      <div className="track">
        {board.shots.map((s, i) => (
          <div
            key={s.id}
            className={"clip" + (s.locked ? " locked" : "")}
            style={{ width: pct(s.seconds) }}
            title={`${i + 1}. ${s.action} (${s.seconds}s)`}
          >
            {i + 1}
          </div>
        ))}
        <div className="target" style={{ left: pct(board.target_seconds) }} />
      </div>
    </div>
  );
}
