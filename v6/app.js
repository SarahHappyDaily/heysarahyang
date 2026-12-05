/* app.js — camera, the walk between islands, going into a station and coming back out. */
(function(){
'use strict';
const {cam,world:W,clamp,lerp,smooth}=SW;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const cv=$('#world'),ctx=cv.getContext('2d'),body=document.body;
const REDUCE=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
let VW=0,VH=0,dpr=1,portrait=false,last=0;
const fig={x:-142,z:29,y:0,h:.6,phase:0,run:0,sea:0,path:null,pi:0,speed:26,wave:true,onArrive:null};
const view={dist:0,goal:0,walk:120,fit:330,panX:0,panZ:0,turn:0};
const S={mode:'title',scene:null,hot:null,near:null,tour:null,ti:0,keys:{},t0:performance.now(),mx:.5,moved:false};

function resize(){VW=innerWidth;VH=innerHeight;dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.round(VW*dpr);cv.height=Math.round(VH*dpr);cam.W=VW;cam.H=VH;portrait=VW<VH*.92;
  const F=(VH/2)/Math.tan(cam.fov/2); view.walk=3.4*F/clamp(VH*.056,36,54);
  const hw=portrait?112:152,hd=portrait?152:112; view.fit=Math.max(hw*F/(VW*.47),hd*Math.sin(.92)*F/(VH*.42));
  if(!view.dist){view.dist=view.fit*1.25;view.goal=view.fit;cam.yaw=portrait?Math.PI/2:0;cam.tx=W.center[0];cam.tz=W.center[1];cam.ty=W.center[2]}
  if(view.goal>view.fit*.7)view.goal=view.fit}
addEventListener('resize',resize);
const far=()=>view.goal>view.fit*.62;

/* ───────── labels: islands from far away, stations up close ───────── */
const labels=$('#labels'),ROMAN={};
W.islands.forEach(isl=>{const a=document.createElement('a'); a.className='isl'; a.href='#/@'+isl.id; a.innerHTML=`${ROMAN[isl.id]?`<i>${ROMAN[isl.id]}</i>`:''}<b>${isl.name}</b><span>${isl.tag}</span>`; labels.appendChild(a); isl.el=a});
W.stations.forEach(st=>{const a=document.createElement('a'); a.className='lab'+(st.big?' big':''); a.href='#/'+st.id; a.innerHTML=(st.no?`<i>${st.no}</i>`:'')+`<span>${st.short}</span>`;
  a.addEventListener('pointerenter',()=>setHot(st)); a.addEventListener('pointerleave',()=>setHot(null)); a.addEventListener('focus',()=>setHot(st)); a.addEventListener('blur',()=>setHot(null)); labels.appendChild(a); st.el=a});
function setHot(st){if(S.hot===st)return; if(S.hot){S.hot.hot=false;S.hot.el.classList.remove('hot')} S.hot=st; if(st){st.hot=true;st.el.classList.add('hot')} cv.classList.toggle('hot',!!st)}
function updateLabels(){const pan=cam.dist>view.fit*.62; labels.classList.toggle('pan',pan); labels.classList.toggle('far',cam.dist>view.walk*1.7);
  for(const isl of W.islands){const g=W.intro>=9?1:clamp((W.intro-2.6)/.6,0,1),p=cam.p(isl.lab[0],isl.h+3,isl.lab[1]); isl.el.classList.toggle('on',pan&&g>.5); isl.el.style.transform=`translate3d(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px,0) translate(-50%,-100%)`}
  for(const st of W.stations){const g=W.intro>=9?1:clamp((W.intro-2.4-st.order*2.4)/.4,0,1),p=cam.p(st.x,st.h+st.top,st.z),on=(!pan||st.hot)&&g>.5&&p[0]>-60&&p[0]<VW+60&&p[1]>20&&p[1]<VH+10;
    st.el.classList.toggle('on',on); if(on)st.el.style.transform=`translate3d(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px,0) translate(-50%,-100%)`}}

/* ───────── the walk ───────── */
function setPath(pts,cb){fig.path=pts;fig.pi=1;fig.onArrive=cb||null;fig.wave=false;let L=0;for(let i=1;i<pts.length;i++)L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);fig.speed=clamp(L/2.6,26,190);
  if(REDUCE){const p=pts[pts.length-1];fig.x=p[0];fig.z=p[1];const l=W.onLand(p[0],p[1]);if(l)fig.y=l.h;fig.path=null;fig.onArrive=null;cb&&cb()}}
function travel(node,cb,tail){let pts=W.route(W.nearestNode(fig.x,fig.z),node),best=0,bd=1e9; for(let i=0;i<Math.min(pts.length,14);i++){const q=Math.hypot(pts[i][0]-fig.x,pts[i][1]-fig.z); if(q<bd){bd=q;best=i}}
  setPath([[fig.x,fig.z]].concat(pts.slice(best),tail?[tail]:[]),cb)}
function goTo(id,open){const st=W.byId[id]; if(!st)return; S.follow=false; if(open)enter(id); else view.goal=Math.min(view.goal,view.walk*1.3); const d=st.doorPt;
  if(Math.hypot(d[0]-fig.x,d[1]-fig.z)>1.5)travel(st.door,()=>turn(Math.atan2(st.x-fig.x,st.z-fig.z),1))}
function goIsland(id){const isl=W.islands.find(i=>i.id===id); if(!isl)return; if(S.scene)exit(true); begin(); view.goal=clamp(isl.r*2.3*cam.F/Math.min(VW,VH*1.5),view.walk*1.2,view.fit*.6); view.panX=view.panZ=0;
  if(W.onLand(fig.x,fig.z)!==isl)travel(isl.entry)}
function walkTo(x,z,isl){if(S.scene)return; const here=W.onLand(fig.x,fig.z); if(isl===here){setPath([[fig.x,fig.z],[x,z]]); fig.speed=clamp(Math.hypot(x-fig.x,z-fig.z)/1.6,24,80)} else travel(W.nearestNode(x,z),null,[x,z])}
const turn=(a,k)=>{let d=a-fig.h; while(d>Math.PI)d-=6.2832; while(d<-Math.PI)d+=6.2832; fig.h+=d*Math.min(1,k)};
function collide(x,z){for(const b of W.blockers){if(x>b[0]&&x<b[2]&&z>b[1]&&z<b[3]){const l=x-b[0],r=b[2]-x,n=z-b[1],s=b[3]-z,m=Math.min(l,r,n,s); if(m===l)x=b[0];else if(m===r)x=b[2];else if(m===n)z=b[1];else z=b[3]}} return [x,z]}
function updateFigure(dt){let moving=false,kind=0,ty=null;
  if(fig.path){let step=fig.speed*dt; moving=true;
    while(step>0&&fig.pi<fig.path.length){const p=fig.path[fig.pi],dx=p[0]-fig.x,dz=p[1]-fig.z,d=Math.hypot(dx,dz); kind=p[2]||0; if(kind===2)ty=p[3]; if(kind)step=Math.min(step,34*dt);
      if(d<=step){fig.x=p[0];fig.z=p[1];fig.pi++;step-=d}else{fig.x+=dx/d*step;fig.z+=dz/d*step;turn(Math.atan2(dx,dz),dt*14);step=0}}
    if(fig.path.length===2){const c=collide(fig.x,fig.z); if(c[0]!==fig.x||c[1]!==fig.z){fig.x=c[0];fig.z=c[1];fig.pi=9}}
    if(fig.pi>=fig.path.length){fig.path=null;const cb=fig.onArrive;fig.onArrive=null;cb&&cb()}}
  else if(S.mode==='roam'&&!S.scene){const K=S.keys,kx=(K.ArrowRight||K.d?1:0)-(K.ArrowLeft||K.a?1:0),ky=(K.ArrowUp||K.w?1:0)-(K.ArrowDown||K.s?1:0);
    if(kx||ky){const fl=Math.hypot(cam.f[0],cam.f[2])||1,fx=cam.f[0]/fl,fz=cam.f[2]/fl,l=Math.hypot(kx,ky),vx=(cam.r[0]*kx+fx*ky)/l,vz=(cam.r[2]*kx+fz*ky)/l;
      const c=collide(fig.x+vx*26*dt,fig.z+vz*26*dt); if(W.onLand(c[0],c[1])===W.onLand(fig.x,fig.z)){fig.x=c[0];fig.z=c[1]} turn(Math.atan2(vx,vz),dt*12); moving=true; fig.speed=26; fig.wave=false; hideHint()}}
  const land=W.onLand(fig.x,fig.z); fig.sea+=((kind===1?1:0)-fig.sea)*Math.min(1,dt*7);
  if(ty!==null)fig.y+=(ty-fig.y)*Math.min(1,dt*9); else if(land&&kind!==1)fig.y+=(land.h-fig.y)*Math.min(1,dt*12);
  if(moving){fig.phase+=dt*(5.5+fig.speed*.16); view.panX*=1-Math.min(1,dt*4); view.panZ*=1-Math.min(1,dt*4);
    const tr=W.trail,lt=tr[tr.length-1]; if(!lt||Math.hypot(lt[0]-fig.x,lt[1]-fig.z)>1.6){tr.push([fig.x,fig.z,kind?null:land]); if(tr.length>520)tr.shift()}}
  fig.run+=((moving?1:0)-fig.run)*Math.min(1,dt*9);
  let near=null; if(S.mode==='roam'&&!S.scene&&!fig.path)for(const st of W.stations){if(Math.hypot(st.doorPt[0]-fig.x,st.doorPt[1]-fig.z)<5.5){near=st;break}}
  if(near!==S.near){S.near=near; const b=$('#b-enter'); b.hidden=!near; if(near){b.firstChild.textContent='Go into '+near.name+' '; $('#hint').hidden=true}}}

/* ───────── camera ───────── */
function updateCamera(dt,t){const k=1-Math.exp(-dt*3.4),k2=1-Math.exp(-dt*5),a=S.scene;
  view.dist+=(view.goal-view.dist)*k; cam.dist=view.dist;
  const zt=smooth((view.dist-view.walk*1.5)/(view.fit*.9-view.walk*1.5)); cam.pitch=lerp(.6,.92,zt); if(S.follow&&W.parcel&&!a){cam.tx+=(W.parcel[0]-cam.tx)*k2; cam.tz+=(W.parcel[1]-cam.tz)*k2; cam.ty+=(0-cam.ty)*k2; cam.yaw+=(view.turn-cam.yaw)*k; cam.ox+=(0-cam.ox)*k; cam.oy+=(0-cam.oy)*k; cam.update(); return}
  const fx=a?a.x:fig.x,fz=a?a.z:fig.z,fy=a?a.h+a.top*.3:fig.y;
  cam.tx+=(lerp(fx,W.center[0],zt)+view.panX-cam.tx)*k2; cam.tz+=(lerp(fz,W.center[1],zt)+view.panZ-cam.tz)*k2; cam.ty+=(lerp(fy,W.center[2],zt)-cam.ty)*k2;
  const yg=view.turn+(portrait&&zt>.5?Math.PI/2:0)+(S.mode==='title'&&!portrait?Math.sin(t*.12)*.05:0)+(portrait||a?0:(S.mx-.5)*.08); cam.yaw+=(yg-cam.yaw)*k;
  const ox=0,oy=a?VH*.02:(S.mode==='title'?(portrait?VH*.04:VH*.05):0);
  cam.ox+=(ox-cam.ox)*k; cam.oy+=(oy-cam.oy)*k; cam.update()}

/* ───────── draw ───────── */
const Tz=new Float32Array(3);
function draw(t){ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,VW,VH); W.ground(ctx,dpr,t,W.intro);
  if(W.intro<1.6)return; const items=[];
  const push=s=>{const b=s.base; cam.proj(b[0],b[1],b[2],Tz,0); if(Tz[2]<6||Tz[0]<-300||Tz[0]>VW+300||Tz[1]<-420||Tz[1]>VH+320)return; s._z=Tz[2]-(s.bias||0); items.push(s)};
  for(const s of W.solids)push(s);
  if(W.intro>4.6)for(const s of W.frame(t,fig))push(s);
  push({base:[fig.x,fig.y+(fig.sea>.3?-4:0),fig.z],fig:1});
  items.sort((a,b)=>b._z-a._z);
  for(const s of items){if(s.fig)W.drawFigure(ctx,fig,t); else if(s.f){const g=W.grow(s); if(g>.01)SW.drawSolid(ctx,s,g)} else if(s.lift){const p=cam.pos,l=s.lift; p[0]-=l[0];p[1]-=l[1];p[2]-=l[2]; s.draw(ctx); p[0]+=l[0];p[1]+=l[1];p[2]+=l[2]} else s.draw(ctx)}}
