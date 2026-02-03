# @cellar/db

PostgreSQL schema and migrations for Cellar MVP (KAN-16).

## Tables

- **users** – id, email (unique), password_hash, timestamps
- **connections** – user_id (FK), provider, access_token_encrypted, cursor, status, timestamps
- **accounts** – connection_id (FK), provider_account_id, name, type, mask; unique (connection_id, provider_account_id)
- **transactions** – account_id (FK), provider_transaction_id, date_posted, amount, name, category, raw_data (JSONB), hash; unique (account_id, provider_transaction_id)
- **workbooks** – user_id (FK, unique), drive_item_id, template_version, last_written_at, ms_refresh_token_encrypted, timestamps
- **sync_runs** – user_id (FK), started_at, finished_at, status, added_count, modified_count, error_log, timestamps

Token fields are named for encrypted-at-rest storage (actual encryption is a separate concern).

## Commands

From repo root (recommended; uses root `.env` when you run from `packages/db`):

```bash
pnpm run migrate:up      # apply all pending migrations
pnpm run migrate:down    # rollback one migration
pnpm run db:sanity-check # verify transaction dedupe constraint
```

From `packages/db` (ensure `DATABASE_URL` is set, e.g. from `../../.env`):

```bash
pnpm run migrate:up
pnpm run migrate:down
node scripts/sanity-check-dedup.js
```

## Local dev

- With Postgres in Docker: use `DATABASE_URL` with host `postgres` when running inside the compose network, or `localhost` when running migrations from your host.
- Migrations load `../../.env` when run from `packages/db`; set `DATABASE_URL` there (e.g. `postgresql://cellar:cellar_password@localhost:5432/cellar` for host-side runs).
