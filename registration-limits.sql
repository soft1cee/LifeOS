create table public.lifeos_registration_limits (
 bucket text primary key,
 hits integer not null,
 window_start timestamptz not null
);
alter table public.lifeos_registration_limits enable row level security;
revoke all on public.lifeos_registration_limits from anon, authenticated, public;
grant select, insert, update, delete on public.lifeos_registration_limits to service_role;
create function public.lifeos_allow_registration(ip_hash text)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare
 global_hits integer;
 ip_hits integer;
 w timestamptz := to_timestamp(floor(extract(epoch from now()) / 600) * 600);
begin
 if length(ip_hash) <> 64 then return false; end if;
 delete from public.lifeos_registration_limits where window_start < w - interval '20 minutes';
 insert into public.lifeos_registration_limits(bucket,hits,window_start)
 values ('global',1,w) on conflict(bucket) do update
 set hits = case when lifeos_registration_limits.window_start = w then lifeos_registration_limits.hits + 1 else 1 end, window_start = w
 returning hits into global_hits;
 insert into public.lifeos_registration_limits(bucket,hits,window_start)
 values ('ip:' || ip_hash,1,w) on conflict(bucket) do update
 set hits = case when lifeos_registration_limits.window_start = w then lifeos_registration_limits.hits + 1 else 1 end, window_start = w
 returning hits into ip_hits;
 return global_hits <= 200 and ip_hits <= 10;
end $$;
revoke all on function public.lifeos_allow_registration(text) from public, anon, authenticated;
grant execute on function public.lifeos_allow_registration(text) to service_role;
