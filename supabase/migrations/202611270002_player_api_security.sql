create table public.gift_api_rate_limits (
  token_hash text primary key references public.gifts(token_hash) on delete cascade,
  window_started_at timestamptz not null default now(),
  request_count integer not null default 1 check (request_count > 0)
);

alter table public.gift_api_rate_limits enable row level security;
revoke all on public.gift_api_rate_limits from public, anon, authenticated;

create or replace function public.consume_gift_rate_limit(p_token_hash text, p_limit integer default 120)
returns boolean
language plpgsql
security definer
set search_path = 'public', 'pg_temp'
as $$
declare
  current_count integer;
  safe_limit integer := greatest(1, least(p_limit, 1000));
begin
  insert into public.gift_api_rate_limits(token_hash, window_started_at, request_count)
  values (p_token_hash, now(), 1)
  on conflict (token_hash) do update
  set
    window_started_at = case
      when gift_api_rate_limits.window_started_at < now() - interval '1 minute' then now()
      else gift_api_rate_limits.window_started_at
    end,
    request_count = case
      when gift_api_rate_limits.window_started_at < now() - interval '1 minute' then 1
      else gift_api_rate_limits.request_count + 1
    end
  returning request_count into current_count;

  return current_count <= safe_limit;
end;
$$;

revoke all on function public.consume_gift_rate_limit(text, integer) from public, anon, authenticated;
grant execute on function public.consume_gift_rate_limit(text, integer) to service_role;
