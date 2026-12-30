/* Fresh Out - small WebGL2 engine. Everything on screen is an instance of a few simple shapes,
   so a whole shop draws in a handful of calls and runs on phones. No outside library needed. */
'use strict';
// Older browsers have no roundRect. Without it the game stopped while loading.
if (window.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { r = Math.min(Array.isArray(r) ? r[0] || 0 : r || 0, Math.abs(w) / 2, Math.abs(h) / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
let gl, canvas;
let VW=innerWidth, VH=innerHeight, U=1; // screen size in CSS pixels, and how big menus and buttons are drawn
const PRIMS = {}, STRIDE = 24;

/* ---------- transform stack: columns x,y,z then position ---------- */
const T = {
  m: [1,0,0, 0,1,0, 0,0,1, 0,0,0], s: [],
  at(x,y,z,r) { const c=Math.cos(r||0), s=Math.sin(r||0); this.m=[c,0,-s, 0,1,0, s,0,c, x,y,z]; return this; },
  push() { this.s.push(this.m.slice()); return this; },
  pop() { this.m=this.s.pop(); return this; },
  tr(x,y,z) { const m=this.m; m[9]+=m[0]*x+m[3]*y+m[6]*z; m[10]+=m[1]*x+m[4]*y+m[7]*z; m[11]+=m[2]*x+m[5]*y+m[8]*z; return this; },
  rot(a,i,j) { const m=this.m,c=Math.cos(a),s=Math.sin(a); for(let k=0;k<3;k++){const p=m[i*3+k],q=m[j*3+k]; m[i*3+k]=p*c+q*s; m[j*3+k]=q*c-p*s;} return this; },
  rx(a) { return this.rot(a,1,2); }, ry(a) { return this.rot(a,2,0); }, rz(a) { return this.rot(a,0,1); },
  sc(k) { for(let i=0;i<9;i++) this.m[i]*=k; return this; }
};

/* colours are written as 0xrrggbb */
let CULLT=new Int32Array(4096);
class Batch {
  constructor() { this.p={}; }
  clear() { for (const k in this.p) this.p[k].n=0; return this; }
  /* o: {g:gloss 0-1, e:glow, b:bevel, mode:pattern, t:atlas rect, f:which faces get the picture} */
  add(k, x,y,z, sx,sy,sz, col, o) {
    let q=this.p[k]; if(!q) q=this.p[k]={n:0,a:new Float32Array(STRIDE*64),dirty:true};
    if((q.n+1)*STRIDE>q.a.length){ const b=new Float32Array(q.a.length*2); b.set(q.a); q.a=b; }
    const a=q.a, i=q.n++*STRIDE, m=T.m; o=o||0;
    a[i]=m[0]*sx; a[i+1]=m[1]*sx; a[i+2]=m[2]*sx; a[i+3]=m[9]+m[0]*x+m[3]*y+m[6]*z;
    a[i+4]=m[3]*sy; a[i+5]=m[4]*sy; a[i+6]=m[5]*sy; a[i+7]=m[10]+m[1]*x+m[4]*y+m[7]*z;
    a[i+8]=m[6]*sz; a[i+9]=m[7]*sz; a[i+10]=m[8]*sz; a[i+11]=m[11]+m[2]*x+m[5]*y+m[8]*z;
    a[i+12]=(col>>16&255)/255; a[i+13]=(col>>8&255)/255; a[i+14]=(col&255)/255; a[i+15]=o.g===undefined?.15:o.g;
    const t=o.t; if(t){a[i+16]=t[0];a[i+17]=t[1];a[i+18]=t[2];a[i+19]=t[3];} else a[i+16]=a[i+17]=a[i+18]=a[i+19]=0;
    a[i+20]=o.e||0; a[i+21]=o.b===undefined?.012:o.b; a[i+22]=o.mode||0; a[i+23]=o.f||0;
    return this;
  }
  upload() { this.nk=0;
    for (const k in this.p) { const q=this.p[k], P=PRIMS[k];
      if(!q.vao){ q.vao=gl.createVertexArray(); q.buf=gl.createBuffer(); gl.bindVertexArray(q.vao);
        gl.bindBuffer(gl.ARRAY_BUFFER,P.vb);
        [[0,3,0],[1,3,12],[2,2,24]].forEach(([l,n,of])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,32,of);});
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,P.ib);
        gl.bindBuffer(gl.ARRAY_BUFFER,q.buf);
        for(let l=0;l<6;l++){gl.enableVertexAttribArray(3+l);gl.vertexAttribPointer(3+l,4,gl.FLOAT,false,STRIDE*4,l*16);gl.vertexAttribDivisor(3+l,1);}
        gl.bindVertexArray(null);
      }
      if(q.n){ gl.bindBuffer(gl.ARRAY_BUFFER,q.buf); gl.bufferData(gl.ARRAY_BUFFER,q.a.subarray(0,q.n*STRIDE),gl.DYNAMIC_DRAW); }
    }
    return this;
  }
  /* keep only what the camera can see, with the things that get an ink line first. far: where the lines stop */
  cull(v, far) {
    const [ex,ey,ez,fx,fy,fz,rx,ry,rz,ux,uy,uz,tx,ty]=v, kx=Math.hypot(1,tx), ky=Math.hypot(1,ty);
    for (const k in this.p) { const q=this.p[k], a=q.a, P=PRIMS[k]; q.vn=q.vi=0; if(!q.n) continue;
      if(!q.c||q.c.length<a.length){ q.c=new Float32Array(a.length); } const c=q.c; let lo=0, hi=q.n; const tmp=CULLT.length<q.n?(CULLT=new Int32Array(q.n*2)):CULLT; let r=0;
      for(let i=0;i<q.n;i++){ const o=i*STRIDE, x=a[o+3]-ex,y=a[o+7]-ey,z=a[o+11]-ez, s0=a[o]*a[o]+a[o+1]*a[o+1]+a[o+2]*a[o+2], s1=a[o+4]*a[o+4]+a[o+5]*a[o+5]+a[o+6]*a[o+6], s2=a[o+8]*a[o+8]+a[o+9]*a[o+9]+a[o+10]*a[o+10], rad=Math.sqrt(s0+s1+s2)*.62+.08, d=x*fx+y*fy+z*fz;
        if(d<-rad||Math.abs(x*rx+y*ry+z*rz)>d*tx+rad*kx||Math.abs(x*ux+y*uy+z*uz)>d*ty+rad*ky) continue;
        if(a[o+20]<=.4&&a[o+22]<19.5&&Math.min(s0,s1,s2)>=.00078&&d-rad<far){ for(let j=0;j<STRIDE;j++)c[lo*STRIDE+j]=a[o+j]; lo++; } else tmp[r++]=o; }
      q.vi=lo; for(let i=0;i<r;i++){ const o=tmp[i], w=(lo+i)*STRIDE; for(let j=0;j<STRIDE;j++)c[w+j]=a[o+j]; } q.vn=lo+r;
      if(!q.vn) continue;
      if(!q.cv){ q.cv=gl.createVertexArray(); q.cb=gl.createBuffer(); Batch.wire(q.cv,q.cb,P); }
      gl.bindBuffer(gl.ARRAY_BUFFER,q.cb); gl.bufferData(gl.ARRAY_BUFFER,c.subarray(0,q.vn*STRIDE),gl.DYNAMIC_DRAW); }
  }
  static wire(vao,buf,P) { gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER,P.vb);
    [[0,3,0],[1,3,12],[2,2,24]].forEach(([l,n,of])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,32,of);}); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,P.ib); gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    for(let l=0;l<6;l++){gl.enableVertexAttribArray(3+l);gl.vertexAttribPointer(3+l,4,gl.FLOAT,false,STRIDE*4,l*16);gl.vertexAttribDivisor(3+l,1);} gl.bindVertexArray(null); }
  /* only what can throw a shadow near x,z. Sorted out again when you have moved 3 metres, or after upload() */
  drawNear(pr,x,z,r) { const X=Math.round(x/3)*3,Z=Math.round(z/3)*3,key=X+','+Z; if(this.nk!==key){ this.nk=key; r+=2; for(const k in this.p){ const q=this.p[k],a=q.a; q.sn=0; if(!q.n||NOSH[k])continue; if(!q.s||q.s.length<q.n*STRIDE)q.s=new Float32Array(a.length); const s=q.s;
        for(let i=0;i<q.n;i++){ const o=i*STRIDE,w=Math.hypot(a[o],a[o+1],a[o+2]),h=Math.hypot(a[o+4],a[o+5],a[o+6]),d=Math.hypot(a[o+8],a[o+9],a[o+10]),rad=.5*Math.hypot(w,h,d)*(k==='box'||k==='puff'?1:1.05),up=Math.max(0,a[o+7]+rad)*.45; if(rad<.05||Math.abs(a[o+3]-X)>r+rad+up||Math.abs(a[o+11]-Z)>r+rad+up||a[o+7]+rad<.03)continue; const t=q.sn++*STRIDE; for(let j=0;j<STRIDE;j++)s[t+j]=a[o+j]; }
        if(!q.sn)continue; if(!q.sv){q.sv=gl.createVertexArray();q.sb=gl.createBuffer();Batch.wire(q.sv,q.sb,PRIMS[k]);} gl.bindBuffer(gl.ARRAY_BUFFER,q.sb);gl.bufferData(gl.ARRAY_BUFFER,s.subarray(0,q.sn*STRIDE),gl.STATIC_DRAW); } }
    for(const k in this.p){ const q=this.p[k]; if(!q.n||!q.sn)continue; gl.uniform1i(pr.u.uK,PRIMS[k].kind);gl.bindVertexArray(q.sv);gl.drawElementsInstanced(gl.TRIANGLES,PRIMS[k].count,gl.UNSIGNED_SHORT,0,q.sn); } gl.bindVertexArray(null); }
  drawSeen(pr,ink) { for (const k in this.p) { const q=this.p[k], n=ink?q.vi:q.vn; if(!n) continue; gl.uniform1i(pr.u.uK,PRIMS[k].kind); gl.bindVertexArray(q.cv); gl.drawElementsInstanced(gl.TRIANGLES,PRIMS[k].count,gl.UNSIGNED_SHORT,0,n); } gl.bindVertexArray(null); }
  draw(pr) {
    for (const k in this.p) { const q=this.p[k]; if(!q.n||pr===R.shad&&NOSH[k]) continue;
      gl.uniform1i(pr.u.uK,PRIMS[k].kind); gl.bindVertexArray(q.vao);
      gl.drawElementsInstanced(gl.TRIANGLES,PRIMS[k].count,gl.UNSIGNED_SHORT,0,q.n); }
    gl.bindVertexArray(null);
  }
}

