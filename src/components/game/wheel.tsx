import { NIDANAS, type NidanaId } from '@/lib/game/nidanas';
import { REALMS } from '@/lib/game/realms';
import type { Field, FieldKind, RealmId } from '@/lib/game/types';

const WHEEL_LABEL: Record<RealmId, string> = {
  hell: 'Ад',
  ghost: 'Духи',
  animal: 'Звери',
  asura: 'Асуры',
  human: 'Люди',
  god: 'Боги',
};

const WHEEL_DRAW: RealmId[] = ['god', 'asura', 'animal', 'hell', 'ghost', 'human'];

const TRACK_ROWS = [72, 92, 112, 132];
const STONE_GAP = 13;
const TRACK_SPAN = 50;

const STONE_FILL: Record<FieldKind, string> = {
  birth: 'var(--paper)',
  virtue: 'var(--gold)',
  practice: 'var(--gold)',
  vice: 'var(--ink)',
  passion: 'var(--ink)',
  worldly: 'var(--ochre)',
  gate: 'var(--malachite)',
  death: 'var(--cinnabar)',
};

const INK = '#1c1712';
const GLINT = '#fff6df';
const LEAF = '#f1dfb0';
const NUMERAL = { fontFamily: 'var(--font-body), serif' };

// Yama holds the wheel: the image sits behind the rim, its outer strips (claws) lie over it.
const YAMA = { x: 177.5, y: 24, width: 205, height: 103, claw: 49 };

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
      viewBox='0 0 560 600'
      className='wheel mx-auto h-auto w-full'
      role='img'
      aria-label='Колесо бытия: ступица, кольцо каммы, шесть уделов с иллюстрациями и двенадцать звеньев. В текущем уделе камнями выложены поля этой жизни. Выход обозначен луной вне круга.'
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
        <clipPath id='w-hub-clip'>
          <circle cx={cx} cy={cy} r='40' />
        </clipPath>
        <clipPath id='w-claws-clip'>
          <rect x={YAMA.x} y={YAMA.y} width={YAMA.claw} height={YAMA.height} />
          <rect x={YAMA.x + YAMA.width - YAMA.claw} y={YAMA.y} width={YAMA.claw} height={YAMA.height} />
        </clipPath>
        <linearGradient id='w-bronze' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0' stopColor='#d9b877' />
          <stop offset='0.45' stopColor='#8a6430' />
          <stop offset='1' stopColor='#4e3618' />
        </linearGradient>
        <linearGradient id='w-bronze-deep' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0' stopColor='#7a5a2c' />
          <stop offset='1' stopColor='#33230f' />
        </linearGradient>
        <linearGradient id='w-gold' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0' stopColor='#f6e6b4' />
          <stop offset='0.4' stopColor='#e2c27a' />
          <stop offset='1' stopColor='#8f6d2c' />
        </linearGradient>
        <radialGradient id='w-disc' cx='0.38' cy='0.34' r='0.75'>
          <stop offset='0' stopColor='#2a3158' />
          <stop offset='1' stopColor='#0f1326' />
        </radialGradient>
        <radialGradient id='w-shade' cx='0.5' cy='0.5' r='0.5'>
          <stop offset='0.6' stopColor={INK} stopOpacity='0' />
          <stop offset='1' stopColor={INK} stopOpacity='0.55' />
        </radialGradient>
        <radialGradient id='w-gloss' cx='0.34' cy='0.3' r='0.7'>
          <stop offset='0' stopColor={GLINT} stopOpacity='0.85' />
          <stop offset='0.35' stopColor={GLINT} stopOpacity='0.1' />
          <stop offset='1' stopColor={INK} stopOpacity='0.45' />
        </radialGradient>
        <radialGradient id='w-hub' cx='0.36' cy='0.32' r='0.8'>
          <stop offset='0' stopColor='#4a2a1a' />
          <stop offset='1' stopColor='#160d09' />
        </radialGradient>
        <radialGradient id='w-pearl' cx='0.35' cy='0.3' r='0.8'>
          <stop offset='0' stopColor='#fbf4e2' />
          <stop offset='0.6' stopColor='#e6dcc4' />
          <stop offset='1' stopColor='#b9ad92' />
        </radialGradient>
        <filter id='w-wear'>
          <feTurbulence type='fractalNoise' baseFrequency='0.035 0.05' numOctaves='4' seed='7' />
          <feColorMatrix type='matrix' values='0 0 0 0 0.11 0 0 0 0 0.09 0 0 0 0 0.07 0 0 0 -2.2 1.25' />
          <feComposite in2='SourceGraphic' operator='in' />
        </filter>
      </defs>
      <image
        href='img/yama.webp'
        x={YAMA.x}
        y={YAMA.y}
        width={YAMA.width}
        height={YAMA.height}
        aria-hidden='true'
      />

      <circle cx={cx + 4} cy={cy + 6} r='216' fill={INK} opacity='0.35' aria-hidden='true' />
      <circle cx={cx} cy={cy} r='214' fill='url(#w-disc)' stroke='url(#w-bronze)' strokeWidth='5' />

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
              fill={active ? 'url(#w-gold)' : 'url(#w-bronze-deep)'}
              stroke='#33230f'
              strokeWidth='1'
            />
            {active ? (
              <path
                d={ringSector(cx, cy, 182, 210, start + 1, end - 1)}
                fill='none'
                stroke={GLINT}
                strokeOpacity='0.7'
                strokeWidth='1'
              />
            ) : null}
            <text
              x={lx + 0.8}
              y={ly + 0.9}
              textAnchor='middle'
              dominantBaseline='middle'
              fill={active ? GLINT : INK}
              opacity='0.6'
              fontSize='14'
              fontWeight='700'
              style={NUMERAL}
              aria-hidden='true'
            >
              {index + 1}
            </text>
            <text
              x={lx}
              y={ly}
              textAnchor='middle'
              dominantBaseline='middle'
              fill={active ? INK : LEAF}
              fontSize='14'
              fontWeight='700'
              style={NUMERAL}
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
        const box = sectorImageBox(cx, cy, 58, 176, start, end);
        const selected = id === realm;
        const later = REALMS[id].canon === 'later-six';
        return (
          <g key={id}>
            <path
              d={ringSector(cx, cy, 58, 176, start, end)}
              fill={REALMS[id].tone}
              stroke={later ? 'var(--paper)' : 'var(--gold)'}
              strokeWidth={later ? 2 : 1.2}
              strokeDasharray={later ? '5 4' : undefined}
            />
            <image
              href={`realms/${id}.webp`}
              x={box.x}
              y={box.y}
              width={box.width}
              height={box.height}
              preserveAspectRatio='xMidYMid slice'
              clipPath={`url(#realm-clip-${id})`}
              opacity={selected ? 1 : 0.82}
            />
            <path
              d={ringSector(cx, cy, 58, 176, start, end)}
              fill='none'
              stroke={later ? 'var(--paper)' : 'url(#w-gold)'}
              strokeWidth={later ? 2 : 1.4}
              strokeDasharray={later ? '5 4' : undefined}
            />
            <title>{REALMS[id].name}</title>
          </g>
        );
      })}

      <g aria-hidden='true' pointerEvents='none'>
        <circle cx={cx} cy={cy} r='176' fill={INK} filter='url(#w-wear)' opacity='0.3' />
        <circle cx={cx} cy={cy} r='176' fill='url(#w-shade)' />
      </g>

      {WHEEL_DRAW.map((id, index) => {
        const mid = -120 + index * 60 + 30;
        const [lx, ly] = polar(cx, cy, 154, mid);
        const label = WHEEL_LABEL[id];
        const plate = Math.max(52, label.length * 10 + 26);
        return (
          <g key={id} pointerEvents='none'>
            <rect x={lx - plate / 2 + 1.2} y={ly - 10} width={plate} height='23' rx='11.5' fill={INK} opacity='0.45' />
            <rect
              x={lx - plate / 2}
              y={ly - 11.5}
              width={plate}
              height='23'
              rx='11.5'
              fill={INK}
              fillOpacity='0.82'
              stroke='url(#w-gold)'
              strokeWidth='1.6'
            />
            <rect
              x={lx - plate / 2 + 3}
              y={ly - 8.5}
              width={plate - 6}
              height='17'
              rx='8.5'
              fill='none'
              stroke='#e2c27a'
              strokeOpacity='0.45'
              strokeWidth='0.6'
            />
            <text
              x={lx}
              y={ly + 0.5}
              textAnchor='middle'
              dominantBaseline='middle'
              fill={LEAF}
              fontSize='16'
              fontWeight='700'
              style={NUMERAL}
            >
              {label}
            </text>
          </g>
        );
      })}

      {fields
        ? stones.map(([x, y], index) => {
            const item = fields[index];
            const here = index === position;
            const passed = typeof position === 'number' && index < position;
            const r = here ? 6 : 5;
            return (
              <g key={item.id} opacity={passed ? 0.6 : 1}>
                <ellipse cx={x + 1.4} cy={y + 2} rx={r} ry={r * 0.8} fill={INK} opacity='0.5' />
                {here ? (
                  <circle cx={x} cy={y} r='8.4' fill='none' stroke='var(--cinnabar)' strokeWidth='2.2' />
                ) : null}
                <circle
                  cx={x}
                  cy={y}
                  r={r}
                  fill={here ? 'var(--paper)' : STONE_FILL[item.kind]}
                  stroke='#ecd9a4'
                  strokeOpacity='0.7'
                  strokeWidth='0.8'
                />
                <circle cx={x} cy={y} r={r} fill='url(#w-gloss)' />
                {here ? <circle cx={x} cy={y} r='2.3' fill='var(--cinnabar)' /> : null}
                <title>{`${index + 1}. ${item.name}${here ? ' — текущее поле' : ''}`}</title>
              </g>
            );
          })
        : null}

      <path d={ringSector(cx, cy, 42, 56, 180, 360)} fill='url(#w-pearl)' stroke='url(#w-gold)' strokeWidth='1.2' />
      <path d={ringSector(cx, cy, 42, 56, 0, 180)} fill='url(#w-hub)' stroke='url(#w-gold)' strokeWidth='1.2' />

      <circle cx={cx} cy={cy} r='40' fill='url(#w-hub)' stroke='url(#w-gold)' strokeWidth='2' />
      <g fill='#e2c27a' aria-hidden='true' transform={`translate(${cx} ${cy}) scale(1.25) translate(${-cx} ${-cy})`}>
        <ellipse cx={cx - 8} cy={cy + 2} rx='7' ry='5' />
        <circle cx={cx - 14} cy={cy} r='3.2' />
        <path d={`M${cx - 2} ${cy + 1} C${cx + 4} ${cy - 8}, ${cx + 10} ${cy - 2}, ${cx + 8} ${cy + 6}`} fill='none' stroke='#e2c27a' strokeWidth='1.4' />
        <circle cx={cx + 7} cy={cy - 8} r='4' />
        <path d={`M${cx + 7} ${cy - 12} L${cx + 5} ${cy - 16} L${cx + 9} ${cy - 13} Z`} />
        <path d={`M${cx + 11} ${cy - 6} C${cx + 16} ${cy - 2}, ${cx + 12} ${cy + 6}, ${cx + 4} ${cy + 8}`} fill='none' stroke='#e2c27a' strokeWidth='1.4' />
        <path
          d={`M${cx - 2} ${cy + 10} C${cx - 10} ${cy + 14}, ${cx - 4} ${cy + 18}, ${cx + 4} ${cy + 14} C${cx + 10} ${cy + 11}, ${cx + 2} ${cy + 8}, ${cx - 2} ${cy + 10}`}
          fill='none'
          stroke='#e2c27a'
          strokeWidth='1.6'
        />
      </g>
      <image
        href='img/hub.webp'
        x={cx - 40}
        y={cy - 40}
        width='80'
        height='80'
        preserveAspectRatio='xMidYMid slice'
        clipPath='url(#w-hub-clip)'
        aria-hidden='true'
      />
      <circle cx={cx} cy={cy} r='40' fill='none' stroke='url(#w-gold)' strokeWidth='2' aria-hidden='true' />
      <circle cx={cx} cy={cy} r='40' fill='url(#w-gloss)' opacity='0.35' pointerEvents='none' aria-hidden='true' />

      <image
        href='img/yama.webp'
        x={YAMA.x}
        y={YAMA.y}
        width={YAMA.width}
        height={YAMA.height}
        clipPath='url(#w-claws-clip)'
        pointerEvents='none'
        aria-hidden='true'
      />

      <g className={moonLit ? 'moon-lit' : undefined}>
        <circle cx='500' cy='58' r='16' fill='url(#w-pearl)' stroke='url(#w-gold)' strokeWidth='1.8' />
        <circle cx='507' cy='54' r='12' fill='var(--indigo)' />
        <title>Луна вне круга: знак выхода</title>
      </g>
    </svg>
  );
}
