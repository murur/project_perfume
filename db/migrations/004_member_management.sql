alter table sillage.users
  add column username text,
  add column status text not null default 'active'
    check (status in ('active', 'suspended', 'deleted'));

update sillage.users set username = 'member-' || replace(id::text, '-', '');
alter table sillage.users
  alter column username set default ('member-' || replace(gen_random_uuid()::text, '-', '')),
  alter column username set not null,
  add constraint users_username_unique unique (username),
  add constraint users_username_format check (username ~ '^[a-z0-9][a-z0-9_-]{2,39}$');

alter table sillage.reviews add column hidden boolean not null default false;

create table sillage.account_recovery (
  user_id uuid primary key references sillage.users(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null
);

create table sillage.recovery_limits (
  key text primary key,
  count integer not null,
  started_at timestamptz not null default now()
);
revoke all on sillage.account_recovery, sillage.recovery_limits from public;
