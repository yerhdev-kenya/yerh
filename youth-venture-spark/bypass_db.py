import re

with open("src/pages/admin/AdminCourses.tsx", "r") as f:
    content = f.read()

# Bypass the Supabase mutation in PricingTab temporarily to isolate the bug
old_save = '''      try {
        await updateCourse.mutateAsync({
          id: course.id,
          pricing_type: pricingType,
          price_amount: pricingType === "free" ? null : list,
          price_currency: currency,
          discount_percent: pricingType === "discounted" ? pct : null,
          discount_ends_at: pricingType === "discounted" && discountEndsAt ? (() => { const d = new Date(discountEndsAt); if (isNaN(d.getTime())) return null; d.setUTCHours(23, 59, 59, 999); return d.toISOString(); })() : null,
          certificate_fee_amount: Number(certFeeAmount) >= 0 ? Number(certFeeAmount) : 500,
        } as never);
        setErrors({});
        toast.success("Pricing saved successfully");
        return true;
      } catch (err) {'''

new_save = '''      try {
        // BYPASSED MUTATION FOR DEBUGGING
        // await updateCourse.mutateAsync({...} as never);
        console.warn("MUTATION BYPASSED FOR DEBUGGING");
        
        setErrors({});
        toast.success("Pricing saved successfully (Bypassed)");
        return true;
      } catch (err) {'''

content = content.replace(old_save, new_save)

with open("src/pages/admin/AdminCourses.tsx", "w") as f:
    f.write(content)
