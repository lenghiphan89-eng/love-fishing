export const ADMIN_REFRESH_INTERVAL_MS = 3000

export function startAdminRefreshFallback(refresh:()=>void,intervalMs=ADMIN_REFRESH_INTERVAL_MS){
  const sync=()=>{if(document.visibilityState==='visible')refresh()}
  const visibility=()=>{if(document.visibilityState==='visible')sync()}
  const timer=window.setInterval(sync,intervalMs)
  window.addEventListener('focus',sync)
  document.addEventListener('visibilitychange',visibility)

  return()=>{
    window.clearInterval(timer)
    window.removeEventListener('focus',sync)
    document.removeEventListener('visibilitychange',visibility)
  }
}