const NOSH={gras:1,flor:1,litter:1};
/* ---------- shapes ---------- */
function prim(name,kind,v,idx){
  const P=PRIMS[name]={kind,count:idx.length,vb:gl.createBuffer(),ib:gl.createBuffer()};
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER,P.vb); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,P.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
}
/* turn every triangle so it faces along its normals */
function orient(v,idx,center){
  for(let i=0;i<idx.length;i+=3){ const g=n=>[v[n*8],v[n*8+1],v[n*8+2]], a=center(idx[i],v),b=center(idx[i+1],v),c=center(idx[i+2],v);
    const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
    const n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];
    let d=0; for(let k=0;k<3;k++) for(let j=0;j<3;j++) d+=n[j]*v[idx[i+k]*8+3+j];
    if(d<0){const t=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=t;} }
}
function makePrims(){
  { // box with a rounded edge of constant size
    const v=[],idx=[],id={}, N=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
    N.forEach((n,f)=>{ for(let c=0;c<8;c++){ const s=[c&1?1:-1,c&2?1:-1,c&4?1:-1]; if(s[0]*n[0]+s[1]*n[1]+s[2]*n[2]<0) continue;
      let u,w=(1-s[1])/2; if(f===0)u=(1-s[2])/2; else if(f===1)u=(1+s[2])/2; else if(f===4)u=(1+s[0])/2; else if(f===5)u=(1-s[0])/2; else {u=(1+s[0])/2;w=(1+s[2])/2;}
      id[f+'_'+c]=v.length/8; v.push(s[0]/2,s[1]/2,s[2]/2,...n,u,w);} });
    const cs=f=>Object.keys(id).filter(k=>+k.split('_')[0]===f).map(k=>+k.split('_')[1]);
    for(let f=0;f<6;f++){const c=cs(f).map(k=>id[f+'_'+k]); idx.push(c[0],c[1],c[2],c[1],c[3],c[2]);}
    for(let a=0;a<6;a++)for(let b=a+1;b<6;b++){ const sh=cs(a).filter(c=>cs(b).includes(c)); if(sh.length!==2)continue;
      const p=id[a+'_'+sh[0]],q=id[a+'_'+sh[1]],r=id[b+'_'+sh[0]],s=id[b+'_'+sh[1]]; idx.push(p,q,r,q,s,r); }
    for(let c=0;c<8;c++){const f=[0,1,2,3,4,5].filter(f=>id[f+'_'+c]!==undefined).map(f=>id[f+'_'+c]); idx.push(...f);}
    orient(v,idx,(n)=>[0,1,2].map(k=>v[n*8+k]*.8+v[n*8+3+k]*.1)); prim('box',1,v,idx);
  }
  const P3=(n,v)=>[v[n*8],v[n*8+1],v[n*8+2]];
  const lathe=(name,prof,seg,A0=0,A1=Math.PI*2)=>{ // prof: [radius,y,nr,ny]
    const v=[],idx=[]; prof.forEach(([r,y,nr,ny])=>{for(let i=0;i<=seg;i++){const a=A0+i/seg*(A1-A0),s=Math.sin(a),c=Math.cos(a);v.push(s*r,y,c*r,s*nr,ny,c*nr,(i/seg+.5)%1.0001,.5-y);}});
    for(let j=0;j<prof.length-1;j++)for(let i=0;i<seg;i++){const a=j*(seg+1)+i,b=a+seg+1;idx.push(a,b,a+1,a+1,b,b+1);}
    orient(v,idx,P3); prim(name,0,v,idx); };
  lathe('cyl',[[.0001,-.5,0,-1],[.48,-.5,0,-1],[.5,-.48,1,0],[.5,.48,1,0],[.48,.5,0,1],[.0001,.5,0,1]],20);
  lathe('tub',[[.0001,-.5,0,-1],[.4,-.5,0,-1],[.4,-.5,1,-.1],[.5,.5,1,-.1],[.5,.5,0,1],[.0001,.5,0,1]],20);
  lathe('neck',[[.5,-.5,.8,.4],[.46,-.25,.8,.5],[.3,.1,.8,.5],[.2,.3,1,.2],[.2,.5,1,0]],16);
  /* the top half of a wheel arch: the dark gap and the lip around it */
  lathe('hdisc',[[.0001,.5,0,1],[.5,.5,0,1],[.5,-.5,1,0],[.5,-.5,0,-1],[.0001,-.5,0,-1]],12,PI*.5,PI*1.5);lathe('arch',[[.5,-.5,0,-1],[.5,-.5,1,0],[.5,.5,1,0],[.5,.5,0,1],[.442,.5,0,1],[.442,.5,-1,0],[.442,-.5,-1,0],[.442,-.5,0,-1],[.5,-.5,0,-1]],14,PI*.5,PI*1.5);
  makeNature(prim,lathe);
  /* open rings, so a bicycle wheel can be seen through */
  lathe('tyre',[[.47,-.5,0,-1],[.49,-.36,.7,-.7],[.5,0,1,0],[.49,.36,.7,.7],[.47,.5,0,1],[.448,.3,-1,.2],[.448,-.3,-1,-.2],[.47,-.5,0,-1]],32);
  lathe('rim',[[.5,-.5,0,-1],[.5,.5,0,1],[.47,.4,-1,.1],[.47,-.4,-1,-.1],[.5,-.5,0,-1]],32);
  for(const [nm,S,R] of [['sph',18,12],['lsp',9,6]]){ const v=[],idx=[]; for(let j=0;j<=R;j++)for(let i=0;i<=S;i++){const a=i/S*Math.PI*2,b=j/R*Math.PI,x=Math.sin(b)*Math.sin(a),y=Math.cos(b),z=Math.sin(b)*Math.cos(a);v.push(x/2,y/2,z/2,x,y,z,(i/S+.5)%1.0001,j/R);}
    for(let j=0;j<R;j++)for(let i=0;i<S;i++){const a=j*(S+1)+i,b=a+S+1;idx.push(a,b,a+1,a+1,b,b+1);} orient(v,idx,P3); prim(nm,0,v,idx);}
  { const v=[],idx=[],S=14,R=10; for(let j=0;j<=R+1;j++){const jj=j<=R/2?j:j-1,sg=j<=R/2?1:-1;for(let i=0;i<=S;i++){const a=i/S*Math.PI*2,b=jj/R*Math.PI;v.push(0,sg,0,Math.sin(b)*Math.sin(a),Math.cos(b),Math.sin(b)*Math.cos(a),i/S,j/(R+1));}}
    for(let j=0;j<=R;j++)for(let i=0;i<S;i++){const a=j*(S+1)+i,b=a+S+1;idx.push(a,b,a+1,a+1,b,b+1);} orient(v,idx,(n)=>[v[n*8+3],v[n*8+4]+v[n*8+1],v[n*8+5]]); prim('cap',2,v,idx);}
  { // pillow bag
    const v=[],idx=[],G=9; for(const sg of [1,-1]){const o=v.length/8;for(let j=0;j<=G;j++)for(let i=0;i<=G;i++){const x=i/G*2-1,y=j/G*2-1,h=(a)=>Math.pow(Math.max(0,1-a*a),.45),z=h(x)*h(y)*.5;
      const nx=x*x*x*.9,ny=y*y*y*.9;const l=Math.hypot(nx,ny,1);v.push(x/2*(1-.05*Math.abs(y)),y/2,sg*z,nx/l,ny/l,sg/l,sg>0?i/G:1-i/G,1-j/G);}
      for(let j=0;j<G;j++)for(let i=0;i<G;i++){const a=o+j*(G+1)+i,b=a+G+1;idx.push(a,b,a+1,a+1,b,b+1);}} orient(v,idx,P3); prim('pil',0,v,idx);}
  { // box that narrows towards the top (car cabins)
    const v=[],idx=[],B=.5,tx=.33,tz=.41,P=[[-B,-B,-B],[B,-B,-B],[B,-B,B],[-B,-B,B],[-tx,B,-tz],[tx,B,-tz],[tx,B,tz],[-tx,B,tz]];[[3,2,7,6,[0,.09,1]],[1,0,5,4,[0,.09,-1]],[2,1,6,5,[1,.17,0]],[0,3,4,7,[-1,.17,0]],[7,6,4,5,[0,1,0]]].forEach(([a,b,c,d,n])=>{const o=v.length/8;[a,b,c,d].forEach((k,i)=>v.push(...P[k],...n,i&1,i>>1));idx.push(o,o+1,o+2,o+1,o+3,o+2);});orient(v,idx,P3);prim('trap',0,v,idx);}
  { // roof-shaped prism (milk carton top)
    const v=[],idx=[],q=(a,b,c,d,n)=>{const o=v.length/8;[a,b,c,d].forEach((p,i)=>v.push(...p,...n,i&1,i>>1));idx.push(o,o+1,o+2,o+1,o+3,o+2);};
    const A=[-.5,-.5,.5],B=[.5,-.5,.5],C=[-.5,.5,0],D=[.5,.5,0],E2=[-.5,-.5,-.5],F=[.5,-.5,-.5];
    q(A,B,C,D,[0,.45,.9]);q(F,E2,D,C,[0,.45,-.9]);q(E2,A,C,C,[-1,0,0]);q(B,F,D,D,[1,0,0]); orient(v,idx,P3); prim('pri',0,v,idx);}
}

