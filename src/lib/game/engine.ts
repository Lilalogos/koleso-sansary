import { REALMS, realmById } from "./realms";
import type {
  Field,
  FieldEffect,
  GameState,
  Mark,
  RealmId,
  Rng,
} from "./types";

const MERIT_MAX = 24;
const DEFILEMENT_MAX = 24;
const INSIGHT_MAX = 12;

export const LIBERATION = {
  insight: 6,
  heard: true,
} as const;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function log(state: GameState, text: string): GameState {
  const entry = { id: `${state.log.length}-${text.slice(0, 24)}`, text };
  return { ...state, log: [entry, ...state.log].slice(0, 12) };
}

export function createGame(): GameState {
  return {
    phase: "title",
    realm: "human",
    position: 0,
    merit: 4,
    defilement: 3,
    insight: 0,
    heardDhamma: false,
    rightView: true,
    precepts: false,
    skipNext: false,
    lives: 1,
    marks: [],
    lastRoll: null,
    pendingFieldId: null,
    rebirthTo: null,
    rebirthReason: "",
    gateNote: "",
    log: [],
    seedNote: "",
  };
}

export function startGame(): GameState {
  const state = createGame();
  return log(
    {
      ...state,
      phase: "playing",
    },
    "Возникло человеческое рождение. Бросьте кубик и идите по полям этой жизни.",
  );
}

function currentField(state: GameState): Field {
  return realmById(state.realm).fields[state.position];
}

function applyEffect(state: GameState, effect: FieldEffect | undefined): GameState {
  if (!effect) return state;
  const human = state.realm === "human";
  let insightDelta = effect.insight ?? 0;
  if (!human && insightDelta > 0) insightDelta = 0;

  let next: GameState = {
    ...state,
    merit: clamp(state.merit + (effect.merit ?? 0), 0, MERIT_MAX),
    defilement: clamp(
      state.defilement + (effect.defilement ?? 0),
      0,
      DEFILEMENT_MAX,
    ),
    insight: clamp(state.insight + insightDelta, 0, INSIGHT_MAX),
    heardDhamma: effect.forgetDhamma
      ? false
      : effect.heardDhamma
        ? true
        : state.heardDhamma,
    rightView: effect.wrongView
      ? false
      : effect.rightView
        ? true
        : state.rightView,
    precepts: effect.precepts ? true : state.precepts,
    skipNext: effect.skipNext ? true : state.skipNext,
    marks: effect.mark ? [...state.marks, effect.mark] : state.marks,
  };

  if (effect.note) next = log(next, effect.note);
  return next;
}

function describeDelta(before: GameState, after: GameState): string {
  const parts: string[] = [];
  const merit = after.merit - before.merit;
  const defilement = after.defilement - before.defilement;
  const insight = after.insight - before.insight;
  if (merit) parts.push(`заслуга ${merit > 0 ? "+" : ""}${merit}`);
  if (defilement) parts.push(`омрачение ${defilement > 0 ? "+" : ""}${defilement}`);
  if (insight) parts.push(`мудрость ${insight > 0 ? "+" : ""}${insight}`);
  if (!before.heardDhamma && after.heardDhamma) parts.push("Дхамма услышана");
  if (before.heardDhamma && !after.heardDhamma) parts.push("Дхамма забыта");
  if (before.rightView && !after.rightView) parts.push("взгляд стал ложным");
  if (!before.rightView && after.rightView) parts.push("взгляд выправлен");
  if (!before.precepts && after.precepts) parts.push("пять правил приняты");
  return parts.join(", ");
}

export function liberationGaps(state: GameState): string[] {
  const gaps: string[] = [];
  if (state.realm !== "human") {
    gaps.push("выйти из круга можно только в человеческом рождении");
  }
  if (!state.heardDhamma) gaps.push("в этой жизни не услышана Дхамма");
  if (!state.rightView) gaps.push("взгляд остаётся ложным");
  if (state.insight < LIBERATION.insight) {
    gaps.push(`мудрость ${state.insight} из ${LIBERATION.insight}`);
  }
  if (state.merit < state.defilement) {
    gaps.push("омрачение перевешивает заслугу");
  }
  if (!state.precepts) gaps.push("пять правил в этой жизни не приняты");
  return gaps;
}

function passHumanStations(state: GameState, from: number, to: number): GameState {
  if (state.realm !== "human") return state;
  const fields = realmById("human").fields;
  let next = state;
  for (let index = from + 1; index < to; index += 1) {
    const field = fields[index];
    if (field.id === "human-dhamma" && !next.heardDhamma) {
      next = applyEffect(next, { heardDhamma: true, insight: 1 });
      next = log(next, "По пути вы услышали Дхамму.");
    }
    if (field.id === "human-precepts" && !next.precepts) {
      next = applyEffect(next, { precepts: true, merit: 1 });
      next = log(next, "По пути приняты пять правил.");
    }
    if (field.id === "human-wrong") {
      next = applyEffect(next, { wrongView: true });
      next = log(next, "По пути взгляд стал ложным.");
    }
    if (field.id === "human-right") {
      next = log(next, "Поле правильного взгляда пройдено мимо. Чтобы выправить взгляд, на него нужно встать.");
    }
  }
  return next;
}

