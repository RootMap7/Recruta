import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdsWorkspace } from "@/components/job/ads/ads-workspace";
import { getJobAds } from "@/lib/db/queries/ads";
import { getJob } from "@/lib/db/queries/jobs";

export const metadata = { title: "Job ads" };

export default function AdsPage({ params }: PageProps<"/jobs/[jobId]/ads">) {
  return (
    <Suspense fallback={<AdsSkeleton />}>
      <Ads params={params} />
    </Suspense>
  );
}

async function Ads({ params }: { params: PageProps<"/jobs/[jobId]/ads">["params"] }) {
  const { jobId } = await params;
  const [data, ads] = await Promise.all([getJob(jobId), getJobAds(jobId)]);
  if (!data) notFound();
  const { job } = data;
  return (
    <AdsWorkspace
      jobId={jobId}
      ads={ads}
      hasSalary={job.salaryMinMinor != null || job.salaryMaxMinor != null}
      confidential={job.confidential}
    />
  );
}

function AdsSkeleton() {
  return (
    <div role="status" aria-label="Loading job ads" className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <div className="h-80 rounded-md border border-line bg-surface" aria-hidden="true" />
      <div className="grid gap-6" aria-hidden="true">
        <div className="h-96 rounded-md bg-blue-soft" />
        <div className="h-48 rounded-md bg-blue-soft" />
      </div>
    </div>
  );
}
