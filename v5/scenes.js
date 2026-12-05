/* scenes.js — what you see when you walk into a station: a few full-screen beats, each with one idea and one thing that moves.
   Every station follows the same order: what it is → what I built → what changed → what it taught me to ask before an agent goes in. */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const {clamp,hash}=SW,esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const LAYER={home:'Home',floor:'I · The Floor',systems:'II · The Systems',agents:'III · The Agents'};
const ICON={film:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.5v5l4.5-2.5z"/>',photo:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 16l5-4 4 3 3-2 6 4"/><circle cx="8.5" cy="9.5" r="1.3"/>',diagram:'<rect x="3" y="4" width="6" height="5"/><rect x="15" y="4" width="6" height="5"/><rect x="9" y="15" width="6" height="5"/><path d="M6 9v3h12V9M12 12v3"/>',screens:'<rect x="3" y="5" width="13" height="10" rx="1.5"/><rect x="14" y="9" width="7" height="11" rx="1.5"/>'};
const slotHTML=m=>`<figure class="slot"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[m.kind]||ICON.photo}</svg><em>to be added</em><b>${esc(m.title)}</b><span>${esc(m.want)}</span></figure>`;
const loop=fn=>{let raf,on=false; const f=n=>{if(!on)return; fn(n); raf=requestAnimationFrame(f)}; return {start(){on=true; raf=requestAnimationFrame(f)},stop(){on=false; cancelAnimationFrame(raf)}}};
const fit=cv=>{const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1); cv.width=r.width*d; cv.height=r.height*d; const c=cv.getContext('2d'); c.setTransform(d,0,0,d,0,0); return [c,r.width,r.height]};
const css=n=>getComputedStyle($('#scene')).getPropertyValue(n).trim();

