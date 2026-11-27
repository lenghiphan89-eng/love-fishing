import {copyFile,mkdir,readdir,readFile,rm,writeFile} from 'node:fs/promises'
import {basename,extname,join,relative} from 'node:path'
import {pathToFileURL} from 'node:url'

export function sanitizeText(value){
  return value
    .replace(/https:\/\/[^\s"']+\/g\/[A-Za-z0-9_-]{20,}/g,'https://[REDACTED]/g/[REDACTED]')
    .replace(/Bearer\s+[A-Za-z0-9._-]{20,}/gi,'Bearer [REDACTED]')
    .replace(/\b(?:sbp|sb_secret|sb_publishable)_[A-Za-z0-9_-]+\b/g,'[REDACTED_SUPABASE_KEY]')
    .split(/\r?\n/)
    .map(line=>/(textbox\s+"?(?:Email|Mật khẩu|Máº­t kháº©u)|QA_(?:ADMIN|NON_ADMIN)_(?:EMAIL|PASSWORD))/.test(line)?'[REDACTED_CREDENTIAL_LINE]':line)
    .join('\n')
}

async function files(root){
  const result=[]
  try{
    for(const entry of await readdir(root,{withFileTypes:true})){
      const path=join(root,entry.name)
      if(entry.isDirectory())result.push(...await files(path));else result.push(path)
    }
  }catch(error){if(error?.code!=='ENOENT')throw error}
  return result
}

export async function sanitizeQaArtifacts(cwd=process.cwd()){
  const source=join(cwd,'test-results','production')
  const target=join(cwd,'qa-artifacts','sanitized-failure')
  await rm(target,{recursive:true,force:true});await mkdir(target,{recursive:true})
  for(const file of await files(source)){
    const extension=extname(file).toLowerCase(),destination=join(target,relative(source,file))
    await mkdir(join(destination,'..'),{recursive:true})
    if(extension==='.png'){await copyFile(file,destination);continue}
    if(!['.json','.md','.txt'].includes(extension))continue
    await writeFile(destination,sanitizeText(await readFile(file,'utf8')),'utf8')
  }
  await writeFile(join(target,'SANITIZED.txt'),'Failure evidence was filtered. HTML, traces, videos, credentials and raw gift tokens are excluded.\n','utf8')
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await sanitizeQaArtifacts()
