import { useRef, useState } from "react";
import { AppImage } from "@/components/shared/AppImage";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useUpload, IMAGE_MIME_TYPES } from "@/hooks/useUpload";
import { Upload, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageUploadFieldProps {
  label?: string;
  value: string | null | undefined;
  onChange: (url: string | null) => void;
  /** "cms" for platform-owned images (banners, blog/course covers). */
  scope?: "own" | "cms";
  hint?: string;
  className?: string;
}

export function ImageUploadField({
  label = "Image",
  value,
  onChange,
  scope = "own",
  hint,
  className,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const { upload, uploading, error, clearError } = useUpload({
    bucket: "public-images",
    scope,
    accept: IMAGE_MIME_TYPES,
  });

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    clearError();
    const url = await upload(file);
    if (url) onChange(url);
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
          "flex items-center gap-4 rounded-lg border border-dashed p-3 transition",
          dragging ? "border-gold bg-gold/5" : "border-border bg-muted/20",
        )}
      >
        <AppImage src={value} alt="" className="size-16 shrink-0 rounded-md" />

        <div className="min-w-0 flex-1">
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
              {uploading ? "Uploading…" : value ? "Replace" : "Upload image"}
            </Button>
            {value && !uploading && (
              <Button type="button" size="sm" variant="ghost" onClick={() => onChange(null)}>
                <X className="size-3.5" /> Remove
              </Button>
            )}
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            {hint ?? "Drag an image here or browse. PNG, JPG, WebP or SVG, up to 10 MB."}
          </p>
          {error && <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_MIME_TYPES.join(",")}
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}
