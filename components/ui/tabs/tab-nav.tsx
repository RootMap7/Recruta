import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "@/lib/cx";
import { activeTabClasses, tabClasses, tabCountClasses, tabListClasses } from "./tab-styles";

/** Tabs that are links to sub-pages, such as a job's Pipeline, Brief and Job ads. */
export function TabNav({ className, ...rest }: ComponentProps<"nav">) {
  return <nav className={cx(tabListClasses, className)} {...rest} />;
}

type TabLinkProps = Omit<ComponentProps<typeof Link>, "children"> & {
  current?: boolean;
  count?: number;
  children: ReactNode;
};

export function TabLink({ current = false, count, className, children, ...rest }: TabLinkProps) {
  return (
    <Link
      aria-current={current ? "page" : undefined}
      className={cx(tabClasses, current && activeTabClasses, className)}
      {...rest}
    >
      {children}
      {count !== undefined ? <span className={tabCountClasses}>{count}</span> : null}
    </Link>
  );
}
