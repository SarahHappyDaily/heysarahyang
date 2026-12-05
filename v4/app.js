/* app.js — camera, the walk, station panels, routes. */
(function(){
'use strict';
const {cam,world:W,clamp,lerp,smooth}=SW;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const cv=$('#world'),ctx=cv.getContext('2d'),body=document.body;
const REDUCE=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ALL=['trailhead',...SW.CHAIN,'agents','studio','workfx','strategy-agent','desk','town','small','site','lookout','hello'];
let VW=0,VH=0,dpr=1,portrait=false,last=0;
const fig={x:-126,z:-9,h:Math.PI/2,phase:0,run:0,path:null,pi:0,speed:26,wave:true,onArrive:null};
const view={dist:0,goal:0,walk:120,fit:330,panX:0,panZ:0,yawGoal:0,turn:0};
const S={mode:'title',active:null,hot:null,near:null,tour:null,ti:0,keys:{},t0:performance.now(),mx:.5,moved:false};

/* ───────── size ───────── */
function resize(){VW=innerWidth;VH=innerHeight;dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.round(VW*dpr);cv.height=Math.round(VH*dpr);cam.W=VW;cam.H=VH;portrait=VW<VH*.92;
  const F=(VH/2)/Math.tan(cam.fov/2); view.walk=3.4*F/clamp(VH*.056,36,54);
  const hw=portrait?88:136,hd=portrait?136:88; view.fit=Math.max(hw*F/(VW*.47),hd*Math.sin(.92)*F/(VH*.4));
  view.title=portrait?136*F/(VW*.47):view.fit*1.5; if(!view.dist){view.dist=view.title*1.2;view.goal=view.title;cam.yaw=view.turn;cam.tx=-8;cam.tz=2}
  if(S.mode==='title')view.goal=view.title; else if(view.goal>view.walk*1.6)view.goal=view.fit}
addEventListener('resize',resize);
const panelW=()=>$('#panel').getBoundingClientRect().width;

/* ───────── labels ───────── */
const labels=$('#labels');
W.stations.forEach(st=>{const a=document.createElement('a'); a.className='lab'+(st.big?' big':'')+(st.no?' num':'')+(['trailhead','lookout','hello','studio'].includes(st.id)?' keep':'')+(['strategy-agent','town','site','returns','transport'].includes(st.id)?' stag':''); a.href='#/'+st.id; a.innerHTML=(st.no?`<i>${st.no}</i>`:'')+`<span>${st.short}</span>`;
  a.addEventListener('pointerenter',()=>setHot(st)); a.addEventListener('pointerleave',()=>setHot(null)); a.addEventListener('focus',()=>setHot(st)); a.addEventListener('blur',()=>setHot(null));
  labels.appendChild(a); st.el=a});
function setHot(st){if(S.hot===st)return; if(S.hot){S.hot.hot=false;S.hot.el.classList.remove('hot')} S.hot=st; if(st){st.hot=true;st.el.classList.add('hot')} cv.classList.toggle('hot',!!st)}
function updateLabels(){labels.classList.toggle('far',cam.dist>view.walk*1.7); labels.classList.toggle('dense',cam.F/cam.dist<2.3);
  for(const st of W.stations){const g=W.intro>=9?1:clamp((W.intro-1.9-st.order*2.4)/.4,0,1),p=cam.p(st.x,st.top,st.z),on=g>.5&&p[0]>-60&&p[0]<VW+60&&p[1]>20&&p[1]<VH+10;
    st.el.classList.toggle('on',on); if(on)st.el.style.transform=`translate3d(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px,0) translate(-50%,-100%)`}}

/* ───────── the walk ───────── */
function setPath(pts,cb){fig.path=pts;fig.pi=1;fig.onArrive=cb||null;fig.wave=false;let L=0;for(let i=1;i<pts.length;i++)L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);fig.speed=clamp(L/2.3,26,170);
  if(REDUCE){const p=pts[pts.length-1];fig.x=p[0];fig.z=p[1];fig.path=null;fig.onArrive=null;cb&&cb()}}
function goTo(id,open){const st=W.byId[id]; if(!st)return; if(S.active)closePanel(true); view.goal=Math.min(view.goal,view.walk*1.25); $('#b-map').setAttribute('aria-pressed','false');
  const d=st.doorPt; if(Math.hypot(d[0]-fig.x,d[1]-fig.z)<1.5){open&&enter(id);return}
  let pts=W.route(W.nearestNode(fig.x,fig.z),st.door);
  // start from where we stand, skipping road points behind us
  let best=0,bd=1e9; for(let i=0;i<Math.min(pts.length,14);i++){const q=Math.hypot(pts[i][0]-fig.x,pts[i][1]-fig.z); if(q<bd){bd=q;best=i}}
  setPath([[fig.x,fig.z]].concat(pts.slice(best)),()=>{open&&enter(id)})}
function walkTo(x,z){if(!SW.inside(W.coast,x,z))return; if(S.active)closePanel(); setPath([[fig.x,fig.z],[x,z]]); fig.speed=clamp(Math.hypot(x-fig.x,z-fig.z)/1.6,24,80)}
const turn=(a,k)=>{let d=a-fig.h; while(d>Math.PI)d-=6.2832; while(d<-Math.PI)d+=6.2832; fig.h+=d*Math.min(1,k)};
function collide(x,z){for(const b of W.blockers){if(x>b[0]&&x<b[2]&&z>b[1]&&z<b[3]){const l=x-b[0],r=b[2]-x,n=z-b[1],s=b[3]-z,m=Math.min(l,r,n,s); if(m===l)x=b[0];else if(m===r)x=b[2];else if(m===n)z=b[1];else z=b[3]}} return [x,z]}
function updateFigure(dt){let moving=false; const ox=fig.x,oz=fig.z;
  if(fig.path){let step=fig.speed*dt; moving=true;
    while(step>0&&fig.pi<fig.path.length){const p=fig.path[fig.pi],dx=p[0]-fig.x,dz=p[1]-fig.z,d=Math.hypot(dx,dz);
      if(d<=step){fig.x=p[0];fig.z=p[1];fig.pi++;step-=d}else{fig.x+=dx/d*step;fig.z+=dz/d*step;turn(Math.atan2(dx,dz),dt*14);step=0}}
    if(fig.path.length===2){const c=collide(fig.x,fig.z); if(c[0]!==fig.x||c[1]!==fig.z){fig.x=c[0];fig.z=c[1];fig.pi=9}}
    if(fig.pi>=fig.path.length){fig.path=null;const cb=fig.onArrive;fig.onArrive=null;cb&&cb()}}
  else if(S.mode==='roam'&&!S.active){const K=S.keys,kx=(K.ArrowRight||K.d?1:0)-(K.ArrowLeft||K.a?1:0),ky=(K.ArrowUp||K.w?1:0)-(K.ArrowDown||K.s?1:0);
    if(kx||ky){const fl=Math.hypot(cam.f[0],cam.f[2])||1,fx=cam.f[0]/fl,fz=cam.f[2]/fl,l=Math.hypot(kx,ky),vx=(cam.r[0]*kx+fx*ky)/l,vz=(cam.r[2]*kx+fz*ky)/l;
      const c=collide(fig.x+vx*26*dt,fig.z+vz*26*dt); if(SW.inside(W.coast,c[0],c[1])){fig.x=c[0];fig.z=c[1]} turn(Math.atan2(vx,vz),dt*12); moving=true; fig.speed=26; fig.wave=false; hideHint()}}
  if(moving){fig.phase+=dt*(5.5+fig.speed*.16); view.panX*=1-Math.min(1,dt*4); view.panZ*=1-Math.min(1,dt*4);
    const tr=W.trail,lt=tr[tr.length-1]; if(!lt||Math.hypot(lt[0]-fig.x,lt[1]-fig.z)>1.6){tr.push([fig.x,fig.z]); if(tr.length>420)tr.shift()}}
  fig.run+=((moving?1:0)-fig.run)*Math.min(1,dt*9);
  // which door are we standing at?
  let near=null; if(S.mode==='roam'&&!S.active&&!fig.path)for(const st of W.stations){if(Math.hypot(st.doorPt[0]-fig.x,st.doorPt[1]-fig.z)<5.5){near=st;break}}
  if(near!==S.near){S.near=near; const b=$('#b-enter'); b.hidden=!near; if(near){b.firstChild.textContent='Go into '+near.name+' '; $('#hint').hidden=true}}}

/* ───────── camera ───────── */
function updateCamera(dt){const k=1-Math.exp(-dt*3.6),k2=1-Math.exp(-dt*5);
  view.dist+=(view.goal-view.dist)*k; cam.dist=view.dist;
  const zt=smooth((view.dist-view.walk*1.3)/(view.fit-view.walk*1.3)); cam.pitch=lerp(.6,.92,zt);
  const a=S.active,fx=a?a.x:fig.x,fz=a?a.z-(a.top*.18):fig.z;
  cam.tx+=(lerp(fx,-8,zt)+view.panX-cam.tx)*k2; cam.tz+=(lerp(fz,2,zt)+view.panZ-cam.tz)*k2;
  view.yawGoal=view.turn+(portrait&&S.mode!=='title'&&view.goal>view.walk*1.6?Math.PI/2:0); cam.yaw+=(view.yawGoal+(portrait?0:(S.mx-.5)*.09)-cam.yaw)*k;
  const ox=S.mode==='title'?(portrait?0:VW*.2):(a&&!portrait?-panelW()/2:0),oy=S.mode==='title'?(portrait?-VH*.29:VH*.03):(a&&portrait?-VH*.25:0);
  cam.ox+=(ox-cam.ox)*k; cam.oy+=(oy-cam.oy)*k; cam.update()}

/* ───────── draw ───────── */
const Tz=new Float32Array(3);
function draw(t){ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,VW,VH); W.ground(ctx,dpr,t,W.intro);
  if(W.intro<1.4)return; const items=[];
  const push=s=>{const b=s.base; cam.proj(b[0],b[1],b[2],Tz,0); if(Tz[2]<6||Tz[0]<-260||Tz[0]>VW+260||Tz[1]<-380||Tz[1]>VH+260)return; s._z=Tz[2]-(s.bias||0); items.push(s)};
  for(const s of W.solids)push(s);
  if(W.intro>4.4)for(const s of W.frame(t))push(s);
  push({base:[fig.x,0,fig.z],fig:1});
  items.sort((a,b)=>b._z-a._z);
  for(const s of items){if(s.fig)W.drawFigure(ctx,fig,t); else if(s.f){const g=W.grow(s); if(g>.01)SW.drawSolid(ctx,s,g)} else s.draw(ctx)}}

