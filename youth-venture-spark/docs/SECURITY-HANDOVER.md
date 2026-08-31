# Security & data-protection handover — SEC-009

Written by Stephen's track at the close of the Platform/People/Ventures wave, for whoever owns
security and compliance next — Andrew, a future contributor, or an external auditor. It covers three
things: the recurring bug pattern this wave kept finding, what's still open and needs a coordinated
fix, and the pattern to reach for when building anything that touches personal data going forward.

Every claim below is cited to a specific file and line so it can be re-verified rather than taken on
faith — that's deliberate, and the standard this document holds itself to.

---

## 1. Legal basis

Kenya's **Data Protection Act, 2019** applies wherever the platform stores or processes personal
data — `profiles.gender`, `profiles.phone`, `profiles.county_location`, uploaded documents, and
anything derived from them (e.g. gender-disaggregated M&E reporting).

**SEC-004**, shipped earlier this wave, is the platform's lawful-basis mechanism:

- `profiles.data_consent_at` / `profiles.story_consent_at` — timestamped consent, stamped by the
  `stamp_consent_timestamps` trigger (`supabase/migrations/20260819098000_sec004_privacy_consent.sql`)
- A public [`/privacy`](../src/pages/PrivacyPolicy.tsx) notice and [`/terms`](../src/pages/TermsOfService.tsx),
  linked from registration (`src/components/auth/RegisterForm.tsx`) and the profile page
- Admin visibility and export: the Consent column and "Export consent" button in
  `src/pages/admin/AdminUsers.tsx`

This is why SEC-004 had to land before Andrew's gender-disaggregated reporting (ME-005) — reporting on
`gender` without a notice and a lawful basis on file would have been a Data Protection Act violation
from the moment it shipped, not just a nice-to-have.

**Open gap:** consent is captured for `data_consent_at`/`story_consent_at`, but nothing currently
records consent for the **documents** entrepreneurs and mentees upload (incubation submissions,
mentorship documents). If any of those are later used in reporting or shared with complementors,
that's a second lawful-basis question worth answering explicitly rather than assuming SEC-004 covers it.

---

## 2. The recurring bug: `REVOKE ... FROM anon` is a no-op

This one pattern cost the most debugging time this wave and will keep resurfacing unless every future
migration author knows about it.

**The mechanism:** PostgreSQL grants `EXECUTE` on every newly created function to the `PUBLIC`
pseudo-role by default. `anon` and `authenticated` both inherit through `PUBLIC`. So:

```sql
REVOKE EXECUTE ON FUNCTION public.some_admin_rpc() FROM anon;  -- looks right, does nothing
```

`anon` still has `EXECUTE` — not from its own grant, but inherited through `PUBLIC`, which this
statement never touched. `has_function_privilege('anon', 'some_admin_rpc()', 'EXECUTE')` still
returns `true` after running it.

**The fix** is always two statements:

```sql
REVOKE EXECUTE ON FUNCTION public.some_admin_rpc() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.some_admin_rpc() TO authenticated;  -- omit if even authenticated shouldn't call it directly
```

**A second wrinkle:** `DROP FUNCTION` + `CREATE FUNCTION` (needed whenever a `RETURNS TABLE` shape
changes) resets grants from scratch, and Supabase's own default-privileges rule can hand `anon` a
**fresh, explicit** grant on the recreated function — a second bug independent of the first, catchable
with the same `has_function_privilege` check, needing its own explicit `REVOKE ... FROM anon`. This
hit `admin_list_users()` specifically — see
`supabase/migrations/20260819098600_admin_list_users_revoke_anon_explicit_grant.sql`.

**Where this was found and fixed this wave** (chronological):

| Migration | What it fixed |
| :--- | :--- |
| `20260819091500_revoke_anon_admin_rpcs.sql` | The original, ineffective per-role revoke on 8 admin RPCs — left in place for history; superseded below |
| `20260819097000_notify_revoke_public_execute.sql` | `notify()` — found first, in isolation |
| `20260819098500_fix_public_grant_leak.sql` | The same bug, systemically, across the 8 admin RPCs from 20260819091500 plus 7 internal trigger functions (`log_audit`, `handle_new_user`, `notify_event_registration`, `notify_forum_reply`, `notify_new_mentorship_request`, `notify_opportunity_status_change`, `recalc_course_progress`, `check_mentor_capacity`) |
| `20260819098600_admin_list_users_revoke_anon_explicit_grant.sql` | The DROP+CREATE regression on `admin_list_users()` |

**Every `SECURITY DEFINER` function written since** (`notify_session_scheduled`,
`notify_mentorship_escalation`, `notify_incubation_decision`, `notify_forum_mention`,
`share_application_contact`, `get_applicant_contact`) does `REVOKE EXECUTE ... FROM PUBLIC`
immediately after creation, with an explicit `GRANT ... TO authenticated` only where client code needs
to call it directly. **Copy that pattern, not a bare `REVOKE ... FROM anon`.**

