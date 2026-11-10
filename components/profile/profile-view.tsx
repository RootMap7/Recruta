import { Check, CircleAlert } from "lucide-react";
import { Icon } from "@/components/ui/icon";
import { missingForInvoices, profilePhotoUrl, type Profile } from "@/lib/db/queries/profile";
import { formatInvoiceNumber } from "@/lib/invoice-number";
import { formatPhone } from "@/lib/phone";
import { DetailList, ProfilePanel } from "./detail-list";
import { PhotoPicker } from "./photo-picker";

const linkClass = "text-link underline-offset-2 hover:underline";

/** Whether invoices can go out yet, as a word and a shape, not colour alone. */
function InvoiceReadiness({ missing }: { missing: string[] }) {
  const ready = missing.length === 0;
  return (
    <span
      className={
        "inline-flex h-7 items-center gap-1.5 rounded-pill px-3 text-caption font-medium " +
        (ready ? "bg-mint-soft text-mint-ink" : "bg-warning-soft text-warning")
      }
    >
      <Icon icon={ready ? Check : CircleAlert} size={14} />
      {ready ? "Ready for invoices" : `${missing.length} ${missing.length === 1 ? "detail" : "details"} missing`}
    </span>
  );
}

/** The recruiter's profile at a glance: who they are first, then how they're paid. */
export function ProfileView({ profile }: { profile: Profile | null }) {
  const p = profile;
  const missing = missingForInvoices(p);
  const name = p?.fullName ?? "Your name";

  return (
    <div className="grid gap-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <section aria-label="You" className="grid content-start justify-items-center gap-6 rounded-md border border-line bg-surface px-5 py-8 text-center md:px-6">
          <div className="grid gap-1">
            <h2 className={"font-display text-heading-1 " + (p?.fullName ? "" : "text-ink-subtle")}>{name}</h2>
            <p className="text-body-strong text-blue-ink">{p?.jobTitle ?? "Add your job title"}</p>
            {p?.username ? <p className="text-small text-ink-muted">@{p.username}</p> : null}
          </div>
          <PhotoPicker name={p?.fullName ?? ""} src={profilePhotoUrl(p)} />
        </section>

        <ProfilePanel title="Contact and business" aside={<InvoiceReadiness missing={missing} />}>
          <DetailList
            items={[
              { label: "Email for clients and candidates", value: p?.email ? <a className={linkClass} href={`mailto:${p.email}`}>{p.email}</a> : "—" },
              { label: "Phone", value: p?.phone ? formatPhone(p.phone) : "—" },
              { label: "Website", value: p?.website ? <a className={linkClass} href={p.website} target="_blank" rel="noreferrer">{p.website.replace(/^https?:\/\//, "")}</a> : "—" },
              { label: "Trading name", value: p?.tradingName ?? "—" },
              { label: "KRA PIN", value: p?.kraPin ?? "—" },
              { label: "VAT", value: p?.vatRegistered ? "Registered, 16% added to invoices" : "Not registered" },
              { label: "P.O. Box", value: p?.postalAddress ?? "—" },
              { label: "Physical address", value: p?.physicalAddress ?? "—" },
            ]}
          />
          {missing.length ? <p className="pt-2 text-small text-warning">Still needed for invoices: {missing.join(", ")}.</p> : null}
        </ProfilePanel>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <ProfilePanel title="How clients pay you">
          <div className="grid gap-6 md:grid-cols-2 md:gap-8">
            <div className="grid content-start">
              <h3 className="pt-2 font-display text-heading-3">M-Pesa</h3>
              <DetailList
                columns={1}
                items={[
                  { label: "Paybill", value: p?.mpesaPaybill ? `${p.mpesaPaybill}${p.mpesaAccountRef ? `, account: ${p.mpesaAccountRef}` : ""}` : "—" },
                  { label: "Till (Buy Goods)", value: p?.mpesaTill ?? "—" },
                ]}
              />
            </div>
            <div className="grid content-start">
              <h3 className="pt-2 font-display text-heading-3">Bank</h3>
              <DetailList
                columns={1}
                items={[
                  { label: "Bank and branch", value: [p?.bankName, p?.bankBranch].filter(Boolean).join(", ") || "—" },
                  { label: "Account", value: p?.bankAccountNumber ? `${p.bankAccountNumber}${p.bankAccountName ? ` · ${p.bankAccountName}` : ""}` : "—" },
                  { label: "SWIFT code", value: p?.bankSwift ?? "—" },
                ]}
              />
            </div>
          </div>
        </ProfilePanel>

        <ProfilePanel title="Invoice numbers">
          <div className="grid gap-1 py-3">
            <p className="text-caption text-ink-subtle">Your next invoice</p>
            <p className="font-display text-numeral">{formatInvoiceNumber(p?.invoicePrefix ?? "INV", p?.nextInvoiceNumber ?? 1)}</p>
          </div>
          <DetailList
            items={[
              { label: "Prefix", value: p?.invoicePrefix ?? "INV" },
              { label: "Next number", value: String(p?.nextInvoiceNumber ?? 1) },
            ]}
          />
        </ProfilePanel>
      </div>
    </div>
  );
}

/** Shaped like the profile so nothing jumps when it arrives. */
export function ProfileViewSkeleton() {
  const block = "rounded-xs bg-line";
  const panel = "rounded-md border border-line bg-surface p-5 md:p-6";
  return (
    <div className="grid gap-6" aria-hidden="true">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className={panel + " grid justify-items-center gap-6 py-8"}>
          <div className="grid justify-items-center gap-2">
            <div className={block + " h-8 w-48"} />
            <div className="h-5 w-36 rounded-xs bg-surface-sunken" />
          </div>
          <div className="size-40 rounded-full bg-surface-sunken" />
          <div className="h-9 w-36 rounded-xs bg-surface-sunken" />
        </div>
        <div className={panel + " grid content-start gap-4"}>
          <div className={block + " h-6.5 w-56"} />
          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="grid gap-2 border-b border-line py-3">
                <div className="h-3 w-20 rounded-xs bg-surface-sunken" />
                <div className={block + " h-4 w-36"} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className={panel + " h-56"} />
    </div>
  );
}