function frame(now){const dt=Math.min(.05,(now-last)/1000||0); last=now; const t=(now-S.t0)/1000; W.intro=REDUCE?99:t;
  updateFigure(dt); updateCamera(dt); draw(t); updateLabels()}
function loop(now){frame(now); requestAnimationFrame(loop)}
SW.step=ms=>{S.t0-=ms; frame(performance.now())};   // for testing with the tab hidden

/* ───────── panel ───────── */
const ICON={film:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.5v5l4.5-2.5z"/>',photo:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 16l5-4 4 3 3-2 6 4"/><circle cx="8.5" cy="9.5" r="1.3"/>',diagram:'<rect x="3" y="4" width="6" height="5"/><rect x="15" y="4" width="6" height="5"/><rect x="9" y="15" width="6" height="5"/><path d="M6 9v3h12V9M12 12v3"/>',screens:'<rect x="3" y="5" width="13" height="10" rx="1.5"/><rect x="14" y="9" width="7" height="11" rx="1.5"/>'};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
function mediaHTML(list){return `<div class="media">${list.map(m=>m.src?`<figure class="m ph"><img loading="lazy" src="${m.src}" alt="${esc(m.cap)}"><figcaption>${esc(m.cap)}</figcaption></figure>`
  :`<figure class="m"><div class="frame"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[m.kind]||ICON.photo}</svg><em>to be added</em><b>${esc(m.title)}</b><span>${esc(m.want)}</span></div></figure>`).join('')}</div>`}
