export type RealmId = "hell" | "ghost" | "animal" | "human" | "asura" | "god";

export type FieldKind =
  | "birth"
  | "virtue"
  | "vice"
  | "passion"
  | "worldly"
  | "practice"
  | "gate"
  | "death";

export type Mark = "hell" | "ghost" | "animal" | "asura" | "god";

export type FieldEffect = {
  merit?: number;
  defilement?: number;
  insight?: number;
  heardDhamma?: boolean;
  rightView?: boolean;
  wrongView?: boolean;
  precepts?: boolean;
  skipNext?: boolean;
  mark?: Mark;
  forgetDhamma?: boolean;
  note?: string;
};

export type FieldChoice = {
  label: string;
  detail: string;
  effect: FieldEffect;
};

export type Field = {
  id: string;
  name: string;
  pali?: string;
  kind: FieldKind;
  text: string;
  source: string;
  effect?: FieldEffect;
  choices?: FieldChoice[];
  worldly?: boolean;
};

export type Realm = {
  id: RealmId;
  name: string;
  pali: string;
  canon: "five" | "later-six";
  tone: string;
  summary: string;
  simile: string;
  source: string;
  fields: Field[];
};

export type LogEntry = {
  id: string;
  text: string;
};

export type Phase = "title" | "playing" | "choice" | "gate" | "rebirth" | "liberated";

export type GameState = {
  phase: Phase;
  realm: RealmId;
  position: number;
  merit: number;
  defilement: number;
  insight: number;
  heardDhamma: boolean;
  rightView: boolean;
  precepts: boolean;
  skipNext: boolean;
  lives: number;
  marks: Mark[];
  lastRoll: number | null;
  pendingFieldId: string | null;
  rebirthTo: RealmId | null;
  rebirthReason: string;
  gateNote: string;
  log: LogEntry[];
  seedNote: string;
};

export type Rng = () => number;
