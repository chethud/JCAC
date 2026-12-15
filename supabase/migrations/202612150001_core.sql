create table public.profiles(id uuid primary key references auth.users on delete cascade,admin boolean default false);
alter table profiles enable row level security;
revoke all on profiles from anon,authenticated;
create function public.is_admin() returns boolean language sql stable security definer set search_path='' as $$select exists(select from public.profiles where id=auth.uid() and admin)$$;
create table audit_logs(id uuid primary key default gen_random_uuid(),actor uuid,relation text,operation text,record_id uuid,created_at timestamptz default now());
alter table audit_logs enable row level security;
create policy audit on audit_logs for select to authenticated using(is_admin());
create function public.track() returns trigger language plpgsql security definer set search_path='' as $$
begin
insert into public.audit_logs(actor,relation,operation,record_id) values(auth.uid(),tg_table_name,tg_op,coalesce(new.id,old.id));
if tg_op='DELETE' then return old; end if;
new.updated_at=now();return new;
end $$;
do $$
declare t text;
begin
foreach t in array string_to_array('site_settings pages hero_slides announcements event_categories events courses faculty course_faculty course_schedules workshops festivals venues gallery_albums gallery_images testimonials media_assets event_registrations course_enquiries venue_enquiries contact_enquiries volunteer_applications newsletter_subscribers',' ') loop
execute format('create table %I(id uuid primary key default gen_random_uuid(),slug text unique not null default gen_random_uuid()::text check(length(slug) between 1 and 180),data jsonb not null check(jsonb_typeof(data)=''object''),published boolean not null default false,position integer default 0,status text default ''pending'',created_at timestamptz default now(), updated_at timestamptz default now())',t);
execute format('alter table %I enable row level security',t);
execute format('revoke all on %I from anon,authenticated',t);
execute format('grant select,insert,update,delete on %I to authenticated',t);
execute format('create policy manage on %I for all to authenticated using(is_admin()) with check(is_admin())',t);
execute format('create trigger track before insert or update or delete on %I for each row execute function track()',t);
execute format('create index on %I(published,position)',t);
execute format('create index on %I(created_at desc)',t);
if t=any(string_to_array('site_settings pages hero_slides announcements event_categories events courses faculty course_faculty course_schedules workshops festivals venues gallery_albums gallery_images testimonials',' ')) then
execute format('grant select on %I to anon',t);
execute format('create policy visible on %I for select using(published)',t);
end if;
end loop;end $$;
alter table events add check(coalesce(data->>'start','') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}' and coalesce((data->>'capacity')::integer,1)>0);
alter table course_faculty add course_id uuid references courses on delete cascade,add faculty_id uuid references faculty on delete cascade,add unique(course_id,faculty_id);
alter table course_schedules add course_id uuid references courses on delete cascade;
alter table gallery_images add album text generated always as (data->>'album') stored references gallery_albums(slug);
alter table event_registrations add event_id uuid not null references events;
alter table course_enquiries add course_id uuid not null references courses;
alter table venue_enquiries add venue_id uuid not null references venues;
create unique index registration_unique on event_registrations(event_id,lower(data->>'email'));
create unique index newsletter_unique on newsletter_subscribers(lower(data->>'email'));
create function public.catalog() returns jsonb language plpgsql stable security invoker set search_path=public as $$
declare t text; result jsonb='{}'; rows_data jsonb;
begin
foreach t in array string_to_array('site_settings pages hero_slides announcements events courses faculty workshops festivals venues gallery_albums gallery_images testimonials',' ') loop
execute format('select coalesce(jsonb_agg(data||jsonb_build_object(''slug'',slug) order by position,created_at),''[]'') from public.%I where published',t) into rows_data;
result=result||jsonb_build_object(t,rows_data);end loop;return result;end $$;
create table request_limits(key text primary key,stamp timestamptz,n integer);
alter table request_limits enable row level security;
create function public.submit_request(kind text,payload jsonb) returns void language plpgsql security definer set search_path='' set timezone='Asia/Kolkata' as $$
declare f text; required text; target text=payload->>'target'; ref uuid; ev jsonb; qty int; total bigint; hits int; mail text=lower(trim(payload->>'email'));
begin
required=case kind when 'event_registrations' then 'attendees' when 'course_enquiries' then 'age message' when 'venue_enquiries' then 'date type attendees' when 'contact_enquiries' then 'subject message' when 'volunteer_applications' then 'availability interest message' when 'newsletter_subscribers' then 'email' end;
if required is null or payload is null or length(payload::text)>9000 or coalesce(payload->>'website','')<>'' or payload->'consent' is distinct from 'true'::jsonb or coalesce(mail,'') !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then raise exception 'Check your details';end if;
if kind<>'newsletter_subscribers' then
required=required||' name phone';
if coalesce(payload->>'phone','') !~ '^[+0-9 ]{8,20}$' or length(regexp_replace(payload->>'phone','[^0-9]','','g'))<8 then raise exception 'Check your details';end if;
end if;
foreach f in array string_to_array(required,' ') loop
if coalesce(trim(payload->>f),'')='' or jsonb_typeof(payload->f)<>'string' then raise exception 'Check your details';end if;end loop;
payload=jsonb_set(payload,'{email}',to_jsonb(mail));
foreach f in array array['email:'||mail,'network:'||coalesce(current_setting('request.headers',true)::jsonb->>'cf-connecting-ip',split_part(current_setting('request.headers',true)::jsonb->>'x-forwarded-for',',',1),'local')] loop
insert into public.request_limits as l values(md5(f),now(),1) on conflict(key) do update set n=case when l.stamp<now()-interval '10 minutes' then 1 else l.n+1 end,stamp=case when l.stamp<now()-interval '10 minutes' then now() else l.stamp end returning n into hits;
if hits>(case when f like 'email:%' then 5 else 40 end) then raise exception 'Please try again later';end if;end loop;
if kind in ('event_registrations','venue_enquiries') then qty=(payload->>'attendees')::int;if qty<1 or qty>10000 then raise exception 'Check your details';end if;end if;
if kind='event_registrations' then
select id,data into ref,ev from public.events where slug=target and published for update;
if ref is null or ev->>'registration' is distinct from 'internal' or now()>=least((ev->>'start')::timestamptz, nullif(ev->>'deadline','')::timestamptz) then raise exception 'Registration closed';end if;
select coalesce(sum((data->>'attendees')::int),0) into total from public.event_registrations where event_id=ref and status<>'cancelled';
if total+qty>(ev->>'capacity')::int then raise exception 'Capacity exceeded';end if;
insert into public.event_registrations(data,event_id) values(payload,ref);
elsif kind='course_enquiries' then
select id,data into ref,ev from public.courses where slug=target and published;
if ref is null or (payload->>'age')::int not between coalesce((ev->>'age')::int,1) and 120 or ((payload->>'age')::int<18 and coalesce(trim(payload->>'guardian'),'')='') then raise exception 'Check your details';end if;
insert into public.course_enquiries(data,course_id) values(payload,ref);
elsif kind='venue_enquiries' then
select id into ref from public.venues where slug=target and published;
if ref is null or (payload->>'date')::date<current_date then raise exception 'Check your details';end if;
insert into public.venue_enquiries(data,venue_id) values(payload,ref);
else execute format('insert into public.%I(data) values($1)',kind) using payload;end if;
exception when unique_violation then raise exception 'Already submitted';
end $$;
grant execute on function public.submit_request(text,jsonb),public.catalog(),public.is_admin() to anon,authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('media','media',true,5242880,array['image/jpeg','image/png','image/webp']);
create policy media_admin on storage.objects for all to authenticated using(bucket_id='media' and public.is_admin()) with check(bucket_id='media' and public.is_admin() and name ~ '^[a-f0-9-]+\.(jpg|png|webp)$');

