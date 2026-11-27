import { execFileSync } from 'node:child_process'
import { unlinkSync,writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const projectRef=process.env.SUPABASE_PROJECT_REF??'mcwrfsnzqkumbjblaaus'

export function runProductionSql(sql:string){
  const file=join(tmpdir(),`love-fishing-qa-${process.pid}-${Date.now()}.sql`)
  writeFileSync(file,sql,{encoding:'utf8',mode:0o600})
  try{
    if(process.platform==='win32'){
      execFileSync('cmd.exe',['/d','/s','/c',`npx.cmd supabase db query --remote=${projectRef} --file "${file}" --yes`],{stdio:'pipe'})
    }else{
      execFileSync('supabase',['db','query',`--remote=${projectRef}`,'--file',file,'--yes'],{stdio:'pipe'})
    }
  }finally{unlinkSync(file)}
}

export function revokeQaGift(giftId:string,reason:string){
  if(!/^[0-9a-f-]{36}$/.test(giftId))throw new Error('Invalid QA gift id')
  const safeReason=reason.replace(/[^a-z0-9_-]/gi,'_').slice(0,80)
  runProductionSql(`begin;
update public.gifts set status='revoked',revoked_at=coalesce(revoked_at,now()) where id='${giftId}'::uuid;
insert into public.audit_events(gift_id,event_type,safe_metadata)
select '${giftId}'::uuid,'gift_revoked',jsonb_build_object('qa_cleanup',true,'reason','${safeReason}')
where not exists(select 1 from public.audit_events where gift_id='${giftId}'::uuid and event_type='gift_revoked');
commit;`)
}

export function assertQaDatabase(giftId:string){
  if(!/^[0-9a-f-]{36}$/.test(giftId))throw new Error('Invalid QA gift id')
  runProductionSql(`do $$
declare
  v_session public.game_sessions;
  v_gift public.gifts;
  v_ledger_count integer;
  v_ledger_total bigint;
  v_attempt_count integer;
begin
  select * into strict v_gift from public.gifts where id='${giftId}'::uuid;
  select * into strict v_session from public.game_sessions where gift_id=v_gift.id;
  select count(*),coalesce(sum(amount),0) into v_ledger_count,v_ledger_total
    from public.reward_ledger where gift_id=v_gift.id and entry_type='catch';
  select count(*) into v_attempt_count from public.catch_attempts where session_id=v_session.id and success;
  if v_gift.status<>'paid' or v_session.status<>'paid' then raise exception 'QA_STATUS_MISMATCH'; end if;
  if v_ledger_count<>v_session.caught_count or v_attempt_count<>v_session.caught_count then raise exception 'QA_COUNT_MISMATCH'; end if;
  if v_ledger_total<>v_session.catch_total then raise exception 'QA_LEDGER_TOTAL_MISMATCH'; end if;
  if v_session.final_reward<v_gift.min_reward or v_session.final_reward>v_gift.max_reward then raise exception 'QA_BUDGET_MISMATCH'; end if;
  if not exists(select 1 from public.audit_events where gift_id=v_gift.id and event_type='payout_confirmed') then raise exception 'QA_AUDIT_MISSING'; end if;
  begin
    update public.reward_ledger set amount=amount where gift_id=v_gift.id;
    raise exception 'QA_IMMUTABILITY_TRIGGER_MISSING';
  exception when others then
    if sqlerrm<>'LEDGER_IMMUTABLE' then raise; end if;
  end;
end $$;`)
}
