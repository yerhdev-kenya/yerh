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

## Outbound email (SMTP)

Auth emails (signup confirmation, password reset, email change) are sent by
GoTrue using the SMTP block in `config.toml`:

- host `cs1.hpcnoc.com`, port `465` (implicit SSL), user `info@yerh.org`
- password comes from the `SMTP_PASS` environment variable / project secret
- signup email confirmation is enabled (`auth.email.enable_confirmations = true`)

On the hosted project, mirror this under Authentication -> Emails -> SMTP
Settings, then set the sender to `info@yerh.org` / "YERH".

In-app notifications fan out to `public.email_outbox` (migration
`20260824190000_email_outbox.sql`). The `send-emails` Edge Function drains that
queue over the same SMTP account:

```
supabase functions deploy send-emails
supabase secrets set SMTP_HOST=cs1.hpcnoc.com SMTP_PORT=465 SMTP_USER=info@yerh.org SMTP_PASS='...' SMTP_FROM_NAME=YERH SITE_URL=https://yerh.co.ke
```

Then invoke it on a schedule (pg_cron + pg_net, or any external cron) every
minute. Rows retry up to 5 attempts before being marked `failed`.

## Draining queued notification emails automatically

Migration `20260901070000_email_outbox_cron.sql` schedules `public.drain_email_outbox()`
via pg_cron every minute; it calls the `send-emails` Edge Function only when rows are due,
and requeues sends stuck in `sending` for more than 10 minutes.

One-time setup in the SQL editor of the hosted project:

```sql
select vault.create_secret('https://<project-ref>.supabase.co', 'project_url');
select vault.create_secret('<service-role-key>', 'service_role_key');
```

Rotate later with `vault.update_secret`. Check the schedule with
`select * from cron.job where jobname = 'drain-email-outbox';` and recent runs with
`select * from cron.job_run_details order by start_time desc limit 10;`.