function gateState(state: GameState): GameState {
  const gaps = liberationGaps(state);
  if (gaps.length === 0) {
    return log(
      {
        ...state,
        phase: "gate",
        gateNote: "Условия созрели. Можно выйти из круга.",
      },
      "Порог освобождения открыт.",
    );
  }
  return log(
    {
      ...state,
      phase: "playing",
      gateNote: gaps.join("; "),
    },
    `Порог закрыт: ${gaps.join("; ")}.`,
  );
}

function resolveLanding(state: GameState, field: Field, rng: Rng): GameState {
  let next = log(state, `${field.name}. ${field.text}`);

  if (field.worldly) {
    const favorable = rng() < 0.5;
    const effect: FieldEffect = favorable
      ? { merit: 1, note: "Пришёл желанный мирской ветер: обретение, слава, хвала или удовольствие." }
      : { defilement: 1, note: "Пришёл нежеланный мирской ветер: утрата, бесславие, хула или боль." };
    const before = next;
    next = applyEffect(next, effect);
    const delta = describeDelta(before, next);
    if (delta) next = log(next, delta);
    return next;
  }

  if (field.choices?.length) {
    return {
      ...next,
      phase: "choice",
      pendingFieldId: field.id,
    };
  }

  const before = next;
  next = applyEffect(next, field.effect);
  const delta = describeDelta(before, next);
  if (delta) next = log(next, delta);

  if (field.kind === "gate") return gateState(next);
  if (field.kind === "death") return beginDeath(next, rng);
  return next;
}

function countMark(marks: Mark[], mark: Mark) {
  return marks.filter((item) => item === mark).length;
}

export function rebirthWeights(state: GameState): Record<RealmId, number> {
  const weights: Record<RealmId, number> = {
    hell: 2,
    ghost: 2,
    animal: 2,
    asura: 2,
    human: 6,
    god: 2,
  };

  const balance = state.merit - state.defilement;
  if (balance <= -4) {
    weights.hell += 4;
    weights.ghost += 3;
    weights.animal += 3;
  } else if (balance >= 4) {
    weights.human += 3;
    weights.god += 4;
  } else {
    weights.human += 3;
  }

  weights.hell += countMark(state.marks, "hell") * 5;
  weights.ghost += countMark(state.marks, "ghost") * 5;
  weights.animal += countMark(state.marks, "animal") * 4;
  weights.asura += countMark(state.marks, "asura") * 4;
  weights.god += countMark(state.marks, "god") * 3;

  if (state.precepts) weights.human += 4;
  if (state.insight >= 3) weights.human += 3;
  if (state.heardDhamma) weights.human += 2;
  if (!state.rightView) {
    weights.hell += 2;
    weights.animal += 2;
  }

  if (state.realm === "god") {
    weights.god = Math.max(1, weights.god - 2);
    weights.human += 2;
    if (state.merit <= 2) {
      weights.hell += 2;
      weights.ghost += 2;
    }
  }

  if (state.realm === "hell" || state.realm === "ghost" || state.realm === "animal") {
    weights.human += 3;
    weights[state.realm] = Math.max(1, weights[state.realm] - 2);
  }

  return weights;
}

function pickRealm(weights: Record<RealmId, number>, rng: Rng): RealmId {
  const entries = Object.entries(weights) as [RealmId, number][];
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  let ticket = rng() * total;
  for (const [realm, weight] of entries) {
    ticket -= weight;
    if (ticket <= 0) return realm;
  }
  return "human";
}

function reasonFor(state: GameState, realm: RealmId): string {
  const name = REALMS[realm].name;
  if (realm === "hell") {
    return `При таких условиях — тяжёлая злоба, убийство, перевес омрачения — возникает рождение в нирае. Удел: ${name}.`;
  }
  if (realm === "ghost") {
    return `При таких условиях — жадность и взятие неданного — возникает рождение среди голодных духов. Удел: ${name}.`;
  }
  if (realm === "animal") {
    return `При таких условиях — неведение и жизнь без ясного выбора — возникает рождение в животном лоне. Удел: ${name}.`;
  }
  if (realm === "asura") {
    return `При таких условиях — зависть и распря — возникает рождение в позднем уделе колеса. Удел: ${name}.`;
  }
  if (realm === "god") {
    return `При таких условиях — большая заслуга без прекращения круга — возникает небесное рождение, которое тоже конечно. Удел: ${name}.`;
  }
  return `При таких условиях — смешанная камма и человеческие условия — возникает редкое человеческое рождение. Удел: ${name}.`;
}

