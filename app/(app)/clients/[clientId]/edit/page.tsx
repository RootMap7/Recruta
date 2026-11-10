import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ClientForm } from "@/components/clients/form/client-form";
import { FormSkeleton } from "@/components/ui/form/form-skeleton";
import { Page, PageHeader } from "@/components/ui/page/page";
import { getClient } from "@/lib/db/queries/clients";
import { clientToFormValues } from "@/lib/validation/client";

export const metadata = { title: "Edit client" };

export default function EditClientPage({ params }: PageProps<"/clients/[clientId]/edit">) {
  return (
    <Page narrow>
      <Suspense fallback={<FormSkeleton />}>
        <EditClientLoader params={params} />
      </Suspense>
    </Page>
  );
}

async function EditClientLoader({ params }: { params: PageProps<"/clients/[clientId]/edit">["params"] }) {
  const { clientId } = await params;
  const data = await getClient(clientId);
  if (!data) notFound();
  return (
    <>
      <PageHeader title={`Edit ${data.client.companyName}`} />
      <ClientForm
        clientId={clientId}
        defaultValues={clientToFormValues(data.client, data.contacts)}
        cancelHref={`/clients/${clientId}`}
      />
    </>
  );
}
