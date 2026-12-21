"use client";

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
  const face = value ?? 1;

  return (
    <button
      type="button"
      className={`iso-die ${rolling ? "iso-die-rolling" : ""}`}
      disabled={disabled}
      onClick={onRoll}
      aria-label={disabled ? "Сейчас бросок недоступен" : "Бросить кубик"}
    >
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path
          d="M12 8 H50 C56 8, 58 12, 57 18 L54 50 C53 56, 48 58, 42 57 L16 55 C10 54, 7 50, 8 44 L10 16 C10 11, 11 8, 12 8 Z"
          fill="var(--paper)"
          stroke="var(--ink)"
          strokeWidth="2.2"
        />
        <path
          d="M16 14 H46"
          fill="none"
          stroke="var(--ochre)"
          strokeWidth="1.2"
        />
        {(PIPS[face] ?? PIPS[1]).map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="4.2" fill="var(--cinnabar)" />
        ))}
      </svg>
    </button>
  );
}
