# Two tracks to a complete system

**Andrew and Stephen** — this is how the remaining work is divided between you, why the split falls
where it does, what already works today, and how the platform operates once both your tracks land.

It is arranged so that neither of you can block the other, and so that merging your branches
produces a working product rather than two green branches and a broken system.

> **Andrew** takes _Learn, Attend, Certify, Measure_ — **Stephen** takes _Platform, People, Ventures_

---

## The rule: split by journey, enforce by file

The specification defines five end-to-end journeys, and three of them cross the obvious domain line
— incubation ends in a _certificate_, learning ends in an _M&E report_. If you split a journey
between you, you will both pass review and the product still will not work. So you each own whole
journeys.

Features also do not map onto files. `EntrepreneurDashboard.tsx` pulls five hooks from both halves;
`useMeDashboard` queries nine tables. Divide the work by feature and you will both be editing the
same files on the same day. So you each own whole files too — the contract further down is the part
that actually prevents conflicts.

| Journey                           | Ends at                                      | Owner       |
| :-------------------------------- | :------------------------------------------- | :---------- |
| **J1** Learner → Certificate      | A downloadable certificate in the M&E report | **Andrew**  |
| **J5** Workshop participant       | Attendance captured, certificate issued      | **Andrew**  |
| **J2** Entrepreneur → Marketplace | A public listing with analytics              | **Stephen** |
| **J3** Entrepreneur → Incubation  | Milestones validated, certificate issued     | **Stephen** |
| **J4** Complementor → Opportunity | Outcomes recorded for reporting              | **Stephen** |

---

## Andrew — Learn, Attend, Certify, Measure

**Journeys:** J1 Learner · J5 Workshop

**Owns:** `pages/{courses,events,certificates,verify}`, `EducationHub`, the four learning/event admin
screens, `hooks/{useCourses,useEvents,useCertificates,useMe}`, `lib/certificate-pdf.ts`,
`config/surveys.ts`, and the new `supabase/functions/`.

