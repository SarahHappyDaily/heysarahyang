/* engine.js — a small ink-line 3D renderer on canvas 2D. No libraries.
   World: x east, y up, z south (toward the viewer at yaw 0). Ground is y = 0. */
(function(){
'use strict';
const SW=window.SW={};
const C=SW.C={PAPER:'#F5F0E6',LAND:'#FAF6EC',TOP:'#FDFAF3',SUN:'#F4EEE1',SHADE:'#E6DDCA',CLIFF:'#E2D8C3',ROAD:'#EFE7D6',EM:'#0E5B45',EM2:'#0B3B2E',GOLD:'#B4883A'};
const ink=SW.ink=a=>`rgba(26,31,27,${a})`, em=SW.em=a=>`rgba(14,91,69,${a})`;
const hash=SW.hash=n=>{n=Math.sin(n*127.1+311.7)*43758.5453;return n-Math.floor(n)};
const clamp=SW.clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=SW.lerp=(a,b,t)=>a+(b-a)*t;
SW.smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
SW.outBack=t=>{t=clamp(t,0,1);const c=1.6;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
SW.outCubic=t=>{t=clamp(t,0,1);return 1-Math.pow(1-t,3)};
const nrm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l]};
const SUNV=nrm([-.52,.78,.36]);     // direction toward the sun
const SH=SW.SH=[.6,-.38];            // ground shadow offset per unit of height (x,z)

/* ───────── camera ───────── */
const cam=SW.cam={tx:0,ty:0,tz:0,dist:300,yaw:0,pitch:.9,fov:30*Math.PI/180,ox:0,oy:0,W:1,H:1,F:1,cx:0,cy:0,pos:[0,0,0],r:[1,0,0],u:[0,1,0],f:[0,0,-1],
  update(){const cp=Math.cos(this.pitch),sp=Math.sin(this.pitch),dx=Math.sin(this.yaw)*cp,dz=Math.cos(this.yaw)*cp;
    this.pos=[this.tx+dx*this.dist,this.ty+sp*this.dist,this.tz+dz*this.dist]; this.f=[-dx,-sp,-dz];
    this.r=nrm([-this.f[2],0,this.f[0]]); const r=this.r,f=this.f;
    this.u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]];
    this.F=(this.H/2)/Math.tan(this.fov/2); this.cx=this.W/2+this.ox; this.cy=this.H/2+this.oy},
  // project into out[o..o+2] = screen x, screen y, depth
  proj(x,y,z,out,o){const p=this.pos,r=this.r,u=this.u,f=this.f,dx=x-p[0],dy=y-p[1],dz=z-p[2];
    const Z=dx*f[0]+dy*f[1]+dz*f[2],k=this.F/(Z<1?1:Z);
    out[o]=this.cx+(dx*r[0]+dy*r[1]+dz*r[2])*k; out[o+1]=this.cy-(dx*u[0]+dy*u[1]+dz*u[2])*k; out[o+2]=Z},
  p(x,y,z){const o=[0,0,0];this.proj(x,y,z,o,0);return o},
  // screen point → ground point (y = 0)
  ground(sx,sy,y){y=y||0;const a=(sx-this.cx)/this.F,b=-(sy-this.cy)/this.F,r=this.r,u=this.u,f=this.f;
    const d=[f[0]+r[0]*a+u[0]*b,f[1]+r[1]*a+u[1]*b,f[2]+r[2]*a+u[2]*b]; if(d[1]>-1e-4)return null;
    const t=(y-this.pos[1])/d[1]; return [this.pos[0]+d[0]*t,this.pos[2]+d[2]*t]}
};
const lw=SW.lw=Z=>clamp(14.5/Math.sqrt(Z),.75,2.1);

/* ───────── ink strokes ───────── */
// one hand-drawn segment: a faint bow in the middle, a small overshoot past the corners
function seg(ctx,x1,y1,x2,y2,seed,over){
  const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy); if(L<.6)return;
  const ux=dx/L,uy=dy/L,o=over?Math.min(2.4,L*.07)*(.35+hash(seed+1.7)):0,a=Math.min(1.5,L*.016)*(hash(seed)-.5)*2;
  ctx.moveTo(x1-ux*o,y1-uy*o); ctx.quadraticCurveTo((x1+x2)/2-uy*a,(y1+y2)/2+ux*a,x2+ux*o,y2+uy*o);
}
SW.seg=seg;

