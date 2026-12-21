"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

function subscribe() {
  return () => {};
}

function onClient() {
  return true;
}

function onServer() {
  return false;
}

export function Portal({ children }: { children: React.ReactNode }) {
  const mounted = useSyncExternalStore(subscribe, onClient, onServer);
  if (!mounted) return null;
  return createPortal(children, document.body);
}
