import Anthropic from "@anthropic-ai/sdk";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Brief } from "./schemas";

const create = vi.fn();
vi.mock("./client", () => ({
  anthropic: () => ({ beta: { messages: { create } } }),
  refusalFallback: () => ({ betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" }),
}));

const { extractBrief } = await import("./extract-brief");

const brief: Brief = {
  title: "Finance Manager",
  location: "Nairobi",
  work_mode: null,
  employment_type: null,
  salary_min: null,
  salary_max: null,
  currency: null,
  salary_period: null,
  must_haves: ["CPA-K"],
  nice_to_haves: [],
  min_years: 5,
  qualifications: [],
  responsibilities: [],
  benefits: [],
  start_date: null,
  deadline: null,
  questions_for_client: ["What is the salary range?"],
};

const reply = (text: string, stop_reason = "end_turn", model = "claude-opus-5-5") => ({
  model,
  stop_reason,
  content: [{ type: "text", text }],
});

describe("extractBrief", () => {
  beforeEach(() => create.mockReset());

  it("returns the draft with the model that answered and the prompt version", async () => {
    create.mockResolvedValueOnce(reply(JSON.stringify(brief)));
    const result = await extractBrief({ kind: "text", text: "Finance Manager, Nairobi. CPA-K required." });
    expect(result).toEqual({ ok: true, brief, model: "claude-opus-5-5", promptVersion: expect.stringMatching(/^extract_brief@[0-9a-f]{8}$/) });

    const params = create.mock.calls[0][0];
    expect(params).toMatchObject({ model: "claude-opus-5-5", output_config: { effort: "medium" }, fallbacks: "default" });
    expect(params.system[0].cache_control).toEqual({ type: "ephemeral" });
    expect(params.messages[0].content[0].text).toContain("<job_description>");
  });

  it("sends a PDF as a document block", async () => {
    create.mockResolvedValueOnce(reply(JSON.stringify(brief)));
    await extractBrief({ kind: "pdf", base64: "JVBERi0=" });
    expect(create.mock.calls[0][0].messages[0].content[0]).toMatchObject({ type: "document", source: { media_type: "application/pdf" } });
  });

  it("reports a refusal without retrying", async () => {
    create.mockResolvedValueOnce(reply("", "refusal"));
    const result = await extractBrief({ kind: "text", text: "x".repeat(50) });
    expect(result).toEqual({ ok: false, error: expect.stringContaining("Check it's a job description") });
    expect(create).toHaveBeenCalledTimes(1);
  });

  it("reports a description too long to finish", async () => {
    create.mockResolvedValueOnce(reply('{"title":', "max_tokens"));
    const result = await extractBrief({ kind: "text", text: "x".repeat(50) });
    expect(result).toEqual({ ok: false, error: expect.stringContaining("too long") });
  });

  it("retries once when the output doesn't validate", async () => {
    create.mockResolvedValueOnce(reply('{"title": 42}')).mockResolvedValueOnce(reply(JSON.stringify(brief)));
    const result = await extractBrief({ kind: "text", text: "x".repeat(50) });
    expect(result.ok).toBe(true);
    expect(create).toHaveBeenCalledTimes(2);
  });

  it("gives up after a second invalid output", async () => {
    create.mockResolvedValue(reply("not json"));
    const result = await extractBrief({ kind: "text", text: "x".repeat(50) });
    expect(result).toEqual({ ok: false, error: expect.stringContaining("incomplete twice") });
    expect(create).toHaveBeenCalledTimes(2);
  });

  it("turns a rate limit into a message that says what to do", async () => {
    create.mockRejectedValueOnce(new Anthropic.RateLimitError(429, { type: "error" }, "rate limited", new Headers()));
    const result = await extractBrief({ kind: "text", text: "x".repeat(50) });
    expect(result).toEqual({ ok: false, error: "Recruta is busy right now. Wait a minute, then try again." });
  });

  it("passes on Claude's reason when it rejects a request", async () => {
    create.mockRejectedValueOnce(
      new Anthropic.BadRequestError(400, { type: "error", error: { type: "invalid_request_error", message: "Your credit balance is too low to access the Anthropic API. Please go to Plans & Billing to upgrade or purchase credits." } }, "bad", new Headers()),
    );
    const result = await extractBrief({ kind: "text", text: "x".repeat(50) });
    expect(result).toEqual({ ok: false, error: expect.stringContaining("Your credit balance is too low") });
  });
});
