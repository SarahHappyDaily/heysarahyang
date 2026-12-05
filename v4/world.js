/* world.js — the island: coast, roads, nineteen stations, moving things, the little figure. */
(function(){
'use strict';
const {C,cam,box,gable,wedge,awning,cyl,prism,decal,rect,door,circle,ink,em,hash,clamp,lerp,seg}=SW;
const W=SW.world={solids:[],stations:[],byId:{},blockers:[],paths:[],trail:[]};

/* ───────── coast ───────── */
W.coast=SW.spline([[-134,-30],[-120,-46],[-96,-52],[-66,-50],[-36,-54],[-8,-50],[18,-52],[34,-62],[44,-76],[64,-79],[75,-66],[73,-50],[86,-38],[106,-30],[118,-12],[120,10],[112,30],[105,48],[88,63],[66,75],[36,81],[0,79],[-40,81],[-78,79],[-101,67],[-109,46],[-106,30],[-114,22],[-131,12],[-139,-10]],true,5);

/* ───────── road graph ───────── */
const N=W.N={st:[-126,-9],n0:[-110,-10],n1:[-92,-12],p1:[-78,-12],a1:[-64,-12],p2:[-50,-12],a2:[-31,-12],p3:[-12,-12],p4:[18,-12],n7:[44,-12],n8:[60,-3],n9:[66,10],n10:[61,24],
  p5:[44,28],p6:[14,28],p7:[-16,28],p8:[-46,28],n15:[-70,30],nw:[-92,12],l1:[47,-30],lk:[52,-45],ag:[75,7],
  n16:[-86,42],n17:[-86,56],b1:[-74,62],b2:[-54,62],b3:[-34,62],b4:[-14,62],b5:[6,62],b6:[26,62],hm:[48,62],n25:[62,52],n26:[66,38],sd:[78,37]};
const ROADS=[
  {ids:['st','n0','n1'],w:1.3},
  {ids:['n1','p1','a1','p2','a2','p3','p4','n7','n8','n9','n10','p5','p6','p7','p8','n15','nw'],closed:true,w:1.8,ring:true},
  {ids:['n7','l1','lk'],w:1.2},{ids:['n9','ag'],w:1.4},
  {ids:['n15','n16','n17','b1','b2','b3','b4','b5','b6','hm','n25','n26','n10'],w:1.5},
  {ids:['n26','sd'],w:1.2}];
const G={}; // G[a][b] = smooth points from a to b
function segPts(p0,p1,p2,p3){const L=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]),m=Math.max(2,Math.ceil(L/2.6)),o=[];
  for(let j=0;j<=m;j++){const t=j/m,t2=t*t,t3=t2*t,f=k=>.5*((2*p1[k])+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3); o.push([f(0),f(1)])} return o}
ROADS.forEach(r=>{const n=r.ids.length,at=i=>N[r.closed?r.ids[(i+n)%n]:r.ids[clamp(i,0,n-1)]]; r.pts=[];
  for(let i=0;i<(r.closed?n:n-1);i++){const a=r.ids[i],b=r.ids[(i+1)%n],s=segPts(at(i-1),at(i),at(i+1),at(i+2));
    (G[a]=G[a]||{})[b]=s; (G[b]=G[b]||{})[a]=s.slice().reverse(); r.pts.push(...(i?s.slice(1):s))}
  r.L=[];r.R=[]; const P=r.pts; for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;
    r.L.push([P[i][0]-dz/l*r.w,P[i][1]+dx/l*r.w]); r.R.push([P[i][0]+dz/l*r.w,P[i][1]-dx/l*r.w])}
  r.len=[0]; for(let i=1;i<P.length;i++)r.len.push(r.len[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]))});
W.roads=ROADS;
const RING=ROADS[1];
function along(r,s){const T=r.len[r.len.length-1]; s=((s%T)+T)%T; let i=1; while(i<r.len.length-1&&r.len[i]<s)i++;
  const a=r.pts[i-1],b=r.pts[i],t=(s-r.len[i-1])/((r.len[i]-r.len[i-1])||1); return [lerp(a[0],b[0],t),lerp(a[1],b[1],t),Math.atan2(b[0]-a[0],b[1]-a[1])]}
// shortest path between two graph nodes → smooth points
W.route=function(from,to){const D={},prev={},Q=new Set(Object.keys(G)); for(const k of Q)D[k]=1e9; D[from]=0;
  while(Q.size){let u=null; for(const k of Q)if(u===null||D[k]<D[u])u=k; Q.delete(u); if(u===to)break;
    for(const v in G[u]){const d=D[u]+Math.hypot(N[v][0]-N[u][0],N[v][1]-N[u][1]); if(d<D[v]){D[v]=d;prev[v]=u}}}
  const ids=[to]; while(ids[0]!==from&&prev[ids[0]])ids.unshift(prev[ids[0]]); const out=[];
  for(let i=0;i<ids.length-1;i++){const s=G[ids[i]][ids[i+1]]; out.push(...(i?s.slice(1):s))} return out.length?out:[N[to]]};
W.nearestNode=function(x,z){let b=null,bd=1e9; for(const k in G){const d=Math.hypot(N[k][0]-x,N[k][1]-z); if(d<bd){bd=d;b=k}} return b};

