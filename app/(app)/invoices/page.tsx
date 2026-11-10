import { Receipt } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/empty-state/empty-state";
import { Page, PageHeader } from "@/components/ui/page/page";

export const metadata: Metadata = { title: "Invoices" };

export default function InvoicesPage() {
  return (
    <Page>
      <PageHeader title="Invoices" />
      <EmptyState icon={Receipt} title="No invoices yet">
        When a candidate is placed, Recruta works out your fee from the client&apos;s terms and drafts the invoice,
        with M-Pesa and bank details, for you to check and send.
      </EmptyState>
    </Page>
  );
}
