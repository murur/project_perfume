alter table sillage.users
  add column phone text not null default '',
  add column address text not null default '';

alter table sillage.products add column deleted_at timestamptz;
alter table sillage.products add constraint deleted_product_is_hidden
  check (deleted_at is null or not is_active);

alter table sillage.orders
  add column shipping_name text,
  add column shipping_phone text,
  add column shipping_address text,
  drop constraint orders_status_check,
  add constraint orders_status_check
    check (status in ('paid', 'preparing', 'shipped', 'delivered', 'cancelled'));

alter table sillage.order_items add column family_slug text;
update sillage.order_items item
set family_slug = product.family_slug
from sillage.products product
where product.id = item.product_id;

create table sillage.wishlist (
  user_id uuid not null references sillage.users(id) on delete cascade,
  product_id uuid not null references sillage.products(id),
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);
revoke all on sillage.wishlist from public;

create index orders_created_at_idx on sillage.orders (created_at desc);
create index order_items_product_idx on sillage.order_items (product_id);
