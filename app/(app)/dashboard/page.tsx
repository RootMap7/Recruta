import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { AttentionList } from "@/components/dashboard/attention-list";
import { DaySchedule } from "@/components/dashboard/day-schedule";
import { JobCards } from "@/components/dashboard/job-cards";
import { KpiRow } from "@/components/dashboard/kpi-row";
import { MonthCalendar } from "@/components/dashboard/month-calendar";
import { RecentCandidates } from "@/components/dashboard/recent-candidates";
import { WelcomeBanner } from "@/components/dashboard/welcome-banner";
import { Page } from "@/components/ui/page/page";
import { dayKey, formatLongDay, isDayKey, isMonthKey } from "@/lib/calendar";
import { TIME_ZONE } from "@/lib/dates";
import { getDashboard } from "@/lib/db/queries/dashboard";
import { getProfile } from "@/lib/db/queries/profile";
import { getSchedule } from "@/lib/db/queries/schedule";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <Page>
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent searchParams={searchParams} />
      </Suspense>
    </Page>
  );
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function greetingFor(now: Date) {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: TIME_ZONE }).format(now));
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}

async function DashboardContent({ searchParams }: { searchParams: PageProps<"/dashboard">["searchParams"] }) {
  const sp = await searchParams;
  // "Today" depends on the clock, so this part renders per request.
  await connection();
  const now = new Date();
  const today = dayKey(now);
  const month = isMonthKey(sp.month) ? sp.month : today.slice(0, 7);
  const day = isDayKey(sp.day) && sp.day.startsWith(month) ? sp.day : month === today.slice(0, 7) ? today : `${month}-01`;

  const [data, schedule, profile] = await Promise.all([getDashboard(today), getSchedule(month), getProfile()]);
  const name = profile?.fullName?.split(/\s+/)[0] ?? profile?.username ?? null;
  const counts: Record<string, number> = {};
  for (const item of schedule) counts[item.day] = (counts[item.day] ?? 0) + 1;
  const items = schedule.filter((i) => i.day === day);
  const upcoming = schedule.find((i) => i.day > day && !i.reminder?.done) ?? null;

  const summary =
    data.openRoles === 0
      ? "No jobs are open yet. Start with a job and its brief, and the rest of your desk fills in from there."
      : `${plural(data.interviewsThisWeek, "interview", "interviews")} this week, ${plural(data.attention.unscreened, "CV", "CVs")} to screen and ${plural(data.openRoles, "open role", "open roles")}.`;
  const uploadHref = data.pipeline.length === 1 ? `/jobs/${data.pipeline[0].jobId}/upload` : "/jobs";

  return (
    <div className="grid gap-6">
      <WelcomeBanner greeting={name ? `${greetingFor(now)}, ${name}` : greetingFor(now)} dateLabel={formatLongDay(today)} summary={summary} uploadHref={uploadHref} />

      {/* Phones: one column in reading order (figures, calendar, schedule, attention, jobs).
          From 1024px the two wrappers become columns, with the calendar and schedule on the right. */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="@container contents min-w-0 lg:order-1 lg:grid lg:gap-6">
          <div className="order-1">
            <KpiRow data={data} today={today} />
          </div>
          <div className="order-4 grid gap-4 @2xl:grid-cols-2">
            <AttentionList attention={data.attention} />
            <RecentCandidates rows={data.recent} />
          </div>
          <div className="order-5 min-w-0">
            <JobCards jobs={data.pipeline} today={today} />
          </div>
        </div>
        <div className="contents min-w-0 lg:sticky lg:top-6 lg:order-2 lg:grid lg:gap-4">
          <div className="order-2">
            <MonthCalendar month={month} selected={day} today={today} counts={counts} />
          </div>
          <div className="order-3">
            <DaySchedule day={day} today={today} items={items} upcoming={upcoming} />
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  const block = "rounded-md border border-line bg-surface";
  return (
    <div role="status" aria-label="Loading the dashboard" className="grid gap-6">
      <div className="h-56 rounded-lg bg-contrast" aria-hidden="true" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]" aria-hidden="true">
        <div className="grid gap-6 lg:order-1">
          <div className="grid grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className={`${block} h-32`} />
            ))}
          </div>
          <div className={`${block} h-40`} />
          <div className={`${block} h-72`} />
        </div>
        <div className="grid gap-4 lg:order-2">
          <div className={`${block} h-80`} />
          <div className={`${block} h-40`} />
        </div>
      </div>
    </div>
  );
}
