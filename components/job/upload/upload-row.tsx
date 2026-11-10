import { X } from "lucide-react";
import { Icon } from "@/components/ui/icon";
import { cx } from "@/lib/cx";
import type { UploadItem } from "./use-cv-upload";

const OUTCOME = {
  added: "Added",
  matched: "Matched an existing candidate",
  already: "Already in this job",
} as const;

function status(item: UploadItem): { word: string; tone: string; shape: string } {
  switch (item.status) {
    case "queued":
      return { word: "Ready", tone: "text-ink-subtle", shape: "bg-transparent inset-ring inset-ring-line-strong" };
    case "uploading":
      return { word: "Uploading…", tone: "text-blue-ink", shape: "bg-blue-soft inset-ring inset-ring-blue" };
    case "reading":
      return { word: "Reading…", tone: "text-blue-ink", shape: "bg-blue inset-ring inset-ring-blue" };
    case "error":
      return { word: "Not added", tone: "text-danger", shape: "bg-transparent inset-ring-[1.5px] inset-ring-danger" };
    case "done":
      return item.result?.outcome === "added"
        ? { word: OUTCOME.added, tone: "text-mint-ink", shape: "bg-mint inset-ring inset-ring-mint-ink" }
        : { word: OUTCOME[item.result?.outcome ?? "already"], tone: "text-ink-muted", shape: "bg-surface-sunken inset-ring inset-ring-line-strong" };
  }
}

/** One CV in the batch: a word and a shape for its state, never colour alone. */
export function UploadRow({ item, onRemove, disabled }: { item: UploadItem; onRemove: () => void; disabled: boolean }) {
  const s = status(item);
  const detail = item.status === "error" ? item.error : item.result ? item.result.warning : null;
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 px-4 py-3 md:px-5">
      <div className="grid min-w-0 gap-0.5">
        <p className="truncate text-body-strong">{item.result?.name ?? item.file.name}</p>
        <p className={cx("flex items-center gap-1.5 text-small", s.tone)}>
          <span aria-hidden="true" className={cx("size-2.5 shrink-0 rounded-[2px]", s.shape)} />
          {s.word}
          {item.result && item.result.name !== item.file.name ? <span className="truncate text-ink-subtle"> · {item.file.name}</span> : null}
        </p>
        {detail ? <p className={cx("text-small", item.status === "error" ? "text-danger" : "text-warning")}>{detail}</p> : null}
      </div>
      {item.status === "queued" || item.status === "error" ? (
        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          className="inline-flex size-10 cursor-pointer items-center justify-center rounded-pill text-ink-muted hover:bg-surface-sunken hover:text-ink disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Icon icon={X} size={16} label={`Remove ${item.file.name}`} />
        </button>
      ) : null}
    </li>
  );
}
