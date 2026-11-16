import { ImageResponse } from "next/og";
import tokens from "@/docs/design-system/tokens.json";
import { SITE_NAME } from "@/lib/site";

export const alt = "Recruta: brief to shortlist in an afternoon. Recruitment software for independent recruiters in Kenya.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// CSS variables don't exist here, so colours are read from the same token file the app is checked against.
function color(name: string): string {
  const token = tokens.color.tokens.find((t) => t.name === name);
  if (!token) throw new Error(`Unknown colour token: ${name}`);
  return token.value;
}

const TAGS: [string, string][] = [
  ["Brief intake", "aqua"],
  ["Job ads", "sun"],
  ["CV screening", "lilac"],
  ["Shortlist packs", "orchid"],
  ["Invoices in KES", "coral"],
];

export default function OpengraphImage() {
  const ink = color("ink");
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: color("canvas"),
          color: ink,
        }}
      >
        <div style={{ display: "flex", fontSize: 44, fontWeight: 600, letterSpacing: "-0.045em" }}>{SITE_NAME}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", fontSize: 104, fontWeight: 600, lineHeight: 1, letterSpacing: "-0.035em" }}>
            <span style={{ marginRight: 28 }}>Brief to</span>
            <span style={{ background: color("mint"), borderRadius: 12, padding: "0 16px", marginRight: 28 }}>shortlist</span>
            <span>in an afternoon</span>
          </div>
          <div style={{ display: "flex", fontSize: 34, color: color("ink-muted") }}>
            Recruitment software for independent recruiters in Kenya
          </div>
        </div>
        <div style={{ display: "flex", gap: 14 }}>
          {TAGS.map(([label, token]) => (
            <div
              key={label}
              style={{ display: "flex", alignItems: "center", padding: "12px 24px", borderRadius: 999, fontSize: 26, fontWeight: 500, background: color(token), color: ink }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
