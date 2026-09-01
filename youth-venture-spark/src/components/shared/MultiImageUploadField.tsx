// @ts-nocheck
import { useRef, useState } from "react";
import { AppImage } from "@/components/shared/AppImage";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useUpload, IMAGE_MIME_TYPES } from "@/hooks/useUpload";
import { Upload, X, Loader2, ImagePlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface MultiImageUploadFieldProps {
  label?: string;
  urls: string[];
  onChange: (urls: string[]) => void;
  scope?: "own" | "cms" | "marketplace";
  hint?: string;
  className?: string;
  maxImages?: number;
}

export function MultiImageUploadField({
  label = "Images",
  urls,
  onChange,
  scope = "own",
  hint,
  className,
  maxImages = 5,
}: MultiImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const { upload, uploading, error, clearError } = useUpload({
    bucket: "public-images",
  });

  const handleFile = async (file: File) => {
    if (urls.length >= maxImages) {
      toast.error(`You can only upload up to ${maxImages} images.`);
      return;
    }
    const url = await upload(file, { scope });
    if (url) {
      onChange([...urls, url]);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const removeImage = (index: number) => {
    const newUrls = [...urls];
    newUrls.splice(index, 1);
    onChange(newUrls);
  };

  return (
    <div className={cn("space-y-2", className)}>
      {label && <Label>{label}</Label>}
      {hint && <p className="text-[13px] text-muted-foreground">{hint}</p>}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {urls.map((url, idx) => (
          <div
            key={idx}
            className="relative aspect-square rounded-sm overflow-hidden border border-border group bg-muted"
          >
            <AppImage src={url} alt={`Upload ${idx + 1}`} className="w-full h-full object-cover" />
            <div className="absolute top-0 left-0 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded-br-sm">
              {idx === 0 ? "MAIN IMAGE" : `IMG ${idx + 1}`}
            </div>
            <button
              type="button"
              onClick={() => removeImage(idx)}
              className="absolute top-1 right-1 size-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ))}

        {urls.length < maxImages && (
          <div
            className={cn(
              "relative aspect-square rounded-sm border-2 border-dashed flex flex-col items-center justify-center text-muted-foreground hover:bg-muted/50 hover:text-navy hover:border-gold transition-colors cursor-pointer",
              dragging && "border-gold bg-gold/5 text-gold",
              uploading && "opacity-50 pointer-events-none",
            )}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file && IMAGE_MIME_TYPES.includes(file.type as any)) {
                handleFile(file);
              } else if (file) {
                toast.error("Please upload a valid image file.");
              }
            }}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? (
              <>
                <Loader2 className="size-6 animate-spin mb-2" />
                <span className="text-xs font-medium">Uploading...</span>
              </>
            ) : (
              <>
                <ImagePlus className="size-6 mb-2" />
                <span className="text-xs font-medium px-2 text-center">
                  {urls.length === 0 ? "Add Main Image" : "Add Another"}
                </span>
              </>
            )}
            <input
              ref={inputRef}
              type="file"
              accept="image/png, image/jpeg, image/webp"
              className="hidden"
              onChange={onFileChange}
            />
          </div>
        )}
      </div>
      {error && <p className="text-sm text-red-500 font-medium">{error.message}</p>}
    </div>
  );
}
