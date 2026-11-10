import Anthropic from "@anthropic-ai/sdk";

/** Claude's own reason for a rejected request. It never contains what we sent. */
function apiMessage(error: InstanceType<typeof Anthropic.APIError>): string {
  const body = error.error as { error?: { message?: unknown } } | undefined;
  const message = typeof body?.error?.message === "string" ? body.error.message.trim() : "";
  return message ? (message.endsWith(".") ? message : `${message}.`) : "the request was rejected.";
}

/**
 * An SDK error as a message that says what to do next. Most specific first.
 * `task` completes "Claude had a problem trying to …", e.g. "draft the brief".
 * Anything that isn't an API error is a bug, so it is rethrown.
 */
export function describeApiError(error: unknown, task: string): string {
  if (error instanceof Anthropic.RateLimitError) {
    return "Recruta is busy right now. Wait a minute, then try again.";
  }
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
    return "Recruta's connection to Claude isn't set up correctly. Check ANTHROPIC_API_KEY in .env.local.";
  }
  if (error instanceof Anthropic.BadRequestError) {
    return `Claude couldn't take this request: ${apiMessage(error)}`;
  }
  if (error instanceof Anthropic.APIConnectionError) {
    return "Recruta couldn't reach Claude. Check your connection and try again.";
  }
  if (error instanceof Anthropic.APIError) {
    return `Claude had a problem trying to ${task}. Try again in a moment.`;
  }
  throw error;
}
