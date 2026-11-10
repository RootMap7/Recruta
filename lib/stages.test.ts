import { describe, expect, it } from "vitest";
import { BOARD_STAGES, stageTone } from "./stages";

describe("stages", () => {
  it("maps each stage to its chip tone", () => {
    expect(stageTone("applied")).toBe("default");
    expect(["screened", "interview", "shortlisted", "submitted", "client_interview", "offer"].map((s) => stageTone(s as never))).toEqual(
      Array(6).fill("active"),
    );
    expect(stageTone("placed")).toBe("won");
    expect(stageTone("rejected")).toBe("lost");
    expect(stageTone("withdrawn")).toBe("lost");
  });

  it("keeps Rejected and Withdrawn off the board", () => {
    expect(BOARD_STAGES).not.toContain("rejected");
    expect(BOARD_STAGES).not.toContain("withdrawn");
    expect(BOARD_STAGES).toHaveLength(8);
  });
});
