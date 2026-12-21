"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { SoundToggle } from "react-isokit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RealmDiorama } from "@/components/diorama/realm-diorama";
import { IsoDie } from "@/components/game/iso-die";
import {
  acceptRebirth,
  choose,
  createGame,
  currentRealmField,
  isPlayableSave,
  leaveSamsara,
  liberationGaps,
  LIBERATION,
  startGame,
  takeTurn,
} from "@/lib/game/engine";
import { NIDANAS, nidanaById, nidanaFor, nidanaNote, type NidanaId } from "@/lib/game/nidanas";
import { REALMS, realmById } from "@/lib/game/realms";
import type { FieldKind, GameState, RealmId } from "@/lib/game/types";

const SAVE_KEY = "koleso-sansary-v1";
const SERVER_STATE = createGame();

let memory: GameState = SERVER_STATE;
let hydrated = false;
let loadErrorMemory = "";
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function readSave(): GameState {
  if (!hydrated) {
    hydrated = true;
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isPlayableSave(parsed) && parsed.phase !== "title") memory = parsed;
        else loadErrorMemory = "Прежняя запись пути не читается. Можно начать заново.";
      }
    } catch {
      loadErrorMemory = "Прежняя запись пути не читается. Можно начать заново.";
    }
  }
  return memory;
}

function writeSave(next: GameState) {
  memory = next;
  loadErrorMemory = "";
  localStorage.setItem(SAVE_KEY, JSON.stringify(next));
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function serverState() {
  return SERVER_STATE;
}

function serverError() {
  return "";
}

function clientError() {
  readSave();
  return loadErrorMemory;
}

const KIND_LABEL: Record<FieldKind, string> = {
  birth: "рождение",
  virtue: "добродетель",
  vice: "проступок",
  passion: "страсть",
  worldly: "мирское",
  practice: "практика",
  gate: "порог",
  death: "смерть",
};

function Meter({
  label,
  value,
  max,
  tone,
}: {
  label: string;
  value: number;
  max: number;
  tone: string;
}) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span>
          {value}
          <span className="text-muted-foreground"> / {max}</span>
        </span>
      </div>
      <div className="meter-track">
        <div
          className="meter-fill transition-all"
          style={{ width: `${(value / max) * 100}%`, background: tone }}
        />
        <div className="meter-ticks" />
      </div>
    </div>
  );
}

const WHEEL_LABEL: Record<RealmId, string> = {
  hell: "Ад",
  ghost: "Духи",
  animal: "Звери",
  asura: "Асуры",
  human: "Люди",
  god: "Боги",
};

const WHEEL_DRAW: RealmId[] = ["god", "asura", "animal", "hell", "ghost", "human"];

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

