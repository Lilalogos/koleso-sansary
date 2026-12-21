"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { REALM_ORDER, REALMS, realmById } from "@/lib/game/realms";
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

const PIPS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function Die({ value, rolling }: { value: number | null; rolling: boolean }) {
  const face = value ?? 1;
  const lit = new Set(PIPS[face]);
  return (
    <div className={`die ${rolling ? "rolling" : ""}`} aria-hidden="true">
      {Array.from({ length: 9 }, (_, index) => (
        <span key={index} style={{ opacity: lit.has(index) ? 1 : 0 }} />
      ))}
    </div>
  );
}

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
      <div className="h-2 overflow-hidden rounded-full bg-black/30">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${(value / max) * 100}%`, background: tone }}
        />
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

function Wheel({ realm }: { realm: RealmId }) {
  const active = REALM_ORDER.indexOf(realm);
  return (
    <svg viewBox="0 0 240 240" className="mx-auto h-52 w-52 sm:h-60 sm:w-60" role="img" aria-label="Колесо уделов">
      {REALM_ORDER.map((id, index) => {
        const start = (index / REALM_ORDER.length) * Math.PI * 2 - Math.PI / 2;
        const end = ((index + 1) / REALM_ORDER.length) * Math.PI * 2 - Math.PI / 2;
        const large = 0;
        const x1 = 120 + Math.cos(start) * 104;
        const y1 = 120 + Math.sin(start) * 104;
        const x2 = 120 + Math.cos(end) * 104;
        const y2 = 120 + Math.sin(end) * 104;
        const mid = (start + end) / 2;
        const lx = 120 + Math.cos(mid) * 74;
        const ly = 120 + Math.sin(mid) * 74;
        const selected = index === active;
        return (
          <g key={id}>
            <path
              d={`M120 120 L${x1} ${y1} A104 104 0 ${large} 1 ${x2} ${y2} Z`}
              fill={REALMS[id].tone}
              opacity={selected ? 1 : 0.38}
              stroke="#161310"
              strokeWidth="2"
            />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#1a140e"
              fontSize="13"
              fontWeight="700"
            >
              {WHEEL_LABEL[id]}
            </text>
          </g>
        );
      })}
      <circle cx="120" cy="120" r="30" fill="#161310" stroke="#e0a24a" strokeWidth="2" />
      <text x="120" y="116" textAnchor="middle" fill="#f4ead8" fontSize="10">
        выход
      </text>
      <text x="120" y="130" textAnchor="middle" fill="#e0a24a" fontSize="10">
        человек
      </text>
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

  function roll() {
    if (state.phase !== "playing" || rolling) return;
    setRolling(true);
    window.setTimeout(() => {
      setState((current) => takeTurn(current));
      setRolling(false);
    }, 420);
  }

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
          проступки и страсти копят омрачение. После смерти камма ведёт в один из уделов.
          Выйти из круга можно только человеком.
        </p>
        {loadError ? <p className="mt-4 text-sm text-destructive">{loadError}</p> : null}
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
          Вы вышли из сансары в человеческой жизни. Ниббана в каноне стоит отдельно от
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
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-5 pb-28 lg:pb-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs tracking-[0.16em] text-primary uppercase">Колесо сансары</p>
          <h1 className="text-3xl sm:text-4xl">
            {realm.name}
            <span className="ml-2 text-lg text-muted-foreground">{realm.pali}</span>
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setCanonOpen((open) => !open)}>
            Канон
          </Button>
          <Button variant="ghost" onClick={restart}>
            Новый путь
          </Button>
        </div>
      </header>

      <section className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <aside className="rounded-2xl border border-border bg-card/80 p-4">
          <Wheel realm={state.realm} />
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
          <div className="grid gap-3 rounded-2xl border border-border bg-card/80 p-4 sm:grid-cols-3">
            <Meter label="Заслуга" value={state.merit} max={24} tone="#e0a24a" />
            <Meter label="Омрачение" value={state.defilement} max={24} tone="#c45c4a" />
            <Meter label="Мудрость" value={state.insight} max={12} tone="#d7e2c8" />
          </div>

          <div className="flex flex-wrap gap-2 text-sm">
            <Badge variant={state.heardDhamma ? "default" : "outline"}>
              {state.heardDhamma ? "Дхамма услышана" : "Дхамма ещё не услышана"}
            </Badge>
            <Badge variant={state.rightView ? "secondary" : "destructive"}>
              {state.rightView ? "Правильный взгляд" : "Ложный взгляд"}
            </Badge>
            <Badge variant={state.precepts ? "secondary" : "outline"}>
              {state.precepts ? "Заповеди приняты" : "Заповеди не приняты"}
            </Badge>
            <Badge variant="outline">Жизнь {state.lives}</Badge>
          </div>

          <div className="rounded-2xl border border-border bg-card/80 p-4">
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
            {state.gateNote && state.phase === "playing" ? (
              <p className="mt-3 text-sm text-primary">Порог: {state.gateNote}</p>
            ) : null}
            {state.seedNote ? (
              <p className="mt-2 text-sm text-muted-foreground">{state.seedNote}</p>
            ) : null}
          </div>

          <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
            {realm.fields.map((item, index) => {
              const here = index === state.position;
              return (
                <li
                  key={item.id}
                  className={`rounded-xl border px-3 py-2 ${
                    here ? "border-primary bg-primary/15" : "border-border bg-black/15"
                  }`}
                >
                  <p className="text-[11px] text-muted-foreground">
                    {index + 1} · {KIND_LABEL[item.kind]}
                  </p>
                  <p className="text-sm leading-5">{item.name}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <div className="rounded-2xl border border-border bg-card/80 p-4">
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

        <div className="rounded-2xl border border-border bg-card/80 p-4">
          <h2 className="text-xl">Условия выхода</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Только человек, у порога, если услышана Дхамма, взгляд правильный, приняты
            заповеди, мудрость не ниже {LIBERATION.insight}, и заслуга не меньше омрачения.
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
              Сейчас вы не человек. Сначала нужно снова родиться в человеческом уделе.
            </p>
          )}
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-0 border-t border-border bg-[#161310]/95 p-3 backdrop-blur lg:static lg:rounded-2xl lg:border lg:bg-card/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Die value={state.lastRoll} rolling={rolling} />
            <div>
              <p className="text-sm text-muted-foreground">Кубик</p>
              <p className="text-lg">
                {state.skipNext
                  ? "Ход пропущен: ум омрачён"
                  : state.lastRoll
                    ? `Выпало ${state.lastRoll}`
                    : "Ещё не бросали"}
              </p>
            </div>
          </div>
          <Button
            size="lg"
            className="h-12 px-5"
            disabled={state.phase !== "playing" || rolling}
            onClick={roll}
          >
            {state.skipNext ? "Пропустить ход" : rolling ? "Кубик катится…" : "Бросить кубик"}
          </Button>
        </div>
      </div>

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
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 p-4 sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        className="w-full max-w-lg rounded-2xl border border-border bg-card p-5 shadow-2xl"
      >
        <h2 id="dialog-title" className="text-2xl">
          {title}
        </h2>
        <div className="mt-3">{children}</div>
      </div>
    </div>
  );
}

function Canon({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 p-4">
      <div className="mx-auto my-6 w-full max-w-2xl rounded-2xl border border-border bg-card p-5">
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
            злонамеренность и ложный взгляд. МН 41. Рядом стоят пять заповедей, включая
            отказ от опьянения.
          </p>
          <p>
            Поля страстей берут три корня — жадность, ненависть, неведение — и пять помех:
            чувственное желание, злобу, лень и сонливость, беспокойство и раскаяние, сомнение.
            АН 3.69, АН 1.2.
          </p>
          <p>
            Добродетели: щедрость, правдивая речь, заповеди, правильный взгляд и четыре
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
        </div>
      </div>
    </div>
  );
}
