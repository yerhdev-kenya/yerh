# Supabase

npm scripts wrapping the Supabase CLI (`npx supabase ...` under the hood — no global install required).

| Script | Runs | Targets | What it does |
| :--- | :--- | :--- | :--- |
| `npm run db:push` | `supabase db push` | Remote (linked project) | Applies any migrations in `supabase/migrations/` not yet recorded on the remote's migration history. Use this after adding a new migration file. |
| `npm run db:reset` | `supabase db reset` | Local only | Recreates the local Docker Postgres from scratch, replays every migration in `supabase/migrations/`, then applies `supabase/seed.sql`. Never touches the remote project. |
| `npm run db:seed` | `supabase seed --local` | Local only | Re-runs `supabase/seed.sql` against the local database without a full reset. |
| `npm run db:seed:remote` | `supabase seed --linked` | Remote (linked project) | Re-runs `supabase/seed.sql` against the remote linked project. Use this to push updated seed data (e.g. new roles/permissions) live. |

`seed.sql` uses `ON CONFLICT DO NOTHING` throughout, so re-running either seed script is safe/idempotent.

## Notes

- **Editing an already-applied migration file in place will not re-apply it.** `db push` only runs migrations whose timestamp isn't already recorded on the target database — once a migration has shipped, add a new migration file for further changes instead of editing an old one.
- This project is already linked to a remote Supabase project (`supabase/.temp/project-ref`). `supabase link --project-ref <ref>` only needs to be re-run if you're setting up against a different project.
- The local Docker stack (`supabase start` / `supabase stop`) is independent of what the app talks to — that's controlled entirely by `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` in `.env`.
