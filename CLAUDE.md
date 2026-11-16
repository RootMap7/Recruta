# Recruta

Recruta is a private, single-user recruitment tool for a freelance recruiter in Nairobi. It takes a client's job brief through to a placed candidate and a paid invoice. The AI drafts and the recruiter decides: every AI output is editable and must be approved before it is used or sent.

Users: one recruiter, logged in on a laptop or a phone. Clients and candidates never log in. Candidates only see the public apply page, and clients only receive PDF packs.

## Sources of truth

Read these before starting a feature:

| What | Where |
|---|---|
| Product spec: flow, modules, data model, AI functions, build phases | `docs/spec/spec.md` (text) and `docs/spec/Solo_Recruiter_System_Spec.pdf` (original) |
| Design guidelines: voice, colour, type, layout, icons | `docs/design-system/guidelines.md` |
| Design tokens (exact values) | `docs/design-system/tokens.json` |
| Component rules and reference markup | `docs/design-system/components/<Name>/README.md` and `preview.html` |
| Reference CSS for those components | `docs/design-system/reference-components.css` |
| Figma library (variables, styles, components) | https://www.figma.com/design/aRK6WwAdDcez832YKQ8Gbr/Recruta |

When the spec and this file disagree, this file wins for engineering choices and the spec wins for product behaviour. Ask the user before changing product behaviour.

## Stack

Install current stable versions when scaffolding. Don't pin versions from memory.

- **Next.js** (App Router) + **React** + **TypeScript** in strict mode. Use Server Components by default.
- **Tailwind CSS v4**. Tokens are defined once as CSS variables in `app/globals.css` and exposed through `@theme`.
- **Radix UI primitives** for dialogs, popovers, dropdowns, tabs, tooltips and toasts. They handle accessibility; we own all the styling.
- **Motion** (`motion/react`) for animation, and **@dnd-kit** for the pipeline board.
- **react-hook-form** + **Zod** for forms. The same Zod schemas validate server actions and AI output.
- **Supabase**: Postgres, single-user auth and private storage. **Drizzle ORM** handles schema and migrations.
- **@anthropic-ai/sdk**, server-side only, for the AI functions.
- **pdf-parse** and **mammoth** for CV text, **@react-pdf/renderer** for summaries, packs and invoices, and **pdf-lib** to merge CVs into packs.
- **lucide-react** for icons.
- **Vitest** for unit tests and **Playwright** for end-to-end and visual checks.
- Package manager: npm. Hosting: Vercel + Supabase.

Ask before adding a dependency not listed here. Name what it replaces and its size.

## Commands

Node comes from nvm (`~/.nvm`); the copy in `/usr/local/bin` is an Intel build that won't run. In a non-interactive shell, run `source ~/.nvm/nvm.sh` first.

```
npm run dev         # local dev server (Next 16, Turbopack)
npm run build       # production build (must pass before a task is done)
npm run typecheck   # next typegen && tsc --noEmit (typegen creates LayoutProps/PageProps)
npm run lint        # eslint
npm run test        # vitest run (unit tests, jsdom); includes the tokens.json ↔ globals.css sync check
npm run test:watch  # vitest in watch mode
npm run e2e         # playwright at 375 (touch), 768 and 1280; builds and serves on :3100
npm run db:generate # drizzle-kit generate: new SQL migration in lib/db/migrations from lib/db/schema
npm run db:migrate  # apply migrations to Supabase (uses DIRECT_URL, the session pooler)
npm run db:seed     # fictional test data: 1 client, 1 job, 5 candidates; safe to re-run
npm run db:studio   # drizzle studio, to browse the database
npm run storage:setup # create or check the private "cvs" Storage bucket; safe to re-run
```

## Project structure

