"use client";

import { Search, X } from "lucide-react";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { findInterviewCandidates } from "@/app/(app)/dashboard/actions";
import { Icon } from "@/components/ui/icon";
import { cx } from "@/lib/cx";
import type { InterviewCandidate } from "@/lib/db/queries/schedule";

type Props = {
  id: string;
  /** The first candidates to show before anything is typed. */
  initial: InterviewCandidate[];
  value: InterviewCandidate | null;
  onChange: (c: InterviewCandidate | null) => void;
  invalid?: boolean;
  describedBy?: string;
};

/**
 * Type a name or job title to find a candidate. Searches on the server, so it stays quick with
 * thousands of candidates. A combobox: arrow keys move, Enter picks, Escape closes.
 */
export function CandidatePicker({ id, initial, value, onChange, invalid, describedBy }: Props) {
  const listId = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState(initial);
  const [active, setActive] = useState(0);
  const [pending, startTransition] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const latest = useRef(0);

  // Search as they type, after a short pause; ignore answers to older searches.
  useEffect(() => {
    if (!open) return;
    const run = ++latest.current;
    const timer = setTimeout(() => {
      startTransition(async () => {
        const rows = query.trim() ? await findInterviewCandidates(query) : initial;
        if (run === latest.current) {
          setResults(rows);
          setActive(0);
        }
      });
    }, query.trim() ? 200 : 0);
    return () => clearTimeout(timer);
  }, [query, open, initial]);

  const choose = (c: InterviewCandidate) => {
    onChange(c);
    setOpen(false);
    setQuery("");
  };

  if (value && !open) {
    return (
      <div className="flex min-h-9.5 items-center justify-between gap-2 rounded-xs border border-line-strong bg-surface py-1 pr-1 pl-3 pointer-coarse:min-h-11">
        <span className="min-w-0 truncate text-body">
          <span className="font-medium">{value.name}</span>
          <span className="text-ink-muted"> · {value.jobTitle}</span>
        </span>
        <button
          type="button"
          onClick={() => {
            onChange(null);
            setOpen(true);
            requestAnimationFrame(() => input.current?.focus());
          }}
          className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-pill text-ink-muted hover:bg-surface-sunken hover:text-ink"
        >
          <Icon icon={X} size={16} label={`Change candidate, ${value.name} chosen`} />
        </button>
      </div>
    );
  }

  const activeId = results[active] ? `${listId}-${results[active].applicationId}` : undefined;
  return (
    <div className="relative">
      <Icon icon={Search} size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-subtle" />
      <input
        ref={input}
        id={id}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open ? activeId : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        autoComplete="off"
        value={query}
        placeholder="Search by name or job"
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            setActive((a) => Math.min(a + 1, results.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === "Enter" && open && results[active]) {
            e.preventDefault();
            choose(results[active]);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
        className={cx(
          "h-9.5 w-full rounded-xs border bg-surface pr-3 pl-9 text-body text-ink placeholder:text-ink-subtle focus:border-blue focus:outline-2 focus:-outline-offset-1 focus:outline-focus pointer-coarse:h-11 pointer-coarse:text-body-lg",
          invalid ? "border-danger" : "border-line-strong",
        )}
      />
      {open ? (
        <ul
          id={listId}
          role="listbox"
          aria-label="Candidates"
          className="absolute inset-x-0 top-full z-20 mt-1 max-h-72 overflow-y-auto rounded-sm border border-line bg-surface py-1 shadow-float"
        >
          {results.length === 0 ? (
            <li className="px-3 py-2.5 text-small text-ink-muted" role="presentation">
              {pending ? "Searching…" : query.trim() ? `No candidates on open jobs match "${query.trim()}".` : "No candidates on open jobs yet."}
            </li>
          ) : (
            results.map((c, i) => (
              <li
                key={c.applicationId}
                id={`${listId}-${c.applicationId}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(c)}
                onMouseEnter={() => setActive(i)}
                className={cx("flex min-h-11 cursor-pointer flex-col justify-center px-3 py-1.5", i === active && "bg-blue-soft")}
              >
                <span className="text-body-strong">{c.name}</span>
                <span className="text-caption text-ink-muted">{c.jobTitle}</span>
              </li>
            ))
          )}
        </ul>
      ) : null}
      <span aria-live="polite" className="sr-only">
        {open && query.trim() && !pending ? `${results.length} ${results.length === 1 ? "candidate" : "candidates"} found` : ""}
      </span>
    </div>
  );
}
