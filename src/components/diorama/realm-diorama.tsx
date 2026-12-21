"use client";

import { useEffect, useRef, useState } from "react";
import type { RealmId } from "@/lib/game/types";
import Diorama from "./diorama.js";
import "./realm-scenes.js";

const COPY: Record<RealmId, { title: string; means: string; hint: string }> = {
  hell: {
    title: "Яма с углями",
    means: "Жар поднимается над ямой. У края стоит фигура.",
    hint: "Нажмите яму, чтобы жар поднялся.",
  },
  ghost: {
    title: "Редкая тень",
    means: "Голодный дух стоит у дерева. Плод появляется и пропадает.",
    hint: "Наведите на дерево или нажмите чашу.",
  },
  animal: {
    title: "Выгон",
    means: "Зверь идёт по кругу и останавливается у ограды.",
    hint: "Наведите на зверя или нажмите ограду.",
  },
  asura: {
    title: "Спор",
    means: "Двое стоят друг против друга. Знамя качается.",
    hint: "Нажмите знамя.",
  },
  human: {
    title: "Дорога к дому",
    means: "Путник идёт к дому и возвращается. Над крышей поднимается дым.",
    hint: "Наведите на дом или нажмите фонарь.",
  },
  god: {
    title: "Дворец",
    means: "Дворец стоит на возвышении. Лампы горят по краям.",
    hint: "Нажмите дворец.",
  },
};

function findFigure(name: string) {
  for (let index = Diorama.figures.length - 1; index >= 0; index -= 1) {
    if (Diorama.figures[index]?.name === name) return Diorama.figures[index];
  }
  return null;
}

export function RealmDiorama({ realm }: { realm: RealmId }) {
  const host = useRef<HTMLDivElement>(null);
  const [read, setRead] = useState("");
  const copy = COPY[realm];

  useEffect(() => {
    const figure = findFigure(`realm-${realm}`);
    const element = host.current;
    if (!figure || !element) return;
    const context = Diorama.mount(figure, { el: element });
    const timer = window.setInterval(() => {
      const next = context.read || "";
      setRead((current) => (current === next ? current : next));
    }, 400);
    return () => {
      window.clearInterval(timer);
      context.destroy();
    };
  }, [realm]);

  return (
    <figure className="realm-diorama">
      <div
        ref={host}
        className="realm-diorama-stage"
        role="img"
        aria-label={`${copy.title}. ${copy.means}`}
      />
      <figcaption>
        <span className="block text-sm text-[#1c1712]">{copy.title}</span>
        <span className="mt-1 block text-xs leading-5 text-[#4a4036]">{copy.means}</span>
        <span className="mt-1 block text-xs leading-5 text-[#4a4036]">{copy.hint}</span>
        {read ? (
          <span className="mt-1 block text-xs text-[#7a5a1e]" aria-live="polite">
            {read}
          </span>
        ) : null}
      </figcaption>
    </figure>
  );
}
