import { ChevronDown } from "lucide-react";
import { Icon } from "@/components/ui/icon";
import { formatDate, formatTime } from "@/lib/dates";
import type { JobAd } from "@/lib/db/queries/ads";

const KIND = { linkedin: "LinkedIn post", social: "Short social post" } as const;

/** Earlier versions, kept for reference. Collapsed by default so the current ads lead. */
export function AdHistory({ ads }: { ads: JobAd[] }) {
  return (
    <details className="group rounded-md border border-line bg-surface">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-5 py-3 text-body-strong">
        Earlier versions ({ads.length})
        <Icon icon={ChevronDown} size={16} className="text-ink-subtle transition-transform duration-200 group-open:rotate-180" />
      </summary>
      <ul className="divide-y divide-line border-t border-line">
        {ads.map((ad) => (
          <li key={ad.id} className="grid gap-2 px-5 py-4">
            <p className="text-caption text-ink-subtle">
              {KIND[ad.kind]} · {ad.tone === "friendly" ? "Friendly" : "Professional"} · {formatDate(ad.createdAt)}, {formatTime(ad.createdAt)}
              {ad.status === "approved" ? " · Approved" : " · Not approved"}
            </p>
            <p className="max-w-measure text-small whitespace-pre-wrap text-ink-muted">{ad.content}</p>
          </li>
        ))}
      </ul>
    </details>
  );
}
