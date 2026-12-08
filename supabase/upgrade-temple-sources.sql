-- V30: sources editable by admins; public read of enabled sources only.
begin;
create table if not exists public.temple_news_sources(
 id text primary key default gen_random_uuid()::text,
 name text not null check(char_length(name) between 1 and 150),
 website text not null unique check(char_length(website) between 10 and 2000 and website ~ '^https://[^[:space:]]+$'),
 enabled boolean not null default true,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.temple_news_sources enable row level security;
revoke all on public.temple_news_sources from public,anon,authenticated;
grant select on public.temple_news_sources to anon,authenticated;
grant insert(name,website,enabled),update(name,website,enabled),delete on public.temple_news_sources to authenticated;
drop policy if exists temple_sources_public on public.temple_news_sources;
create policy temple_sources_public on public.temple_news_sources for select to anon,authenticated using(enabled);
drop policy if exists temple_sources_admin on public.temple_news_sources;
create policy temple_sources_admin on public.temple_news_sources for all to authenticated using(public.is_admin()) with check(public.is_admin());
create or replace function public.hvt_stamp_temple_source() returns trigger language plpgsql set search_path='' as $$begin new.updated_at=clock_timestamp();return new;end$$;
revoke all on function public.hvt_stamp_temple_source() from public,anon,authenticated;
drop trigger if exists hvt_temple_source_stamp on public.temple_news_sources;
create trigger hvt_temple_source_stamp before update on public.temple_news_sources for each row execute function public.hvt_stamp_temple_source();
insert into public.temple_news_sources(id,name,website) values ('hoang-phap','Chùa Hoằng Pháp','https://chuahoangphap.com.vn/') on conflict do nothing;
commit;