| #   | Package                                  | What it covers                                                                                          | SRS                          |
| :-- | :--------------------------------------- | :------------------------------------------------------------------------------------------------------ | :--------------------------- |
| 1   | **Fix the M&E aggregation** ⚠ _do first_ | Replace the nine client-side row counts with a `SECURITY DEFINER` RPC                                   | ME-001                       |
| 2   | Messaging platform                       | Trigger fans `notifications` out to an outbox; a scheduled function drains it. Templates + admin screen | GEN-004, ADM-006             |
| 3   | Event operations                         | Reminders (consumes #2) and QR check-in                                                                 | EVT-002, EVT-004             |
| 4   | Cohorts & convenings                     | Bootcamp cohorts with sessions and completion rules; summit and exhibition pages                        | EVT-005, EVT-009             |
| 5   | Course depth                             | Ratings and post-completion feedback; learning cohorts                                                  | LMS-008, LMS-009             |
| 6   | Reporting                                | Gender-disaggregated output, PDF export, filtered exports, engagement analytics                         | ME-005/006, ADM-007, NET-008 |
| 7   | Credential admin                         | Certificate template UI (the table exists, nothing reaches it) and resource tagging                     | ADM-003, RES-005             |

### Why the messaging platform is yours

J5 needs the reminder step, and J5 is entirely yours. Put email on the other track and you cannot
finish your own journey without waiting — the exact cross-developer block this split exists to
prevent. It also lives entirely in `supabase/functions/`, a directory that does not exist yet, so it
has a zero-byte conflict surface.

Build it as a **fan-out of `notifications`**, not per-call-site: then every notification Stephen has
already written gets email for free, with no edits to his files.

---

## Stephen — Platform, People, Ventures

**Journeys:** J2 Marketplace · J3 Incubation · J4 Opportunity

**Owns:** the shared layer plus `pages/{marketplace,projects,opportunities,network}`, `Community`,
`Mentorship`, all three dashboards, the six platform admin screens, and
`hooks/{useMentorship,useIncubation,useNetworking,useComplementors,useMarketplace,useAdmin}`.

| #   | Package                         | What it covers                                                                                  | SRS                          |
| :-- | :------------------------------ | :---------------------------------------------------------------------------------------------- | :--------------------------- |
| 1   | **Phase 0** ⚠ _blocks everyone_ | See below. Nobody forks until this merges                                                       | —                            |
| 2   | Platform hygiene                | CMS-driven navigation, autosave, dashboard next-actions, privacy notice                         | GEN-007, UX-005/006, SEC-004 |
| 3   | Mentorship                      | Shared workspace with goals and action items, scheduling, session feedback, escalation          | MEN-004/005/006/008          |
| 4   | Incubation                      | Waitlist and request-more-info, cohort and programme rollups, demo day selection, showcase page | INC-003/006/009, RES-003     |
| 5   | Community & partners            | Reactions and mentions, staged disclosure on expressions of interest, featured opportunities    | NET-002, COM-005/007         |
| 6   | Governance                      | Security and data-protection handover note                                                      | SEC-009                      |

### Two ordering constraints that are easy to miss

**Pull the privacy notice forward.** Gender-disaggregated reporting reads `profiles.gender`. Under
Kenya's Data Protection Act that is personal data requiring a notice and a lawful basis — so your
SEC-004 legally gates Andrew's ME-005. Schedule it early, not last.

**Do the CMS-driven navigation early.** It deletes `nav-config.ts` as a conflict surface, which
unblocks the handful of nav lines Andrew needs.

---

## Phase 0 — Stephen, alone, before anyone forks

Stephen — this is yours, and Andrew is blocked until it merges. The point is to **delete** the files
that make conflicts inevitable rather than write rules people will forget.

Two items already landed and are struck from the list: the five pending migrations are applied, and
`seed.sql` has been rewritten to the six-role model.

| Item                       | Why it has to be first                                                                                                                                   |
| :------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Continuous integration** | There is none. Typecheck, lint and build on every PR, plus the missing `typecheck` script. Without it you get clean merges that do not compile           |
| **One lockfile**           | Three are committed — two `package-lock.json` and a `bun.lock` — beside a stray root `package.json`. Pick npm, delete the rest, then freeze dependencies |
| **Split `YerhApp.tsx`**    | Its import block is unsorted and append-only, so every new page lands on the same lines. Becomes per-track route modules, then frozen                    |
| **Split `rows.ts`**        | Same reasoning; the blank-line domain groups already map cleanly onto the two tracks                                                                     |
| **Apply `notify()`**       | Migration `20260819096000` is written but not yet applied. Until it is, the first client-side notification fails RLS at runtime                          |

---

## Every lifecycle that exists today

All six modules plus the cross-cutting layer are working code with real tables, row-level security
and admin tooling. These run end to end right now — what each is still missing is called out
beneath it.

### Guest / public visitor · `guest_public` · ✅ complete

Browses the site, blog, events, education hub, opportunities and marketplace without an account —
**and now reads the community feed**, which was blank for logged-out visitors until the anon-access
migration landed. Registers, lands as a browse-only guest, picks one of four tracks, applies, and is
notified of the decision in-app.
_Missing:_ the decision arrives in-app only. No email.

### Youth entrepreneur · `youth_entrepreneur` · ✅ complete

Approved and onboarded with a baseline survey, enrols in courses, works lessons, passes auto-scored
quizzes, earns a certificate with a public QR verification link. Creates a venture, gets it
approved, publishes listings, receives inquiries without exposing personal contact details.
Registers for events, requests a mentor within an enforced capacity limit, applies to opportunities.
_Missing:_ course ratings, learning cohorts, event reminders.

### Incubation participant · _a pathway state_ · ✅ complete

Not a separate login — the same entrepreneur on a virtual-incubation mentorship pathway. All **eight
SRS stages are seeded**, from onboarding through problem validation, business model, product, market
access, financial readiness and pitch, to graduation and the incubation certificate.
_Missing:_ waitlist, cohort-level rollups, demo day selection.

### Mentor · `mentor` · ✅ complete

Applies, is vetted, appears in a filterable directory, accepts requests within an enforced capacity
ceiling, logs sessions — and **can now validate milestone submissions**, which gates the
participant's certificate. That permission had been granted since day one but the row-level policy
blocked every write, so it was decorative until recently.
_Missing:_ shared workspace with goals and documents, scheduling, mutual session feedback,
escalation route.

### Complementor · `complementor` · ✅ complete

Applies as **Investor or Partner** — separate front-end entities, one role, distinguished by
`complementor_type`. Approval now builds the organisation profile straight from the application
answers, so there is no retyping and no second approval queue. Publishes opportunities, discovers
ventures, shortlists and awards from one queue with every outcome tracked.
_Missing:_ staged disclosure on expressions of interest, featured opportunities.

### Content manager · `content_manager` · ✅ complete

Publishes blog and news, banners, announcements, FAQs, testimonials, contact and social details and
page hero images — each with a live preview. Runs events, works the unified approvals queue,
moderates reported content, views participation dashboards. **No longer controls courses, quiz
answers or pass marks**; that moved to admin.
_Missing:_ certificate templates and email templates have no interface.

### Platform administrator · `platform_admin` · ✅ complete

Manages users, roles, suspensions and recovery; gates everything publishable through one approvals
queue; owns course authoring and assessment; watches participation, progress, certificates,
attendance, matches and outcomes; and every approval, publication, certificate and role change is
written to an audit trail with actor, action, entity and timestamp.
_Missing:_ export filters, certificate numbering and signatory configuration.

---

## How the finished system operates

One entry point, one approval gate, five journeys, and every outcome converging on the reporting
layer the grant is measured by. The dashed lines are what your two tracks add.

```mermaid
flowchart TD
    V["Public visitor<br/>browses, reads the feed"] --> R["Registers<br/>lands as guest_public"]
    R --> AP["Applies for a role<br/>founder / mentor / investor / partner"]
    AP --> GATE{"Admin review<br/>one approvals queue"}

    GATE -->|founder| E["Youth entrepreneur"]
    GATE -->|mentor| M["Mentor"]
    GATE -->|investor / partner| C["Complementor<br/>profile built from the application"]

    E --> J1["J1 Learn<br/>enrol, lessons, quiz, survey"]
    E --> J2["J2 Marketplace<br/>venture, listing, inquiries"]
    E --> J3["J3 Incubation<br/>8 staged milestones"]
    E --> J5["J5 Events<br/>register, attend, feedback"]

    M --> J3
    C --> J4["J4 Opportunities<br/>publish, shortlist, award"]
    E --> J4

    J1 --> CERT["Certificate<br/>PDF + public QR verification"]
    J3 --> CERT
    J5 --> CERT

    J2 --> ME["M&E reporting layer<br/>participation, gender, outcomes"]
    J4 --> ME
    CERT --> ME
    ME --> EXPORT["Grant reporting<br/>CSV and PDF, filtered"]

    NOTIF["notify() to notifications"] -.-> INBOX["In-app inbox"]
    NOTIF -.-> MAIL["Email outbox<br/>scheduled delivery"]
    GATE -.-> NOTIF
    J3 -.-> NOTIF
    J4 -.-> NOTIF
    J5 -.-> NOTIF
```

### The five journeys, end to end

New steps your tracks add are in **bold**.

| Journey            | Complete flow once both tracks land                                                                                                                                                                                    | Closed by        |
| :----------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------- |
| **J1** Learner     | Register → profile → baseline survey → enrol → lessons → pass quiz → **rate the course** → post-survey → certificate → **appears in a gender-disaggregated report that counts correctly**                              | Andrew           |
| **J2** Marketplace | Register → venture profile → listing → admin approves → public → inquiry or click-through → analytics update → **featured on the showcase**                                                                            | Stephen          |
| **J3** Incubation  | Apply → **admitted, waitlisted or asked for more** → mentor assigned → **shared workspace with goals and documents** → milestones submitted → mentor validates → final pitch → certificate → **selected for demo day** | Stephen + Andrew |
| **J4** Opportunity | Complementor registers → approved → publishes → entrepreneurs apply → **sensitive detail withheld until the founder agrees** → shortlist and award → outcomes recorded for reporting                                   | Stephen          |
| **J5** Workshop    | Register → **reminder email** → attend → **QR check-in** → feedback → resources → certificate if eligible → attendance in the M&E report                                                                               | Andrew           |

### The one seam between your tracks

J3 is Stephen's journey but ends in Andrew's certificate. That seam is already an API and already
works: `issue_incubation_certificate(p_venture_id, p_program_id)` exists, so Stephen calls it rather
than writing to `certificates` directly.

Agree between you to freeze three things for the round — the RPC signature, the `["certificates"]`
query key, and the `incubation_programs.{id,title}` pair the certificate titles read — and neither
of you needs to touch the other's code.

---

## The file-ownership contract

After Phase 0, **neither of you touches** `YerhApp.tsx`, `rows.ts`, `nav-config.ts`,
`database.types.ts`, `auth-context.tsx` or `config/roles.ts`. You each edit only your own track's
module.

If you need something changed in a frozen file, **raise it rather than editing it** — it is a
two-minute change for whoever owns it and a two-hour merge for whoever does not.

| File                   | Rule                                                                                                                                                                                         |
| :--------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `database.types.ts`    | **Never merged — regenerated.** Only Stephen, only on the integration branch, only after both sets of migrations are applied. Mid-wave each of you types new tables in your own interim file |
| `supabase/migrations/` | Never conflicts as files, but can as an ordering. Timestamp is real authoring time; never edit an applied migration; push to staging only from the integration branch after merge            |
| `supabase/seed/`       | Each owns their own demo data file; permissions and roles are frozen                                                                                                                         |
| `useMe.ts`             | Andrew's. New metrics arrive via a migration, not a TypeScript edit                                                                                                                          |
| `useAdmin.ts`          | Stephen's. The approval entity union is frozen in Phase 0 to cover both tracks                                                                                                               |
| Lockfile               | One survives. Resolution is `npm install`, never a hand-merge. No dependency changes after the fork                                                                                          |

**Accessibility cannot be one person's ticket.** It sweeps every page, so giving it to either of you
guarantees edits in the other's tree. Split it by file ownership against a shared checklist you
agree during Phase 0. The same applies to any future audit-shaped requirement.

---

## What you depend on, and what gates you

These are being arranged for you rather than by you, but two sit directly on your critical path — so
raise them early rather than discovering them mid-sprint.

- **A staging project.** Point your `.env` at staging. Neither of you should be developing against production.
- **Scheduler extensions** (`pg_cron`, `pg_net`). **Andrew** — these gate your event reminders, and therefore J5. Only an account admin can enable them, so confirm they are on before you start that package.
- **The email provider account and API key**, stored as a Supabase secret rather than a client-side variable. **Andrew** — you need this before the messaging platform.
- **A database dump** before further schema changes. The project is on the free tier, which has no automatic backups.
- **Branch protection with required checks.** Until this is enabled, the file-ownership contract above is honour-system rather than enforced — so hold each other to it.

### One defect worth understanding before you start

**Grant figures silently under-report.** The M&E dashboard counts rows in JavaScript across nine
tables, and the API caps how many rows it returns — so past a thousand records the numbers are
simply wrong, with no error and no slowdown. On a donor-funded programme this is the most dangerous
defect in the codebase. **Andrew** — that is why it is the first item on your list rather than
buried inside the reporting package.

---

_Assessed against the YERH Requirements Specification v1.0. Journey identifiers refer to Appendix A._
_KCA University · IIED Directorate — confidential working document._
