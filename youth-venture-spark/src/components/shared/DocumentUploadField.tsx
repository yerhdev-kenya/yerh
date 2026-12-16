import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useUpload, DOCUMENT_MIME_TYPES, IMAGE_MIME_TYPES, UploadBucket } from "@/hooks/useUpload";
import { Upload, X, Loader2, FileText, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface DocumentUploadFieldProps {
  label?: string;
  /** Stored value: a `documents` bucket path, or a legacy absolute URL. */
  value: string | null | undefined;
  onChange: (path: string | null) => void;
  scope?: "own" | "cms";
  hint?: string;
  className?: string;
  acceptType?: "document" | "image";
}

function displayName(value: string) {
  const last = value.split("/").pop() ?? value;
  return last.length > 44 ? `${last.slice(0, 41)}...` : last;
}

export function DocumentUploadField({
  label = "Document",
  value,
  onChange,
  scope = "own",
  hint,
  className,
  acceptType = "document",
}: DocumentUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const bucket: UploadBucket = acceptType === "image" ? "public-images" : "documents";
  const acceptTypes = acceptType === "image" ? IMAGE_MIME_TYPES : DOCUMENT_MIME_TYPES;

  const { upload, uploading, error, clearError } = useUpload({
    bucket,
    scope,
    accept: acceptTypes,
  });

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    clearError();
    const path = await upload(file);
    if (path) onChange(path);
  };

  return (
    <div className={className}>
      {label && <Label className="mb-1.5 block">{label}</Label>}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          "rounded-lg border border-dashed p-3 transition",
          dragging ? "border-gold bg-gold/5" : "border-border bg-muted/20",
        )}
      >
        {value && (
          <div className="mb-2 flex items-center gap-2 rounded-md bg-background px-2.5 py-1.5">
            {acceptType === "image" ? (
              <ImageIcon className="size-4 shrink-0 text-gold" />
            ) : (
              <FileText className="size-4 shrink-0 text-gold" />
            )}
            <span className="min-w-0 flex-1 truncate text-sm text-navy">{displayName(value)}</span>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Upload className="size-3.5" />
            )}
            {uploading ? "Uploading..." : value ? "Replace file" : "Upload file"}
          </Button>
          {value && !uploading && (
            <Button type="button" size="sm" variant="ghost" onClick={() => onChange(null)}>
              <X className="size-3.5" /> Remove
            </Button>
          )}
        </div>

        <p className="mt-1.5 text-xs text-muted-foreground">
          {hint ??
            "Drag a file here or browse. PDF, Word, PowerPoint, Excel, CSV or MP4, up to 10 MB."}
        </p>
        {error && <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={acceptTypes.join(",")}
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}
