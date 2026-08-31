import { useEffect, useRef, useState, type ReactNode } from "react";
import { Monitor, Smartphone } from "lucide-react";

const DEVICES = {
  desktop: { label: "Desktop", width: 1280, Icon: Monitor },
  mobile: { label: "Mobile", width: 390, Icon: Smartphone },
} as const;

type DeviceKey = keyof typeof DEVICES;

/**
 * A framed, to-scale preview of what an edit will look like on the public site.
 *
 * The children are the *real* public components wherever possible, rendered at
 * a true device width and then scaled down to fit the admin panel — so the
 * preview cannot drift from what visitors get. Scaling (rather than just
 * shrinking the container) matters because most of this markup is responsive:
 * a 1280px layout squeezed into a 600px box would render its tablet breakpoint
 * and quietly lie about the result.
 */
export function LivePreview({
  children,
  description,
  devices = ["desktop", "mobile"],
  /** Approximate height of the previewed content at full width, in px. */
  contentHeight = 420,
  /**
   * Scrolls the region marked `data-preview-anchor="<value>"` into view
   * whenever this changes — so focusing a field in the editor brings the part
   * of the page it controls into the frame.
   */
  activeAnchor,
  /** Extra controls rendered beside the device toggle. */
  toolbar,
}: {
  children: ReactNode;
  description?: string;
  devices?: DeviceKey[];
  contentHeight?: number;
  activeAnchor?: string | null;
  toolbar?: ReactNode;
}) {
  const [device, setDevice] = useState<DeviceKey>(devices[0]);
  const frameRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [frameWidth, setFrameWidth] = useState(0);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setFrameWidth(entry.contentRect.width));
    observer.observe(el);
    setFrameWidth(el.getBoundingClientRect().width);
    return () => observer.disconnect();
  }, []);

  // The scroll container lives *inside* the transform, so offsetTop and
  // scrollTop share one unscaled coordinate space and this math stays honest
  // whatever the scale factor is. Scrolling the container directly (rather
  // than scrollIntoView) also keeps the surrounding dialog from jumping.
  useEffect(() => {
    const container = scrollRef.current;
    if (!container || !activeAnchor) return;
    const target = container.querySelector<HTMLElement>(`[data-preview-anchor="${activeAnchor}"]`);
    if (!target) return;
    const next = target.offsetTop - container.clientHeight / 2 + target.offsetHeight / 2;
    container.scrollTo({ top: Math.max(0, next), behavior: "smooth" });
  }, [activeAnchor, device]);

  const deviceWidth = DEVICES[device].width;
  // Never scale up — a mobile preview at 390px looks right at 1:1.
  const scale = frameWidth > 0 ? Math.min(1, frameWidth / deviceWidth) : 1;

  return (
    <div className="rounded-xl border border-border bg-muted/30">
      <div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center justify-between gap-2 border-b border-border px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-navy">Live preview</span>
          {description && (
            <span className="hidden text-xs text-muted-foreground sm:inline">— {description}</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {toolbar}
          {devices.length > 1 && (
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-background p-0.5 ring-1 ring-border">
              {devices.map((key) => {
                const { label, Icon } = DEVICES[key];
                const active = device === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setDevice(key)}
                    aria-pressed={active}
                    className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-navy text-white"
                        : "text-muted-foreground hover:bg-muted hover:text-navy"
                    }`}
                  >
                    <Icon className="size-3.5" />
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* The frame clips the scaled content and owns the visible height. */}
      <div ref={frameRef} className="overflow-hidden p-4">
        <div
          className="mx-auto overflow-hidden rounded-lg bg-background shadow-sm ring-1 ring-border"
          style={{ width: deviceWidth * scale, height: contentHeight * scale }}
        >
          <div
            ref={scrollRef}
            className="overflow-y-auto"
            style={{
              width: deviceWidth,
              height: contentHeight,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