function frame(now){const dt=Math.min(.05,(now-last)/1000||0); last=now; const t=(now-S.t0)/1000; W.intro=REDUCE?99:t;
  for(const st of W.stations){st.pop=(st.pop||0)+(((st.hot||st.active)?1:0)-(st.pop||0))*Math.min(1,dt*9); st.kick=(st.kick||0)*Math.exp(-dt*4); if(W.parcel&&st.no&&Math.hypot(W.parcel[0]-st.doorPt[0],W.parcel[1]-st.doorPt[1])<5)st.kick=Math.max(st.kick,.7)}
  for(const tr of W.trees)tr.kick*=Math.exp(-dt*5);
  if(S.sayUntil){const el=$('#say'); if(now>S.sayUntil){S.sayUntil=0; el.classList.remove('on'); fig.wave=false} else{const p=cam.p(fig.x,fig.y+6.2,fig.z); el.style.transform=`translate3d(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px,0) translate(-50%,-100%)`}}
  updateFigure(dt); updateCamera(dt,t); if(!SW.scene.solid()){draw(t); updateLabels()}}
function loop(now){frame(now); requestAnimationFrame(loop)}
SW.step=ms=>{S.t0-=ms; frame(performance.now())};

/* ───────── in and out of a station ───────── */
function enter(id){const st=W.byId[id]; if(S.scene)S.scene.active=false; S.scene=st; st.active=true; S.follow=false; followChip(); view.goal=view.walk*(st.big?1.7:1.35); view.panX=view.panZ=0;
  if(location.hash!=='#/'+id)history.pushState(null,'','#/'+id); hideHint(); SW.scene.open(st); tourChip()}
