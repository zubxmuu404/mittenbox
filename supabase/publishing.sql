create table if not exists public.mittenbox_publications (
  id uuid primary key,
  view_hash text not null unique check (length(view_hash) = 64),
  edit_hash text not null unique check (length(edit_hash) = 64),
  expires_at timestamptz not null,
  revision integer not null check (revision >= 1),
  document jsonb not null
);

alter table public.mittenbox_publications enable row level security;
revoke all on table public.mittenbox_publications from public, anon, authenticated;
grant select, insert, update, delete on table public.mittenbox_publications to service_role;
create index if not exists mittenbox_expiration on public.mittenbox_publications (expires_at);
