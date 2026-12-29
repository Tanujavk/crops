-- Run once in Supabase: SQL Editor > New query > Run. Safe to run again.
create table if not exists admins(user_id uuid primary key references auth.users on delete cascade);
create table if not exists crops(id bigint generated always as identity primary key,name_en text not null unique,name_kn text not null,category text not null,unit text not null default 'quintal',active boolean not null default true);
create table if not exists markets(id bigint generated always as identity primary key,name_en text not null unique,name_kn text not null,district_en text not null,district_kn text not null,taluk text not null,address text,active boolean not null default true);
create table if not exists prices(id bigint generated always as identity primary key,crop_id bigint not null references crops,market_id bigint not null references markets,min_price numeric not null check(min_price>=0),modal_price numeric not null,max_price numeric not null,price_date date not null,updated_at timestamptz not null default now(),unique(crop_id,market_id,price_date),check(min_price<=modal_price and modal_price<=max_price));
create or replace function is_admin() returns boolean language sql stable security definer set search_path=public as $$select exists(select 1 from admins where user_id=auth.uid())$$;
create or replace function touch() returns trigger language plpgsql as $$begin new.updated_at=now();return new;end$$;
drop trigger if exists touch on prices;
create trigger touch before update on prices for each row execute function touch();
alter table admins enable row level security;
do $$ declare t text; begin foreach t in array array['crops','markets','prices'] loop
 execute format('alter table %I enable row level security',t);
 execute format('drop policy if exists read on %I',t);
 execute format('create policy read on %I for select using (true)',t);
 execute format('drop policy if exists write on %I',t);
 execute format('create policy write on %I for all to authenticated using (is_admin()) with check (is_admin())',t);
 execute format('grant select on %I to anon,authenticated',t);
 execute format('grant insert,update,delete on %I to authenticated',t);
end loop; end $$;
create or replace view latest_prices with (security_invoker=true) as
select distinct on (p.crop_id,p.market_id) p.*,c.name_en crop_en,c.name_kn crop_kn,c.unit,m.name_en market_en,m.name_kn market_kn,m.district_en,m.district_kn,m.taluk
from prices p join crops c on c.id=p.crop_id and c.active join markets m on m.id=p.market_id and m.active
order by p.crop_id,p.market_id,p.price_date desc;
grant select on latest_prices to anon,authenticated;
-- Starter names only. No prices are invented.
insert into crops(name_en,name_kn,category) values ('Onion','ಈರುಳ್ಳಿ','Vegetable'),('Potato','ಆಲೂಗಡ್ಡೆ','Vegetable'),('Tomato','ಟೊಮೆಟೊ','Vegetable'),('Maize','ಮೆಕ್ಕೆಜೋಳ','Cereal'),('Jowar','ಜೋಳ','Cereal') on conflict do nothing;
insert into markets(name_en,name_kn,district_en,district_kn,taluk) values ('Belagavi APMC','ಬೆಳಗಾವಿ ಎಪಿಎಂಸಿ','Belagavi','ಬೆಳಗಾವಿ','Belagavi'),('Gokak APMC','ಗೋಕಾಕ ಎಪಿಎಂಸಿ','Belagavi','ಬೆಳಗಾವಿ','Gokak'),('Bailhongal APMC','ಬೈಲಹೊಂಗಲ ಎಪಿಎಂಸಿ','Belagavi','ಬೆಳಗಾವಿ','Bailhongal') on conflict do nothing;
-- AFTER creating your user in Authentication > Users, run this with your email:
-- insert into admins select id from auth.users where email='you@example.com';