function exit(keep){if(!S.scene)return; S.scene.active=false; S.scene=null; SW.scene.close(); if(!keep){view.goal=Math.max(view.goal,view.walk*1.5); if(location.hash)history.pushState(null,'',location.pathname+location.search)} tourChip()}
function nextOf(id){const T=S.tour; if(T){const i=T.stops.indexOf(id); if(i>=0)return i<T.stops.length-1?W.byId[T.stops[i+1]]:null} const i=SW.ALL.indexOf(id); return W.byId[SW.ALL[(i+1)%SW.ALL.length]]}
function prevOf(id){const i=SW.ALL.indexOf(id); return W.byId[SW.ALL[(i-1+SW.ALL.length)%SW.ALL.length]]}
function followChip(){$('#followchip').hidden=!S.follow}
function leaveTo(id){ if(location.hash==='#/'+id)goTo(id,true); else location.hash='#/'+id}
function tourChip(){const c=$('#tourchip'),T=S.tour; if(!T||S.scene){c.hidden=true;return} const i=T.stops.findIndex(s=>!T.seen.has(s)); if(i<0){S.tour=null;c.hidden=true;return} c.hidden=false; c.innerHTML=`<span>Showing you around · ${i+1} of ${T.stops.length}</span> Next: ${esc(W.byId[T.stops[i]].short)} →`; c.onclick=()=>{location.hash='#/'+T.stops[i]}}
function route(){const id=location.hash.replace(/^#\/?/,''); if(id[0]==='@'){goIsland(id.slice(1));return} if(W.byId[id]){begin('stay'); if(S.tour)S.tour.seen.add(id); if(!S.scene||S.scene.id!==id)goTo(id,true)} else if(S.scene)exit()}
addEventListener('hashchange',route); addEventListener('popstate',route);
function begin(tour){if(S.mode==='title'){S.mode='roam'; body.classList.remove('title'); if(tour!=='tour')setTimeout(()=>{if(!S.scene)say()},1400); if(view.goal>=view.fit*.95&&tour!=='stay')view.goal=view.walk*1.9; if(S.t0>performance.now()-7000)S.t0=performance.now()-7000}
  if(tour==='tour'){S.tour={stops:SW.TOUR.stops,seen:new Set()}; body.classList.remove('index'); location.hash='#/'+SW.TOUR.stops[0]}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]'); if(b)begin(b.dataset.go)});

/* ───────── index, controls ───────── */
const li=ids=>ids.map(id=>`<li><a href="#/${id}">${W.byId[id].no?`<i>${W.byId[id].no}</i>`:''}${esc(W.byId[id].name)}</a></li>`).join('');
const byIsl=id=>SW.ALL.filter(s=>W.byId[s].island.id===id);
$('#index-in').innerHTML=`<h2>Everything on the map</h2>
 <div><h3>Supply chain</h3><p>one order, eight stops</p><ol>${li(SW.CHAIN)}</ol></div>
 <div><h3>AI</h3><p>how I work now, and what I build</p><ol>${li(byIsl('agents'))}</ol></div>
 <div><h3>Home</h3><p>who I am, and what I write</p><ol>${li(byIsl('home'))}</ol></div>`;
$('#b-index').onclick=()=>body.classList.toggle('index'); $('#i-close').onclick=()=>body.classList.remove('index');
$('#index-in').addEventListener('click',e=>{if(e.target.closest('a'))body.classList.remove('index')});
const toggleMap=on=>{const m=on===undefined?!far():on; if(m&&S.scene)exit(); begin('stay'); view.goal=m?view.fit:view.walk; view.panX=view.panZ=0; $('#b-map').setAttribute('aria-pressed',m)};
$('#b-map').onclick=()=>toggleMap(); $('#brand').onclick=()=>toggleMap(true);
$('#b-in').onclick=()=>{begin('stay');view.goal=clamp(view.goal*.7,view.walk*.6,view.fit)}; $('#b-out').onclick=()=>{view.goal=clamp(view.goal*1.42,view.walk*.6,view.fit)};
$('#b-rot').onclick=()=>{view.turn+=Math.PI/2}; $('#b-enter').onclick=()=>S.near&&(location.hash='#/'+S.near.id);
function hideHint(){if(!S.moved){S.moved=true; $('#hint').style.opacity=0}}

/* ───────── pointer, wheel, keys ───────── */
const ptr=new Map(); let drag=null,pinch=0;
const onParcel=(x,y)=>{if(!W.parcel)return false; const p=cam.p(W.parcel[0],1.6,W.parcel[1]); return Math.hypot(x-p[0],y-p[1])<Math.max(16,2.4*cam.F/p[2])};
function thing(x,y){if(onParcel(x,y))return 'parcel'; const near=(wx,wy,wz,r)=>{const p=cam.p(wx,wy,wz); return Math.hypot(x-p[0],y-p[1])<Math.max(r,1.7*cam.F/p[2])};
  if(near(fig.x,fig.y+2.6,fig.z,20))return 'fig'; if(fig.sea<.3&&near(W.N.hd[0]+5,-3.2,W.N.hd[1]-3,18))return 'boat';
  for(const tr of W.trees)if(near(tr.x,tr.h+2.8,tr.z,12)){S.tree=tr; return 'tree'} return null}
const LINES=['Click any building. I’ll meet you there.','That green parcel is one order. Click it to ride along.','Hold Shift and drag to turn the whole world.','The stones go up to the AI island. Click anything up there.','Keys 1 to 8 jump along the order. Arrow keys walk.','Click the boat and I’ll sail across.'];
let sayI=0; function say(txt){const el=$('#say'); el.textContent=txt||LINES[sayI++%LINES.length]; el.classList.add('on'); fig.wave=true; S.sayUntil=performance.now()+4200}
function pick(x,y){let best=null,bs=1e9; for(const st of W.stations){const p=cam.p(st.x,st.h+st.top*.38,st.z),r=st.r*cam.F/p[2],d=Math.hypot(x-p[0],y-p[1])/r; if(d<1&&d<bs){bs=d;best=st}} return best}
function groundAt(x,y){let hit=null; for(const isl of W.islands){const g=cam.ground(x,y,isl.h); if(g&&SW.inside(isl.coast,g[0],g[1])&&(!hit||isl.h>hit.isl.h))hit={x:g[0],z:g[1],isl}} return hit}
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId,[e.clientX,e.clientY]); if(ptr.size===1)drag={x:e.clientX,y:e.clientY,moved:false,rot:e.shiftKey||e.button===2}; else{const a=[...ptr.values()]; pinch=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]); drag=null}});
cv.addEventListener('pointermove',e=>{S.mx=e.clientX/VW;
  if(ptr.has(e.pointerId)){const prev=ptr.get(e.pointerId); ptr.set(e.pointerId,[e.clientX,e.clientY]);
    if(ptr.size===2){const a=[...ptr.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]); if(pinch){begin('stay');view.goal=clamp(view.goal*pinch/d,view.walk*.6,view.fit)} pinch=d; return}
    if(drag){const dx=e.clientX-prev[0],dy=e.clientY-prev[1]; if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6){drag.moved=true;cv.classList.add('drag')}
      if(drag.moved&&drag.rot){view.turn+=dx*.006} else if(drag.moved&&S.mode==='roam'){const u=cam.dist/cam.F,fl=Math.hypot(cam.f[0],cam.f[2])||1,sp=Math.sin(cam.pitch); view.panX+=-cam.r[0]*dx*u+cam.f[0]/fl*dy*u/sp; view.panZ+=-cam.r[2]*dx*u+cam.f[2]/fl*dy*u/sp}} return}
  if(e.pointerType==='mouse'){const st=pick(e.clientX,e.clientY); setHot(st); const th=st?null:thing(e.clientX,e.clientY); W.parcelHot=th==='parcel'; if(th)cv.classList.add('hot'); else if(!st){const g=cam.dist>view.fit*.62&&groundAt(e.clientX,e.clientY); W.islands.forEach(i=>i.el.classList.toggle('hot',!!g&&g.isl===i)); cv.classList.toggle('hot',!!g)}}});
