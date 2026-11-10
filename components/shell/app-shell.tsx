import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { Wordmark } from "@/components/ui/wordmark";
import { BottomBarNav, SidebarNav, SidebarSettingsLink } from "./main-nav";
import { ProfileMenu, ProfileMenuSkeleton } from "./profile-menu";

/**
 * Signed-in chrome. A top bar with the profile menu at the right on every screen. At 768px
 * and up: a 220px sidebar. Below that: the wordmark in the top bar, and the five sections in
 * a bottom bar.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[220px_minmax(0,1fr)]">
      <a
        href="#main"
        className="sr-only z-50 rounded-xs bg-contrast px-4 py-2 text-on-contrast focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>

      <aside className="sticky top-0 hidden h-dvh flex-col gap-6 border-r border-line bg-surface p-3 md:flex">
        <Link href="/dashboard" className="flex h-10 items-center px-3 no-underline">
          <Wordmark />
        </Link>
        <div className="flex-1">
          <SidebarNav />
        </div>
        <SidebarSettingsLink />
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-line bg-surface px-4 md:justify-end md:px-6">
          <Link href="/dashboard" className="flex h-11 items-center no-underline md:hidden">
            <Wordmark />
          </Link>
          <Suspense fallback={<ProfileMenuSkeleton />}>
            <ProfileMenu />
          </Suspense>
        </header>

        {/* Bottom padding keeps content clear of the phone bottom bar. */}
        <main id="main" tabIndex={-1} className="flex-1 pb-[calc(var(--space-16)+env(safe-area-inset-bottom))] focus:outline-none md:pb-0">
          {children}
        </main>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
        <BottomBarNav />
      </div>
    </div>
  );
}
