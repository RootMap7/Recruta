import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { ClientForm } from "@/components/clients/form/client-form";
import { FormSkeleton } from "@/components/ui/form/form-skeleton";
import { Page, PageHeader } from "@/components/ui/page/page";
import { emptyClient } from "@/lib/validation/client";

export const metadata: Metadata = { title: "New client" };

export default function NewClientPage() {
  return (
    <Page narrow>
      <PageHeader title="New client" description="Add the company, how you charge them and who you deal with." />
      <Suspense fallback={<FormSkeleton />}>
        <NewClientForm />
      </Suspense>
    </Page>
  );
}

// The contact list gives each row a random key, which can only be made at request time.
async function NewClientForm() {
  await connection();
  return <ClientForm defaultValues={emptyClient} cancelHref="/clients" />;
}
