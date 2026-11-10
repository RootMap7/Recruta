import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { BetaContentBlockParam } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import { anthropic, refusalFallback } from "./client";
import { describeApiError } from "./errors";
import { aiModel } from "./models";
import { loadPrompt } from "./prompts";
import { BriefSchema, type Brief } from "./schemas";

export type BriefSource = { kind: "text"; text: string } | { kind: "pdf"; base64: string };

export type ExtractBriefResult =
  | { ok: true; brief: Brief; model: string; promptVersion: string }
  | { ok: false; error: string };

const FORMAT = betaZodOutputFormat(BriefSchema);

/**
 * extract_brief (spec 5.1): a client's job description in, a draft job record out.
 * The draft is never saved until the recruiter approves it on the job form.
 */
export async function extractBrief(source: BriefSource): Promise<ExtractBriefResult> {
  const { model, effort } = aiModel("extract_brief");
  const prompt = loadPrompt("extract_brief");

  // The system prompt is stable and cached; the job description comes after it.
  const content: BetaContentBlockParam[] =
    source.kind === "pdf"
      ? [
          { type: "document", source: { type: "base64", media_type: "application/pdf", data: source.base64 } },
          { type: "text", text: "Extract the hiring requirements from this job description." },
        ]
      : [{ type: "text", text: `Extract the hiring requirements from this job description.\n\n<job_description>\n${source.text}\n</job_description>` }];

  // One retry if the output doesn't validate; anything else is reported straight away.
  for (let attempt = 0; attempt < 2; attempt++) {
    let response: Anthropic.Beta.BetaMessage;
    try {
      response = await anthropic().beta.messages.create({
        ...refusalFallback(),
        model,
        max_tokens: 16000,
        output_config: { effort, format: FORMAT },
        system: [{ type: "text", text: prompt.text, cache_control: { type: "ephemeral" } }],
        messages: [{ role: "user", content }],
      });
    } catch (error) {
      return { ok: false, error: describeApiError(error, "draft the brief") };
    }

    // Check why the model stopped before reading what it wrote.
    if (response.stop_reason === "refusal") {
      return {
        ok: false,
        error: "Recruta couldn't draft a brief from this. Check it's a job description, or fill in the brief by hand.",
      };
    }
    if (response.stop_reason === "max_tokens") {
      return {
        ok: false,
        error: "This job description is too long to read in one go. Paste the main sections only, or fill in the brief by hand.",
      };
    }

    const text = response.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
    const parsed = safeJson(text);
    const result = BriefSchema.safeParse(parsed);
    if (result.success) {
      // response.model is the model that actually answered, which differs after a fallback.
      return { ok: true, brief: result.data, model: response.model, promptVersion: prompt.version };
    }
  }
  return { ok: false, error: "Recruta's draft came back incomplete twice. Try again, or fill in the brief by hand." };
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
