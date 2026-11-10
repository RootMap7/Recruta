"use client";

import { CalendarPlus, Check, Copy, RefreshCw } from "lucide-react";
import { useId, useState, useSyncExternalStore, useTransition } from "react";
import { createCalendarLink, setCalendarNames, turnOffCalendarSync, type CalendarLink } from "@/app/(app)/settings/actions";
import { Button, buttonClasses } from "@/components/ui/button/button";
import { Icon } from "@/components/ui/icon";
import { formatDate, formatTime } from "@/lib/dates";

type Status = { includeNames: boolean; createdAt: Date | string; lastFetchedAt: Date | string | null } | null;

/** Google fetches the feed from its own servers, so it can't reach a laptop or the local network. */
function isPrivateHost(host: string) {
  return host === "localhost" || /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host);
}

export function CalendarSync({ status }: { status: Status }) {
  const uid = useId();
  const [on, setOn] = useState(status !== null);
  const [includeNames, setIncludeNames] = useState(status?.includeNames ?? true);
  const [link, setLink] = useState<CalendarLink | null>(null);
  const [confirm, setConfirm] = useState<"replace" | "off" | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const privateHost = useSyncExternalStore(
    () => () => {},
    () => isPrivateHost(window.location.hostname),
    () => false,
  );

  const create = () =>
    startTransition(async () => {
      setError(null);
      const result = await createCalendarLink(includeNames);
      if (result.ok) {
        setLink(result.data);
        setOn(true);
        setConfirm(null);
      } else setError(result.error);
    });

  const off = () =>
    startTransition(async () => {
      const result = await turnOffCalendarSync();
      if (result.ok) {
        setOn(false);
        setLink(null);
        setConfirm(null);
      } else setError(result.error);
    });

  const toggleNames = (next: boolean) => {
    setIncludeNames(next);
    if (!on) return;
    startTransition(async () => {
      const result = await setCalendarNames(next);
      if (!result.ok) {
        setIncludeNames(!next);
        setError(result.error);
      }
    });
  };

  const copy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link.https);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setError("Copying didn't work here. Select the link and copy it yourself.");
    }
  };

  return (
    <section id="calendar-sync" aria-labelledby={`${uid}-title`} className="grid scroll-mt-6 gap-4 rounded-md border border-line bg-surface p-5 md:p-6">
      <div className="grid gap-1">
        <h2 id={`${uid}-title`} className="font-display text-heading-2">
          Calendar sync
        </h2>
        <p className="max-w-measure text-small text-ink-muted">
          See your interviews, client calls, follow-ups and application deadlines in Google Calendar, Apple Calendar or Outlook.
          Your calendar checks Recruta for changes about once an hour. Changes go one way: from Recruta to your calendar.
        </p>
      </div>

      <label className="flex min-h-11 cursor-pointer items-start gap-3 py-1">
        <input type="checkbox" checked={includeNames} disabled={pending} onChange={(e) => toggleNames(e.target.checked)} className="mt-0.5 size-4 accent-blue" />
        <span className="grid gap-0.5">
          <span className="text-body-strong">Show candidates&apos; names</span>
          <span className="max-w-measure text-small text-ink-muted">
            {includeNames
              ? "Events read “Interview: Grace Muthoni”. Your calendar provider stores what the calendar shows."
              : "Events read “Interview · Finance Manager”, with no names or notes."}
          </span>
        </span>
      </label>

      {link ? (
        <div className="grid gap-3 rounded-md bg-blue-soft p-4">
          <p className="text-small font-medium text-blue-ink">Your private calendar link. Keep it to yourself: anyone with it can see your schedule.</p>
          <div className="flex min-w-0 gap-2">
            <input
              readOnly
              value={link.https}
              aria-label="Calendar link"
              onFocus={(e) => e.target.select()}
              className="h-9.5 min-w-0 flex-1 rounded-xs border border-line-strong bg-surface px-3 font-mono text-code text-ink pointer-coarse:h-11"
            />
            <Button variant="secondary" icon={copied ? Check : Copy} onClick={copy}>
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={`https://calendar.google.com/calendar/r?cid=${encodeURIComponent(link.webcal)}`}
              target="_blank"
              rel="noreferrer"
              className={buttonClasses({ variant: "primary" })}
            >
              <Icon icon={CalendarPlus} size={16} />
              Add to Google Calendar
            </a>
            <a href={link.webcal} className={buttonClasses({ variant: "secondary" })}>
              <Icon icon={CalendarPlus} size={16} />
              Add to Apple Calendar
            </a>
          </div>
          <p className="max-w-measure text-small text-ink-muted">
            Outlook: Add calendar → Subscribe from web, then paste the link. This link is shown only now; if you lose it, create a new one.
          </p>
          {privateHost ? (
            <p className="max-w-measure text-small font-medium text-warning">
              Google Calendar fetches the link from its own servers, so it can&apos;t reach Recruta while it runs on this computer.
              It will work once Recruta is online. Apple Calendar on this Mac, or a phone on the same Wi-Fi, works now.
            </p>
          ) : null}
        </div>
      ) : on && status ? (
        <p className="text-small text-ink-muted">
          Sync is on. Link created {formatDate(status.createdAt)}.{" "}
          {status.lastFetchedAt
            ? `Last checked by your calendar ${formatDate(status.lastFetchedAt)}, ${formatTime(status.lastFetchedAt)}.`
            : "No calendar has checked it yet."}
        </p>
      ) : on ? (
        <p className="text-small text-ink-muted">Sync is on.</p>
      ) : null}

      {error ? (
        <p role="alert" className="text-small text-danger">
          {error}
        </p>
      ) : null}

      {confirm ? (
        <div className="grid gap-3 rounded-md border border-line p-4">
          <p className="text-body">
            {confirm === "replace"
              ? "Create a new link? The current one stops working, so calendars using it stop updating until you add the new one."
              : "Turn off calendar sync? The link stops working and calendars using it stop updating."}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant={confirm === "off" ? "danger" : "primary"} onClick={confirm === "off" ? off : create} disabled={pending}>
              {confirm === "off" ? "Turn off sync" : "Create new link"}
            </Button>
            <Button variant="ghost" onClick={() => setConfirm(null)} disabled={pending}>
              Keep it
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {on ? (
            <>
              <Button variant="secondary" icon={RefreshCw} onClick={() => setConfirm("replace")} disabled={pending}>
                Create a new link
              </Button>
              <Button variant="ghost" onClick={() => setConfirm("off")} disabled={pending}>
                Turn off sync
              </Button>
            </>
          ) : (
            <Button variant="primary" icon={CalendarPlus} onClick={create} disabled={pending}>
              {pending ? "Creating…" : "Create calendar link"}
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
