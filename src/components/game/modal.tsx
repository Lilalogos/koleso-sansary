"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { realmById } from "@/lib/game/realms";
import type { GameState } from "@/lib/game/types";

export function ChoiceDialog({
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
            className="choice-seal h-auto justify-start px-4 py-3 text-left whitespace-normal"
            onClick={() => onChoose(index)}
          >
            <span>
              <span className="block">{choice.label}</span>
              <span className="block text-xs font-normal">{choice.detail}</span>
            </span>
          </Button>
        ))}
      </div>
    </Modal>
  );
}

export function Modal({ title, children }: { title: string; children: React.ReactNode }) {
  useEffect(() => {
    const dialog = document.getElementById("dialog-title");
    dialog?.parentElement?.querySelector("button")?.focus();
  }, [title]);
  return (
    <div className="modal-veil fixed inset-0 z-40 flex items-end justify-center p-4 sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        className="scroll-stack w-full max-w-lg"
      >
        <div className="scroll-roller" aria-hidden="true" />
        <div className="scroll-panel p-5">
          <h2 id="dialog-title" className="text-2xl">
            {title}
          </h2>
          <div className="mt-3">{children}</div>
        </div>
        <div className="scroll-roller" aria-hidden="true" />
      </div>
    </div>
  );
}
