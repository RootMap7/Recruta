import { Suspense } from "react";
import { ApplicantList } from "@/components/job/applicant-list";
import { RowListSkeleton } from "@/components/ui/list/row-list";
import { getJobApplicants } from "@/lib/db/queries/jobs";

export const metadata = { title: "Pipeline" };

export default function PipelinePage({ params }: PageProps<"/jobs/[jobId]/pipeline">) {
  return (
    <Suspense fallback={<RowListSkeleton label="Loading candidates" rows={5} />}>
      <Applicants params={params} />
    </Suspense>
  );
}

async function Applicants({ params }: { params: PageProps<"/jobs/[jobId]/pipeline">["params"] }) {
  const { jobId } = await params;
  return <ApplicantList jobId={jobId} applicants={await getJobApplicants(jobId)} />;
}
