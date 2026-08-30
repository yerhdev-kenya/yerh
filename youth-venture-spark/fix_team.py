import re

with open("src/components/about/TeamSection.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Change text
content = content.replace("The Architecture of YERH", "Meet the Team")
content = content.replace("A hierarchical ecosystem of visionary leaders, operational catalysts, and technical builders driving the future of youth entrepreneurship in Africa.", "The passionate individuals driving the future of youth entrepreneurship in Africa.")

# Add margin to section to create distinction from footer
content = content.replace('section className="bg-black text-white relative overflow-hidden py-32"', 'section className="bg-black text-white relative overflow-hidden pt-32 pb-24 mb-16"')

with open("src/components/about/TeamSection.tsx", "w", encoding="utf-8") as f:
    f.write(content)