const up=e=>{const had=ptr.delete(e.pointerId); cv.classList.remove('drag'); if(ptr.size<2)pinch=0; if(!had||!drag)return; const d=drag; drag=null; if(d.moved)return;
  const st=pick(e.clientX,e.clientY); if(st){location.hash==='#/'+st.id?goTo(st.id,true):location.hash='#/'+st.id; return}
  const th=thing(e.clientX,e.clientY); if(th==='parcel'){begin('stay'); S.follow=true; view.goal=view.walk*1.5; fig.path=null; followChip(); return} if(S.follow){S.follow=false; followChip(); return}
  if(th==='fig'){begin('stay'); say(); return} if(th==='tree'){S.tree.kick=1; return}
  if(th==='boat'){begin('stay'); const l=W.onLand(fig.x,fig.z); view.goal=Math.min(view.goal,view.walk*1.7); travel(l&&l.id==='home'?'cw':'hd'); return}
  const g=groundAt(e.clientX,e.clientY); if(g&&cam.dist>view.fit*.62){goIsland(g.isl.id);return} begin(); if(g){hideHint();walkTo(g.x,g.z,g.isl)}};
cv.addEventListener('pointerup',up); cv.addEventListener('contextmenu',e=>e.preventDefault()); cv.addEventListener('pointercancel',e=>{ptr.delete(e.pointerId);drag=null});
cv.addEventListener('wheel',e=>{e.preventDefault(); begin('stay'); if(S.follow){S.follow=false;followChip()} view.goal=clamp(view.goal*Math.exp(e.deltaY*.0014),view.walk*.6,view.fit); $('#b-map').setAttribute('aria-pressed',far())},{passive:false});
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return; const k=e.key.length===1?e.key.toLowerCase():e.key;
  if(k==='Escape'){if(body.classList.contains('index'))body.classList.remove('index'); else exit(); return}
  if(body.classList.contains('index'))return;
  if(S.scene){if(k==='ArrowRight'||k==='ArrowLeft'){e.preventDefault();SW.scene.key(k)} else if(/^[1-8]$/.test(k))location.hash='#/'+SW.CHAIN[+k-1]; return}
  if(S.follow){S.follow=false;followChip()}
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d'].includes(k)){begin(); if(far())view.goal=view.walk; if(fig.path&&!fig.onArrive)fig.path=null; S.keys[k]=true; e.preventDefault()}
  else if(k==='Enter'&&S.near&&document.activeElement.tagName!=='A'&&document.activeElement.tagName!=='BUTTON')location.hash='#/'+S.near.id;
  else if(/^[1-8]$/.test(k)){location.hash='#/'+SW.CHAIN[+k-1]}
  else if(k==='m')toggleMap(); else if(k==='r')$('#b-rot').click(); else if(k==='+'||k==='=')$('#b-in').click(); else if(k==='-')$('#b-out').click()});
addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key; delete S.keys[k]}); addEventListener('blur',()=>{S.keys={}});

/* ───────── boot ───────── */
SW.app={S,fig,view,goTo,enter,exit,begin,nextOf,prevOf,leaveTo,goIsland};
resize();
const first=location.hash.replace(/^#\/?/,'');
if(W.byId[first]||REDUCE){S.t0-=30000; if(W.byId[first]){const st=W.byId[first]; fig.x=st.doorPt[0];fig.z=st.doorPt[1];fig.y=st.h;fig.wave=false; S.mode='roam'; body.classList.remove('title'); view.dist=view.goal=view.walk; cam.tx=st.x;cam.tz=st.z;cam.ty=st.h; enter(first)}}
(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(()=>{last=performance.now(); requestAnimationFrame(loop)});
})();
