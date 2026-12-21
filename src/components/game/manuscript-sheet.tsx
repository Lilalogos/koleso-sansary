"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { readSave, serverState, subscribe } from "@/components/game/store";

export function ManuscriptSheet({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(subscribe, readSave, serverState);
  const sheetRef = useRef<HTMLDivElement>(null);
  const realm = state.phase === "title" ? undefined : state.realm;
  const previousRealm = useRef(realm);

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet || !realm || previousRealm.current === realm) {
      previousRealm.current = realm;
      return;
    }
    previousRealm.current = realm;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    sheet.classList.remove("leaf-turning");
    void sheet.offsetWidth;
    sheet.classList.add("leaf-turning");
    const timer = window.setTimeout(() => sheet.classList.remove("leaf-turning"), 560);
    return () => window.clearTimeout(timer);
  }, [realm]);

  return (
    <div className="leaf-frame" data-realm={realm}>
      <div
        ref={sheetRef}
        className="manuscript-sheet flex min-h-[calc(100%-1.8rem)] flex-1 flex-col"
        data-realm={realm}
        data-phase={state.phase}
      >
        {children}
      </div>
    </div>
  );
}