/* ───────── solids ───────── */
let SID=1;
function hull(pts){ // monotone chain
  pts=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]); const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];
  for(const p of pts){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}
  for(let i=pts.length-1;i>=0;i--){const p=pts[i];while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}
  lo.pop();up.pop();return lo.concat(up)}
function solid(verts,faces,o={}){
  let cx=0,cy=0,cz=0,ymin=1e9; for(const v of verts){cx+=v[0];cy+=v[1];cz+=v[2];if(v[1]<ymin)ymin=v[1]}
  const n=verts.length; cx/=n;cy/=n;cz/=n;
  const s={id:SID++,v:verts,f:[],base:o.base||[cx,ymin,cz],st:o.st||null,lw:o.lw||1,order:o.order||0,over:o.over!==false,two:!!o.two,ring:o.ring||0,ink:o.ink||null,P:new Float32Array(n*3),bias:o.bias||0,gy:o.gy||0};
  faces.forEach((idx,k)=>{
    const a=verts[idx[0]],b=verts[idx[1]],c=verts[idx[2]];
    let nx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),nz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const l=Math.hypot(nx,ny,nz)||1; nx/=l;ny/=l;nz/=l;
    let fx=0,fy=0,fz=0; for(const i of idx){fx+=verts[i][0];fy+=verts[i][1];fz+=verts[i][2]} fx/=idx.length;fy/=idx.length;fz/=idx.length;
    if(nx*(fx-cx)+ny*(fy-cy)+nz*(fz-cz)<0){nx=-nx;ny=-ny;nz=-nz}
    const d=nx*SUNV[0]+ny*SUNV[1]+nz*SUNV[2], shade=d<=.12;
    const fill=(o.fills&&o.fills[k])||o.fill||(d>.7?C.TOP:shade?C.SHADE:C.SUN);
    const face={i:idx,n:[nx,ny,nz],c:[fx,fy,fz],fill,dec:[],hatch:null,seed:s.id*31.3+k*7.1};
    if(shade&&idx.length===4&&!o.noHatch&&Math.abs(ny)<.5&&!(o.fills&&o.fills[k])&&!o.fill){
      const A=verts[idx[0]],B=verts[idx[1]],Cc=verts[idx[2]],D=verts[idx[3]],len=Math.hypot(B[0]-A[0],B[2]-A[2]),m=Math.max(2,Math.round(len/1.25)),h=[];
      for(let j=0;j<m;j++){const t=(j+.3+hash(face.seed+j)*.4)/m,v0=.05+hash(face.seed+j*3.1)*.08,v1=.95-hash(face.seed+j*5.3)*.1;
        const bx=lerp(A[0],B[0],t),by=lerp(A[1],B[1],t),bz=lerp(A[2],B[2],t),tx=lerp(D[0],Cc[0],t),ty=lerp(D[1],Cc[1],t),tz=lerp(D[2],Cc[2],t);
        h.push([lerp(bx,tx,v0)+nx*.03,lerp(by,ty,v0),lerp(bz,tz,v0)+nz*.03,lerp(bx,tx,v1)+nx*.03,lerp(by,ty,v1),lerp(bz,tz,v1)+nz*.03])}
      face.hatch=h}
    s.f.push(face)});
  if(!o.noShadow) s.shadow=hull(verts.map(v=>[v[0]+v[1]*SH[0],v[2]+v[1]*SH[1]]));
  return s}
