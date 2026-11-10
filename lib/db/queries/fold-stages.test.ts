import { describe, expect, it } from "vitest";
import type { Stage } from "@/lib/stages";
import { foldStageCounts } from "./fold-stages";

describe("foldStageCounts", () => {
  it("groups stage counts per job and leaves rejected and withdrawn out of the total", () => {
    const rows: { jobId: string; title: string; stage: Stage | null; n: number }[] = [
      { jobId: "a", title: "Data analyst", stage: "applied", n: 3 },
      { jobId: "a", title: "Data analyst", stage: "placed", n: 1 },
      { jobId: "a", title: "Data analyst", stage: "rejected", n: 2 },
      { jobId: "b", title: "Accountant", stage: null, n: 0 },
    ];
    expect(foldStageCounts(rows)).toEqual([
      { jobId: "a", title: "Data analyst", counts: { applied: 3, placed: 1, rejected: 2 }, total: 4 },
      { jobId: "b", title: "Accountant", counts: {}, total: 0 },
    ]);
  });
});