function render(st){const c=SW.content[st.id],ci=SW.CHAIN.indexOf(st.id),q=SW.Q[st.id],h=[];
  h.push(`<p class="kick">${c.kicker}</p><h2 id="p-title">${c.title}</h2>`); if(c.where)h.push(`<p class="where">${c.where}</p>`); h.push(`<p class="lede">${c.lede}</p>`);
  if(ci>=0)h.push(`<ol class="rail" aria-label="The eight stops">${SW.CHAIN.map((id,i)=>`<li><a href="#/${id}"${i===ci?' class="cur" aria-current="step"':''} title="${esc(SW.content[id].title)}">${i+1}</a></li>`).join('')}</ol>`);
  if(c.rows)h.push(`<dl class="ledger">${c.rows.map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>`);
  if(c.media&&st.id!=='hello')h.push(mediaHTML(c.media));
  if(q)h.push(`<aside class="ask"><span>The question I ask here before an agent goes in</span><b>${q[0]}</b><p>${q[1]}</p></aside>`);
  if(c.html)h.push(typeof c.html==='function'?c.html():c.html);
  if(c.media&&st.id==='hello')h.push(mediaHTML(c.media));
  if(c.links)h.push(`<p class="links">${c.links.map(l=>`<a href="${l[1]}" target="_blank" rel="noopener">${l[0]} ↗</a>`).join('')}</p>`);
  if(c.more)h.push(`<p><a class="more" href="#/${c.more[0]}">${c.more[1]} →</a></p>`);
  const bd=$('#body'); bd.innerHTML=h.join(''); [...bd.children].forEach((e,i)=>e.style.setProperty('--k',Math.min(i,8))); bd.scrollTop=0;
  $$('[data-gen="dots"]',bd).forEach(b=>{for(let i=0;i<28;i++){const d=document.createElement('i'); if(i===19)d.className='hit'; b.appendChild(d)}});
  $$('[data-gen="squares"]',bd).forEach(b=>{for(let i=0;i<57;i++){const d=document.createElement('i'); d.className=i<15?'a':i<33?'b':''; b.appendChild(d)}});
  $$('.m img',bd).forEach(im=>im.addEventListener('click',()=>{const bx=$('#box'); $('img',bx).src=im.src; $('p',bx).textContent=im.alt; bx.classList.add('on')}));
  const p=$('#panel'); c.theme?p.dataset.theme=c.theme:delete p.dataset.theme;
  // footer: where next
  let nx,note; const T=S.tour;
  if(T&&T.stops[S.ti]===st.id){note=`${T.label} · stop ${S.ti+1} of ${T.stops.length}`; nx=T.stops[S.ti+1]}
  else{if(T)S.tour=null; const i=ALL.indexOf(st.id); nx=ALL[(i+1)%ALL.length]; note=ci>=0?`Stop ${ci+1} of 8 on the chain`:'Sarah’s map'}
  $('#foot').innerHTML=`<span class="where2">${note}</span>`+(nx?`<a class="next" href="#/${nx}" data-next="1">Next: ${esc(W.byId[nx].short)} →</a>`:`<button class="next" id="f-done">Back to the map</button>`);
  const dn=$('#f-done'); if(dn)dn.onclick=()=>{S.tour=null;closePanel()};
  const nb=$('[data-next]',p); if(nb&&T&&T.stops[S.ti]===st.id)nb.addEventListener('click',()=>{S.ti++})}
