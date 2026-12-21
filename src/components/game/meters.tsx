function Bead({ filled, dark }: { filled: boolean; dark: boolean }) {
  return (
    <span
      className={`bead ${dark ? "bead-dark" : "bead-light"} ${filled ? "bead-filled" : ""}`}
      aria-hidden="true"
    />
  );
}

function Lamp({ lit }: { lit: boolean }) {
  return (
    <svg className={`lamp ${lit ? "lamp-lit" : ""}`} viewBox="0 0 20 28" aria-hidden="true">
      <ellipse cx="10" cy="24" rx="7" ry="2.4" />
      <path d="M4 18 C4 14, 16 14, 16 18 L15 23 L5 23 Z" />
      <path className="lamp-flame" d="M10 4 C13 9, 13 13, 10 15 C7 13, 7 9, 10 4 Z" />
    </svg>
  );
}

export function Meter({
  label,
  value,
  max,
  kind,
}: {
  label: string;
  value: number;
  max: number;
  kind: "merit" | "defilement" | "insight";
}) {
  const items = Array.from({ length: max }, (_, index) => index < value);
  return (
    <div className="meter" aria-label={`${label}: ${value} из ${max}`}>
      <div className="meter-head">
        <span>{label}</span>
        <span className="meter-count">
          {value} / {max}
        </span>
      </div>
      {kind === "insight" ? (
        <div className="lamps">
          {items.map((lit, index) => (
            <Lamp key={index} lit={lit} />
          ))}
        </div>
      ) : (
        <div className="beads">
          {items.map((filled, index) => (
            <Bead key={index} filled={filled} dark={kind === "defilement"} />
          ))}
        </div>
      )}
    </div>
  );
}
