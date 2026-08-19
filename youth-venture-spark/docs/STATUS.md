# Project status — what's on standby

**Last assessed:** 19 August 2026
**Full audit:** [`docs/audit/yerh-lifecycle-srs-audit.html`](audit/yerh-lifecycle-srs-audit.html) — open it in a browser. User lifecycles for every role, plus all 100 SRS requirements mapped to what's built.

Read this file first if you're picking the project up. It records the things that are **written but not live**, which is where the repository and the running system currently disagree.

---

## 1. Five migrations are written but never applied

This is the single highest-value thing to close, and it needs no development.

`supabase/migrations/` contains five migrations that are **not** recorded on the live database. Until they are applied, several features work in the codebase but not for a real user.

| Migration                                   | What stays broken without it                                                                                                                                                                            |
| :------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `20260818175000_fix_public_forums_anon.sql` | Logged-out visitors see an empty community feed. The front end fully supports guest reading; the RLS doesn't. Anon gets **0 rows** from `profiles`, `forums` and `forum_posts`.                         |
| `20260819092000_complementor_subtype.sql`   | Investor and Partner can't be told apart after approval. Approved complementors must retype their organisation details and get approved a second time.                                                  |
| `20260819093000_site_content_cms.sql`       | The `testimonials` table doesn't exist — publishing one returns **HTTP 404** and it never appears on the homepage. Contact/social details fall back to hard-coded defaults.                             |
| `20260819094000_course_stages.sql`          | Every course has an empty `recommended_stage`, so the Education Hub stage filter returns nothing for Idea / Validation / MVP / Early growth / Scaling.                                                  |
| `20260819095000_assessment_ownership.sql`   | Content managers keep control of courses, quiz answers and pass marks. Mentors still **cannot validate a milestone** — `inc:milestone_validate` is granted but the row-level policy blocks every write. |

### How to apply them

Both routes end in the same place. Pick whichever matches your access.

**A. SQL Editor (no CLI, no DB password).** Open the SQL Editor on the live project and paste
[`supabase/PENDING_MIGRATIONS.sql`](../supabase/PENDING_MIGRATIONS.sql). It carries all five in
order inside one `BEGIN`/`COMMIT`, and ends by inserting their versions into
`supabase_migrations.schema_migrations` so a later `db push` won't re-run them.

**B. CLI.**

```bash
npx supabase link --project-ref <ref>   # needs an access token + the DB password
npm run db:push
```

### ⚠ The CLI route is currently blocked

The project is **not linked** — `supabase/.temp/project-ref` does not exist, and
`npx supabase db push` fails with `LegacyProjectNotLinkedError`.

More importantly: **the live database is not in the same Supabase account as the project owner's
access token.** The app (`.env`, `.env.local` and the built bundle) points at
`bxkeegvzuzbkykluaxzp`, but a token from the owner's account lists only
`zcngatslurxwpjofedju` ("YERH Kenya") and an inactive student project. Calling the Management API
against `bxkeegvzuzbkykluaxzp` returns **HTTP 403 — "Your account does not have the necessary
privileges"**.

`zcngatslurxwpjofedju` is **not** a usable substitute: it is roughly ten migrations behind and has
no `notifications`, `site_settings`, `banners`, `blog_posts` or `role_applications` tables.

**Someone needs to reconcile which Supabase account owns the production project.** Until then,
route A is the only one that works.

---

## 2. How to check live state yourself

Everything above was verified against the running database with the public anon key — no
credentials required. Reproduce it:

```bash
ANON=$(grep VITE_SUPABASE_ANON_KEY .env.local | cut -d= -f2)
URL=https://bxkeegvzuzbkykluaxzp.supabase.co

# 404 => the migration that creates this table hasn't been applied
curl -s -o /dev/null -w "%{http_code}\n" \
  "$URL/rest/v1/testimonials?select=id&limit=1" \
  -H "apikey: $ANON" -H "Authorization: Bearer $ANON"

# 0 rows from profiles/forums but rows from courses => 20260818175000 not applied
for t in courses events blog_posts profiles forums forum_posts; do
  n=$(curl -s "$URL/rest/v1/$t?select=id&limit=100" \
        -H "apikey: $ANON" -H "Authorization: Bearer $ANON" | grep -o '"id"' | wc -l)
  printf "%-14s %s rows\n" "$t" "$n"
done
```