/* ---------- shaders ---------- */
const VS_COMMON=`#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aU;
layout(location=3) in vec4 i0; layout(location=4) in vec4 i1; layout(location=5) in vec4 i2;
layout(location=6) in vec4 iC; layout(location=7) in vec4 iT; layout(location=8) in vec4 iM;
uniform mat4 uVP; uniform int uK;
void shape(out vec3 w,out vec3 n){
  vec3 s=vec3(length(i0.xyz),length(i1.xyz),length(i2.xyz)); mat3 R=mat3(i0.xyz/s.x,i1.xyz/s.y,i2.xyz/s.z); vec3 l;
  if(uK==1){float r=min(iM.y,.45*min(s.x,min(s.y,s.z)));l=aP*s-sign(aP)*r+aN*r;n=R*aN;}
  else if(uK==2){float r=min(s.x,s.y)*.5;l=vec3(aN.x*s.x*.5,aN.y*r+aP.y*(s.y*.5-r),aN.z*s.z*.5);n=R*normalize(aN/vec3(s.x,2.*r,s.z));}
  else{l=aP*s;n=R*normalize(aN/s);}
  w=R*l+vec3(i0.w,i1.w,i2.w);
}`;
const VS=VS_COMMON+`
uniform mat4 uLVP; uniform float uFlip,uW;
out vec3 vW,vN; out vec2 vU,vA; out vec4 vC,vM; out vec4 vS; out float vT;
void main(){ vec3 w,n; shape(w,n); if(iM.z>20.5&&iM.z<21.5||iM.z>24.5&&iM.z<25.5){float g=.012+.012*clamp(w.y*.4,0.,1.);if(w.y>.05)w.xz+=g*vec2(sin(uW*1.7+w.x*1.3+w.z),cos(uW*1.3+w.z*1.7+w.y));} vW=w; vN=n; vC=iC; vM=iM; vA=aU;
  vU=iT.xy+clamp(aU,0.,1.)*iT.zw; float f=iM.w; vT=iT.z<=0.?0.:f<.5?(abs(aN.y)<.6||uK!=1?1.:0.):f<1.5?1.:f<2.5?step(.5,aN.z):step(.5,aN.y);
  vS=uLVP*vec4(w,1.); gl_Position=uVP*vec4(w.x,w.y*uFlip,w.z,1.); }`;
