# Supabase

npm scripts wrapping the Supabase CLI (`npx supabase ...` under the hood — no global install required).

| Script                   | Runs                     | Targets                 | What it does                                                                                                                                                             |
| :----------------------- | :----------------------- | :---------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run db:push`        | `supabase db push`       | Remote (linked project) | Applies any migrations in `supabase/migrations/` not yet recorded on the remote's migration history. Use this after adding a new migration file.                         |
| `npm run db:reset`       | `supabase db reset`      | Local only              | Recreates the local Docker Postgres from scratch, replays every migration in `supabase/migrations/`, then applies `supabase/seed.sql`. Never touches the remote project. |
| `npm run db:seed`        | `supabase seed --local`  | Local only              | Re-runs `supabase/seed.sql` against the local database without a full reset.                                                                                             |
| `npm run db:seed:remote` | `supabase seed --linked` | Remote (linked project) | Re-runs `supabase/seed.sql` against the remote linked project. Use this to push updated seed data (e.g. new roles/permissions) live.                                     |

`seed.sql` uses `ON CONFLICT DO NOTHING` throughout, so re-running either seed script is safe/idempotent.

## Notes

- **Editing an already-applied migration file in place will not re-apply it.** `db push` only runs migrations whose timestamp isn't already recorded on the target database — once a migration has shipped, add a new migration file for further changes instead of editing an old one.
- **This project is NOT currently linked.** `supabase/.temp/project-ref` does not exist, so `db push` fails with `LegacyProjectNotLinkedError` until someone runs `npx supabase link --project-ref <ref>`. The direct host resolves IPv6-only, so on an IPv4 network use the SQL Editor in the dashboard instead — it needs no CLI link and no database password.
- **`seed.sql` is stale.** It still encodes the retired 9-role model: no `content_manager`, no `cms:manage`, and it re-inserts the four roles migration `20260819090000` deletes. Because `db reset` runs migrations _then_ the seed, a local reset produces a database that does not match production. Fix this before relying on `db:reset`, and do not run `db:seed:remote` against production until it is fixed.
- The local Docker stack (`supabase start` / `supabase stop`) is independent of what the app talks to — that's controlled entirely by `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` in `.env`.