function beginDeath(state: GameState, rng: Rng): GameState {
  const weights = rebirthWeights(state);
  const realm = pickRealm(weights, rng);
  return log(
    {
      ...state,
      phase: "rebirth",
      rebirthTo: realm,
      rebirthReason: reasonFor(state, realm),
      pendingFieldId: null,
    },
    `Смерть в уделе «${realmById(state.realm).name}».`,
  );
}

const REALM_START: Record<
  RealmId,
  Pick<GameState, "merit" | "defilement" | "rightView">
> = {
  hell: { merit: 1, defilement: 8, rightView: false },
  ghost: { merit: 1, defilement: 7, rightView: false },
  animal: { merit: 2, defilement: 6, rightView: false },
  asura: { merit: 3, defilement: 6, rightView: false },
  human: { merit: 4, defilement: 3, rightView: true },
  god: { merit: 8, defilement: 2, rightView: true },
};

export function acceptRebirth(state: GameState): GameState {
  if (state.phase !== "rebirth" || !state.rebirthTo) return state;
  const realm = state.rebirthTo;
  const start = REALM_START[realm];
  const carried = state.insight;
  const next: GameState = {
    ...state,
    phase: "playing",
    realm,
    position: 0,
    merit: start.merit,
    defilement: start.defilement,
    insight: carried,
    heardDhamma: false,
    rightView: start.rightView,
    precepts: false,
    skipNext: false,
    lives: state.lives + 1,
    marks: [],
    lastRoll: null,
    pendingFieldId: null,
    rebirthTo: null,
    rebirthReason: "",
    gateNote: "",
    seedNote:
      carried > 0
        ? `След мудрости передан дальше по потоку: ${carried}.`
        : "",
  };
  return log(
    next,
    `Возникло рождение: ${REALMS[realm].name}. ${REALMS[realm].summary}`,
  );
}

export function rollDie(rng: Rng = Math.random): number {
  return 1 + Math.floor(rng() * 6);
}

export function takeTurn(state: GameState, rng: Rng = Math.random): GameState {
  if (state.phase !== "playing") return state;

  if (state.skipNext) {
    return log(
      { ...state, skipNext: false, lastRoll: null },
      "Ум в оцепенении или беспечности. Этот ход пропущен.",
    );
  }

  const roll = rollDie(rng);
  const fields = realmById(state.realm).fields;
  const destination = Math.min(state.position + roll, fields.length - 1);
  let next: GameState = {
    ...state,
    lastRoll: roll,
    gateNote: "",
  };
  next = log(next, `Выпало ${roll}.`);
  next = passHumanStations(next, state.position, destination);

  const passedGate =
    state.realm === "human" &&
    fields.some(
      (field, index) =>
        field.kind === "gate" && index > state.position && index < destination,
    );

  next = { ...next, position: destination };
  const landed = fields[destination];

  if (passedGate && landed.kind !== "gate") {
    const checked = gateState(next);
    if (checked.phase === "gate") return checked;
    next = checked;
  }

  return resolveLanding(next, landed, rng);
}

export function choose(state: GameState, choiceIndex: number, rng: Rng = Math.random): GameState {
  if (state.phase !== "choice" || !state.pendingFieldId) return state;
  const field = realmById(state.realm).fields.find(
    (item) => item.id === state.pendingFieldId,
  );
  const choice = field?.choices?.[choiceIndex];
  if (!field || !choice) return state;

  const before = state;
  let next = applyEffect(
    { ...state, phase: "playing", pendingFieldId: null },
    choice.effect,
  );
  next = log(next, `${choice.label}. ${choice.detail}`);
  const delta = describeDelta(before, next);
  if (delta) next = log(next, delta);
  if (field.kind === "death") return beginDeath(next, rng);
  return next;
}

export function leaveSamsara(state: GameState): GameState {
  if (state.phase !== "gate") return state;
  if (liberationGaps(state).length > 0) return state;
  return log(
    {
      ...state,
      phase: "liberated",
      gateNote: "",
    },
    "Жажда угасла, круг не продолжается. Ниббана не есть ещё один удел рождения.",
  );
}

export function currentRealmField(state: GameState): Field {
  return currentField(state);
}

function finite(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export function isPlayableSave(value: unknown): value is GameState {
  if (!value || typeof value !== "object") return false;
  const state = value as GameState;
  return (
    typeof state.realm === "string" &&
    state.realm in REALMS &&
    finite(state.position) &&
    finite(state.merit) &&
    finite(state.lives) &&
    Array.isArray(state.log)
  );
}