function Wheel({ realm, nidana }: { realm: RealmId; nidana: NidanaId }) {
  const cx = 280;
  const cy = 312;
  return (
    <svg
      viewBox="0 0 560 600"
      className="mx-auto h-auto w-full"
      role="img"
      aria-label="Колесо бытия: ступица, кольцо каммы, шесть уделов с иллюстрациями и двенадцать звеньев. Выход обозначен луной вне круга."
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
        <path d="M228 118 C204 62, 232 24, 280 20 C328 24, 356 62, 332 118 C308 96, 252 96, 228 118 Z" fill="#1a1420" />
        <path d="M242 58 L228 28 L258 48 Z" fill="#1a1420" />
        <path d="M318 58 L332 28 L302 48 Z" fill="#1a1420" />
        <circle cx="262" cy="72" r="5" fill="#c6a15a" />
        <circle cx="298" cy="72" r="5" fill="#c6a15a" />
        <path d="M118 262 C78 274, 68 322, 94 356 C112 334, 118 306, 132 286 Z" fill="#1a1420" />
        <path d="M442 262 C482 274, 492 322, 466 356 C448 334, 442 306, 428 286 Z" fill="#1a1420" />
      </g>

      <circle cx={cx} cy={cy} r="214" fill="#12162c" stroke="#c6a15a" strokeWidth="2.5" />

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
              fill={active ? "#c6a15a" : "#243056"}
              stroke="#c6a15a"
              strokeWidth="1"
            />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fill={active ? "#1c1712" : "#f6f0e4"}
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
              stroke={later ? "#f6f0e4" : "#c6a15a"}
              strokeWidth={later ? 2 : 1.2}
              strokeDasharray={later ? "5 4" : undefined}
            />
            <image
              href={`realms/${id}.jpg`}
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
              stroke={later ? "#f6f0e4" : "#c6a15a"}
              strokeWidth={later ? 2 : 1.2}
              strokeDasharray={later ? "5 4" : undefined}
            />
            <rect
              x={lx - plate / 2}
              y={ly - 11}
              width={plate}
              height={22}
              rx="4"
              fill="#f3ead6"
              stroke="#c6a15a"
              strokeWidth="1"
            />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#1c1712"
              fontSize="15"
              fontWeight="700"
            >
              {label}
            </text>
            <title>{REALMS[id].name}</title>
          </g>
        );
      })}

      <path d={ringSector(cx, cy, 42, 56, 180, 360)} fill="#f3ead6" stroke="#c6a15a" strokeWidth="1.2" />
      <path d={ringSector(cx, cy, 42, 56, 0, 180)} fill="#2a241c" stroke="#c6a15a" strokeWidth="1.2" />

      <circle cx={cx} cy={cy} r="40" fill="#1a1420" stroke="#c6a15a" strokeWidth="1.8" />
      <g fill="#e7d7b0" aria-hidden="true" transform={`translate(${cx} ${cy}) scale(1.25) translate(${-cx} ${-cy})`}>
        <ellipse cx={cx - 8} cy={cy + 2} rx="7" ry="5" />
        <circle cx={cx - 14} cy={cy} r="3.2" />
        <path d={`M${cx - 2} ${cy + 1} C${cx + 4} ${cy - 8}, ${cx + 10} ${cy - 2}, ${cx + 8} ${cy + 6}`} fill="none" stroke="#e7d7b0" strokeWidth="1.4" />
        <circle cx={cx + 7} cy={cy - 8} r="4" />
        <path d={`M${cx + 7} ${cy - 12} L${cx + 5} ${cy - 16} L${cx + 9} ${cy - 13} Z`} />
        <path d={`M${cx + 11} ${cy - 6} C${cx + 16} ${cy - 2}, ${cx + 12} ${cy + 6}, ${cx + 4} ${cy + 8}`} fill="none" stroke="#e7d7b0" strokeWidth="1.4" />
        <path
          d={`M${cx - 2} ${cy + 10} C${cx - 10} ${cy + 14}, ${cx - 4} ${cy + 18}, ${cx + 4} ${cy + 14} C${cx + 10} ${cy + 11}, ${cx + 2} ${cy + 8}, ${cx - 2} ${cy + 10}`}
          fill="none"
          stroke="#e7d7b0"
          strokeWidth="1.6"
        />
      </g>

      <g>
        <circle cx="500" cy="58" r="16" fill="#f3ead6" stroke="#c6a15a" strokeWidth="1.8" />
        <circle cx="507" cy="54" r="12" fill="#171c36" />
        <title>Луна вне круга: знак выхода</title>
      </g>
    </svg>
  );
}

