import { FileStack } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state/empty-state";

export const metadata = { title: "Shortlist pack" };

export default function Page() {
  return (
    <EmptyState icon={FileStack} title="No shortlist pack yet">
      Once you&apos;ve interviewed candidates and approved their summaries, Recruta puts them into one PDF for the client: a cover, a comparison table, the summaries and their CVs.
    </EmptyState>
  );
}