/* ───────── things that move ───────── */
const V={};
V.big=t=>el=>{el.innerHTML=`<div class="v-big">${t}</div>`};
V.slots=list=>el=>{el.innerHTML=`<div class="v-slots">${list.filter(m=>!m.src).map(slotHTML).join('')}</div>`};
V.ledger=rows=>el=>{el.innerHTML=`<dl class="v-ledger">${rows.map((r,i)=>`<div style="--i:${i}"><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>`};
V.list=(items,cls)=>el=>{el.innerHTML=`<ol class="v-list ${cls||''}">${items.map((t,i)=>`<li style="--i:${i}">${t}</li>`).join('')}</ol>`};
// two parcels leave at the same click; one ships at hour 13, the other at hour 38
V.race=el=>{el.innerHTML=`<div class="v-race"><div class="lane"><span>Before</span><div class="trk"><i></i></div><b data-h="38">0h</b></div><div class="lane"><span>After</span><div class="trk"><i></i></div><b data-h="13">0h</b></div><p class="rax"><span>click</span><span>shipped</span></p><button class="again">Run it again</button></div>`;
  let raf; const bs=$$('b',el),ps=$$('.trk i',el),run=()=>{cancelAnimationFrame(raf); const t0=performance.now(),D=8200,f=n=>{const hrs=Math.min(38,(n-t0)/D*38); bs.forEach((b,i)=>{const H=+b.dataset.h,h=Math.min(H,hrs); b.textContent=Math.round(h)+'h'; ps[i].style.left=(h/H*100)+'%'; ps[i].classList.toggle('done',h>=H); b.classList.toggle('done',h>=H)}); if(hrs<38)raf=requestAnimationFrame(f)}; raf=requestAnimationFrame(f)};
  $('.again',el).onclick=run; return {start:run,stop(){cancelAnimationFrame(raf)}}};
V.dots=el=>{el.innerHTML=`<div class="v-dots">${Array.from({length:40},(_,i)=>`<i style="--i:${i}"${i<4?' class="was"':''}></i>`).join('')}</div><p class="v-note"><b>Each dot is 100,000 units a year.</b> Four became forty.</p>`};
// the warehouse floor plan, drawn line by line
V.plan=el=>{let s='',i=0; const L=(d,c)=>{s+=`<path class="dr ${c||''}" pathLength="1" style="--i:${i++}" d="${d}"/>`},T=(x,y,t)=>{s+=`<text x="${x}" y="${y}" style="--i:${i}">${t}</text>`};
  L('M20 20H580V340H20Z'); for(let k=0;k<6;k++)L(`M${60+k*44} 340v-16h28v16`); L('M20 250H170V340'); T(34,300,'receiving');
  for(let k=0;k<9;k++)L(`M${200+k*30} 50V230`,'rk'); T(200,40,'racking'); L('M440 250H580','');T(462,300,'pack-out'); L('M185 250V60H215V245H245V60H275V245H305V60H335V245H365V60H395V245H425V60H455V245H500V320','pk'); T(300,262,'one pick path');
  el.innerHTML=`<svg class="v-plan" viewBox="0 0 600 360">${s}</svg><p class="v-note">A drawing of the idea, not the actual plan. The real layout and a go-live photo go here.</p>`};
// drag through the build photos
V.scrub=ph=>el=>{el.innerHTML=`<div class="v-scrub">${ph.map(p=>`<img src="${p.src}" alt="${esc(p.cap)}">`).join('')}<div class="ui"><p></p><input type="range" min="0" max="${(ph.length-1)*100}" value="0" aria-label="Move through the build"><div class="tk">${ph.map((_,i)=>`<span>${i+1}</span>`).join('')}</div></div></div>`;
  const im=$$('img',el),r=$('input',el),cap=$('.ui p',el); let raf,auto=true,t0; const set=v=>{const f=v/100,b=Math.floor(f); im.forEach((m,i)=>m.style.opacity=i<=b?1:i===b+1?f-b:0); cap.textContent=ph[Math.round(f)].cap};
  r.addEventListener('input',()=>{auto=false;set(+r.value)}); set(0);
  return {start(){auto=true;t0=performance.now(); const f=n=>{if(!auto)return; const u=((n-t0)/15000)%1.15,v=Math.min(1,u)*(ph.length-1)*100; r.value=v; set(v); raf=requestAnimationFrame(f)}; raf=requestAnimationFrame(f)},stop(){auto=false;cancelAnimationFrame(raf)}}};
// robots carrying totes over a storage grid to the pick ports
V.grid=el=>{el.innerHTML=`<div class="v-sim"><p class="meter"><b>0</b> totes to the ports</p><canvas></canvas><p class="v-note">An illustration. The shape is the point, not the numbers.</p></div>`; const cv=$('canvas',el),m=$('.meter b',el),GX=16,GY=10; let bots=[],n=0,last=0,ctx,W,H;
  const reset=()=>{bots=Array.from({length:18},(_,i)=>({x:Math.floor(hash(i)*GX),y:Math.floor(hash(i+40)*(GY-1)),px:0,py:0,tx:0,ty:0,full:false})); bots.forEach(b=>{b.px=b.x;b.py=b.y;b.tx=Math.floor(hash(b.x*7+b.y)*GX);b.ty=Math.floor(hash(b.x+b.y*5)*(GY-1))}); n=0};
  const L=loop(now=>{if(now-last>260){last=now; for(const b of bots){if(b.x!==b.tx)b.x+=Math.sign(b.tx-b.x); else if(b.y!==b.ty)b.y+=Math.sign(b.ty-b.y); else if(b.full){b.full=false;n++;m.textContent=n;b.tx=Math.floor(Math.random()*GX);b.ty=Math.floor(Math.random()*(GY-1))} else{b.full=true;b.tx=2+3*Math.floor(Math.random()*5);b.ty=GY-1}}}
    const cw=W/GX,ch=H/(GY+.8),ink=css('--ink'),em=css('--em'); ctx.clearRect(0,0,W,H); ctx.strokeStyle=ink; ctx.globalAlpha=.25; ctx.lineWidth=1; ctx.beginPath(); for(let i=0;i<=GX;i++){ctx.moveTo(i*cw,0);ctx.lineTo(i*cw,GY*ch)} for(let j=0;j<=GY;j++){ctx.moveTo(0,j*ch);ctx.lineTo(W,j*ch)} ctx.stroke(); ctx.globalAlpha=1;
    for(let k=0;k<5;k++){ctx.strokeRect((2+3*k)*cw+cw*.1,GY*ch+4,cw*.8,ch*.5)}
    for(const b of bots){b.px+=(b.x-b.px)*.22;b.py+=(b.y-b.py)*.22; const x=b.px*cw+cw*.18,y=b.py*ch+ch*.18,w=cw*.64,h=ch*.64; ctx.fillStyle=b.full?em:css('--paper'); ctx.strokeStyle=ink; ctx.lineWidth=1.4; ctx.beginPath(); ctx.roundRect(x,y,w,h,4); ctx.fill(); ctx.stroke(); if(b.full){ctx.fillStyle=css('--paper');ctx.fillRect(x+w*.34,y+h*.34,w*.32,h*.32)}}});
  return {start(){[ctx,W,H]=fit(cv); reset(); L.start()},stop:L.stop}};
V.foot=el=>{el.innerHTML=`<div class="v-foot"><div class="a"><span>a conventional floor</span></div><div class="b"><span>the same work, one tenth of the space</span></div></div>`};
V.lanes=el=>{let s=''; for(let p=0;p<3;p++){const y=70+p*80; s+=`<path class="dr" pathLength="1" style="--i:${p}" d="M40 ${y}H470"/><text x="40" y="${y-14}">program ${p+1}</text>`; for(let v=0;v<4;v++)s+=`<circle class="pop" style="--i:${p*4+v+3}" cx="${120+v*90+p*14}" cy="${y}" r="7"/>`}
  el.innerHTML=`<svg class="v-plan" viewBox="0 0 560 320">${s}<path class="dr pk" pathLength="1" style="--i:8" d="M470 30V290"/><text x="482" y="44">the holiday</text><text x="40" y="304">each dot is one vendor hand-off</text></svg>`};
// the agent loop
V.loop=el=>{const n=[['Inputs','transcripts · one ledger per quantity · live systems · production data, re-derived'],['Agents','author drafts · admin keeps the decision log · reviewers built from real reviews'],['Gates','cold review with a pass bar · blind A/B · machine checks'],['Me','framing · anchor calls · taste · nothing sends until I say ok'],['Feedback','corrections, dated · learning cards · an enforcement ledger']];
  el.innerHTML=`<div class="v-loop"><div class="row">${n.map((x,i)=>`<div class="nd" style="--i:${i}"><b>${x[0]}</b><span>${x[1]}</span></div>`).join('<i class="ar">→</i>')}</div><p class="back">↺ corrections come back as rules</p><div class="trio"><div><b>25</b>skills</div><div><b>9</b>agents</div><div><b>14</b>hooks</div></div></div>`};
V.exam=el=>{el.innerHTML=`<div class="v-exam"><div class="d">${'<i></i>'.repeat(28)}</div><p class="ct"><b>0</b> of 28 caught</p></div>`; const d=$$('.d i',el),c=$('.ct b',el); let tm=[];
  return {start(){d.forEach(x=>x.className=''); c.textContent='0'; d.forEach((x,i)=>tm.push(setTimeout(()=>{x.className=i===19?'hit':'miss'; if(i===19)c.textContent='1'},500+i*150)))},stop(){tm.forEach(clearTimeout);tm=[]}}};
V.facts=el=>{const f=[['267','deliveries in the baseline. Three weeks of my own work, tracked weekly with confidence intervals.'],['74.5%','accepted first time. The number the whole system exists to move.'],['11%','corrections per delivery, counted from my replies. The agent’s opinion of itself doesn’t count.'],['54% vs 50','A judge agent agreed with me 54% of the time against a coin flip. It stays a reminder, not a gate.'],['4 of 4','blind A/B rounds won by the skill, up from 2 of 4 after one round of fixes.'],['69% / 73%','precision and recall on my evidence gate. The bar to let it block is 90% recall, so for now it only watches.']];
  el.innerHTML=`<ul class="v-facts">${f.map((x,i)=>`<li style="--i:${i}"><b>${x[0]}</b>${x[1]}</li>`).join('')}</ul>`};
V.funnel=el=>{el.innerHTML=`<div class="v-fun"><div class="row">${[['383','dated corrections'],['37','learning cards'],['57','ledger rows'],['15','live as hard checks']].map((x,i)=>`<div style="--i:${i}"><b>${x[0]}</b>${x[1]}</div>`).join('<i>→</i>')}</div><div class="sq57">${Array.from({length:57},(_,i)=>`<i class="${i<15?'a':i<33?'b':''}" style="--i:${i}"></i>`).join('')}</div><p class="v-note">15 enforced · 18 upgrading to a hard check · 24 still text only</p></div>`};
V.split=el=>{const r=[['0 Anchor','Drafting from transcripts','Judging what the real object is'],['1 Root in source','Extraction and capture',''],['2 Frame','Proposing candidate groupings','Choosing the chain'],['3 Pressure-test','Mapping and definition checks',''],['4 Consolidate','Most of it. The first agent target.',''],['5 Target state','Assembly','Taste'],['6 Competitors','The teardown itself','The “so what”'],['7 Commit','Mechanical checks on the measures','The statement']];
  el.innerHTML=`<table class="v-split"><thead><tr><th>The move</th><th>An agent can take</th><th>Stays with me</th></tr></thead><tbody>${r.map((x,i)=>`<tr style="--i:${i}"><td><b>${x[0]}</b></td><td>${x[1]}</td><td>${x[2]}</td></tr>`).join('')}</tbody></table>`};
V.film=(t,note)=>el=>{el.innerHTML=`<div class="v-film"><div class="scr"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M10 8v8l6-4z"/></svg><em>to be added</em></div><p><b>${t}</b>${note}</p></div>`};
// almost every parcel lands before the date it was promised
V.early=el=>{let s='<path d="M40 150H560" class="dr" pathLength="1" style="--i:0"/><path class="dr pk" pathLength="1" style="--i:2" d="M430 40V190"/><text x="438" y="52">the date we promised</text><text x="40" y="186">earlier</text>';
  for(let i=0;i<22;i++){const x=i<20?120+hash(i)*290:450+hash(i)*60; s+=`<rect class="pop" style="--i:${i+4}" x="${x}" y="${132-hash(i+9)*70}" width="13" height="13" rx="2"/>`}
  el.innerHTML=`<svg class="v-plan" viewBox="0 0 600 220">${s}</svg><p class="v-note">An illustration of the pattern, not the data.</p>`};
// aim the light at a stop; it shows the question that stop taught me
V.beam=el=>{const ids=SW.CHAIN.slice(),Q=ids.map(id=>[SW.content[id].title,SW.Q[id][0],SW.Q[id][1],id]); Q.splice(1,0,['Plan & buy','Where is the undo line?','When an agent negotiates with a supplier, the line sits at the first message the supplier can accept as written. It does not sit at the purchase order.','plan']);
  const P=Q.map((_,i)=>{const a=(200+i*140/(Q.length-1))*Math.PI/180; return [400+Math.cos(a)*330,400+Math.sin(a)*300]});
  el.innerHTML=`<div class="v-beam"><svg viewBox="0 0 800 430"><path class="bm" d=""/>${P.map((p,i)=>`<g class="st" data-i="${i}"><circle cx="${p[0]}" cy="${p[1]}" r="17"/><text x="${p[0]}" y="${p[1]+5}">${i+1}</text></g>`).join('')}<path class="lh" d="M385 430L391 372H409L415 430ZM386 372H414V362H386ZM392 362V350H408V362M389 350L400 340L411 350Z"/></svg><div class="q"><p class="k"></p><h3></h3><p class="a"></p></div></div>`;
  let cur=-1,tm,auto=true; const bm=$('.bm',el),g=$$('.st',el),k=$('.q .k',el),h=$('.q h3',el),a=$('.q .a',el),svg=$('svg',el);
  const sel=i=>{if(i===cur)return; cur=i; const p=P[i],dx=p[0]-400,dy=p[1]-356,l=Math.hypot(dx,dy),nx=-dy/l*26,ny=dx/l*26; bm.setAttribute('d',`M400 356L${p[0]+nx} ${p[1]+ny}L${p[0]-nx} ${p[1]-ny}Z`); g.forEach((x,j)=>x.classList.toggle('on',j===i)); k.textContent=Q[i][0]; h.textContent=Q[i][1]; a.textContent=Q[i][2]};
  svg.addEventListener('pointermove',e=>{auto=false; const r=svg.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*800,y=(e.clientY-r.top)/r.height*430; let b=0,bd=1e9; P.forEach((p,i)=>{const d=Math.hypot(p[0]-x,p[1]-y); if(d<bd){bd=d;b=i}}); sel(b)});
  g.forEach((x,i)=>x.addEventListener('click',()=>{auto=false;sel(i)}));
  return {start(){sel(0); auto=true; tm=setInterval(()=>{if(auto)sel((cur+1)%Q.length)},4200)},stop(){clearInterval(tm)},key(d){auto=false; sel((cur+d+Q.length)%Q.length)}}};
// three layers on one axis
V.layers=el=>{const rows=[['The agents','agents',[['strategy-agent',.66],['workfx',.78],['agents',.88],['studio',.97]]],['The systems','systems',[['plan',.16],['routing',.44],['promise',.54],['transport',.64],['returns',.72]]],['The floor','floor',[['warehouse',.1],['robotic',.36],['lastmile',.6]]]];
  el.innerHTML=`<div class="v-lay"><div class="era"><span style="left:4%">Yamibuy · 2014–2018</span><span style="left:30%">Nordstrom · 2018–now</span><span style="left:74%">side company · 2025–now</span></div>${rows.map((r,i)=>`<div class="ln l-${r[1]}" style="--i:${2-i}"><b>${r[0]}</b><div class="ax">${r[2].map(m=>`<a href="#/${m[0]}" style="left:${m[1]*100}%" title="${esc(SW.world.byId[m[0]].name)}"><span>${esc(SW.world.byId[m[0]].short)}</span></a>`).join('')}</div></div>`).join('')}<p class="v-note">Each mark is one project. They sit in the right era, not on exact dates. Click one to go there.</p>
  <ol class="places">${[['Chengdu','where I’m from'],['Changchun','Jilin University'],['Los Angeles','USC, then Yamibuy'],['Seattle','Nordstrom'],['Bentonville','now']].map(p=>`<li><b>${p[0]}</b>${p[1]}</li>`).join('')}</ol></div>`};
// particles that gather into a tree while you hold
V.tree=el=>{el.innerHTML=`<div class="v-tree"><canvas></canvas><p class="v-note">Press and hold. In the original, you close your fist in front of the camera.</p></div>`; const cv=$('canvas',el); let ctx,W,H,P=[],g=0,hold=false,auto=0;
  const L=loop(now=>{auto+=.016; const want=hold||(auto%7>3.5)?1:0; g+=(want-g)*.05; ctx.clearRect(0,0,W,H); const ink=css('--ink'),em=css('--em'),gold=css('--gold');
    for(const p of P){const a=p.a+now*.0004*(1+p.k),tx=W/2+Math.cos(a)*p.r*H*.3,ty=H*.14+p.t*H*.68,x=p.x*W+(tx-p.x*W)*g+Math.sin(now*.001+p.k*9)*6*(1-g),y=p.y*H+(ty-p.y*H)*g; ctx.fillStyle=p.k>.93?gold:p.k>.5?em:ink; ctx.globalAlpha=.35+.65*g*p.k+.2; ctx.beginPath(); ctx.arc(x,y,1.1+p.k*1.4,0,6.3); ctx.fill()} ctx.globalAlpha=1});
  cv.addEventListener('pointerdown',()=>hold=true); addEventListener('pointerup',()=>hold=false);
  return {start(){[ctx,W,H]=fit(cv); P=Array.from({length:900},(_,i)=>{const t=Math.pow(hash(i),.8); return {x:hash(i+1),y:hash(i+2),t,r:t*(.6+hash(i+3)*.4),a:hash(i+4)*6.28+t*14,k:hash(i+5)}}); L.start()},stop:L.stop}};
V.grid91=el=>{const out=new Set(); let k=0; while(out.size<24)out.add(Math.floor(hash(k++*3.7)*91)); el.innerHTML=`<div class="v-91">${Array.from({length:91},(_,i)=>`<i class="${out.has(i)?'x':''}" style="--i:${i}"></i>`).join('')}</div><p class="v-note"><b>91 lessons audited. 24 pulled.</b> A lesson that breaks a house rule comes off the shelf.</p>`};
V.cal=el=>{el.innerHTML=`<div class="v-cal"><div class="days">${Array.from({length:8},(_,i)=>`<i><span>day ${i+1}</span></i>`).join('')}<b class="mk"><span>arrives by</span></b></div><p class="v-note"><b>−2.5 days on the promise. Conversion up 5%.</b> The marker shows the size of the move, not real dates.</p></div>`};
// one order, many places it could ship from
V.net=el=>{el.innerHTML=`<div class="v-sim"><canvas></canvas><p class="v-note">An illustration: every dot is a place an order could ship from. The real network has 400+.</p></div>`; const cv=$('canvas',el); let ctx,W,H,N=[],o=null,t0=0;
  const L=loop(now=>{if(!o||now-t0>2600){t0=now; const x=.1+Math.random()*.8,y=.12+Math.random()*.76,c=N.map((n,i)=>[Math.hypot(n[0]-x,n[1]-y)+n[2]*.12,i]).sort((a,b)=>a[0]-b[0]).slice(0,6); o={x,y,c,win:c[Math.floor(Math.random()*2)][1]}}
    const u=(now-t0)/2600,ink=css('--ink'),em=css('--em'); ctx.clearRect(0,0,W,H); ctx.fillStyle=ink; for(const n of N){ctx.globalAlpha=.3; ctx.beginPath(); ctx.arc(n[0]*W,n[1]*H,1.8,0,6.3); ctx.fill()} ctx.globalAlpha=1;
    for(const c of o.c){const n=N[c[1]],w=c[1]===o.win&&u>.5; if(!w&&u>.55)continue; ctx.strokeStyle=w?em:ink; ctx.globalAlpha=w?1:.35; ctx.lineWidth=w?2:1; ctx.beginPath(); ctx.moveTo(o.x*W,o.y*H); const k=Math.min(1,u*3); ctx.lineTo(o.x*W+(n[0]-o.x)*W*k,o.y*H+(n[1]-o.y)*H*k); ctx.stroke(); if(w){ctx.fillStyle=em;ctx.beginPath();ctx.arc(n[0]*W,n[1]*H,5,0,6.3);ctx.fill()}}
    ctx.globalAlpha=1; ctx.strokeStyle=em; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(o.x*W,o.y*H,7+Math.sin(now*.008)*2,0,6.3); ctx.stroke()});
  return {start(){[ctx,W,H]=fit(cv); N=Array.from({length:420},(_,i)=>[.04+hash(i)*.92,.06+hash(i+500)*.88,hash(i+900)]); o=null; L.start()},stop:L.stop}};
V.xray=el=>{el.innerHTML=`<button class="xr" aria-pressed="false">Turn the paper off</button>`; const b=$('button',el); b.onclick=()=>{SW.xray=!SW.xray; b.setAttribute('aria-pressed',SW.xray); b.textContent=SW.xray?'Turn the paper back on':'Turn the paper off'}; return {stop(){SW.xray=false; b.textContent='Turn the paper off'}}};
V.writing=el=>{const w=SW.WRITING; el.innerHTML=w.length?`<ol class="v-wr">${w.map((p,i)=>`<li style="--i:${i}"><a href="${p.url}" target="_blank" rel="noopener"><span>${esc(p.date||'')} · ${esc(p.where||'')}</span><b>${esc(p.title)}</b><i>${esc(p.line||'')}</i></a></li>`).join('')}</ol>`:`<div class="v-empty"><b>The first pieces are being written.</b><span>Each essay gets a line here: title, date, one sentence, a link. The list grows down the page.</span></div>`};

/* ───────── the beats for each station ───────── */
const CUSTOM={
warehouse:c=>[
 {k:'What I built',h:'The building, and the software that ran it.',p:'240,000 square feet, layout to go-live, in under two months. A warehouse management system built in house in three months, for desktop, mobile and web.',viz:V.plan},
 {k:'What changed · speed',h:'Click to ship went from 38 hours to 13.',p:'Both parcels leave at the same click. Watch when each one ships.',viz:V.race},
 {k:'What changed · scale',h:'Ten times the throughput.',p:'From 400K to 4M+ units a year, with inventory accuracy up 28%.',viz:V.dots},
 {k:'From the floor',h:'What it looked like.',p:'Photos and screens from the building go here.',viz:V.slots(c.media)}],
robotic:c=>[
 {cls:'bleed',k:'What I built',h:'An empty floor became Nordstrom’s first robotic fulfillment center.',p:'Five photos from the build. Drag to move through it.',viz:V.scrub(c.media.filter(m=>m.src))},
 {k:'How it works',h:'The goods come to the person.',p:'Robots carry totes across a storage grid to the pick ports, so nobody walks the aisles.',viz:V.grid},
 {k:'What changed',h:'The same work in a tenth of the footprint.',p:'−90% footprint.',viz:V.foot},
 {k:'What it took',h:'Three programs, four vendors, one holiday deadline.',p:'Plus an operations-support app I built for the floor, which cut troubleshooting time by 70%.',viz:V.lanes}],
promise:c=>[
 {k:'What I built',h:'The delivery date a customer sees before they buy.',p:'An ML promise system, tuned by continuous experimentation.',viz:V.cal},
 {k:'What else changed',h:'The same promise, for sellers who aren’t us.',p:'And the work that is in flight now.',viz:V.ledger(c.rows.slice(1))}],
routing:c=>[
 {k:'What I built',h:'Which building ships this order, and why that one.',p:'ML order routing across 400+ locations. I co-defined features, scoring logic and evaluation metrics with data science.',viz:V.net},
 {k:'What it took',h:'Eleven functions, one launch.',p:'Next-generation distributed order management with intelligent order allocation, from design through A/B test to launch.',viz:V.big('11')}],
agents:()=>[
 {k:'The system',h:'Agents do the work. Checks run before a leader sees it.',p:'Author, admin and reviewer agents each have one narrow job. I keep the framing, the anchor calls and the send button.',viz:V.loop},
 {k:'Measured',h:'My checks caught 1 of 28.',p:'I held out 28 of my own past corrections the system had never seen and ran it as a final exam. More than half the misses were questions of taste. So rules were never the bottleneck, and the work moved to calibrating judgment.',viz:V.exam},
 {k:'Measured',h:'Six numbers I track, including the ones that don’t flatter.',viz:V.facts,cls:'wide'},
 {k:'The correction ledger',h:'The second time I correct something, it becomes a check.',p:'A rule the agent can read is the weakest kind. I trust the ones it cannot get past.',viz:V.funnel},
 {k:'Division of labor',h:'What I hand to an agent, and what I keep.',p:'Eight phases take a strategy from nothing to a commitment.',viz:V.split},
 {k:'What breaks in a real enterprise',h:'Four walls I hit. None of them was the model.',p:'Enterprise agents get stuck on ownership long before they get stuck on capability.',viz:V.list(['<b>Identity and model access.</b> Reaching a model at all runs through SSO and cloud routing.','<b>Security intake.</b> A team-facing bot is a new application. It waits in the same queue as every other one.','<b>Endpoint security.</b> Agent shell commands get flagged like any unknown process. My fix was a pre-execution command guard.','<b>Missing connectors.</b> The agent can only be as current as the systems it is allowed to read.'],'num')},
 {k:'Where this stands, honestly',h:'It is proven on one person’s work.',p:'Leaders consumed its outputs and acted on them. A team pilot is the next step.',viz:V.film('One run, start to finish',' A screen recording goes here: a draft goes in, the gates run, I say ok.')}],
studio:()=>[
 {k:'The problem',h:'The date was safe by design. Almost every order arrived early.',p:'That safety hid speed the network already delivered, and every new speed option needed engineering work. I reframed it from “inaccurate dates” to “the price of a safe-by-design date”.',viz:V.early},
 {k:'What I did',h:'Five moves, in this order.',viz:V.list(['<b>Got one honest set of numbers first.</b> Two inherited figures were wrong. I required independent re-derivation of every baseline and kept a do-not-cite list.','<b>Framed it in language owners can accept.</b> A named price made tightness an explicit business choice.','<b>Designed the promise from owned inputs.</b> Capacity, pick-to-ship, carrier cut-off, pre-rated transit. Each has a named owner.','<b>Tested before asking.</b> A replay simulator on real history, back-tested against today. I pre-registered the gates, then reported the failing scenario next to the passing one.','<b>Converged and chose.</b> One fulfillment center, standard shipping, ship-by first.'],'num'),cls:'wide'},
 {k:'What changed so far',h:'Nothing has launched. Four things are now true.',viz:V.list(['Written strategy-direction and phased-rollout decisions from the executive sponsors.','A multi-team plan under the following fiscal year’s fulfillment-optimization workstream.','One set of corrected baselines used everywhere.','A simulator that reproduces today closely enough to trust its what-ifs.'])},
 {k:'How it was made',h:'A short film travels further than a deck that needs its presenter.',p:'The analysis, simulators, pages and film were built by AI agents under my direction. My part was the framing, the decisions, the stakeholders and the judgment.',viz:V.film('The executive film, about 7 minutes',' The original stays inside the company. A public cut goes here.')}],
lookout:()=>[
 {cls:'wide',k:'Nine questions, one per lesson',h:'Aim the light at a stop.',p:'Each question comes from a stop on the floor or in the systems below.',viz:V.beam},
 {k:'Four rules I keep',h:'Short enough to remember in a review.',viz:V.list(['A guardrail that carries an improvement target is a goal in disguise.','Calling an API is not owning it.','“Reviewed with” is not “aligned with.”','Pre-register the gates, then publish the case that failed.'],'rule')},
 {k:'From a post of mine on LinkedIn',h:'“When execution becomes easier, idea quality matters more. Bad ideas ship faster now, but so do great ones.”',viz:null,cls:'quote'}],
trailhead:c=>[
 {cls:'wide',k:'Three layers, one career',h:'The floor came first. The systems grew on top of it. The agents are the newest layer.',viz:V.layers},
 {cls:'wide scroll',k:'The record',h:'Twelve years, six roles.',html:c.html.slice(c.html.indexOf('<dl class="rec">'))}],
small:c=>[{k:'Two hours',h:'A tree made of particles that gather when you close your fist.',p:`<a class="lk" href="${c.links[0][1]}" target="_blank" rel="noopener">The code is on GitHub ↗</a>`,viz:V.tree}],
town:c=>[
 {k:'The house rules',h:'Four rules every lesson has to pass.',viz:V.list(['Teach before testing.','One right answer.','Pictures a four-year-old can read.','No finish line.'],'rule')},
 {k:'What the rules did',h:'I audited every lesson against them.',viz:V.grid91},
 {k:'Inside the town',h:'What it looks like.',p:'Screens and a short capture go here.',viz:V.slots(c.media)}],
site:c=>[{cls:'hero',k:'How it is drawn',h:'Every building is a few boxes.',p:'A model typed the coordinates. A small renderer written for this page draws them with a slight wobble, so they read as ink.',viz:V.xray},{k:'The rules I gave',h:'No invented numbers. Nothing confidential. Say plainly what the AI did.',viz:V.ledger(c.rows)}],
press:()=>[{cls:'wide scroll',k:'Writing',h:'Essays, newest first.',viz:V.writing}],
hello:c=>[{k:'Colophon',h:'Designed and coded by Claude, from my direction, facts and rules.',p:'Set in Fraunces and Instrument Sans. The islands are drawn by a small 3D renderer written for this page. No libraries, no tracking.',viz:V.slots(c.media)}]
};
function generic(c){const b=[]; if(c.rows)b.push({k:'What changed',h:c.rows.length>1?'In numbers.':c.rows[0][0],p:c.rows.length>1?'':c.rows[0][1],viz:c.rows.length>1?V.ledger(c.rows):V.big(c.rows[0][0])}); if(c.media)b.push({k:'From the work',h:'What it looked like.',p:'These frames are waiting for the real material.',viz:V.slots(c.media)}); return b}
function build(st){const c=SW.content[st.id],ci=SW.CHAIN.indexOf(st.id),q=SW.Q[st.id],L=LAYER[st.island.id];
  const beats=[{cls:'hero',k:[L,ci>=0?`stop ${ci+1} of 8 on one order`:null].filter(Boolean).join(' · '),h:c.title,p:c.lede,sub:c.where,html:st.id==='hello'?`<p class="cta"><a class="btn" href="${SW.CONTACT.linkedin}" target="_blank" rel="noopener">LinkedIn ↗</a>${SW.CONTACT.email?`<a class="btn ghost" href="mailto:${SW.CONTACT.email}">Email ↗</a>`:''}</p><p class="fine">On LinkedIn I’m listed as Zhuo Yang. Sarah is what everyone calls me.</p>`:''}]
    .concat((CUSTOM[st.id]||generic)(c,st));
  if(q)beats.push({cls:'ask',k:'What this stop taught me to ask before an agent goes in',h:q[0],p:q[1],html:`<p><a class="lk" href="#/lookout">All nine questions are up at The Lookout →</a></p>`});
  return {theme:c.theme||'',beats}}

/* ───────── the stage ───────── */
const sc=$('#scene'),stage=$('#sc-stage'),dots=$('#sc-dots'),bN=$('#sc-next'),bP=$('#sc-prev');
let cur=null,beats=[],bi=0,cool=0;
function go(i){i=clamp(i,0,beats.length-1); const old=beats[bi]; if(old&&old.ctl&&old.ctl.stop&&i!==bi)old.ctl.stop(); bi=i;
  beats.forEach((b,j)=>{b.el.classList.toggle('on',j===i); b.el.classList.toggle('past',j<i)}); const b=beats[i]; if(b.ctl&&b.ctl.start)b.ctl.start();
  [...dots.children].forEach((d,j)=>d.classList.toggle('on',j===i)); document.body.classList.toggle('scene-solid',!/hero/.test(b.cls||'')); bP.disabled=i===0;
  const last=i===beats.length-1,nx=last&&SW.app.nextOf(cur.id); bN.innerHTML=last?(nx?`Next: ${esc(nx.short)} <span>→</span>`:'Back to the island'):(i===0?'Step inside <span>→</span>':'<span>→</span>'); bN.classList.toggle('wide',last||i===0)}
SW.scene={
  open(st){cur=st; const d=build(st); beats=d.beats; sc.dataset.theme=d.theme; stage.innerHTML=''; dots.innerHTML='';
    beats.forEach((b,i)=>{const a=document.createElement('article'); a.className='beat '+(b.cls||''); const H=i?'h2':'h1';
      a.innerHTML=`<div class="cap"><p class="k">${b.k||''}</p><${H}>${b.h}</${H}>${b.sub?`<p class="wh">${b.sub}</p>`:''}${b.p?`<p class="sub">${b.p}</p>`:''}${b.html||''}</div><div class="viz"></div>`;
      stage.appendChild(a); b.el=a; b.ctl=b.viz?(b.viz(a.lastChild,st)||{}):{}; const dt=document.createElement('button'); dt.setAttribute('aria-label','Part '+(i+1)); dt.onclick=()=>go(i); dots.appendChild(dt)});
    bi=0; document.body.classList.add('scene'); sc.setAttribute('aria-hidden','false'); go(0)},
  close(){if(!cur)return; const b=beats[bi]; if(b&&b.ctl&&b.ctl.stop)b.ctl.stop(); cur=null; document.body.classList.remove('scene','scene-solid'); sc.setAttribute('aria-hidden','true')},
  isOpen:()=>!!cur, solid:()=>!!cur&&document.body.classList.contains('scene-solid'),
  next(){if(bi<beats.length-1)go(bi+1); else{const nx=SW.app.nextOf(cur.id); nx?SW.app.leaveTo(nx.id):SW.app.exit()}}, prev(){go(bi-1)},
  key(k){const b=beats[bi]; if((k==='ArrowLeft'||k==='ArrowRight')&&b.ctl&&b.ctl.key&&false)return; if(k==='ArrowRight'||k==='ArrowDown'||k===' '||k==='PageDown'||k==='Enter')this.next(); else if(k==='ArrowLeft'||k==='ArrowUp'||k==='PageUp')this.prev()}
};
bN.onclick=()=>SW.scene.next(); bP.onclick=()=>SW.scene.prev(); $('#sc-back').onclick=()=>SW.app.exit();
sc.addEventListener('wheel',e=>{const s=e.target.closest('.scroll .cap, .v-wr'); if(s&&s.scrollHeight>s.clientHeight+4){const top=s.scrollTop<=0,bot=s.scrollTop+s.clientHeight>=s.scrollHeight-2; if(!(e.deltaY<0&&top)&&!(e.deltaY>0&&bot))return}
  e.preventDefault(); const n=performance.now(); if(n<cool||Math.abs(e.deltaY)<18)return; cool=n+750; e.deltaY>0?SW.scene.next():SW.scene.prev()},{passive:false});
let tx=0,ty=0; sc.addEventListener('touchstart',e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
sc.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty; if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.4)dx<0?SW.scene.next():SW.scene.prev()},{passive:true});
})();
