-- Review on staging. Service role only. Originals have no public read policy.
begin;
-- Provision buckets through the Storage API before running this migration.
do $$ begin
if not exists(select 1 from storage.buckets where id='stellara-originals' and not public) or not exists(select 1 from storage.buckets where id='stellara-variants' and public) then raise exception 'Unsafe original bucket'; end if;
end $$;
create table if not exists public.image_assets (
 hash text primary key check(hash ~ '^[a-f0-9]{64}$'), width int, height int, bytes bigint,
 created_at timestamptz default now(), published_url text
);
create table if not exists public.image_variants (
 hash text references public.image_assets, slot int, format text, width int, height int,
 bytes bigint, checksum text, path text unique, primary key(hash,slot,format)
);
create table if not exists public.image_processing_jobs (
 hash text primary key references public.image_assets, state text default 'queued'
 check(state in ('queued','active','ready','failed')), attempts int default 0,
 available_at timestamptz default now(), token uuid, last_error text
);
alter table public.image_assets enable row level security;
alter table public.image_variants enable row level security;
alter table public.image_processing_jobs enable row level security;
revoke all on public.image_assets,public.image_variants,public.image_processing_jobs from public,anon,authenticated;
grant select,insert,update on public.image_assets,public.image_variants,public.image_processing_jobs to service_role;
create index if not exists image_queue_due on public.image_processing_jobs(available_at) where state in ('queued','active');
create index if not exists product_collection_sort on public.products(collection_id,"order");
create index if not exists order_created_desc on public.orders(created_at desc);
create function public.claim_image() returns setof public.image_processing_jobs
language sql set search_path='' as $$
 update public.image_processing_jobs set state='active', attempts=attempts+1,token=gen_random_uuid(),
 available_at=now()+interval '15 minutes' where hash=(
 select hash from public.image_processing_jobs where state in ('queued','active') and available_at<=now()
 order by available_at for update skip locked limit 1) returning *;
$$;
revoke all on function public.claim_image() from public,anon,authenticated;
grant execute on function public.claim_image() to service_role;
commit;
