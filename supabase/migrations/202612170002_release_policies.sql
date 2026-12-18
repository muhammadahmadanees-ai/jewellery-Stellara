-- Separate gated cutover. Apply only after legacy receipt copy and admin verification.
begin;
do $$ begin
 if not exists(select 1 from public.stellara_admins) then raise exception 'Provision administrators first'; end if;
 if exists(select 1 from public.orders where message like '%Payment Receipt: %' and receipt_key is null)
 then raise exception 'Reconcile historical receipts first'; end if;
end $$;
create or replace function public.is_stellara_admin() returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.stellara_admins where user_id=(select auth.uid()))
$$;
revoke all on function public.is_stellara_admin() from public;
grant execute on function public.is_stellara_admin() to anon,authenticated;
alter table public.orders enable row level security;
alter table public.products enable row level security;
alter table public.collections enable row level security;
-- Restrictive policies intersect the existing permissions. Keep contact and sample forms.
create policy stellara_orders_read on public.orders as restrictive for select to authenticated,anon
 using ((select public.is_stellara_admin()));
create policy stellara_orders_write on public.orders as restrictive for insert to authenticated,anon
 with check ((select public.is_stellara_admin()) or
  (type in ('General Inquiry','Sample Request') and status='new' and receipt_key is null));
create policy stellara_orders_edit on public.orders as restrictive for update to authenticated,anon
 using ((select public.is_stellara_admin())) with check ((select public.is_stellara_admin()));
create policy stellara_orders_remove on public.orders as restrictive for delete to authenticated,anon
 using ((select public.is_stellara_admin()));
do $$ declare rel text;
begin
 foreach rel in array array['products','collections'] loop
  execute format('create policy admin_insert on public.%I as restrictive for insert to anon,authenticated with check ((select public.is_stellara_admin()))',rel);
  execute format('create policy admin_update on public.%I as restrictive for update to anon,authenticated using ((select public.is_stellara_admin())) with check ((select public.is_stellara_admin()))',rel);
  execute format('create policy admin_delete on public.%I as restrictive for delete to anon,authenticated using ((select public.is_stellara_admin()))',rel);
 end loop;
end $$;
-- No new legacy receipt uploads or direct derivative writes.
create policy stellara_catalogue_writes on storage.objects as restrictive for insert to anon,authenticated
 with check (bucket_id <> 'stellara-variants' and (bucket_id <> 'images' or
  (split_part(name,'/',1) in ('products','collections') and (select public.is_stellara_admin()))));
create policy stellara_catalogue_edits on storage.objects as restrictive for update to anon,authenticated
 using (bucket_id <> 'stellara-variants' and (bucket_id <> 'images' or
  (split_part(name,'/',1) in ('products','collections') and (select public.is_stellara_admin()))))
 with check (bucket_id <> 'stellara-variants' and (bucket_id <> 'images' or
  (split_part(name,'/',1) in ('products','collections') and (select public.is_stellara_admin()))));
create policy stellara_catalogue_removals on storage.objects as restrictive for delete to anon,authenticated
 using (bucket_id <> 'stellara-variants' and (bucket_id <> 'images' or
  (split_part(name,'/',1) in ('products','collections') and (select public.is_stellara_admin()))));
create policy stellara_legacy_list on storage.objects as restrictive for select to anon,authenticated
 using (bucket_id <> 'images' or split_part(name,'/',1)<>'receipts');
-- Public object delivery bypasses listing controls. Historical public URLs need a separate cutover.
commit;
