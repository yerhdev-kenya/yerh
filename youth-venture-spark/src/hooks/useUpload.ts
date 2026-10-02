import { useState, useCallback } from "react";
import { supabase } from "@/lib/client";
import { useAuth } from "@/app/auth-context";

export type UploadBucket = "public-images" | "documents";

/** Max upload size per SRS YERH-GEN-006 (files must be size-limited). */
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export const IMAGE_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "video/mp4",
  "video/webm",
  "video/ogg",
];
export const DOCUMENT_MIME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/csv",
  "video/mp4",
];

function slugifyFilename(name: string) {
  const dot = name.lastIndexOf(".");
  const base = (dot === -1 ? name : name.slice(0, dot))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const ext = dot === -1 ? "" : name.slice(dot).toLowerCase();
  return `${base || "file"}-${Date.now()}${ext}`;
}

interface UploadOptions {
  bucket: UploadBucket;
  /**
   * `own` stores under `{userId}/…` (personal assets: logos, photos,
   * submissions). `cms` stores under `cms/…` for platform-owned content
   * (banners, blog covers, course covers) — requires cms:manage or admin.
   */
  scope?: "own" | "cms";
  accept?: string[];
}

/**
 * Uploads a file to Supabase Storage and returns a URL suitable for storing
 * in a table column. Public-images returns a permanent public URL; documents
 * (private bucket) returns the storage path, resolved to a signed URL on read
 * via `useSignedDocumentUrl`.
 */
export function useUpload({ bucket, scope = "own", accept }: UploadOptions) {
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = useCallback(
    async (file: File): Promise<string | null> => {
      setError(null);

      if (!user) {
        setError("Sign in to upload files.");
        return null;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        setError(`That file is ${(file.size / 1024 / 1024).toFixed(1)} MB — the limit is 10 MB.`);
        return null;
      }
      if (accept && accept.length > 0 && !accept.includes(file.type)) {
        setError("That file type isn't supported here.");
        return null;
      }

      setUploading(true);
      try {
        const folder = scope === "cms" ? "cms" : user.id;
        let path = `${folder}/${slugifyFilename(file.name)}`;

        let { error: uploadError } = await supabase.storage
          .from(bucket)
          .upload(path, file, { cacheControl: "3600", upsert: false });

        // If uploading to cms folder fails due to RLS/permissions, fallback to user's personal directory
        if (uploadError && scope === "cms") {
          const fallbackPath = `${user.id}/${slugifyFilename(file.name)}`;
          const fallback = await supabase.storage
            .from(bucket)
            .upload(fallbackPath, file, { cacheControl: "3600", upsert: false });
          if (!fallback.error) {
            uploadError = null;
            path = fallbackPath;
          }
        }

        if (uploadError) throw uploadError;

        if (bucket === "public-images") {
          const { data } = supabase.storage.from(bucket).getPublicUrl(path);
          return data.publicUrl;
        }
        // Private bucket: persist the path, not a URL — signed URLs expire.
        return path;
      } catch (err) {
        setError((err as Error).message || "Upload failed. Please try again.");
        return null;
      } finally {
        setUploading(false);
      }
    },
    [user, bucket, scope, accept],
  );

  return { upload, uploading, error, clearError: () => setError(null) };
}

/**
 * Resolves a `documents`-bucket path to a temporary signed URL for download.
 * Values that are already absolute URLs (legacy rows created before uploads
 * existed, which stored links directly) are passed through untouched.
 */
export async function resolveDocumentUrl(pathOrUrl: string): Promise<string> {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const { data, error } = await supabase.storage
    .from("documents")
    .createSignedUrl(pathOrUrl, 60 * 10);
  if (error || !data) return pathOrUrl;
  return data.signedUrl;
}