/* ───────── stations ───────── */
let cur=null,ord=0;
const add=s=>{s.st=cur;s.order=ord;W.solids.push(s); const d=s.dim; if(cur&&d&&!d.rot&&d.y0<1.2&&d.w>2.6&&d.d>2.6&&d.h>1.6)W.blockers.push([d.cx-d.w/2-.7,d.cz-d.d/2-.7,d.cx+d.w/2+.7,d.cz+d.d/2+.7]); return s};
function station(def,build){const st={hot:false,active:false,order:ord,short:def.name,...def}; st.doorPt=N[def.door]; W.stations.push(st); W.byId[st.id]=st; cur=st; build(st); cur=null; ord+=.05}
const tree=(x,z,s=1)=>{const c=cur; cur=null; add(cyl(x,z,.26*s,1.6*s,0,5,{noShadow:true})); add(cyl(x,z,1.9*s,3*s,1.3*s,7,{},0)); add(cyl(x,z,1.35*s,2.5*s,3.1*s,7,{noShadow:true},0)); cur=c};
const house=(x,z,w,d,h,hr,axis)=>{const b=add(box(x,z,w,d,h)); add(gable(x,z,w+.7,d+.7,h,hr,axis)); return b};

station({id:'trailhead',name:'Start here',x:-110,z:-15.5,top:9,r:6.5,door:'n0'},()=>{
  add(box(-113.3,-15.5,.5,.5,5.4)); add(box(-106.7,-15.5,.5,.5,5.4));
  const s=add(box(-110,-15.5,7,.3,3.5,1.6)); rect(s,1,.4,.4,6.2,2.7); decal(s,1,[[.9,2.5],[3.6,2.5]]);
  decal(s,1,[[.9,1],[1.9,1.5],[3,1.1],[4.2,1.9],[5.9,1.6]]); [[.9,1],[3,1.1],[5.9,1.6]].forEach(q=>circle(s,1,q[0],q[1],.16,6));
  add(gable(-110,-15.5,8.2,1.8,5.4,1.2,'x'));
  add(prism([[-124.4,-6.6],[-122.6,-7.4],[-121.4,-6],[-122.4,-4.6],[-124.2,-5]],2.3));
  tree(-118,-17,1.1); tree(-121.5,-14.5,.8); tree(-116,-1,.9);
});
station({id:'plan',no:'01',name:'Plan & buy',x:-78,z:-25,top:12.5,r:8,door:'p1'},()=>{
  const b=add(box(-78,-25,12,9,6)); for(let i=0;i<4;i++)rect(b,1,1.2+i*2.6,3.6,1.7,1.4); door(b,1,5,2,2.6); rect(b,1,1.2,.9,2.6,1.7); rect(b,1,8.2,.9,2.6,1.7);
  for(let i=0;i<3;i++)rect(b,3,1+i*2.7,3.6,1.7,1.4);
  add(box(-78,-25,12.7,9.7,.5,6));
  add(box(-81.4,-27,.3,.3,1,6.5,{noShadow:true})); add(box(-74.6,-27,.3,.3,1,6.5,{noShadow:true}));
  const bd=add(box(-78,-27,8.4,.3,3.5,7.5)); [5.8,4.2,6.4,3.4].forEach((l,i)=>{decal(bd,1,[[.8,2.8-i*.66],[.8+l,2.8-i*.66]])}); rect(bd,1,.35,.3,7.7,2.9);
  add(box(-69.6,-21.4,1.8,1.8,1.6)); add(box(-67.7,-21.8,1.6,1.6,1.3)); add(box(-69.2,-21.5,1.4,1.4,1.2,1.6,{noShadow:true}));
});
station({id:'warehouse',no:'02',name:'Inbound & warehouse',short:'Warehouse',x:-50,z:-26,top:13.5,r:12,door:'p2'},()=>{
  const b=add(box(-50,-26,22,13,7)); for(let i=0;i<4;i++){rect(b,1,1.4+i*4.5,0,3.3,3.6); decal(b,1,[[1.4+i*4.5,1.2],[4.7+i*4.5,1.2]]); decal(b,1,[[1.4+i*4.5,2.4],[4.7+i*4.5,2.4]])}
  rect(b,1,19.6,0,1.5,2.8); for(let i=0;i<5;i++)rect(b,1,1.4+i*4.1,5.1,2.8,.9); for(let i=0;i<3;i++)rect(b,3,1.5+i*3.9,5.1,2.6,.9);
  add(gable(-50,-26,23,14,7,2.4,'x'));
  add(box(-57.9,-16.8,2.7,5.2,3,.5)); add(box(-48.9,-16.8,2.7,5.2,3,.5));
  add(box(-40.8,-17.4,1.7,1.7,.3)); add(box(-40.8,-17.4,1.4,1.4,1.2,.3,{noShadow:true})); add(box(-38.4,-17.1,1.6,1.6,.3));
});
station({id:'promise',no:'03',name:'Storefront & promise',short:'Promise',x:-12,z:-25,top:17.5,r:9,door:'p3'},()=>{
  const b=add(box(-13.5,-25,12,9,6.2)); rect(b,1,.9,.8,3.9,3); rect(b,1,7.2,.8,3.9,3); door(b,1,5.2,1.6,3); for(let i=0;i<3;i++)rect(b,3,1+i*2.7,3.3,1.7,1.6);
  add(awning(-13.5,-19.5,12.4,2,4.2,.9));
  add(box(-13.5,-25,12.6,9.6,.45,6.2));
  const t=add(box(-5.2,-23.5,3.4,3.4,12)); [1,3,4].forEach(f=>{circle(t,f,1.7,9.6,1.15); decal(t,f,[[1.7,9.6],[1.7,10.45]]); decal(t,f,[[1.7,9.6],[2.35,9.3]])});
  add(cyl(-5.2,-23.5,2.7,2.8,12,4,{a0:Math.PI/4},0));
});
station({id:'routing',no:'04',name:'Allocate & route',short:'Routing',x:18,z:-25,top:17.5,r:9,door:'p4'},()=>{
  const b=add(box(13.6,-26,11,8,4.2)); for(let i=0;i<3;i++)rect(b,1,.9+i*2.5,1.5,1.7,1.6); door(b,1,8.6,1.5,2.7); for(let i=0;i<2;i++)rect(b,3,1.2+i*3,1.5,1.9,1.6);
  add(box(13.6,-26,11.6,8.6,.4,4.2));
  add(cyl(23.4,-25,2.2,10.5,0,10,{noHatch:false}));
  add(cyl(23.4,-25,3.4,2.5,10.5,12,{},4.2)); add(cyl(23.4,-25,4.5,1.3,13,12,{},0)); add(box(23.4,-25,.2,.2,3,14.3,{noShadow:true}));
  W.paths.push([[18,-13.8],[10.5,-21.6]],[[18,-13.8],[14.5,-21.8]],[[18,-13.8],[20.4,-21.6]]);
});
station({id:'robotic',no:'05',name:'Robotic pick',x:45,z:15,top:13.5,r:13,door:'p5'},st=>{
  const g=add(box(33.5,15,7,11,9.5));
  for(let i=1;i<7;i++){decal(g,1,[[0,i*1.36],[7,i*1.36]]);decal(g,3,[[0,i*1.36],[11,i*1.36]])}
  for(let i=1;i<5;i++){decal(g,1,[[i*1.4,0],[i*1.4,9.5]]);decal(g,0,[[i*1.4,0],[i*1.4,11]])}
  for(let i=1;i<8;i++){decal(g,3,[[i*1.375,0],[i*1.375,9.5]]);decal(g,0,[[0,i*1.375],[7,i*1.375]])}
  const p=add(box(48.5,15,17,11,1.5));
  for(let i=1;i<10;i++)decal(p,0,[[i*1.7,0],[i*1.7,11]]); for(let i=1;i<6;i++)decal(p,0,[[0,i*1.833],[17,i*1.833]]);
  [[40.4,9.9],[56.6,9.9],[40.4,20.1],[56.6,20.1]].forEach(q=>add(box(q[0],q[1],.4,.4,6.5,1.5,{noShadow:true})));
  add(box(48.5,9.9,16.6,.4,.4,8,{noShadow:true})); add(box(48.5,20.1,16.6,.4,.4,8,{noShadow:true})); add(box(40.4,15,.4,10.6,.4,8,{noShadow:true})); add(box(56.6,15,.4,10.6,.4,8,{noShadow:true}));
});
station({id:'transport',no:'06',name:'Transportation',x:14,z:16,top:12,r:11,door:'p6'},()=>{
  const b=add(box(14,15,20,7,4.6)); for(let i=0;i<6;i++){rect(b,1,1.1+i*3.1,.9,2.4,2.6); decal(b,1,[[1.1+i*3.1,2.2],[3.5+i*3.1,2.2]])}
  add(box(14,15,20.6,7.6,.4,4.6));
  add(box(5.4,20.7,2.5,4.4,2.9,.5)); add(box(11.6,20.7,2.5,4.4,2.9,.5)); add(box(20.9,20.7,2.5,4.4,2.9,.5));
  add(box(26.4,12.6,.35,.35,9)); const s=add(box(26.4,12.6,3.8,.3,1.9,9,{noShadow:true})); decal(s,1,[[.5,.95],[3.2,.95]]); decal(s,1,[[2.6,1.45],[3.2,.95],[2.6,.45]]);
});
station({id:'lastmile',no:'07',name:'Last mile',x:-16,z:16,top:9.5,r:10,door:'p7'},()=>{
  [-23,-16,-9].forEach((x,i)=>{const h=house(x,14.5,5,5,3.4,2,i%2?'x':'z'); door(h,1,1.9,1.2,2.1); rect(h,1,.5,1.3,1,1); rect(h,1,3.5,1.3,1,1);
    add(box(x+1.3,17.8,.9,.9,.7,0,{noShadow:true,fill:C.EM,ink:'#0B3B2E'}))});
  const v=add(box(-16.6,22.6,4.4,2,2.1,.45)); rect(v,1,.4,.5,2.6,1.2); const c=add(box(-13.6,22.6,1.5,1.9,1.4,.45)); rect(c,1,.2,.5,1,.7);
});
station({id:'returns',no:'08',name:'Returns & marketplace',short:'Returns',x:-46,z:16,top:12.5,r:9,door:'p8'},()=>{
  const b=add(box(-46,15,11,7,4.8)); rect(b,1,.8,1.1,5.6,2.4); door(b,1,7.8,1.8,2.9); for(let i=0;i<2;i++)rect(b,3,1+i*3,1.6,1.8,1.6);
  add(awning(-46,19.6,11.6,2.4,3.9,1)); add(box(-46,15,11.6,7.6,.4,4.8));
  add(box(-46,13,.3,.3,1.6,5.2,{noShadow:true})); const sg=add(box(-46,13,3.8,.3,3.4,6.8));
  const arc=[]; for(let i=0;i<=12;i++){const a=(-50+i*24)*Math.PI/180; arc.push([1.9+Math.cos(a)*1.05,1.7+Math.sin(a)*1.05])} decal(sg,1,arc);
  const e=arc[0]; decal(sg,1,[[e[0]-.55,e[1]+.1],e,[e[0]+.1,e[1]+.6]]);
  add(box(-38.2,19.2,1.7,1.7,1.4)); add(box(-36.3,18.8,1.5,1.5,1.2)); add(box(-38,19.1,1.3,1.3,1.1,1.4,{noShadow:true}));
});
station({id:'lookout',name:'The Lookout',x:54,z:-58,top:23,r:9,door:'lk'},()=>{
  add(prism([[46,-54],[50,-50.5],[57,-50],[62,-54],[61.5,-61],[55,-65],[48,-62]],4.5));
  add(cyl(54,-58,2.7,11.5,4.5,12,{noHatch:false},1.9)); add(cyl(54,-58,2.8,.5,16,12)); add(cyl(54,-58,1.5,2.2,16.5,10,{fill:'#EBDDB4'})); add(cyl(54,-58,2.1,1.7,18.7,10,{},0));
  tree(64,-47,.9); tree(43,-60,1);
});
station({id:'agents',name:'Agent Works',x:92,z:2,top:20.5,r:16,door:'ag',big:1},()=>{
  add(box(92,2,30,22,1,0,{bias:-60}));
  const h=add(box(94,0,18,12,7.5,1)); door(h,1,7.6,2.8,4.2); for(let i=0;i<3;i++){rect(h,1,1+i*2.1,1.2,1.4,4.8); rect(h,1,11.6+i*2.1,1.2,1.4,4.8)} for(let i=0;i<4;i++)rect(h,4,1.3+i*2.6,1.2,1.6,4.8);
  for(let i=0;i<4;i++)add(wedge(87.25+i*4.5,0,4.5,12,8.5,3,{fills:{0:C.EM}}));
  add(box(104.4,-3.4,.5,.5,17,1));
  add(box(76.2,7,1.7,5.4,.34)); add(box(77.1,7,1.1,5.4,.68,0,{noShadow:true}));
  W.blockers.push([76.4,-9.6,107.6,13.6]);
});
station({id:'studio',name:'Strategy Studio',x:87,z:33,top:14.5,r:9,door:'sd'},()=>{
  const b=add(box(87,33,12,9,6)); rect(b,1,1,1,3,3.6); rect(b,1,8,1,3,3.6); door(b,1,5,2,2.9); door(b,4,3.5,2,2.9); rect(b,4,.8,1.4,1.8,2);
  add(box(87,38.3,8,1.6,.9,3.6,{noShadow:true})); add(box(87,33,12.6,9.6,.4,6));
  add(box(83.2,31,.3,.3,1.1,6.4,{noShadow:true})); add(box(90.8,31,.3,.3,1.1,6.4,{noShadow:true}));
  const s=add(box(87,31,9.6,.35,5.2,7.4)); rect(s,1,.5,.5,8.6,4.2); decal(s,1,[[4,1.4],[4,3.8],[6.1,2.6]],true);
});
station({id:'workfx',name:'WorkFX AI',short:'WorkFX',x:-74,z:52,top:13.5,r:7,door:'b1'},()=>{
  const b=add(box(-74,52,8,7,7)); for(let f=0;f<2;f++)for(let i=0;i<3;i++){if(f===0&&i===1)continue; rect(b,1,.8+i*2.4,1+f*3.2,1.6,1.7)} door(b,1,3.2,1.6,2.6); for(let f=0;f<2;f++)rect(b,3,2,1+f*3.2,3,1.7);
  add(box(-74,52,8.6,7.6,.4,7)); add(box(-76,51,1.6,1.6,1.6,7.4)); add(box(-73.4,52.6,1.6,1.6,1.6,7.4)); add(box(-74.7,51.6,1.4,1.4,1.4,9,{noShadow:true})); add(box(-71,50,.2,.2,4,7.4,{noShadow:true}));
});
station({id:'strategy-agent',name:'Strategy Agent',x:-54,z:52,top:10.5,r:7,door:'b2'},()=>{
  const b=house(-55,52,8,7,4.6,2.6,'z'); door(b,1,3.2,1.6,2.6); rect(b,1,.8,1.4,1.6,1.6); rect(b,1,5.6,1.4,1.6,1.6); rect(b,3,2,1.4,3,1.6);
  add(box(-47.6,55.4,.25,.25,1.1,0,{noShadow:true})); const e=add(box(-47.6,55.4,4.2,.3,3,1.1)); rect(e,1,.3,.3,3.6,2.4); decal(e,1,[[.6,.7],[1.5,1.4],[2.2,1.1],[3.6,2.4]]);
});
station({id:'desk',name:'Research desk',x:-34,z:52,top:10.5,r:7,door:'b3'},()=>{
  const b=house(-34,52,8,7,4.4,2.4,'x'); rect(b,1,.8,1.1,4.2,2.2); door(b,1,5.8,1.5,2.6); rect(b,3,2,1.4,3,1.6);
  add(awning(-34,56.6,8.4,2.2,3.5,.9));
  add(box(-28.4,56.2,1.5,1.1,.9)); add(box(-28.3,56.1,1.4,1,.5,.9,{noShadow:true})); add(box(-39.6,57,.25,.25,5)); add(box(-39.6,57,.9,.9,.7,5,{noShadow:true}));
});
station({id:'town',name:'Learning town',x:-14,z:51,top:13.5,r:8,door:'b4'},()=>{
  const a=house(-18.4,52,3.6,3.6,2.6,1.6,'z'); door(a,1,1.2,1,1.7); const b=house(-14,54,3.4,3.4,2.2,1.5,'x'); door(b,1,1.1,1,1.6); const c=house(-9.8,52,3.8,3.8,3,1.7,'z'); door(c,1,1.3,1,1.8); rect(c,1,.4,1.9,.8,.7);
});
station({id:'small',name:'Small things',x:6,z:52,top:11.5,r:7,door:'b5'},()=>{
  const b=house(4,52,7,6,4,2.2,'z'); door(b,1,2.6,1.8,2.7); rect(b,1,.6,1.4,1.4,1.4); rect(b,3,1.6,1.4,2.6,1.4);
  add(cyl(11.4,54,.3,1.2,0,5,{noShadow:true})); add(cyl(11.4,54,2.5,2.9,1,8,{},0)); add(cyl(11.4,54,1.9,2.6,2.9,8,{noShadow:true},0)); add(cyl(11.4,54,1.3,2.4,4.7,8,{noShadow:true},0));
});
station({id:'site',name:'This map',x:26,z:53,top:8,r:6,door:'b6'},()=>{
  [[22.4,50.8],[29.6,50.8],[22.4,55.2],[29.6,55.2]].forEach(q=>add(box(q[0],q[1],.35,.35,2.6,0,{noShadow:true})));
  const t=add(box(26,53,8.4,5.6,.4,2.6)); decal(t,0,W.coast.filter((_,i)=>i%4===0).map(p=>[4.1+p[0]*.024,2.8+p[1]*.024]),true);
  add(cyl(29,51.4,.45,.9,3,8)); add(box(24.2,54.4,3.4,.2,.2,3,{rot:.5,noShadow:true})); add(box(26,58.2,1.4,1.4,1.5));
});
station({id:'hello',name:'Say hello',x:48,z:51,top:11.5,r:8,door:'hm'},()=>{
  const b=house(48,51,10,8,5,3,'x'); door(b,1,4.1,1.8,2.9); rect(b,1,1,1.5,2,1.8); rect(b,1,7,1.5,2,1.8); rect(b,3,1.4,1.5,2,1.8); rect(b,3,4.6,1.5,2,1.8);
  add(box(51.4,49.4,1.2,1.2,3.4,5.6,{noShadow:true}));
  add(box(40.6,58,.3,.3,1.8,0,{noShadow:true})); add(box(40.6,58,1.7,.9,.9,1.8));
  tree(56,47,1.1); tree(59,50.5,.8);
});
// loose trees
[[-100,-36,1],[-92,-41,.8],[-64,-40,1],[-34,-42,.9],[-28,-38,.7],[2,-41,1],[30,-45,.9],[68,-34,1],[98,-22,.9],[108,6,1],[102,22,.8],[100,40,1],[76,58,.9],[-96,2,.9],[-100,26,1],[-96,62,.9],[-62,72,1],[-24,73,.8],[16,73,1],[40,72,.8],[-58,2,.8],[-30,3,.9],[2,1,.8],[30,2,.9]].forEach((t,i)=>{ord=.3+i*.03;tree(t[0],t[1],t[2])});
// footpaths from the road to each front door
W.stations.forEach(s=>{const d=s.doorPt; if(['plan','warehouse','promise','robotic','transport','lastmile','returns','workfx','strategy-agent','desk','town','small','site','hello'].includes(s.id))W.paths.push([[d[0],d[1]+(d[1]>s.z?-1.9:1.9)],[d[0],s.z+(d[1]>s.z?4.6:-4.6)]])});

