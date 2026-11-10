import "server-only";
import Anthropic from "@anthropic-ai/sdk";

let client: Anthropic | undefined;

/** The one Claude client. Server-only: ANTHROPIC_API_KEY never reaches the browser. */
export function anthropic(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY is missing. Add it to .env.local.");
  }
  // Retries cover 429s, 5xx and dropped connections; the timeout bounds a hung request.
  client ??= new Anthropic({ maxRetries: 2, timeout: 120_000 });
  return client;
}

/**
 * Server-side refusal fallback: if the model declines, the API re-runs the request on a
 * fallback model it picks by refusal category. Spread into every beta messages request.
 */
export function refusalFallback(): { betas: Anthropic.Beta.AnthropicBeta[]; fallbacks: "default" } {
  return { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" };
}
