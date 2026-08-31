# Events module: verify CRUD, sync admin ↔ entrepreneur view, restyle the admin form

## What I found (verified in code)

- Admin events page (`src/pages/admin/AdminEvents.tsx`) creates, edits, publishes/unpublishes, deletes (via the `admin_delete_event` RPC), and uploads a cover image and resources.
- The entrepreneur listing (`src/pages/events/Events.tsx`) and public listing (`src/pages/events/PublicEvents.tsx`) read only published events (`is_published = true`), so the publish toggle is the sync switch.
- Confirmed gap: the admin form saves `cover_image_url`, but neither the entrepreneur nor the public listing ever reads it — both cards render a random Unsplash photo picked from the event id. Uploaded event artwork never appears to users.
- Second gap: the admin form captures `summary` (the one-line card blurb), but the listing cards render `description` instead, so the summary written for the card is never shown.
- The admin create/edit dialog is a plain stacked form with no preview, while the entrepreneur listing is a rich horizontal card (cover image, type/mode/capacity pills, date, location, facilitator, registration deadline).

## Plan

### 1. CRUD verification
- Drive the admin events page in a browser session against the running app: create an event, edit it, toggle publish, add a resource, and delete it, capturing screenshots and console/network errors at each step.
- Confirm the delete RPC's refusal path (event referenced by certificates/M&E) surfaces a readable toast rather than a silent failure.
- Report anything that fails with the exact error; fix issues found in the events hooks/page.

### 2. Sync created events with the entrepreneur view
- Render `cover_image_url` on the entrepreneur and public event cards, falling back to the existing stock photo only when no cover has been uploaded.
- Show `summary` as the card blurb when present, with `description` as the fallback.
- Verify after publishing from admin that the event appears immediately in `/dashboard/events` and `/events` (query invalidation already covers `events` and `admin/events`), and that unpublishing removes it.

### 3. Restyle the admin event form to match the entrepreneur listing
- Rework the create/edit dialog into the same visual language as the entrepreneur card: rounded-3xl surfaces, sectioned groups (Basics, Schedule, Location & delivery, Facilitator, Publishing), and the same pill vocabulary.
- Add a live card preview inside the dialog that renders exactly the entrepreneur listing card (cover image, type/mode pills, date range, location, facilitator, deadline) from the current form values, so admins see what participants will see.
- Extract the card presentation into one shared component so the admin preview and the entrepreneur listing cannot drift apart.
- Keep existing validation (title, start/end, venue required for in-person/hybrid) and all current save behaviour unchanged.

## Technical notes

- Shared card component lives under `src/components/shared` (or `src/components/events`) and takes an event-shaped object, so it works for both a saved row and unsaved form state.
- No database changes needed: `cover_image_url`, `summary`, `event_type`, venue and facilitator columns all already exist.
- No changes to registration, check-in, or attendance logic.
