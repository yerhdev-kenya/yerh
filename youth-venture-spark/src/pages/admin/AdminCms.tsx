import { useState } from "react";
import { Link } from "react-router-dom";
import { useCms, CustomSection } from "@/app/CmsContext";
import { Logo } from "@/components/yerh/Logo";
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard, 
  FileText, 
  Image as ImageIcon, 
  Settings, 
  Plus, 
  Trash2, 
  Save,
  Globe,
  PanelLeft,
  Search,
  Eye
} from "lucide-react";

export default function AdminCms() {
  const { data, updateData, resetToDefault } = useCms();
  const [activeTab, setActiveTab] = useState<"landing" | "about" | "sections">("landing");
  
  // Local state for edits
  const [localData, setLocalData] = useState(data);

  const handleSave = () => {
    updateData(localData);
    alert("CMS Data saved to mock backend successfully!");
  };

  const handleReset = () => {
    if (confirm("Are you sure you want to restore default content?")) {
      resetToDefault();
      setLocalData(data); // Will be stale until next render, but good enough for mockup
      window.location.reload();
    }
  };

  const addCustomSection = () => {
    const newSection: CustomSection = {
      id: Math.random().toString(36).substr(2, 9),
      targetPage: "landing",
      title: "New Custom Section",
      content: "Add your rich text content here...",
      theme: "light"
    };
    setLocalData({
      ...localData,
      customSections: [...localData.customSections, newSection]
    });
  };

  const updateSection = (id: string, updates: Partial<CustomSection>) => {
    setLocalData({
      ...localData,
      customSections: localData.customSections.map(s => s.id === id ? { ...s, ...updates } : s)
    });
  };

  const deleteSection = (id: string) => {
    setLocalData({
      ...localData,
      customSections: localData.customSections.filter(s => s.id !== id)
    });
  };

  return (
    <div className="flex h-screen bg-navy text-white overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/10 flex flex-col bg-navy/50 backdrop-blur-md">
        <div className="p-6 border-b border-white/10">
          <Link to="/" className="inline-block hover:scale-105 transition-transform">
            <Logo size={40} withWordmark={false} />
          </Link>
          <div className="mt-4 font-display font-bold text-lg tracking-wider text-gold">
            CMS ENGINE
          </div>
        </div>

        <nav className="flex-1 p-4 flex flex-col gap-2">
          <button 
            onClick={() => setActiveTab("landing")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
              activeTab === "landing" ? "bg-gold text-navy" : "text-white/60 hover:bg-white/5 hover:text-white"
            }`}
          >
            <LayoutDashboard size={18} />
            Landing Page
          </button>
          
          <button 
            onClick={() => setActiveTab("about")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
              activeTab === "about" ? "bg-gold text-navy" : "text-white/60 hover:bg-white/5 hover:text-white"
            }`}
          >
            <FileText size={18} />
            About Page
          </button>

          <button 
            onClick={() => setActiveTab("sections")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
              activeTab === "sections" ? "bg-gold text-navy" : "text-white/60 hover:bg-white/5 hover:text-white"
            }`}
          >
            <PanelLeft size={18} />
            Custom Sections
          </button>
        </nav>

        <div className="p-4 border-t border-white/10">
          <button 
            onClick={handleReset}
            className="flex w-full items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:bg-red-400/10 transition-colors"
          >
            <Settings size={18} />
            Factory Reset
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden bg-[#0A101D]">
        {/* Topbar */}
        <header className="h-20 border-b border-white/10 flex items-center justify-between px-8 bg-navy/30 backdrop-blur-sm">
          <div className="flex items-center gap-4 text-white/50">
            <Search size={20} />
            <span className="text-sm">Search documents...</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to={activeTab === "about" ? "/about" : "/"}>
              <Button variant="ghost" className="text-white hover:bg-white/10 hover:text-white">
                <Eye className="mr-2 size-4" /> Live Preview
              </Button>
            </Link>
            <Button onClick={handleSave} className="bg-gold text-navy hover:bg-gold/90 font-bold px-6">
              <Save className="mr-2 size-4" /> Publish Changes
            </Button>
          </div>
        </header>

        {/* Editor Area */}
        <div className="flex-1 overflow-y-auto p-8 lg:p-12">
          <div className="max-w-4xl mx-auto">
            
            {activeTab === "landing" && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div>
                  <h1 className="text-3xl font-display font-bold text-white mb-2">Landing Page Settings</h1>
                  <p className="text-white/60 text-sm">Control the primary messaging of the public gateway.</p>
                </div>
                
                <div className="space-y-6 bg-white/5 border border-white/10 p-8 rounded-2xl backdrop-blur-sm">
                  <div>
                    <label className="block text-xs font-bold text-white/40 uppercase tracking-wider mb-2">Hero Title</label>
                    <input 
                      value={localData.landing.heroTitle}
                      onChange={e => setLocalData({...localData, landing: {...localData.landing, heroTitle: e.target.value}})}
                      className="w-full bg-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors text-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-white/40 uppercase tracking-wider mb-2">Hero Subtitle</label>
                    <textarea 
                      value={localData.landing.heroSubtitle}
                      onChange={e => setLocalData({...localData, landing: {...localData.landing, heroSubtitle: e.target.value}})}
                      className="w-full bg-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors min-h-[100px]"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-white/40 uppercase tracking-wider mb-2">About Heading</label>
                      <input 
                        value={localData.landing.aboutHeading}
                        onChange={e => setLocalData({...localData, landing: {...localData.landing, aboutHeading: e.target.value}})}
                        className="w-full bg-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-white/40 uppercase tracking-wider mb-2">Marketplace Heading</label>
                      <input 
                        value={localData.landing.marketplaceHeading}
                        onChange={e => setLocalData({...localData, landing: {...localData.landing, marketplaceHeading: e.target.value}})}
                        className="w-full bg-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-white/40 uppercase tracking-wider mb-2">About Body Text</label>
                    <textarea 
                      value={localData.landing.aboutBody}
                      onChange={e => setLocalData({...localData, landing: {...localData.landing, aboutBody: e.target.value}})}
                      className="w-full bg-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors min-h-[120px]"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === "about" && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div>
                  <h1 className="text-3xl font-display font-bold text-white mb-2">About Page Settings</h1>
                  <p className="text-white/60 text-sm">Configure the internal messaging and vision statements.</p>
                </div>
                
                <div className="space-y-6 bg-white/5 border border-white/10 p-8 rounded-2xl backdrop-blur-sm">
                  <div>
                    <label className="block text-xs font-bold text-white/40 uppercase tracking-wider mb-2">Hero Title</label>
                    <input 
                      value={localData.about.heroTitle}
                      onChange={e => setLocalData({...localData, about: {...localData.about, heroTitle: e.target.value}})}
                      className="w-full bg-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors text-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-white/40 uppercase tracking-wider mb-2">Hero Subtitle</label>
                    <textarea 
                      value={localData.about.heroSubtitle}
                      onChange={e => setLocalData({...localData, about: {...localData.about, heroSubtitle: e.target.value}})}
                      className="w-full bg-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors min-h-[100px]"
                    />
                  </div>
                  <div className="border-t border-white/10 pt-6">
                    <label className="block text-xs font-bold text-white/40 uppercase tracking-wider mb-2">Mission Heading</label>
                    <input 
                      value={localData.about.missionHeading}
                      onChange={e => setLocalData({...localData, about: {...localData.about, missionHeading: e.target.value}})}
                      className="w-full bg-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-white/40 uppercase tracking-wider mb-2">Mission Body</label>
                    <textarea 
                      value={localData.about.missionBody}
                      onChange={e => setLocalData({...localData, about: {...localData.about, missionBody: e.target.value}})}
                      className="w-full bg-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors min-h-[120px]"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === "sections" && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-3xl font-display font-bold text-white mb-2">Dynamic Section Builder</h1>
                    <p className="text-white/60 text-sm">Inject custom rich-text sections into public pages dynamically.</p>
                  </div>
                  <Button onClick={addCustomSection} className="bg-white/10 text-white hover:bg-white/20">
                    <Plus className="mr-2 size-4" /> Add Section
                  </Button>
                </div>

                {localData.customSections.length === 0 ? (
                  <div className="border-2 border-dashed border-white/10 rounded-2xl p-12 text-center flex flex-col items-center">
                    <ImageIcon className="size-12 text-white/20 mb-4" />
                    <p className="text-white/60 mb-4">No custom sections built yet.</p>
                    <Button onClick={addCustomSection} variant="outline" className="border-white/20 text-navy bg-white hover:bg-white/90">
                      Create First Section
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {localData.customSections.map((section, idx) => (
                      <div key={section.id} className="bg-white/5 border border-white/10 p-6 rounded-2xl backdrop-blur-sm relative group">
                        <button 
                          onClick={() => deleteSection(section.id)}
                          className="absolute top-6 right-6 text-white/40 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 size={18} />
                        </button>
                        <div className="flex gap-4 mb-6 pr-8">
                          <div className="flex-1">
                            <label className="block text-xs font-bold text-white/40 uppercase tracking-wider mb-2">Section Title</label>
                            <input 
                              value={section.title}
                              onChange={e => updateSection(section.id, { title: e.target.value })}
                              className="w-full bg-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors font-display font-bold text-xl"
                            />
                          </div>
                          <div className="w-48">
                            <label className="block text-xs font-bold text-white/40 uppercase tracking-wider mb-2">Target Page</label>
                            <select
                              value={section.targetPage}
                              onChange={e => updateSection(section.id, { targetPage: e.target.value as "landing" | "about" })}
                              className="w-full bg-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors"
                            >
                              <option value="landing">Landing Page</option>
                              <option value="about">About Page</option>
                            </select>
                          </div>
                          <div className="w-48">
                            <label className="block text-xs font-bold text-white/40 uppercase tracking-wider mb-2">Theme</label>
                            <select
                              value={section.theme}
                              onChange={e => updateSection(section.id, { theme: e.target.value as "light" | "dark" | "navy" })}
                              className="w-full bg-navy/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold transition-colors"
                            >
                              <option value="light">Light bg</option>
                              <option value="dark">Dark bg</option>
                              <option value="navy">YERH Navy bg</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-white/40 uppercase tracking-wider mb-2">Rich Text Content (Markdown/HTML supported visually)</label>
                          <textarea 
                            value={section.content}
                            onChange={e => updateSection(section.id, { content: e.target.value })}
                            className="w-full bg-navy/80 border border-white/10 rounded-lg px-4 py-4 text-white/90 focus:outline-none focus:border-gold transition-colors min-h-[200px] font-mono text-sm leading-relaxed"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            
          </div>
        </div>
      </main>
    </div>
  );
}
