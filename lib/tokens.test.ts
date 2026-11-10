import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import tokens from "@/docs/design-system/tokens.json";

const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");

function declared(name: string): string | undefined {
  const match = css.match(new RegExp(`--${name}:\\s*([^;]+);`));
  return match?.[1].trim();
}

const norm = (v: string) => v.replace(/\s+/g, "").toLowerCase();

describe("app/globals.css matches docs/design-system/tokens.json", () => {
  it.each(tokens.color.tokens.map((t) => [t.name, t.value]))("colour %s", (name, value) => {
    // {blue} in tokens.json is an alias, written var(--blue) in CSS.
    const expected = value.startsWith("{") ? `var(--${value.slice(1, -1)})` : value;
    expect(declared(name)).toBe(expected);
    expect(declared(`color-${name}`)).toBe(`var(--${name})`);
  });

  it.each(tokens.spacing.tokens.map((t) => [t.name, t.value]))("spacing %s", (name, value) => {
    expect(declared(name)).toBe(value);
    // Utilities use space-N = N × 4px, so the names must line up with the 4px base.
    expect(parseInt(value)).toBe(Number(name.replace("space-", "")) * 4);
  });

  it.each(tokens.radius.tokens.map((t) => [t.name, t.value]))("radius %s", (name, value) => {
    expect(declared(name)).toBe(value);
  });

  it.each(tokens.shadow.tokens.map((t) => [t.name, t.value]))("shadow %s", (name, value) => {
    expect(norm(declared(name) ?? "")).toBe(norm(value));
  });

  const styles = tokens.type.groups.flatMap((g) => g.styles);
  it.each(styles.map((s) => [s.name, s] as const))("type %s", (name, s) => {
    expect(declared(`text-${name}`)).toBe(s.fontSize);
    expect(declared(`text-${name}--line-height`)).toBe(s.lineHeight);
    expect(declared(`text-${name}--font-weight`)).toBe(String(s.fontWeight));
    const tracking = "letterSpacing" in s ? s.letterSpacing : undefined;
    expect(declared(`text-${name}--letter-spacing`)).toBe(tracking);
  });

  it("font stacks keep the documented fallbacks", () => {
    const fallback = (stack: string) => stack.split(",").slice(1).map((f) => f.trim()).join(", ");
    expect(declared("font-display")).toContain(fallback(tokens.type.families.display));
    expect(declared("font-text")).toBe(tokens.type.families.text);
    expect(declared("font-mono")).toContain(fallback(tokens.type.families.mono));
  });
});
