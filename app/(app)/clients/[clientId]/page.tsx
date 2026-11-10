import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ClientDetail } from "@/components/clients/client-detail";
import { Page } from "@/components/ui/page/page";
import { getClient } from "@/lib/db/queries/clients";
import { ClientDetailSkeleton } from "./skeleton";

export default function ClientPage({ params }: PageProps<"/clients/[clientId]">) {
  return (
    <Page>
      <Suspense fallback={<ClientDetailSkeleton />}>
        <ClientLoader params={params} />
      </Suspense>
    </Page>
  );
}

async function ClientLoader({ params }: { params: PageProps<"/clients/[clientId]">["params"] }) {
  const { clientId } = await params;
  const data = await getClient(clientId);
  if (!data) notFound();
  return <ClientDetail data={data} />;
}

export async function generateMetadata({ params }: PageProps<"/clients/[clientId]">) {
  const { clientId } = await params;
  const data = await getClient(clientId);
  return { title: data?.client.companyName ?? "Client" };
}
