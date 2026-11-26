-- Edge Functions use the service role for trusted backend operations.
-- RLS stays enabled; no privileges are granted to anon or authenticated.
grant usage on schema public to service_role;

grant select on public.admin_profiles to service_role;
grant select, insert, update on public.gifts to service_role;
grant select, insert, update on public.game_sessions to service_role;
grant select, insert on public.object_instances to service_role;
grant select on public.reward_ledger to service_role;
grant select, insert on public.idempotency_keys to service_role;
grant insert on public.audit_events to service_role;

grant usage on sequence public.audit_events_id_seq to service_role;

grant execute on function public.catch_object_atomic(uuid, uuid, uuid, integer) to service_role;
grant execute on function public.finalize_session_atomic(uuid) to service_role;
