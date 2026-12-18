// Isolated only. Run from repo root after npm install --prefix scratch/qa-tools --ignore-scripts @electric-sql/pglite@0.6.3
import {createRequire} from 'node:module'
const {PGlite}=createRequire(import.meta.url)('../scratch/qa-tools/node_modules/@electric-sql/pglite')
import {readFileSync,readdirSync} from 'node:fs'
const db=new PGlite()
const run=async sql=>{try{await db.exec(sql)}catch(e){console.error(e.message,e.position,e.where);process.exit(1)}}
await run(`
create role anon; create role authenticated; create role service_role bypassrls;
create schema auth;create schema storage;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql as $$select current_setting('request.jwt.claim.sub',true)::uuid$$;
create table storage.buckets(id text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
insert into storage.buckets values('stellara-receipts',false,5242880,array['image/jpeg','image/png','image/webp']),('stellara-originals',false,null,null),('stellara-variants',true,null,null);
create table storage.objects(bucket_id text,name text);
insert into storage.objects values('stellara-receipts','payments/synthetic.png');
alter table storage.objects enable row level security;
create policy permissive_objects on storage.objects for all using(true);
create table collections(id uuid primary key,name text);
create table products(id uuid primary key,name text,refcode text,collection_id uuid,img text,price numeric,discount_price numeric,"order" int);
create view client_products as select * from products;
create table orders(id uuid primary key default gen_random_uuid(),selling_price numeric,product_id uuid,name text,email text,phone text,collection text,tile text,quantity text,address text,city text,message text,type text,status text,created_at timestamptz);
create function fixture_stock() returns trigger language plpgsql as $$begin
update public.products set stock=greatest(stock-new.quantity::int,0) where id=new.product_id;
return new;end$$;
create trigger tr_decrement_stock after insert on orders for each row execute function fixture_stock();
create function fixture_price() returns trigger language plpgsql as $$begin
select price into new.selling_price from public.products where id=new.product_id;
return new;end$$;
create trigger tr_snapshot_order_prices before insert on orders for each row execute function fixture_price();
create policy permissive_orders on orders for all using(true);
grant usage on schema storage,auth to anon,authenticated,service_role;
grant all on all tables in schema public,storage to anon,authenticated,service_role;
set stellara.isolated='yes';
`)
const dir='supabase/migrations/'
for(const f of readdirSync(dir).filter(x=>x.startsWith('2026')).sort()){
await run(readFileSync(dir+f,'utf8'));console.log(f)
if(f.includes('private_receipts'))await run('insert into auth.users values(gen_random_uuid());insert into stellara_admins select id from auth.users')
}
await run(readFileSync('scripts/staging-receipts.sql','utf8').split('\n').slice(1).join('\n'))
console.log('role and transaction assertions passed')
await db.close()
