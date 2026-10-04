import re

with open("src/pages/admin/CourseTargetingTab.tsx", "r") as f:
    content = f.read()

# Add currency variable
if 'const currency =' not in content:
    content = content.replace('const globalPct = course.discount_percent || 0;', 'const globalPct = course.discount_percent || 0;\n  const currency = course.price_currency || "KES";')

# Update CardDescription for Pricing Rules
old_desc = '''<CardDescription>
            Override the base price for specific groups. (e.g. Give "KCA University" a 100% discount).
          </CardDescription>'''
new_desc = '''<CardDescription>
            This course has a base list price of <strong className="text-navy">{currency} {listPrice}</strong>. Group discounts are calculated against this base price.
          </CardDescription>'''
content = content.replace(old_desc, new_desc)

# Update the rendered rule loop
old_loop = '''{pricingRules.map((rule: any) => (
              <div key={rule.id} className="flex items-center justify-between p-3 border rounded-lg bg-white">
                <div>
                  <div className="font-bold text-navy">{rule.groups?.name || "Unknown Group"}</div>
                  <div className="text-sm text-muted-foreground">{rule.discount_percentage}% Discount Applied</div>
                </div>
                <Button variant="ghost" size="sm" className="text-rose-500 hover:text-rose-600 hover:bg-rose-50" onClick={() => deletePricingRule.mutate(rule.id)}>
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}'''

new_loop = '''{pricingRules.map((rule: any) => {
              const finalPrice = Math.round(listPrice * (100 - rule.discount_percentage)) / 100;
              return (
              <div key={rule.id} className="flex items-center justify-between p-3 border rounded-lg bg-white">
                <div>
                  <div className="font-bold text-navy">{rule.groups?.name || "Unknown Group"}</div>
                  <div className="text-sm text-muted-foreground">
                    {rule.discount_percentage}% Discount Applied
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-xs text-muted-foreground line-through">{currency} {listPrice}</div>
                    <div className="font-semibold text-emerald-600">{finalPrice === 0 ? "FREE" : ${currency} }</div>
                  </div>
                  <Button variant="ghost" size="sm" className="text-rose-500 hover:text-rose-600 hover:bg-rose-50" onClick={() => deletePricingRule.mutate(rule.id)}>
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            )})}'''
content = content.replace(old_loop, new_loop)

with open("src/pages/admin/CourseTargetingTab.tsx", "w") as f:
    f.write(content)