```
app/
  (auth)/login/
  (app)/                     # signed-in shell: sidebar + bottom bar
    dashboard/
    jobs/[jobId]/{pipeline,brief,ads,pack,placement}/
    candidates/[candidateId]/
    talent-pool/
    clients/[clientId]/
    invoices/
    settings/
  apply/[slug]/              # public apply page, no auth
  api/                       # only for webhooks and file streaming; prefer server actions
components/
  ui/                        # design-system primitives: Button, Field, Tag, StageChip, MatchScore, Tabs, NavItem…
  <feature>/                 # composed pieces: pipeline/, candidate/, job/
lib/
  ai/                        # Claude client, one file per AI function, Zod output schemas
  db/                        # drizzle schema, queries
  pdf/                       # react-pdf templates, CV parsing, pack merge
  money.ts, dates.ts         # KES/USD formatting, Africa/Nairobi dates
prompts/                     # system prompts as .md files, editable without code changes
```

Colocate a component's types, styles and tests with it. Server actions live in `actions.ts` next to the route that uses them.

## Design system in code

- Port `docs/design-system/tokens.json` into `app/globals.css` as CSS variables, using the same names (`--canvas`, `--surface`, `--ink`, `--blue`, `--mint`, `--space-4`, `--radius-md`…). Map them in Tailwind `@theme` so classes read `bg-surface text-ink border-line`. Never hard-code a hex value, pixel spacing or radius in a component.
- Where Figma and `tokens.json` disagree, `tokens.json` wins (decided 10 Nov 2026): `body-strong` is weight 500, not Figma's 700, and `eyebrow` uses the text family, not Schibsted Grotesk.
- Use `tabular-nums` only where figures line up in a column (tables, the comparison table). Schibsted Grotesk's tabular figures also widen the comma, so leave standalone money in the display face proportional ("KES 420,000", not "420 , 000").
- **Light mode only.** Don't add `dark:` variants.
- Fonts come from `next/font`: **Schibsted Grotesk** for display (headings, names, numbers), and Helvetica Neue → Helvetica → Arial for body text. The licensed brand face is ES Rebond Grotesque. If it's added later, it goes first in the display stack and nothing else changes.
- Build `components/ui/*` from the component READMEs and `preview.html` files. Match their variants, names and rules exactly. The reference CSS shows the intended values; reimplement it with Tailwind and tokens rather than importing it.
- Voice: sentence case everywhere, verbs plus objects on buttons (*Upload CVs*, *Send shortlist*). AI output is labelled **Recruta draft** with the pen icon. Never use a sparkle icon, and never write "AI-powered" or "magic".
- Kenya formats: `KES 420,000`, with `USD` when a client pays in dollars; `10 Nov 2026`; 24-hour Africa/Nairobi times; `+254 712 345 678`. Show unknown values as `—`.

## Experience principles

### Spacious
- Content max width is 1280px up to laptop sizes, then grows with the window to at most 1920px on large monitors (`--container-content`; decided 16 Nov 2026). Gutters are `space-6` on desktop and `space-4` on phones. Space between page sections is `space-8` or more, and panel padding is `space-5` or `space-6`.
- One primary action per screen. Put secondary actions in a toolbar or a menu.
- Give content room: running text is limited to about 70 characters per line. Prefer fewer, larger elements over dense chrome. Density is allowed only in tables and the pipeline board, and only where it helps scanning.
- Leave breathing room around headings: `heading-1` page titles get `space-8` above the content.

### Visibility
- Lead with the summary, then the detail. Show score and key fields before the CV, and totals before line items.
- State is shown by form and a word, never by colour alone (Met, Partial or Missing each with a shape; stage chips with a dot and a label).
- Text contrast is at least 4.5:1. Use `ink-subtle` as the lightest text colour, and never go lighter for readable text.
- Every interactive element has a visible 2px `focus` ring and a pointer/touch target of at least 40px (44px on touch).
- Each screen has a designed empty state, loading state and error state. Empty states say what will appear and give the one action that fills them.

### Responsive
- Design mobile-first with breakpoints at 640, 768, 1024 and 1280.
- Below 768px, the sidebar becomes a bottom bar with five items, and drawers become full-height sheets.
- The pipeline board shows one stage at a time on phones, with swipeable stage tabs. On tablets and up it shows all columns with horizontal scroll and snap.
- Candidate review and interview notes must be usable one-handed on a 375px screen: sticky primary action at the bottom, inputs at 16px or larger so iOS doesn't zoom.
- Never cause horizontal page scroll. Only tables and the board scroll sideways, inside their own containers.

