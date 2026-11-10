import tokens from "@/docs/design-system/tokens.json";
import { Label, Panel, Section } from "./section";

const colorGroups: { title: string; names: string[] }[] = [
  {
    title: "Brand",
    names: ["blue", "blue-strong", "blue-soft", "blue-ink", "on-blue", "mint", "mint-ink", "mint-soft", "contrast", "on-contrast"],
  },
  {
    title: "Surfaces, lines and text",
    names: ["canvas", "surface", "surface-sunken", "line", "line-strong", "ink", "ink-muted", "ink-subtle"],
  },
  { title: "Status", names: ["warning", "warning-soft", "danger", "danger-soft"] },
  { title: "Highlights (recruiter tags only)", names: ["coral", "orchid", "sun", "aqua", "lilac", "on-highlight"] },
];

const colorByName = new Map(tokens.color.tokens.map((t) => [t.name, t]));

export function Colours() {
  return (
    <Section
      id="colour"
      title="Colour"
      description="Every colour is a CSS variable with the same name as in tokens.json and Figma. Blue is the one action colour; highlights are for recruiter tags only."
    >
      <div className="grid gap-6">
        {colorGroups.map((group) => (
          <div key={group.title} className="grid gap-2">
            <Label>{group.title}</Label>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {group.names.map((name) => {
                const token = colorByName.get(name);
                if (!token) return null;
                return (
                  <li key={name} className="min-w-0 overflow-hidden rounded-md border border-line bg-surface">
                    <div className="h-14 border-b border-line" style={{ background: `var(--${name})` }} />
                    <div className="grid gap-0.5 p-3">
                      <span className="truncate text-small font-medium text-ink">{name}</span>
                      <span className="font-mono text-code text-ink-subtle uppercase">{token.value}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

const typeClasses: Record<string, string> = {
  "display-xl": "font-display text-display-xl",
  display: "font-display text-display",
  "heading-1": "font-display text-heading-1",
  "heading-2": "font-display text-heading-2",
  "heading-3": "font-display text-heading-3",
  numeral: "font-display text-numeral",
  "body-lg": "font-text text-body-lg",
  body: "font-text text-body",
  "body-strong": "font-text text-body-strong",
  small: "font-text text-small",
  caption: "font-text text-caption",
  eyebrow: "font-text text-eyebrow text-blue-ink",
  code: "font-mono text-code",
};

export function Type() {
  const styles = tokens.type.groups.flatMap((g) => g.styles);
  return (
    <Section
      id="type"
      title="Type"
      description="Schibsted Grotesk for headings, names and numbers. Helvetica Neue, then Helvetica and Arial, for running text."
    >
      <Panel className="grid gap-0 p-0 md:p-0">
        {styles.map((s) => (
          <div
            key={s.name}
            className="grid gap-2 border-t border-line px-5 py-4 first:border-t-0 md:grid-cols-[200px_minmax(0,1fr)] md:items-baseline md:gap-6 md:px-6"
          >
            <div className="grid gap-0.5">
              <span className="text-small font-medium text-ink">{s.name}</span>
              <span className="text-caption text-ink-subtle tabular-nums">
                {s.fontSize}/{s.lineHeight} · {s.fontWeight}
              </span>
            </div>
            <p className={`${typeClasses[s.name] ?? ""} min-w-0 break-words`}>{s.sample}</p>
          </div>
        ))}
      </Panel>
    </Section>
  );
}

export function SpaceAndShape() {
  return (
    <Section id="space" title="Spacing, corners and depth" description="A 4px base. Utilities map one to one: p-4 is space-4 (16px).">
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel className="grid content-start gap-2">
          <Label>Spacing</Label>
          {tokens.spacing.tokens.map((t) => (
            <div key={t.name} className="flex items-center gap-3">
              <span className="w-24 shrink-0 text-small text-ink-muted tabular-nums">
                {t.name} · {parseInt(t.value)}
              </span>
              <span className="h-3 rounded-xs bg-blue" style={{ width: `var(--${t.name})` }} />
            </div>
          ))}
        </Panel>
        <Panel className="grid content-start gap-2">
          <Label>Corner radius</Label>
          <div className="grid grid-cols-2 gap-4">
            {tokens.radius.tokens.map((t) => (
              <div key={t.name} className="grid gap-1.5">
                <span className="h-12 w-18 border border-line-strong bg-blue-soft" style={{ borderRadius: `var(--${t.name})` }} />
                <span className="text-small text-ink-muted tabular-nums">
                  {t.name} · {parseInt(t.value)}
                </span>
              </div>
            ))}
          </div>
        </Panel>
        <Panel className="grid content-start gap-4 bg-canvas">
          <Label>Shadows: a line border first; shadows only for things that lift</Label>
          <div className="rounded-md border border-line bg-surface p-4 shadow-card">
            <p className="text-small font-medium">shadow-card</p>
            <p className="text-caption text-ink-subtle">Cards on canvas</p>
          </div>
          <div className="rounded-md border border-line bg-surface p-4 shadow-float">
            <p className="text-small font-medium">shadow-float</p>
            <p className="text-caption text-ink-subtle">Dragged card, drawer, popover</p>
          </div>
        </Panel>
      </div>
    </Section>
  );
}
