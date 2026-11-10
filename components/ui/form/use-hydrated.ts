"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * False in the server HTML and during hydration, true once React runs in the browser.
 * Forms render a skeleton until then: react-hook-form resets fields when it starts, so
 * anything typed into server-rendered inputs before that would be lost.
 */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