An empty result can mean either "RLS blocks anon" or "no rows exist" — cross-reference a table you
know has data (`courses` has 8) to tell them apart.

---

## 3. Requirement coverage against the SRS

100 numbered requirements (76 _Must_, 23 _Should_, 1 _Could_).

|                      | Count |
| :------------------- | ----: |
| Built                |    68 |
| Partially built      |    28 |
| Not built            |     3 |
| Outside the codebase |     1 |

The three genuinely absent: **LMS-008** (course ratings), **INC-009** (demo day selection),
**SEC-009** (security handover note — a written deliverable, not code).

The largest single functional gap is **no outbound email anywhere in the system**. In-app
notifications and their database triggers are complete, but the SMTP block in
`supabase/config.toml` is commented out and no transport, edge function or provider is wired.
This cascades into `GEN-004`, `ADM-006` (email templates) and `EVT-002` (event reminders).

Per-module breakdown and all 32 shortfalls are in the [audit page](audit/yerh-lifecycle-srs-audit.html).

---

## 4. Role model: 6 roles, not the SRS's 9

Deliberate, recorded in `20260819090000_role_consolidation.sql`, and verified safe before it
shipped (no user held any retired role).

| SRS role                        | Platform role                                                                                           |
| :------------------------------ | :------------------------------------------------------------------------------------------------------ |
| Guest / Public Visitor          | `guest_public`                                                                                          |
| Youth Entrepreneur / Learner    | `youth_entrepreneur`                                                                                    |
| Mentor                          | `mentor`                                                                                                |
| Complementor                    | `complementor` (Investor vs Partner via `complementor_type`)                                            |
| Trainer / Facilitator           | `content_manager`                                                                                       |
| Moderator                       | `content_manager`                                                                                       |
| M&E / Project Reporting Officer | `content_manager`                                                                                       |
| Platform Administrator          | `platform_admin`                                                                                        |
| Incubation Participant          | _dropped_ — it was always `mentorship_matches.pathway = 'virtual_incubation'`, never an access boundary |

`platform_admin` bypasses every permission check (`user.isPlatformAdmin` short-circuits
`hasPermission`), so it is unaffected by any grant change.

**Since `20260819095000`:** `content_manager` no longer holds `lms:course_manage`,
`lms:assessment_grade` or `lms:certificate_issue`. Course authoring — including quiz answer keys
and pass marks — is `platform_admin` only. Grading moved to `mentor`.

Note that course quizzes are **auto-scored** against `quizzes.pass_mark`; there is no human marking
step. The only real human assessment is a mentor signing off an incubation milestone.

**Still merged, if you want to split it later:** a `content_manager` can publish blog posts,
moderate content, manage events _and_ export grant reporting data from one login. The permission
rows to separate them still exist — it's a seed change, not a rewrite.

---

## 5. Known-stale documentation

- `supabase/README.md` said the project was already linked. It isn't — corrected, but check before trusting any other claim in it.
- The role hero images on the "I am…" pages and the Community / Education hero images are **placeholder stock imagery**, not KCA University photography. They're CMS-editable at **Admin → Site Content**; real photos belong there.

---

## 6. Not covered by this assessment

- **Runtime behaviour behind authentication.** Signed-in journeys were traced through code, not exercised with a real account.
- **Hosting, TLS, backups.** `SEC-002` and `SEC-008` are provider configuration, not verifiable from the repository.
- **Accessibility conformance.** An accessibility widget ships, but no WCAG audit has been run — keyboard traps, contrast and alt-text coverage are unverified.
- **Partial-vs-built judgement calls** are one assessor's reading. A stricter interpretation of several _Should_ requirements would move a handful either way.
