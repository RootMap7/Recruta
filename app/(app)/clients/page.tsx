import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ClientList } from "@/components/clients/client-list";
import { ButtonLink } from "@/components/ui/button/button";
import { RowListSkeleton } from "@/components/ui/list/row-list";
import { Page, PageHeader } from "@/components/ui/page/page";

export const metadata: Metadata = { title: "Clients" };

export default function ClientsPage() {
  return (
    <Page>
      <PageHeader
        title="Clients"
        actions={
          <ButtonLink href="/clients/new" variant="primary" icon={Plus}>
            New client
          </ButtonLink>
        }
      />
      <Suspense fallback={<RowListSkeleton label="Loading clients" rows={2} />}>
        <ClientList />
      </Suspense>
    </Page>
  );
}
