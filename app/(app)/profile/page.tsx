import { Pencil } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfileView, ProfileViewSkeleton } from "@/components/profile/profile-view";
import { ButtonLink } from "@/components/ui/button/button";
import { Page, PageHeader } from "@/components/ui/page/page";
import { getProfile } from "@/lib/db/queries/profile";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <Page>
      <PageHeader
        title="Profile"
        description="Your details as clients and candidates see them on summaries, shortlist packs and invoices."
        actions={
          <ButtonLink href="/profile/edit" variant="primary" icon={Pencil}>
            Edit profile
          </ButtonLink>
        }
      />
      <Suspense fallback={<ProfileViewSkeleton />}>
        <ProfileLoader />
      </Suspense>
    </Page>
  );
}

async function ProfileLoader() {
  return <ProfileView profile={await getProfile()} />;
}
