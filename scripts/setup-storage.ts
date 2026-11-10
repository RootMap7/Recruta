// Creates the private storage buckets, or checks their settings if they exist. Safe to re-run.
// Run with: npm run storage:setup
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be in .env.local.");

const storage = createClient(url, key, { auth: { persistSession: false } }).storage;

const buckets = {
  cvs: {
    public: false,
    fileSizeLimit: 10 * 1024 * 1024,
    allowedMimeTypes: ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  },
  // The recruiter's profile photo, resized in the browser before upload.
  photos: {
    public: false,
    fileSizeLimit: 2 * 1024 * 1024,
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
  },
};

for (const [name, settings] of Object.entries(buckets)) {
  const { data: existing } = await storage.getBucket(name);
  const { error } = existing ? await storage.updateBucket(name, settings) : await storage.createBucket(name, settings);
  if (error) throw new Error(`Couldn't set up the ${name} bucket: ${error.message}`);
  const { data } = await storage.getBucket(name);
  console.log(`Bucket "${name}" ${existing ? "updated" : "created"}: public=${data?.public}, limit=${data?.file_size_limit} bytes, types=${data?.allowed_mime_types?.join(", ")}`);
}
