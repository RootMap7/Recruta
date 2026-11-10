// Shared by the in-page tabs (Radix) and the routed tab links, so both look identical.

// The bottom line is an inset shadow, not a border, so the active underline can sit on it
// inside a sideways-scrolling container without being clipped.
export const tabListClasses =
  "flex min-w-0 overflow-x-auto overscroll-x-contain shadow-[inset_0_-1px_0_var(--line)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

export const tabClasses =
  "relative inline-flex shrink-0 cursor-pointer items-center whitespace-nowrap px-4 py-3 font-display text-body leading-5 text-ink-muted no-underline " +
  "hover:text-ink focus-visible:-outline-offset-2 " +
  "after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-blue after:opacity-0 after:content-[''] " +
  "after:transition-opacity after:duration-200 after:ease-enter";

export const activeTabClasses = "text-ink font-medium after:opacity-100";

export const tabCountClasses = "ml-1.5 text-caption font-medium leading-none text-ink-subtle tabular-nums";
