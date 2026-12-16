import { useState } from "react";
import { useCourseTargeting } from "@/hooks/useCourseTargeting";
import { useGroups } from "@/hooks/useGroups";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trash2, Save, Loader2, Globe, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

import { type CourseDetail } from "@/hooks/useCourses";

export function CourseTargetingTab({
  course,
  onNext,
  onPrev,
}: {
  course: any;
  onNext?: () => void;
  onPrev?: () => void;
}) {
  const courseId = course.id;

  const { getGroups } = useGroups();
  const { data: allGroups = [] } = getGroups;

  const {
    getCourseGroups,
    getCoursePricingRules,
    toggleCourseGroup,
    upsertPricingRule,
    deletePricingRule,
  } = useCourseTargeting(courseId);
  const { data: courseGroups = [], isLoading: loadingGroups } = getCourseGroups;
  const { data: pricingRules = [], isLoading: loadingRules } = getCoursePricingRules;

  const [newRuleGroup, setNewRuleGroup] = useState("");
  const [newRuleDiscount, setNewRuleDiscount] = useState("");

  const isGlobal = courseGroups.length === 0;

  const handleToggleGroup = (groupId: string, checked: boolean) => {
    toggleCourseGroup.mutate({ groupId, isLinked: checked });
  };

  const handleAddRule = (e?: any) => {
    if (e) e.preventDefault();
    if (!newRuleGroup) return toast.error("Select a group");
    const pct = parseInt(newRuleDiscount);
    if (isNaN(pct) || pct < 1 || pct > 100)
      return toast.error("Discount must be between 1 and 100");
    upsertPricingRule.mutate(
      { groupId: newRuleGroup, discount_percentage: pct },
      {
        onSuccess: () => {
          setNewRuleGroup("");
          setNewRuleDiscount("");
        },
      },
    );
  };

  if (loadingGroups || loadingRules) {
    return (
      <div className="p-8 flex justify-center">
        <Loader2 className="animate-spin text-navy" />
      </div>
    );
  }

  const listPrice = course.price_amount || 0;
  const globalPct = course.discount_percent || 0;
  const currency = course.price_currency || "KES";
  const globalBase =
    course.pricing_type === "free"
      ? 0
      : course.pricing_type === "discounted"
        ? Math.round(listPrice * (100 - globalPct)) / 100
        : listPrice;

  return (
    <div className="space-y-8 max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            {isGlobal ? (
              <Globe className="text-emerald-500" />
            ) : (
              <ShieldAlert className="text-amber-500" />
            )}
            Visibility & Access
          </CardTitle>
          <CardDescription>
            If no groups are selected, this course is <strong>Global</strong> and visible to
            everyone. If you select ANY group, the course becomes <strong>Private</strong> and is
            ONLY visible to members of the selected groups (and their parent groups).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {allGroups.map((g: any) => {
              const isLinked = courseGroups.some((cg: any) => cg.group_id === g.id);
              return (
                <div
                  key={g.id}
                  className={`flex items-center gap-3 p-3 border rounded-lg transition-colors ${isLinked ? "bg-navy/5 border-navy" : "bg-white"}`}
                >
                  <Checkbox
                    disabled={toggleCourseGroup.isPending}
                    id={`cg-${g.id}`}
                    checked={isLinked}
                    onCheckedChange={(checked) => handleToggleGroup(g.id, checked === true)}
                  />
                  <Label htmlFor={`cg-${g.id}`} className="cursor-pointer font-medium">
                    {g.name}
                  </Label>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Dynamic Pricing & Discounts</CardTitle>
          <CardDescription>
            This course has a base list price of{" "}
            <strong className="text-navy">
              {currency} {listPrice}
            </strong>
            . Group discounts are calculated against this base price.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-end gap-3 p-4 bg-muted/30 border border-border/50 rounded-lg">
            <div className="flex-1 space-y-1">
              <Label>Select Group</Label>
              <Select value={newRuleGroup} onValueChange={setNewRuleGroup}>
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="Target group..." />
                </SelectTrigger>
                <SelectContent>
                  {allGroups.map((g: any) => (
                    <SelectItem key={g.id} value={g.id}>
                      {g.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-32 space-y-1">
              <Label>Discount %</Label>
              <Input
                type="number"
                min="1"
                max="100"
                placeholder="e.g. 100"
                value={newRuleDiscount}
                onChange={(e) => setNewRuleDiscount(e.target.value)}
                className="bg-white"
              />
            </div>
            <Button
              type="button"
              onClick={handleAddRule}
              disabled={upsertPricingRule.isPending}
              className="bg-navy text-white hover:bg-navy/90"
            >
              <Save className="size-4 mr-2" /> Add Rule
            </Button>
          </div>

          <div className="space-y-3">
            {pricingRules.map((rule: any) => {
              const finalPrice = Math.round(listPrice * (100 - rule.discount_percentage)) / 100;
              return (
                <div
                  key={rule.id}
                  className="flex items-center justify-between p-3 border rounded-lg bg-white"
                >
                  <div>
                    <div className="font-bold text-navy">
                      {rule.groups?.name || "Unknown Group"}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {rule.discount_percentage}% Discount Applied
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-xs text-muted-foreground line-through">
                        {currency} {listPrice}
                      </div>
                      <div className="font-semibold text-emerald-600">
                        {finalPrice === 0 ? "FREE" : `${currency} ${finalPrice}`}
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-rose-500 hover:text-rose-600 hover:bg-rose-50"
                      onClick={() => deletePricingRule.mutate(rule.id)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
            {pricingRules.length === 0 && (
              <div className="text-center py-6 text-sm text-muted-foreground border border-dashed rounded-lg">
                No custom pricing rules applied.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center gap-2 pt-4 border-t border-border mt-8">
        {onPrev && (
          <Button type="button" variant="ghost" size="sm" onClick={onPrev}>
            Back to Pricing
          </Button>
        )}
        <div className="flex-1" />
        {onNext && (
          <Button
            type="button"
            size="sm"
            onClick={onNext}
            className="bg-navy text-white hover:bg-navy/90"
          >
            Continue to Curriculum
          </Button>
        )}
      </div>
    </div>
  );
}
