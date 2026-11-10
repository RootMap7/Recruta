"use client";

import { Settings } from "lucide-react";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { BarItem } from "@/components/ui/nav-item/bar-item";
import { NavItem, NavList } from "@/components/ui/nav-item/nav-item";
import { SECTIONS, isCurrent } from "./nav-items";

// The current section comes from the URL, which on routes like /clients/[clientId] is only
// known at request time. Each nav renders the same links without a current item until it is.

function SidebarLinks({ pathname }: { pathname: string | null }) {
  return (
    <NavList aria-label="Main">
      {SECTIONS.map((s) => (
        <NavItem key={s.href} href={s.href} icon={s.icon} label={s.label} current={!!pathname && isCurrent(pathname, s.href)} />
      ))}
    </NavList>
  );
}

function SidebarLinksWithPath() {
  return <SidebarLinks pathname={usePathname()} />;
}

export function SidebarNav() {
  return (
    <Suspense fallback={<SidebarLinks pathname={null} />}>
      <SidebarLinksWithPath />
    </Suspense>
  );
}

function SettingsLink({ pathname }: { pathname: string | null }) {
  return <NavItem href="/settings" icon={Settings} label="Settings" current={!!pathname && isCurrent(pathname, "/settings")} />;
}

function SettingsLinkWithPath() {
  return <SettingsLink pathname={usePathname()} />;
}

export function SidebarSettingsLink() {
  return (
    <Suspense fallback={<SettingsLink pathname={null} />}>
      <SettingsLinkWithPath />
    </Suspense>
  );
}

function BarLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Main" className="flex">
      {SECTIONS.map((s) => (
        <BarItem key={s.href} href={s.href} icon={s.icon} label={s.label} current={!!pathname && isCurrent(pathname, s.href)} />
      ))}
    </nav>
  );
}

function BarLinksWithPath() {
  return <BarLinks pathname={usePathname()} />;
}

/** The same five sections as a bottom bar on phones. */
export function BottomBarNav() {
  return (
    <Suspense fallback={<BarLinks pathname={null} />}>
      <BarLinksWithPath />
    </Suspense>
  );
}
