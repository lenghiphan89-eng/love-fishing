export const scheduleCaughtObject=(caughtId:string,onCatch:(id:string)=>void,schedule:(callback:()=>void)=>void=(callback)=>{setTimeout(callback,520)})=>schedule(()=>onCatch(caughtId))
