import type { Metadata } from "next";
import { Suspense } from "react";
import { CalendarSync } from "@/components/settings/calendar-sync";
import { Page, PageHeader } from "@/components/ui/page/page";
import { getCalendarFeedStatus } from "@/lib/db/queries/calendar-feed";
import { Account, AccountSkeleton } from "./account";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <Page narrow>
      <PageHeader title="Settings" />
      <div className="grid gap-6">
        <Suspense fallback={<AccountSkeleton />}>
          <Account />
        </Suspense>
        <Suspense fallback={<div className="h-56 rounded-md border border-line bg-surface" aria-hidden="true" />}>
          <CalendarSyncLoader />
        </Suspense>
      </div>
    </Page>
  );
}

async function CalendarSyncLoader() {
  return <CalendarSync status={await getCalendarFeedStatus()} />;
}
