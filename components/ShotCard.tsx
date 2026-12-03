import { GripVertical, Lock, LockOpen, Music, Trash2, Video } from "lucide-react";
import { Shot } from "@/lib/board";

type Props = {
  shot: Shot;
  index: number;
  fresh: boolean;
  onChange: (patch: Partial<Shot>) => void;
  onRemove: () => void;
  onDragStart: () => void;
  onDrop: () => void;
};

const SIZES = ["Wide", "Medium", "Close-up", "Extreme close-up", "Insert", "POV", "Overhead", "Drone"];

export default function ShotCard({ shot, index, fresh, onChange, onRemove, onDragStart, onDrop }: Props) {
  const ro = shot.locked; // locked shots are read-only, for me and for the AI

  return (
    <li
      className={"card" + (ro ? " locked" : "") + (fresh ? " fresh" : "")}
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
    >
      <div className="card-top">
        <span className="handle" draggable onDragStart={onDragStart} title="Drag to reorder">
          <GripVertical size={14} />
          {index + 1}
        </span>
        <select value={shot.shot} disabled={ro} onChange={(e) => onChange({ shot: e.target.value })}>
          {/* keeps whatever size the AI picked, even if it's not in my list */}
          {[shot.shot, ...SIZES.filter((s) => s !== shot.shot)].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <label className="secs">
          <input
            type="number"
            step={0.5}
            min={0.5}
            value={shot.seconds}
            disabled={ro}
            onChange={(e) => onChange({ seconds: Number(e.target.value) })}
          />
          s
        </label>
        <button
          className={"icon" + (ro ? " on" : "")}
          aria-label={ro ? "Unlock shot" : "Lock shot"}
          title={ro ? "Unlock" : "Lock so the AI keeps it"}
          onClick={() => onChange({ locked: !ro })}
        >
          {ro ? <Lock size={15} /> : <LockOpen size={15} />}
        </button>
        <button className="icon" aria-label="Delete shot" disabled={ro} onClick={onRemove}>
          <Trash2 size={15} />
        </button>
      </div>

      <textarea
        className="action"
        placeholder="What happens in frame"
        value={shot.action}
        disabled={ro}
        rows={2}
        onChange={(e) => onChange({ action: e.target.value })}
      />

      <div className="card-foot">
        <label>
          <Video size={13} />
          <input value={shot.camera} disabled={ro} placeholder="Camera" onChange={(e) => onChange({ camera: e.target.value })} />
        </label>
        <label>
          <Music size={13} />
          <input value={shot.audio} disabled={ro} placeholder="Audio cue" onChange={(e) => onChange({ audio: e.target.value })} />
        </label>
      </div>
    </li>
  );
}
