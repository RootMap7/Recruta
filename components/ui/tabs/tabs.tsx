"use client";

import * as RadixTabs from "@radix-ui/react-tabs";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "@/lib/cx";
import { tabClasses, tabCountClasses, tabListClasses } from "./tab-styles";

/** Underlined tabs that switch views inside one page. For tabs that change the URL, use TabNav. */
export function Tabs(props: ComponentProps<typeof RadixTabs.Root>) {
  return <RadixTabs.Root {...props} />;
}

export function TabList({ className, ...rest }: ComponentProps<typeof RadixTabs.List>) {
  return <RadixTabs.List className={cx(tabListClasses, className)} {...rest} />;
}

type TabProps = Omit<ComponentProps<typeof RadixTabs.Trigger>, "children"> & {
  children: ReactNode;
  count?: number;
};

export function Tab({ className, children, count, ...rest }: TabProps) {
  return (
    <RadixTabs.Trigger
      className={cx(tabClasses, "data-[state=active]:text-ink data-[state=active]:font-medium data-[state=active]:after:opacity-100", className)}
      {...rest}
    >
      {children}
      {count !== undefined ? <span className={tabCountClasses}>{count}</span> : null}
    </RadixTabs.Trigger>
  );
}

export function TabPanel({ className, ...rest }: ComponentProps<typeof RadixTabs.Content>) {
  return <RadixTabs.Content className={cx("focus-visible:outline-offset-4", className)} {...rest} />;
}
