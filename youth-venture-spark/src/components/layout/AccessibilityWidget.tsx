import { useState, useEffect, useRef } from "react";
import {
  Settings,
  X,
  Sun,
  Link,
  Type,
  MoveHorizontal,
  PauseCircle,
  Image,
  MessageSquare,
  MousePointer,
  AlignLeft,
  Droplet,
  ArrowDownUp,
} from "lucide-react";
import { useAccessibility } from "@/app/AccessibilityContext";

export function AccessibilityWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isAutoHidden, setIsAutoHidden] = useState(false);
  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { state, toggleFeature, resetAll } = useAccessibility();

  const resetHideTimer = () => {
    setIsAutoHidden(false);
    if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    hideTimeoutRef.current = setTimeout(() => {
      if (!isOpen) setIsAutoHidden(true);
    }, 4000);
  };

  useEffect(() => {
    resetHideTimer();
    return () => {
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    };
  }, [isOpen]);

  const features = [
    { id: "highContrast", label: "Contrast +", icon: Sun },
    { id: "highlightLinks", label: "Highlight Links", icon: Link },
    { id: "biggerText", label: "Bigger Text", icon: Type },
    { id: "textSpacing", label: "Text Spacing", icon: MoveHorizontal },
    { id: "pauseAnimations", label: "Pause Animations", icon: PauseCircle },
    { id: "hideImages", label: "Hide Images", icon: Image },
    { id: "dyslexiaFriendly", label: "Dyslexia Friendly", icon: Type },
    { id: "cursor", label: "Cursor", icon: MousePointer },
    { id: "tooltips", label: "Tooltips", icon: MessageSquare },
    { id: "lineHeight", label: "Line Height", icon: ArrowDownUp },
    { id: "textAlign", label: "Text Align", icon: AlignLeft },
    { id: "saturation", label: "Saturation", icon: Droplet },
  ] as const;

  return (
    <>
      {/* Floating Action Button */}
      <button
        onClick={() => {
          setIsOpen(true);
          resetHideTimer();
        }}
        onMouseEnter={resetHideTimer}
        onFocus={resetHideTimer}
        className={`fixed bottom-24 z-[9999] size-14 bg-navy text-white rounded-r-full lg:rounded-full flex items-center justify-center shadow-xl border-2 border-white/20 transition-all duration-500 ease-in-out ${
          isAutoHidden
            ? "left-0 -translate-x-[60%] opacity-60 hover:opacity-100 hover:translate-x-0"
            : "left-6 lg:left-6 hover:scale-110 opacity-100"
        }`}
        aria-label="Open accessibility menu"
      >
        <Settings size={28} className={isAutoHidden ? "ml-4 lg:ml-0" : ""} />
      </button>

      {/* Widget Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-start p-4 sm:p-6 bg-black/20 backdrop-blur-sm">
          <div className="bg-[#f0f2f5] w-full max-w-[380px] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="bg-[#d2a326] p-4 flex items-center justify-between text-navy">
              <h2 className="font-bold text-sm tracking-wide">Accessibility Menu (CTRL+U)</h2>
              <button
                onClick={() => setIsOpen(false)}
                className="bg-navy/10 hover:bg-navy/20 p-1.5 rounded-full transition-colors"
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="p-4 overflow-y-auto">
              <div className="grid grid-cols-2 gap-3 mb-6">
                {features.map((feature) => {
                  const Icon = feature.icon;
                  const isActive = state[feature.id as keyof typeof state];
                  return (
                    <button
                      key={feature.id}
                      onClick={() => toggleFeature(feature.id as keyof typeof state)}
                      className={`flex flex-col items-center justify-center p-4 rounded-xl border bg-white transition-all ${
                        isActive
                          ? "border-navy shadow-inner ring-1 ring-navy"
                          : "border-border/50 hover:border-navy/30 hover:shadow-sm"
                      }`}
                    >
                      <Icon size={28} strokeWidth={1.5} className="mb-3 text-navy" />
                      <span className="text-xs font-bold text-navy text-center leading-tight">
                        {feature.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                onClick={resetAll}
                className="w-full py-4 bg-[#d2a326] hover:bg-[#b88f21] text-navy font-bold rounded-xl transition-colors shadow-sm flex items-center justify-center gap-2"
              >
                Reset All Accessibility Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