SW.solid=solid;
// move a finished solid across the ground
SW.translate=function(s,dx,dz,dy){dy=dy||0; s.gy+=dy; for(const v of s.v){v[0]+=dx;v[1]+=dy;v[2]+=dz} s.base=[s.base[0]+dx,s.base[1]+dy,s.base[2]+dz];
  for(const f of s.f){f.c[0]+=dx;f.c[1]+=dy;f.c[2]+=dz; if(f.hatch)for(const h of f.hatch){h[0]+=dx;h[3]+=dx;h[1]+=dy;h[4]+=dy;h[2]+=dz;h[5]+=dz} for(const d of f.dec)for(const q of d){if(!q._m){q[0]+=dx;q[1]+=dy;q[2]+=dz;q._m=1}} for(const d of f.dec)for(const q of d)delete q._m}
  if(s.shadow)for(const q of s.shadow){q[0]+=dx;q[1]+=dz} if(s.dim){s.dim.cx+=dx;s.dim.cz+=dz;s.dim.y0+=dy} return s};
const rot=(x,z,cx,cz,a)=>{if(!a)return [cx+x,cz+z];const c=Math.cos(a),s=Math.sin(a);return [cx+x*c+z*s,cz-x*s+z*c]};
SW.rot=rot;

// box: faces 0 top, 1 south, 2 north, 3 east, 4 west
SW.box=function(cx,cz,w,d,h,y0=0,o={}){const x0=-w/2,x1=w/2,z0=-d/2,z1=d/2,y1=y0+h,a=o.rot||0;
  const v=[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]].map(p=>{const q=rot(p[0],p[2],cx,cz,a);return [q[0],p[1],q[1]]});
  const s=solid(v,[[4,5,6,7],[3,2,6,7],[1,0,4,5],[2,1,5,6],[0,3,7,4]],o); s.dim={cx,cz,w,d,h,y0,rot:a}; return s};
// draw on a box face in face coordinates: u along the face, v up (top face: u east, v south)
SW.decal=function(s,fi,pts,closed){const {cx,cz,w,d,h,y0,rot:a}=s.dim,e=.04;
  const out=pts.map(([u,v])=>{let x,y,z;
    if(fi===1){x=-w/2+u;z=d/2+e;y=y0+v}else if(fi===3){x=w/2+e;z=d/2-u;y=y0+v}else if(fi===2){x=w/2-u;z=-d/2-e;y=y0+v}else if(fi===4){x=-w/2-e;z=-d/2+u;y=y0+v}else{x=-w/2+u;z=-d/2+v;y=y0+h+e}
    const q=rot(x,z,cx,cz,a);return [q[0],y,q[1]]});
  if(closed)out.push(out[0]); s.f[fi].dec.push(out); return s};
SW.rect=(s,fi,u,v,w,h)=>SW.decal(s,fi,[[u,v],[u+w,v],[u+w,v+h],[u,v+h]],true);
SW.door=(s,fi,u,w,h)=>SW.decal(s,fi,[[u,0],[u,h],[u+w,h],[u+w,0]]);
SW.circle=(s,fi,u,v,r,n=14)=>SW.decal(s,fi,Array.from({length:n},(_,i)=>[u+Math.cos(i/n*6.2832)*r,v+Math.sin(i/n*6.2832)*r]),true);
// gable roof, ridge along 'x' or 'z'
SW.gable=function(cx,cz,w,d,y0,hr,axis='x',o={}){const x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2,y1=y0+hr;
  const b=[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]];
  return axis==='x'?solid(b.concat([[x0,y1,cz],[x1,y1,cz]]),[[3,2,5,4],[1,0,4,5],[0,3,4],[2,1,5]],{...o,noHatch:true})
                   :solid(b.concat([[cx,y1,z0],[cx,y1,z1]]),[[2,1,4,5],[0,3,5,4],[1,0,4],[3,2,5]],{...o,noHatch:true})};
// wedge: vertical face on the west, slope falling east
SW.wedge=function(cx,cz,w,d,y0,h,o={}){const x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2,y1=y0+h;
  return solid([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[x0,y1,z0],[x0,y1,z1]],[[0,3,5,4],[1,2,5,4],[3,2,5],[1,0,4]],{...o,noHatch:true})};
// awning: slope falling south from a wall
SW.awning=function(cx,cz,w,d,y0,h,o={}){const x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2,y1=y0+h;
  return solid([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[x0,y1,z0],[x1,y1,z0]],[[3,2,5,4],[0,3,4],[2,1,5],[1,0,4,5]],{...o,noHatch:true,noShadow:true})};