export function SamsaraGame() {
  const state = useSyncExternalStore(subscribe, readSave, serverState);
  const loadError = useSyncExternalStore(subscribe, clientError, serverError);
  const [rolling, setRolling] = useState(false);
  const [canonOpen, setCanonOpen] = useState(false);

  function setState(update: GameState | ((current: GameState) => GameState)) {
    const next = typeof update === "function" ? update(readSave()) : update;
    writeSave(next);
  }

  const realm = realmById(state.realm);
  const field = currentRealmField(state);
  const gaps = useMemo(() => liberationGaps(state), [state]);
  const nidana = nidanaById(nidanaFor(state));
  const chainNote = nidanaNote(state);
  const canRoll = state.phase === "playing" && !rolling;

  function roll() {
    if (state.phase !== "playing" || rolling) return;
    setRolling(true);
    const wait = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 420;
    window.setTimeout(() => {
      setState((current) => takeTurn(current));
      setRolling(false);
    }, wait);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && canonOpen) {
        setCanonOpen(false);
        return;
      }
      if (event.key !== " " || !canRoll) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("button, a, input, textarea, select, [role='button'], .iso-die")) return;
      event.preventDefault();
      roll();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function restart() {
    setState(startGame());
  }

  if (state.phase === "title") {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-5 py-10">
        <p className="text-sm tracking-[0.18em] text-primary uppercase">Игра о перерождении</p>
        <h1 className="mt-3 text-5xl leading-none sm:text-6xl">Колесо сансары</h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
          Бросайте кубик и идите по полям текущей жизни. Добродетель копит заслугу,
          проступки и страсти копят омрачение. После смерти следующее рождение возникает
          при наличии условий, и камма — одно из них. Выйти из круга можно только человеком.
        </p>
        {loadError ? <p className="mt-4 text-sm text-destructive">{loadError}</p> : null}
        <div className="paper-card mt-6 max-w-md p-3">
          <RealmDiorama realm="human" />
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" className="h-11 px-5" onClick={restart}>
            Войти в круг
          </Button>
          <Button size="lg" variant="outline" className="h-11 px-5" onClick={() => setCanonOpen(true)}>
            Что взято из канона
          </Button>
        </div>
        {canonOpen ? <Canon onClose={() => setCanonOpen(false)} /> : null}
      </main>
    );
  }

  if (state.phase === "liberated") {
    return (
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-5 py-12">
        <p className="text-sm tracking-[0.18em] text-primary uppercase">Круг оставлен</p>
        <h1 className="mt-3 text-5xl">Порог пройден</h1>
        <p className="mt-5 text-lg leading-8 text-muted-foreground">
          Жажда угасла, круг не продолжается. Ниббана в каноне стоит отдельно от
          уделов рождения: это не новое небо и не ещё один круг.
        </p>
        <p className="mt-4 text-sm text-muted-foreground">
          Жизней пройдено: {state.lives}. Мудрость: {state.insight}.
        </p>
        <Button className="mt-8 h-11 w-fit px-5" onClick={restart}>
          Начать другой путь
        </Button>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-5 px-3 py-5 sm:px-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs tracking-[0.16em] text-primary uppercase">Колесо сансары</p>
          <h1 className="text-3xl sm:text-4xl">
            {realm.name}
            <span className="ml-2 text-lg text-muted-foreground">{realm.pali}</span>
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <SoundToggle className="sound-toggle">Звук</SoundToggle>
          <Button variant="outline" onClick={() => setCanonOpen((open) => !open)}>
            Канон
          </Button>
          <Button variant="ghost" onClick={restart}>
            Новый путь
          </Button>
        </div>
      </header>

      <div className="border border-[#c6a15a] bg-[#1c2344] p-3">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <IsoDie
              value={state.lastRoll}
              rolling={rolling}
              disabled={!canRoll}
              onRoll={roll}
            />
            <div>
              <p className="text-sm text-[#d9d0c0]">Кубик</p>
              <p className="text-lg text-[#f6f0e4]" aria-live="polite">
                {state.skipNext
                  ? "Ход пропущен: ум омрачён"
                  : state.lastRoll
                    ? `Выпало ${state.lastRoll}`
                    : "Ещё не бросали"}
              </p>
              <p className="text-xs text-[#d9d0c0]">Пробел тоже бросает кубик.</p>
            </div>
          </div>
          <Button
            size="lg"
            className="h-12 w-full px-5 sm:w-auto"
            disabled={!canRoll}
            onClick={roll}
          >
            {state.skipNext ? "Пропустить ход" : rolling ? "Кубик катится…" : "Бросить кубик"}
          </Button>
        </div>
      </div>

      <section className="grid gap-4 xl:grid-cols-[minmax(560px,860px)_1fr]">
        <aside className="paper-card p-3 sm:p-4">
          <Wheel realm={state.realm} nidana={nidana.id} />
          <div className="mt-3">
            <RealmDiorama realm={state.realm} />
          </div>
          <p className="mt-1 text-center text-xs text-muted-foreground">
            Луна вне круга — знак выхода.
          </p>
          <p className="mt-1 text-center text-xs text-muted-foreground">
            Духи — голодные духи. Звери — животный удел.
          </p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{realm.summary}</p>
          <p className="mt-2 text-xs text-muted-foreground">{realm.source}</p>
          {realm.canon === "later-six" ? (
            <p className="mt-2 text-xs leading-5 text-primary">
              Этот удел есть в поздней схеме шести миров. В палийском каноне уделов пять.
            </p>
          ) : null}
        </aside>

        <div className="space-y-4">
          <div className="paper-card grid gap-4 p-4 md:grid-cols-3">
            <Meter label="Заслуга" value={state.merit} max={24} tone="#c6a15a" />
            <Meter label="Омрачение" value={state.defilement} max={24} tone="#9e2b24" />
            <Meter label="Мудрость" value={state.insight} max={12} tone="#1f6f68" />
          </div>

          <div className="flex flex-wrap gap-2 text-sm">
            <Badge variant={state.heardDhamma ? "default" : "outline"}>
              {state.heardDhamma ? "Дхамма услышана" : "Дхамма ещё не услышана"}
            </Badge>
            <Badge variant={state.rightView ? "secondary" : "destructive"}>
              {state.rightView ? "Правильный взгляд" : "Ложный взгляд"}
            </Badge>
            <Badge variant={state.precepts ? "secondary" : "outline"}>
              {state.precepts ? "Пять правил приняты" : "Пять правил не приняты"}
            </Badge>
            <Badge variant="outline">Жизнь {state.lives}</Badge>
          </div>

          <div className="paper-card p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                  Поле {state.position + 1} из {realm.fields.length}
                </p>
                <h2 className="mt-1 text-2xl">{field.name}</h2>
                {field.pali ? <p className="text-sm text-primary">{field.pali}</p> : null}
              </div>
              <Badge variant="outline">{KIND_LABEL[field.kind]}</Badge>
            </div>
            <p className="mt-3 leading-7 text-muted-foreground">{field.text}</p>
            <p className="mt-2 text-xs text-muted-foreground">{field.source}</p>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Звено цепи: {nidana.name} ({nidana.pali}). Эмблема: {nidana.emblem}.
              {chainNote ? ` ${chainNote}` : ""}
            </p>
            {state.gateNote && state.phase === "playing" ? (
              <p className="mt-3 text-sm text-primary">Порог: {state.gateNote}</p>
            ) : null}
            {state.seedNote ? (
              <p className="mt-2 text-sm text-muted-foreground">{state.seedNote}</p>
            ) : null}
          </div>

          <ol className="space-y-2">
            {realm.fields.map((item, index) => {
              const here = index === state.position;
              return (
                <li key={item.id} className={`pothi ${here ? "pothi-current" : ""}`}>
                  <span className="pothi-hole" aria-hidden="true" />
                  <div>
                    <p className="text-[11px] text-[#4a4036]">
                      {index + 1} · {KIND_LABEL[item.kind]}
                    </p>
                    <p className="text-sm leading-5">{item.name}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <div className="paper-card p-4">
          <h2 className="text-xl">Летопись</h2>
          {state.log.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">Пока нет записей.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {state.log.map((entry, index) => (
                <li key={`${entry.id}-${index}`} className="text-sm leading-6 text-muted-foreground">
                  {entry.text}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="paper-card p-4">
          <h2 className="text-xl">Условия выхода</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Только человеческое рождение, у порога, если услышана Дхамма, взгляд правильный, приняты
            пять правил, мудрость не ниже {LIBERATION.insight}, и заслуга не меньше омрачения.
          </p>
          {state.realm === "human" ? (
            gaps.length === 0 ? (
              <p className="mt-3 text-sm text-primary">Условия уже собраны. Дойдите до порога.</p>
            ) : (
              <ul className="mt-3 list-disc space-y-1 pl-4 text-sm text-muted-foreground">
                {gaps.map((gap) => (
                  <li key={gap}>{gap}</li>
                ))}
              </ul>
            )
          ) : (
            <p className="mt-3 text-sm text-primary">
              Текущее рождение не человеческое. Сначала должно возникнуть человеческое рождение.
            </p>
          )}
        </div>
      </section>

      {state.phase === "choice" ? (
        <ChoiceDialog
          state={state}
          onChoose={(index) => setState((current) => choose(current, index))}
        />
      ) : null}

      {state.phase === "gate" ? (
        <Modal title="Порог освобождения">
          <p className="leading-7 text-muted-foreground">{state.gateNote}</p>
          <Button className="mt-5 h-11 px-5" onClick={() => setState((current) => leaveSamsara(current))}>
            Выйти из круга
          </Button>
        </Modal>
      ) : null}

      {state.phase === "rebirth" && state.rebirthTo ? (
        <Modal title={`Перерождение: ${REALMS[state.rebirthTo].name}`}>
          <p className="leading-7 text-muted-foreground">{state.rebirthReason}</p>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            {REALMS[state.rebirthTo].simile}
          </p>
          <Button className="mt-5 h-11 px-5" onClick={() => setState((current) => acceptRebirth(current))}>
            Принять рождение
          </Button>
        </Modal>
      ) : null}

      {canonOpen ? <Canon onClose={() => setCanonOpen(false)} /> : null}
    </main>
  );
}

function ChoiceDialog({
  state,
  onChoose,
}: {
  state: GameState;
  onChoose: (index: number) => void;
}) {
  const field = realmById(state.realm).fields.find((item) => item.id === state.pendingFieldId);
  if (!field?.choices) return null;
  return (
    <Modal title={field.name}>
      <p className="leading-7 text-muted-foreground">{field.text}</p>
      <p className="mt-2 text-sm text-primary">Здесь цепь можно не продолжить.</p>
      <div className="mt-5 grid gap-2">
        {field.choices.map((choice, index) => (
          <Button
            key={choice.label}
            variant={index === 0 ? "outline" : "default"}
            className="h-auto justify-start px-4 py-3 text-left whitespace-normal"
            onClick={() => onChoose(index)}
          >
            <span>
              <span className="block">{choice.label}</span>
              <span className="block text-xs font-normal opacity-80">{choice.detail}</span>
            </span>
          </Button>
        ))}
      </div>
    </Modal>
  );
}

function Modal({ title, children }: { title: string; children: React.ReactNode }) {
  useEffect(() => {
    const dialog = document.getElementById("dialog-title");
    dialog?.parentElement?.querySelector("button")?.focus();
  }, [title]);
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 p-4 sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        className="w-full max-w-lg shadow-2xl"
      >
        <div className="scroll-edge" />
        <div className="scroll-panel p-5">
          <h2 id="dialog-title" className="text-2xl">
            {title}
          </h2>
          <div className="mt-3">{children}</div>
        </div>
        <div className="scroll-edge" />
      </div>
    </div>
  );
}

function Canon({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 p-4">
      <div className="mx-auto my-6 w-full max-w-2xl">
        <div className="scroll-edge" />
        <div className="scroll-panel p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-3xl">Что взято из канона</h2>
          <Button variant="outline" onClick={onClose}>
            Закрыть
          </Button>
        </div>
        <div className="mt-4 space-y-4 text-sm leading-7 text-muted-foreground">
          <p>
            В «Беседе об уделах» названы пять направлений рождения: ад, животные,
            голодные духи, люди и боги. Ниббана названа отдельно и не входит в этот список.
            АН 9.68, МН 12.
          </p>
          <p>
            Шестой сектор, асуры, взят из поздней схемы колеса. «Катхаваттху» сохраняет
            спор: тхеравада не считает асуров отдельным уделом.
          </p>
          <p>
            Поля проступков следуют десяти неблагим путям: убийство, взятие неданного,
            неверность, ложь, разделяющая речь, грубая речь, пустая болтовня, алчность,
            злонамеренность и ложный взгляд. МН 41. Рядом стоят пять правил (pañca-sīla), включая
            отказ от опьянения.
          </p>
          <p>
            Поля страстей берут три корня — жадность, ненависть, неведение — и пять помех:
            чувственное желание, злобу, лень и сонливость, беспокойство и раскаяние, сомнение.
            АН 3.69, АН 1.2.
          </p>
          <p>
            Добродетели: щедрость, правдивая речь, пять правил, правильный взгляд и четыре
            обители — любящая доброта, сострадание, сорадование и равностность. Мирские поля — восемь
            мирских условий: обретение и утрата, слава и бесславие, хвала и хула, удовольствие
            и боль. АН 8.6.
          </p>
          <p>
            Выход в этой игре открыт только человеку. Так правило задано для пути: в аду
            страдание не оставляет места практике, у богов наслаждение усыпляет. Канон
            подчёркивает редкость человеческого рождения и встречи с учением. Дхаммапада 182,
            СН 56.48. Образы уделов — яма с углями, яма с нечистотами, дерево с редкой тенью,
            дерево с глубокой тенью и дворец — из МН 12.
          </p>
          <p>
            Кто перерождается: по изложению В. Г. Лысенко темы анатты, неизменной самости нет.
            Есть поток обусловленных состояний. Рождение — возникновение этого потока при
            наличии условий, а не переход одной и той же самости из тела в тело.
          </p>
          <p>
            Условия, а не приговор: по изложению Лысенко темы пратитья-самутпады, в этой
            причинности нет отдельных причин и следствий, есть условия. Формула такая: при
            наличии А возникает Б. Выбор удела в игре взвешенно-случайный: это ближе к
            стечению условий, чем к приговору.
          </p>
          <p>
            Двенадцать звеньев идут от неведения к старости и смерти, а в обратном порядке
            с прекращением неведения прекращаются следующие звенья. Толкование через три
            жизни — одно из толкований, не единственное. Сопоставление звеньев с полями
            игры условное и не является каноническим.
          </p>
          <p>
            Слои традиции: уделы и неблагие пути взяты из сутт. Изображение колеса, Яма,
            три животных в ступице и шестой удел асуров относятся к поздней иконографии,
            известной прежде всего по тибетским образцам.
          </p>
        </div>
        </div>
        <div className="scroll-edge" />
      </div>
    </div>
  );
}
