export function PondBackdrop({night=false,art=false}:{night?:boolean;art?:boolean}) {
  return <div className={`backdrop ${night?'night':''} ${art?'title-art':''}`} aria-hidden="true">
    {art&&<img src="/assets/branding/cozy-lake-title-v1.1.png" alt=""/>}
    <div className="cloud cloud-a"/><div className="cloud cloud-b"/><div className="moon"/>
    <div className="hills"/><div className="water-lines"/><div className="dock"/>
    <div className="reeds reeds-a"/><div className="reeds reeds-b"/>
  </div>
}
