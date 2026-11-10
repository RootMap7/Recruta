import { ChevronDown, LogOut, Pencil, Settings, UserRound, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { signOut } from "@/app/(app)/actions";
import { Avatar } from "@/components/ui/avatar/avatar";
import { Icon } from "@/components/ui/icon";
import { requireUser } from "@/lib/auth/user";
import { getProfile, profilePhotoUrl } from "@/lib/db/queries/profile";
import { ClosesOnNavigate } from "./closes-on-navigate";

const MENU_ID = "profile-menu";

const itemClass =
  "flex h-10 w-full cursor-pointer items-center gap-3 rounded-xs px-3 text-small text-ink no-underline hover:bg-surface-sunken pointer-coarse:h-11";

function MenuLink({ href, icon, label }: { href: string; icon: LucideIcon; label: string }) {
  return (
    <Link href={href} className={itemClass}>
      <Icon icon={icon} size={16} className="text-ink-muted" />
      {label}
    </Link>
  );
}

/**
 * The recruiter's photo and name, top right on every screen. Opens a menu with the profile,
 * settings and sign out. It's a native popover: Escape and clicking outside close it, with no
 * menu library in the bundle.
 */
export async function ProfileMenu() {
  const [user, profile] = await Promise.all([requireUser(), getProfile()]);
  const name = profile?.fullName ?? user.email ?? "You";
  const photo = profilePhotoUrl(profile);

  return (
    <>
      <button
        type="button"
        popoverTarget={MENU_ID}
        className="group -mr-1 flex min-h-11 cursor-pointer items-center gap-2 rounded-pill py-1 pr-2 pl-1 text-left hover:bg-surface-sunken md:pr-3"
      >
        <Avatar name={name} src={photo} size="sm" />
        <span className="sr-only">Profile menu: </span>
        <span className="sr-only grid max-w-48 md:not-sr-only">
          <span className="truncate text-small font-medium text-ink">{name}</span>
          {profile?.jobTitle ? <span className="truncate text-caption text-ink-subtle">{profile.jobTitle}</span> : null}
        </span>
        <Icon icon={ChevronDown} size={16} className="hidden text-ink-muted md:block" />
      </button>

      <ClosesOnNavigate
        id={MENU_ID}
        className={
          "fixed inset-auto top-15 right-4 m-0 w-72 max-w-[calc(100vw-var(--space-8))] rounded-md border border-line bg-surface p-2 text-ink shadow-float md:right-6 " +
          "translate-y-0 opacity-100 transition-[opacity,transform,display,overlay] transition-discrete duration-200 ease-enter " +
          "starting:open:-translate-y-1 starting:open:opacity-0 not-open:-translate-y-1 not-open:opacity-0 not-open:ease-exit motion-reduce:translate-y-0"
        }
      >
        <div className="flex items-center gap-3 px-3 pt-2 pb-3">
          <Avatar name={name} src={photo} />
          <div className="grid min-w-0">
            <p className="truncate text-body-strong">{name}</p>
            <p className="truncate text-caption text-ink-subtle">{user.email ?? "Signed in"}</p>
          </div>
        </div>
        <div className="grid gap-0.5 border-t border-line pt-2">
          <MenuLink href="/profile" icon={UserRound} label="View profile" />
          <MenuLink href="/profile/edit" icon={Pencil} label="Edit profile" />
          <MenuLink href="/settings" icon={Settings} label="Settings" />
        </div>
        <form action={signOut} className="mt-2 border-t border-line pt-2">
          <button type="submit" className={itemClass}>
            <Icon icon={LogOut} size={16} className="text-ink-muted" />
            Sign out
          </button>
        </form>
      </ClosesOnNavigate>
    </>
  );
}

export function ProfileMenuSkeleton() {
  return (
    <div className="flex items-center gap-2 py-1 pl-1" aria-hidden="true">
      <div className="size-8 rounded-full bg-surface-sunken" />
      <div className="hidden gap-1.5 md:grid">
        <div className="h-3.5 w-28 rounded-xs bg-line" />
        <div className="h-3 w-20 rounded-xs bg-surface-sunken" />
      </div>
    </div>
  );
}
