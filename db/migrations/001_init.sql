create schema if not exists sillage;
revoke all on schema sillage from public;

create table sillage.users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email)),
  name text not null check (char_length(name) between 1 and 60),
  password_hash text not null,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

create table sillage.sessions (
  token_hash text primary key,
  user_id uuid not null references sillage.users(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index sessions_user_idx on sillage.sessions(user_id);
create index sessions_expiry_idx on sillage.sessions(expires_at);

create table sillage.fragrance_families (
  slug text primary key,
  name text not null
);

create table sillage.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  family_slug text not null references sillage.fragrance_families(slug),
  brand text not null,
  name text not null,
  description text not null default '',
  volume_ml integer not null check (volume_ml > 0),
  price_krw integer not null check (price_krw > 0),
  stock integer not null default 0 check (stock >= 0),
  top_notes text[] not null default '{}',
  middle_notes text[] not null default '{}',
  base_notes text[] not null default '{}',
  seasons text[] not null default '{}',
  longevity text,
  image_url text,
  source_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index products_family_idx on sillage.products(family_slug);

create table sillage.cart_items (
  user_id uuid not null references sillage.users(id) on delete cascade,
  product_id uuid not null references sillage.products(id),
  quantity integer not null check (quantity between 1 and 10),
  primary key (user_id, product_id)
);

create table sillage.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references sillage.users(id),
  checkout_key uuid not null,
  status text not null default 'paid'
    check (status in ('paid', 'preparing', 'shipped', 'delivered')),
  total_krw integer not null check (total_krw > 0),
  created_at timestamptz not null default now(),
  unique (user_id, checkout_key)
);

create index orders_owner_date_idx on sillage.orders(user_id, created_at desc);

create table sillage.order_items (
  order_id uuid not null references sillage.orders(id),
  product_id uuid not null references sillage.products(id),
  product_name text not null,
  volume_ml integer not null check (volume_ml > 0),
  unit_price_krw integer not null check (unit_price_krw > 0),
  quantity integer not null check (quantity between 1 and 10),
  primary key (order_id, product_id)
);
