"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import { Suspense } from "react";
import { TabLink, TabNav } from "@/components/ui/tabs/tab-nav";

const TABS = [
  { segment: "pipeline", label: "Pipeline" },
  { segment: "brief", label: "Brief" },
  { segment: "ads", label: "Job ads" },
  { segment: "pack", label: "Shortlist pack" },
  { segment: "placement", label: "Placement" },
] as const;

function Tabs({ jobId, segment, candidates }: { jobId: string; segment: string | null; candidates: number }) {
  return (
    <TabNav aria-label="Job sections" className="mb-8">
      {TABS.map((t) => (
        <TabLink
          key={t.segment}
          href={`/jobs/${jobId}/${t.segment}`}
          current={segment === t.segment}
          count={t.segment === "pipeline" ? candidates : undefined}
        >
          {t.label}
        </TabLink>
      ))}
    </TabNav>
  );
}

function TabsWithSegment(props: { jobId: string; candidates: number }) {
  return <Tabs {...props} segment={useSelectedLayoutSegment()} />;
}

/** The hiring flow for one job: Pipeline, Brief, Job ads, Shortlist pack, Placement. */
export function JobTabs(props: { jobId: string; candidates: number }) {
  return (
    <Suspense fallback={<Tabs {...props} segment={null} />}>
      <TabsWithSegment {...props} />
    </Suspense>
  );
}
