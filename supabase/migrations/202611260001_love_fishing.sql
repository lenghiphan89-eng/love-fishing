create extension if not exists pgcrypto;

create type public.gift_status as enum ('unopened','playing','completed','payout_requested','paid','revoked');
create type public.session_status as enum ('active','completed','payout_requested','paid');

create table public.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  created_at timestamptz not null default now()
);

create table public.gifts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.admin_profiles(user_id),
  token_hash text not null unique,
  recipient_name text not null check (char_length(recipient_name) between 1 and 80),
  min_reward bigint not null check (min_reward >= 0),
  max_reward bigint not null check (max_reward >= min_reward),
  final_message text check (char_length(final_message) <= 2000),
  status public.gift_status not null default 'unopened',
  created_at timestamptz not null default now(), opened_at timestamptz,
  completed_at timestamptz, payout_requested_at timestamptz,
  paid_at timestamptz, paid_by uuid references auth.users(id), revoked_at timestamptz,
  constraint reward_integer_bounds check (min_reward <= 100000000 and max_reward <= 100000000)
);

create table public.game_sessions (
  id uuid primary key default gen_random_uuid(), gift_id uuid not null unique references public.gifts(id),
  credential_hash text not null unique, status public.session_status not null default 'active',
  session_version bigint not null default 1, base_turns smallint not null default 7,
  remaining_turns smallint not null default 7 check (remaining_turns between 0 and 9),
  bonus_turns smallint not null default 0 check (bonus_turns between 0 and 2),
  caught_count smallint not null default 0, misses smallint not null default 0,
  catch_total bigint not null default 0 check (catch_total >= 0), sponsor_bonus bigint not null default 0,
  final_reward bigint, started_at timestamptz not null default now(), completed_at timestamptz,
  last_action_at timestamptz not null default now()
);

