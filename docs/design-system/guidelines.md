Recruta is a hiring tool for one recruiter, in light mode only. It should feel like a sharp, well-run desk: light surfaces, one confident blue, navy text, and bright tags that show the recruiter's own judgement. It is a working tool first, so density and clarity beat decoration.

## Voice and copy

- Write as the recruiter's assistant, in plain English. Second person for the recruiter (*you*), third person for candidates and clients.
- Sentence case everywhere: buttons, headings, tabs, tags. No all-caps except currency codes and acronyms (KES, USD, CPA-K, IFRS).
- Buttons are verb plus object: *Upload CVs*, *Screen all*, *Send shortlist*, *Approve summary*.
- AI output is always called a **Recruta draft** and is never sent until approved. Never write *AI magic*, *smart*, *powered by AI* in the interface.
- Use Kenyan context by default: money as `KES 420,000` (code, space, comma thousands), `USD` when the client pays in dollars; dates as `10 Nov 2026`, times in 24h Africa/Nairobi (`14:20`); phone numbers as `+254 712 345 678`.
- Unknown values show as *—*, never blank and never *N/A*.
- Errors say what to do next: *Upload a PDF or DOCX under 10 MB*, not *Upload failed*.
- No emoji in the interface or in client packs.

## Colour

- Page ground is `canvas`; panels, cards and inputs sit on `surface`; wells inside them (table heads, kanban columns, stat tiles) use `surface-sunken`.
- Text is `ink`; secondary text `ink-muted`; metadata `ink-subtle`. All three hold 4.5:1 on every surface.
- `blue` is the one action colour: the primary button, links, the focus ring and the active nav pill. Put blue text on tints with `blue-ink`, never `blue`.
- `contrast` (navy) is the second button weight, used for actions that leave Recruta (*Send shortlist*, *Send invoice*), and for the shortlist pack cover.
- `mint` is the brand's second colour. Use it for good news only: strong scores, positive deltas, *Met*, *Placed*. Text on it is `on-highlight`.
- `coral`, `orchid`, `sun`, `aqua`, `lilac` are for recruiter tags and nothing else. They never signal status.
- Status (`warning`, `danger`, `mint-ink`) always comes with a word and a shape. Never colour alone.
- No gradients, no glows, no glassmorphism.

## Type

- Headings, numbers and candidate names use the `display` family (Schibsted Grotesk) with tight negative tracking: `heading-1` for page titles, `heading-2` for panels, `heading-3` for cards.
- Running text, labels and tables use the `text` family (Helvetica Neue, Helvetica, Arial): `body` by default, `small` for secondary lines, `caption` for metadata.
- `numeral` for stat tiles and money; set `font-variant-numeric: tabular-nums` wherever figures line up.
- `eyebrow` is a short blue line above a section heading, sentence case, e.g. *Step 4 · Screening*.
- `display-xl` and `display` are for the apply page, empty states and the pack cover only.
- The reference design uses **ES Rebond Grotesque**, a paid typeface. Schibsted Grotesk is the free stand-in. If you license ES Rebond Grotesque, add its files under `fonts/` and put it first in the `display` stack; nothing else changes.

## Shape, space and depth

- Controls are near-square: buttons and inputs `radius-xs`. Cards and tiles `radius-md`; drawers and kanban columns `radius-lg`. Tags, scores and the active nav item are pills (`radius-pill`).
- Space on a 4px base: `space-4` inside cards, `space-6` between panels, `space-8` between page sections. Mobile gutter `space-4`.
- Separate things with a `line` border first. Use `shadow-card` sparingly and `shadow-float` only for something lifted: a dragged card, the candidate drawer, a popover.
- Focus: 2px solid `focus` ring with 2px offset on every interactive element.

## Layout

- Desktop: a 220px sidebar (NavItem) on `surface`, content on `canvas` with `space-6` gutters, max content width 1280px, growing with the window to 1920px on large monitors.
- Job pages: title row, then Tabs (Pipeline, Brief, Job ads, Shortlist pack, Placement).
- Phones: sidebar becomes a bottom bar; the pipeline shows one stage at a time; candidate review and interview notes must work one-handed.
- Lead with the summary, then the detail: score and key fields before the CV.

## Iconography

- Line icons only, 1.75px stroke, round caps and joins, 16px in buttons and nav, 14px in labels. Use the [Lucide](https://lucide.dev) set (ISC licence) so new icons match.
- Icons sit before their label and inherit `currentColor`. Never use an icon alone without an accessible name.
- The AI mark is Lucide's `pen-line` (a draft), not a sparkle or a robot.
- No emoji, no illustrations of people, no 3D renders.

## Imagery

- Recruta has no logo yet: set the name *Recruta* in `display` at weight 600 with -0.045em tracking as the wordmark.
- Candidate avatars are initials on `lilac`. Do not show candidate photos in screening views (bias guard).
- Marketing pages may use real photography of Nairobi workplaces; keep it out of the app.

## Components

Button, Field, Tag, MatchScore, StatTile, CandidateCard, AIInsight, RequirementMatch, PipelineColumn, Tabs and NavItem are CSS components in `components/bundle.css`, all prefixed `rc-`. Wrap the app in `class="rc-root"`. Each component's page lists the classes to use and its rules.
