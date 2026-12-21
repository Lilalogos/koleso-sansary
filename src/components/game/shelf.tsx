"use client";

import { useState } from "react";

export type ShelfTab = {
  id: string;
  label: string;
  content: React.ReactNode;
};

export function Shelf({ tabs }: { tabs: ShelfTab[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const current = tabs.find((tab) => tab.id === open);

  return (
    <section className="shelf" aria-label="Закладки рукописи">
      <div className="shelf-tabs">
        {tabs.map((tab) => {
          const isOpen = tab.id === open;
          return (
            <button
              key={tab.id}
              type="button"
              className={`shelf-tab ${isOpen ? "shelf-tab-open" : ""}`}
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : tab.id)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {current ? <div className="shelf-panel">{current.content}</div> : null}
    </section>
  );
}
