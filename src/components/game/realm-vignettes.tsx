import type { RealmId } from "@/lib/game/types";

const ink = "#1c1712";
const gold = "#c6a15a";

function Figure({
  x,
  y,
  robe,
  scale = 1,
}: {
  x: number;
  y: number;
  robe: string;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-5 8 C-6 2, -4 -1, 0 -1 C4 -1, 6 2, 5 8 Z" fill={robe} stroke={ink} strokeWidth="0.7" />
      <circle cx="0" cy="-4.2" r="2.5" fill="#e7d7b0" stroke={ink} strokeWidth="0.6" />
    </g>
  );
}

export function RealmVignette({ id }: { id: RealmId }) {
  if (id === "god") {
    return (
      <g aria-hidden="true">
        <path d="M-22 10 H22 L16 16 H-16 Z" fill="#f3ead6" stroke={ink} strokeWidth="0.8" />
        <path d="M-14 10 V-2 H14 V10" fill="#f7f1e4" stroke={ink} strokeWidth="0.8" />
        <path d="M-18 -2 L0 -14 L18 -2 Z" fill="#c6a15a" stroke={ink} strokeWidth="0.8" />
        <path d="M-10 -2 L0 -9 L10 -2" fill="#e2c15a" stroke={ink} strokeWidth="0.6" />
        <rect x="-2.2" y="3" width="4.4" height="7" fill="#9e2b24" stroke={ink} strokeWidth="0.5" />
        <circle cx="-8" cy="4" r="1.5" fill="#34508f" />
        <circle cx="8" cy="4" r="1.5" fill="#34508f" />
        <Figure x={-20} y={8} robe="#9e2b24" scale={0.85} />
        <Figure x={20} y={8} robe="#1f6f68" scale={0.85} />
        <path d="M-26 16 C-18 12, 18 12, 26 16" fill="none" stroke={gold} strokeWidth="0.8" />
      </g>
    );
  }

  if (id === "asura") {
    return (
      <g aria-hidden="true">
        <path d="M0 16 V-2" stroke="#2a241c" strokeWidth="2.2" />
        <path d="M0 -2 C-10 -4, -16 -12, -8 -16 C-2 -20, 4 -16, 2 -10 C10 -16, 16 -8, 8 -4 C4 -2, 0 -2, 0 -2" fill="#1f6f68" stroke={ink} strokeWidth="0.7" />
        <circle cx="-6" cy="-12" r="1.6" fill="#e2c15a" stroke={ink} strokeWidth="0.4" />
        <circle cx="7" cy="-9" r="1.6" fill="#e2c15a" stroke={ink} strokeWidth="0.4" />
        <Figure x={-16} y={10} robe="#9e2b24" />
        <Figure x={16} y={10} robe="#34508f" />
        <path d="M-12 2 L-4 -8" stroke={gold} strokeWidth="1.2" />
        <path d="M12 2 L5 -7" stroke="#f6f0e4" strokeWidth="1.2" />
        <path d="M-20 16 H20" stroke={ink} strokeWidth="0.7" />
      </g>
    );
  }

  if (id === "human") {
    return (
      <g aria-hidden="true">
        <path d="M-2 16 V2" stroke="#6b4a28" strokeWidth="2" />
        <path d="M-2 2 C-16 2, -20 -10, -8 -14 C-2 -18, 8 -16, 10 -8 C18 -8, 16 2, 6 2 Z" fill="#1f6f68" stroke={ink} strokeWidth="0.7" />
        <Figure x={-14} y={10} robe="#c4842e" />
        <Figure x={2} y={11} robe="#9e2b24" scale={0.9} />
        <Figure x={16} y={10} robe="#34508f" />
        <path d="M-22 16 H22" stroke={ink} strokeWidth="0.7" />
        <circle cx="18" cy="-12" r="3.2" fill="#f3ead6" stroke={gold} strokeWidth="0.7" />
      </g>
    );
  }

  if (id === "animal") {
    return (
      <g aria-hidden="true">
        <ellipse cx="-8" cy="6" rx="12" ry="6" fill="#8a6232" stroke={ink} strokeWidth="0.7" />
        <circle cx="4" cy="2" r="4" fill="#8a6232" stroke={ink} strokeWidth="0.7" />
        <path d="M6 -1 L10 -6 L8 0" fill="#8a6232" stroke={ink} strokeWidth="0.6" />
        <path d="M-16 11 V16 M-10 11 V16 M-2 11 V16 M4 10 V16" stroke={ink} strokeWidth="1.1" />
        <circle cx="3" cy="1.4" r="0.7" fill={ink} />
        <path d="M14 8 C16 2, 22 2, 22 8 C20 12, 16 12, 14 8" fill="#c4842e" stroke={ink} strokeWidth="0.7" />
        <path d="M22 6 L26 4" stroke={ink} strokeWidth="0.8" />
        <path d="M-24 16 H26" stroke={ink} strokeWidth="0.7" />
        <path d="M16 -8 C18 -12, 24 -12, 24 -8" fill="none" stroke="#1c1712" strokeWidth="0.8" />
      </g>
    );
  }

  if (id === "ghost") {
    return (
      <g aria-hidden="true">
        <path d="M8 16 V0" stroke="#6b4a28" strokeWidth="1.6" />
        <path d="M8 0 C2 -2, 0 -8, 6 -10" fill="none" stroke="#6b4a28" strokeWidth="1.2" />
        <path d="M4 -8 C8 -12, 14 -10, 12 -6" fill="#3d7a4a" stroke={ink} strokeWidth="0.5" />
        <path d="M-14 15 C-16 8, -12 4, -8 5 C-4 4, 0 8, -2 15 Z" fill="#d9d0c0" stroke={ink} strokeWidth="0.7" />
        <path d="M-9 5 C-9.4 1, -8.6 1, -9 -2" fill="none" stroke={ink} strokeWidth="0.8" />
        <circle cx="-9" cy="-5.2" r="2.3" fill="#d9d0c0" stroke={ink} strokeWidth="0.6" />
        <ellipse cx="-8" cy="10" rx="7.2" ry="5.4" fill="#efe4cc" stroke={ink} strokeWidth="0.6" />
        <path d="M-3 8 C3 6, 7 10, 5 14" fill="none" stroke="#9e2b24" strokeWidth="0.8" />
        <path d="M-22 16 H22" stroke={ink} strokeWidth="0.7" />
      </g>
    );
  }

  return (
    <g aria-hidden="true">
      <path d="M-24 16 H24 L18 8 H-18 Z" fill="#5c2424" stroke={ink} strokeWidth="0.7" />
      <path d="M-16 8 C-14 -2, -8 -8, -6 2 C-4 -10, 2 -12, 2 0 C6 -8, 12 -4, 10 6 C14 2, 16 8, 14 10" fill="#c4842e" stroke="#9e2b24" strokeWidth="0.7" />
      <path d="M-8 6 C-7 0, -3 -2, -2 5 C0 -4, 5 -3, 4 6" fill="#e2c15a" />
      <Figure x={-18} y={11} robe="#f6f0e4" scale={0.85} />
      <path d="M8 2 H20 V13 H8 Z" fill="#2a241c" stroke={gold} strokeWidth="0.7" />
      <path d="M10 6 H18 M10 9 H18" stroke="#c4842e" strokeWidth="0.7" />
      <path d="M-22 -8 C-18 -16, -10 -12, -14 -5" fill="none" stroke="#f6f0e4" strokeWidth="0.8" />
    </g>
  );
}
