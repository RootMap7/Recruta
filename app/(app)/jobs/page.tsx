import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { JobCardsSkeleton } from "@/components/job/job-card";
import { JobList } from "@/components/job/job-list";
import { ButtonLink } from "@/components/ui/button/button";
import { Page, PageHeader } from "@/components/ui/page/page";

export const metadata: Metadata = { title: "Jobs" };

export default function JobsPage() {
  return (
    <Page>
      <PageHeader
        title="Jobs"
        actions={
          <ButtonLink href="/jobs/new" variant="primary" icon={Plus}>
            New job
          </ButtonLink>
        }
      />
      <Suspense fallback={<JobCardsSkeleton label="Loading jobs" />}>
        <JobList />
      </Suspense>
    </Page>
  );
}
