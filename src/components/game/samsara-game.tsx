"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Canon } from "@/components/game/canon";
import { FieldList, KIND_LABEL, PathLedger } from "@/components/game/field-list";
import { IsoDie } from "@/components/game/iso-die";
import { Meter } from "@/components/game/meters";
import { Portal } from "@/components/game/portal";
import { Seal } from "@/components/game/seal";
import { Shelf, type ShelfTab } from "@/components/game/shelf";
import { ChoiceDialog, Modal } from "@/components/game/modal";
import {
  clientError,
  readSave,
  serverError,
  serverState,
  subscribe,
  writeSave,
} from "@/components/game/store";
import { Wheel } from "@/components/game/wheel";
import {
  acceptRebirth,
  choose,
  currentRealmField,
  leaveSamsara,
  liberationGaps,
  startGame,
  takeTurn,
} from "@/lib/game/engine";
import { nidanaById, nidanaFor, nidanaNote } from "@/lib/game/nidanas";
import { REALMS, realmById } from "@/lib/game/realms";
import type { GameState } from "@/lib/game/types";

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

  const roll = useCallback(() => {
    if (state.phase !== "playing" || rolling) return;
    setRolling(true);
    const wait = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 420;
    window.setTimeout(() => {
      setState((current) => takeTurn(current));
      setRolling(false);
    }, wait);
  }, [rolling, state.phase]);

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
  }, [canonOpen, canRoll, roll]);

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
        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" className="h-11 px-5" onClick={restart}>
            Войти в круг
          </Button>
          <Button size="lg" variant="outline" className="h-11 px-5" onClick={() => setCanonOpen(true)}>
            Что взято из канона
          </Button>
        </div>
        {canonOpen ? (
          <Portal>
            <Canon onClose={() => setCanonOpen(false)} />
          </Portal>
        ) : null}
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

  const shelfTabs: ShelfTab[] = [
    {
      id: "path",
      label: "Путь",
      content: <FieldList fields={realm.fields} position={state.position} />,
    },
    {
      id: "log",
      label: "Летопись",
      content: <PathLedger state={state} gaps={gaps} />,
    },
  ];

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-3 py-5 sm:px-4">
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

      <section className="grid gap-5 lg:grid-cols-2 lg:items-start">
        <aside className="min-w-0">
          <div className="scroll-roller" aria-hidden="true" />
          <div className="thangka">
            <Wheel
              realm={state.realm}
              nidana={nidana.id}
              moonLit={state.phase === "gate"}
              fields={realm.fields}
              position={state.position}
            />
          </div>
          <div className="scroll-roller" aria-hidden="true" />
          <p className="thangka-caption">{realm.simile}</p>
          <p className="thangka-note">
            Камни в секторе — поля этой жизни. Кольцо с точкой — текущее поле. Луна вне
            круга — знак выхода.
          </p>
          <p className="thangka-note">{realm.source}</p>
          {realm.canon === "later-six" ? (
            <p className="thangka-note">
              Этот удел есть в поздней схеме шести миров. В палийском каноне уделов пять.
            </p>
          ) : null}
        </aside>

        <div className="min-w-0 space-y-4">
          <article className="paper-card story-leaf p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                  Поле {state.position + 1} из {realm.fields.length}
                </p>
                <h2 className="mt-1 text-2xl">{field.name}</h2>
                {field.pali ? <p className="text-sm text-primary">{field.pali}</p> : null}
              </div>
              <span className="kind-note">{KIND_LABEL[field.kind]}</span>
            </div>
            <p className="story-text mt-3">{field.text}</p>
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
          </article>

          <div className="dice-bar">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <IsoDie
                  value={state.lastRoll}
                  rolling={rolling}
                  disabled={!canRoll}
                  onRoll={roll}
                />
                <div>
                  <p className="dice-kicker text-sm">Кубик</p>
                  <p className="text-lg" aria-live="polite">
                    {state.skipNext
                      ? "Ход пропущен: ум омрачён"
                      : state.lastRoll
                        ? `Выпало ${state.lastRoll}`
                        : "Ещё не бросали"}
                  </p>
                  <p className="dice-hint text-xs">Пробел тоже бросает кубик.</p>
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

          <div className="paper-card grid gap-4 p-4 md:grid-cols-3">
            <Meter label="Заслуга" value={state.merit} max={24} kind="merit" />
            <Meter label="Омрачение" value={state.defilement} max={24} kind="defilement" />
            <Meter label="Мудрость" value={state.insight} max={12} kind="insight" />
          </div>

          <div className="flex flex-wrap gap-2 text-sm">
            <Seal met={state.heardDhamma}>
              {state.heardDhamma ? "Дхамма услышана" : "Дхамма ещё не услышана"}
            </Seal>
            <Seal met={state.rightView}>
              {state.rightView ? "Правильный взгляд" : "Ложный взгляд"}
            </Seal>
            <Seal met={state.precepts}>
              {state.precepts ? "Пять правил приняты" : "Пять правил не приняты"}
            </Seal>
            <Seal met>Жизнь {state.lives}</Seal>
          </div>
        </div>
      </section>

      <Shelf tabs={shelfTabs} />

      {state.phase === "choice" ? (
        <Portal>
          <ChoiceDialog
            state={state}
            onChoose={(index) => setState((current) => choose(current, index))}
          />
        </Portal>
      ) : null}

      {state.phase === "gate" ? (
        <Portal>
          <Modal title="Порог освобождения">
            <p className="leading-7 text-muted-foreground">{state.gateNote}</p>
            <Button className="mt-5 h-11 px-5" onClick={() => setState((current) => leaveSamsara(current))}>
              Выйти из круга
            </Button>
          </Modal>
        </Portal>
      ) : null}

      {state.phase === "rebirth" && state.rebirthTo ? (
        <Portal>
          <Modal title={`Перерождение: ${REALMS[state.rebirthTo].name}`}>
            <p className="leading-7 text-muted-foreground">{state.rebirthReason}</p>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              {REALMS[state.rebirthTo].simile}
            </p>
            <Button className="mt-5 h-11 px-5" onClick={() => setState((current) => acceptRebirth(current))}>
              Принять рождение
            </Button>
          </Modal>
        </Portal>
      ) : null}

      {canonOpen ? (
        <Portal>
          <Canon onClose={() => setCanonOpen(false)} />
        </Portal>
      ) : null}
    </main>
  );
}
