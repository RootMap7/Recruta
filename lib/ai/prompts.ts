import "server-only";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export type Prompt = { text: string; version: string };

const loaded = new Map<string, Prompt>();

/**
 * A system prompt from prompts/<name>.md. The version is a short hash of the text, stored with
 * every AI output so a result can be traced to the exact prompt that produced it.
 * next.config.ts includes prompts/ in the server bundle.
 */
export function loadPrompt(name: string): Prompt {
  let prompt = loaded.get(name);
  if (!prompt) {
    const text = readFileSync(join(process.cwd(), "prompts", `${name}.md`), "utf8").trim();
    const version = `${name}@${createHash("sha256").update(text).digest("hex").slice(0, 8)}`;
    prompt = { text, version };
    loaded.set(name, prompt);
  }
  return prompt;
}