function enter(id){const st=W.byId[id]; if(S.active&&S.active!==st)S.active.active=false; S.active=st; st.active=true; render(st); body.classList.add('open'); $('#panel').setAttribute('aria-hidden','false');
  view.goal=view.walk*(st.big?1.05:.84)*(portrait?1.4:1); view.panX=view.panZ=0; turn(Math.atan2(st.x-fig.x,st.z-fig.z),1); if(location.hash!=='#/'+id)history.pushState(null,'','#/'+id); hideHint(); setTimeout(()=>$('#body').focus({preventScroll:true}),300)}
function closePanel(keep){if(!S.active)return; S.active.active=false; S.active=null; body.classList.remove('open'); $('#panel').setAttribute('aria-hidden','true'); if(!keep){view.goal=view.walk; if(location.hash)history.pushState(null,'',location.pathname+location.search)}}
function route(){const id=location.hash.replace(/^#\/?/,''); if(W.byId[id]){if(S.mode==='title')begin(); if(!S.active||S.active.id!==id)goTo(id,true)} else if(S.active)closePanel()}
addEventListener('hashchange',route); addEventListener('popstate',route);
$('#p-close').onclick=()=>closePanel();

/* ───────── routes, index, controls ───────── */
function begin(tour){if(S.mode==='title'){S.mode='roam'; body.classList.remove('title'); view.goal=view.walk; if(S.t0>performance.now()-6000)S.t0=performance.now()-6000}
  if(tour&&SW.TOURS[tour]){S.tour=SW.TOURS[tour]; S.ti=0; body.classList.remove('index'); goTo(S.tour.stops[0],true)}
  else if(tour==='wander'&&!fig.path&&fig.x<-120)setPath([[fig.x,fig.z]].concat(W.route('st','n1')))}
const tourBtn=(k,cls)=>{const T=SW.TOURS[k]; return cls==='rt'?`<button class="rt" data-go="${k}"><b>${T.label}</b><span>${T.note}</span></button>`:`<button class="pill" data-go="${k}">${T.label.replace(/^I’m |^I |^Show me /,'').replace(/^./,c=>c.toUpperCase())}</button>`};
$('#routes').innerHTML=Object.keys(SW.TOURS).map(k=>tourBtn(k,'rt')).join(''); $('#tourbtns').innerHTML=Object.keys(SW.TOURS).map(k=>tourBtn(k,'pill')).join('');
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]'); if(b)begin(b.dataset.go)});
const li=ids=>ids.map(id=>`<li><a href="#/${id}">${esc(W.byId[id].name)}</a></li>`).join('');
$('#index-in').innerHTML=`<h2>Everything on the map</h2>
 <div><h3>If you’re hiring an AI PM</h3><ol>${li(SW.TOURS.hire.stops)}</ol></div>
 <div><h3>If you work in supply chain</h3><ol>${li(SW.CHAIN)}</ol></div>
 <div><h3>Things I built</h3><ol>${li(SW.TOURS.build.stops)}</ol></div>
 <div><h3>About me</h3><ol>${li(['trailhead','lookout','hello'])}</ol></div>`;
$('#b-index').onclick=()=>body.classList.toggle('index'); $('#i-close').onclick=()=>body.classList.remove('index');
$('#index-in').addEventListener('click',e=>{if(e.target.closest('a'))body.classList.remove('index')});
const toggleMap=on=>{if(S.mode==='title')begin(); const m=on===undefined?view.goal<view.walk*1.6:on; if(m&&S.active)closePanel(); view.goal=m?view.fit:view.walk; view.panX=view.panZ=0; $('#b-map').setAttribute('aria-pressed',m)};
$('#b-map').onclick=()=>toggleMap(); $('#brand').onclick=()=>toggleMap(true);
$('#b-in').onclick=()=>{view.goal=clamp(view.goal*.72,view.walk*.6,view.fit)}; $('#b-out').onclick=()=>{view.goal=clamp(view.goal*1.38,view.walk*.6,view.fit)};
$('#b-rot').onclick=()=>{view.turn+=Math.PI/2};
$('#b-enter').onclick=()=>S.near&&enter(S.near.id);
$('#box').onclick=()=>$('#box').classList.remove('on');
function hideHint(){if(!S.moved){S.moved=true; $('#hint').style.opacity=0}}

/* ───────── pointer, wheel, keys ───────── */
const ptr=new Map(); let drag=null,pinch=0;
function pick(x,y){let best=null,bs=1e9; for(const st of W.stations){const p=cam.p(st.x,st.top*.38,st.z),r=st.r*cam.F/p[2],d=Math.hypot(x-p[0],y-p[1])/r; if(d<1&&d<bs){bs=d;best=st}} return best}
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId,[e.clientX,e.clientY]); if(ptr.size===1)drag={x:e.clientX,y:e.clientY,moved:false}; else{const a=[...ptr.values()]; pinch=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]); drag=null}});
cv.addEventListener('pointermove',e=>{S.mx=e.clientX/VW;
  if(ptr.has(e.pointerId)){const prev=ptr.get(e.pointerId); ptr.set(e.pointerId,[e.clientX,e.clientY]);
    if(ptr.size===2){const a=[...ptr.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]); if(pinch)view.goal=clamp(view.goal*pinch/d,view.walk*.6,view.fit); pinch=d; return}
    if(drag){const dx=e.clientX-prev[0],dy=e.clientY-prev[1]; if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6){drag.moved=true;cv.classList.add('drag')}
      if(drag.moved&&S.mode==='roam'){const u=cam.dist/cam.F,fl=Math.hypot(cam.f[0],cam.f[2])||1,sp=Math.sin(cam.pitch); view.panX+=-cam.r[0]*dx*u+cam.f[0]/fl*dy*u/sp; view.panZ+=-cam.r[2]*dx*u+cam.f[2]/fl*dy*u/sp}} return}
  if(e.pointerType==='mouse')setHot(S.mode==='roam'||S.mode==='title'?pick(e.clientX,e.clientY):null)});
