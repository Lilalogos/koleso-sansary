import { NIDANAS, type NidanaId } from "@/lib/game/nidanas";
import { REALMS } from "@/lib/game/realms";
import type { Field, FieldKind, RealmId } from "@/lib/game/types";

const WHEEL_LABEL: Record<RealmId, string> = {
  hell: "Ад",
  ghost: "Духи",
  animal: "Звери",
  asura: "Асуры",
  human: "Люди",
  god: "Боги",
};

const WHEEL_DRAW: RealmId[] = ["god", "asura", "animal", "hell", "ghost", "human"];

const TRACK_ROWS = [72, 92, 112, 132];
const STONE_GAP = 13;
const TRACK_SPAN = 50;

const STONE_FILL: Record<FieldKind, string> = {
  birth: "var(--paper)",
  virtue: "var(--gold)",
  practice: "var(--gold)",
  vice: "var(--ink)",
  passion: "var(--ink)",
  worldly: "var(--ochre)",
  gate: "var(--malachite)",
  death: "var(--cinnabar)",
};

function polar(cx: number, cy: number, radius: number, degrees: number) {
  const angle = (degrees * Math.PI) / 180;
  return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius] as const;
}

function ringSector(
  cx: number,
  cy: number,
  inner: number,
  outer: number,
  start: number,
  end: number,
) {
  const [x0, y0] = polar(cx, cy, outer, start);
  const [x1, y1] = polar(cx, cy, outer, end);
  const [x2, y2] = polar(cx, cy, inner, end);
  const [x3, y3] = polar(cx, cy, inner, start);
  return `M ${x0} ${y0} A ${outer} ${outer} 0 0 1 ${x1} ${y1} L ${x2} ${y2} A ${inner} ${inner} 0 0 0 ${x3} ${y3} Z`;
}

function sectorImageBox(
  cx: number,
  cy: number,
  inner: number,
  outer: number,
  start: number,
  end: number,
) {
  const points: Array<readonly [number, number]> = [];
  for (let angle = start; angle <= end; angle += 4) {
    points.push(polar(cx, cy, inner, angle), polar(cx, cy, outer, angle));
  }
  points.push(polar(cx, cy, inner, end), polar(cx, cy, outer, end));
  const xs = points.map((point) => point[0]);
  const ys = points.map((point) => point[1]);
  const pad = 10;
  const x = Math.min(...xs) - pad;
  const y = Math.min(...ys) - pad;
  return {
    x,
    y,
    width: Math.max(...xs) - Math.min(...xs) + pad * 2,
    height: Math.max(...ys) - Math.min(...ys) + pad * 2,
  };
}

function trackPoints(cx: number, cy: number, mid: number, count: number) {
  const caps = TRACK_ROWS.map((radius) =>
    Math.max(1, Math.floor((radius * TRACK_SPAN * Math.PI) / 180 / STONE_GAP)),
  );
  let first = TRACK_ROWS.length - 1;
  let room = caps[first];
  while (room < count && first > 0) {
    first -= 1;
    room += caps[first];
  }
  const points: Array<readonly [number, number]> = [];
  let left = count;
  for (let row = first; row < TRACK_ROWS.length; row += 1) {
    const rowsLeft = TRACK_ROWS.length - row;
    const take = rowsLeft === 1 ? left : Math.min(caps[row], Math.ceil(left / rowsLeft));
    const radius = TRACK_ROWS[row];
    const natural = ((STONE_GAP / radius) * 180) / Math.PI;
    const step = take > 1 ? Math.min(natural, 56 / (take - 1)) : natural;
    const forward = (row - first) % 2 === 0;
    for (let index = 0; index < take; index += 1) {
      const offset = (index - (take - 1) / 2) * step;
      points.push(polar(cx, cy, radius, mid + (forward ? offset : -offset)));
    }
    left -= take;
  }
  return points;
}

