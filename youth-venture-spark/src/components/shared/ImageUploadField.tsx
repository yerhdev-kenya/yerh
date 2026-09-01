import { useRef, useState } from "react";
import { AppImage } from "@/components/shared/AppImage";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useUpload, IMAGE_MIME_TYPES } from "@/hooks/useUpload";
import { Upload, X, Loader2, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const VIDEO_EXTENSIONS = [".mp4", ".webm", ".ogg"];
const MAX_VIDEO_DURATION = 30; // seconds

function isVideoUrl(url: string): boolean {
  try {
    const pathname = new URL(url).pathname.toLowerCase();
    return VIDEO_EXTENSIONS.some((ext) => pathname.endsWith(ext));
  } catch {
    return VIDEO_EXTENSIONS.some((ext) => url.toLowerCase().includes(ext));
  }
}

function isVideoFile(file: File): boolean {
  return file.type.startsWith("video/");
}

/** Returns a promise that resolves with the video duration in seconds. */
function getVideoDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    const url = URL.createObjectURL(file);
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(video.duration);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read video metadata."));
    };
    video.src = url;
  });
}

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

    // Video duration validation
    if (isVideoFile(file)) {
      try {
        const duration = await getVideoDuration(file);
        if (duration > MAX_VIDEO_DURATION) {
          toast.error(
            `Video is ${Math.round(duration)}s long — maximum allowed is ${MAX_VIDEO_DURATION}s.`,
          );
          return;
        }
      } catch {
        toast.error("Could not read video duration. Please try a different file.");
        return;
      }
    }

    const url = await upload(file);
    if (url) onChange(url);
  };

  const hasVideo = value && isVideoUrl(value);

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
        {hasVideo ? (
          <video
            src={value}
            muted
            playsInline
            className="size-16 shrink-0 rounded-md object-cover"
            onMouseEnter={(e) => (e.currentTarget as HTMLVideoElement).play()}
            onMouseLeave={(e) => {
              const v = e.currentTarget as HTMLVideoElement;
              v.pause();
              v.currentTime = 0;
            }}
          />
        ) : (
          <AppImage src={value} alt="" className="size-16 shrink-0 rounded-md" />
        )}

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
              {uploading ? "Uploading…" : value ? "Replace" : "Upload image / video"}
            </Button>
            {value && !uploading && (
              <>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const a = document.createElement("a");
                    a.href = value;
                    a.download = value.split("/").pop() || "download";
                    a.target = "_blank";
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                  }}
                  title="Download / View"
                >
                  <Download className="size-3.5 mr-2" /> Download
                </Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => onChange(null)}>
                  <X className="size-3.5" /> Remove
                </Button>
              </>
            )}
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            {hint ??
              "Drag an image or video here. PNG, JPG, MP4 or WebP, up to 10 MB. Videos max 30 seconds."}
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
