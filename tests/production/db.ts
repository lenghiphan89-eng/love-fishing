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
