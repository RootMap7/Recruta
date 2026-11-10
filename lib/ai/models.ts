/**
 * Which model and effort each AI function uses. One place to change; each can be overridden
 * by an env var. Effort levels differ between models, so re-check effort when a model changes.
 */
export type AiFunction = "extract_brief" | "generate_ads" | "screen_cv" | "write_summary";
export type Effort = "low" | "medium" | "high" | "xhigh" | "max";

const TABLE: Record<AiFunction, { model: string; effort: Effort; env: string }> = {
  screen_cv: { model: "claude-sonnet-5-5", effort: "medium", env: "AI_MODEL_SCREENING" },
  extract_brief: { model: "claude-opus-5-5", effort: "medium", env: "AI_MODEL_BRIEF" },
  generate_ads: { model: "claude-opus-5-5", effort: "low", env: "AI_MODEL_ADS" },
  write_summary: { model: "claude-opus-5-5", effort: "medium", env: "AI_MODEL_SUMMARY" },
};

export function aiModel(fn: AiFunction): { model: string; effort: Effort } {
  const { model, effort, env } = TABLE[fn];
  return { model: process.env[env]?.trim() || model, effort };
}
