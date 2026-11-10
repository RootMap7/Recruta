import { Suspense } from "react";
import { CvUploader } from "@/components/job/upload/cv-uploader";

export const metadata = { title: "Upload CVs" };

// Each CV is read on the server after upload; a batch can take a while.
export const maxDuration = 60;

export default function UploadPage({ params }: PageProps<"/jobs/[jobId]/upload">) {
  return (
    <div className="grid max-w-3xl gap-6">
      <div className="grid gap-1">
        <h2 className="font-display text-heading-2">Upload CVs</h2>
        <p className="max-w-measure text-small text-ink-muted">
          CVs you&apos;ve received by email or WhatsApp. Recruta reads each one, finds the candidate&apos;s contact details and
          adds them to this job. A candidate you already have is matched by email or phone, not added twice.
        </p>
      </div>
      <Suspense fallback={<div className="h-96 rounded-md border border-line bg-surface" aria-hidden="true" />}>
        <Uploader params={params} />
      </Suspense>
    </div>
  );
}

async function Uploader({ params }: { params: PageProps<"/jobs/[jobId]/upload">["params"] }) {
  const { jobId } = await params;
  return <CvUploader jobId={jobId} />;
}