// cylinder / frustum / cone (r1 = top radius)
SW.cyl=function(cx,cz,r,h,y0=0,n=12,o={},r1){if(r1===undefined)r1=r; const v=[],f=[],A0=o.a0===undefined?.2:o.a0;
  for(let i=0;i<n;i++){const a=i/n*6.2832+A0;v.push([cx+Math.cos(a)*r,y0,cz+Math.sin(a)*r])}
  if(r1>0){for(let i=0;i<n;i++){const a=i/n*6.2832+A0;v.push([cx+Math.cos(a)*r1,y0+h,cz+Math.sin(a)*r1])}
    for(let i=0;i<n;i++)f.push([i,(i+1)%n,n+(i+1)%n,n+i]); f.push(Array.from({length:n},(_,i)=>n+i))}
  else{v.push([cx,y0+h,cz]); for(let i=0;i<n;i++)f.push([i,(i+1)%n,n])}
  return solid(v,f,{...o,ring:n,over:false,noHatch:o.noHatch!==false?true:false})};
// prism over an arbitrary footprint [[x,z]…]
SW.prism=function(fp,h,y0=0,o={}){const n=fp.length,v=fp.map(p=>[p[0],y0,p[1]]).concat(fp.map(p=>[p[0],y0+h,p[1]])),f=[];
  for(let i=0;i<n;i++)f.push([i,(i+1)%n,n+(i+1)%n,n+i]); f.push(Array.from({length:n},(_,i)=>n+i)); return solid(v,f,o)};

/* ───────── draw one solid ───────── */
const T=new Float32Array(6);
SW.drawSolid=function(ctx,s,g){
  const v=s.v,P=s.P,n=v.length,gy=s.gy,dy=s.roof&&s.st?Math.min(2.2,(s.st.pop||0)*1.5+(s.st.kick||0)*2):0; let zn=1e9,zs=0;
  for(let i=0;i<n;i++){const p=v[i];cam.proj(p[0],dy+gy+(p[1]-gy)*g,p[2],P,i*3);const Z=P[i*3+2];if(Z<zn)zn=Z;zs+=Z}
  if(zn<4)return; const Z=zs/n,st=s.st,hot=st&&(st.hot||st.active),w=lw(Z)*s.lw*(hot?1.25:1);
  const fade=clamp(1.12-Z/900,.35,1), col=s.ink||(hot?em(.95):ink(.86*fade)), pos=cam.pos, ring=s.ring, F=s.f;
  ctx.lineWidth=w; ctx.lineCap='round';
  let vis=null; if(ring){vis=[];for(let k=0;k<ring;k++){const f=F[k];vis.push(f.n[0]*(pos[0]-f.c[0])+f.n[1]*(pos[1]-dy-gy-(f.c[1]-gy)*g)+f.n[2]*(pos[2]-f.c[2])>0)}}
  for(let k=0;k<F.length;k++){const f=F[k],idx=f.i,m=idx.length;
    if(!s.two&&f.n[0]*(pos[0]-f.c[0])+f.n[1]*(pos[1]-dy-gy-(f.c[1]-gy)*g)+f.n[2]*(pos[2]-f.c[2])<=0)continue;
    ctx.beginPath(); for(let j=0;j<m;j++){const q=idx[j]*3; j?ctx.lineTo(P[q],P[q+1]):ctx.moveTo(P[q],P[q+1])} ctx.closePath();
    if(!SW.xray){ctx.fillStyle=f.fill; ctx.fill()}
    if(f.hatch&&Z<380&&g>.98&&!SW.xray){ctx.beginPath(); for(const h of f.hatch){cam.proj(h[0],h[1],h[2],T,0);cam.proj(h[3],h[4],h[5],T,3);ctx.moveTo(T[0],T[1]);ctx.lineTo(T[3],T[4])}
      ctx.lineWidth=w*.42; ctx.strokeStyle=ink(.3*fade); ctx.stroke(); ctx.lineWidth=w}
    ctx.beginPath();
    if(ring&&k<ring){ // round things: only rims and silhouettes
      const a=idx[0]*3,b=idx[1]*3,c=idx[2]*3; seg(ctx,P[a],P[a+1],P[b],P[b+1],f.seed,false);
      if(m===4){const d=idx[3]*3; seg(ctx,P[c],P[c+1],P[d],P[d+1],f.seed+2,false);
        if(!vis[(k+ring-1)%ring])seg(ctx,P[a],P[a+1],P[d],P[d+1],f.seed+3,false); if(!vis[(k+1)%ring])seg(ctx,P[b],P[b+1],P[c],P[c+1],f.seed+4,false)}
      else{ if(!vis[(k+ring-1)%ring])seg(ctx,P[a],P[a+1],P[c],P[c+1],f.seed+3,false); if(!vis[(k+1)%ring])seg(ctx,P[b],P[b+1],P[c],P[c+1],f.seed+4,false)}
    }else for(let j=0;j<m;j++){const a=idx[j]*3,b=idx[(j+1)%m]*3; seg(ctx,P[a],P[a+1],P[b],P[b+1],f.seed+j,s.over)}
    ctx.strokeStyle=col; ctx.stroke();
    if(f.dec.length&&g>.98&&Z<520){ctx.beginPath(); for(const d of f.dec){for(let j=0;j<d.length;j++){cam.proj(d[j][0],d[j][1],d[j][2],T,0); j?ctx.lineTo(T[0],T[1]):ctx.moveTo(T[0],T[1])}}
      ctx.lineWidth=w*.72; ctx.strokeStyle=hot?em(.8):ink(.68*fade); ctx.stroke(); ctx.lineWidth=w}
  }
};

