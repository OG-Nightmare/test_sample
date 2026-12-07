begin;
create extension if not exists pgcrypto;
create schema if not exists private;
revoke all on schema private from public,anon,authenticated;

create table public.admin_roles(user_id uuid primary key references auth.users(id) on delete cascade,role text not null default 'admin' check(role in ('admin','owner')),mfa_required boolean not null default true,created_at timestamptz not null default now());
alter table public.admin_roles enable row level security;
revoke all on public.admin_roles from anon,authenticated;
create function public.admin_membership() returns jsonb language sql stable security definer set search_path='' as $$select jsonb_build_object('role',role,'mfa_required',mfa_required) from public.admin_roles where user_id=auth.uid()$$;
create function public.is_admin() returns boolean language sql stable security definer set search_path='' as $$select exists(select 1 from public.admin_roles where user_id=auth.uid() and (not mfa_required or auth.jwt()->>'aal'='aal2'))$$;
revoke all on function public.admin_membership(),public.is_admin() from public;
grant execute on function public.admin_membership(),public.is_admin() to authenticated;
grant execute on function public.is_admin() to anon;

create table public.motorcycles(
 id uuid primary key default gen_random_uuid(),slug text not null unique check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug)<=160),make text not null check(length(make) between 1 and 80),model text not null check(length(model) between 1 and 120),variant text not null default '',category text not null,
 year integer not null check(year between 1900 and 2100),registration_year integer check(registration_year between 1900 and 2100),cc integer not null check(cc between 0 and 5000),km integer not null check(km between 0 and 2000000),owners integer not null check(owners between 0 and 20),registration_state text not null default '',price numeric(12,2) not null default 0 check(price>=0),price_on_request boolean not null default false,
 description text not null default '' check(length(description)<=10000),condition_notes text not null default '',service_history text not null default '',documentation text not null default '',modifications text not null default '',status text not null default 'Available' check(status in ('Available','Reserved','Sold')),featured boolean not null default false,published boolean not null default false,archived boolean not null default false,created_at timestamptz not null default now(),updated_at timestamptz not null default now(),check(not archived or not published)
);
create index motorcycles_public_created on public.motorcycles(created_at desc) where published and not archived;
create index motorcycles_filters on public.motorcycles(make,category,status) where published and not archived;
create index motorcycles_price on public.motorcycles(price) where published and not archived;
create table public.motorcycle_images(id uuid primary key default gen_random_uuid(),motorcycle_id uuid not null references public.motorcycles(id) on delete cascade,url text not null,variants jsonb not null default '{}',width integer not null check(width>0),height integer not null check(height>0),position integer not null default 0,created_at timestamptz not null default now());
create index motorcycle_images_order on public.motorcycle_images(motorcycle_id,position);
create table private.image_originals(image_id uuid primary key references public.motorcycle_images(id) on delete cascade,path text not null);
create table public.business_settings(id integer primary key check(id=1),value jsonb not null check(jsonb_typeof(value)='object' and octet_length(value::text)<12000),updated_at timestamptz not null default now());
create table public.enquiries(id uuid primary key default gen_random_uuid(),request_key uuid not null unique,name text not null check(length(name) between 1 and 100),phone text not null check(length(phone) between 7 and 22),type text not null check(length(type)<=100),message text not null default '' check(length(message)<=2000),motorcycle_id uuid references public.motorcycles(id) on delete set null,status text not null default 'New' check(status in ('New','Contacted','Follow-up','Closed')),created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create index enquiries_status_created on public.enquiries(status,created_at desc);
create table public.appointments(id uuid primary key default gen_random_uuid(),enquiry_id uuid not null unique references public.enquiries(id) on delete cascade,requested_at timestamptz,status text not null default 'Requested' check(status in ('Requested','Confirmed','Completed','Cancelled')),notes text not null default '',created_at timestamptz not null default now());
create table public.inventory_activity(id bigint generated always as identity primary key,actor uuid,action text not null,motorcycle_id uuid,changed_fields text[] not null default '{}',created_at timestamptz not null default now());
create table private.request_limits(key text primary key,hits integer not null default 1,expires_at timestamptz not null);

create function private.touch_updated() returns trigger language plpgsql set search_path='' as $$begin new.updated_at=now();return new;end$$;
create trigger motorcycles_updated before update on public.motorcycles for each row execute function private.touch_updated();
create trigger settings_updated before update on public.business_settings for each row execute function private.touch_updated();
create trigger enquiries_updated before update on public.enquiries for each row execute function private.touch_updated();
create function private.audit_inventory() returns trigger language plpgsql security definer set search_path='' as $$declare fields text[];begin if TG_OP='UPDATE' then select array_agg(n.key) into fields from jsonb_each(to_jsonb(new)) n where n.value is distinct from to_jsonb(old)->n.key;end if;insert into public.inventory_activity(actor,action,motorcycle_id,changed_fields) values(auth.uid(),TG_OP,coalesce(new.id,old.id),coalesce(fields,'{}'));return coalesce(new,old);end$$;
create trigger inventory_audit after insert or update or delete on public.motorcycles for each row execute function private.audit_inventory();

alter table public.motorcycles enable row level security;
alter table public.motorcycle_images enable row level security;
alter table public.business_settings enable row level security;
alter table public.enquiries enable row level security;
alter table public.appointments enable row level security;
alter table public.inventory_activity enable row level security;
create policy published_motorcycles on public.motorcycles for select to anon,authenticated using(published and not archived);
create policy admin_motorcycles on public.motorcycles for all to authenticated using((select public.is_admin())) with check((select public.is_admin()));
create policy published_images on public.motorcycle_images for select to anon,authenticated using(exists(select 1 from public.motorcycles m where m.id=motorcycle_id and m.published and not m.archived));
create policy admin_images_read on public.motorcycle_images for select to authenticated using((select public.is_admin()));
create policy admin_images_update on public.motorcycle_images for update to authenticated using((select public.is_admin())) with check((select public.is_admin()));
create policy public_settings on public.business_settings for select to anon,authenticated using(true);
create policy admin_settings on public.business_settings for all to authenticated using((select public.is_admin())) with check((select public.is_admin()));
create policy admin_enquiries_read on public.enquiries for select to authenticated using((select public.is_admin()));
create policy admin_enquiries_update on public.enquiries for update to authenticated using((select public.is_admin())) with check((select public.is_admin()));
create policy admin_enquiries_delete on public.enquiries for delete to authenticated using((select public.is_admin()));
create policy admin_appointments on public.appointments for all to authenticated using((select public.is_admin())) with check((select public.is_admin()));
create policy admin_logs on public.inventory_activity for select to authenticated using((select public.is_admin()));
revoke all on public.motorcycles,public.motorcycle_images,public.business_settings,public.enquiries,public.appointments,public.inventory_activity from anon,authenticated;
grant select on public.motorcycles,public.motorcycle_images,public.business_settings to anon,authenticated;
grant insert,update on public.motorcycles,public.business_settings to authenticated;
grant update(position) on public.motorcycle_images to authenticated;
grant select,delete on public.enquiries to authenticated;
grant update(status) on public.enquiries to authenticated;
grant select,insert,update,delete on public.appointments to authenticated;
grant select on public.inventory_activity to authenticated;

create function public.inventory_facets() returns jsonb language sql stable security invoker set search_path='' as $$select jsonb_build_object('makes',coalesce(jsonb_agg(distinct make),'[]'),'categories',coalesce(jsonb_agg(distinct category),'[]')) from public.motorcycles where published and not archived$$;
revoke all on function public.inventory_facets() from public;
grant execute on function public.inventory_facets() to anon,authenticated;

create function public.save_motorcycle(record jsonb,image_urls text[]) returns void language plpgsql security invoker set search_path='' as $$declare m public.motorcycles;begin
 if not public.is_admin() then raise exception 'Forbidden';end if;
 m=jsonb_populate_record(null::public.motorcycles,record);
 if cardinality(image_urls)>20 then raise exception 'At most 20 photographs';end if;
 if exists(select 1 from unnest(image_urls) u where not exists(select 1 from public.motorcycle_images i where i.motorcycle_id=m.id and i.url=u)) then raise exception 'Unknown image';end if;
 insert into public.motorcycles(id,slug,make,model,variant,category,year,registration_year,cc,km,owners,registration_state,price,price_on_request,description,condition_notes,service_history,documentation,modifications,status,featured,published,archived)
 values(m.id,m.slug,m.make,m.model,m.variant,m.category,m.year,m.registration_year,m.cc,m.km,m.owners,m.registration_state,m.price,m.price_on_request,m.description,m.condition_notes,m.service_history,m.documentation,m.modifications,m.status,m.featured,m.published,m.archived)
 on conflict(id) do update set slug=excluded.slug,make=excluded.make,model=excluded.model,variant=excluded.variant,category=excluded.category,year=excluded.year,registration_year=excluded.registration_year,cc=excluded.cc,km=excluded.km,owners=excluded.owners,registration_state=excluded.registration_state,price=excluded.price,price_on_request=excluded.price_on_request,description=excluded.description,condition_notes=excluded.condition_notes,service_history=excluded.service_history,documentation=excluded.documentation,modifications=excluded.modifications,status=excluded.status,featured=excluded.featured,published=excluded.published,archived=excluded.archived;
 update public.motorcycle_images set position=array_position(image_urls,url)-1 where motorcycle_id=m.id and url=any(image_urls);
end$$;
revoke all on function public.save_motorcycle(jsonb,text[]) from public;
grant execute on function public.save_motorcycle(jsonb,text[]) to authenticated;

create function public.consume_request_limit(bucket text,maximum integer,window_seconds integer) returns boolean language plpgsql security definer set search_path='' as $$declare n integer;begin
 delete from private.request_limits where expires_at<now();
 insert into private.request_limits(key,hits,expires_at) values(bucket,1,now()+make_interval(secs=>window_seconds)) on conflict(key) do update set hits=private.request_limits.hits+1 returning hits into n;
 return n<=maximum;
end$$;
revoke all on function public.consume_request_limit(text,integer,integer) from public,anon,authenticated;
grant execute on function public.consume_request_limit(text,integer,integer) to service_role;

create function public.submit_enquiry(payload jsonb) returns void language plpgsql security definer set search_path='' as $$declare enquiry uuid;begin
 insert into public.enquiries(request_key,name,phone,type,message,motorcycle_id) values((payload->>'request_key')::uuid,payload->>'name',payload->>'phone',payload->>'type',payload->>'message',(payload->>'motorcycle_id')::uuid) on conflict(request_key) do nothing returning id into enquiry;
 if enquiry is not null and payload->>'type'='Callback / showroom appointment' then insert into public.appointments(enquiry_id) values(enquiry);end if;
end$$;
revoke all on function public.submit_enquiry(jsonb) from public,anon,authenticated;
grant execute on function public.submit_enquiry(jsonb) to service_role;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('motorcycles','motorcycles',false,12582912,array['image/webp','image/jpeg','image/png','image/avif']) on conflict(id) do nothing;
-- No client write policy: validated server uploads only. No anonymous object access.
create policy admin_storage_read on storage.objects for select to authenticated using(bucket_id='motorcycles' and (select public.is_admin()));
commit;
