create table public.indexnow_sync_state (
  source text primary key,
  snapshot jsonb,
  lease uuid,
  available_at timestamptz not null default now(),
  last_checked_at timestamptz,
  last_submitted_at timestamptz,
  last_http_status integer,
  last_batch_size integer
);
alter table public.indexnow_sync_state enable row level security;
revoke all on public.indexnow_sync_state from public, anon, authenticated, service_role;
grant select, update on public.indexnow_sync_state to service_role;
insert into public.indexnow_sync_state (source) values ('publication'), ('library');