export function Wheel({
  realm,
  nidana,
  moonLit = false,
  fields,
  position,
}: {
  realm: RealmId;
  nidana: NidanaId;
  moonLit?: boolean;
  fields?: Field[];
  position?: number;
}) {
  const cx = 280;
  const cy = 312;
  const trackMid = -120 + WHEEL_DRAW.indexOf(realm) * 60 + 30;
  const stones = fields ? trackPoints(cx, cy, trackMid, fields.length) : [];
  return (
    <svg
      viewBox="0 0 560 600"
      className="mx-auto h-auto w-full"
      role="img"
      aria-label="Колесо бытия: ступица, кольцо каммы, шесть уделов с иллюстрациями и двенадцать звеньев. В текущем уделе камнями выложены поля этой жизни. Выход обозначен луной вне круга."
    >
      <defs>
        {WHEEL_DRAW.map((id, index) => {
          const start = -120 + index * 60;
          return (
            <clipPath id={`realm-clip-${id}`} key={id}>
              <path d={ringSector(cx, cy, 58, 176, start, start + 60)} />
            </clipPath>
          );
        })}
      </defs>
      <g aria-hidden="true">
        <path d="M228 118 C204 62, 232 24, 280 20 C328 24, 356 62, 332 118 C308 96, 252 96, 228 118 Z" fill="var(--ink)" />
        <path d="M242 58 L228 28 L258 48 Z" fill="var(--ink)" />
        <path d="M318 58 L332 28 L302 48 Z" fill="var(--ink)" />
        <circle cx="262" cy="72" r="5" fill="var(--gold)" />
        <circle cx="298" cy="72" r="5" fill="var(--gold)" />
        <path d="M118 262 C78 274, 68 322, 94 356 C112 334, 118 306, 132 286 Z" fill="var(--ink)" />
        <path d="M442 262 C482 274, 492 322, 466 356 C448 334, 442 306, 428 286 Z" fill="var(--ink)" />
      </g>

      <circle cx={cx} cy={cy} r="214" fill="var(--indigo)" stroke="var(--gold)" strokeWidth="2.5" />

      {NIDANAS.map((item, index) => {
        const start = -120 + index * 30;
        const end = start + 30;
        const mid = start + 15;
        const [lx, ly] = polar(cx, cy, 196, mid);
        const active = item.id === nidana;
        return (
          <g key={item.id}>
            <path
              d={ringSector(cx, cy, 180, 212, start, end)}
              fill={active ? "var(--gold)" : "var(--indigo)"}
              stroke="var(--gold)"
              strokeWidth="1"
            />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fill={active ? "var(--ink)" : "var(--paper)"}
              fontSize="13"
              fontWeight="700"
            >
              {index + 1}
            </text>
            <title>{`${index + 1}. ${item.name}`}</title>
          </g>
        );
      })}

      {WHEEL_DRAW.map((id, index) => {
        const start = -120 + index * 60;
        const end = start + 60;
        const mid = start + 30;
        const [lx, ly] = polar(cx, cy, 154, mid);
        const box = sectorImageBox(cx, cy, 58, 176, start, end);
        const selected = id === realm;
        const later = REALMS[id].canon === "later-six";
        const label = WHEEL_LABEL[id];
        const plate = Math.max(46, label.length * 11 + 16);
        return (
          <g key={id}>
            <path
              d={ringSector(cx, cy, 58, 176, start, end)}
              fill={REALMS[id].tone}
              stroke={later ? "var(--paper)" : "var(--gold)"}
              strokeWidth={later ? 2 : 1.2}
              strokeDasharray={later ? "5 4" : undefined}
            />
            <image
              href={`realms/${id}.webp`}
              x={box.x}
              y={box.y}
              width={box.width}
              height={box.height}
              preserveAspectRatio="xMidYMid slice"
              clipPath={`url(#realm-clip-${id})`}
              opacity={selected ? 1 : 0.82}
            />
            <path
              d={ringSector(cx, cy, 58, 176, start, end)}
              fill="none"
              stroke={later ? "var(--paper)" : "var(--gold)"}
              strokeWidth={later ? 2 : 1.2}
              strokeDasharray={later ? "5 4" : undefined}
            />
            <rect
              x={lx - plate / 2}
              y={ly - 11}
              width={plate}
              height={22}
              rx="4"
              fill="var(--paper)"
              stroke="var(--gold)"
              strokeWidth="1"
            />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="var(--ink)"
              fontSize="15"
              fontWeight="700"
            >
              {label}
            </text>
            <title>{REALMS[id].name}</title>
          </g>
        );
      })}

      {fields
        ? stones.map(([x, y], index) => {
            const item = fields[index];
            const here = index === position;
            const passed = typeof position === "number" && index < position;
            return (
              <g key={item.id} opacity={passed ? 0.6 : 1}>
                <circle
                  cx={x}
                  cy={y}
                  r={here ? 7.5 : 5}
                  fill={here ? "var(--paper)" : STONE_FILL[item.kind]}
                  stroke={here ? "var(--cinnabar)" : "var(--paper)"}
                  strokeWidth={here ? 3 : 1.2}
                />
                {here ? <circle cx={x} cy={y} r="2.5" fill="var(--cinnabar)" /> : null}
                <title>{`${index + 1}. ${item.name}${here ? " — текущее поле" : ""}`}</title>
              </g>
            );
          })
        : null}

      <path d={ringSector(cx, cy, 42, 56, 180, 360)} fill="var(--paper)" stroke="var(--gold)" strokeWidth="1.2" />
      <path d={ringSector(cx, cy, 42, 56, 0, 180)} fill="var(--ink)" stroke="var(--gold)" strokeWidth="1.2" />

      <circle cx={cx} cy={cy} r="40" fill="var(--ink)" stroke="var(--gold)" strokeWidth="1.8" />
      <g fill="var(--paper)" aria-hidden="true" transform={`translate(${cx} ${cy}) scale(1.25) translate(${-cx} ${-cy})`}>
        <ellipse cx={cx - 8} cy={cy + 2} rx="7" ry="5" />
        <circle cx={cx - 14} cy={cy} r="3.2" />
        <path d={`M${cx - 2} ${cy + 1} C${cx + 4} ${cy - 8}, ${cx + 10} ${cy - 2}, ${cx + 8} ${cy + 6}`} fill="none" stroke="var(--paper)" strokeWidth="1.4" />
        <circle cx={cx + 7} cy={cy - 8} r="4" />
        <path d={`M${cx + 7} ${cy - 12} L${cx + 5} ${cy - 16} L${cx + 9} ${cy - 13} Z`} />
        <path d={`M${cx + 11} ${cy - 6} C${cx + 16} ${cy - 2}, ${cx + 12} ${cy + 6}, ${cx + 4} ${cy + 8}`} fill="none" stroke="var(--paper)" strokeWidth="1.4" />
        <path
          d={`M${cx - 2} ${cy + 10} C${cx - 10} ${cy + 14}, ${cx - 4} ${cy + 18}, ${cx + 4} ${cy + 14} C${cx + 10} ${cy + 11}, ${cx + 2} ${cy + 8}, ${cx - 2} ${cy + 10}`}
          fill="none"
          stroke="var(--paper)"
          strokeWidth="1.6"
        />
      </g>

      <g className={moonLit ? "moon-lit" : undefined}>
        <circle cx="500" cy="58" r="16" fill="var(--paper)" stroke="var(--gold)" strokeWidth="1.8" />
        <circle cx="507" cy="54" r="12" fill="var(--indigo)" />
        <title>Луна вне круга: знак выхода</title>
      </g>
    </svg>
  );
}
