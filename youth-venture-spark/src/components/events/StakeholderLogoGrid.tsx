import { useEventStakeholders, type EventStakeholder } from "@/hooks/useEventStakeholders";
import { Pill } from "@/components/shared";
import { ExternalLink, Building2 } from "lucide-react";

export function StakeholderLogoGrid({ eventId }: { eventId: string }) {
  const { data: stakeholders = [], isLoading } = useEventStakeholders(eventId);

  if (isLoading || stakeholders.length === 0) return null;

  return (
    <div className="mt-8 border-t border-border/40 pt-6">
      <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">
        Partners & Stakeholders
      </h4>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {stakeholders.map((s) => {
          const content = (
            <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white border border-border/60 hover:border-navy/30 hover:shadow-sm transition-all text-center h-28 group relative">
              {s.logo_url ? (
                <img
                  src={s.logo_url}
                  alt={s.name}
                  className="max-h-12 max-w-[80%] object-contain mb-2 group-hover:scale-105 transition-transform"
                />
              ) : (
                <div className="flex items-center justify-center size-10 rounded-full bg-navy/5 text-navy mb-2">
                  <Building2 className="size-5" />
                </div>
              )}
              <span className="text-xs font-bold text-navy truncate w-full px-1">{s.name}</span>
              <span className="text-[10px] text-muted-foreground capitalize mt-0.5">
                {s.type}
              </span>
              {s.website_url && (
                <ExternalLink className="size-3 text-muted-foreground absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity" />
              )}
            </div>
          );

          return s.website_url ? (
            <a
              key={s.id}
              href={s.website_url}
              target="_blank"
              rel="noreferrer"
              className="block"
              title={`Visit ${s.name}`}
            >
              {content}
            </a>
          ) : (
            <div key={s.id}>{content}</div>
          );
        })}
      </div>
    </div>
  );
}
