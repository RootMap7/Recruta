import "server-only";
import { formatDate } from "@/lib/dates";
import { formatMoney, type Currency } from "@/lib/money";
import { AdStreamSplitter, SOCIAL_MAX, parseHashtags, type AdPart } from "./ad-stream";
import { anthropic, refusalFallback } from "./client";
import { describeApiError } from "./errors";
import { aiModel } from "./models";
import { loadPrompt } from "./prompts";

export type AdTone = "professional" | "friendly";
export type AdOptions = { tone: AdTone; includeSalary: boolean; confidential: boolean };

/** Only what the ad needs from the job and client. No candidate data ever goes in. */
export type JobForAds = {
  title: string;
  clientName: string;
  industry: string | null;
  location: string | null;
  workMode: string | null;
  employmentType: string | null;
  salaryMinMinor: number | null;
  salaryMaxMinor: number | null;
  salaryCurrency: Currency;
  salaryPeriod: "monthly" | "annual";
  mustHaves: string[];
  niceToHaves: string[];
  responsibilities: string[];
  benefits: string[];
  deadline: string | null;
};

export type AdEvent =
  | { type: "delta"; part: AdPart; text: string }
  /** The model declined and a fallback model started again: clear what was shown. */
  | { type: "restart" }
  | { type: "done"; linkedin: string; social: string; hashtags: string[]; model: string; promptVersion: string }
  | { type: "error"; message: string };

const list = (items: string[]) => (items.length ? items.map((i) => `- ${i}`).join("\n") : "(none given)");

export function describeJobForAds(job: JobForAds, opts: AdOptions, applyLink: string): string {
  const pay =
    opts.includeSalary && (job.salaryMinMinor != null || job.salaryMaxMinor != null)
      ? [job.salaryMinMinor, job.salaryMaxMinor]
          .filter((v): v is number => v != null)
          .map((v) => formatMoney({ amountMinor: v, currency: job.salaryCurrency }))
          .join(" to ") + (job.salaryPeriod === "monthly" ? " per month" : " per year")
      : "Not to be shown";
  const company = opts.confidential
    ? `Confidential search: do not name the client. Describe it only as a company in ${job.industry ?? "its industry"}.`
    : `${job.clientName}${job.industry ? ` (${job.industry})` : ""}`;

  return [
    `Tone: ${opts.tone}`,
    `Job title: ${job.title}`,
    `Company: ${company}`,
    `Location: ${job.location ?? "Not stated"}`,
    `Work mode: ${job.workMode ?? "Not stated"}`,
    `Employment type: ${job.employmentType ?? "Not stated"}`,
    `Salary: ${pay}`,
    `Must-haves:\n${list(job.mustHaves)}`,
    `Nice-to-haves:\n${list(job.niceToHaves)}`,
    `Responsibilities:\n${list(job.responsibilities)}`,
    `Benefits:\n${list(job.benefits)}`,
    `Application deadline: ${job.deadline ? formatDate(job.deadline) : "None given"}`,
    `Apply link: ${applyLink}`,
  ].join("\n\n");
}

/** generate_ads (spec 5.2), streamed. Yields text as it arrives, then the finished ads or an error. */
export async function* generateAds(job: JobForAds, opts: AdOptions, applyLink: string): AsyncGenerator<AdEvent> {
  const { model, effort } = aiModel("generate_ads");
  const prompt = loadPrompt("generate_ads");
  let splitter = new AdStreamSplitter();

  try {
    const stream = anthropic().beta.messages.stream({
      ...refusalFallback(),
      model,
      max_tokens: 8000,
      output_config: { effort },
      system: [{ type: "text", text: prompt.text, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: `<job>\n${describeJobForAds(job, opts, applyLink)}\n</job>` }],
    });

    for await (const event of stream) {
      // A fallback block means the first model declined part-way; the next model starts over.
      if (event.type === "content_block_start" && (event.content_block.type as string) === "fallback") {
        splitter = new AdStreamSplitter();
        yield { type: "restart" };
      } else if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
        for (const piece of splitter.feed(event.delta.text)) yield { type: "delta", ...piece };
      }
    }
    for (const piece of splitter.end()) yield { type: "delta", ...piece };

    const final = await stream.finalMessage();
    if (final.stop_reason === "refusal") {
      yield { type: "error", message: "Recruta couldn't write ads for this job. Check the brief, or write the ads yourself." };
      return;
    }
    if (final.stop_reason === "max_tokens") {
      yield { type: "error", message: "The ads came out too long and were cut off. Try again." };
      return;
    }

    const linkedin = splitter.parts.linkedin.trim();
    const social = splitter.parts.social.trim();
    if (!linkedin || !social) {
      yield { type: "error", message: "Recruta's draft came back incomplete. Try again." };
      return;
    }
    const hashtags = parseHashtags(splitter.parts.hashtags || `${linkedin}\n${social}`);
    yield { type: "done", linkedin, social, hashtags, model: final.model, promptVersion: prompt.version };
  } catch (error) {
    yield { type: "error", message: describeApiError(error, "write the ads") };
  }
}

export { SOCIAL_MAX };