const FS=`#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vW,vN; in vec2 vU,vA; in vec4 vC,vM; in vec4 vS; in float vT; out vec4 o;
uniform sampler2D uTex,uTex2; uniform sampler2DShadow uSh; uniform vec3 uEye,uL,uSky,uSun; uniform vec4 uRoom; uniform float uNight,uAlpha,uShOn,uFlip,uLit,uDot; uniform vec3 uLamp[5]; uniform float uCz,uW; uniform sampler2D uLeaf;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float line(float x,float w){float d=fwidth(x);x=abs(fract(x-.5)-.5);return 1.-smoothstep(w-d,w+d,x);}
void main(){
  if(uFlip<0.&&vW.y<0.003||vW.z<uCz) discard;
  vec3 N=normalize(vN),V=normalize(uEye-vW); if(uFlip<0.) V=normalize(vec3(uEye.x,-uEye.y,uEye.z)-vW);
  vec3 b=vC.rgb; float gl=vC.a; int md=int(vM.z+.5);
  vec4 lf=vec4(1.);{vec2 g1=dFdx(vA),g2=dFdy(vA);if(md==21||md==25){float t=floor(vA.y)+(md==25?1.:0.);float ld=log2(max(length(g1),length(g2))*256.);
    lf=textureLod(uLeaf,(vec2(mod(t,4.),floor(t/4.))+fract(vA))*vec2(.25,.5),clamp(ld-.35,0.,4.));if(lf.a<mix(.5,.26,clamp(ld*.33,0.,1.)))discard;lf.rgb/=lf.a;if(h(floor(gl_FragCoord.xy*.5))>smoothstep(.45,1.5,length(vW-uEye)))discard;}}
  vec2 wuv=abs(N.y)>.6?vW.xz:(abs(N.x)>.6?vW.zy:vW.xy);
  if(md==1){vec2 p=vW.xz/.6;vec2 c=floor(p);float ck=mod(c.x+c.y,2.);b=mix(b,b*vec3(.80,.86,.80),ck);b*=.965+.05*h(c)+.03*ns(vW.xz*60.);b=mix(b,b*.72,max(line(p.x,.012),line(p.y,.012)));}
  else if(md==2){vec2 p=vec2(wuv.x*.7,wuv.y/.14);float r=floor(p.y);p.x+=h(vec2(r,3.))*5.;b*=.86+.18*h(vec2(r,floor(p.x)))+.10*ns(vec2(wuv.x*4.,wuv.y*70.));b=mix(b,b*.55,max(line(p.y,.03),line(p.x,.004)));}
  else if(md==3){vec2 p=wuv/vec2(.24,.08);float r=floor(p.y);p.x+=mod(r,2.)*.5;vec2 c=floor(p);b*=.78+.36*h(c)+.08*ns(wuv*40.);b=mix(b,vec3(.78,.74,.68),max(line(p.x,.035),line(p.y,.09)));}
  else if(md==4){vec2 p=wuv/vec2(.3,.15);float r=floor(p.y);p.x+=mod(r,2.)*.5;b*=.97+.05*h(floor(p));b=mix(b,b*.80,max(line(p.x,.012),line(p.y,.025)));}
  else if(md==5){b*=.86+.16*ns(wuv*28.)+.10*ns(wuv*2.);}
  else if(md==19){b=mix(b,vec3(.97,.92,.82),step(.5,fract(vW.y/.092)));}
  else if(md==18){float k=ns(vec2(vA.x*58.,vA.y*2.2));b*=.80+.34*k;b=mix(b,b*1.35+.02,smoothstep(.72,.9,k)*.5);}
  else if(md==9){b*=.985+.03*ns(wuv*55.);}
  else if(md==6){vec2 p=wuv/1.25;b*=.9+.07*h(floor(p))+.07*ns(wuv*30.);b=mix(b,b*.66,max(line(p.x,.010),line(p.y,.010)));}
  else if(md==7){float c=step(.5,fract(wuv.x/.5));b=mix(vec3(1.,.96,.87),b,c);}
  else if(md==8){b=mix(b,vec3(1.,.80,.46),uNight*step(.35,h(floor(vW.xy*.31)+7.)));}
  else if(md==12){vec2 c=floor(vW.xz/.6);float k=mod(c.x+c.y,2.);b=mix(b,vec3(.085,.09,.10),k)*(.97+.05*h(c));vec2 p=vW.xz/.6;b=mix(b,vec3(.5),.5*max(line(p.x,.006),line(p.y,.006)));}
  else if(md==13){b*=.97+.04*ns(vW.xz*7.);for(int i=0;i<3;i++){vec2 q=vW.xz*(11.+float(i)*6.)+float(i)*17.,c=floor(q);float r=h(c+float(i));vec2 o2=vec2(h(c+1.3),h(c+4.7))*.5+.25;float d=length((fract(q)-o2)*vec2(1.,.7+r));vec3 k=r<.33?vec3(.76,.42,.32):r<.6?vec3(.36,.48,.46):r<.8?vec3(.86,.70,.42):vec3(.30,.29,.30);b=mix(b,k,(1.-smoothstep(.16,.21,d))*step(.35,h(c+9.)));}}
  else if(md==14){vec2 q=vW.xz/.12;q=vec2(q.x+q.y,q.y-q.x)*.7071;float w5=5.;vec2 c=floor(q);float m=mod(c.x-c.y,w5*2.);bool hz=m<w5;vec2 id=hz?vec2(c.x-m,c.y):vec2(c.x,c.y-(w5*2.-1.-m));float al=hz?q.x:q.y,ac=hz?q.y:q.x;b*=.80+.34*h(id+31.)+.12*ns(vec2(al*.6,ac*9.));b=mix(b,b*.5,line(ac,.04));vec2 rel=q-id;float en=hz?rel.x:rel.y;b=mix(b,b*.5,1.-smoothstep(.03,.09,min(en,w5-en)));}
  else if(md==15){vec2 q=vW.xz;float v=abs(ns(q*1.3+ns(q*3.)*1.4)-.5)*2.,v2=abs(ns(q*3.1+7.+ns(q*5.)*1.2)-.5)*2.;b=mix(b,vec3(.60,.61,.64),(1.-smoothstep(.0,.13,v))*.55+(1.-smoothstep(.0,.07,v2))*.25);vec2 p=q/1.2;b=mix(b,b*.8,max(line(p.x,.004),line(p.y,.004)));}
  else if(md==16){vec2 p=vW.xz/.1,c=floor(p);float r=h(c);b*=.62+.75*r;b=mix(b,vec3(.88,.92,.90),step(.86,h(c+5.)));b=mix(b,vec3(.90,.90,.86),max(line(p.x,.06),line(p.y,.06)));}
  else if(md==17){vec2 p=vW.xz/.8;b*=.9+.12*ns(vW.xz*40.);float l=max(line(p.x,.016),line(p.y,.016));b=mix(b,vec3(.70,1.,.16),l);}
  else if(md==18){vec2 p=vec2(vW.x*.55,vW.z/.16);float r=floor(p.y);p.x+=h(vec2(r,3.))*5.;b*=.82+.24*h(vec2(r,floor(p.x)))+.12*ns(vec2(vW.x*4.,vW.z*70.));b=mix(b,b*.5,max(line(p.y,.025),line(p.x,.003)));}
  else if(md==10&&abs(N.y)<.5){ // a building: brick or stone, with framed windows counted to fit the wall. vU: how many across, and how tall a floor is
    float nc=vU.x,fd=length(vW-uEye),nr=1.-smoothstep(16.,38.,fd);bool sz=nc>.5;vec2 p=sz?vec2(vA.x*nc,(vW.y-3.6)/vU.y):(wuv+vec2(.3,.35))/vec2(2.15,2.5),fw=fwidth(p)*.7+1e-4,c=floor(p),q=fract(p);float sd=floor(vC.r*255.+.5)*.13+floor(vC.b*255.+.5)*.37,hh=h(c+sd),h2=h(c.yx+sd+4.),top=sz?(vW.y/max(1.-vA.y,.02)-4.3)/vU.y:1e4;
    vec3 st=mix(b,vec3(.90,.86,.78),.72);
    if(vC.r>vC.g*1.25){vec2 k=wuv/vec2(.25,.085);float r=floor(k.y);k.x+=mod(r,2.)*.5;b*=mix(1.,.80+.34*h(floor(k)),nr)*(.93+.12*ns(wuv*.8));b=mix(b,mix(b,vec3(.80,.74,.66),.5),max(line(k.x,.03),line(k.y,.08))*nr*.75);}
    else{vec2 k=wuv/vec2(.9,.45);float r=floor(k.y);k.x+=mod(r,2.)*.5;b*=mix(1.,.94+.10*h(floor(k)),nr)*(.90+.14*ns(wuv*1.1)+.06*ns(wuv*18.)*nr);b=mix(b,b*.78,max(line(k.x,.008),line(k.y,.016))*nr*.8);}
    float in2=0.;bool gf=sz&&p.y<0.;
    if(gf){b=mix(b,st,.55);vec2 k=wuv/vec2(1.1,.5);b*=.95+.08*h(floor(k)+vec2(mod(floor(k.y),2.),0.));b=mix(b,b*.74,max(line(k.y,.02),line(k.x+mod(floor(k.y),2.)*.5,.008)));}
    else if(p.y<top-.02){vec2 W=fw;
      #define BX(a,z) (smoothstep(a.x-W.x,a.x+W.x,q.x)*smoothstep(a.y-W.y,a.y+W.y,q.y)*(1.-smoothstep(z.x-W.x,z.x+W.x,q.x))*(1.-smoothstep(z.y-W.y,z.y+W.y,q.y)))
      b=mix(b,st*.92,1.-smoothstep(.028,.032+W.y,q.y));b=mix(b,b*.62,(1.-smoothstep(.0,.02+W.y,abs(q.y-.965)))*.35);
      b=mix(b,b*.60,BX(vec2(.21,.075),vec2(.79,.125)));b=mix(b,st,BX(vec2(.215,.125),vec2(.785,.168)));b=mix(b,st*.94,BX(vec2(.225,.80),vec2(.775,.872)));b=mix(b,st*1.05,BX(vec2(.465,.795),vec2(.535,.895)));
      float fr=BX(vec2(.262,.168),vec2(.738,.80));in2=BX(vec2(.292,.200),vec2(.708,.772));
      b=mix(b,mix(vec3(.93,.91,.85),vec3(.20,.24,.26),step(.5,fract(sd*3.7))),fr);
      vec2 g=(q-vec2(.292,.2))/vec2(.416,.572);float sl=ns(vec2(g.x*1.6+g.y*1.1+hh*8.,g.y*.6+c.y));vec3 gc=mix(vec3(.23,.31,.39),vec3(.58,.70,.79),clamp(g.y*.65+sl*.55-.15,0.,1.));
      vec3 cl=h2<.3?vec3(.86,.82,.74):h2<.55?vec3(.72,.42,.38):h2<.8?vec3(.45,.58,.62):vec3(.90,.78,.50);float cu=hh>.5&&hh<.86?smoothstep(.27-.09*g.y*g.y,.31-.09*g.y*g.y,abs(g.x-.5)):0.;cl*=.80+.25*sin(g.x*44.)*nr;float bl=hh<.26?step(1.-.25-h2*.45,g.y):0.;
      vec3 inr=mix(gc,cl,max(cu*.72,0.));inr=mix(inr,vec3(.88,.86,.80)*(.86+.14*step(.35,fract(g.y*15.))*nr),bl*.8);inr=mix(inr,gc+.22,(1.-smoothstep(.03,.13,abs(fract((g.x*.8+g.y*.7)*.8+hh)-.5)))*.22);inr*=mix(1.,.62,smoothstep(.90,1.,g.y));
      bool on=h2>.40;if(on)inr=mix(inr,mix(vec3(1.,.80,.46),cl*vec3(1.05,.85,.6),max(cu,bl)*.55),uNight);else inr*=1.-uNight*.35;
      b=mix(b,inr,in2);float mu=max(1.-smoothstep(.010,.012+W.x,abs(q.x-.5)),1.-smoothstep(.012,.014+W.y,abs(q.y-.50)));b=mix(b,mix(vec3(.93,.91,.85),vec3(.20,.24,.26),step(.5,fract(sd*3.7))),mu*in2);in2*=1.-mu;gl=mix(gl,.55,in2);md=in2>.5&&on?8:0;}
    if(md==10)md=0;}
  else if(md==21||md==25){float q=floor(vA.x);b=mix(b,vec3(.30,.50,.20),step(.5,lf.b));b*=(.30+1.02*lf.r)*(.84+.09*q);b=mix(b,b*vec3(1.16,1.06,.72),step(1.5,q)*step(q,2.5)*.6);b=mix(b,vM.x>.001?vec3(1.,.82,.25):vec3(.95,.97,1.),lf.g);}
  else if(md==26){vec2 g=vW.xz;float fd=length(vW-uEye),nr=1.-smoothstep(5.,16.,fd),bg=ns(g*.5)*.6+ns(g*1.9)*.4;vec2 q=mat2(.8,.6,-.6,.8)*g;float bl=ns(vec2(g.x*75.,g.y*19.))*.5+ns(vec2(q.x*21.,q.y*80.))*.5;
    b*=.74+.30*bg+(bl-.5)*.62*nr;b*=1.+.055*(step(.5,fract(q.x/2.6))-.5);b=mix(b,b*vec3(1.22,1.07,.66),smoothstep(.5,.85,ns(g*.33+9.))*.6);b=mix(b,b*vec3(.72,.86,.62),smoothstep(.62,.8,ns(g*2.6+31.))*.5);
    float r=length(g-vec2(0.,32.));b=mix(b,vec3(.47,.38,.25)*(.8+.4*bl),(1.-smoothstep(5.45,6.0+ns(g*3.)*.5,r))*.65);}
  else if(md==27){vec2 q=vW.xz/.62,c=floor(q),f=fract(q);float a=9.,d2=9.;vec2 id=c;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o2=vec2(float(x),float(y)),k=c+o2,p=o2+.5+.36*(vec2(h(k+1.7),h(k+8.3))*2.-1.)-f;float d=dot(p,p);if(d<a){d2=a;a=d;id=k;}else if(d<d2)d2=d;}
    float gp=sqrt(d2)-sqrt(a),w=fwidth(gp);b*=.80+.26*h(id+3.)+.12*ns(vW.xz*24.)+.06*ns(vW.xz*3.);b=mix(b*vec3(.52,.56,.42),b,smoothstep(.05-w,.10+w,gp));b*=1.-.12*(1.-smoothstep(.10,.2,gp));}
  else if(md==28){vec2 g=vW.xz-vec2(0.,32.);float r=length(g)/.37,k=floor(r),n=floor(k*4.6)+5.,a=(atan(g.y,g.x)/6.28318+.5)*n+h(vec2(k,2.));vec2 id=vec2(k,mod(floor(a),n));float al=abs(fract(a)-.5)*6.28318*max(k+.5,.5)/n,gr=fract(r),e1=.5*6.28318*max(k+.5,.5)/n-al,e2=min(gr,1.-gr),m=min(e1,e2),w=fwidth(r);
    b*=.80+.24*h(id+5.)+.12*ns(vW.xz*26.);b*=mod(k,5.)==2.?vec3(.80,.62,.54):vec3(1.);b=mix(b*vec3(.56,.55,.46),b,smoothstep(.02-w,.06+w,m));}
  else if(md==29){vec2 g=vW.xz-vec2(0.,32.);float r=length(g),t=uW,a1=ns(g*5.+vec2(t*.5,-t*.35)),a2=ns(g*8.-vec2(t*.6,t*.4)),rp=sin(r*24.-t*6.)*exp(-abs(r-.95)*2.6);N=normalize(vec3((a1-.5)*.35+g.x/max(r,.1)*rp*.18,1.,(a2-.5)*.35+g.y/max(r,.1)*rp*.18));
    vec2 p=vW.xz/.16;float ti=max(line(p.x,.05),line(p.y,.05)),ca=pow(1.-abs(a1+a2-1.),7.);b*=.62+.12*h(floor(p));b=mix(b,b*1.5,ti*.35);b+=vec3(.22,.28,.26)*ca*.55*(1.-uNight*.8);float f=pow(1.-max(dot(N,V),0.),2.5);b=mix(b,pow(uSky,vec3(.45))*.95,.18+.62*f);b+=vec3(.5)*smoothstep(.72,.95,rp);}
  else if(md==24){b*=.55+.8*ns(wuv*19.);}
  else if(md==22){b*=.955+.06*ns(wuv*7.);b+=step(.988,h(floor(vW.xz*90.)+floor(vW.y*90.)))*.22;}
  else if(md==23){b*=.62+.5*ns(vec2(wuv.x*34.,wuv.y*6.))+.16*ns(wuv*11.);}
  if(md==20&&vT<.5) discard;
  if(vT>0.01){vec4 t=vU.x>1.5?texture(uTex2,vU-vec2(2.,0.)):texture(uTex,vU);if(md==20&&t.a<.5) discard;b=mix(b,b*(1.-t.a)+t.rgb,vT);}
  b=pow(b,vec3(2.2));
  float inx=smoothstep(uRoom.x-.02,uRoom.x+.02,vW.x)*(1.-smoothstep(uRoom.y-.02,uRoom.y+.02,vW.x)),
        inz=smoothstep(uRoom.z-.02,uRoom.z+.02,vW.z)*(1.-smoothstep(uRoom.w-.03,uRoom.w+.03,vW.z)),in_=inx*inz*(1.-step(3.35,vW.y));
  float ndl=max(dot(N,uL),0.),sh=1.;
  if(uShOn>.5&&ndl>0.){vec3 p=vS.xyz/vS.w*.5+.5;p.z-=.0014+.002*(1.-ndl);
    if(all(greaterThan(p,vec3(0.)))&&all(lessThan(p,vec3(1.)))){float s=0.;vec2 e=1.35/vec2(textureSize(uSh,0));
      if(md==21||md==25)s=texture(uSh,p)*10.;else{s+=texture(uSh,p)*2.;s+=texture(uSh,p+vec3(e.x,e.y,0));s+=texture(uSh,p+vec3(-e.x,e.y,0));s+=texture(uSh,p+vec3(e.x,-e.y,0));s+=texture(uSh,p+vec3(-e.x,-e.y,0));
      s+=texture(uSh,p+vec3(e.x*1.6,0,0));s+=texture(uSh,p+vec3(-e.x*1.6,0,0));s+=texture(uSh,p+vec3(0,e.y*1.6,0));s+=texture(uSh,p+vec3(0,-e.y*1.6,0));}sh=s*.1;}}
  float up=N.y*.5+.5;
  vec3 inA=mix(vec3(.30,.255,.215),vec3(.47,.465,.45),up)*uLit, inD=vec3(1.05,.98,.86)*.95*uLit;
  float wd=min(min(vW.x-uRoom.x,uRoom.y-vW.x),vW.z-uRoom.z);
  float ao=mix(.55,1.,smoothstep(0.,1.1,wd+.06))*mix(.78,1.,smoothstep(0.,.45,vW.y+step(.9,N.y)*.45));
  inA*=ao; inA+=uSky*.22*smoothstep(1.,5.,vW.z)*(N.z*.5+.6);
  vec3 ouA=mix(uSky*.45,uSky,up)*.75, ouD=uSun; ouA+=vec3(1.,.72,.40)*uNight*uLit*.55*exp(-max(vW.z-uRoom.w,0.)*.38)*smoothstep(uRoom.x-3.,uRoom.x+1.,vW.x)*(1.-smoothstep(uRoom.y-1.,uRoom.y+3.,vW.x));
  if(uNight>.03&&in_<.5){for(int i=0;i<5;i++){vec3 d=uLamp[i]-vW;float r=dot(d,d);ouA+=vec3(1.,.74,.42)*uNight*2.6*max(dot(N,d)/sqrt(r),.12)/(1.+r*.32)*smoothstep(90.,30.,r);}}
  vec3 A=mix(ouA,inA,in_),D=mix(ouD,inD,in_);
  // light falls in flat steps with a slightly rough edge, like ink on paper
  float li=ndl*sh+(ns(wuv*26.)-.5)*.05, bd=.37*smoothstep(.10,.17,li)+.63*smoothstep(.53,.62,li);
  if(md==21||md==25){bd=smoothstep(.02,.85,li);}if((md==21||md==25)&&in_<.5) A+=uSun*vec3(.42,.5,.16)*max(dot(-V,uL),0.)*.5*sh; // sun through the leaves
  vec3 H=normalize(uL+V); float sp=smoothstep(.45,.62,pow(max(dot(N,H),0.),mix(10.,90.,gl)))*step(.3,gl)*gl*.42;
  float fr=pow(1.-max(dot(N,V),0.),4.);
  A*=mix(vec3(.80,.77,.98),vec3(1.03,1.01,.95),min(1.,bd*1.6));
  vec3 c=b*(A+D*bd)+D*sp*sh+mix(uSky,vec3(.9,.87,.8)*uLit,in_)*fr*gl*.12;
  c+=b*(vM.x+(md==8?uNight*.85*h(floor(vW.xy*.31)+7.):md==11?uNight*.75:0.))*2.2;
  float fd=length(vW-uEye);c=mix(c,uSky*mix(.95,.75,uNight),(1.-exp(-pow(fd*.0105,2.)))*(1.-in_));
  {vec2 q=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/uDot;float d=length(fract(q)-.5),k=1.-smoothstep(0.,.75,bd);c*=1.-.15*k*(1.-smoothstep(.27,.36,d))*(1.-smoothstep(9.,20.,fd));}
  c*=1.10; c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.07); c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
  c=pow(max(c,0.),vec3(1./2.2)); c=c*vec3(1.,.985,.945)+vec3(.018,.012,.02); float a=uAlpha; if(uAlpha<.99) a=clamp(uAlpha+fr*.35+sp*.4,0.,1.);
  if(md==17) c+=vec3(.35,.55,.02)*step(.6,b.g)*.5;
  if(md==1||md>=12) a=1.; o=vec4(c,a);
}`;
const VSK=`#version 300 es
out vec2 v; void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);v=p;gl_Position=vec4(p,.9999,1.);}`;
const FSK=`#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform vec3 uSky,uF,uRt,uUp,uL,uSun; uniform float uNight,uT,uA,uTan,uO;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
const mat2 M=mat2(1.62,1.18,-1.18,1.62);
float fb(vec2 p,float n){float a=.5,s=0.,t=0.;for(float i=0.;i<n;i++){s+=a*ns(p);t+=a;p=M*p+3.7;a*=.5;}return s/t;}
void main(){vec3 d=normalize(uF+uRt*v.x*uTan*uA+uUp*v.y*uTan); float y=max(d.y,0.),g=dot(uSky,vec3(.33)),day=1.-uNight,du=clamp(uNight*day*4.,0.,1.),fair=smoothstep(.35,.75,max(uSun.r,uNight*.9));
  vec3 L=normalize(uL),hor=mix(uSky,vec3(1.,.95,.88),.30*day),zen=mix(uSky*vec3(.36,.58,1.),uSky*vec3(.34,.40,.95),uNight); float s=max(dot(d,L),0.),az=max(dot(normalize(d.xz+1e-4),normalize(L.xz)),0.);
  hor=mix(hor,mix(vec3(.98,.55,.52),vec3(1.12,.62,.28),az)*g*1.5,du*.85); zen=mix(zen,zen*vec3(1.05,.84,1.05),du*.6);
  vec3 c=mix(hor,zen,1.-exp(-y*2.5)); c=mix(c,hor*1.06,exp(-y*11.)*.55);
  vec3 sc=mix(vec3(1.,.95,.84),vec3(1.,.58,.30),du); c+=sc*(pow(s,5.)*.10+pow(s,42.)*.20+smoothstep(.9990,.9995,s)*1.4+pow(s,420.)*.5)*day*fair;
  // stars that twinkle, a pale band and a moon
  if(uNight>.05){vec2 q=vec2(atan(d.x,d.z)*34.,d.y*46.),i=floor(q);float r=h(i),w=length(fract(q)-.5-(vec2(h(i+3.),h(i+7.))-.5)*.7);float st=step(.80,r)*(1.-smoothstep(.0,.075+.09*step(.96,r),w))*(.55+.45*sin(uT*260.*(.5+r)+r*90.));
    float bd=exp(-pow((d.x*.55+d.y*.7-d.z*.15-.35)*3.6,2.));c+=(st*(.5+bd*.8)*mix(vec3(.8,.88,1.),vec3(1.,.9,.75),h(i+11.))+bd*.05*vec3(.6,.6,1.)*fb(q*.16,3.))*uNight*uNight*smoothstep(.03,.3,y);
    vec3 m=normalize(vec3(-.22,.60,.77));float a=dot(d,m),R=.052;vec3 p=d-m*a;vec2 e=vec2(dot(p,normalize(vec3(m.z,0,-m.x))),p.y/.9)/R;float rr=dot(e,e);if(a>0.&&rr<1.6){float al=1.-smoothstep(.92,1.02,rr),z=sqrt(max(0.,1.-rr)),lt=smoothstep(-.12,.35,dot(vec3(e,z),normalize(vec3(.62,.28,.74))));c=mix(c,vec3(.98,.95,.84)*(.72+.4*fb(e*2.6+4.,3.))*(.10+.95*lt),al*uNight);}c+=vec3(.55,.62,.85)*(pow(max(a,0.),240.)*.30+pow(max(a,0.),24.)*.06)*uNight; }
  // clouds: soft heaps lit from the sun's side, darker underneath, thin streaks far above
  if(d.y>.005){vec2 q=d.xz/(d.y+.16)*.92+vec2(uT*.55,uT*.18);vec2 w=vec2(ns(q*1.7+8.),ns(q*1.7-5.))*.42;float den=fb(q+w,uO),cov=mix(.40,.525,fair),k=smoothstep(cov,cov+.17,den);
    float lit=clamp((den-fb(q+w+normalize(L.xz)*.13,max(uO-2.,2.)))*3.4+.55,0.,1.),fd=smoothstep(.015,.17,d.y),ci=smoothstep(.52,.86,fb(vec2(q.x*.42+q.y*.2,q.y*1.9-q.x*.5)+20.,3.))*.30*fd;
    vec3 hi=mix(vec3(1.05,1.02,.97),mix(vec3(1.05,.72,.66),vec3(1.25,.80,.50),az),du)*mix(.80+.28*g,.96,fair),lo=mix(uSky*vec3(.74,.79,.90)+.05,vec3(.50,.36,.50)*g*1.5,du); hi=mix(hi,uSky*1.9+vec3(.03,.03,.05),uNight*(1.-du)); lo=mix(lo,uSky*.85,uNight*(1.-du));
    c=mix(c,hi,ci*(1.-k)); vec3 cc=mix(lo,hi,lit*lit*.55+lit*.45); cc=mix(cc,lo,smoothstep(cov+.13,cov+.36,den)*.38*(1.-lit*.6)); cc+=sc*pow(s,9.)*(1.-k*.75)*.55*day*fair; c=mix(c,mix(cc,hor,(1.-fd)*.5),k*fd*.96);}
  c+=(h(gl_FragCoord.xy)-.5)*.007; o=vec4(pow(clamp(c,0.,1.),vec3(1./1.55)),1.);}`;
