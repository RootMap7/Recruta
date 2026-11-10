import { Briefcase, CalendarCheck, Handshake, Wallet } from "lucide-react";
import { Meter } from "@/components/ui/meter";
import { StatGrid, StatTile } from "@/components/ui/stat-tile/stat-tile";
import { dayKey, formatShortDay } from "@/lib/calendar";
import { formatTime } from "@/lib/dates";
import type { Dashboard } from "@/lib/db/queries/dashboard";
import { formatMoneyCompact } from "@/lib/money";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Open roles, interviews this week, hires this month and this year's fees: the four tiles the design allows. */
export function KpiRow({ data, today }: { data: Dashboard; today: string }) {
  const { hires } = data;
  const change = hires.thisMonth - hires.lastMonth;
  // KES first; a USD client shows as its own line rather than being converted.
  const revenue = [...data.revenue].sort((a) => (a.currency === "KES" ? -1 : 1));
  const main = revenue[0];

  return (
    <StatGrid label="Key figures">
      <StatTile
        icon={Briefcase}
        label="Open roles"
        value={data.openRoles}
        detail={data.onHold > 0 ? `${data.onHold} on hold` : data.openRoles === 0 ? "No jobs open yet" : "All active"}
      />
      <StatTile
        icon={CalendarCheck}
        label="Interviews this week"
        value={data.interviewsThisWeek}
        detail={
          data.nextInterview
            ? `Next: ${dayKey(data.nextInterview.at) === today ? "today" : formatShortDay(dayKey(data.nextInterview.at))}, ${formatTime(data.nextInterview.at)}`
            : "None coming up"
        }
      />
      <StatTile
        icon={Handshake}
        tone="mint"
        label="Hires this month"
        value={hires.thisMonth}
        delta={
          hires.thisMonth || hires.lastMonth
            ? { value: `${change > 0 ? "+" : change < 0 ? "−" : "±"}${Math.abs(change)}`, period: "vs last month", good: change >= 0 }
            : undefined
        }
        detail={`${plural(hires.total, "hire", "hires")} in total`}
      />
      <StatTile
        icon={Wallet}
        tone="mint"
        label="Fees invoiced this year"
        value={main ? formatMoneyCompact({ amountMinor: main.invoicedMinor, currency: main.currency }) : "KES 0"}
        detail={
          main
            ? `${formatMoneyCompact({ amountMinor: main.paidMinor, currency: main.currency })} paid`
            : "Shows once you invoice a placement"
        }
      >
        {main ? <Meter value={main.paidMinor} max={main.invoicedMinor} label={`Share of ${main.currency} fees paid`} /> : null}
        {revenue.slice(1).map((r) => (
          <p key={r.currency} className="text-caption text-ink-subtle">
            Plus {formatMoneyCompact({ amountMinor: r.invoicedMinor, currency: r.currency })} invoiced,{" "}
            {formatMoneyCompact({ amountMinor: r.paidMinor, currency: r.currency })} paid
          </p>
        ))}
      </StatTile>
    </StatGrid>
  );
}
