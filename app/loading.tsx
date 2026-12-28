export default function Loading(){
 return <div className="screen no-nav" role="status" aria-label="Loading page">
  <div className="stack">
   <div className="skeleton" style={{height:44,width:'60%'}}/>
   <div className="skeleton" style={{height:220}}/>
   <div className="tile-grid"><div className="skeleton" style={{height:120}}/><div className="skeleton" style={{height:120}}/></div>
   <div className="skeleton" style={{height:160}}/>
  </div>
 </div>
}
