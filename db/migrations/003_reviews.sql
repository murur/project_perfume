create table sillage.reviews (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references sillage.users(id) on delete cascade,
    product_id uuid not null references sillage.products(id),
    rating smallint not null check (rating between 1 and 5),
    body text not null check (char_length(btrim(body)) between 10 and 1000),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (user_id, product_id)
);

create index reviews_recent_idx on sillage.reviews (created_at desc, id desc);
create index reviews_product_recent_idx on sillage.reviews (product_id, created_at desc, id desc);

revoke all on sillage.reviews from public;
