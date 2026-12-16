import { supabase } from "./supabase";
import { imageFileToBlob } from "../utils/image";

export type StorageBucket =
  | "avatars"
  | "project-images"
  | "achievement-proofs"
  | "experience-attachments";

const ALL_BUCKETS: StorageBucket[] = [
  "avatars",
  "project-images",
  "achievement-proofs",
  "experience-attachments",
];

const PUBLIC_BUCKETS: StorageBucket[] = ["avatars", "project-images"];

const MAX_BYTES: Record<StorageBucket, number> = {
  avatars: 2 * 1024 * 1024,
  "project-images": 5 * 1024 * 1024,
  "achievement-proofs": 5 * 1024 * 1024,
  "experience-attachments": 10 * 1024 * 1024,
};

function isBucket(value: string): value is StorageBucket {
  return (ALL_BUCKETS as string[]).includes(value);
}

export interface UploadResult {
  /** Path inside the bucket. */
  path: string;
  /** Public URL (public buckets) or temporary signed URL (private buckets). */
  url: string;
}

export async function uploadToStorage(
  bucket: StorageBucket,
  file: File,
  options: { maxSize?: number; quality?: number } = {},
): Promise<UploadResult> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in to upload files.");

  if (file.size > MAX_BYTES[bucket]) {
    throw new Error("That file is too large.");
  }

  let blob: Blob;
  let extension: string;

  if (file.type.startsWith("image/")) {
    blob = await imageFileToBlob(file, options);
    extension = blob.type === "image/jpeg" ? "jpg" : "webp";
  } else if (file.type === "application/pdf" && bucket === "experience-attachments") {
    blob = file;
    extension = "pdf";
  } else {
    throw new Error("Choose an image file or a PDF document.");
  }

  const path = `${user.id}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from(bucket).upload(path, blob, {
    contentType: blob.type || file.type,
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw new Error(error.message);

  if (PUBLIC_BUCKETS.includes(bucket)) {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return { path, url: data.publicUrl };
  }

  const { data, error: signError } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, 3600);
  if (signError || !data?.signedUrl) {
    throw new Error(signError?.message ?? "Could not prepare the uploaded file.");
  }
  return { path, url: data.signedUrl };
}

/**
 * Converts a stored value to something the UI can render.
 * Stored private files use "<bucket>/<path>"; public buckets become public URLs,
 * private buckets become short-lived signed URLs. Visitors get an empty string
 * for private files they cannot read.
 */
export async function resolveMediaValue(value?: string | null): Promise<string> {
  if (!value) return "";
  if (/^(https?:|data:|blob:)/i.test(value)) return value;

  const slash = value.indexOf("/");
  if (slash === -1) return value;
  const bucket = value.slice(0, slash);
  const path = value.slice(slash + 1);
  if (!isBucket(bucket)) return value;

  if (PUBLIC_BUCKETS.includes(bucket)) {
    return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
  }

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, 3600);
  return error ? "" : (data?.signedUrl ?? "");
}

/** Converts a Supabase Storage URL back into the stored "<bucket>/<path>" form. */
export function normalizeMediaValue(value?: string | null): string {
  if (!value) return "";
  const trimmed = value.trim();
  const marker = "/storage/v1/object/";
  if (!trimmed.includes(marker)) return trimmed;
  const rest = trimmed.split(marker)[1]?.split("?")[0] ?? "";
  return rest.replace(/^(public|sign|authenticated)\//, "");
}
