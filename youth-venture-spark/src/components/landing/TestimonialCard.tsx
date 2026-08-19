import { Quote } from "lucide-react";

export interface TestimonialCardData {
  quote: string;
  author_name: string;
  author_role: string;
  image_url?: string | null;
}

/**
 * One testimonial slide. Extracted from TestimonialSection so the admin live
 * preview renders the exact same markup the homepage does — a preview built
 * from a copy would drift the first time either side is restyled.
 */
export function TestimonialCard({ testimonial }: { testimonial: TestimonialCardData }) {
  return (
    <div className="flex min-w-0 flex-col items-center px-4 text-center">
      <Quote className="mb-8 size-10 text-gold opacity-50" />
      <p className="mb-10 max-w-3xl font-display text-xl font-medium leading-relaxed text-navy md:text-3xl">
        "{testimonial.quote}"
      </p>
      <div className="flex flex-col items-center">
        {testimonial.image_url && (
          <img
            src={testimonial.image_url}
            alt={testimonial.author_name}
            className="mb-4 size-16 rounded-full object-cover shadow-sm"
          />
        )}
        <h4 className="text-lg font-bold leading-tight text-navy">{testimonial.author_name}</h4>
        <p className="text-sm font-medium text-muted-foreground">{testimonial.author_role}</p>
      </div>
    </div>
  );
}
