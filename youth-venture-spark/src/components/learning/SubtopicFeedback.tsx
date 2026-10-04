"use client";

import { useState } from "react";
import { Star, Check, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useLessonFeedback, useSubmitLessonFeedback } from "@/hooks/useCourses";
import { toast } from "sonner";

interface SubtopicFeedbackProps {
  lessonId: string;
  courseId: string;
}

export function SubtopicFeedback({ lessonId, courseId }: SubtopicFeedbackProps) {
  const { data: feedbackData } = useLessonFeedback(lessonId);
  const submitFeedback = useSubmitLessonFeedback();

  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const existingRating = (feedbackData?.userRating as any)?.rating ?? null;

  const handleSubmit = async () => {
    const finalRating = rating || existingRating || 5;
    try {
      await submitFeedback.mutateAsync({
        lessonId,
        courseId,
        rating: finalRating,
        comment,
      });
      setIsSubmitted(true);
      toast.success("Thank you for your feedback!", {
        description: "Your rating helps creators continuously improve this course.",
      });
    } catch (err: unknown) {
      toast.error("Could not save rating", {
        description: err instanceof Error ? err.message : "Error saving feedback",
      });
    }
  };

  return (
    <div className="rounded-none border border-border/70 bg-white p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="space-y-1 text-center sm:text-left">
        <div className="flex items-center gap-2 justify-center sm:justify-start">
          <Star className="size-4 text-gold fill-gold" />
          <span className="text-xs font-bold uppercase tracking-wider text-navy">
            Rate this lecture
          </span>
          {feedbackData && feedbackData.totalCount > 0 && (
            <span className="text-[11px] text-muted-foreground font-medium">
              ({feedbackData.averageRating.toFixed(1)} ★ from {feedbackData.totalCount} ratings)
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          How clear and practical was the instruction in this sub-topic?
        </p>
      </div>

      <div className="flex items-center gap-3">
        {/* Star Rating Controls */}
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => {
            const isFilled = (hoverRating || rating || existingRating || 0) >= star;
            return (
              <button
                key={star}
                type="button"
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(star)}
                className="p-1 transition-transform hover:scale-125 focus:outline-none"
                aria-label={`Rate ${star} star`}
              >
                <Star
                  className={`size-5 transition-colors ${
                    isFilled ? "text-gold fill-gold" : "text-slate-300"
                  }`}
                />
              </button>
            );
          })}
        </div>

        <Button
          type="button"
          size="sm"
          onClick={handleSubmit}
          disabled={submitFeedback.isPending || (!rating && !existingRating)}
          className="bg-navy hover:bg-navy/90 text-white text-xs h-8 px-3 rounded-none shadow-xs flex items-center gap-1.5"
        >
          {isSubmitted ? (
            <>
              <Check className="size-3 text-gold" />
              <span>Saved</span>
            </>
          ) : (
            <span>Submit rating</span>
          )}
        </Button>
      </div>
    </div>
  );
}
