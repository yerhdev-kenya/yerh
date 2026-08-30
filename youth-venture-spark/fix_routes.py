import re

with open("src/app/routes/publicRoutes.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Add import
content = content.replace('import AboutUs from "@/pages/AboutUs";', 'import AboutUs from "@/pages/AboutUs";\nimport HowItWorks from "@/pages/HowItWorks";')

# Add route
content = content.replace('{ path: "/about", element: <AboutUs /> },', '{ path: "/about", element: <AboutUs /> },\n  { path: "/how-it-works", element: <HowItWorks /> },')

with open("src/app/routes/publicRoutes.tsx", "w", encoding="utf-8") as f:
    f.write(content)