const VSI=VS_COMMON+`uniform vec3 uEye; uniform float uPx,uCz; out vec3 vC; out float vF;
void main(){vec3 w,n;shape(w,n);vec3 s=vec3(length(i0.xyz),length(i1.xyz),length(i2.xyz));float m=min(s.x,min(s.y,s.z)),d=length(w-uEye);
  float t=min(clamp(d*uPx,.0009,.030),m*.16)*(1.-smoothstep(22.,34.,d)); vec3 cn=vec3(i0.w,i1.w,i2.w); if(uK==0)n=normalize(n+normalize(w-cn+1e-5)*.55);
  vC=iC.rgb; vF=d; if(iM.x>.4||t<.0004||m<.028||iM.z>19.5||w.z<uCz)t=-1.; // no line round lamps, cut-outs and tiny details
  gl_Position=t<0.?vec4(2.,2.,2.,1.):uVP*vec4(w+n*t,1.);}`;
const FSI=`#version 300 es
precision mediump float; in vec3 vC; in float vF; out vec4 o; uniform vec3 uSky; uniform float uNight;
void main(){vec3 c=mix(vec3(.17,.09,.13),vC*vC*.42,.45)*mix(1.,.6,uNight);c=mix(c,uSky*.9,(1.-exp(-pow(vF*.017,2.)))*.8);o=vec4(c,1.);}`;
const VSS=VS_COMMON+`out vec2 vA; flat out int vK; void main(){vec3 w,n;shape(w,n);vA=aU;vK=int(iM.z+.5);gl_Position=iM.z>19.5&&iM.z<20.5?vec4(2.,2.,2.,1.):uVP*vec4(w,1.);}`;
const FSS=`#version 300 es
precision highp float; in vec2 vA; flat in int vK; uniform sampler2D uLeaf; void main(){if(vK==21||vK==25){float t=floor(vA.y)+(vK==25?1.:0.);if(textureLod(uLeaf,(vec2(mod(t,4.),floor(t/4.))+fract(vA))*vec2(.25,.5),1.6).a<.4)discard;}}`;