### Interaction and motion
Motion confirms what happened and where things went. It is never decoration.

- Animate only `transform` and `opacity`. Never animate layout properties like width, height, top or left.
- Durations: 120ms for micro feedback (press, hover, toggle), 200ms for standard transitions (menus, tabs, chips), 280–320ms for large surfaces (drawers, sheets, route transitions). Nothing over 400ms.
- Easing: `cubic-bezier(0.2, 0, 0, 1)` for entering, `cubic-bezier(0.4, 0, 1, 1)` for exiting. Use springs only for drag and drop (stiffness ~500, damping ~35).
- Moments worth animating:
  - A pipeline card lifts on drag (slight rotation, `shadow-float`, blue border) and settles into its new column with a layout animation.
  - Approving a draft cross-fades the AI panel from blue-soft to mint-soft, and the label changes to "Approved by you · 14:20".
  - Screening results stream in, and score pills count up once when they first appear.
  - Lists reorder with Motion `layout` when sorted or filtered.
  - Drawers and sheets slide in from the edge, with a dimmed backdrop that fades.
  - Route changes use the View Transitions API for a subtle cross-fade, and the page title keeps a shared element.
  - Toasts confirm in the past tense ("Shortlist sent to Amina Wanjiku") with Undo where reversible.
- Respect `prefers-reduced-motion`: replace movement with opacity changes or nothing. Use Motion's `useReducedMotion`.
- Content is visible at rest. Don't hide content at `opacity: 0` waiting for scroll triggers, and don't stagger page-load reveals.
- Interactions feel instant: use optimistic updates for stage moves, tags and approvals, with rollback and a toast on failure.

## Performance budgets

Treat these as acceptance criteria. Test against a mid-range Android phone on 4G.

- LCP under 2.0s, INP under 200ms, CLS under 0.05. Lighthouse performance score of 95 or more on dashboard, pipeline and apply page.
- First-load JS: at most 50KB gzipped above the framework baseline per route, and at most 15KB above it for the public apply page. The baseline is what Next.js and React ship to an empty route (about 175KB gzipped on Next 16.4 / React 19.3), so measure both and compare the difference.
- Server Components by default. Add `'use client'` only to the smallest interactive leaf. Don't make a whole page a client component.
- Lazy-load heavy client code with `next/dynamic`: dnd-kit, the rich-text editor, PDF preview, QR code generation.
- Stream slow data with `<Suspense>` and skeletons shaped like the final content. Never leave a blank screen.
- Use `next/image` for every image. Give everything with a size an explicit size so nothing shifts.
- Virtualise any list that can exceed 100 rows (talent pool, CV inbox).
- Push filtering, sorting and pagination to Postgres. Add indexes for every foreign key and every filter column.
- Cache read-heavy queries and revalidate by tag after mutations.
- Run long AI jobs (bulk screening) as background work with streamed progress. Never block a request for minutes.

## AI functions

The spec (`docs/spec/spec.md`, section 5) defines `extract_brief`, `generate_ads`, `screen_cv`, `write_summary` and `transcribe_and_structure`.

- Call Claude from the server only, through `lib/ai/client.ts`. The API key lives in `ANTHROPIC_API_KEY` and never reaches the browser.
- Models are set per function in one place, `lib/ai/models.ts`, and each can be overridden by an env var, so switching a function's model is a one-line change. Use the exact IDs with no date suffix.

  | Function | Model | Effort | Env override |
  |---|---|---|---|
  | `screen_cv` (CV screening, talent-pool matching) | `claude-sonnet-5-5` | `medium` | `AI_MODEL_SCREENING` |
  | `extract_brief` | `claude-opus-5-5` | `medium` | `AI_MODEL_BRIEF` |
  | `generate_ads` | `claude-opus-5-5` | `low` | `AI_MODEL_ADS` |
  | `write_summary` | `claude-opus-5-5` | `medium` | `AI_MODEL_SUMMARY` |

  Screening runs on Sonnet while the app is in testing. Track its scores against the recruiter's overrides. If they often disagree, compare a sample on Opus before deciding which model to keep. Effort levels are not the same across models, so re-check effort when a function changes model.
