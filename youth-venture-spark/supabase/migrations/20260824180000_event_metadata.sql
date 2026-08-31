-- ============================================================================
-- 31. EVENT METADATA (J5)
--
-- `events` has carried delivery_mode ('virtual' | 'hybrid' | 'in_person')
-- since 20260725101800 — but never a place to put the actual location. The
-- events list works around it by hardcoding the word "In person" next to a
-- MapPin icon (Events.tsx), because there is no address to render. Two of the
-- events currently on the platform are in_person/hybrid, so this is not
-- hypothetical.
--
-- Also absent and needed by the J5 journey: what kind of convening this is
-- (a summit and a lunchtime webinar are not the same listing), who is running
-- it, when registration closes, and a one-line summary for the card.
--
-- event_type is the anchor for EVT-009's summit and exhibition pages later;
-- nothing filters on it yet, which is exactly why the backfill below matters —
-- see 20260819094000_course_stages.sql, a migration that exists only because
-- `recommended_stage` shipped empty and left the hub filter looking broken.
-- ============================================================================

ALTER TABLE public.events
  ADD COLUMN event_type TEXT CHECK (event_type IS NULL OR event_type IN
    ('workshop', 'bootcamp', 'webinar', 'masterclass', 'summit', 'exhibition')),
  ADD COLUMN summary TEXT,
  ADD COLUMN venue_name TEXT,
  ADD COLUMN venue_address TEXT,
  ADD COLUMN facilitator_name TEXT,
  ADD COLUMN facilitator_title TEXT,
  ADD COLUMN registration_deadline TIMESTAMP WITH TIME ZONE;

COMMENT ON COLUMN public.events.event_type IS
  'Convening format. Drives listing copy and, later, the EVT-009 summit/exhibition pages.';
COMMENT ON COLUMN public.events.summary IS
  'One-line blurb for the event card. `description` remains the full prose.';
COMMENT ON COLUMN public.events.venue_name IS
  'Required by the admin form when delivery_mode is in_person or hybrid. Not a DB constraint: existing rows predate the column, and a NOT VALID check would still block edits to them.';
COMMENT ON COLUMN public.events.registration_deadline IS
  'When registration closes. NULL means it stays open until the event starts.';

-- ----------------------------------------------------------------------------
-- Backfill so no published event renders a card with a blank type.
-- 'workshop' is the honest default for the current catalogue; admins can
-- re-classify from the events editor.
-- ----------------------------------------------------------------------------
UPDATE public.events
   SET event_type = 'workshop'
 WHERE event_type IS NULL;
