import { ChevronDown } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "@/lib/cx";
import type { Currency } from "@/lib/money";

/** Props a Field hands to its control so the label, hint and error are announced with it. */
export type FieldControlProps = {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
};

type FieldProps = {
  id: string;
  /** A plain noun in sentence case, no colon. */
  label: ReactNode;
  hint?: ReactNode;
  /** Say what to do next: "Enter a full email address", not "Invalid input". */
  error?: ReactNode;
  className?: string;
  children: (control: FieldControlProps) => ReactNode;
};

/** Label above, control, then an error or a hint below. Used for every form in Recruta. */
export function Field({ id, label, hint, error, className, children }: FieldProps) {
  const messageId = error || hint ? `${id}-message` : undefined;
  return (
    <div className={cx("grid min-w-0 content-start gap-1.5", className)}>
      <label htmlFor={id} className="text-caption font-medium text-ink-muted">
        {label}
      </label>
      {children({
        id,
        "aria-describedby": messageId,
        "aria-invalid": error ? true : undefined,
      })}
      {error ? (
        <p id={messageId} className="text-caption text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className="text-caption text-ink-subtle">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

// 16px text on touch screens stops iOS from zooming into the field.
const control =
  "w-full rounded-xs border border-line-strong bg-surface px-3 text-body text-ink placeholder:text-ink-subtle " +
  "focus:border-blue focus:outline-2 focus:outline-focus focus:-outline-offset-1 " +
  "aria-invalid:border-danger disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-ink-muted " +
  "pointer-coarse:text-body-lg";

export function Input({ className, ...rest }: ComponentProps<"input">) {
  return <input className={cx(control, "h-9.5 pointer-coarse:h-11", className)} {...rest} />;
}

export function Textarea({ className, rows = 4, ...rest }: ComponentProps<"textarea">) {
  return <textarea rows={rows} className={cx(control, "min-h-22 resize-y py-2", className)} {...rest} />;
}

type MoneyInputProps = ComponentProps<"input"> & {
  /** KES by default; USD when the client pays in dollars. */
  currency?: Currency;
};

/** Amount input with the currency code in front. */
export function MoneyInput({
  currency = "KES",
  className,
  id,
  "aria-describedby": describedBy,
  ...rest
}: MoneyInputProps) {
  const currencyId = id ? `${id}-currency` : undefined;
  return (
    <div className="flex min-w-0">
      <span
        id={currencyId}
        className="grid place-items-center rounded-l-xs border border-r-0 border-line-strong bg-surface-sunken px-3 text-small font-medium leading-none text-ink-muted"
      >
        {currency}
      </span>
      <Input
        id={id}
        inputMode="decimal"
        aria-describedby={cx(currencyId, describedBy) || undefined}
        className={cx("rounded-l-none tabular-nums", className)}
        {...rest}
      />
    </div>
  );
}

/** Native select, styled like an input. Native keeps it accessible and light on phones. */
export function Select({ className, children, ...rest }: ComponentProps<"select">) {
  return (
    <span className={cx("relative block min-w-0", className)}>
      <select className={cx(control, "h-9.5 cursor-pointer appearance-none pr-9 pointer-coarse:h-11")} {...rest}>
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        width={16}
        height={16}
        strokeWidth={1.75}
        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink-muted"
      />
    </span>
  );
}
