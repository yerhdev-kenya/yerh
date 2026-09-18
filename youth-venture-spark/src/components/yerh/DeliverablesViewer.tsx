import { useState } from "react";
import {
  FileText,
  Film,
  FolderArchive,
  Presentation,
  ExternalLink,
  Download,
  Play,
  File,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface DeliverableFile {
  name: string;
  url: string;
  size?: number;
  type?: string;
}

export interface ParsedDeliverables {
  files: DeliverableFile[];
  links: string[];
  notes?: string;
}

export function parseDeliverable(raw: string | null | undefined): ParsedDeliverables {
  if (!raw || !raw.trim()) {
    return { files: [], links: [] };
  }

  const trimmed = raw.trim();

  // Check if JSON
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return {
          files: parsed.map((item, idx) =>
            typeof item === "string"
              ? { name: `Deliverable ${idx + 1}`, url: item }
              : item,
          ),
          links: [],
        };
      }
      return {
        files: Array.isArray(parsed.files) ? parsed.files : [],
        links: Array.isArray(parsed.links) ? parsed.links : [],
        notes: typeof parsed.notes === "string" ? parsed.notes : undefined,
      };
    } catch {
      // Fallback to plain string handling
    }
  }

  // Plain URL / string handling
  const isLinkOnly =
    /^https?:\/\//i.test(trimmed) &&
    !/\.(pdf|zip|ppt|pptx|mp4|mov|webm|avi|mkv)$/i.test(trimmed);

  if (isLinkOnly) {
    return { files: [], links: [trimmed] };
  }

  // Otherwise assume single file URL or document path
  const filename = trimmed.split("/").pop() || "Deliverable Document";
  return {
    files: [{ name: decodeURIComponent(filename), url: trimmed }],
    links: [],
  };
}

function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return "";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function getFileCategory(name: string, type?: string): "pdf" | "video" | "zip" | "ppt" | "generic" {
  const lowerName = name.toLowerCase();
  const lowerType = (type || "").toLowerCase();

  if (lowerName.endsWith(".pdf") || lowerType.includes("pdf")) return "pdf";
  if (
    lowerName.endsWith(".mp4") ||
    lowerName.endsWith(".mov") ||
    lowerName.endsWith(".webm") ||
    lowerName.endsWith(".avi") ||
    lowerName.endsWith(".mkv") ||
    lowerType.startsWith("video/")
  )
    return "video";
  if (
    lowerName.endsWith(".zip") ||
    lowerName.endsWith(".rar") ||
    lowerName.endsWith(".tar.gz") ||
    lowerType.includes("zip")
  )
    return "zip";
  if (
    lowerName.endsWith(".ppt") ||
    lowerName.endsWith(".pptx") ||
    lowerType.includes("presentation") ||
    lowerType.includes("powerpoint")
  )
    return "ppt";

  return "generic";
}

export function DeliverablesViewer({
  deliverable,
  className = "",
}: {
  deliverable: string | null | undefined;
  className?: string;
}) {
  const parsed = parseDeliverable(deliverable);
  const [videoModalUrl, setVideoModalUrl] = useState<string | null>(null);

  if (parsed.files.length === 0 && parsed.links.length === 0 && !parsed.notes) {
    return null;
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Uploaded Files and Videos */}
      {parsed.files.length > 0 && (
        <div className="space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
            <span>Submitted Deliverables ({parsed.files.length})</span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {parsed.files.map((file, idx) => {
              const category = getFileCategory(file.name, file.type);
              const isVideo = category === "video";

              return (
                <div
                  key={idx}
                  className="rounded-lg border border-border bg-white p-2.5 shadow-2xs flex items-center justify-between gap-3 hover:border-navy/40 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`grid size-9 shrink-0 place-items-center rounded-md ${
                        category === "pdf"
                          ? "bg-rose-50 text-rose-600 border border-rose-100"
                          : category === "video"
                            ? "bg-sky-50 text-sky-600 border border-sky-100"
                            : category === "zip"
                              ? "bg-amber-50 text-amber-600 border border-amber-100"
                              : category === "ppt"
                                ? "bg-orange-50 text-orange-600 border border-orange-100"
                                : "bg-muted/50 text-navy border border-border"
                      }`}
                    >
                      {category === "pdf" && <FileText className="size-4.5" />}
                      {category === "video" && <Film className="size-4.5" />}
                      {category === "zip" && <FolderArchive className="size-4.5" />}
                      {category === "ppt" && <Presentation className="size-4.5" />}
                      {category === "generic" && <File className="size-4.5" />}
                    </div>

                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-navy truncate" title={file.name}>
                        {file.name}
                      </div>
                      <div className="text-[10px] text-muted-foreground flex items-center gap-1.5 mt-0.5">
                        <span className="uppercase font-medium">{category}</span>
                        {file.size ? (
                          <>
                            <span>&bull;</span>
                            <span>{formatBytes(file.size)}</span>
                          </>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {isVideo && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="size-7 p-0 text-sky-600 hover:text-sky-700 hover:bg-sky-50"
                        title="Play Video"
                        onClick={() => setVideoModalUrl(file.url)}
                      >
                        <Play className="size-3.5 fill-current" />
                      </Button>
                    )}
                    <a
                      href={file.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex size-7 items-center justify-center rounded-md border border-border text-navy hover:border-navy hover:bg-navy/5 transition-colors"
                      title="Open / Download"
                    >
                      <Download className="size-3.5" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* External Links */}
      {parsed.links.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Reference Links ({parsed.links.length})
          </div>
          <div className="flex flex-wrap gap-2">
            {parsed.links.map((link, idx) => (
              <a
                key={idx}
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-white px-2.5 py-1 text-xs font-medium text-navy hover:border-navy hover:bg-navy/5 transition-colors shadow-2xs"
              >
                <ExternalLink className="size-3 text-gold shrink-0" />
                <span className="max-w-[240px] truncate">{link.replace(/^https?:\/\/(www\.)?/, "")}</span>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Founder Notes */}
      {parsed.notes && (
        <div className="rounded-md bg-muted/20 border border-border/70 p-2.5 text-xs text-navy">
          <span className="font-semibold text-navy">Founder Note: </span>
          <span className="text-muted-foreground whitespace-pre-wrap">{parsed.notes}</span>
        </div>
      )}

      {/* Video Lightbox Player Modal */}
      {videoModalUrl && (
        <Dialog open={!!videoModalUrl} onOpenChange={() => setVideoModalUrl(null)}>
          <DialogContent className="max-w-3xl p-0 overflow-hidden bg-black text-white border-0">
            <DialogHeader className="p-4 bg-navy/90">
              <DialogTitle className="text-white text-sm">Video Deliverable Preview</DialogTitle>
            </DialogHeader>
            <div className="p-4 flex items-center justify-center bg-black">
              <video
                src={videoModalUrl}
                controls
                autoPlay
                className="max-h-[70vh] w-full rounded-md"
              />
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
