begin;
create table if not exists public.temple_news_dispatch(
 source_id text primary key references public.temple_news_sources(id) on delete cascade,
 requested_at timestamptz not null default now(),
 status text not null check(status in ('requesting','queued','error')),
 message text not null default ''
);
alter table public.temple_news_dispatch enable row level security;
revoke all on public.temple_news_dispatch from public,anon,authenticated;
grant select on public.temple_news_dispatch to anon,authenticated;
grant select,update on public.temple_news_dispatch to service_role;
drop policy if exists temple_dispatch_read on public.temple_news_dispatch;
create policy temple_dispatch_read on public.temple_news_dispatch for select to anon,authenticated using(exists(select 1 from public.temple_news_sources s where s.id=source_id and s.enabled));
create or replace function public.hvt_claim_temple_dispatch(p_source_id text) returns timestamptz language plpgsql security definer set search_path='' as $$
declare claimed timestamptz;
begin
 if not exists(select 1 from public.temple_news_sources where id=p_source_id and enabled) then return null;end if;
 insert into public.temple_news_dispatch(source_id,status,requested_at) values(p_source_id,'requesting',clock_timestamp())
 on conflict(source_id) do update set status='requesting',message='',requested_at=clock_timestamp()
 where public.temple_news_dispatch.status='error' or public.temple_news_dispatch.requested_at<clock_timestamp()-interval '60 seconds'
 returning requested_at into claimed;
 return claimed;
end$$;
revoke all on function public.hvt_claim_temple_dispatch(text) from public,anon,authenticated;
grant execute on function public.hvt_claim_temple_dispatch(text) to service_role;
commit;