function program(vs,fs){ const p=gl.createProgram(); [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]].forEach(([t,s])=>{const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);
    if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)) throw new Error('shader: '+gl.getShaderInfoLog(h)); gl.attachShader(p,h);});
  gl.linkProgram(p); if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS); for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name);} return {p,u}; }

/* ---------- matrices ---------- */
const M4={
  mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;},
  persp(f,a,n,z){const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0]);},
  ortho(l,r,b,t,n,f){return new Float32Array([2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,-(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1]);},
  view(e,f,up){const n=v=>{const l=Math.hypot(...v);return v.map(x=>x/l);},x=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    f=n(f);const r=n(x(f,up||[0,1,0])),u=x(r,f),d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
    return new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-d(r,e),-d(u,e),d(f,e),1]);}
};

/* ---------- picture atlas ---------- */
const Atlas={ r:{}, size:2048, tall:4096, x:4,y:4,h:0,
  init(){this.c=document.createElement('canvas');this.c.width=this.size;this.c.height=this.tall;this.g=this.c.getContext('2d');},
  sh:[],add(name,w,h,fn){ let q=null;for(const s of this.sh)if(s.h>=h&&s.x+w+8<=this.size&&(!q||s.h<q.h))q=s; if(q&&q.h>h*2.3&&this.y+h+8<this.size*.6)q=null; if(!q){q={x:4,y:this.y,h};this.y+=h+8;this.sh.push(q);} this.x=q.x; const Y=q.y; const g=this.g; g.save();g.translate(this.x,Y);g.beginPath();g.rect(0,0,w,h);g.clip();fn(g,w,h);g.restore();
    const s=this.size;(this.px=this.px||{})[name]=[this.x,Y,w,h];this.r[name]=[(this.x+1)/s,(Y+1)/this.tall,(w-2)/s,(h-2)/this.tall];q.x+=w+8;return this.r[name];},
  /* paint over a picture that is already on the sheet */
  redraw(name,fn){const q=this.px[name],g=this.g;if(!q)return;g.save();g.translate(q[0],q[1]);g.beginPath();g.rect(0,0,q[2],q[3]);g.clip();g.clearRect(0,0,q[2],q[3]);fn(g,q[2],q[3]);g.restore();},
  upload(){this.tex=this.tex||gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.tex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,this.c);gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LOD,3);
    const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,8);}
};

