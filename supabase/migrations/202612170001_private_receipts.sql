-- Staging only until separately approved. Requires checkout_attempts and reconciled stock.
-- Provision verified admin UUIDs via the service role before enabling restrictive policies.
begin;
-- Provision buckets through the Storage API before running this migration.
do $$ begin
 if not exists(select 1 from storage.buckets where id='stellara-receipts' and public=false
    and file_size_limit=5242880 and allowed_mime_types=array['image/jpeg','image/png','image/webp'])
 then raise exception 'Check receipt bucket settings'; end if;
end $$;
create table if not exists public.stellara_admins(
 user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.stellara_admins enable row level security;
revoke all on public.stellara_admins from public,anon,authenticated;
grant select,insert,delete on public.stellara_admins to service_role;
alter table public.orders add column if not exists receipt_key text
 check(receipt_key is null or receipt_key ~ '^(payments|legacy)/[a-f0-9]{64}\.(jpeg|png|webp)$');
create index if not exists order_receipt_lookup on public.orders(receipt_key) where receipt_key is not null;
-- Storage API access is server only, even in the presence of broad permissive policies.
create policy stellara_private_objects on storage.objects as restrictive for all to anon,authenticated
 using (bucket_id not in ('stellara-receipts','stellara-originals'))
 with check (bucket_id not in ('stellara-receipts','stellara-originals'));

-- Retain existing visibility filters and column order when adding the missing stock field.
do $$
declare view_sql text;
begin
 if not exists(select 1 from information_schema.columns where table_schema='public' and table_name='client_products' and column_name='stock') then
   view_sql:=rtrim(pg_get_viewdef('public.client_products'::regclass),E' \t\n\r;');
   execute format('create or replace view public.client_products with (security_invoker=true) as select catalogue.*, p.stock from (%s) catalogue join public.products p on p.id=catalogue.id',view_sql);
 end if;
end $$;
create function public.stellara_private_checkout(attempt uuid, lines jsonb, expected numeric, delivery numeric)
returns boolean language plpgsql security invoker set search_path='' as $$
declare
  new_order uuid; line jsonb; p public.products%rowtype; n int; total numeric:=delivery;
  variant_data jsonb; colour text; remaining int; fingerprint text:=encode(sha256(convert_to(jsonb_build_array(lines,expected,delivery)::text,'UTF8')),'hex');
begin
  if attempt is null or expected is null or delivery is null or delivery<0 or jsonb_typeof(lines) is distinct from 'array'
    or (lines->0->>'receipt_key') is null then raise exception 'Invalid checkout'; end if;
  if jsonb_array_length(lines) not between 1 and 100 then raise exception 'Invalid basket'; end if;
  insert into public.checkout_attempts(id,payload_hash) values(attempt,fingerprint) on conflict do nothing;
  if not found then
    if exists(select 1 from public.checkout_attempts where id=attempt and payload_hash=fingerprint) then return false; end if;
    raise exception 'Mismatched retry';
  end if;
  for line in select value from jsonb_array_elements(lines) order by value->>'product_id' loop
    if (line->>'receipt_key') is distinct from (lines->0->>'receipt_key') or
       (line->>'receipt_key') !~ '^payments/[a-f0-9]{64}\.(jpeg|png|webp)$' then raise exception 'Invalid receipt'; end if;
    n:=(line->>'quantity')::integer;
    select * into strict p from public.products where id=(line->>'product_id')::uuid for update;
    if not exists (select 1 from public.client_products where id=p.id) then raise exception 'Unavailable'; end if;
    if n is null or n<1 or n>999 or p.stock is null or p.stock<n then raise exception 'Inventory changed'; end if;
    if p.price is null or p.price<=0 or p.discount_price<0 or p.discount_price>p.price then
      raise exception 'Invalid catalogue price';
    end if;
    total:=total+n*coalesce(nullif(p.discount_price,0),p.price);
    variant_data:=null;
    if left(ltrim(p.img),1)='{' then
      variant_data:=p.img::jsonb;
      colour:=line->>'colour';
      if coalesce(variant_data->'colors','{}'::jsonb)<>'{}'::jsonb and
         (colour is null or not ((variant_data->'colors') ? colour)) then raise exception 'Invalid colour'; end if;
      remaining:=(variant_data->'colorStock'->>colour)::int;
      if remaining is not null then
        if n>remaining then raise exception 'Insufficient colour stock'; end if;
        variant_data:=jsonb_set(variant_data,array['colorStock',colour],to_jsonb(remaining-n));
      end if;
    end if;
    insert into public.orders(product_id,name,email,phone,collection,tile,quantity,address,city,message,type,status,receipt_key)
      values(p.id,line->>'name',line->>'email',line->>'phone',line->>'collection',
      p.name||coalesce(' ('||nullif(line->>'selection','')||')',''),n::text,line->>'address',
      line->>'city',line->>'message',line->>'type','new',line->>'receipt_key') returning id into new_order;
    -- tr_decrement_stock is the only writer of the product balance.
    if (select stock from public.products where id=p.id) is distinct from p.stock-n then
      raise exception 'Inventory trigger mismatch';
    end if;
    if remaining is not null and variant_data is not null then
      update public.products set img=variant_data::text where id=p.id;
    end if;
    update public.orders set selling_price=coalesce(nullif(p.discount_price,0),p.price) where id=new_order;
  end loop;
  if total is distinct from expected then raise exception 'Price changed'; end if;
  return true;
end $$;
revoke all on function public.stellara_private_checkout(uuid,jsonb,numeric,numeric) from public,anon,authenticated;
grant execute on function public.stellara_private_checkout(uuid,jsonb,numeric,numeric) to service_role;
commit;
