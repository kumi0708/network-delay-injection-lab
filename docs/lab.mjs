import {simulate,at,summarize} from './network.mjs';
const $=id=>document.getElementById(id), NS='http://www.w3.org/2000/svg', max=10100;
const keys=['delay','jitter','loss'], presets={reorder:[300,280,0],delay:[500,0,0],loss:[0,0,30],clean:[0,0,0]};
const clean=simulate({delay:0,jitter:0,loss:0});
let data=[],events=[],time=0,playing=false,last=null;
const node=(name,attrs)=>{const el=document.createElementNS(NS,name);for(const [a,v] of Object.entries(attrs))el.setAttribute(a,v);return el;};
function start(v){playing=v;last=null;$('play').textContent=v?'一時停止':'再生';$('play').setAttribute('aria-pressed',String(v));}
function build(){
 const settings=Object.fromEntries(keys.map(k=>[k,+$(k).value]));
 for(const k of keys)$(k+'-value').textContent=settings[k]+(k==='loss'?' %':' ms');
 data=simulate(settings);events=[...new Set(data.flatMap(p=>p.arrival===null?[p.sent]:[p.sent,p.arrival]))].sort((a,b)=>a-b);
 $('jump').disabled=!at(data,max,false).stale;
 start(false);render();
}
function draw(id,seq,current,ref,color){
 const svg=$(id),items=[];
 for(let x=15;x<430;x+=40)items.push(node('line',{x1:x,x2:x,y1:0,y2:220,stroke:'#284045'}));
 for(let y=10;y<220;y+=40)items.push(node('line',{x1:0,x2:430,y1:y,y2:y,stroke:'#284045'}));
 const point=q=>[q.x*430,q.y*220];
 if(seq.length>1)items.push(node('polyline',{points:seq.map(p=>point(p).join(',')).join(' '),fill:'none',stroke:color,'stroke-width':3,'stroke-linejoin':'round'}));
 if(ref){const [cx,cy]=point(ref);items.push(node('circle',{cx,cy,r:12,fill:'none',stroke:'#76e9e9','stroke-width':2,'stroke-dasharray':'4 3'}));}
 if(current){const [cx,cy]=point(current);items.push(node('circle',{cx,cy,r:8,fill:color,stroke:'#0c181b','stroke-width':2}));}
 svg.replaceChildren(...items);
}
function render(){
 const on=$('protect').checked, a=at(clean,time,false),b=at(data,time,on),s=summarize(b.arrival);
 $('seek').value=time;$('clock').textContent=(time/1000).toFixed(3)+' s';
 draw('clean',a.arrival.slice(-26),a.latest,null,'#76e9e9');
 draw('fault',b.arrival.filter(q=>!q.ignored).slice(-26),b.latest,a.latest,'#ffc365');
 $('clean-pos').textContent='適用 #'+a.latest.id;
 $('fault-pos').textContent=b.latest?'適用 #'+b.latest.id+' ｜ '+Math.round(time-b.latest.sent)+' ms前の位置':'まだ受信なし';
 $('counts').textContent=b.arrival.length+' / '+b.queue.length+' / '+b.dropped.length;
 $('old').textContent=b.stale+' / '+b.blocked;
 $('latency').textContent=s?s.median+' / '+s.p95+' ms':'—';
 const recent=[...b.arrival.map(q=>[q.arrival,q,q.ignored?'古い信号を破棄':q.stale?'逆転・古い位置を適用':'受信']),...b.dropped.map(q=>[q.sent,q,'欠落（シミュレーター側）'])]
     .sort((a,b)=>b[0]-a[0]||b[1].id-a[1].id).slice(0,7);
 const li=recent.map(([t,q,label])=>{
   const el=document.createElement('li'), tm=document.createElement('code'),status=document.createElement('span');
   tm.textContent=(t/1000).toFixed(3)+' s / #'+q.id;
   status.textContent=label+(q.arrival===null?'':' ｜ '+q.transit+' ms');
   el.className=q.arrival===null?'lost':q.stale?'warn':'';el.append(tm,status);return el;
 });
 if(!li.length){const el=document.createElement('li');el.textContent='受信を待っています';li.push(el);}
 $('log').replaceChildren(...li);
}
$('play').onclick=()=>{if(time>=max)time=0;start(!playing);render();};
$('reset').onclick=()=>{start(false);time=0;render();};
$('jump').onclick=()=>{const q=at(data,max,false).arrival.find(p=>p.stale);if(q){start(false);time=q.arrival;render();}};
$('end').onclick=()=>{start(false);time=max;render();};
$('step').onclick=()=>{start(false);time=events.find(t=>t>time)??max;render();};
$('seek').oninput=()=>{start(false);time=+$('seek').value;render();};
$('protect').onchange=render;
$('preset').onchange=()=>{const v=presets[$('preset').value];keys.forEach((k,i)=>$(k).value=v[i]);time=0;build();};
for(const k of keys)$(k).oninput=()=>{$('preset').value='custom';build();};
document.addEventListener('visibilitychange',()=>{if(document.hidden)start(false);});
function loop(now){if(playing){if(last!==null){time=Math.min(max,time+Math.min(now-last,100));render();}last=now;if(time>=max)start(false);}requestAnimationFrame(loop);}
build();requestAnimationFrame(loop);
