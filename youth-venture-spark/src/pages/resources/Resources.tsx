import { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, EmptyHint } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useResources, useSuccessStories } from "@/hooks/useResources";
import { resolveDocumentUrl } from "@/hooks/useUpload";
import { formatBytes } from "@/lib/resource-taxonomy";
import type { Resource } from "@/lib/rows";
import { Search, Download, FileText, Sparkles, Loader2, ExternalLink } from "lucide-react";
import { toast } from "sonner";

export default function Resources() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("All");
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const { data: resources = [], isLoading } = useResources();
  const { data: stories = [] } = useSuccessStories();

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(resources.map((r) => r.category)))],
    [resources],
  );

  const filtered = resources.filter(
    (r) =>
      (category === "All" || r.category === category) &&
      (r.title.toLowerCase().includes(q.toLowerCase()) ||
        (r.description && r.description.toLowerCase().includes(q.toLowerCase())) ||
        (r.sdg_tags && r.sdg_tags.some((tag) => tag.toLowerCase().includes(q.toLowerCase())))),
  );

  const handleDownload = async (resource: Resource) => {
    if (!resource.file_url) {
      toast.error("No file available for this resource.");
      return;
    }

    setDownloadingId(resource.id);
    try {
      let targetUrl = resource.file_url;
      if (!/^https?:\/\//i.test(targetUrl)) {
        const resolved = await resolveDocumentUrl(targetUrl);
        if (!resolved || (resolved === targetUrl && !resolved.startsWith("http"))) {
          toast.error(
            "Could not generate a download link. The file may have been moved or removed.",
          );
          return;
        }
        targetUrl = resolved;
      }

      // Open the document/link in a new tab or trigger file download
      const link = document.createElement("a");
      link.href = targetUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      const filename = resource.file_url.split("/").pop() || `${resource.title}`;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      toast.error("Could not open file", {
        description: (err as Error).message || "Please try again later.",
      });
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <AppShell title="Resource Library" subtitle="Templates, guides, toolkits and success stories.">
      <div className="card-soft mb-6 grid gap-3 p-3 md:grid-cols-[1fr_auto]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search templates, toolkits, guides…"
            className="pl-9"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm font-medium"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {isLoading && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-44 rounded-xl" />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <EmptyHint>No resources match your search yet.</EmptyHint>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((r) => {
          const isDownloading = downloadingId === r.id;
          const isExternal = /^https?:\/\//i.test(r.file_url);
          const fileSizeFormatted = formatBytes(r.file_size_bytes);

          return (
            <div
              key={r.id}
              role="button"
              tabIndex={0}
              onClick={() => handleDownload(r)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleDownload(r);
                }
              }}
              className="card-soft flex flex-col justify-between p-5 transition-all duration-200 hover:shadow-lg hover:border-gold/60 cursor-pointer group hover:-translate-y-0.5 select-none"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-navy group-hover:bg-gold group-hover:text-navy transition-colors">
                    <FileText className="size-5" />
                  </div>
                  <Pill tone="gold">{r.category}</Pill>
                </div>

                <h3 className="mt-3 font-display text-lg font-semibold text-navy leading-snug group-hover:text-gold transition-colors">
                  {r.title}
                </h3>

                {r.description && (
                  <p className="mt-2 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                    {r.description}
                  </p>
                )}

                {(r.sdg_tags && r.sdg_tags.length > 0) ||
                (r.sector_tags && r.sector_tags.length > 0) ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {r.sdg_tags?.slice(0, 2).map((tag) => (
                      <Pill key={tag} tone="navy">
                        {tag}
                      </Pill>
                    ))}
                    {r.sector_tags?.slice(0, 1).map((sector) => (
                      <Pill key={sector} tone="default">
                        {sector}
                      </Pill>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-border/50 pt-3 text-xs text-muted-foreground">
                <span className="truncate">
                  {r.file_type
                    ? r.file_type.toUpperCase()
                    : isExternal
                      ? "External link"
                      : "Document"}
                  {fileSizeFormatted ? ` • ${fileSizeFormatted}` : ""}
                </span>

                <Button
                  size="sm"
                  variant="outline"
                  disabled={isDownloading}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDownload(r);
                  }}
                  className="font-medium hover:bg-gold/10 hover:text-navy hover:border-gold/50 group-hover:border-gold/60"
                >
                  {isDownloading ? (
                    <>
                      <Loader2 className="mr-1.5 size-3.5 animate-spin" /> Fetching…
                    </>
                  ) : isExternal ? (
                    <>
                      <ExternalLink className="mr-1.5 size-3.5" /> Open
                    </>
                  ) : (
                    <>
                      <Download className="mr-1.5 size-3.5" /> Download
                    </>
                  )}
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {stories.length > 0 && (
        <section className="mt-12">
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-navy">
            <Sparkles className="size-4 text-gold" /> Success stories
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {stories.map((s) => (
              <div key={s.id} className="card-soft p-5">
                <h3 className="font-display text-base font-semibold text-navy">{s.title}</h3>
                <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </AppShell>
  );
}
