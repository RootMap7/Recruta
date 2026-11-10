import type { Stage } from "@/lib/stages";

type StageRow = { jobId: string; stage: Stage | null; n: number };

/** Counts that leave a job's total: candidates turned down or who withdrew. Placed ones still count. */
const OUT: Stage[] = ["rejected", "withdrawn"];

/**
 * Rows of (job, stage, count) from a left join on applications, folded into one row per job
 * with counts by stage and a total, in the order the jobs first appear.
 */
export function foldStageCounts<R extends StageRow>(rows: R[]) {
  type Job = Omit<R, "stage" | "n"> & { counts: Partial<Record<Stage, number>>; total: number };
  const jobs = new Map<string, Job>();
  for (const r of rows) {
    const { stage, n, ...job } = r;
    const row = jobs.get(r.jobId) ?? ({ ...job, counts: {}, total: 0 } as Job);
    if (stage) {
      row.counts[stage] = n;
      if (!OUT.includes(stage)) row.total += n;
    }
    jobs.set(r.jobId, row);
  }
  return [...jobs.values()];
}
