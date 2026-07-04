import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type CustomSection = {
  id: string;
  targetPage: "landing" | "about";
  title: string;
  content: string;
  theme: "light" | "dark" | "navy";
};

export type CmsData = {
  landing: {
    heroTitle: string;
    heroSubtitle: string;
    aboutHeading: string;
    aboutBody: string;
    marketplaceHeading: string;
  };
  about: {
    heroTitle: string;
    heroSubtitle: string;
    missionHeading: string;
    missionBody: string;
  };
  customSections: CustomSection[];
};

const defaultCmsData: CmsData = {
  landing: {
    heroTitle: "Empowering Youth. Building Enterprises. Creating the Future.",
    heroSubtitle: "A digital hub connecting young innovators with critical resources, mentorship, and opportunities to scale in Africa's rapidly growing markets.",
    aboutHeading: "What is YERH?",
    aboutBody: "We empower young African entrepreneurs with world-class education, dedicated mentorship, and real investment opportunities. We don't just teach entrepreneurship; we help build it in the real world.",
    marketplaceHeading: "Our Marketplace",
  },
  about: {
    heroTitle: "Building the future of African entrepreneurship.",
    heroSubtitle: "We are an ambitious coalition of leaders, investors, and educators united by a single goal: unlocking the immense potential of Africa's youth demographic.",
    missionHeading: "Our Mission",
    missionBody: "To democratize access to world-class entrepreneurial education, capital, and networking across the African continent, bridging the gap between raw talent and scaled enterprise.",
  },
  customSections: [],
};

type CmsContextType = {
  data: CmsData;
  updateData: (newData: CmsData) => void;
  resetToDefault: () => void;
};

const CmsContext = createContext<CmsContextType | undefined>(undefined);

export function CmsProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<CmsData>(() => {
    try {
      const stored = localStorage.getItem("yerh_cms_data");
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error("Failed to load CMS data", e);
    }
    return defaultCmsData;
  });

  const updateData = (newData: CmsData) => {
    setData(newData);
    localStorage.setItem("yerh_cms_data", JSON.stringify(newData));
  };

  const resetToDefault = () => {
    setData(defaultCmsData);
    localStorage.setItem("yerh_cms_data", JSON.stringify(defaultCmsData));
  };

  return (
    <CmsContext.Provider value={{ data, updateData, resetToDefault }}>
      {children}
    </CmsContext.Provider>
  );
}

export function useCms() {
  const context = useContext(CmsContext);
  if (!context) {
    throw new Error("useCms must be used within a CmsProvider");
  }
  return context;
}
