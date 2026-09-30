import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useUpload } from "@/hooks/useUpload";
import { Upload, X, Loader2, Video, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface VideoUploadFieldProps {
  label?: string;
  value: string | null | undefined;
  onChange: (url: string | null) => void;
  scope?: "own" | "cms";
  hint?: string;
  className?: string;
}

function displayName(value: string) {
  const last = value.split("/").pop() ?? value;
  return last.length > 50 ? `${last.slice(0, 47)}…` : last;
}

export function VideoUploadField({
  label = "Lecture Video",
  value,
  onChange,
  scope = "cms",
  hint = "Upload a video file (MP4, WebM, MOV) or enter a video embed URL below.",
  className,
}: VideoUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const { upload, uploading, error, clearError } = useUpload({
    bucket: "public-images",
    scope,
    accept: ["video/mp4", "video/webm", "video/ogg", "video/quicktime"],
  });

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    clearError();
    const url = await upload(file);
    if (url) onChange(url);
  };

  return (
    <div className={className}>
      {label && <Label className="mb-1.5 block text-xs font-semibold text-navy">{label}</Label>}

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
          "rounded-lg border border-dashed p-3.5 transition",
          dragging ? "border-gold bg-gold/5" : "border-border bg-muted/20",
        )}
      >
        {value && (
          <div className="mb-2 flex items-center justify-between gap-2 rounded-md bg-background px-3 py-2 border border-border/70">
            <div className="flex items-center gap-2 min-w-0">
              <Video className="size-4 shrink-0 text-gold" />
              <span className="min-w-0 flex-1 truncate text-xs font-medium text-navy">
                {displayName(value)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onChange(null)}
              className="text-muted-foreground hover:text-rose-600 transition-colors p-1"
              title="Remove video file"
            >
              <X className="size-3.5" />
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="border-navy/30 text-navy hover:bg-gold/10 text-xs h-8"
          >
            {uploading ? (
              <>
                <Loader2 className="mr-1.5 size-3.5 animate-spin text-gold" /> Uploading Video…
              </>
            ) : (
              <>
                <Upload className="mr-1.5 size-3.5 text-gold" /> Choose Video File
              </>
            )}
          </Button>

          <span className="text-[11px] text-muted-foreground">
            {value
              ? "Video attached. Choose another to replace."
              : "MP4, WebM, MOV files supported"}
          </span>

          <input
            ref={inputRef}
            type="file"
            accept="video/mp4,video/webm,video/ogg,video/quicktime"
            className="hidden"
            onChange={(e) => {
              handleFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </div>

        {error && <p className="mt-1.5 text-xs text-rose-600">{error}</p>}
        {hint && <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>}
      </div>
    </div>
  );
}
