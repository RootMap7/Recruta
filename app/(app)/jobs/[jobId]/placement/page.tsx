import { Handshake } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state/empty-state";

export const metadata = { title: "Placement" };

export default function Page() {
  return (
    <EmptyState icon={Handshake} title="No placement yet">
      When the client makes an offer, record the salary and start date here. Recruta works out your fee from the client&apos;s terms and drafts the invoice.
    </EmptyState>
  );
}
