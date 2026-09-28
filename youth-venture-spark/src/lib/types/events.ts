/**
 * INTERIM types for the J5 events schema — delete this file once
 * database.types.ts is regenerated.
 *
 * Same arrangement as `learning.ts`: `database.types.ts` and `rows.ts` are
 * frozen by the delivery-plan file contract and regenerated only on the
 * integration branch, so each track types its own new columns and RPCs here in
 * the meantime.
 *
 * Mirrors:
 *   supabase/migrations/20260824180000_event_metadata.sql
 *   supabase/migrations/20260824181000_event_checkin.sql
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { EventRow } from "@/lib/rows";
import { supabase } from "@/lib/client";

/**
 * Untyped view of the same client, for the schema the generated types do not
 * know about yet: the new `events` columns and the `event_checkin_code` /
 * `check_in_with_token` RPCs. Identical at runtime; the interfaces below carry
 * the real shape at each call site.
 */
export const dbUntyped = supabase as unknown as SupabaseClient;

export type EventType =
  | "workshop"
  | "bootcamp"
  | "webinar"
  | "masterclass"
  | "summit"
  | "exhibition";

export const EVENT_TYPES: { value: EventType; label: string }[] = [
  { value: "workshop", label: "Workshop" },
  { value: "bootcamp", label: "Bootcamp" },
  { value: "webinar", label: "Webinar" },
  { value: "masterclass", label: "Masterclass" },
  { value: "summit", label: "Summit" },
  { value: "exhibition", label: "Exhibition" },
];

export const EVENT_TYPE_LABEL: Record<string, string> = Object.fromEntries(
  EVENT_TYPES.map((t) => [t.value, t.label]),
);

export type EventStatus = "upcoming" | "completed" | "postponed";

/** Columns added to `events` by 20260824180000 and subsequent lifecycle updates. */
export interface EventMeta {
  event_type: EventType | null;
  summary: string | null;
  venue_name: string | null;
  venue_address: string | null;
  facilitator_name: string | null;
  facilitator_title: string | null;
  registration_deadline: string | null;
  status?: EventStatus | null;
  check_in_code?: string | null;
  rescheduled_date?: string | null;
}

export type EventWithMeta = EventRow & EventMeta;

/** Return shape of `event_checkin_code()` — organiser side. */
export interface EventCheckinCode {
  code: string;
  expires_in_seconds: number;
}

/** Return shape of `check_in_with_token()`. */
export interface CheckInResult {
  checked_in_at: string;
  event_title: string;
}

/** Only in-person and hybrid events need somewhere to be. */
export function requiresVenue(deliveryMode: string | null | undefined): boolean {
  return deliveryMode === "in_person" || deliveryMode === "hybrid";
}

/**
 * Where an event actually happens, for display.
 *
 * Replaces the hardcoded "In person" string the events list used to show
 * beside a MapPin, which existed only because there was nowhere to store a
 * venue. Falls back to the delivery mode when an older event has no venue set.
 */
export function eventLocationLabel(event: Partial<EventWithMeta>): string {
  if (event.delivery_mode === "virtual") return "Online";
  const venue = event.venue_name?.trim();
  if (event.delivery_mode === "hybrid") {
    return venue ? `Online + ${venue}` : "Online + in person";
  }
  return venue || "In person";
}

/**
 * Whether registration has closed.
 *
 * `registration_deadline` is optional — when unset, registration stays open
 * right up to the start time.
 */
export function registrationClosed(
  event: Pick<EventWithMeta, "registration_deadline" | "start_time">,
  now: Date = new Date(),
): boolean {
  const closesAt = event.registration_deadline ?? event.start_time;
  const parsed = new Date(closesAt).getTime();
  if (Number.isNaN(parsed)) return false;
  return parsed <= now.getTime();
}

/** "closes in 3 days" / "closes today" / null when there is no deadline set. */
export function registrationDeadlineLabel(
  event: Pick<EventWithMeta, "registration_deadline">,
  now: Date = new Date(),
): string | null {
  if (!event.registration_deadline) return null;
  const ms = new Date(event.registration_deadline).getTime() - now.getTime();
  if (Number.isNaN(ms)) return null;
  if (ms <= 0) return "Registration closed";
  const days = Math.floor(ms / 86_400_000);
  if (days >= 1) return `Registration closes in ${days} day${days === 1 ? "" : "s"}`;
  const hours = Math.floor(ms / 3_600_000);
  if (hours >= 1) return `Registration closes in ${hours} hour${hours === 1 ? "" : "s"}`;
  return "Registration closes within the hour";
}

/**
 * Returns the effective status of an event.
 * If explicitly postponed, returns 'postponed'.
 * Otherwise, if end_time is in the past, returns 'completed'.
 * Defaults to the event's status or 'upcoming'.
 */
export function getEffectiveEventStatus(
  event: { status?: EventStatus | string | null; end_time: string },
  now: Date = new Date(),
): EventStatus {
  if (event.status === "postponed") return "postponed";
  const endMs = new Date(event.end_time).getTime();
  if (!Number.isNaN(endMs) && endMs <= now.getTime()) {
    return "completed";
  }
  return (event.status as EventStatus) || "upcoming";
}

/**
 * Composite helper to determine if registration is closed.
 * Returns true if registrationClosed(event) OR now >= event.end_time.
 */
export function isEventClosed(
  event: Pick<EventWithMeta, "registration_deadline" | "start_time" | "end_time">,
  now: Date = new Date(),
): boolean {
  if (registrationClosed(event, now)) return true;
  const endMs = new Date(event.end_time).getTime();
  if (Number.isNaN(endMs)) return false;
  return now.getTime() >= endMs;
}

/**
 * The QR payload, and its inverse.
 *
 * Encoded into an existing route as `?checkin=<eventId>.<code>` rather than a
 * dedicated one, because YerhApp.tsx is frozen by the file-ownership contract.
 */
export function buildCheckinParam(eventId: string, code: string): string {
  return `${eventId}.${code}`;
}

export function parseCheckinParam(param: string | null): { eventId: string; code: string } | null {
  if (!param) return null;
  const [eventId, code] = param.split(".");
  if (!eventId || !code) return null;
  if (!/^[0-9a-f-]{36}$/i.test(eventId) || !/^[a-zA-Z0-9_-]{4,16}$/.test(code)) return null;
  return { eventId, code };
}

/**
 * Generates an uppercase 6-character alphanumeric check-in code avoiding ambiguous characters.
 */
export function generateCheckinCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

