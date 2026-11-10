import { signOut } from "@/app/(app)/actions";
import { Button } from "@/components/ui/button/button";
import { requireUser } from "@/lib/auth/user";

const panel = "grid gap-4 rounded-md border border-line bg-surface p-5 md:p-6";

export async function Account() {
  const user = await requireUser();
  return (
    <section aria-labelledby="account-title" className={panel}>
      <h2 id="account-title" className="font-display text-heading-2">
        Account
      </h2>
      <dl className="grid gap-1">
        <dt className="text-caption text-ink-subtle">Signed in as</dt>
        <dd className="text-body-strong break-all">{user.email ?? "—"}</dd>
      </dl>
      <p className="max-w-measure text-small text-ink-muted">
        You&apos;re signed out after 12 hours without activity. Two-step sign-in with an authenticator app is coming.
      </p>
      <form action={signOut}>
        <Button type="submit" variant="secondary">
          Sign out
        </Button>
      </form>
    </section>
  );
}

export function AccountSkeleton() {
  return (
    <div className={panel} aria-hidden="true">
      <div className="h-6.5 w-24 rounded-xs bg-line" />
      <div className="grid gap-2">
        <div className="h-4 w-20 rounded-xs bg-surface-sunken" />
        <div className="h-5 w-56 rounded-xs bg-line" />
      </div>
      <div className="h-9 w-24 rounded-xs bg-surface-sunken" />
    </div>
  );
}
