import { createContext, useContext, useEffect, useState, ReactNode } from "react";

type AccessibilityState = {
  highContrast: boolean;
  highlightLinks: boolean;
  biggerText: boolean;
  textSpacing: boolean;
  pauseAnimations: boolean;
  hideImages: boolean;
  dyslexiaFriendly: boolean;
  cursor: boolean;
  tooltips: boolean;
  lineHeight: boolean;
  textAlign: boolean;
  saturation: boolean;
};

const initialState: AccessibilityState = {
  highContrast: false,
  highlightLinks: false,
  biggerText: false,
  textSpacing: false,
  pauseAnimations: false,
  hideImages: false,
  dyslexiaFriendly: false,
  cursor: false,
  tooltips: false,
  lineHeight: false,
  textAlign: false,
  saturation: false,
};

type AccessibilityContextType = {
  state: AccessibilityState;
  toggleFeature: (feature: keyof AccessibilityState) => void;
  resetAll: () => void;
};

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AccessibilityState>(initialState);

  const toggleFeature = (feature: keyof AccessibilityState) => {
    setState((prev) => ({ ...prev, [feature]: !prev[feature] }));
  };

  const resetAll = () => setState(initialState);

  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;

    // Apply classes to body based on state
    if (state.highContrast) body.classList.add("a11y-high-contrast");
    else body.classList.remove("a11y-high-contrast");

    if (state.highlightLinks) body.classList.add("a11y-highlight-links");
    else body.classList.remove("a11y-highlight-links");

    if (state.biggerText) root.style.fontSize = "120%";
    else root.style.fontSize = "100%";

    if (state.textSpacing) body.classList.add("a11y-text-spacing");
    else body.classList.remove("a11y-text-spacing");

    if (state.pauseAnimations) body.classList.add("a11y-pause-animations");
    else body.classList.remove("a11y-pause-animations");

    if (state.hideImages) body.classList.add("a11y-hide-images");
    else body.classList.remove("a11y-hide-images");

    if (state.dyslexiaFriendly) body.classList.add("a11y-dyslexia");
    else body.classList.remove("a11y-dyslexia");

    if (state.cursor) body.classList.add("a11y-cursor");
    else body.classList.remove("a11y-cursor");

    if (state.lineHeight) body.classList.add("a11y-line-height");
    else body.classList.remove("a11y-line-height");

    if (state.textAlign) body.classList.add("a11y-text-align");
    else body.classList.remove("a11y-text-align");

    if (state.saturation) body.classList.add("a11y-saturation");
    else body.classList.remove("a11y-saturation");
  }, [state]);

  return (
    <AccessibilityContext.Provider value={{ state, toggleFeature, resetAll }}>
      {children}
    </AccessibilityContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components -- standard co-located context-hook pattern
export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (context === undefined) {
    throw new Error("useAccessibility must be used within an AccessibilityProvider");
  }
  return context;
}
