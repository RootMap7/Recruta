import { Users } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/empty-state/empty-state";
import { Page, PageHeader } from "@/components/ui/page/page";

export const metadata: Metadata = { title: "Talent pool" };

export default function TalentPoolPage() {
  return (
    <Page>
      <PageHeader title="Talent pool" />
      <EmptyState icon={Users} title="Your talent pool is empty">
        Every candidate you screen is kept here, searchable by skill, title, location and salary, so a strong
        candidate from one job can be matched to the next.
      </EmptyState>
    </Page>
  );
}
