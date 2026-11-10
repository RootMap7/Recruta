import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JobForm } from "@/components/job/form/job-form";
import { FormSkeleton } from "@/components/ui/form/form-skeleton";
import { getJob, listClientOptions } from "@/lib/db/queries/jobs";
import { jobToFormValues } from "@/lib/validation/job";

export const metadata = { title: "Edit brief" };

export default function EditBriefPage({ params }: PageProps<"/jobs/[jobId]/brief/edit">) {
  return (
    <div className="max-w-3xl">
      <Suspense fallback={<FormSkeleton />}>
        <EditBrief params={params} />
      </Suspense>
    </div>
  );
}

async function EditBrief({ params }: { params: PageProps<"/jobs/[jobId]/brief/edit">["params"] }) {
  const { jobId } = await params;
  const [data, clients] = await Promise.all([getJob(jobId), listClientOptions()]);
  if (!data) notFound();
  return (
    <JobForm
      jobId={jobId}
      clients={clients}
      defaultValues={jobToFormValues(data.job)}
      cancelHref={`/jobs/${jobId}/brief`}
    />
  );
}