- Always set `output_config.effort` explicitly. Don't send `thinking: {type: "disabled"}`, `budget_tokens`, assistant prefill, or a forced `tool_choice` (`any`/`tool`). Opus 5.5 and Sonnet 5.5 reject all of them with a 400.
- Bulk screening (many CVs for one job) uses the Message Batches API, which is 50% cheaper. Screening a single new application can use a normal request. Put the system prompt and the job requirements first, with prompt caching, and each CV last, so the shared part is cached across every CV for that job.
- Get structured output with `client.messages.parse()` and `output_config: { format: zodOutputFormat(Schema) }` from `@anthropic-ai/sdk/helpers/zod`. The Zod schemas in `lib/ai/schemas.ts` are the single source for both output validation and TypeScript types.
- Check `stop_reason` before reading content. Handle `refusal` and `max_tokens` with a clear error state in the UI. Retry once on validation failure, then show the error. Catch SDK errors from most specific to least (rate limit, bad request, connection), not with one broad catch.
- Stream any call that writes long text (ads, summaries) and render it progressively in the Recruta draft panel.
- System prompts live in `prompts/*.md`, loaded at build time. Keep them stable so prompt caching works, and put per-request data after them.
- Send only the data a function needs. Strip candidate contact details before screening. Store the model ID and prompt version with every AI output.
- Nothing AI-written reaches a client until the recruiter approves it. Packs accept only approved summaries.

## Data, security and privacy

- One user, Supabase auth with a strong password and optional TOTP 2FA. Sessions expire after 12 hours idle.
- Row Level Security on every table, even with one user. The service-role key is server-only.
- CVs and packs live in a private bucket and are served only through short-lived signed URLs.
- The apply page requires the consent checkbox and stores `consent_at`. Manual uploads record how consent was obtained.
- Right to erasure: one action deletes a candidate, their files and their AI outputs. Flag candidates not contacted in 24 months.
- Comply with the Kenya Data Protection Act 2019. Never log CV text or contact details.
- Validate every server action input with Zod. Rate-limit the public apply endpoint and check uploaded file types by content, not extension.

## Code conventions

- TypeScript strict. Never use `any`; parse unknown data with Zod at the boundary.
- Name things by what the recruiter sees: `shortlistPack`, `approveSummary`, not `generateArtifact2`.
- Keep components small and composable. A file over ~250 lines should be split.
- Write comments only where the code can't say why.
- Every mutation is a server action that returns `{ ok: true, data } | { ok: false, error }`. Error messages say what to do next.
- Money is stored as integer minor units with a currency code, and formatted only at the edge (`lib/money.ts`).
- Dates are stored in UTC and shown in Africa/Nairobi.

## How to work

1. Build in the spec's phase order. **Phase 1:** auth, clients, jobs, brief extraction, ad generator, CV bulk upload and parsing, AI screening, pipeline board. Don't start a later phase unless asked.
2. Before a feature: reread its spec section and the relevant component READMEs, then outline the plan in a few lines.
3. Build the `components/ui` primitives first and reuse them. Don't restyle a primitive inline; add a variant instead.
4. A task is done when all of these are true:
   - `npm run typecheck`, `lint`, `test` and `build` pass.
   - The feature has been checked in the browser at 375px, 768px and 1280px, including its empty, loading and error states, keyboard use and reduced motion.
   - No new route exceeds its JS budget.
5. Report what was built, what was checked and anything left undone. Never claim a check that wasn't run.

## Avoid

- Generic AI-app looks: purple/blue gradients, glassmorphism, glows, sparkle icons, emoji in the UI, Inter as the default font, centred hero layouts in the app, rounded cards with a coloured left border.
- Shadows on every card. Use a `line` border first; shadows are only for things that lift.
- Spinners for content you can skeleton. Toasts for errors that belong next to a field.
- Modals for things that can be a drawer or a page. Confirm destructive actions in place, not with `confirm()`.
- Client-side data fetching for data a Server Component can load.
