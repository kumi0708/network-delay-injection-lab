export function random(seed=42) {
  let n=seed>>>0;
  return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
}
export function simulate({delay=300,jitter=180,loss=10,seed=42,spacing=100,count=81}={}) {
  const rng=random(seed);
  return Array.from({length:count},(_,i)=>{
    const sent=i*spacing, lost=rng()*100<loss, transit=Math.max(0,Math.round(delay+(rng()*2-1)*jitter));
    const x=.5+.35*Math.sin(sent*.0013),y=.5+.31*Math.sin(sent*.0021+.45);
    return {id:i+1,sent,arrival:lost?null:sent+transit,x,y,transit};
  });
}
export function at(packets,t,protect) {
  const sent=packets.filter(x=>x.sent<=t);
  const arrival=sent.filter(x=>x.arrival!==null&&x.arrival<=t).sort((a,b)=>a.arrival-b.arrival||a.id-b.id);
  const processed=[];let latest=null, max=0, stale=0, blocked=0;
  for(const q of arrival){
    const old=q.id<max;if(old)stale++;
    const ignored=old&&protect;if(ignored)blocked++;
    else latest=q;
    max=Math.max(max,q.id);processed.push({...q,stale:old,ignored});
  }
  const queue=sent.filter(x=>x.arrival!==null&&x.arrival>t);
  const dropped=sent.filter(x=>x.arrival===null);
  return {sender:sent.at(-1),latest,arrival:processed,queue,dropped,stale,blocked};
}
export function summarize(samples) {
  if(!samples.length)return null;
  const a=samples.map(x=>x.transit).sort((x,y)=>x-y);
  const median=(a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2;
  return {median,p95:a[Math.ceil(.95*a.length)-1]};
}
