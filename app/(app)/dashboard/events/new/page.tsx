import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { EventForm } from "@/components/dashboard/event-form";
import { FormSkeleton } from "@/components/ui/form/form-skeleton";
import { Page, PageHeader } from "@/components/ui/page/page";
import { dayKey, isDayKey } from "@/lib/calendar";
import { searchInterviewCandidates } from "@/lib/db/queries/schedule";

export const metadata: Metadata = { title: "Add event" };

export default function NewEventPage({ searchParams }: PageProps<"/dashboard/events/new">) {
  return (
    <Page narrow>
      <PageHeader title="Add event" description="An interview with a candidate, a call with a client, or a reminder to follow up." />
      <Suspense fallback={<FormSkeleton />}>
        <NewEvent searchParams={searchParams} />
      </Suspense>
    </Page>
  );
}

async function NewEvent({ searchParams }: { searchParams: PageProps<"/dashboard/events/new">["searchParams"] }) {
  const [{ date }, candidates] = await Promise.all([searchParams, searchInterviewCandidates("")]);
  await connection();
  return <EventForm date={isDayKey(date) ? date : dayKey(new Date())} candidates={candidates} />;
}
