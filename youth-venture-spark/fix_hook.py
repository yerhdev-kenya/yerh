import re

with open("src/hooks/useCourseTargeting.ts", "r") as f:
    content = f.read()

# Add onError to upsertPricingRule
if 'onError: (err: any) => toast.error("Failed to add rule"' not in content:
    content = content.replace(
        'toast.success("Pricing rule saved");\n      },',
        'toast.success("Pricing rule saved");\n      },\n      onError: (err: any) => toast.error("Failed to add rule", { description: err.message }),'
    )

with open("src/hooks/useCourseTargeting.ts", "w") as f:
    f.write(content)
