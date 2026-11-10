"use client";

import { Camera, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { removeProfilePhoto, uploadProfilePhoto } from "@/app/(app)/profile/actions";
import { Avatar } from "@/components/ui/avatar/avatar";
import { Button } from "@/components/ui/button/button";
import { squarePhoto } from "@/lib/files/square-photo";

type PhotoPickerProps = { name: string; src: string | null };

/**
 * The profile photo with Change and Remove. The new photo shows straight away and rolls back,
 * with an error next to it, if the upload fails.
 */
export function PhotoPicker({ name, src }: PhotoPickerProps) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const shown = preview === undefined ? src : preview;

  // Free the local preview once it's replaced or the picker goes away.
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  function choose(file: File | undefined) {
    if (!file) return;
    setError(null);
    setStatus(null);
    startTransition(async () => {
      let photo: Blob;
      try {
        photo = await squarePhoto(file);
      } catch {
        setError("That file couldn't be opened as a photo. Choose a JPEG, PNG or WebP.");
        return;
      }
      setPreview(URL.createObjectURL(photo));
      const form = new FormData();
      form.set("photo", photo, "photo.jpg");
      const result = await uploadProfilePhoto(form);
      if (!result.ok) {
        setPreview(undefined);
        setError(result.error);
        return;
      }
      setStatus("Photo updated.");
      router.refresh();
    });
  }

  function remove() {
    setError(null);
    setStatus(null);
    startTransition(async () => {
      setPreview(null);
      const result = await removeProfilePhoto();
      if (!result.ok) {
        setPreview(undefined);
        setError(result.error);
        return;
      }
      setStatus("Photo removed.");
      router.refresh();
    });
  }

  return (
    <div className="grid justify-items-center gap-4">
      <Avatar name={name} src={shown} size="xl" className="ring-4 ring-surface-sunken outline outline-line" />
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          choose(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <div className="flex flex-wrap justify-center gap-2">
        <Button icon={Camera} onClick={() => input.current?.click()} disabled={pending} aria-describedby={error ? "photo-error" : undefined}>
          {pending ? "Saving…" : shown ? "Change photo" : "Add photo"}
        </Button>
        {shown ? (
          <Button variant="ghost" icon={Trash2} onClick={remove} disabled={pending}>
            Remove
          </Button>
        ) : null}
      </div>
      {error ? (
        <p id="photo-error" role="alert" className="max-w-xs text-center text-small text-danger">
          {error}
        </p>
      ) : (
        <p role="status" className="min-h-5 text-small text-ink-muted">
          {status ?? (shown ? "" : "A square photo works best.")}
        </p>
      )}
    </div>
  );
}
