import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JobHeader, JobHeaderSkeleton } from "@/components/job/job-header";
import { Page } from "@/components/ui/page/page";
import { getJob, getJobApplicants } from "@/lib/db/queries/jobs";

export default function JobLayout({ children, params }: LayoutProps<"/jobs/[jobId]">) {
  return (
    <Page>
      <Suspense fallback={<JobHeaderSkeleton />}>
        <JobHeaderLoader params={params} />
      </Suspense>
      {children}
    </Page>
  );
}

async function JobHeaderLoader({ params }: { params: LayoutProps<"/jobs/[jobId]">["params"] }) {
  const { jobId } = await params;
  const [data, applicants] = await Promise.all([getJob(jobId), getJobApplicants(jobId)]);
  if (!data) notFound();
  return <JobHeader data={data} candidates={applicants.length} />;
}
