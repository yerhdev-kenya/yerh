import { useState } from "react";
import { PackageCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export function ProductGallery({ images, title }: { images?: string[] | null; title: string }) {
  const [activeIdx, setActiveIdx] = useState(0);

  if (!images || images.length === 0) {
    return (
      <div className="bg-muted overflow-hidden aspect-video border border-border flex items-center justify-center rounded-sm">
        <div className="text-muted-foreground flex flex-col items-center gap-2">
          <PackageCheck className="size-12 opacity-20" />
          <span>No image available</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-muted overflow-hidden aspect-video border border-border rounded-sm relative">
        <img
          src={images[activeIdx]}
          alt={`${title} - view ${activeIdx + 1}`}
          className="w-full h-full object-cover transition-opacity duration-300"
        />
      </div>

      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setActiveIdx(idx)}
              className={cn(
                "relative shrink-0 w-24 h-24 rounded-sm border-2 overflow-hidden transition-all",
                activeIdx === idx
                  ? "border-gold scale-[1.02]"
                  : "border-transparent hover:border-gold/50 opacity-70 hover:opacity-100",
              )}
            >
              <img
                src={img}
                alt={`${title} thumbnail ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
