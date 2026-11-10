import { Briefcase, Building, LayoutGrid, Plus, Receipt, Settings, Upload, Users } from "lucide-react";
import {
  Button,
  Field,
  Input,
  MatchScore,
  MoneyInput,
  NavItem,
  NavList,
  StageChip,
  TAG_COLORS,
  Tag,
  TagList,
  Textarea,
} from "@/components/ui";
import { STAGES } from "@/lib/stages";
import { Label, Panel, Row, Section } from "./section";
import { TabsDemo } from "./tabs-demo";

export function Buttons() {
  return (
    <Section
      id="button"
      title="Button"
      description="Primary is the next step in the hiring flow, one per screen. Strong is for sends that leave Recruta. Secondary for everything else, ghost for Cancel, danger only for deletes."
    >
      <Panel className="grid gap-5">
        <div className="grid gap-2">
          <Label>Default · 36px</Label>
          <Row>
            <Button variant="primary" icon={Plus}>New job</Button>
            <Button variant="strong">Send shortlist</Button>
            <Button variant="secondary" icon={Upload}>Upload CVs</Button>
            <Button variant="ghost">Cancel</Button>
            <Button variant="danger">Delete candidate</Button>
          </Row>
        </div>
        <div className="grid gap-2">
          <Label>Small · 28px, inside cards and toolbars</Label>
          <Row>
            <Button variant="primary" size="sm">Screen all</Button>
            <Button variant="strong" size="sm">Send invoice</Button>
            <Button variant="secondary" size="sm">Copy ad</Button>
            <Button variant="ghost" size="sm">Cancel</Button>
            <Button variant="danger" size="sm">Delete</Button>
          </Row>
        </div>
        <div className="grid gap-2">
          <Label>Disabled</Label>
          <Row>
            <Button variant="primary" disabled>Generate pack</Button>
            <Button variant="secondary" disabled>Upload CVs</Button>
          </Row>
        </div>
      </Panel>
    </Section>
  );
}

export function Fields() {
  return (
    <Section
      id="field"
      title="Field"
      description="Label above, hint or error below. Money fields show the currency code, KES by default. Error text says what to do next."
    >
      <Panel className="grid gap-4 sm:grid-cols-2">
        <Field id="demo-title" label="Job title">
          {(c) => <Input {...c} defaultValue="Finance Manager" />}
        </Field>
        <Field id="demo-salary" label="Salary range (monthly)" hint="Leave blank if the client hasn't said">
          {(c) => <MoneyInput {...c} defaultValue="350,000 – 450,000" />}
        </Field>
        <Field id="demo-notice" label="Notice period" hint="Asked in every interview">
          {(c) => <Input {...c} placeholder="e.g. 1 month" />}
        </Field>
        <Field id="demo-email" label="Client contact email" error="Enter a full email address, like amina@safaricom.co.ke">
          {(c) => <Input {...c} type="email" defaultValue="amina@" />}
        </Field>
        <Field id="demo-fee" label="Fixed fee">
          {(c) => <MoneyInput {...c} currency="USD" defaultValue="3,200" />}
        </Field>
        <Field id="demo-disabled" label="Apply link" hint="Created when the job is saved">
          {(c) => <Input {...c} disabled defaultValue="recruta.app/apply/finance-manager" />}
        </Field>
        <Field id="demo-notes" label="Notes" className="sm:col-span-2">
          {(c) => <Textarea {...c} placeholder="Anything the client said that isn't in the brief" />}
        </Field>
      </Panel>
    </Section>
  );
}

export function Tags() {
  return (
    <Section
      id="tag"
      title="Tag"
      description="Bright pills for the recruiter's own tags. Colour carries no meaning; keep one colour per tag. Outline is for facts like work mode. Three at most on a card."
    >
      <Panel className="grid gap-5">
        <div className="grid gap-2">
          <Label>Highlight and outline</Label>
          <Row className="gap-2">
            {TAG_COLORS.map((c, i) => (
              <Tag key={c} color={c}>
                {["Strong finance", "Open to relocation", "IFRS", "Immediate start", "CPA-K", "Talent pool"][i]}
              </Tag>
            ))}
            <Tag color="outline">Hybrid</Tag>
            <Tag color="outline">Full-time</Tag>
          </Row>
        </div>
        <div className="grid gap-2">
          <Label>On a card: three tags, the rest as +2, then the stage</Label>
          <TagList
            tags={[
              { label: "Strong finance", color: "mint" },
              { label: "IFRS", color: "orchid" },
              { label: "CPA-K", color: "aqua" },
              { label: "Open to relocation", color: "coral" },
              { label: "Immediate start", color: "sun" },
            ]}
          >
            <StageChip stage="interview" />
          </TagList>
        </div>
      </Panel>
    </Section>
  );
}

export function StageChips() {
  return (
    <Section
      id="stage"
      title="Stage chip"
      description="A dot and a word. Applied is default, Screened through Offer are active, Placed is won, Rejected and Withdrawn are lost."
    >
      <Panel>
        <Row className="gap-2">
          {STAGES.map((s) => (
            <StageChip key={s} stage={s} />
          ))}
        </Row>
      </Panel>
    </Section>
  );
}

export function MatchScores() {
  return (
    <Section
      id="score"
      title="Match score"
      description="The screening score. Strong 80–100, good 60–79, weak below 60. A failed must-have shows weak whatever the number."
    >
      <Panel>
        <Row>
          <MatchScore score={92} />
          <MatchScore score={74} />
          <MatchScore score={41} />
          <span className="flex items-center gap-2">
            <MatchScore score={88} knockoutFailed />
            <span className="text-caption text-ink-subtle">88, failed a must-have</span>
          </span>
        </Row>
      </Panel>
    </Section>
  );
}

export function Tabs() {
  return (
    <Section
      id="tabs"
      title="Tabs"
      description="Underlined tabs inside a job or a candidate. Job tabs follow the hiring flow. They scroll sideways on phones and never wrap."
    >
      <Panel>
        <TabsDemo />
      </Panel>
    </Section>
  );
}

export function NavItems() {
  return (
    <Section
      id="nav"
      title="Nav item"
      description="Sidebar links in this order, with Settings apart at the bottom. The current page is the only filled pill."
    >
      <Panel className="p-0 md:p-0">
        <div className="flex min-h-80 w-full max-w-55 flex-col justify-between gap-6 border-r border-line p-3">
          <NavList aria-label="Example sidebar">
            <NavItem href="#nav" icon={LayoutGrid} label="Dashboard" />
            <NavItem href="#nav" icon={Briefcase} label="Jobs" current />
            <NavItem href="#nav" icon={Users} label="Talent pool" />
            <NavItem href="#nav" icon={Building} label="Clients" />
            <NavItem href="#nav" icon={Receipt} label="Invoices" />
          </NavList>
          <NavList aria-label="Example settings">
            <NavItem href="#nav" icon={Settings} label="Settings" />
          </NavList>
        </div>
      </Panel>
    </Section>
  );
}