/* ───────── moving things ───────── */
const dynBox=(x,z,w,d,h,y,a,o)=>box(x,z,w,d,h,y,{rot:a,noShadow:true,noHatch:true,...o});
const ORDER=['p1','p2','p3','p4','p5','p6','p7','p8'];
const line3=(ctx,pts)=>{for(let i=0;i<pts.length;i++){const p=cam.p(pts[i][0],pts[i][1],pts[i][2]); i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])}};
W.frame=function(t){const out=[],T=RING.len[RING.len.length-1];
  // trucks on the ring road
  for(let i=0;i<3;i++){const s=t*9+i*T/3,p=along(RING,s),a=Math.atan2(-Math.cos(p[2]),Math.sin(p[2])),hx=Math.sin(p[2]),hz=Math.cos(p[2]);
    const b=dynBox(p[0]-hx*.9,p[1]-hz*.9,4.4,1.9,2.2,.5,a); b.base=[p[0],0,p[1]]; out.push(b);
    const c=dynBox(p[0]+hx*2.2,p[1]+hz*2.2,1.5,1.8,1.6,.5,a); c.base=[p[0]+hx*2.2,.1,p[1]+hz*2.2]; out.push(c); (W.tshadow=W.tshadow||[])[i]=[p[0],p[1],a]}
  // the order: one emerald parcel that never stops moving down the chain
  {const p=along(RING,t*15+20),hop=Math.abs(Math.sin(t*5))*1.1; const b=dynBox(p[0],p[1],1.25,1.25,1.25,.9+hop,t*.8,{fill:C.EM,ink:'#0B3B2E'}); b.base=[p[0],0,p[1]]; out.push(b); W.parcel=[p[0],p[1]]}
  // sorter bots on the deck
  for(let i=0;i<7;i++){const k=i*1.7+1, u=(Math.sin(t*(.35+hash(i)*.3)+i*2.1)*.5+.5)*14+1.5, row=1+(i%5)*1.833+.9, vert=i>4;
    const x=vert?40+1.7*(2+i):40+u, z=vert?9.5+(Math.sin(t*.5+i)*.5+.5)*9+1:9.5+row; const b=dynBox(x,z,1.05,1.05,.6,1.55,0,{fill:i%3?C.TOP:'#EBDDB4'}); b.base=[x,1.5,z]; b.st=W.byId.robotic; out.push(b)}
  // sprites
  out.push({base:[81.5,1,8.5],st:W.byId.agents,draw(ctx){ // robot arm at Agent Works
    const a=Math.sin(t*.7)*.9+.4, b=Math.sin(t*1.1+1)*.5+1.0, c=t*.25, bx=81.5,bz=8.5, dx=Math.cos(c),dz=Math.sin(c);
    const j0=[bx,1.9,bz], j1=[bx+dx*Math.cos(b)*3.4, 1.9+Math.sin(b)*3.4, bz+dz*Math.cos(b)*3.4], e=b-1.5+a*.6, j2=[j1[0]+dx*Math.cos(e)*3, j1[1]+Math.sin(e)*3, j1[2]+dz*Math.cos(e)*3];
    const hot=this.st.hot||this.st.active, Z=cam.p(bx,1,bz)[2], w=SW.lw(Z); ctx.lineCap='round';
    ctx.strokeStyle=hot?em(.95):ink(.86); ctx.lineWidth=w*2.6; ctx.beginPath(); line3(ctx,[j0,j1,j2]); ctx.stroke();
    ctx.strokeStyle=C.TOP; ctx.lineWidth=w*1.1; ctx.beginPath(); line3(ctx,[j0,j1,j2]); ctx.stroke();
    ctx.strokeStyle=hot?em(.95):ink(.86); ctx.lineWidth=w; ctx.beginPath(); line3(ctx,[[j2[0]-dz*.5,j2[1],j2[2]+dx*.5],[j2[0]-dz*.5,j2[1]-.9,j2[2]+dx*.5]]); line3(ctx,[[j2[0]+dz*.5,j2[1],j2[2]-dx*.5],[j2[0]+dz*.5,j2[1]-.9,j2[2]-dx*.5]]); line3(ctx,[[j2[0]-dz*.5,j2[1],j2[2]+dx*.5],[j2[0]+dz*.5,j2[1],j2[2]-dx*.5]]); ctx.stroke();
    [j0,j1].forEach(j=>{const p=cam.p(j[0],j[1],j[2]),r=.5*cam.F/p[2]; ctx.beginPath(); ctx.arc(p[0],p[1],r,0,6.2832); ctx.fillStyle=C.TOP; ctx.fill(); ctx.stroke()})}});
  out.push(SW.cyl(81.5,8.5,1.1,.9,1,8,{noShadow:true,st:W.byId.agents,base:[81.5,.9,8.5]}));
  out.push({base:[104.4,18,-3.4],draw(ctx){ // pennant
    const p=[[104.4,17.6,-3.4],[104.4+2.6,17+Math.sin(t*3)*.3,-3.4+Math.sin(t*2.2)*.4],[104.4,16.2,-3.4]].map(q=>cam.p(q[0],q[1],q[2])); ctx.beginPath(); ctx.moveTo(p[0][0],p[0][1]); ctx.lineTo(p[1][0],p[1][1]); ctx.lineTo(p[2][0],p[2][1]); ctx.closePath(); ctx.fillStyle=C.EM; ctx.fill()}});
  out.push({base:[-13.6,0,47.6],st:W.byId.town,draw(ctx){ // ferris wheel
    const cx=-13.6,cz=47.6,cy=6.4,R=4.7,hot=this.st.hot||this.st.active,Z=cam.p(cx,cy,cz)[2],w=SW.lw(Z); ctx.lineCap='round'; ctx.strokeStyle=hot?em(.95):ink(.84); ctx.lineWidth=w;
    ctx.beginPath(); line3(ctx,[[cx-3,0,cz],[cx,cy,cz],[cx+3,0,cz]]); const ring=[]; for(let i=0;i<=24;i++){const a=i/24*6.2832; ring.push([cx+Math.cos(a)*R,cy+Math.sin(a)*R,cz])} line3(ctx,ring);
    for(let i=0;i<8;i++){const a=i/8*6.2832+t*.35; line3(ctx,[[cx,cy,cz],[cx+Math.cos(a)*R,cy+Math.sin(a)*R,cz]])} ctx.stroke();
    for(let i=0;i<8;i++){const a=i/8*6.2832+t*.35,p=cam.p(cx+Math.cos(a)*R,cy+Math.sin(a)*R-.55,cz),r=.5*cam.F/p[2]; ctx.beginPath(); ctx.rect(p[0]-r,p[1]-r*.7,r*2,r*1.5); ctx.fillStyle=i%4?C.TOP:C.EM; ctx.fill(); ctx.stroke()}}});
  out.push({base:[54,20,-58],draw(ctx){ // lighthouse beam
    const a=t*.55; ctx.lineWidth=1; for(const s of [0,Math.PI]){const d=[Math.cos(a+s),Math.sin(a+s)],p0=cam.p(54,17.6,-58),p1=cam.p(54+d[0]*30-d[1]*4,17.6,-58+d[1]*30+d[0]*4),p2=cam.p(54+d[0]*30+d[1]*4,17.6,-58+d[1]*30-d[0]*4);
      const g=ctx.createLinearGradient(p0[0],p0[1],(p1[0]+p2[0])/2,(p1[1]+p2[1])/2); g.addColorStop(0,'rgba(180,136,58,.34)'); g.addColorStop(1,'rgba(180,136,58,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(p0[0],p0[1]); ctx.lineTo(p1[0],p1[1]); ctx.lineTo(p2[0],p2[1]); ctx.closePath(); ctx.fill()}}});
  out.push({base:[51.4,10,49.4],draw(ctx){ // chimney smoke
    ctx.strokeStyle=ink(.5); ctx.lineWidth=1; for(let i=0;i<4;i++){const u=((t*.22+i/4)%1),p=cam.p(51.4+u*2.2+Math.sin(u*6+i)*.5,9.2+u*6,49.4),r=(.35+u*.9)*cam.F/p[2]; ctx.globalAlpha=1-u; ctx.beginPath(); ctx.arc(p[0],p[1],r,0,6.2832); ctx.stroke()} ctx.globalAlpha=1}});
  out.push({base:[11.4,8,54],draw(ctx){const p=cam.p(11.4,7.5,54),r=(.42+Math.sin(t*4)*.1)*cam.F/p[2]; ctx.fillStyle=C.GOLD; ctx.beginPath(); for(let i=0;i<10;i++){const a=i/10*6.2832-1.5708,q=i%2?r*.45:r; ctx.lineTo(p[0]+Math.cos(a)*q,p[1]+Math.sin(a)*q)} ctx.closePath(); ctx.fill()}});
  {const a=t*.16, px=-10+Math.cos(a)*112, pz=4+Math.sin(a)*62, py=34+Math.sin(t*.6)*3, hx=-Math.sin(a), hz=Math.cos(a); // paper plane
   out.push({base:[px,py,pz],bias:-1e4,draw(ctx){const n=cam.p(px+hx*3,py-.2,pz+hz*3),l=cam.p(px-hx*2-hz*2,py+.3,pz-hz*2+hx*2),r=cam.p(px-hx*2+hz*2,py+.3,pz-hz*2-hx*2),k=cam.p(px-hx*2,py-1,pz-hz*2),g=cam.p(px,0,pz);
     ctx.fillStyle=ink(.07); ctx.beginPath(); ctx.ellipse(g[0],g[1],2.4*cam.F/g[2],1*cam.F/g[2],0,0,6.2832); ctx.fill();
     ctx.lineWidth=1.1; ctx.strokeStyle=ink(.8); ctx.fillStyle=C.TOP; ctx.beginPath(); ctx.moveTo(n[0],n[1]); ctx.lineTo(l[0],l[1]); ctx.lineTo(k[0],k[1]); ctx.lineTo(r[0],r[1]); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(n[0],n[1]); ctx.lineTo(k[0],k[1]); ctx.stroke()}})}
  return out};

/* ───────── the figure ───────── */
W.drawFigure=function(ctx,f,t){
  const hx=Math.sin(f.h),hz=Math.cos(f.h),sx=hz,sz=-hx,run=f.run,ph=f.phase,bob=Math.abs(Math.sin(ph))*.18*run+(1-run)*Math.sin(t*2)*.03,lean=.34*run,K=1.5;
  const P=(fw,up,sd)=>cam.p(f.x+(hx*fw+sx*sd)*K,up*K,f.z+(hz*fw+sz*sd)*K);
  const o=cam.p(f.x,0,f.z),sc=cam.F/o[2]*K,w=clamp(.15*sc,1.4,5),hip=1.5+bob,sh=2.6+bob;
  ctx.fillStyle=ink(.14); ctx.beginPath(); ctx.ellipse(o[0],o[1],.95*sc,.95*sc*Math.sin(cam.pitch)*.62,0,0,6.2832); ctx.fill();
  ctx.lineCap='round'; ctx.lineJoin='round'; ctx.strokeStyle=ink(.94); ctx.lineWidth=w;
  const path=pts=>{ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]))};
  for(const s of [-1,1]){const a=ph+(s>0?0:Math.PI),sn=Math.sin(a);   // legs
    path([P(0,hip,s*.2),P(sn*.5*run+.2*run,.8+bob*.4,s*.23),P(sn*1.05*run-.1*run,Math.max(0,Math.cos(a))*.55*run,s*.22)]); ctx.stroke()}
  // scarf
  const wv=Math.sin(t*8)*.14, n=P(lean*.9,sh+.02,0);
  ctx.strokeStyle=SW.C.EM; ctx.lineWidth=w*1.5; path([n,P(lean*.9-.7-.5*run,sh+.14+wv,.12),P(lean*.9-1.3-1.1*run,sh-.2-wv*1.4+(1-run)*-.5,-.1)]); ctx.stroke();
  // coat
  ctx.strokeStyle=ink(.94); ctx.lineWidth=w; path([P(lean*.9,sh,-.36),P(lean*.9,sh,.36),P(-.04,hip-.3,.56),P(-.04,hip-.3,-.56)]); ctx.closePath(); ctx.fillStyle=SW.C.TOP; ctx.fill(); ctx.stroke();
  for(const s of [-1,1]){const sn=Math.sin(ph+(s>0?Math.PI:0));  // arms
    path([P(lean*.9,sh-.12,s*.4),P(lean*.6+sn*.3*run,2+bob,s*.56),P(lean*.5+sn*.72*run+ (f.wave&&s>0?.1:0),f.wave&&s>0?3.5+Math.sin(t*9)*.25:1.62+bob+Math.abs(sn)*.25*run,s*(f.wave&&s>0?.9:.52))]); ctx.stroke()}
  // head, bun
  const hc=P(lean*1.25,sh+.78,0),r=.58*sc,bn=P(lean*1.25-.5,sh+1.3,0);
  ctx.beginPath(); ctx.arc(bn[0],bn[1],.27*sc,0,6.2832); ctx.fillStyle=ink(.94); ctx.fill();
  ctx.beginPath(); ctx.arc(hc[0],hc[1],r,0,6.2832); ctx.fillStyle=SW.C.TOP; ctx.fill(); ctx.stroke();
  const top=P(lean*1.25-.12,sh+1.2,0); ctx.beginPath(); ctx.arc(hc[0],hc[1],r,Math.PI*1.08,Math.PI*1.92); ctx.quadraticCurveTo(top[0],hc[1]-r*.35,hc[0]-r*.98,hc[1]-r*.2); ctx.fillStyle=ink(.94); ctx.fill();
};

/* ───────── the ground ───────── */
const LET=[
  ['THE SUPPLY CHAIN',-88,.4,4.6,{style:'normal',weight:500,sp:1.2,a:.5,big:1}],['one order, from the purchase order to the doorstep',-87.6,4.6,2.2,{a:.55,big:1}],
  ['Los Angeles · 2014–2018 · Yamibuy',-88,-6.6,2.3,{a:.55}],['Seattle · 2018–now · Nordstrom',-24,-6.6,2.3,{a:.55}],
  ["MAKER'S ROW",-84,70.2,4.2,{style:'normal',weight:500,sp:1.2,a:.5,big:1}],['things I built with agents, outside the day job',-83.6,74.2,2.2,{a:.55,big:1}],
  ['Bentonville · now',58,69,2.4,{a:.55}],['Chengdu',-131,-.4,2.3,{a:.6}],['how I work now',97,21.4,2.4,{a:.55}]];
W.ground=function(ctx,dpr,t,intro){
  const co=W.coast, k=clamp(intro/1.3,0,1);
  ctx.lineJoin='round'; ctx.lineCap='round';
  // the slab: cliff first, then the top
  ctx.beginPath(); SW.gpath(ctx,co,-5,true); ctx.fillStyle=C.CLIFF; ctx.globalAlpha=k; ctx.fill(); ctx.strokeStyle=ink(.55); ctx.lineWidth=1; ctx.stroke();
  ctx.beginPath(); for(let i=0;i<co.length;i+=2){const a=cam.p(co[i][0],0,co[i][1]),b=cam.p(co[i][0],-5,co[i][1]); ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1])} ctx.strokeStyle=ink(.3); ctx.lineWidth=.7; ctx.stroke();
  ctx.beginPath(); SW.gpath(ctx,co,0,true); ctx.fillStyle=C.LAND; ctx.fill(); ctx.globalAlpha=1;
  ctx.beginPath(); SW.gpath(ctx,co,0,k>=1,Math.ceil(co.length*k)+1); ctx.strokeStyle=ink(.85); ctx.lineWidth=1.3; ctx.stroke();
  if(intro<1.2)return;
  const a2=clamp((intro-1.2)/.8,0,1);
  // survey dots
  ctx.fillStyle=ink(.16*a2); for(let x=-130;x<=115;x+=10)for(let z=-70;z<=75;z+=10){if(!SW.inside(co,x,z))continue; const p=cam.p(x,0,z); ctx.fillRect(p[0]-.6,p[1]-.6,1.2,1.2)}
  // shadows, as one shape
  ctx.beginPath(); for(const s of W.solids){if(!s.shadow||W.grow(s)<.6)continue; SW.gpath(ctx,s.shadow,0,true)}
  if(W.tshadow)for(const q of W.tshadow){const c=Math.cos(q[2]),sn=Math.sin(q[2]),pts=[[-3.2,-1],[3.6,-1],[3.6,1],[-3.2,1]].map(p=>{const r=SW.rot(p[0],p[1],q[0]+1.2,q[1]-.8,q[2]);return r}); SW.gpath(ctx,pts,0,true)}
  ctx.fillStyle=ink(.085); ctx.fill('nonzero');
  // roads
  W.roads.forEach((r,ri)=>{const kk=clamp((intro-1.2-ri*.25)/1.6,0,1),m=Math.ceil(r.pts.length*kk); if(m<2)return;
    ctx.beginPath(); SW.gpath(ctx,r.L,0,false,m); for(let i=m-1;i>=0;i--){const p=cam.p(r.R[i][0],0,r.R[i][1]); ctx.lineTo(p[0],p[1])} ctx.closePath(); ctx.fillStyle=C.ROAD; ctx.fill();
    ctx.beginPath(); SW.gpath(ctx,r.L,0,false,m); SW.gpath(ctx,r.R,0,false,m); ctx.strokeStyle=ink(.62); ctx.lineWidth=SW.lw(cam.dist)*.8; ctx.stroke();
    if(r.ring){ctx.beginPath(); SW.gpath(ctx,r.pts,0,false,m); ctx.setLineDash([5,7]); ctx.strokeStyle=ink(.28); ctx.lineWidth=.9; ctx.stroke(); ctx.setLineDash([])}});
  // footpaths
  ctx.beginPath(); for(const p of W.paths)SW.gpath(ctx,p,0,false); ctx.setLineDash([2,4]); ctx.strokeStyle=ink(.45*a2); ctx.lineWidth=1; ctx.stroke(); ctx.setLineDash([]);
  // where you have walked
  if(W.trail.length>1){ctx.beginPath(); SW.gpath(ctx,W.trail,0,false); ctx.setLineDash([1,5]); ctx.strokeStyle=em(.75); ctx.lineWidth=1.8; ctx.stroke(); ctx.setLineDash([])}
  // lettering on the ground
  const zf=.3+.7*SW.smooth((cam.dist-150)/130); if(a2>0)for(const l of LET)SW.gtext(ctx,dpr,l[0],l[1],l[2],l[3],{...l[4],a:(l[4].a||.5)*a2*(l[4].big?zf:.6+.4*zf)});
};
// intro: each solid rises in its turn
W.intro=99; W.grow=s=>W.intro>=9?1:SW.outBack((W.intro-1.5-s.order*2.4)/.6);
})();
