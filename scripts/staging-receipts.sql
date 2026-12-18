\set ON_ERROR_STOP on
-- Disposable Supabase staging only. Provision one test administrator before running.
begin;
do $$ begin
 if current_setting('stellara.isolated',true) is distinct from 'yes' then raise exception 'Isolated test confirmation required'; end if;
 if not exists(select 1 from public.stellara_admins) then raise exception 'Test administrator missing'; end if;
 if not exists(select 1 from storage.buckets where id='stellara-receipts' and not public) then raise exception 'Missing private bucket'; end if;
end $$;
select set_config('stellara.staff',(select user_id::text from public.stellara_admins limit 1),true) is not null;
select set_config('stellara.item',gen_random_uuid()::text,true) is not null;
select set_config('stellara.collection',gen_random_uuid()::text,true) is not null;
insert into public.collections(id,name) values(current_setting('stellara.collection')::uuid,current_setting('stellara.collection'));
insert into public.products(id,name,refcode,collection_id,stock,price,discount_price)
 values(current_setting('stellara.item')::uuid,'Isolated item',current_setting('stellara.item'),current_setting('stellara.collection')::uuid,3,600,500);
set local role service_role;
do $$
declare
 item uuid:=current_setting('stellara.item')::uuid;
 attempt_id uuid:=gen_random_uuid();
 payload jsonb:=jsonb_build_array(jsonb_build_object('product_id',item,'quantity','2','name','Synthetic','email','test@example.org',
 'phone','000','address','Test','city','Test','type','Cart Order (#ABC12345)','message','Synthetic','receipt_key','payments/'||repeat('a',64)||'.png'));
begin
 begin
  update public.products set stock=null where id=item;
  perform public.stellara_private_checkout(attempt_id,payload,1100,100);
  raise exception 'Missing stock accepted';
 exception when raise_exception then if sqlerrm<>'Inventory changed' then raise; end if; end;
 begin
  perform public.stellara_private_checkout(attempt_id,payload,1000,100);
  raise exception 'Forged total accepted';
 exception when raise_exception then if sqlerrm<>'Price changed' then raise; end if; end;
 if (select stock from public.products where id=item)<>3 then raise exception 'Rollback failed'; end if;
 if public.stellara_private_checkout(attempt_id,payload,1100,100) is not true then raise exception 'No purchase'; end if;
 if public.stellara_private_checkout(attempt_id,payload,1100,100) is not false then raise exception 'Duplicate'; end if;
 begin
  perform public.stellara_private_checkout(gen_random_uuid(),payload,1100,100);
  raise exception 'Oversold';
 exception when raise_exception then if sqlerrm<>'Inventory changed' then raise; end if; end;
 if (select stock from public.products where id=item)<>1 then raise exception 'Stock changed'; end if;
 if (select selling_price from public.orders where product_id=item) is distinct from 500 then raise exception 'Incorrect price snapshot'; end if;
end $$;
reset role;
set local role anon;
do $$ begin
 if exists(select 1 from storage.objects where bucket_id='stellara-receipts') then raise exception 'Anonymous listing'; end if;
 if has_function_privilege(current_user,'public.stellara_private_checkout(uuid,jsonb,numeric,numeric)','execute') then raise exception 'Anonymous execute'; end if;
 begin
  if exists(select 1 from public.orders) then raise exception 'Anonymous read'; end if;
 exception when insufficient_privilege then null; end;
 begin
  insert into public.orders(name,email,type)values('Synthetic','test@example.org','Cart Order (#ABC12345)');
  raise exception 'Direct insert allowed';
 exception when insufficient_privilege then null; end;
end $$;
reset role;
select set_config('request.jwt.claim.sub',gen_random_uuid()::text,true) is not null;
set local role authenticated;
do $$ begin
 if public.is_stellara_admin() or exists(select 1 from public.orders) then raise exception 'Customer read'; end if;
 if exists(select 1 from storage.objects where bucket_id='stellara-receipts') then raise exception 'Customer listing'; end if;
 if has_function_privilege(current_user,'public.stellara_private_checkout(uuid,jsonb,numeric,numeric)','execute') then raise exception 'Customer execute'; end if;
end $$;
reset role;
select set_config('request.jwt.claim.sub',current_setting('stellara.staff'),true) is not null;
set local role authenticated;
do $$ begin
 if not public.is_stellara_admin() or (select count(*) from public.orders where product_id=current_setting('stellara.item')::uuid and receipt_key is not null)<>1 then raise exception 'Administrator access'; end if;
end $$;
rollback;
