export const corsHeaders={
  'Access-Control-Allow-Origin':Deno.env.get('APP_ORIGIN')??'http://localhost:5173',
  'Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods':'POST, OPTIONS','Content-Type':'application/json',
  'Cache-Control':'no-store','Referrer-Policy':'no-referrer',
}
export const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:corsHeaders})
export const error=(code:string,status:number,requestId:string)=>json({error:{code,requestId}},status)
export const sha256=async(value:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)))).map(b=>b.toString(16).padStart(2,'0')).join('')
export const randomToken=()=>{const bytes=crypto.getRandomValues(new Uint8Array(32));return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')}
