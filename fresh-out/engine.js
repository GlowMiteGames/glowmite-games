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
  upload() {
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
  drawSeen(pr,ink) { for (const k in this.p) { const q=this.p[k], n=ink?q.vi:q.vn; if(!n) continue; gl.uniform1i(pr.u.uK,PRIMS[k].kind); gl.bindVertexArray(q.cv); gl.drawElementsInstanced(gl.TRIANGLES,PRIMS[k].count,gl.UNSIGNED_SHORT,0,n); } gl.bindVertexArray(null); }
  draw(pr) {
    for (const k in this.p) { const q=this.p[k]; if(!q.n) continue;
      gl.uniform1i(pr.u.uK,PRIMS[k].kind); gl.bindVertexArray(q.vao);
      gl.drawElementsInstanced(gl.TRIANGLES,PRIMS[k].count,gl.UNSIGNED_SHORT,0,q.n); }
    gl.bindVertexArray(null);
  }
}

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
  const lathe=(name,prof,seg)=>{ // prof: [radius,y,nr,ny]
    const v=[],idx=[]; prof.forEach(([r,y,nr,ny])=>{for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,s=Math.sin(a),c=Math.cos(a);v.push(s*r,y,c*r,s*nr,ny,c*nr,(i/seg+.5)%1.0001,.5-y);}});
    for(let j=0;j<prof.length-1;j++)for(let i=0;i<seg;i++){const a=j*(seg+1)+i,b=a+seg+1;idx.push(a,b,a+1,a+1,b,b+1);}
    orient(v,idx,P3); prim(name,0,v,idx); };
  lathe('cyl',[[.0001,-.5,0,-1],[.48,-.5,0,-1],[.5,-.48,1,0],[.5,.48,1,0],[.48,.5,0,1],[.0001,.5,0,1]],20);
  lathe('tub',[[.0001,-.5,0,-1],[.4,-.5,0,-1],[.4,-.5,1,-.1],[.5,.5,1,-.1],[.5,.5,0,1],[.0001,.5,0,1]],20);
  lathe('neck',[[.5,-.5,.8,.4],[.46,-.25,.8,.5],[.3,.1,.8,.5],[.2,.3,1,.2],[.2,.5,1,0]],16);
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
uniform mat4 uLVP; uniform float uFlip;
out vec3 vW,vN; out vec2 vU,vA; out vec4 vC,vM; out vec4 vS; out float vT;
void main(){ vec3 w,n; shape(w,n); vW=w; vN=n; vC=iC; vM=iM; vA=aU;
  vU=iT.xy+clamp(aU,0.,1.)*iT.zw; float f=iM.w; vT=iT.z<=0.?0.:f<.5?(abs(aN.y)<.6||uK!=1?1.:0.):f<1.5?1.:f<2.5?step(.5,aN.z):step(.5,aN.y);
  vS=uLVP*vec4(w,1.); gl_Position=uVP*vec4(w.x,w.y*uFlip,w.z,1.); }`;
const FS=`#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vW,vN; in vec2 vU,vA; in vec4 vC,vM; in vec4 vS; in float vT; out vec4 o;
uniform sampler2D uTex; uniform sampler2DShadow uSh; uniform vec3 uEye,uL,uSky,uSun; uniform vec4 uRoom; uniform float uNight,uAlpha,uShOn,uFlip,uLit,uDot; uniform vec3 uLamp[5]; uniform float uCz;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float line(float x,float w){float d=fwidth(x);x=abs(fract(x-.5)-.5);return 1.-smoothstep(w-d,w+d,x);}
void main(){
  if(uFlip<0.&&vW.y<0.003||vW.z<uCz) discard;
  vec3 N=normalize(vN),V=normalize(uEye-vW); if(uFlip<0.) V=normalize(vec3(uEye.x,-uEye.y,uEye.z)-vW);
  vec3 b=vC.rgb; float gl=vC.a; int md=int(vM.z+.5);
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
  else if(md==10&&abs(N.y)<.5){vec2 p=(wuv+vec2(.3,.35))/vec2(2.15,2.5),c=floor(p),q=fract(p);b*=.90+.10*ns(wuv*9.);vec2 fw=fwidth(p)*.7;vec2 w=smoothstep(vec2(.24,.26)-fw,vec2(.24,.26)+fw,q)*(1.-smoothstep(vec2(.76,.82)-fw,vec2(.76,.82)+fw,q));float in2=w.x*w.y;float hh=h(c+floor(vW.z*.05)+3.);
    b=mix(b,b*.72,line(p.y,.02));vec3 gl2=mix(vec3(.42,.52,.60),vec3(.62,.70,.76),q.y)*(.8+.35*hh);b=mix(b,mix(gl2,vec3(1.,.80,.46),uNight*step(.42,hh)),in2);gl=mix(gl,.8,in2);md=in2>.5&&hh>.42?8:0;}
  if(md==20&&vT<.5) discard;
  if(vT>0.01){vec4 t=texture(uTex,vU);if(md==20&&t.a<.5) discard;b=mix(b,b*(1.-t.a)+t.rgb,vT);}
  b=pow(b,vec3(2.2));
  float inx=smoothstep(uRoom.x-.02,uRoom.x+.02,vW.x)*(1.-smoothstep(uRoom.y-.02,uRoom.y+.02,vW.x)),
        inz=smoothstep(uRoom.z-.02,uRoom.z+.02,vW.z)*(1.-smoothstep(uRoom.w-.03,uRoom.w+.03,vW.z)),in_=inx*inz*(1.-step(3.35,vW.y));
  float ndl=max(dot(N,uL),0.),sh=1.;
  if(uShOn>.5&&ndl>0.){vec3 p=vS.xyz/vS.w*.5+.5;p.z-=.0014+.002*(1.-ndl);
    if(all(greaterThan(p,vec3(0.)))&&all(lessThan(p,vec3(1.)))){float s=0.;vec2 e=1.35/vec2(textureSize(uSh,0));
      s+=texture(uSh,p)*2.;s+=texture(uSh,p+vec3(e.x,e.y,0));s+=texture(uSh,p+vec3(-e.x,e.y,0));s+=texture(uSh,p+vec3(e.x,-e.y,0));s+=texture(uSh,p+vec3(-e.x,-e.y,0));
      s+=texture(uSh,p+vec3(e.x*1.6,0,0));s+=texture(uSh,p+vec3(-e.x*1.6,0,0));s+=texture(uSh,p+vec3(0,e.y*1.6,0));s+=texture(uSh,p+vec3(0,-e.y*1.6,0));sh=s*.1;}}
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
precision highp float; in vec2 v; out vec4 o; uniform vec3 uSky,uF,uRt,uUp; uniform float uNight,uT,uA,uTan;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 d=normalize(uF+uRt*v.x*uTan*uA+uUp*v.y*uTan); float y=max(d.y,0.); float g=dot(uSky,vec3(.33));
  vec3 hor=mix(uSky,vec3(1.,.93,.84),.35*(1.-uNight)), dusk=vec3(1.,.58,.34)*g*1.5; float du=clamp(uNight*(1.-uNight)*4.,0.,1.); hor=mix(hor,dusk,du*.8); vec3 zen=mix(uSky*vec3(.42,.62,1.),uSky*vec3(.45,.5,1.1),uNight);
  vec3 c=mix(hor,zen,pow(clamp(y*1.35,0.,1.),.62)); vec2 q=d.xz/(d.y+.18)*1.4; float cl=ns(q+uT)*.55+ns(q*2.3+uT)*.3+ns(q*5.)*.15; float hy=smoothstep(.02,.16,d.y);vec3 cw=mix(vec3(1.,.97,.90),vec3(1.,.74,.60),du)*mix(1.,.17,uNight);
  c=mix(c,mix(c,cw,.55),smoothstep(.555,.565,cl)*hy); c=mix(c,cw,smoothstep(.605,.615,cl)*hy);
  float st=step(.9975,h(floor(d.xy*260.+d.z*90.)))*uNight*smoothstep(.1,.4,y); c+=st*.6; o=vec4(pow(clamp(c,0.,1.),vec3(1./1.55)),1.);}`;
const VSI=VS_COMMON+`uniform vec3 uEye; uniform float uPx,uCz; out vec3 vC; out float vF;
void main(){vec3 w,n;shape(w,n);vec3 s=vec3(length(i0.xyz),length(i1.xyz),length(i2.xyz));float m=min(s.x,min(s.y,s.z)),d=length(w-uEye);
  float t=min(clamp(d*uPx,.0009,.030),m*.16)*(1.-smoothstep(22.,34.,d)); vec3 cn=vec3(i0.w,i1.w,i2.w); if(uK==0)n=normalize(n+normalize(w-cn+1e-5)*.55);
  vC=iC.rgb; vF=d; if(iM.x>.4||t<.0004||m<.028||iM.z>19.5||w.z<uCz)t=-1.; // no line round lamps, cut-outs and tiny details
  gl_Position=t<0.?vec4(2.,2.,2.,1.):uVP*vec4(w+n*t,1.);}`;
const FSI=`#version 300 es
precision mediump float; in vec3 vC; in float vF; out vec4 o; uniform vec3 uSky; uniform float uNight;
void main(){vec3 c=mix(vec3(.17,.09,.13),vC*vC*.42,.45)*mix(1.,.6,uNight);c=mix(c,uSky*.9,(1.-exp(-pow(vF*.017,2.)))*.8);o=vec4(c,1.);}`;
const VSS=VS_COMMON+`void main(){vec3 w,n;shape(w,n);gl_Position=iM.z>19.5?vec4(2.,2.,2.,1.):uVP*vec4(w,1.);}`;
const FSS=`#version 300 es
precision mediump float; void main(){}`;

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
    this.main=program(VS,FS); this.shad=program(VSS,FSS); this.ink=program(VSI,FSI); this.skyP=program(VSK,FSK); this.skyV=gl.createVertexArray(); makePrims();makePeople(); Atlas.init(); this.mkShadow(2048);
    this.b={room:new Batch,stat:new Batch,dyn:new Batch,floor:new Batch,glass:new Batch,town:new Batch,tglass:new Batch,out:new Batch,held:new Batch}; return true; },
  mkShadow(n){ if(this.st)gl.deleteTexture(this.st); this.sn=n;this.st=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.st);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,n,n);
    [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]].forEach(([k,v])=>gl.texParameteri(gl.TEXTURE_2D,k,v));
    this.fb=this.fb||gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.st,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null); },
  setQ(q){ this.q=q; const n=q===0?1024:2048; if(n!==this.sn) this.mkShadow(n); this.resize(); },
  resize(){ const d=Math.min(window.devicePixelRatio||1,[.85,1.4,2][this.q]),w=Math.max(1,Math.round(VW*d)),h=Math.max(1,Math.round(VH*d)); if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;} },
  fwd(yaw,p){return [Math.sin(yaw)*Math.cos(p),Math.sin(p),Math.cos(yaw)*Math.cos(p)];},
  bindMain(vp,flip,alpha){ const p=this.main,u=p.u,e=this.env,c=this.cam; gl.useProgram(p.p); gl.uniformMatrix4fv(u.uVP,false,vp);gl.uniformMatrix4fv(u.uLVP,false,this.lvp);
    gl.uniform1f(u.uFlip,flip);gl.uniform1f(u.uAlpha,alpha);gl.uniform3f(u.uEye,c.x,c.y,c.z);gl.uniform3fv(u.uL,this.L);gl.uniform3fv(u.uSky,e.sky);gl.uniform3fv(u.uSun,e.sun);gl.uniform4fv(u.uRoom,e.room);
    gl.uniform1f(u.uNight,e.night);gl.uniform1f(u.uLit,e.lit);gl.uniform1f(u.uDot,Math.max(3,canvas.height/170));gl.uniform1f(u.uShOn,1);gl.uniform1f(u.uCz,this.cz===undefined?-1e9:this.cz);if(this.lamps)gl.uniform3fv(u['uLamp[0]'],this.lamps);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,Atlas.tex);gl.uniform1i(u.uTex,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.st);gl.uniform1i(u.uSh,1);gl.activeTexture(gl.TEXTURE0); },
  L:(()=>{const v=[.26,1,.42],l=Math.hypot(...v);return v.map(x=>x/l);})(),
  render(statDirty){ const b=this.b,c=this.cam,e=this.env;
    if(statDirty){b.room.upload();b.stat.upload();b.floor.upload();b.glass.upload();} b.dyn.upload();b.held.upload();b.out.upload();
    const L=this.L,out=this.outside; let cx=(e.room[0]+e.room[1])/2,cz=1; const hw=out?17:e.room[1]>6?10.5:8,hh=out?17:e.room[2]<-6?10.6:8.5;
    if(!out&&e.room[2]<-6)cz=-1.2;
    if(out){const f=this.fwd(c.yaw,0);cx=c.x+f[0]*9;cz=c.z+f[2]*9;}
    const lv=M4.view([L[0]*30,L[1]*30,L[2]*30],[-L[0],-L[1],-L[2]],[0,0,-1]),q=(i)=>lv[i]*cx+lv[8+i]*cz+lv[12+i],sx=2*hw/this.sn,sy=2*hh/this.sn,lx=Math.round(q(0)/sx)*sx,ly=Math.round(q(1)/sy)*sy;
    this.lvp=M4.mul(M4.ortho(lx-hw,lx+hw,ly-hh,ly+hh,1,75),lv);
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.viewport(0,0,this.sn,this.sn);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(this.shad.p);gl.uniformMatrix4fv(this.shad.u.uVP,false,this.lvp);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);
    b.stat.draw(this.shad);b.dyn.draw(this.shad);if(out&&this.q>0){b.town.draw(this.shad);b.out.draw(this.shad);}gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    const W=canvas.width,H=canvas.height;gl.viewport(0,0,W,H);const wn=this.win,es=wn?wn.env:e;const s=es.sky.map(v=>Math.pow(Math.min(1,v*.95),1/1.9));gl.clearColor(s[0],s[1],s[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const pj=M4.persp(c.fov,W/H,.06,150),vw=M4.view([c.x,c.y,c.z],this.fwd(c.yaw,c.pitch)),vp=this.vp=M4.mul(pj,vw);
    { const k=this.skyP,f=this.fwd(c.yaw,c.pitch),rt=[-Math.cos(c.yaw),0,Math.sin(c.yaw)],u=[rt[1]*f[2]-rt[2]*f[1],rt[2]*f[0]-rt[0]*f[2],rt[0]*f[1]-rt[1]*f[0]]; gl.useProgram(k.p);gl.bindVertexArray(this.skyV);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
      gl.uniform3fv(k.u.uSky,es.sky);gl.uniform3fv(k.u.uF,f);gl.uniform3fv(k.u.uRt,rt);gl.uniform3fv(k.u.uUp,u);gl.uniform1f(k.u.uNight,es.night);gl.uniform1f(k.u.uT,performance.now()/60000);gl.uniform1f(k.u.uA,W/H);gl.uniform1f(k.u.uTan,Math.tan(c.fov/2));gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE); }
    if(wn)this.street(W,H,pj); const seen=wn?[b.room,b.stat,b.dyn]:[b.room,b.stat,b.dyn,b.out,b.town]; { const f=this.fwd(c.yaw,c.pitch),rt=[-Math.cos(c.yaw),0,Math.sin(c.yaw)],u=[rt[1]*f[2]-rt[2]*f[1],rt[2]*f[0]-rt[0]*f[2],rt[0]*f[1]-rt[1]*f[0]],t=Math.tan(c.fov/2),v=[c.x,c.y,c.z,...f,...rt,...u,t*W/H,t],far=this.q>1?34:this.q>0?24:15; for(const q of seen)q.cull(v,far); }
    this.bindMain(vp,1,1);for(const q of seen)q.drawSeen(this.main);
    b.floor.draw(this.main); this.lines(vp,seen,0,1);
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniform1f(this.main.u.uAlpha,.10);b.glass.draw(this.main);if(!wn)b.tglass.draw(this.main);gl.depthMask(true);gl.disable(gl.BLEND);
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
