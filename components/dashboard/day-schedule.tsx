import { BellRing, CalendarClock, CalendarDays, Flag, Phone, Plus, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar/avatar";
import { ButtonLink } from "@/components/ui/button/button";
import { Icon } from "@/components/ui/icon";
import { formatLongDay, formatShortDay } from "@/lib/calendar";
import { cx } from "@/lib/cx";
import { formatTime } from "@/lib/dates";
import type { ScheduleItem } from "@/lib/db/queries/schedule";
import { ReminderToggle } from "./reminder-toggle";

const KIND: Record<ScheduleItem["kind"], { icon: LucideIcon; word: string; tint: string }> = {
  interview: { icon: Users, word: "Interview", tint: "bg-blue-soft text-blue-ink" },
  client_call: { icon: Phone, word: "Client call", tint: "bg-mint-soft text-mint-ink" },
  follow_up: { icon: BellRing, word: "Follow-up", tint: "bg-blue-soft text-blue-ink" },
  deadline: { icon: Flag, word: "Deadline", tint: "bg-warning-soft text-warning" },
  other: { icon: CalendarDays, word: "Event", tint: "bg-surface-sunken text-ink-muted" },
  job_deadline: { icon: CalendarClock, word: "Applications close", tint: "bg-warning-soft text-warning" },
};

type Props = { day: string; today: string; items: ScheduleItem[]; upcoming: ScheduleItem | null };

/** What's on the selected day, with the one action that fills it. */
export function DaySchedule({ day, today, items, upcoming }: Props) {
  return (
    <section aria-labelledby="schedule-title" className="grid gap-3 rounded-md border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="schedule-title" className="font-display text-heading-3">
          {day === today ? "Today" : formatLongDay(day)}
          {day === today ? <span className="ml-2 font-text text-small font-normal text-ink-subtle">{formatLongDay(day)}</span> : null}
        </h2>
        <div className="flex items-center gap-1">
          <Link href="/settings#calendar-sync" className="inline-flex min-h-10 items-center rounded-pill px-2 text-small font-medium text-blue-ink no-underline hover:underline">
            Sync
          </Link>
          <ButtonLink href={`/dashboard/events/new?date=${day}`} variant="secondary" size="sm" icon={Plus}>
            Add event
          </ButtonLink>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="grid gap-1 py-2">
          <p className="text-body text-ink-muted">Nothing scheduled. Add an interview, a client call or a follow-up.</p>
          {upcoming ? (
            <p className="text-small text-ink-subtle">
              Next: {upcoming.title}, {formatShortDay(upcoming.day)}
              {upcoming.at ? ` at ${formatTime(upcoming.at)}` : ""}
            </p>
          ) : null}
        </div>
      ) : (
        <ol className="grid gap-2">
          {items.map((item) => {
            const kind = KIND[item.kind];
            const done = item.reminder?.done ?? false;
            const title = item.person ?? item.title.replace(/^Applications close: /, "");
            return (
              <li key={item.id} className={cx("flex items-start gap-3 rounded-sm border border-line p-3", done ? "bg-surface-sunken" : "bg-surface")}>
                {item.person ? (
                  <Avatar name={item.person} />
                ) : (
                  <span aria-hidden="true" className={cx("grid size-10 shrink-0 place-items-center rounded-full", kind.tint)}>
                    <Icon icon={kind.icon} size={16} />
                  </span>
                )}
                <div className="grid min-w-0 flex-1 gap-0.5">
                  <p className={cx("text-body-strong break-words", done && "text-ink-subtle line-through")}>
                    {item.href ? (
                      <Link href={item.href} className="text-inherit no-underline hover:underline">
                        {title}
                      </Link>
                    ) : (
                      title
                    )}
                  </p>
                  <p className="flex flex-wrap items-center gap-x-1.5 text-small text-ink-muted">
                    <span className="font-medium text-ink tabular-nums">{item.at ? formatTime(item.at) : "All day"}</span>
                    <span aria-hidden="true">·</span>
                    <span>{kind.word}</span>
                    {item.detail ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="min-w-0 truncate">{item.detail}</span>
                      </>
                    ) : null}
                  </p>
                </div>
                {item.reminder ? <ReminderToggle id={item.id} done={done} title={item.title} /> : null}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
