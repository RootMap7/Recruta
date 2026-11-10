import { describe, expect, it } from "vitest";
import { AdStreamSplitter, parseHashtags } from "./ad-stream";

const FULL = "=== LINKEDIN ===\nWe're hiring: Finance Manager\n- Lead close\n=== SOCIAL ===\nWe're hiring! Apply now #Hiring\n=== HASHTAGS ===\n#Hiring #NairobiJobs\n";

function feedInChunks(text: string, size: number) {
  const s = new AdStreamSplitter();
  const emitted: Record<string, string> = { linkedin: "", social: "", hashtags: "" };
  for (let i = 0; i < text.length; i += size) {
    for (const e of s.feed(text.slice(i, i + size))) emitted[e.part] += e.text;
  }
  for (const e of s.end()) emitted[e.part] += e.text;
  return { s, emitted };
}

describe("AdStreamSplitter", () => {
  it.each([1, 3, 7, 1000])("splits the parts correctly in chunks of %i characters", (size) => {
    const { s, emitted } = feedInChunks(FULL, size);
    expect(s.parts.linkedin).toBe("We're hiring: Finance Manager\n- Lead close\n");
    expect(s.parts.social).toBe("We're hiring! Apply now #Hiring\n");
    expect(s.parts.hashtags).toBe("#Hiring #NairobiJobs\n");
    // What streams out matches the final parts: no text lost, no marker leaked.
    expect(emitted).toEqual(s.parts);
  });

  it("keeps lines that start with = but aren't markers", () => {
    const { s } = feedInChunks("=== LINKEDIN ===\n== Not a marker ==\nText\n", 2);
    expect(s.parts.linkedin).toBe("== Not a marker ==\nText\n");
  });

  it("ignores anything before the first marker", () => {
    const { s } = feedInChunks("Sure, here you go.\n=== LINKEDIN ===\nAd\n", 4);
    expect(s.parts.linkedin).toBe("Ad\n");
  });

  it("keeps a final line with no newline", () => {
    const { s } = feedInChunks("=== HASHTAGS ===\n#Hiring", 5);
    expect(s.parts.hashtags).toBe("#Hiring");
  });
});

describe("parseHashtags", () => {
  it("finds unique hashtags", () => {
    expect(parseHashtags("#Hiring #NairobiJobs #Hiring #FinanceJobs")).toEqual(["#Hiring", "#NairobiJobs", "#FinanceJobs"]);
  });
});
