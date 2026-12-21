"use client";

import { useEffect, useState } from "react";

const PIPS: Record<number, Array<[number, number]>> = {
  1: [[32, 32]],
  2: [
    [20, 20],
    [44, 44],
  ],
  3: [
    [20, 20],
    [32, 32],
    [44, 44],
  ],
  4: [
    [20, 20],
    [44, 20],
    [20, 44],
    [44, 44],
  ],
  5: [
    [20, 20],
    [44, 20],
    [32, 32],
    [20, 44],
    [44, 44],
  ],
  6: [
    [20, 18],
    [44, 18],
    [20, 32],
    [44, 32],
    [20, 46],
    [44, 46],
  ],
};

export function IsoDie({
  value,
  rolling,
  disabled,
  onRoll,
}: {
  value: number | null;
  rolling: boolean;
  disabled: boolean;
  onRoll: () => void;
}) {
  const [spin, setSpin] = useState(1);
  const face = rolling ? spin : (value ?? 1);

  useEffect(() => {
    if (!rolling) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setSpin(1 + Math.floor(Math.random() * 6));
    }, 70);
    return () => window.clearInterval(timer);
  }, [rolling]);

  return (
    <button
      type="button"
      className="iso-die"
      disabled={disabled}
      onClick={onRoll}
      aria-label={disabled ? "Сейчас бросок недоступен" : "Бросить кубик"}
    >
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <rect x="3" y="3" width="58" height="58" rx="10" fill="#f3ead6" stroke="#c6a15a" strokeWidth="2.5" />
        {(PIPS[face] ?? PIPS[1]).map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="4.2" fill="#9e2b24" />
        ))}
      </svg>
    </button>
  );
}
