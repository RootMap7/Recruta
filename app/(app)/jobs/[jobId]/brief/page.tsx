import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BriefView } from "@/components/job/brief-view";
import { getJob } from "@/lib/db/queries/jobs";

export const metadata = { title: "Brief" };

export default function BriefPage({ params }: PageProps<"/jobs/[jobId]/brief">) {
  return (
    <Suspense fallback={<BriefSkeleton />}>
      <Brief params={params} />
    </Suspense>
  );
}

async function Brief({ params }: { params: PageProps<"/jobs/[jobId]/brief">["params"] }) {
  const { jobId } = await params;
  const data = await getJob(jobId);
  if (!data) notFound();
  return <BriefView data={data} />;
}

function BriefSkeleton() {
  const block = "rounded-md border border-line bg-surface";
  return (
    <div role="status" aria-label="Loading brief" className="grid gap-6">
      <div className={`${block} h-36`} aria-hidden="true" />
      <div className="grid gap-6 lg:grid-cols-2" aria-hidden="true">
        <div className={`${block} h-44`} />
        <div className={`${block} h-44`} />
      </div>
    </div>
  );
}
