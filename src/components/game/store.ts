import {
  createGame,
  isPlayableSave,
} from "@/lib/game/engine";
import type { GameState } from "@/lib/game/types";

const SAVE_KEY = "koleso-sansary-v1";
const SERVER_STATE = createGame();

let memory: GameState = SERVER_STATE;
let hydrated = false;
let loadErrorMemory = "";
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function readSave(): GameState {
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

export function writeSave(next: GameState) {
  memory = next;
  loadErrorMemory = "";
  localStorage.setItem(SAVE_KEY, JSON.stringify(next));
  emit();
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function serverState() {
  return SERVER_STATE;
}

export function serverError() {
  return "";
}

export function clientError() {
  readSave();
  return loadErrorMemory;
}