const up=e=>{const had=ptr.delete(e.pointerId); cv.classList.remove('drag'); if(ptr.size<2)pinch=0; if(!had||!drag)return; const d=drag; drag=null; if(d.moved)return;
  const st=pick(e.clientX,e.clientY); if(S.mode==='title')begin(st?null:'wander'); if(st){if(S.active&&S.active.id===st.id)return; if(location.hash==='#/'+st.id)goTo(st.id,true); else location.hash='#/'+st.id} else{const g=cam.ground(e.clientX,e.clientY); if(g){hideHint();walkTo(g[0],g[1])}}};
cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',e=>{ptr.delete(e.pointerId);drag=null});
cv.addEventListener('wheel',e=>{e.preventDefault(); if(S.mode==='title')begin(); view.goal=clamp(view.goal*Math.exp(e.deltaY*.0014),view.walk*.6,view.fit); $('#b-map').setAttribute('aria-pressed',view.goal>view.walk*1.6)},{passive:false});
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return; const k=e.key.length===1?e.key.toLowerCase():e.key;
  if(k==='Escape'){if($('#box').classList.contains('on'))$('#box').classList.remove('on'); else if(body.classList.contains('index'))body.classList.remove('index'); else closePanel(); return}
  if(S.active||body.classList.contains('index'))return;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d'].includes(k)){if(S.mode==='title')begin(); if(fig.path&&!fig.onArrive)fig.path=null; S.keys[k]=true; e.preventDefault()}
  else if(k==='Enter'&&S.near&&document.activeElement.tagName!=='A'&&document.activeElement.tagName!=='BUTTON'){enter(S.near.id)}
  else if(k==='m')toggleMap(); else if(k==='r')$('#b-rot').click(); else if(k==='+'||k==='=')$('#b-in').click(); else if(k==='-')$('#b-out').click()});
addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key; delete S.keys[k]}); addEventListener('blur',()=>{S.keys={}});

/* ───────── boot ───────── */
resize();
const first=location.hash.replace(/^#\/?/,'');
if(W.byId[first]||REDUCE){S.t0-=30000; if(W.byId[first]){const st=W.byId[first]; fig.x=st.doorPt[0];fig.z=st.doorPt[1];fig.wave=false; S.mode='roam'; body.classList.remove('title'); view.dist=view.goal=view.walk; cam.tx=st.x;cam.tz=st.z; enter(first)}}
(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(()=>{last=performance.now(); requestAnimationFrame(loop)});
SW.app={S,fig,view,goTo,enter,closePanel,begin};
})();
