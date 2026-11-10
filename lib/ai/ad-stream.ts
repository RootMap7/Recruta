export type AdPart = "linkedin" | "social" | "hashtags";

const MARKERS: Record<string, AdPart> = {
  "=== LINKEDIN ===": "linkedin",
  "=== SOCIAL ===": "social",
  "=== HASHTAGS ===": "hashtags",
};

/**
 * Splits generate_ads' streamed text into its three parts as it arrives, so each ad can
 * render progressively. Text is held back only while it might be the start of a marker.
 */
export class AdStreamSplitter {
  private part: AdPart | null = null;
  private pending = "";
  private atLineStart = true;
  readonly parts: Record<AdPart, string> = { linkedin: "", social: "", hashtags: "" };

  /** Feed a chunk; returns the text added to each part by it. */
  feed(chunk: string): { part: AdPart; text: string }[] {
    const out: { part: AdPart; text: string }[] = [];
    this.pending += chunk;

    while (this.pending) {
      if (this.atLineStart && this.pending.startsWith("=")) {
        const newline = this.pending.indexOf("\n");
        if (newline === -1) {
          // Might be a marker still arriving; wait unless it clearly isn't one.
          if (Object.keys(MARKERS).some((m) => m.startsWith(this.pending.trimEnd()))) break;
        } else {
          const line = this.pending.slice(0, newline).trim();
          if (MARKERS[line]) {
            this.part = MARKERS[line];
            this.pending = this.pending.slice(newline + 1);
            continue;
          }
        }
      }
      const newline = this.pending.indexOf("\n");
      const take = newline === -1 ? this.pending.length : newline + 1;
      const text = this.pending.slice(0, take);
      this.pending = this.pending.slice(take);
      this.atLineStart = text.endsWith("\n");
      if (this.part) {
        this.parts[this.part] += text;
        out.push({ part: this.part, text });
      }
    }
    return out;
  }

  /** Flush anything held back, at the end of the stream. */
  end(): { part: AdPart; text: string }[] {
    const rest = this.pending;
    this.pending = "";
    if (!rest || !this.part) return [];
    this.parts[this.part] += rest;
    return [{ part: this.part, text: rest }];
  }
}

export function parseHashtags(text: string): string[] {
  return [...new Set(text.match(/#[\p{L}\p{N}_]+/gu) ?? [])].slice(0, 8);
}

export const SOCIAL_MAX = 600;
