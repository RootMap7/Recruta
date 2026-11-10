import type { Metadata } from "next";
import { Suspense } from "react";
import { PhotoPicker } from "@/components/profile/photo-picker";
import { ProfileForm } from "@/components/profile/profile-form";
import { FormSection } from "@/components/ui/form/form-section";
import { FormSkeleton } from "@/components/ui/form/form-skeleton";
import { Page, PageHeader } from "@/components/ui/page/page";
import { getProfile, profilePhotoUrl } from "@/lib/db/queries/profile";
import { profileToFormValues } from "@/lib/validation/profile";

export const metadata: Metadata = { title: "Edit profile" };

export default function EditProfilePage() {
  return (
    <Page narrow>
      <PageHeader title="Edit profile" description="Your details for candidate summaries, shortlist packs and invoices. Fill in what you have; the rest can wait." />
      <Suspense fallback={<FormSkeleton />}>
        <ProfileLoader />
      </Suspense>
    </Page>
  );
}

async function ProfileLoader() {
  const profile = await getProfile();
  return (
    <div className="grid gap-6">
      <FormSection title="Photo" description="Shown at the top of every screen. Only you see it.">
        <PhotoPicker name={profile?.fullName ?? ""} src={profilePhotoUrl(profile)} />
      </FormSection>
      <ProfileForm defaultValues={profileToFormValues(profile)} />
    </div>
  );
}
