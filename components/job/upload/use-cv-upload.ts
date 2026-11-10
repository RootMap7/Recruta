"use client";

import { useCallback, useState } from "react";
import { addUploadedCv, prepareCvUploads, type UploadResult } from "@/app/(app)/jobs/[jobId]/upload/actions";
import type { UploadConsent } from "@/lib/validation/upload";

export type UploadItem = {
  id: string;
  file: File;
  status: "queued" | "uploading" | "reading" | "done" | "error";
  result?: UploadResult;
  error?: string;
};

const CONCURRENCY = 3;

/** Uploads CVs straight to storage, a few at a time, then asks the server to read each one. */
export function useCvUpload(jobId: string) {
  const [items, setItems] = useState<UploadItem[]>([]);
  const [running, setRunning] = useState(false);
  const [batchError, setBatchError] = useState<string | null>(null);

  const update = (id: string, patch: Partial<UploadItem>) => setItems((list) => list.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  const add = useCallback((files: File[]) => {
    setBatchError(null);
    setItems((list) => {
      const seen = new Set(list.map((i) => `${i.file.name}:${i.file.size}`));
      const fresh = files.filter((f) => !seen.has(`${f.name}:${f.size}`)).map((file) => ({ id: crypto.randomUUID(), file, status: "queued" as const }));
      return [...list, ...fresh];
    });
  }, []);

  const remove = useCallback((id: string) => setItems((list) => list.filter((i) => i.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);

  const start = useCallback(
    async (consent: UploadConsent) => {
      const queue = items.filter((i) => i.status === "queued" || i.status === "error");
      if (queue.length === 0) return;
      setRunning(true);
      setBatchError(null);
      queue.forEach((i) => update(i.id, { status: "uploading", error: undefined }));

      const prepared = await prepareCvUploads({ jobId, files: queue.map((i) => ({ name: i.file.name, size: i.file.size })) });
      if (!prepared.ok) {
        setBatchError(prepared.error);
        queue.forEach((i) => update(i.id, { status: "queued" }));
        setRunning(false);
        return;
      }

      const work = queue.map((item, index) => async () => {
        const slot = prepared.data[index];
        if (!slot.ok) return update(item.id, { status: "error", error: slot.error });
        try {
          const put = await fetch(slot.signedUrl, { method: "PUT", headers: { "content-type": slot.contentType, "x-upsert": "false" }, body: item.file });
          if (!put.ok) throw new Error();
        } catch {
          return update(item.id, { status: "error", error: "The upload didn't finish. Check your connection and try again." });
        }
        update(item.id, { status: "reading" });
        const result = await addUploadedCv({ jobId, path: slot.path, fileName: item.file.name, consent }).catch(() => null);
        if (result?.ok) update(item.id, { status: "done", result: result.data });
        else update(item.id, { status: "error", error: result?.error ?? "The CV wasn't added. Try again." });
      });

      let next = 0;
      await Promise.all(
        Array.from({ length: Math.min(CONCURRENCY, work.length) }, async () => {
          while (next < work.length) await work[next++]();
        }),
      );
      setRunning(false);
    },
    [items, jobId],
  );

  return { items, running, batchError, add, remove, clear, start };
}
