begin;
create table public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid unique not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  token_hash text unique,
  expires_at timestamptz not null,
  status text not null default 'invited' check(status in ('invited','pending','approved','rejected')),
  rating smallint check(rating between 1 and 5),
  body text check(char_length(body) between 3 and 1200),
  photo text check(length(photo) <= 500000),
  has_photo boolean generated always as (photo is not null) stored,
  submitted_at timestamptz,
  check(case when status='invited' then token_hash is not null and rating is null and body is null
    else token_hash is null and rating is not null and body is not null and submitted_at is not null end)
);
alter table public.product_reviews enable row level security;
revoke all on public.product_reviews from public, anon, authenticated;
grant select, insert, update, delete on public.product_reviews to service_role;
create index reviews_product_status on public.product_reviews(product_id,status,submitted_at desc);
commit;
