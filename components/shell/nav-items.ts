import { Briefcase, Building, LayoutGrid, Receipt, Users, type LucideIcon } from "lucide-react";

export type Section = { href: string; label: string; icon: LucideIcon };

/** The five main sections, in the order the design system sets. Settings sits apart. */
export const SECTIONS: Section[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/jobs", label: "Jobs", icon: Briefcase },
  { href: "/talent-pool", label: "Talent pool", icon: Users },
  { href: "/clients", label: "Clients", icon: Building },
  { href: "/invoices", label: "Invoices", icon: Receipt },
];

export function isCurrent(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
