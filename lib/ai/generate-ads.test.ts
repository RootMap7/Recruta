import Anthropic from "@anthropic-ai/sdk";
import { beforeEach, describe, expect, it, vi } from "vitest";

const stream = vi.fn();
vi.mock("./client", () => ({
  anthropic: () => ({ beta: { messages: { stream } } }),
  refusalFallback: () => ({ betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" }),
}));

const { describeJobForAds, generateAds } = await import("./generate-ads");
type JobForAds = Parameters<typeof describeJobForAds>[0];

const job: JobForAds = {
  title: "Finance Manager",
  clientName: "Mwangaza Distributors Ltd",
  industry: "FMCG distribution",
  location: "Nairobi",
  workMode: "hybrid",
  employmentType: "Full-time, permanent",
  salaryMinMinor: 35_000_000,
  salaryMaxMinor: 45_000_000,
  salaryCurrency: "KES",
  salaryPeriod: "monthly",
  mustHaves: ["CPA-K"],
  niceToHaves: [],
  responsibilities: ["Lead month-end close"],
  benefits: ["Medical cover"],
  deadline: "2026-12-04",
};
const opts = { tone: "professional" as const, includeSalary: true, confidential: false };

/** A fake SDK stream: text deltas (optionally after a fallback block), then the final message. */
function fakeStream(chunks: string[], stop_reason = "end_turn", { fallbackAfter }: { fallbackAfter?: number } = {}) {
  const events: unknown[] = [];
  chunks.forEach((text, i) => {
    if (fallbackAfter === i) events.push({ type: "content_block_start", index: 1, content_block: { type: "fallback" } });
    events.push({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text } });
  });
  return {
    async *[Symbol.asyncIterator]() {
      yield* events;
    },
    finalMessage: async () => ({ model: "claude-opus-5-5", stop_reason }),
  };
}

async function collect(gen: AsyncGenerator<unknown>) {
  const out = [];
  for await (const e of gen) out.push(e);
  return out as { type: string; [k: string]: unknown }[];
}

const AD = ["=== LINKEDIN ===\nWe're hiring: Finance", " Manager\n=== SOC", "IAL ===\nWe're hiring #Hiring\n=== HASHTAGS ===\n#Hiring #NairobiJobs"];

describe("describeJobForAds", () => {
  it("never names a confidential client", () => {
    const text = describeJobForAds(job, { ...opts, confidential: true }, "https://recruta.app/apply/x");
    expect(text).not.toContain("Mwangaza");
    expect(text).toContain("Confidential search");
    expect(text).toContain("FMCG distribution");
  });

  it("leaves pay out unless the salary is to be shown", () => {
    expect(describeJobForAds(job, opts, "l")).toContain("Salary: KES 350,000 to KES 450,000 per month");
    expect(describeJobForAds(job, { ...opts, includeSalary: false }, "l")).toContain("Salary: Not to be shown");
  });
});

describe("generateAds", () => {
  beforeEach(() => stream.mockReset());

  it("streams each ad as it arrives, then the finished ads", async () => {
    stream.mockReturnValueOnce(fakeStream(AD));
    const events = await collect(generateAds(job, opts, "https://recruta.app/apply/x"));
    const linkedin = events.filter((e) => e.type === "delta" && e.part === "linkedin").map((e) => e.text).join("");
    expect(linkedin).toBe("We're hiring: Finance Manager\n");
    expect(events.at(-1)).toMatchObject({
      type: "done",
      linkedin: "We're hiring: Finance Manager",
      social: "We're hiring #Hiring",
      hashtags: ["#Hiring", "#NairobiJobs"],
      promptVersion: expect.stringMatching(/^generate_ads@/),
    });
    expect(stream.mock.calls[0][0]).toMatchObject({ model: "claude-opus-5-5", output_config: { effort: "low" }, fallbacks: "default" });
  });

  it("tells the page to start over when a fallback model takes over", async () => {
    stream.mockReturnValueOnce(fakeStream(["=== LINKEDIN ===\nHalf an ad\n", ...AD], "end_turn", { fallbackAfter: 1 }));
    const events = await collect(generateAds(job, opts, "l"));
    expect(events.map((e) => e.type)).toContain("restart");
    expect(events.at(-1)).toMatchObject({ type: "done", linkedin: "We're hiring: Finance Manager" });
  });

  it("reports a refusal instead of saving", async () => {
    stream.mockReturnValueOnce(fakeStream(["=== LINKEDIN ===\n"], "refusal"));
    const events = await collect(generateAds(job, opts, "l"));
    expect(events.at(-1)).toMatchObject({ type: "error" });
    expect(events.some((e) => e.type === "done")).toBe(false);
  });

  it("reports ads cut off by the length limit", async () => {
    stream.mockReturnValueOnce(fakeStream(AD, "max_tokens"));
    expect((await collect(generateAds(job, opts, "l"))).at(-1)).toMatchObject({ type: "error", message: expect.stringContaining("cut off") });
  });

  it("reports an incomplete reply", async () => {
    stream.mockReturnValueOnce(fakeStream(["=== LINKEDIN ===\nOnly one ad\n"]));
    expect((await collect(generateAds(job, opts, "l"))).at(-1)).toMatchObject({ type: "error", message: expect.stringContaining("incomplete") });
  });

  it("turns API errors into messages", async () => {
    stream.mockImplementationOnce(() => {
      throw new Anthropic.APIConnectionError({ message: "offline" });
    });
    expect((await collect(generateAds(job, opts, "l"))).at(-1)).toEqual({
      type: "error",
      message: "Recruta couldn't reach Claude. Check your connection and try again.",
    });
  });
});
