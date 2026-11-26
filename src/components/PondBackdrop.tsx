export function PondBackdrop({night=false}:{night?:boolean}) {
  return <div className={`backdrop ${night?'night':''}`} aria-hidden="true">
    <div className="cloud cloud-a"/><div className="cloud cloud-b"/><div className="moon"/>
    <div className="hills"/><div className="water-lines"/><div className="dock"/>
    <div className="reeds reeds-a"/><div className="reeds reeds-b"/>
  </div>
}