/* ───────── ground helpers ───────── */
// a ground polygon / polyline from [[x,z]…] at height y
SW.gpath=function(ctx,pts,y,close,upto){const m=upto===undefined?pts.length:Math.min(pts.length,upto);
  for(let i=0;i<m;i++){cam.proj(pts[i][0],y,pts[i][1],T,0); i?ctx.lineTo(T[0],T[1]):ctx.moveTo(T[0],T[1])} if(close)ctx.closePath()};
// closed or open Catmull-Rom through [[x,z]…]
SW.spline=function(pts,closed,step=6){const n=pts.length,out=[],at=i=>closed?pts[(i+n)%n]:pts[clamp(i,0,n-1)];
  for(let i=0;i<(closed?n:n-1);i++){const p0=at(i-1),p1=at(i),p2=at(i+1),p3=at(i+2),L=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]),m=Math.max(2,Math.ceil(L/step));
    for(let j=0;j<m;j++){const t=j/m,t2=t*t,t3=t2*t;
      out.push([.5*((2*p1[0])+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),
                .5*((2*p1[1])+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)])}}
  if(!closed)out.push(pts[n-1]); return out};
// lettering that lies flat on the ground, facing the camera's quadrant
SW.gtext=function(ctx,dpr,str,x,z,size,o={}){
  const q=((Math.round(cam.yaw/(Math.PI/2))%4)+4)%4, ax=[[1,0],[0,-1],[-1,0],[0,1]][q], dn=[[0,1],[1,0],[0,-1],[-1,0]][q];
  const y=o.y||0,O=cam.p(x,y,z); if(O[2]<8)return; const A=cam.p(x+ax[0],y,z+ax[1]),B=cam.p(x+dn[0],y,z+dn[1]);
  ctx.save(); ctx.setTransform(dpr*(A[0]-O[0]),dpr*(A[1]-O[1]),dpr*(B[0]-O[0]),dpr*(B[1]-O[1]),dpr*O[0],dpr*O[1]);
  ctx.font=`${o.style||'italic'} ${o.weight||400} ${size}px Fraunces, Georgia, serif`; ctx.textAlign=o.align||'left'; ctx.textBaseline='alphabetic';
  if(o.sp&&'letterSpacing' in ctx)ctx.letterSpacing=o.sp+'px';
  ctx.fillStyle=o.color||ink(o.a||.5); ctx.fillText(str,0,0); ctx.restore()};
SW.inside=function(poly,x,z){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
})();
