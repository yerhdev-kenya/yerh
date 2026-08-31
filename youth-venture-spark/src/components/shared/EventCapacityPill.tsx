import { Pill } from "@/components/shared/Pill";
import { Users } from "lucide-react";

export interface EventCapacityState {
  /** Confirmed registrations for the event. */
  registered: number;
  /** Seat cap, or null for unlimited. */
  capacity: number | null;
  /** True when the cap is reached. Always false for unlimited events. */
  isFull: boolean;
  spotsLeft: number | null;
}

// eslint-disable-next-line react-refresh/only-export-components -- pure helper, co-located with its one consumer below
export function eventCapacityState(
  capacity: number | null,
  registered: number,
): EventCapacityState {
  if (capacity == null) {
    return { registered, capacity: null, isFull: false, spotsLeft: null };
  }
  const spotsLeft = Math.max(capacity - registered, 0);
  return { registered, capacity, isFull: registered >= capacity, spotsLeft };
}

/**
 * Live seat counter for an event card. Renders nothing when the event has no
 * capacity set (unlimited).
 */
export function EventCapacityPill({
  capacity,
  registered,
  className,
}: {
  capacity: number | null;
  registered: number;
  className?: string;
}) {
  if (capacity == null) return null;

  const { isFull, spotsLeft } = eventCapacityState(capacity, registered);

  if (isFull) {
    return (
      <Pill tone="danger" className={className}>
        Sold out
      </Pill>
    );
  }

  // Nearly full reads better as urgency ("8 spots left"); otherwise show fill.
  const nearlyFull = spotsLeft !== null && spotsLeft <= Math.max(1, Math.round(capacity * 0.25));

  return (
    <Pill tone={nearlyFull ? "warning" : "default"} className={className}>
      <Users className="mr-1 size-3" />
      {nearlyFull
        ? `${spotsLeft} ${spotsLeft === 1 ? "spot" : "spots"} left`
        : `${registered} of ${capacity} spots taken`}
    </Pill>
  );
}
