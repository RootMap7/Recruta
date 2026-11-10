import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MatchScore, scoreBand } from "./match-score";

describe("scoreBand", () => {
  it.each([
    [100, "strong"],
    [80, "strong"],
    [79, "good"],
    [60, "good"],
    [59, "weak"],
    [0, "weak"],
  ] as const)("%i is %s", (score, band) => {
    expect(scoreBand(score)).toBe(band);
  });

  it("is weak when a must-have failed, whatever the number", () => {
    expect(scoreBand(95, true)).toBe("weak");
  });
});

describe("MatchScore", () => {
  it("states the band in words, not only colour", () => {
    render(<MatchScore score={92} />);
    expect(screen.getByText(/match score/i).parentElement?.textContent).toBe("Match score 92%, strong");
  });

  it("clamps and rounds out-of-range scores", () => {
    const { container } = render(<MatchScore score={104.6} />);
    expect(container.textContent).toContain("100%");
  });
});
