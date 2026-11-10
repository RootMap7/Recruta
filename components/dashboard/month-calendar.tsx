import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { formatLongDay, formatMonth, monthGrid, shiftMonth } from "@/lib/calendar";
import { cx } from "@/lib/cx";

type Props = {
  month: string;
  selected: string;
  today: string;
  /** How many schedule items fall on each day key. */
  counts: Record<string, number>;
};

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const href = (month: string, day: string) => `/dashboard?month=${month}&day=${day}`;

/** A month at a glance. Days are links, so it works without JavaScript and keeps its place in the URL. */
export function MonthCalendar({ month, selected, today, counts }: Props) {
  const weeks = monthGrid(month);
  const prev = shiftMonth(month, -1);
  const next = shiftMonth(month, 1);
  const navLink =
    "inline-flex size-10 items-center justify-center rounded-pill text-ink-muted hover:bg-surface-sunken hover:text-ink pointer-coarse:size-11";

  return (
    <section aria-labelledby="calendar-title" className="grid gap-3 rounded-md border border-line bg-surface p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 id="calendar-title" className="font-display text-heading-3" aria-live="polite">
          {formatMonth(month)}
        </h2>
        <div className="flex items-center gap-1">
          {month !== today.slice(0, 7) ? (
            <Link href={href(today.slice(0, 7), today)} scroll={false} className="rounded-pill px-3 py-2.5 text-small font-medium text-ink-muted hover:bg-surface-sunken hover:text-ink">
              Today
            </Link>
          ) : null}
          <Link href={href(prev, `${prev}-01`)} scroll={false} className={navLink}>
            <Icon icon={ChevronLeft} size={16} label={`Previous month, ${formatMonth(prev)}`} />
          </Link>
          <Link href={href(next, `${next}-01`)} scroll={false} className={navLink}>
            <Icon icon={ChevronRight} size={16} label={`Next month, ${formatMonth(next)}`} />
          </Link>
        </div>
      </div>

      <table className="w-full table-fixed border-collapse text-center">
        <thead>
          <tr>
            {WEEKDAYS.map((d) => (
              <th key={d} scope="col" className="pb-1 text-caption font-medium text-ink-subtle">
                <abbr title={d} className="no-underline">
                  {d}
                </abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week[0]}>
              {week.map((day) => {
                const inMonth = day.startsWith(month);
                const isSelected = day === selected;
                const isToday = day === today;
                const n = counts[day] ?? 0;
                const label = `${formatLongDay(day)}${isToday ? ", today" : ""}${n ? `, ${n} ${n === 1 ? "item" : "items"}` : ""}`;
                return (
                  <td key={day} className="p-0.5">
                    <Link
                      href={href(month, day)}
                      scroll={false}
                      aria-label={label}
                      aria-current={isSelected ? "date" : undefined}
                      className={cx(
                        "relative mx-auto grid size-10 place-items-center rounded-pill text-small tabular-nums no-underline pointer-coarse:size-11",
                        isSelected
                          ? "bg-blue font-medium text-on-blue"
                          : isToday
                            ? "font-medium text-blue-ink inset-ring-2 inset-ring-blue hover:bg-blue-soft"
                            : inMonth
                              ? "text-ink hover:bg-surface-sunken"
                              : "text-ink-subtle hover:bg-surface-sunken",
                      )}
                    >
                      {Number(day.slice(8))}
                      {n > 0 ? (
                        <span
                          aria-hidden="true"
                          className={cx("absolute bottom-1 size-1 rounded-full", isSelected ? "bg-on-blue" : "bg-blue-ink")}
                        />
                      ) : null}
                    </Link>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
