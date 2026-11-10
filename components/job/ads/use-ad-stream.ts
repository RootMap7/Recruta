"use client";

import { useCallback, useRef, useState } from "react";
import type { AdStreamMessage } from "@/app/api/jobs/[jobId]/ads/route";
import type { AdOptions } from "@/lib/ai/generate-ads";

export type AdStreamState =
  | { status: "idle" }
  | { status: "streaming"; linkedin: string; social: string }
  /** Both ads are stored; the text stays on screen while the saved versions load. */
  | { status: "saved"; linkedin: string; social: string }
  | { status: "error"; message: string };

/** Starts ad writing and reads the streamed text as it arrives. Calls onSaved once both ads are stored. */
export function useAdStream(jobId: string, onSaved: () => void) {
  const [state, setState] = useState<AdStreamState>({ status: "idle" });
  const abort = useRef<AbortController | null>(null);

  const start = useCallback(
    async (options: AdOptions) => {
      abort.current?.abort();
      const controller = new AbortController();
      abort.current = controller;
      setState({ status: "streaming", linkedin: "", social: "" });

      let response: Response;
      try {
        response = await fetch(`/api/jobs/${jobId}/ads`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(options),
          signal: controller.signal,
        });
      } catch {
        if (!controller.signal.aborted) setState({ status: "error", message: "Recruta couldn't start writing. Check your connection and try again." });
        return;
      }
      if (!response.ok || !response.body) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        setState({ status: "error", message: body?.error ?? "Recruta couldn't start writing. Try again." });
        return;
      }

      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      let finished = false;
      try {
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += value;
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.trim()) continue;
            const message = JSON.parse(line) as AdStreamMessage;
            if (message.type === "delta" && message.part !== "hashtags") {
              const part = message.part;
              setState((s) => (s.status === "streaming" ? { ...s, [part]: s[part] + message.text } : s));
            } else if (message.type === "restart") {
              setState({ status: "streaming", linkedin: "", social: "" });
            } else if (message.type === "error") {
              finished = true;
              setState({ status: "error", message: message.message });
            } else if (message.type === "saved") {
              finished = true;
              setState((s) => (s.status === "streaming" ? { ...s, status: "saved" } : s));
              onSaved();
            }
          }
        }
      } catch {
        if (controller.signal.aborted) return;
        finished = true;
        setState({ status: "error", message: "The connection dropped while writing. Try again." });
      }
      if (!finished) setState({ status: "error", message: "Writing stopped before the ads were saved. Try again." });
    },
    [jobId, onSaved],
  );

  const reset = useCallback(() => setState({ status: "idle" }), []);
  return { state, start, reset };
}
