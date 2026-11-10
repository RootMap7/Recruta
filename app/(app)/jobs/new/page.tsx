import type { Metadata } from "next";
import { Suspense } from "react";
import { NewJobFlow } from "@/components/job/intake/new-job-flow";
import { FormSkeleton } from "@/components/ui/form/form-skeleton";
import { Page, PageHeader } from "@/components/ui/page/page";
import { listClientOptions } from "@/lib/db/queries/jobs";

export const metadata: Metadata = { title: "New job" };

// Drafting a brief calls Claude, which can take up to a minute.
export const maxDuration = 90;

export default function NewJobPage({ searchParams }: PageProps<"/jobs/new">) {
  return (
    <Page narrow>
      <PageHeader
        title="New job"
        description="Paste the client's job description for a Recruta draft, or fill in the brief by hand."
      />
      <Suspense fallback={<FormSkeleton />}>
        <NewJobForm searchParams={searchParams} />
      </Suspense>
    </Page>
  );
}

async function NewJobForm({ searchParams }: { searchParams: PageProps<"/jobs/new">["searchParams"] }) {
  const [{ client }, clients] = await Promise.all([searchParams, listClientOptions()]);
  // Preselect the client when coming from a client's page, if it's one we know.
  const clientId = typeof client === "string" && clients.some((c) => c.id === client) ? client : "";
  return <NewJobFlow clients={clients} clientId={clientId} />;
}
