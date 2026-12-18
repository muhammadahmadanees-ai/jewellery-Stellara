-- Staging prerequisite: reconcile product stock column and client_products view with live schema.
begin;
alter table public.products add column if not exists stock integer check(stock>=0);
create table public.checkout_attempts(
  id uuid primary key, payload_hash text not null, created_at timestamptz default now()
);
alter table public.checkout_attempts enable row level security;
revoke all on public.checkout_attempts from anon,authenticated;
grant select,insert on public.checkout_attempts to service_role;
create function public.stellara_checkout(attempt uuid, lines jsonb, expected numeric, delivery numeric)
returns boolean language plpgsql security invoker set search_path='' as $$
declare
  new_order uuid; line jsonb; p public.products%rowtype; n int; total numeric:=delivery;
  variant_data jsonb; colour text; remaining int; fingerprint text:=md5(lines::text);
begin
  if jsonb_array_length(lines) not between 1 and 100 then raise exception 'Invalid basket'; end if;
  insert into public.checkout_attempts(id,payload_hash) values(attempt,fingerprint) on conflict do nothing;
  if not found then
    if exists(select 1 from public.checkout_attempts where id=attempt and payload_hash=fingerprint) then return false; end if;
    raise exception 'Mismatched retry';
  end if;
  for line in select value from jsonb_array_elements(lines) order by value->>'product_id' loop
    n:=(line->>'quantity')::integer;
    select * into strict p from public.products where id=(line->>'product_id')::uuid for update;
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
    insert into public.orders(product_id,name,email,phone,collection,tile,quantity,address,city,message,type,status)
      values(p.id,line->>'name',line->>'email',line->>'phone',line->>'collection',
      p.name||coalesce(' ('||nullif(line->>'selection','')||')',''),n::text,line->>'address',
      line->>'city',line->>'message',line->>'type','new') returning id into new_order;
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
revoke all on function public.stellara_checkout(uuid,jsonb,numeric,numeric) from public,anon,authenticated;
grant execute on function public.stellara_checkout(uuid,jsonb,numeric,numeric) to service_role;
commit;
