# Tabs

Underlined tabs that switch views inside one job or one candidate.

**Provide:** a `rc-tabs` container with `role="tablist"` and `<button class="rc-tab" role="tab" aria-selected>` items; an optional count goes in a `rc-column__count` span.

- Job tabs follow the hiring flow: Pipeline, Brief, Job ads, Shortlist pack, Placement.
- The active tab gets the 2px blue underline; no filled tab backgrounds.
- Scrolls sideways on phones; never wraps to two lines.