**How to verify any function's real exposure**, rather than trusting the migration that (supposedly) set it:

```sql
SELECT has_function_privilege('anon', 'public.some_function(uuid)', 'EXECUTE');
SELECT has_function_privilege('authenticated', 'public.some_function(uuid)', 'EXECUTE');
```

---

## 3. Open exposures — not yet fixed, need a coordinated fix

These were found incidentally while building this wave's features. None were introduced by this
wave's code; all pre-date it. None were fixed here either, and that's deliberate — each has a blast
radius that crosses both tracks, and a solo fix mid-feature-chunk risks breaking things the fixer
can't see. Flagging them here, with enough detail to act on, is the responsible alternative to either
silently fixing them unilaterally or letting them go unrecorded.

### 3.1 `profiles` is readable by everyone, including logged-out visitors — phone number included

```sql
-- supabase/migrations/20260818175000_fix_public_forums_anon.sql:17-18
CREATE POLICY "profiles_select_public" ON public.profiles
  FOR SELECT TO anon, authenticated USING (true);
```

This grants unconditional `SELECT` on **every column** of `profiles` — `phone`, `gender`,
`county_location`, `institution_status`, everything — to `anon`. It was introduced to let logged-out
visitors read the community feed (forum post authors' names/avatars), but the policy is table-wide,
not column-scoped, so it also hands out phone numbers to anyone with `curl` and no account:

```
GET {SUPABASE_URL}/rest/v1/profiles?select=full_name,phone
```

**Why it wasn't fixed as part of COM-005:** COM-005 ("staged disclosure on expressions of interest")
needed the applicant's phone gated behind an explicit share action. The correct fix for *that* ticket
was scoped narrowly — a dedicated RPC (`get_applicant_contact`, §4 below) that never selects phone
through the normal `profiles` join. But that RPC doesn't close the underlying hole: the same phone
number is still one unauthenticated REST call away, application or no application. Closing the actual
hole means either:

- Splitting `profiles` into a public view (name, avatar, county — what the feed/directory need) and a
  restricted base table (phone, and any other future sensitive column), with every existing
  `profiles(*)`/`profiles!fkey(*)` embed across **both tracks** migrated to the public view where the
  caller isn't the row owner or an admin — dozens of call sites, in files neither of you owns alone; or
- Column-level `REVOKE SELECT (phone) ON public.profiles FROM anon, authenticated` plus a
  `SECURITY DEFINER` accessor for the legitimate cross-user cases (mentor directory, admin) — narrower,
  but `SELECT *` (used in several existing queries, e.g. `useForumPosts`'s `profiles(*)` embed) fails
  outright for any role missing a column grant, so this still requires an audit of every `select("*")`
  against `profiles` before it can ship without breaking something.

Either path is real work, correctly sized for its own ticket with both of you coordinating, not a
side effect of a feature PR.

### 3.2 The `documents` storage bucket is bucket-wide readable by any signed-in user

```sql
-- supabase/migrations/20260819090600_storage_buckets.sql:46-47
CREATE POLICY "documents_select_authenticated" ON storage.objects
  FOR SELECT TO authenticated USING (bucket_id = 'documents');
```

Uploads are folder-scoped to `{uid}/...` on **write** (insert/update/delete all check
`(storage.foldername(name))[1] = auth.uid()::text`), but the **read** policy has no such check — any
authenticated user can read any object in the bucket, given its path. Paths aren't guessable, but
they're routinely handed to the client: `mentorship_documents.file_path`,
`incubation_submissions.submission_file_url`, and `resources.file_url` are all plain columns
returned to whichever client queries those tables, and `resolveDocumentUrl()`
(`src/hooks/useUpload.ts:112`) turns any such path into a working signed URL with no additional
authorization check of its own — it relies entirely on the storage RLS above.

Concretely: this wave's Mentorship package (`mentorship_documents`) assumes only the matched mentor
and mentee can read a document uploaded to their workspace. The `mentorship_documents` **table's**
RLS enforces that. The **file itself**, in Storage, does not — any other signed-in user who learns the
file path (e.g., from a future admin export, a browser dev-tools inspection of the mentorship
workspace's API responses, or any bug that logs/leaks a path) can fetch it directly, bypassing the
table-level check entirely.

**Fix direction:** either move to per-user-folder read policies (`(storage.foldername(name))[1] =
auth.uid()::text OR public.is_admin()`) and have every legitimate cross-user read (mentor reading a
mentee's upload, complementor reading a shared document) go through a `SECURITY DEFINER` function that
mints a signed URL after checking the real authorization relationship — mirroring the `get_applicant_contact`
pattern in §4. This also needs coordination, since `resources.file_url` (Andrew's domain) uses the
same bucket for a different, more-public-by-design purpose (published resource files) and any policy
change has to keep that working.

### 3.3 (Checked, not a gap) Private-forum membership *is* enforced at the RLS layer

Worth recording so nobody re-flags this: `forum_posts` originally shipped with an unconditional
`FOR SELECT TO authenticated USING (true)` policy
(`supabase/migrations/20260725102000_networking_opportunities.sql:106`), which would have been a real
gap — but it was already superseded before this wave started, first by
`forum_posts_select_public_or_member_or_admin`
(`supabase/migrations/20260818120000_notifications_connections_groups.sql:131-137`), then tightened
once more for anon access in `supabase/migrations/20260818175000_fix_public_forums_anon.sql:7-14`. The
**live** policy correctly checks `NOT f.is_private OR public.is_forum_member(f.id)`. `Network.tsx`'s
client-side `isGated` wall is UI convenience on top of a real, already-enforced RLS rule, not a
substitute for one.

This was worth re-deriving carefully rather than trusting a first grep hit: migration files accumulate
`DROP POLICY` / `CREATE POLICY` pairs over time, and only the **last** one for a given table is what's
actually live. Always trace a policy forward through every later migration before concluding it's
either safe or unsafe.

**Why this matters for NET-002 specifically:** the new `forum_post_reactions` and `forum_post_mentions`
tables added this wave needed the *same* membership check, not a bare `USING (true)` — a reaction or
mention on a private-forum post is exactly as private as the post itself. The first draft of
`20260820103000_community_partners.sql` got this wrong (blanket `TO authenticated USING (true)`,
mirroring the *original*, superseded `forum_posts` policy rather than the current one) and was caught
and fixed before the migration was ever applied — see the file's current `..._select_public_or_member_or_admin`
policies, which join through `forum_posts`/`forums` the same way the live post policy does. Left in
here as the concrete illustration of the principle above: a new table riding alongside `forum_posts`
needs to mirror whatever `forum_posts`' policy *currently* says, checked at write time, not whatever an
older migration or a stale mental model says it was.

---

## 4. The pattern to use going forward: RPC-gated disclosure, not query-time filtering

Given §3.1, **not selecting a sensitive column in a query is not a security control** — the column is
one unauthenticated REST call away regardless of what any particular frontend query asks for. The
correct pattern, established this wave for COM-005, is a `SECURITY DEFINER` function that:

1. Checks the caller's actual authorization relationship (not just "is authenticated")
2. Checks any additional business condition (here: has the data subject consented to disclosure)
3. Returns only the specific field needed, never the whole row

```sql
-- supabase/migrations/20260820103000_community_partners.sql
CREATE OR REPLACE FUNCTION public.get_applicant_contact(p_application_id UUID)
RETURNS TEXT
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
  -- ... verifies caller owns the opportunity (or is admin) AND
  -- opportunity_applications.contact_shared_at IS NOT NULL, else raises ...
$$;

REVOKE EXECUTE ON FUNCTION public.get_applicant_contact(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_applicant_contact(UUID) TO authenticated;
```

Paired with `share_application_contact(p_application_id)`, which only the applicant themselves can
call, and which is the *only* thing that flips `contact_shared_at`. Reuse this shape — narrow RPC,
explicit consent flag, `REVOKE ... FROM PUBLIC` — for any future field that needs staged disclosure,
rather than relying on which columns a particular frontend query happens to ask for.

---

## 5. Migrations written this wave, not yet applied to the live database

The Supabase MCP connection dropped mid-wave and the Supabase CLI's Windows binary fails to install in
this sandbox (`ENOENT` on `@supabase/cli-windows-x64`), so the following are committed, fully
typechecked against hand-written interim types (`src/lib/database.types.interim.ts`), but **not yet
live**. Apply via the Supabase Studio SQL editor, in this order (each depends only on earlier
migrations already live, not on each other, but chronological order should still be preserved):

1. `20260819099000_gen007_cms_navigation.sql`
2. `20260819100000_mentorship_workspace.sql`
3. `20260820100000_incubation_admission_demoday.sql`
4. `20260820103000_community_partners.sql`

After applying, regenerate `database.types.ts` and delete the corresponding entries in
`database.types.interim.ts` (each has a comment marking exactly what to revert).

---

## 6. Recommended next actions, roughly in priority order

1. **§3.1 (`profiles` phone exposure)** — highest priority; it's the one with the clearest Data
   Protection Act exposure (a phone number is unambiguously personal data, readable by anyone,
   unauthenticated). Needs Andrew + Stephen coordination since it touches shared/frozen-adjacent
   query patterns on both tracks.
2. **§3.2 (`documents` bucket)** — second priority; directly undermines this wave's own Mentorship and
   Incubation document-upload features' confidentiality assumptions.
3. Apply the four pending migrations (§5) and regenerate types — unblocks the CMS navigation,
   mentorship workspace, incubation admission, and community features from being dead UI.
4. Decide whether uploaded incubation/mentorship documents need their own consent capture, per the
   open gap noted in §1.