/* ---------- renderer ---------- */
const R={ q:2, scale:1, cam:{x:0,y:1.6,z:0,yaw:0,pitch:0,fov:1.2}, env:{sky:[.6,.75,.9],sun:[.9,.85,.7],night:0,lit:1,room:[-5,5,-5,5]},
  init(cv){ canvas=cv; gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'}); if(!gl) return false;
    this.main=program(VS,FS); this.shad=program(VSS,FSS); this.ink=program(VSI,FSI); this.skyP=program(VSK,FSK); this.skyV=gl.createVertexArray(); makePrims();makePeople(); this.leafT=leafSheet(); Atlas.init(); this.mkShadow(2048);
    this.b={room:new Batch,stat:new Batch,dyn:new Batch,floor:new Batch,glass:new Batch,town:new Batch,tglass:new Batch,vglass:new Batch,out:new Batch,held:new Batch}; return true; },
  mkShadow(n){ if(this.st)gl.deleteTexture(this.st); this.sn=n;this.st=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.st);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,n,n);
    [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]].forEach(([k,v])=>gl.texParameteri(gl.TEXTURE_2D,k,v));
    this.fb=this.fb||gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.st,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null); },
  setQ(q){ this.q=q; const n=[1024,1536,2048][q]||2048; if(n!==this.sn) this.mkShadow(n); this.resize(); },
  resize(){ const d=Math.min(window.devicePixelRatio||1,[.85,1.4,2][this.q]),w=Math.max(1,Math.round(VW*d)),h=Math.max(1,Math.round(VH*d)); if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;} },
  fwd(yaw,p){return [Math.sin(yaw)*Math.cos(p),Math.sin(p),Math.cos(yaw)*Math.cos(p)];},
  bindMain(vp,flip,alpha){ const p=this.main,u=p.u,e=this.env,c=this.cam; gl.useProgram(p.p); gl.uniformMatrix4fv(u.uVP,false,vp);gl.uniformMatrix4fv(u.uLVP,false,this.lvp);
    gl.uniform1f(u.uFlip,flip);gl.uniform1f(u.uAlpha,alpha);gl.uniform3f(u.uEye,c.x,c.y,c.z);gl.uniform3fv(u.uL,this.L);gl.uniform3fv(u.uSky,e.sky);gl.uniform3fv(u.uSun,e.sun);gl.uniform4fv(u.uRoom,e.room);
    gl.uniform1f(u.uNight,e.night);gl.uniform1f(u.uLit,e.lit);gl.uniform1f(u.uDot,Math.max(3,canvas.height/170));gl.uniform1f(u.uShOn,1);gl.uniform1f(u.uCz,this.cz===undefined?-1e9:this.cz);if(this.lamps)gl.uniform3fv(u['uLamp[0]'],this.lamps);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,Atlas.tex);gl.uniform1i(u.uTex,0);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,Street.tex||this.leafT);gl.uniform1i(u.uTex2,3);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.st);gl.uniform1i(u.uSh,1);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,this.leafT);gl.uniform1i(u.uLeaf,2);gl.uniform1f(u.uW,performance.now()/1000%600);gl.activeTexture(gl.TEXTURE0); },
  L:(()=>{const v=[.26,1,.42],l=Math.hypot(...v);return v.map(x=>x/l);})(),
  render(statDirty){ const b=this.b,c=this.cam,e=this.env;
    if(statDirty){b.room.upload();b.stat.upload();b.floor.upload();b.glass.upload();} b.dyn.upload();b.vglass.upload();b.held.upload();b.out.upload();
    const L=this.L,out=this.outside; let cx=(e.room[0]+e.room[1])/2,cz=1; const hw=out?17:e.room[1]>6?10.5:8,hh=out?17:e.room[2]<-6?10.6:8.5;
    if(!out&&e.room[2]<-6)cz=-1.2;
    if(out){const f=this.fwd(c.yaw,0);cx=c.x+f[0]*9;cz=c.z+f[2]*9;}
    const lv=M4.view([L[0]*30,L[1]*30,L[2]*30],[-L[0],-L[1],-L[2]],[0,0,-1]),q=(i)=>lv[i]*cx+lv[8+i]*cz+lv[12+i],sx=2*hw/this.sn,sy=2*hh/this.sn,lx=Math.round(q(0)/sx)*sx,ly=Math.round(q(1)/sy)*sy;
    this.lvp=M4.mul(M4.ortho(lx-hw,lx+hw,ly-hh,ly+hh,1,75),lv);
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.viewport(0,0,this.sn,this.sn);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(this.shad.p);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,this.leafT);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(this.shad.u.uLeaf,2);gl.uniformMatrix4fv(this.shad.u.uVP,false,this.lvp);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);
    b.stat.draw(this.shad);b.dyn.draw(this.shad);if(out&&this.q>0){b.town.drawNear(this.shad,cx,cz,hw);b.out.draw(this.shad);}gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    const W=canvas.width,H=canvas.height;gl.viewport(0,0,W,H);const wn=this.win,es=wn?wn.env:e;const s=es.sky.map(v=>Math.pow(Math.min(1,v*.95),1/1.9));gl.clearColor(s[0],s[1],s[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const pj=M4.persp(c.fov,W/H,.06,150),vw=M4.view([c.x,c.y,c.z],this.fwd(c.yaw,c.pitch)),vp=this.vp=M4.mul(pj,vw);
    if(wn)this.street(W,H,pj); const seen=wn?[b.room,b.stat,b.dyn]:[b.room,b.stat,b.dyn,b.out,b.town]; { const f=this.fwd(c.yaw,c.pitch),rt=[-Math.cos(c.yaw),0,Math.sin(c.yaw)],u=[rt[1]*f[2]-rt[2]*f[1],rt[2]*f[0]-rt[0]*f[2],rt[0]*f[1]-rt[1]*f[0]],t=Math.tan(c.fov/2),v=[c.x,c.y,c.z,...f,...rt,...u,t*W/H,t],far=this.q>1?34:this.q>0?24:15; for(const q of seen)q.cull(v,far); }
    this.bindMain(vp,1,1);for(const q of seen)q.drawSeen(this.main);
    b.floor.draw(this.main); this.lines(vp,seen,0,1);
    { const k=this.skyP,f=this.fwd(c.yaw,c.pitch),rt=[-Math.cos(c.yaw),0,Math.sin(c.yaw)],u=[rt[1]*f[2]-rt[2]*f[1],rt[2]*f[0]-rt[0]*f[2],rt[0]*f[1]-rt[1]*f[0]]; gl.useProgram(k.p);gl.bindVertexArray(this.skyV);gl.depthMask(false);gl.disable(gl.CULL_FACE);
      gl.uniform3fv(k.u.uSky,es.sky);gl.uniform3fv(k.u.uSun,es.sun);gl.uniform3fv(k.u.uL,this.L);gl.uniform1f(k.u.uO,this.q>1?6:this.q>0?5:3);gl.uniform3fv(k.u.uF,f);gl.uniform3fv(k.u.uRt,rt);gl.uniform3fv(k.u.uUp,u);gl.uniform1f(k.u.uNight,es.night);gl.uniform1f(k.u.uT,performance.now()/60000);gl.uniform1f(k.u.uA,W/H);gl.uniform1f(k.u.uTan,Math.tan(c.fov/2));gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);gl.enable(gl.CULL_FACE);gl.useProgram(this.main.p); }
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniform1f(this.main.u.uAlpha,.10);b.glass.draw(this.main);if(!wn)b.tglass.draw(this.main);b.vglass.draw(this.main);gl.depthMask(true);gl.disable(gl.BLEND);
    gl.uniform1f(this.main.u.uAlpha,1);gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform1f(this.main.u.uShOn,0);b.held.draw(this.main);this.lines(vp,[b.held]); },
  /* the real street, seen through the windows of a shop that stands elsewhere: the same town, from where that shop would be. win: {dx,dz,env} */
  street(W,H,pj){ const c0=this.cam,e0=this.env,l0=this.lamps,b=this.b,c={...c0,x:c0.x+this.win.dx,z:c0.z+this.win.dz};this.cam=c;this.env=this.win.env;this.cz=5.27; const f=this.fwd(c.yaw,c.pitch),vp=M4.mul(pj,M4.view([c.x,c.y,c.z],f)),rt=[-Math.cos(c.yaw),0,Math.sin(c.yaw)],u=[rt[1]*f[2]-rt[2]*f[1],rt[2]*f[0]-rt[0]*f[2],rt[0]*f[1]-rt[1]*f[0]],t=Math.tan(c.fov/2),v=[c.x,c.y,c.z,...f,...rt,...u,t*W/H,t],far=this.q>1?34:this.q>0?24:15;
    if(f[2]>-.75){for(const q of[b.town,b.out])q.cull(v,far);this.bindMain(vp,1,1);gl.uniform1f(this.main.u.uShOn,0);for(const q of[b.town,b.out])q.drawSeen(this.main);this.lines(vp,[b.town,b.out],0,1);} this.cam=c0;this.env=e0;this.lamps=l0;this.cz=undefined; },
  lines(vp,list,px,seen){ const p=this.ink,u=p.u,e=this.env,c=this.cam;gl.useProgram(p.p);gl.uniformMatrix4fv(u.uVP,false,vp);gl.uniform3f(u.uEye,c.x,c.y,c.z);gl.uniform3fv(u.uSky,e.sky);gl.uniform1f(u.uNight,e.night);gl.uniform1f(u.uCz,this.cz===undefined?-1e9:this.cz);
    gl.uniform1f(u.uPx,px||2*Math.tan(c.fov/2)/canvas.height*Math.max(1.15,canvas.height/430));gl.cullFace(gl.FRONT);for(const b of list)seen?b.drawSeen(p,1):b.draw(p);gl.cullFace(gl.BACK);gl.useProgram(this.main.p); },
  /* small picture of something, for the menus */
  thumb(fn,size,bg,dist,h){ const b=new Batch; T.at(0,0,0,-.5); fn(b); b.upload(); const o={...this.cam},ev=this.env; this.env={sky:[.8,.8,.8],sun:[1,1,1],night:0,lit:1.05,room:[-9,9,-9,9]};
    const cw=canvas.width,ch=canvas.height,big=cw>=size&&ch>=size;if(!big){canvas.width=size;canvas.height=size;}gl.viewport(0,0,size,size); // drawn in a corner of the screen, which is painted over before anyone sees it
    const n=parseInt(bg.slice(1),16);gl.clearColor((n>>16&255)/255,(n>>8&255)/255,(n&255)/255,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.disable(gl.BLEND);
    const y=h/2+dist*.36,z=dist*.93;Object.assign(this.cam,{x:0,y,z});this.lvp=M4.ortho(-1,1,-1,1,-1,1);const vp=M4.mul(M4.persp(.5,1,.05,20),M4.view([0,y,z],[0,h/2-y,-z]));
    this.bindMain(vp,1,1);gl.uniform1f(this.main.u.uShOn,0);b.draw(this.main);this.lines(vp,[b],.5/size*1.5);
    const c=document.createElement('canvas');c.width=c.height=size;c.getContext('2d').drawImage(canvas,0,canvas.height-size,size,size,0,0,size,size);Object.assign(this.cam,o);this.env=ev;if(!big){canvas.width=cw;canvas.height=ch;}gl.viewport(0,0,canvas.width,canvas.height);return c.toDataURL('image/png'); },
  project(x,y,z){const m=this.vp;if(!m)return null;const w=m[3]*x+m[7]*y+m[11]*z+m[15];if(w<.1)return null;return [(m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5+.5,.5-(m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5,w];},
  /* direction through a screen point (0..1) */
  ray(sx,sy){const c=this.cam,f=this.fwd(c.yaw,c.pitch),r=[-Math.cos(c.yaw),0,Math.sin(c.yaw)],u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]],t=Math.tan(c.fov/2),a=canvas.width/canvas.height,x=(sx*2-1)*t*a,y=(1-sy*2)*t,d=[0,1,2].map(i=>f[i]+r[i]*x+u[i]*y),l=Math.hypot(...d);return d.map(v=>v/l);}
};
function rayBox(o,d,b){let t0=0,t1=1e9;for(let i=0;i<3;i++){const v=Math.abs(d[i])<1e-7?1e-7:d[i];let a=(b[i]-o[i])/v,c=(b[i+3]-o[i])/v;if(a>c){const t=a;a=c;c=t;}t0=Math.max(t0,a);t1=Math.min(t1,c);}return t1>=t0?t0:-1;}
