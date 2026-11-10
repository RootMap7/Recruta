"use client";

import { createContext, useContext } from "react";

// Next keeps recently visited pages in the DOM (hidden) so Back is instant. Two forms can be
// in the document at once, so field ids get a per-form prefix to stay unique.
export const IdPrefixContext = createContext("form");

export function useFieldId() {
  const prefix = useContext(IdPrefixContext);
  return (name: string) => `${prefix}-${name}`;
}