create table public.object_instances (
  id uuid primary key default gen_random_uuid(), session_id uuid not null references public.game_sessions(id) on delete cascade,
  wave smallint not null default 1, kind text not null, category text not null,
  x real not null check (x between 0 and 1000), y real not null check (y between 0 and 1),
  reward_amount bigint not null default 0 check (reward_amount >= 0),
  bonus_turn boolean not null default false, caught_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.catch_attempts (
  id uuid primary key default gen_random_uuid(), session_id uuid not null references public.game_sessions(id) on delete cascade,
  object_id uuid not null references public.object_instances(id), nonce uuid not null,
  client_elapsed_ms integer not null check (client_elapsed_ms >= 0), success boolean not null,
  created_at timestamptz not null default now(), unique(session_id,nonce), unique(session_id,object_id)
);

create table public.reward_ledger (
  id uuid primary key default gen_random_uuid(), gift_id uuid not null references public.gifts(id),
  session_id uuid not null references public.game_sessions(id), object_id uuid references public.object_instances(id),
  entry_type text not null check (entry_type in ('catch','sponsor_bonus','payout')),
  amount bigint not null check (amount >= 0), created_at timestamptz not null default now(),
  unique(object_id,entry_type)
);

create table public.idempotency_keys (
  owner_id uuid not null references auth.users(id), key uuid not null, operation text not null,
  response jsonb, created_at timestamptz not null default now(), primary key(owner_id,key,operation)
);

create table public.audit_events (
  id bigint generated always as identity primary key, gift_id uuid references public.gifts(id),
  actor_id uuid references auth.users(id), event_type text not null, safe_metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index gifts_owner_status_idx on public.gifts(owner_id,status);
create index object_instances_session_idx on public.object_instances(session_id,caught_at);
create index reward_ledger_gift_idx on public.reward_ledger(gift_id);

alter table public.admin_profiles enable row level security;
alter table public.gifts enable row level security;
alter table public.game_sessions enable row level security;
alter table public.object_instances enable row level security;
alter table public.catch_attempts enable row level security;
alter table public.reward_ledger enable row level security;
alter table public.idempotency_keys enable row level security;
alter table public.audit_events enable row level security;

create policy admin_self_read on public.admin_profiles for select to authenticated using (user_id=auth.uid());
create policy admin_own_gifts_read on public.gifts for select to authenticated using (owner_id=auth.uid() and exists(select 1 from public.admin_profiles a where a.user_id=auth.uid()));
create policy admin_own_sessions_read on public.game_sessions for select to authenticated using (exists(select 1 from public.gifts g where g.id=gift_id and g.owner_id=auth.uid()));
create policy admin_own_objects_read on public.object_instances for select to authenticated using (exists(select 1 from public.game_sessions s join public.gifts g on g.id=s.gift_id where s.id=session_id and g.owner_id=auth.uid()));
create policy admin_own_ledger_read on public.reward_ledger for select to authenticated using (exists(select 1 from public.gifts g where g.id=gift_id and g.owner_id=auth.uid()));
create policy admin_own_audit_read on public.audit_events for select to authenticated using (exists(select 1 from public.gifts g where g.id=gift_id and g.owner_id=auth.uid()));

revoke all on all tables in schema public from anon;
revoke insert,update,delete on all tables in schema public from authenticated;
grant select on public.admin_profiles,public.gifts,public.game_sessions,public.object_instances,public.reward_ledger,public.audit_events to authenticated;

create or replace function public.prevent_ledger_mutation() returns trigger language plpgsql set search_path='' as $$ begin raise exception 'LEDGER_IMMUTABLE'; end $$;
create trigger reward_ledger_no_update before update or delete on public.reward_ledger for each row execute function public.prevent_ledger_mutation();

create or replace function public.catch_object_atomic(p_session uuid,p_object uuid,p_nonce uuid,p_elapsed integer)
returns table(reward bigint,remaining smallint,bonus smallint,version bigint)
language plpgsql security definer set search_path='public','pg_temp' as $$
declare s public.game_sessions; o public.object_instances; g public.gifts;
begin
  if p_elapsed < 350 then raise exception 'CATCH_TOO_FAST'; end if;
  select * into s from public.game_sessions where id=p_session for update;
  if not found or s.status<>'active' or s.remaining_turns<=0 then raise exception 'SESSION_NOT_ACTIVE'; end if;
  select * into o from public.object_instances where id=p_object and session_id=p_session for update;
  if not found or o.caught_at is not null then raise exception 'OBJECT_UNAVAILABLE'; end if;
  select * into g from public.gifts where id=s.gift_id for update;
  if s.catch_total+o.reward_amount>g.max_reward then raise exception 'BUDGET_EXCEEDED'; end if;
  insert into public.catch_attempts(session_id,object_id,nonce,client_elapsed_ms,success) values(p_session,p_object,p_nonce,p_elapsed,true);
  update public.object_instances set caught_at=now() where id=p_object;
  update public.game_sessions set remaining_turns=remaining_turns-1+(case when o.bonus_turn and bonus_turns<2 then 1 else 0 end),bonus_turns=bonus_turns+(case when o.bonus_turn and bonus_turns<2 then 1 else 0 end),caught_count=caught_count+1,catch_total=catch_total+o.reward_amount,session_version=session_version+1,last_action_at=now() where id=p_session returning * into s;
  insert into public.reward_ledger(gift_id,session_id,object_id,entry_type,amount) values(s.gift_id,s.id,o.id,'catch',o.reward_amount);
  return query select o.reward_amount,s.remaining_turns,s.bonus_turns,s.session_version;
exception when unique_violation then raise exception 'REPLAY_DETECTED';
end $$;
revoke all on function public.catch_object_atomic(uuid,uuid,uuid,integer) from public,anon,authenticated;

create or replace function public.finalize_session_atomic(p_session uuid)
returns bigint language plpgsql security definer set search_path='public','pg_temp' as $$
declare s public.game_sessions; g public.gifts; bonus bigint;
begin
 select * into s from public.game_sessions where id=p_session for update;
 if s.final_reward is not null then return s.final_reward; end if;
 if s.remaining_turns<>0 then raise exception 'TURNS_REMAINING'; end if;
 select * into g from public.gifts where id=s.gift_id for update;
 bonus:=greatest(0,g.min_reward-s.catch_total);
 if s.catch_total+bonus>g.max_reward then raise exception 'BUDGET_EXCEEDED'; end if;
 update public.game_sessions set status='completed',sponsor_bonus=bonus,final_reward=catch_total+bonus,completed_at=now(),session_version=session_version+1 where id=s.id returning * into s;
 if bonus>0 then insert into public.reward_ledger(gift_id,session_id,entry_type,amount) values(g.id,s.id,'sponsor_bonus',bonus); end if;
 update public.gifts set status='completed',completed_at=now() where id=g.id;
 return s.final_reward;
end $$;
revoke all on function public.finalize_session_atomic(uuid) from public,anon,authenticated;
