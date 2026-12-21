import { realmById } from "./realms";
import type { GameState } from "./types";

export type NidanaId =
  | "avijja"
  | "sankhara"
  | "vinnana"
  | "nama-rupa"
  | "salayatana"
  | "phassa"
  | "vedana"
  | "tanha"
  | "upadana"
  | "bhava"
  | "jati"
  | "jara-marana";

export type Nidana = {
  id: NidanaId;
  pali: string;
  sanskrit: string;
  name: string;
  emblem: string;
  text: string;
  source: string;
};

export const NIDANAS: Nidana[] = [
  {
    id: "avijja",
    pali: "avijjā",
    sanskrit: "avidyā",
    name: "неведение",
    emblem: "слепой старик с посохом",
    text: "Невидение условий, при которых возникает страдание. С прекращением неведения прекращаются следующие звенья.",
    source: "двенадцать звеньев; СН 12.1",
  },
  {
    id: "sankhara",
    pali: "saṅkhārā",
    sanskrit: "saṃskārāḥ",
    name: "санкхары",
    emblem: "гончар",
    text: "Обусловленные формирующие силы. При наличии неведения возникают санкхары.",
    source: "двенадцать звеньев; СН 12.1",
  },
  {
    id: "vinnana",
    pali: "viññāṇa",
    sanskrit: "vijñāna",
    name: "сознание",
    emblem: "обезьяна",
    text: "Сознание возникает при наличии санкхар и само становится условием следующего звена.",
    source: "двенадцать звеньев; СН 12.1",
  },
  {
    id: "nama-rupa",
    pali: "nāma-rūpa",
    sanskrit: "nāma-rūpa",
    name: "имя и форма",
    // требует сверки: в одних наборах это ладья с людьми, в других — связка тростника
    emblem: "человек в ладье",
    text: "Имя и форма возникают при наличии сознания: так складывается этот психофизический поток.",
    source: "двенадцать звеньев; СН 12.1",
  },
  {
    id: "salayatana",
    pali: "saḷāyatana",
    sanskrit: "ṣaḍāyatana",
    name: "шесть опор",
    // требует сверки: часто рисуют пустой дом или дом с окнами
    emblem: "пустой дом с шестью окнами",
    text: "Шесть опор чувств возникают при наличии имени и формы.",
    source: "двенадцать звеньев; СН 12.1",
  },
  {
    id: "phassa",
    pali: "phassa",
    sanskrit: "sparśa",
    name: "касание",
    emblem: "обнимающаяся пара",
    text: "Касание возникает при встрече опоры, предмета и сознания.",
    source: "двенадцать звеньев; СН 12.1",
  },
  {
    id: "vedana",
    pali: "vedanā",
    sanskrit: "vedanā",
    name: "чувство",
    // требует сверки: устойчивый образ — человек со стрелой в глазу
    emblem: "человек со стрелой в глазу",
    text: "Чувство возникает при наличии касания: приятное, неприятное или ни то ни другое.",
    source: "двенадцать звеньев; СН 12.1",
  },
  {
    id: "tanha",
    pali: "taṇhā",
    sanskrit: "tṛṣṇā",
    name: "жажда",
    // требует сверки: часто человек, которому подносят питьё
    emblem: "человек, которому подносят питьё",
    text: "Жажда возникает при наличии чувства. Здесь цепь ещё можно не продолжить.",
    source: "двенадцать звеньев; СН 12.1",
  },
  {
    id: "upadana",
    pali: "upādāna",
    sanskrit: "upādāna",
    name: "присвоение",
    // требует сверки: часто обезьяна, срывающая плод
    emblem: "обезьяна, срывающая плод",
    text: "Присвоение возникает при наличии жажды: цепляние за чувственное, взгляды, обряды или речь о самости.",
    source: "двенадцать звеньев; СН 12.1",
  },
  {
    id: "bhava",
    pali: "bhava",
    sanskrit: "bhava",
    name: "становление",
    // требует сверки: часто беременная женщина
    emblem: "беременная женщина",
    text: "Становление возникает при наличии присвоения и становится условием рождения.",
    source: "двенадцать звеньев; СН 12.1",
  },
  {
    id: "jati",
    pali: "jāti",
    sanskrit: "jāti",
    name: "рождение",
    // требует сверки: часто женщина, рождающая ребёнка
    emblem: "женщина с новорождённым",
    text: "Рождение возникает при наличии становления. Это возникновение потока в новом уделе, а не переход неизменной самости.",
    source: "двенадцать звеньев; СН 12.1",
  },
  {
    id: "jara-marana",
    pali: "jarā-maraṇa",
    sanskrit: "jarā-maraṇa",
    name: "старость и смерть",
    emblem: "человек, несущий труп",
    text: "При наличии рождения возникают старость и смерть. Круг продолжается, пока сохраняются условия.",
    source: "двенадцать звеньев; СН 12.1",
  },
];

const BY_ID = Object.fromEntries(NIDANAS.map((item) => [item.id, item])) as Record<
  NidanaId,
  Nidana
>;

export function nidanaById(id: NidanaId): Nidana {
  return BY_ID[id];
}

export function nidanaFor(state: GameState): NidanaId {
  if (state.phase === "choice") return "vedana";
  if (state.phase === "liberated" || state.phase === "gate") return "avijja";
  if (state.phase === "rebirth" || state.phase === "title") return "jati";

  const field = realmById(state.realm).fields[state.position];
  if (!field) return "jati";
  if (field.kind === "birth") return "jati";
  if (field.kind === "death") return "jara-marana";
  if (field.kind === "worldly") return "vedana";
  if (field.kind === "passion") return "tanha";
  if (field.kind === "vice") return "upadana";
  if (field.kind === "practice" || field.kind === "gate") return "avijja";
  return "vedana";
}

export function nidanaNote(state: GameState): string {
  if (state.phase === "choice") return "Здесь цепь можно не продолжить.";
  const id = nidanaFor(state);
  if (id === "avijja" && state.phase !== "title") {
    return "Обратный ход: с прекращением неведения прекращаются следующие звенья.";
  }
  return "";
}
