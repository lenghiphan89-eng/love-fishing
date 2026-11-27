export default function globalSetup(){
  const required=['QA_ADMIN_EMAIL','QA_ADMIN_PASSWORD','QA_NON_ADMIN_EMAIL','QA_NON_ADMIN_PASSWORD','SUPABASE_ACCESS_TOKEN']
  const missing=required.filter(name=>!process.env[name])
  if(missing.length)throw new Error(`BLOCKED: missing protected production QA secrets: ${missing.join(', ')}`)
  if(process.env.QA_ALLOW_PRODUCTION_WRITE!=='true')throw new Error('BLOCKED: set QA_ALLOW_PRODUCTION_WRITE=true only in the protected production QA environment.')
}
