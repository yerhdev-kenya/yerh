import re

with open("src/components/ui/sonner.tsx", "r", encoding="utf-8") as f:
    sonner = f.read()

sonner = sonner.replace('style={{ zIndex: 99999 }}\n      className="toaster group"\n      style={{ zIndex: 999999 }}', 'className="toaster group"\n      style={{ zIndex: 999999 }}')
sonner = sonner.replace('style={{ zIndex: 99999 }}\n      className="toaster group"', 'className="toaster group"\n      style={{ zIndex: 99999 }}')

with open("src/components/ui/sonner.tsx", "w", encoding="utf-8") as f:
    f.write(sonner)

with open("src/pages/Profile.tsx", "r", encoding="utf-8") as f:
    profile = f.read()

profile = profile.replace('Info } Pencil } from "lucide-react";', 'Info, Pencil } from "lucide-react";')

with open("src/pages/Profile.tsx", "w", encoding="utf-8") as f:
    f.write(profile)

print("Fixed sonner.tsx and Profile.tsx")
