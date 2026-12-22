// Cappadocia at sunrise and at dusk, with helicopters. Shared by the live page and the README renders.
import * as THREE from 'three';
export const THEMES={
 day:{sky:['#3f8fc9','#8cc6e0','#fbdcb0','#ffcf9c'],fog:'#efd3b4',sun:'#ffdcae',sunI:3.6,hs:'#cfe6ff',hg:'#b98d6a',hi:1.25,water:'#3f7f8c',far:'#a9a3b4',snow:'#fff6ec',exp:.95,glow:'#ffe2a8',lamp:0},
 night:{sky:['#0a1233','#2b2f6b','#a04f6d','#f08a55'],fog:'#5d4468',sun:'#ffc09a',sunI:2,hs:'#9aa6ff',hg:'#6a4a72',hi:1.9,water:'#2b3560',far:'#3b2f5c',snow:'#c79bb0',exp:1.08,glow:'#ff9a5c',lamp:1}};
export const W=200,LOOPS={fly:12,debug:8,ulgen:12};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>ease(clamp((x-a)/(b-a)));
function rnd(i){const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)}
const h2=(i,j)=>{const x=Math.sin(i*127.1+j*311.7)*43758.5453;return x-Math.floor(x)};
// value noise, periodic in x over W with p cells
function vn(x,z,p,o){const s=p/W,u=x*s,v=z*s+o*17.3,i=Math.floor(u),j=Math.floor(v),a=ease(u-i),b=ease(v-j),m=k=>((k%p)+p)%p+o*57;return mix(mix(h2(m(i),j),h2(m(i+1),j),a),mix(h2(m(i),j+1),h2(m(i+1),j+1),a),b)}
const fbm=(x,z,p,o)=>vn(x,z,p,o)*.53+vn(x,z,p*2,o+1)*.27+vn(x,z,p*4,o+2)*.13+vn(x,z,p*8,o+3)*.07;
const riverZ=x=>-15+7*Math.sin(x/W*Math.PI*4)+3*Math.sin(x/W*Math.PI*6+1);
export function height(x,z){
  const n=fbm(x,z,8,1),r=1-Math.abs(2*fbm(x,z,6,9)-1);let h=2.6*(n-.35);
  const b=sst(-42,-135,z),f=sst(52,112,z);let m=b*(4+21*r*r)+f*(4+22*r*r);
  const st=4.2,q=m/st,k=Math.floor(q);m=mix(m,(k+sst(.55,.95,q-k))*st,.72); // terraced tuff
  h+=m;const d=(z-riverZ(x))/6;return h-4.6*Math.exp(-d*d)}
const C=c=>new THREE.Color(c),cc=new THREE.Color();
const BAND=['#e8bd93','#d08e6c','#f2dcc0','#c67b5f','#e6ae86','#f0cda6'].map(C),GR=[C('#7f9148'),C('#b3a55c'),C('#5f7a3c')];
function band(y,n){const q=y*.62+n*3.2,i=Math.floor(q),f=sst(.3,.7,q-i),m=k=>((k%6)+6)%6;return cc.copy(BAND[m(i)]).lerp(BAND[m(i+1)],f)}
function noiseTex(rep,s,seed){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),d=g.createImageData(256,256);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){let v=0,a=.5;for(let o=0;o<4;o++){const p=s<<o,u=x/256*p,w=y/256*p,i=Math.floor(u),j=Math.floor(w),A=ease(u-i),B=ease(w-j),h=(I,J)=>h2(I%p+seed+o*31,J%p);v+=a*mix(mix(h(i,j),h(i+1,j),A),mix(h(i,j+1),h(i+1,j+1),A),B);a*=.55}d.data.set([v*255,v*255,v*255,255],(y*256+x)*4)}
  g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep);t.anisotropy=8;return t}
function soft(inner,outer){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,inner);r.addColorStop(.35,inner.replace(/[\d.]+\)$/,'.45)'));r.addColorStop(1,outer);g.fillStyle=r;g.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
class Geo{constructor(){this.P=[];this.C=[];this.I=[]}
  lathe(x,y,z,prof,seg,col,wob,seed){const b=this.P.length/3,n=prof.length;prof.forEach(([r,h],i)=>{for(let k=0;k<seg;k++){const a=k/seg*Math.PI*2,q=1+wob*(h2(k+seed*7,Math.floor(i/2)+seed)-.5)+wob*.7*Math.sin(a*3+seed+h*.3);this.P.push(x+Math.cos(a)*r*q,y+h,z+Math.sin(a)*r*q);const c=col(h,i,k);this.C.push(c.r,c.g,c.b)}});
    for(let i=0;i<n-1;i++)for(let k=0;k<seg;k++){const a=b+i*seg+k,c=b+i*seg+(k+1)%seg;this.I.push(a,a+seg,c,c,a+seg,c+seg)}}
  build(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.C,3));g.setIndex(this.I);g.computeVertexNormals();return g}}
function chimney(G,L,x,z,H,s,cap=true){const y=height(x,z)-1,R=H*(.24+.1*rnd(s)),n=rnd(s+3),pr=[];for(let i=0;i<=16;i++){const t=i/16;pr.push([R*(1.25*(1-t)**1.7+.36+.09*Math.sin(t*9+s)),t*H])}pr.push([.01,H*1.005]);
  G.lathe(x,y,z,pr,16,h=>band(y+h,n).multiplyScalar(.62+.42*Math.min(1,h/(H*.45))),.2,s);
  if(cap){const r=R*.62,h=H*.2;G.lathe(x+R*.05,y+H*.96,z,[[.02,0],[r*1.05,.02*H],[r*1.18,h*.3],[r*.85,h*.75],[r*.3,h*1.15],[.01,h*1.25]],14,(q,i)=>cc.set(i<3?'#6d5247':'#8d6e5e'),.26,s+5)}
  if(H>8.5)for(let k=0;k<3;k++)L.push([x+(k-1)*R*.42,y+H*(.24+.13*(k%2)+.12*rnd(s+k)),z,R,H,rnd(s*3+k)])}
function balloonG(c1,c2){const G=new Geo(),pr=[];for(let i=0;i<=26;i++){const t=i/26,a=t*Math.PI;pr.push([Math.max(.02,4.1*Math.sin(a)**.8*(t<.45?.42+.58*sst(0,.45,t):1)*(t<.04?.9:1)),t*10.4+(t<.5?0:0)])}
  G.lathe(0,2.2,0,pr,32,(h,i,k)=>cc.set(i>22?c1:(i>12&&i<16)?'#fff3dc':(k>>1)%2?c1:c2),0,1);G.lathe(0,0,0,[[.02,0],[.62,0],[.7,.95],[.02,.95]],10,()=>cc.set('#7a4e2c'),0,1);return G.build()}
function land(T){const g=new THREE.Group(),rock=new Geo(),L=[];
  const nx=150,z0=-205,z1=118,nz=190,P=[],Cl=[],U=[],I=[];
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=i/nx*W,z=mix(z0,z1,j/nz),y=height(x,z);P.push(x,y,z);U.push(x/W*16,z/W*16);
    const e=1,sl=Math.hypot(height(x+e,z)-height(x-e,z),height(x,z+e)-height(x,z-e))/2,n=fbm(x,z,10,5),r=clamp(sst(.32,.62,sl)+sst(7,26,y)*.55),c=new THREE.Color().copy(GR[0]).lerp(GR[1],sst(.35,.62,n)).lerp(GR[2],sst(.5,.3,n)*.7);
    if(y<-1.1)c.lerp(cc.set('#cfae82'),sst(-1.1,-1.7,y));c.lerp(band(y,fbm(x,z,8,3)),r);Cl.push(c.r,c.g,c.b)}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;I.push(a,b,a+1,a+1,b,b+1)}
  const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));tg.setAttribute('color',new THREE.Float32BufferAttribute(Cl,3));tg.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));tg.setIndex(I);tg.computeVertexNormals();
  {const n=tg.attributes.normal;for(let j=0;j<=nz;j++){const a=j*(nx+1),b=a+nx,v=new THREE.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}}
  const bump=noiseTex([1,1],8,3),tm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,bumpMap:bump,bumpScale:2.2}),rm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,side:THREE.DoubleSide});
  let c=0;for(let k=0;c<74&&k<5000;k++){const x=rnd(k)*W,z=mix(-118,-32,rnd(k+5000)**.85);if(fbm(x,z,10,7)<.5||Math.abs(z-riverZ(x))<9)continue;chimney(rock,L,x,z,4+rnd(k+99)**1.7*10.5,k,rnd(k+61)<.5);c++}
  for(let k=0;k<13;k++){const x=(k*W/13+rnd(k+70)*9)%W,z=17+rnd(k+40)*14;chimney(rock,L,x,z,2+rnd(k+8)*2.6,k+300,k%2==0)}
  for(let k=0;k<26;k++){const x=rnd(k+800)*W,z=60+rnd(k+830)*45;chimney(rock,L,x,z,5+rnd(k+860)*8,k+500)}
  const rg=rock.build();
  // trees and shrubs
  const tr=new Geo();let n=0;for(let k=0;n<300&&k<5000;k++){const x=rnd(k+2e4)*W,z=mix(-78,48,rnd(k+3e4)),y=height(x,z),d=Math.abs(z-riverZ(x));if(y<-1||y>9||d<5.5||(d>13&&fbm(x,z,9,11)<.56))continue;n++;
    const pop=d<14&&z<8&&rnd(k+7)>.35,H=pop?4+rnd(k)*3.6:1+rnd(k)*1.5,R=pop?H*.13:H*.62,a=cc.set(pop?'#6d8a3a':'#54713a').clone().lerp(C('#a99a3c'),rnd(k+1)*.5);
    tr.lathe(x,y-.15,z,[[R*.16,0],[R*.2,H*.12],[R*.9,H*.24],[R*1.05,H*.42],[R*.78,H*.68],[R*.36,H*.9],[.01,H]],9,(h,i)=>cc.copy(a).multiplyScalar(.5+.62*h/H),.34,k)}
  const tG=tr.build();
  // carved windows
  const wm=T.lamp?new THREE.MeshBasicMaterial({color:'#ffc266'}):new THREE.MeshStandardMaterial({color:'#4a2f28',roughness:1}),dm=new THREE.MeshStandardMaterial({color:'#2c1c22',roughness:1}),wg=new THREE.CapsuleGeometry(.26,.42,4,10);
  const mk=(lit)=>{const q=L.filter(l=>(l[5]>.4)==lit),im=new THREE.InstancedMesh(wg,lit?wm:dm,q.length),m=new THREE.Matrix4();q.forEach((l,i)=>{const t=(l[1]-height(l[0],l[2])+1)/l[4],r=l[3]*(1.25*(1-t)**1.7+.4);m.makeScale(1,1,.6);m.setPosition(l[0],l[1],l[2]+Math.sqrt(Math.max(.1,r*r-.16*l[3]*l[3]))*.98);im.setMatrixAt(i,m)});return im};
  const lit=mk(true),dark=mk(false);
  const wn=noiseTex([30,7],8,9),wat=new THREE.MeshStandardMaterial({color:T.water,roughness:.2,metalness:.35,bumpMap:wn,bumpScale:.28,envMapIntensity:1.25});
  for(let k=-2;k<=2;k++){const o=new THREE.Group();o.position.x=k*W;const t=new THREE.Mesh(tg,tm),r=new THREE.Mesh(rg,rm),v=new THREE.Mesh(tG,rm);for(const m of[t,r,v]){m.castShadow=m.receiveShadow=true;o.add(m)}
    const cp=q=>{const i=new THREE.InstancedMesh(q.geometry,q.material,q.count);i.instanceMatrix=q.instanceMatrix;return i};o.add(cp(lit),cp(dark));g.add(o)}
  const wp=new THREE.Mesh(new THREE.PlaneGeometry(W*5,90),wat);wp.rotation.x=-Math.PI/2;wp.position.set(W/2,-1.75,-15);wp.receiveShadow=true;g.add(wp);
  return{g,wn}}
function mountains(T){const g=new THREE.Group(),far=C(T.far),fog=C(T.fog),sn=C(T.snow),dk=C(T.lamp?'#2a2148':'#7f7d97');
  const mk=(R,base,amp,seed,peak)=>{const P=[],K=[],I=[],n=260,m=26;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const a=-Math.PI*1.25+i/n*Math.PI*1.5,t=j/m,u=i/n*W;let H=base+amp*fbm(u,seed,10,seed);if(peak){const d=Math.abs(a-peak.a);H=Math.max(H,peak.h*Math.exp(-((d/peak.w)**1.25)))}
      const r=R-t*70,y=H*Math.max(0,1-t)**1.15*(1+.16*(vn(u,j*5,40,seed+4)-.5)*(t>0&&t<1?1:.35)*2)-2;P.push(Math.cos(a)*r,y,Math.sin(a)*r);
      const ny=vn(u*1.01,j*6,46,seed+8);cc.copy(far).lerp(dk,.5*ny).lerp(fog,clamp(1-y/(peak?64:34))*.9);if(peak&&y>41+9*ny)cc.lerp(sn,sst(41,52,y-6*ny)*.92*(.55+.45*vn(u,j*4,60,2)));K.push(cc.r,cc.g,cc.b)}
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;I.push(a,a+1,b,b,a+1,b+1)}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('color',new THREE.Float32BufferAttribute(K,3));q.setIndex(I);g.add(new THREE.Mesh(q,new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide})))};
  mk(360,12,22,21,{a:-Math.PI/2+.42,h:84,w:.2});mk(300,5,17,33);return g}
// ---------- lofted bodies: superellipse sections [x, yCentre, halfWidth, halfHeight, exponent]
function sample(S,x){let i=0;while(i<S.length-2&&x<S[i+1][0])i++;const a=S[Math.max(0,i-1)],b=S[i],c=S[i+1],d=S[Math.min(S.length-1,i+2)],t=(b[0]-x)/(b[0]-c[0]||1);
  return b.map((_,k)=>{const h=c[0]-b[0],m0=(c[k]-a[k])/((c[0]-a[0])||1)*h,m1=(d[k]-b[k])/((d[0]-b[0])||1)*h,t2=t*t,t3=t2*t;const v=(2*t3-3*t2+1)*b[k]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*c[k]+(t3-t2)*m1;return k>1?Math.max(.015,v):v})}
function pt(S,x,a,off,zc=0){const [,y,w,h,n]=sample(S,x),c=Math.cos(a),s=Math.sin(a),e=2/n;return[x,y+(h+off)*Math.sign(s)*Math.abs(s)**e,zc+(w+off)*Math.sign(c)*Math.abs(c)**e]}
function loft(S,x0,x1,a0,a1,off,nx,na,zc){const P=[],I=[];for(let i=0;i<=nx;i++)for(let j=0;j<=na;j++)P.push(...pt(S,x0+(x1-x0)*i/nx,a0+(a1-a0)*j/na,off,zc));
  for(let i=0;i<nx;i++)for(let j=0;j<na;j++){const a=i*(na+1)+j,b=a+na+1;I.push(a,a+1,b,b,a+1,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  if(Math.abs(a1-a0-Math.PI*2)<1e-6){const n=g.attributes.normal;for(let i=0;i<=nx;i++){const p=i*(na+1),q=p+na,v=new THREE.Vector3(n.getX(p)+n.getX(q),n.getY(p)+n.getY(q),n.getZ(p)+n.getZ(q)).normalize();n.setXYZ(p,v.x,v.y,v.z);n.setXYZ(q,v.x,v.y,v.z)}}
  return g}
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.42,metalness:.1,side:THREE.DoubleSide,...o});
function kit(){const G=new THREE.Group();const add=(g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;G.add(o);return o};
  const full=(S,m,zc=0,n=90)=>add(loft(S,S[0][0],S[S.length-1][0],0,Math.PI*2,0,n,40,zc),m);
  const patch=(S,m,x0,x1,a0,a1,off=.025,zc=0)=>add(loft(S,x0,x1,a0*Math.PI/180,a1*Math.PI/180,off,24,14,zc),m);
  const both=(S,m,x0,x1,a0,a1,off)=>{patch(S,m,x0,x1,a0,a1,off);patch(S,m,x0,x1,180-a0,180-a1,off)};
  const cyl=(r0,r1,l,m,x,y,z,ax='x')=>{const o=add(new THREE.CylinderGeometry(r0,r1,l,20),m,x,y,z);if(ax=='x')o.rotation.z=-Math.PI/2;if(ax=='z')o.rotation.x=Math.PI/2;return o};
  const plate=(pts,th,m,x=0,y=0,z=0)=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));const g=new THREE.ExtrudeGeometry(s,{depth:th,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2});g.translate(0,0,-th/2);return add(g,m,x,y,z)};
  return{G,add,full,patch,both,cyl,plate}}
function rotor(R,n,chord,dark,disc,tip){const g=new THREE.Group();for(let i=0;i<n;i++){const a=new THREE.Group();a.rotation.y=i*Math.PI*2/n;
    const s=new THREE.Shape([[.5,-.1],[1.3,-chord/2],[R*.93,-chord/2],[R,-chord*.1],[R,chord/2],[1.3,chord/2],[.5,.1]].map(p=>new THREE.Vector2(...p)));const b=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false}),dark);b.rotation.x=-Math.PI/2+.1;b.rotation.y=-.035;b.castShadow=true;a.add(b);
    if(tip){const t=new THREE.Mesh(new THREE.BoxGeometry(.5,.075,chord*1.02),tip);t.position.set(R*.9,R*.9*.035+.03,0);a.add(t)}g.add(a)}
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.34,.42,.3,20),dark);g.add(hub);
  const d=new THREE.Mesh(new THREE.RingGeometry(R*.12,R,64),disc);d.rotation.x=-Math.PI/2;d.position.y=R*.018;
  const w=new THREE.Group();w.add(g,d);w.userData.spin=g;return w}
const glassM=()=>new THREE.MeshPhysicalMaterial({color:'#0d2030',roughness:.08,metalness:.35,clearcoat:1,envMapIntensity:1.7,side:THREE.DoubleSide});
const discM=(o)=>new THREE.MeshBasicMaterial({color:'#8a94a6',transparent:true,opacity:o,side:THREE.DoubleSide,depthWrite:false});
export function utility(c1='#f6f2e8',c2='#d5342a'){ // smooth twin-engine transport
  const K=kit(),{full,patch,both,cyl,plate,add,G}=K,wh=M(c1,{roughness:.28}),red=M(c2,{roughness:.3}),dk=M('#23292f',{roughness:.6}),gy=M('#aeb4b8'),gl=glassM(),lit=new THREE.MeshStandardMaterial({color:'#12303f',roughness:.1,metalness:.3});
  const S=[[5.7,-.5,.03,.03,2.2],[5.5,-.48,.42,.3,2.2],[4.9,-.33,.86,.68,2.3],[4,-.05,1.14,1.05,2.4],[3,.18,1.3,1.33,2.6],[1.8,.24,1.36,1.42,2.9],[-1.4,.24,1.36,1.42,2.9],[-2.8,.4,1.18,1.22,2.6],[-4.1,.75,.76,.8,2.3],[-5.4,.95,.46,.52,2.2],[-9.6,1.22,.24,.3,2.1],[-10,1.24,.03,.03,2.1]];
  full(S,wh);both(S,red,5.35,-9.7,-17,-3,.012);patch(S,gy,4.6,-3.6,-150,-30,.01);
  both(S,gl,4.86,3.02,17,86,.022);both(S,gl,4.3,3.3,2,14,.022);both(S,gl,2.78,1.95,4,40,.022);
  both(S,wh,3.86,3.74,14,88,.05);
  for(const x of[1.6,.55,-.5,-1.55])both(S,lit,x,x-.8,10,36,.022);
  both(S,gy,1.78,1.74,-55,44,.03);both(S,gy,-.36,-.4,-55,44,.03);
  const C=[[2,1.6,.05,.05,2.4],[1.8,1.65,.7,.24,2.6],[1,1.78,.98,.52,2.8],[-1.2,1.8,.98,.54,2.8],[-2.6,1.62,.72,.44,2.4],[-3.8,1.35,.3,.2,2.2],[-4,1.3,.03,.03,2.2]];full(C,wh);both(C,red,1.5,-2.7,8,24,.012);
  for(const s of[1,-1]){cyl(.24,.24,.35,dk,1.72,1.85,s*.5);const e=cyl(.24,.2,1,dk,-2.4,1.78,s*.86);e.rotation.y=s*.35;
    const sp=[[.9,-.95,.03,.03,2.2],[.6,-.95,.3,.3,2.3],[-1.6,-.95,.32,.32,2.3],[-2.4,-.9,.03,.03,2.2]];K.full(sp,wh,s*1.4,30);cyl(.42,.42,.24,dk,-.7,-1.42,s*1.5,'z');cyl(.17,.17,.26,gy,-.7,-1.42,s*1.5,'z')}
  cyl(.07,.07,.7,gy,3.7,-1.2,0,'y');cyl(.3,.3,.3,dk,3.7,-1.58,0,'z');
  plate([[-8.6,1.3],[-10.1,3.7],[-10.9,3.7],[-10.3,1.1],[-9.6,1]],.16,red);plate([[0,0],[1.05,0],[.8,1.5],[.25,1.5]],.08,wh,-9,1.25,0).rotation.x=Math.PI/2;plate([[0,0],[1.05,0],[.8,1.5],[.25,1.5]],.08,wh,-9,1.25,0).rotation.x=-Math.PI/2;
  cyl(.2,.3,.75,dk,-.2,2.5,0,'y');const r=rotor(8.2,5,.46,dk,discM(.1),red);r.position.set(-.2,2.95,0);G.add(r);
  const t=rotor(1.55,4,.24,dk,discM(.16));t.rotation.x=Math.PI/2;t.position.set(-10.35,3.35,.3);G.add(t);
  const be=add(new THREE.SphereGeometry(.13,12,8),new THREE.MeshBasicMaterial({color:'#ff4030'}),-.6,-1.25,0);
  G.userData={r:r.userData.spin,t:t.userData.spin,be};return G}
export function attack(){ // slim tandem two-seater
  const K=kit(),{full,patch,both,cyl,plate,add,G}=K,a=M('#6d7758',{roughness:.6}),b=M('#4a5540',{roughness:.65}),dk=M('#1d2225',{roughness:.55}),gy=M('#8f968c'),gl=glassM(),red=M('#d5342a');
  const S=[[7,-.42,.03,.03,2.3],[6.8,-.4,.34,.3,2.4],[6,-.22,.5,.55,2.7],[4.6,0,.58,.8,3],[2,.12,.64,.98,3.2],[-1.6,.2,.64,.92,3],[-3.2,.5,.5,.64,2.6],[-5,.8,.33,.4,2.3],[-10,1.15,.2,.25,2.1],[-10.4,1.16,.03,.03,2.1]];
  full(S,a);patch(S,gy,6,-3.4,-140,-40,.012);both(S,b,3.4,1.2,-30,60,.012);both(S,b,-3.4,-6.2,-89,89,.012);both(S,b,-7.8,-8.9,-89,89,.012);
  // stepped canopies
  const c1=[[5.55,.5,.05,.05,3],[5.1,.62,.36,.3,3.4],[4.3,.85,.46,.6,3.6],[3.5,.95,.47,.7,3.6],[3.2,.95,.45,.68,3.6],[3.15,.95,.03,.03,3.6]],c2=[[3.3,1.35,.3,.12,3],[3,1.4,.44,.42,3.4],[2.4,1.42,.5,.66,3.6],[1.5,1.42,.5,.68,3.6],[.7,1.3,.46,.52,3],[-.2,1.2,.1,.3,3]];
  for(const c of[c1,c2]){full(c,gl);const x=c.map(q=>q[0]);both(c,b,x[1]-.02,x[1]-.12,0,90,.03);both(c,b,x[2]-.3,x[2]-.4,0,90,.03);both(c,b,x[4]+.09,x[4]+.01,0,90,.03);both(c,b,x[1]-.05,x[4]+.03,-4,8,.03)}
  const E=[[1.4,1.05,.03,.03,2.4],[1.3,1.05,.34,.34,2.6],[.4,1.08,.42,.44,2.8],[-1.6,1.1,.42,.42,2.8],[-2.8,1.1,.26,.27,2.4],[-3.2,1.1,.03,.03,2.4]];
  const top=[[1.2,1.75,.03,.03,2.5],[.9,1.75,.34,.3,2.6],[-1.4,1.7,.42,.36,2.6],[-3.6,1.35,.12,.12,2.4],[-4,1.3,.03,.03,2.4]];full(top,a);
  const mz=[];for(const s of[1,-1]){full(E,a,s*.92,40);cyl(.27,.27,.12,dk,1.36,1.05,s*.92);const e=cyl(.24,.2,.7,dk,-2.7,1.2,s*1.05);e.rotation.y=s*.5;
    const w=add(new THREE.BoxGeometry(1.3,.16,2.1),b,-.3,-.02,s*1.55);w.rotation.x=s*.06;
    cyl(.34,.34,1.9,b,-.1,-.5,s*1.65);cyl(.29,.29,.04,dk,.87,-.5,s*1.65);for(let i=0;i<6;i++)cyl(.06,.06,.05,gy,.9,-.5+.18*Math.cos(i*1.047),s*1.65+.18*Math.sin(i*1.047));
    cyl(.15,.15,2,gy,-.1,-.42,s*2.45);add(new THREE.SphereGeometry(.15,14,10),dk,.9,-.42,s*2.45);
    const l=cyl(.07,.09,1.35,b,1.2,-1.05,s*.78,'y');l.rotation.x=-s*.42;cyl(.36,.36,.22,dk,1.2,-1.62,s*1.05,'z')}
  cyl(.06,.06,.8,b,-9.3,.7,0,'y');cyl(.2,.2,.14,dk,-9.3,.32,0,'z');
  add(new THREE.SphereGeometry(.34,20,14),dk,6.05,-.72,0);const gun=new THREE.Group();gun.position.set(5.2,-.86,0);const br=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,1.9,10),dk);br.rotation.z=-Math.PI/2;br.position.x=.9;gun.add(new THREE.Mesh(new THREE.SphereGeometry(.3,16,12),b),br);G.add(gun);
  plate([[-9,1.3],[-10.5,3.8],[-11.2,3.8],[-10.7,1],[-10,.9]],.14,a);for(const q of[1,-1])plate([[0,0],[.9,0],[.75,1.5],[.25,1.5]],.07,b,-9.4,1.2,0).rotation.x=q*Math.PI/2;
  cyl(.16,.24,.7,dk,-.5,2.35,0,'y');const r=rotor(7.4,5,.5,dk,discM(.1));r.position.set(-.5,2.75,0);G.add(r);
  const t=rotor(1.4,3,.24,dk,discM(.16));t.rotation.x=Math.PI/2;t.position.set(-10.7,3.4,.28);G.add(t);
  const be=add(new THREE.SphereGeometry(.11,12,8),new THREE.MeshBasicMaterial({color:'#ff4030'}),-3,1.75,0);
  G.userData={r:r.userData.spin,t:t.userData.spin,be,gun};return G}
function bug(){const g=new THREE.Group(),m=M('#e2392f',{roughness:.22,emissive:'#7a0d08',emissiveIntensity:.5}),d=M('#1a1013',{roughness:.4}),w=new THREE.MeshBasicMaterial({color:'#fff'});
  const s=(r,x,y,z,sx,sy,sz,mm)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,24,16),mm);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;g.add(o)};
  s(1,0,.95,0,1.35,.85,1.05,m);s(.62,-1.45,.85,0,.9,.85,1,d);s(.13,-1.85,1.12,.27,1,1,1,w);s(.13,-1.85,1.12,-.27,1,1,1,w);
  const seam=new THREE.Mesh(new THREE.BoxGeometry(2.5,.06,.08),d);seam.position.set(.05,1.8,0);seam.rotation.z=0;g.add(seam);
  for(const [x,z] of[[.5,.45],[-.35,.55],[.5,-.45],[-.35,-.55]])s(.22,x,1.58,z,1,.4,1,d);
  const legs=[];for(let i=0;i<3;i++)for(const q of[1,-1]){const p=new THREE.Group();p.position.set(-.75+i*.7,.75,q*.8);const a=new THREE.Mesh(new THREE.CylinderGeometry(.07,.05,1.25,8),d);a.position.set(0,-.12,q*.5);a.rotation.x=q*1.05;a.castShadow=true;p.add(a);p.userData.q=q*(i%2?1:-1);g.add(p);legs.push(p)}
  for(const q of[1,-1]){const a=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,1,6),d);a.position.set(-2,1.65,q*.3);a.rotation.set(q*.4,0,.75);g.add(a)}
  g.userData.legs=legs;return g}
function jet(){const K=kit(),{full,both,patch,plate,cyl,add,G}=K,a=M('#9aa5b1',{roughness:.45}),b=M('#707c8a',{roughness:.5}),dk=M('#23282e');
  const S=[[8.4,0,.02,.02,2],[8,0,.12,.12,2],[6,.05,.42,.42,2.1],[4,.12,.62,.62,2.2],[1,.1,.8,.72,2.6],[-3,.1,.82,.7,2.7],[-5.6,.1,.62,.6,2.3],[-6.6,.1,.5,.5,2]];full(S,a);patch(S,b,7.99,6.6,0,360,.01);
  const c=[[5.2,.55,.03,.05,2],[4.6,.68,.3,.26,2.1],[3.4,.82,.4,.42,2.2],[2,.78,.36,.32,2.1],[.8,.7,.05,.06,2]];full(c,glassM());
  full([[3.1,-.62,.42,.3,3],[2.9,-.66,.5,.36,3],[-1,-.5,.5,.4,3],[-3,-.3,.03,.03,3]],b);add(new THREE.BoxGeometry(.06,.5,.8),dk,3.12,-.62,0);
  for(const s of[1,-1]){const w=plate([[2.6,0],[-1.6,4.9],[-3,4.9],[-3.3,0]],.1,a,0,.05,s*.6);w.rotation.x=s*Math.PI/2;const t=plate([[-4.4,0],[-6.1,2.5],[-7,2.5],[-6.7,0]],.08,b,0,.05,s*.4);t.rotation.x=s*Math.PI/2;cyl(.1,.1,2.4,b,-2,.05,s*5.55)}
  plate([[-3,.5],[-5.6,3.7],[-6.8,3.7],[-6.5,.5]],.1,b);cyl(.5,.42,.8,dk,-6.9,.1,0);const f=add(new THREE.ConeGeometry(.42,3.4,14),new THREE.MeshBasicMaterial({color:'#ffb45a',transparent:true,opacity:.9}),-8.9,.1,0);f.rotation.z=Math.PI/2;f.castShadow=false;G.userData.f=f;return G}
function missile(){const K=kit(),{full,plate,add,cyl,G}=K,w=M('#ece7db'),r=M('#c9352b'),dk=M('#2a2e33');full([[5,0,.02,.02,2],[4.2,0,.24,.24,2],[2.8,0,.5,.5,2],[-4,0,.5,.5,2],[-4.1,0,.36,.36,2]],w);cyl(.515,.515,.7,r,2.1,0,0);cyl(.515,.515,.35,dk,-2.4,0,0);
  for(let i=0;i<4;i++){const p=plate([[-2.6,.45],[-3.8,1.5],[-4.3,1.5],[-4.2,.45]],.06,r);p.rotation.x=i*Math.PI/2}const f=add(new THREE.ConeGeometry(.4,4.2,14),new THREE.MeshBasicMaterial({color:'#ffc26a',transparent:true,opacity:.92}),-6.1,0,0);f.rotation.z=Math.PI/2;f.castShadow=false;G.userData.f=f;return G}
function drone(){const K=kit(),{full,add,cyl,G}=K,a=M('#343b43'),b=M('#d9dde0'),R=[];full([[1.3,0,.03,.03,2.6],[1.1,.02,.5,.26,3],[-.9,.02,.55,.3,3],[-1.2,0,.03,.03,2.6]],b);add(new THREE.SphereGeometry(.3,16,12),a,.9,-.36,0);
  for(const x of[1,-1])for(const z of[1,-1]){const q=cyl(.09,.12,2.3,a,x*.95,.05,z*.95);q.rotation.set(0,Math.atan2(-z,x),-Math.PI/2,'YXZ');cyl(.2,.2,.36,a,x*1.75,.2,z*1.75,'y');const r=rotor(1.1,2,.17,a,discM(.2));r.position.set(x*1.75,.44,z*1.75);G.add(r);R.push(r.userData.spin)}
  for(const z of[.5,-.5])cyl(.05,.05,1.9,a,0,-.8,z);G.userData.R=R;return G}
function turret(){const G=new THREE.Group(),w=M('#e9e6dc',{roughness:.4}),g=M('#58636b',{roughness:.5,metalness:.35}),dk=M('#23292e',{roughness:.45,metalness:.4}),red=M('#d5342a');const add=(p,q,m,x,y,z)=>{const o=new THREE.Mesh(q,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o},B=(p,a,b,c,m,x,y,z)=>add(p,new THREE.BoxGeometry(a,b,c),m,x,y,z),Y=(p,r0,r1,h,m,x,y,z,ax)=>{const o=add(p,new THREE.CylinderGeometry(r0,r1,h,28),m,x,y,z);if(ax=='x')o.rotation.z=-Math.PI/2;if(ax=='z')o.rotation.x=Math.PI/2;return o};
  Y(G,2.7,3,.5,g,0,.25,0);Y(G,1.35,1.8,1.5,w,0,1.2,0);Y(G,1.46,1.46,.24,red,0,1.75,0);for(let i=0;i<4;i++){const l=B(G,2.6,.4,.6,g,Math.cos(i*Math.PI/2+.78)*2.6,.24,Math.sin(i*Math.PI/2+.78)*2.6);l.rotation.y=-(i*Math.PI/2+.78)}
  const yaw=new THREE.Group();yaw.position.y=2;G.add(yaw);Y(yaw,1.5,1.5,.36,dk,0,.18,0);B(yaw,1.7,.5,2.7,w,0,.6,0);for(const s of[1,-1]){const p=B(yaw,1.35,2.3,.36,w,0,1.75,s*1.3);Y(yaw,.5,.5,.16,g,0,2.2,s*1.53,'z')}
  const pit=new THREE.Group();pit.position.y=2.2;yaw.add(pit);B(pit,2.5,1,1.5,g,.1,0,0);B(pit,.7,1.15,1.65,w,-.95,0,0);
  const gun=new THREE.Group();gun.position.set(1.2,-.05,0);pit.add(gun);for(const s of[1,-1]){Y(gun,.17,.2,2.3,dk,1,0,s*.42,'x');Y(gun,.1,.1,2.4,dk,3,0,s*.42,'x');Y(gun,.17,.17,.5,g,4.2,0,s*.42,'x')}
  const pod=B(pit,1.2,.75,1,w,.35,.92,0);Y(pit,.3,.3,.16,dk,1,.95,.22,'x');Y(pit,.22,.22,.1,new THREE.MeshStandardMaterial({color:'#2f7fa8',roughness:.1,metalness:.6}),1.08,.95,.22,'x');Y(pit,.17,.17,.16,dk,1,.95,-.25,'x');Y(pit,.55,.55,.6,dk,-.2,-.72,.35,'z');
  const led=add(pit,new THREE.SphereGeometry(.09,10,8),new THREE.MeshBasicMaterial({color:'#4dff9a'}),-.1,1.36,.3);G.userData={yaw,pit,gun};return G}
function label(s,c='#ffe36b',ink='#1c2230'){const k=document.createElement('canvas');k.width=512;k.height=512;const g=k.getContext('2d');g.strokeStyle=c;g.lineWidth=13;g.lineCap='round';for(const[x,y,a,b]of[[70,130,1,1],[442,130,-1,1],[70,502,1,-1],[442,502,-1,-1]]){g.beginPath();g.moveTo(x+a*78,y);g.lineTo(x,y);g.lineTo(x,y+b*78);g.stroke()}g.font='700 50px system-ui,"Segoe UI",sans-serif';const w=g.measureText(s).width+36;g.fillStyle=c;g.beginPath();g.roundRect(256-w/2,30,w,66,12);g.fill();g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';g.fillText(s,256,65);const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;const o=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,fog:false,toneMapped:false,transparent:true}));o.renderOrder=20;return o}
function tick(){const k=document.createElement('canvas');k.width=k.height=128;const g=k.getContext('2d');g.fillStyle='#23a062';g.beginPath();g.arc(64,64,58,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=15;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(36,66);g.lineTo(57,86);g.lineTo(93,44);g.stroke();const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;return new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,fog:false,toneMapped:false}))}
function burst(D,smoke,size,seed){const f=new THREE.Sprite(new THREE.SpriteMaterial({map:burst.t||(burst.t=soft('rgba(255,236,170,1)','rgba(255,120,40,0)')),blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false})),pf=[],db=[];D.add(f);
  for(let i=0;i<13;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:smoke,transparent:true,depthWrite:false}));D.add(s);pf.push(s)}for(let i=0;i<22;i++){const m=new THREE.Mesh(new THREE.TetrahedronGeometry(.34),new THREE.MeshBasicMaterial({color:i%3?'#ff7a3c':'#33383e'}));D.add(m);db.push(m)}
  return(p,u,dur=1.9)=>{const on=u>=0&&u<dur;f.visible=on&&u<.4;if(f.visible){f.position.copy(p);f.scale.setScalar(size*(1.6+u*7));f.material.opacity=1-u/.4}
    pf.forEach((s,i)=>{s.visible=on;if(!on)return;const a=rnd(seed+i)*6.283,b=rnd(seed+i+50)*2-1,e=1-Math.exp(-u*3.4),r=size*(.35+.75*rnd(seed+i+9))*e;s.position.set(p.x+Math.cos(a)*r,p.y+b*r*.8+u*1.1,p.z+Math.sin(a)*r);s.scale.setScalar(size*(.7+1.35*e)*(.7+.6*rnd(i+seed)));const h=clamp(u/.55);s.material.color.setRGB(mix(1.5,.34,h),mix(.72,.31,h),mix(.25,.33,h));s.material.opacity=.85*(1-u/dur)**1.3});
    db.forEach((m,i)=>{m.visible=on&&u<1.5;if(!m.visible)return;const a=rnd(seed+i+100)*6.283,v=size*(1.1+2.4*rnd(seed+i+140));m.position.set(p.x+Math.cos(a)*v*u,p.y+size*(1.9*rnd(seed+i+180)-.3)*2*u-8*u*u,p.z+Math.sin(a)*v*u);m.rotation.set(u*8+i,u*6,i);m.scale.setScalar(size*.3*(1-u/1.5)*(.6+rnd(i)))})}}
export function world(canvas,theme){
  const T=THEMES[theme],R=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=T.exp;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
  const sc=new THREE.Scene();sc.fog=new THREE.Fog(T.fog,75,275);
  const cv=document.createElement('canvas');cv.width=8;cv.height=1024;const g=cv.getContext('2d'),gr=g.createLinearGradient(0,0,0,1024);gr.addColorStop(0,T.sky[0]);gr.addColorStop(.31,T.sky[0]);gr.addColorStop(.40,T.sky[1]);gr.addColorStop(.465,T.sky[2]);gr.addColorStop(.5,T.sky[3]);gr.addColorStop(.53,T.fog);gr.addColorStop(1,T.fog);g.fillStyle=gr;g.fillRect(0,0,8,1024);
  const st=new THREE.CanvasTexture(cv);st.colorSpace=THREE.SRGBColorSpace;const skyM=new THREE.MeshBasicMaterial({map:st,side:THREE.BackSide,fog:false,toneMapped:false,depthWrite:false}),bg=new THREE.Group();bg.add(new THREE.Mesh(new THREE.SphereGeometry(420,40,40),skyM));sc.add(bg);
  const es=new THREE.Scene();es.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,32),skyM));sc.environment=new THREE.PMREMGenerator(R).fromScene(es,.02).texture;sc.environmentIntensity=.5;
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:soft('rgba(255,240,205,1)','rgba(255,180,110,0)'),color:T.glow,blending:THREE.AdditiveBlending,fog:false,toneMapped:false,depthWrite:false,opacity:theme=='day'?.75:.6,transparent:true}));gl.scale.setScalar(230);gl.position.set(-175,34,-345);bg.add(gl);
  if(T.lamp){const p=[];for(let i=0;i<700;i++){const a=rnd(i)*6.283,e=.2+rnd(i+900)*1.2;p.push(400*Math.cos(e)*Math.cos(a),400*Math.sin(e),400*Math.cos(e)*Math.sin(a))}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));bg.add(new THREE.Points(q,new THREE.PointsMaterial({color:'#fff2dc',size:1.6,sizeAttenuation:false,fog:false,transparent:true,opacity:.8})))}
  bg.add(mountains(T));
  sc.add(new THREE.HemisphereLight(T.hs,T.hg,T.hi));const sun=new THREE.DirectionalLight(T.sun,T.sunI);sun.position.set(-46,40,42);sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);Object.assign(sun.shadow.camera,{left:-85,right:85,top:62,bottom:-62,near:1,far:230});sun.shadow.bias=-.0007;sun.shadow.normalBias=.12;sun.position.multiplyScalar(1.5);sun.target.position.set(4,0,-14);sc.add(sun,sun.target);
  const rim=new THREE.DirectionalLight(T.lamp?'#ff8f5c':'#fff0d8',T.lamp?1.7:.9);rim.position.set(-40,16,-60);sc.add(rim);
  const L=land(T),grp=L.g;sc.add(grp);
  // balloons drift with the valley
  const BC=[['#d5342a','#ffc93c'],['#2a6fb5','#f4efe2'],['#e8743b','#7a2f68'],['#1f8f83','#ffd98a'],['#8b3fa8','#ff9a76'],['#c4264a','#fff0d8']].map(c=>balloonG(...c)),bs=[],bm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,side:THREE.DoubleSide});if(T.lamp){bm.emissive=C('#ff9440');bm.emissiveIntensity=.34}
  [[12,17,-46,.8],[38,31,-88,1],[61,24,-62,.7],[84,40,-120,1.1],[104,19,-52,.65],[126,34,-96,1],[150,27,-70,.85],[171,44,-130,1.1],[190,22,-60,.6],[24,42,-140,1],[140,16,70,.9],[70,26,78,1]].forEach(([x,y,z,s],i)=>{for(let k=-2;k<=2;k++){const o=new THREE.Mesh(BC[i%6],bm);o.scale.setScalar(s);o.position.set(x+k*W,y,z);o.rotation.y=i;o.userData={y,i};grp.add(o);bs.push(o)}});
  const mist=soft('rgba(255,255,255,.55)','rgba(255,255,255,0)'),mc=C(T.lamp?'#8a6a92':'#fff0dc');for(let i=0;i<16;i++)for(let k=-1;k<=1;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:mist,color:mc,transparent:true,opacity:T.lamp?.2:.3,depthWrite:false}));s.scale.set(75+30*rnd(i),11+7*rnd(i+3),1);s.position.set(rnd(i+20)*W+k*W,3+rnd(i+5)*7,-62-rnd(i+8)*75);grp.add(s)}
  const A=utility(),B=attack();sc.add(A,B);
  // ---- debugging: bugs on rocks
  const D=new THREE.Group();sc.add(D);const smoke=soft('rgba(255,255,255,.95)','rgba(255,255,255,0)'),DX=-46;
  const rk=new Geo(),rmat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,side:THREE.DoubleSide});
  const spots=[[15.5,6.6,1],[22,7.4,-9],[29.5,6.2,4]].map(([x,y,z],i)=>{const b=height(x-DX,z)-1;rk.lathe(x,b,z,[[6.4,0],[5.2,(y-b)*.3],[4.1,(y-b)*.68],[4.4,(y-b)*.9],[4,y-b-.08],[2.4,y-b],[.01,y-b]],24,h=>band(b+h,i*.3).multiplyScalar(.7+.35*h/(y-b)),.16,i+3);const g=bug();g.scale.setScalar(1.45);const k=tick();D.add(g,k);return{g,k,x,y,z,t:[1.5,3.5,5.3][i],bang:burst(D,smoke,2.6,i*31+5)}});{const m=new THREE.Mesh(rk.build(),rmat);m.castShadow=m.receiveShadow=true;D.add(m)}
  // ---- air defence
  const E=new THREE.Group();sc.add(E);const TX=-22,TZ=3,EX=-130,TY=height(TX-EX,TZ)-.1,tur=turret();tur.scale.setScalar(1.75);tur.position.set(TX,TY,TZ);E.add(tur);
  {const p=new Geo();p.lathe(TX,TY-2,TZ,[[8.6,0],[8.3,1.75],[8,2.02],[.01,2.04]],32,(h,i)=>cc.set(i>1?'#a9a396':'#7f796e'),.02,2);const m=new THREE.Mesh(p.build(),rmat);m.receiveShadow=true;E.add(m)}
  const hel=utility('#4b545c','#2f363c');hel.scale.setScalar(.82);const V=THREE.Vector3;
  const tg=[{n:'drone',o:drone(),s:2,f:9.500,b:2.6,p:u=>new V(31-9*u+1.6*Math.sin(u*5.2),16+2.2*Math.sin(u*3.1),2+3*Math.cos(u*4)),lean:.12},
    {n:'helicopter',o:hel,s:.82,f:19,b:4.6,p:u=>new V(42-15*u,20-2*Math.sin(u*1.2),-14+5*Math.sin(u*.9)),lean:-.1},
    {n:'F-16',o:jet(),s:1,f:18,b:4.4,p:u=>new V(66-31*u,10+4*u+.6*u*u,-32+12*u),bank:-.75},
    {n:'ballistic missile',o:missile(),s:1.15,f:14,b:4,p:u=>new V(42-15.5*u,33-1.500*u-3.4*u*u,-12+2*u)}].map((q,i)=>{q.o.scale.setScalar(q.s);q.l=T.lamp?label(q.n):label(q.n,'#c8281c','#ffffff');E.add(q.o,q.l);q.t0=i*3;q.k=2.02;q.hit=q.p(q.k);q.bang=burst(E,smoke,q.b,i*47+200);return q});
  const trail=[];for(let i=0;i<34;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:smoke,transparent:true,depthWrite:false}));E.add(s);trail.push(s)}
  const tr=[];for(let i=0;i<40;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(3,.2,.2),new THREE.MeshBasicMaterial({color:'#ffd45e',toneMapped:false,fog:false}));sc.add(m);tr.push(m)}
  const mf=[0,1].map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:burst.t,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}));sc.add(s);return s}),ml=new THREE.PointLight('#ffb347',0,34);sc.add(ml);
  const cam=new THREE.PerspectiveCamera(32,2.4,.5,1000),v=new V(),q=new V(),X=new V(1,0,0);
  const spin=(h,t,L=12)=>{h.userData.r.rotation.y=t*Math.PI*2*Math.round(L*4.6)/L;h.userData.t.rotation.y=t*Math.PI*2*Math.round(L*7.4)/L;h.userData.be.visible=(t%1)<.16};
  const shoot=(m,a,b,f)=>{m.visible=true;m.position.lerpVectors(a,b,f);m.lookAt(b);m.rotateY(-Math.PI/2)};
  // ctl: {dist,x,y,z,roll,pitch,yaw} lets the live page steer
  function update(mode,t,ctl){const LP=LOOPS[mode],w=Math.PI*2/LP,s=Math.sin,c=Math.cos,T0=t;t%=LP;spin(A,t,LP);spin(B,t,LP);D.visible=mode=='debug';E.visible=mode=='ulgen';A.visible=mode=='fly';B.visible=mode!='ulgen';tr.forEach(m=>m.visible=false);mf.forEach(m=>m.visible=false);ml.intensity=0;
    L.wn.offset.set(t/LP*2,t/LP);bs.forEach(b=>{b.position.y=b.userData.y+.7*s(w*t+b.userData.i*1.7);b.rotation.y=b.userData.i+.25*s(w*t+b.userData.i)});
    if(mode=='fly'){const d=ctl?ctl.dist:W*t/LP;grp.position.x=-(((d+60)%W)+W)%W;const k=ctl||{x:0,y:0,z:0,roll:0,pitch:0,yaw:0};
      A.position.set(k.x,12.5+k.y+.5*s(w*2*t),3+k.z+.45*s(w*t));A.rotation.set(.06*s(w*t+.6)+k.roll,.04*s(w*t)+k.yaw,-.085+.025*c(w*2*t)+k.pitch,'YXZ');
      B.position.set(20+1.3*s(w*t+1)+k.x*.5,14.6+.6*s(w*2*t+2)+k.y*.4,-25+k.z*.3);B.rotation.set(.06*s(w*t+2)+k.roll*.5,.03,-.1+.02*s(w*2*t),'YXZ');B.userData.gun.rotation.set(0,0,0)}
    else if(mode=='debug'){grp.position.x=DX;let act=null;for(const p of spots)if(t>p.t-1.3&&t<=p.t+.35)act=p;const tgt=i=>-Math.atan2(spots[i].z-2,spots[i].x+3);
      const yaw=t<2.2?mix(tgt(0),tgt(1),ease(clamp((t-1.8)/.4))):t<4.2?mix(tgt(1),tgt(2),ease(clamp((t-3.7)/.5))):mix(tgt(2),tgt(0),ease(clamp((t-6.2)/1.4)));
      const rec=act&&t>act.t-.75&&t<act.t+.05?.05*s(t*70):0;B.position.set(-3.5-(rec?.12:0)+.3*s(w*t),13+.35*s(w*2*t),2+.4*c(w*t));B.rotation.set(.04*s(w*t),yaw,-.15+rec*.12,'YXZ');B.updateMatrixWorld(true);
      const gun=B.userData.gun;if(act){v.set(act.x,act.y+1,act.z);gun.lookAt(v);gun.rotateY(-Math.PI/2)}else gun.rotation.set(0,0,-.2);gun.updateMatrixWorld(true);const mz=gun.localToWorld(q.set(1.9,0,0)).clone();
      spots.forEach((p,i)=>{const dead=t>p.t,u=t-p.t,back=clamp((t-7.1-i*.15)/.6);p.g.visible=!dead||back>0;p.g.position.set(p.x+(dead?0:.9*s(t*1.6+i*2)*clamp((p.t-t)*2)),p.y+(back>0&&dead?26*(1-back*back):0),p.z);p.g.rotation.y=.25*s(t*2+i);p.g.userData.legs.forEach((l,k)=>l.rotation.y=.4*s(t*16+k*1.7)*l.userData.q);
        p.bang(v.set(p.x,p.y+1,p.z).clone(),u);p.k.visible=u>.55&&back<=0;if(p.k.visible){const e=clamp((u-.55)/.3);p.k.position.set(p.x,p.y+2.2+.25*s(t*3),p.z);p.k.scale.setScalar(3*ease(e)*(1+.25*s(e*3.14)));p.k.material.opacity=clamp((7.1+i*.15-t)*3)}
        for(let k=0;k<9;k++){const t0=p.t-.8+k*.085,f=(t-t0)/.24;v.set(p.x+rnd(k)*1.2-.6,p.y+.6+rnd(k+3),p.z+rnd(k+5)-.5);if(f>=0&&f<=1)shoot(tr[i*9+k],mz,v,f);if(f>=0&&f<.2){mf[0].visible=true;mf[0].position.copy(mz);mf[0].scale.setScalar(2.4+rnd(k)*1.4);ml.position.copy(mz);ml.intensity=160}}})}
    else{grp.position.x=EX;const i=Math.floor(t/3)%4,u=t-i*3,cur=tg[i],prev=tg[(i+3)%4],{yaw,pit,gun}=tur.userData,pv=new V(TX,TY+7.4,TZ),an=p=>{const d=p.clone().sub(pv);return[Math.atan2(-d.z,d.x),Math.atan2(d.y,Math.hypot(d.x,d.z))]};
      const a0=an(prev.hit),lead=u<cur.k?cur.p(Math.min(cur.k,u+.12)):cur.hit,a1=an(lead),e=ease(clamp((u-.15)/.75));yaw.rotation.y=mix(a0[0],a1[0],e);pit.rotation.z=mix(a0[1],a1[1],e);const fire=u>cur.k-.95&&u<cur.k;gun.position.x=1.2-(fire?.22*Math.abs(s(u*42)):0);tur.updateMatrixWorld(true);
      tg.forEach((p,j)=>{const U=((t-p.t0)%LP+LP)%LP,on=U<p.k;p.o.visible=p.l.visible=on;if(on){const P=p.p(U),N=p.p(U+.03).sub(P).normalize();p.o.position.copy(P);
          if(p.n=='drone'){p.o.rotation.set(.18*c(U*4),Math.PI,.16*s(U*5.2));p.o.userData.R.forEach((r,k)=>r.rotation.y=U*50*(k%2?1:-1))}
          else if(p.n=='helicopter'){spin(p.o,U,12);p.o.rotation.set(.1*c(U),Math.PI+.12*s(U),-.13,'YXZ')}
          else{p.o.quaternion.setFromUnitVectors(X,N);if(p.bank)p.o.rotateX(p.bank+.5*U);if(p.n=='ballistic missile')p.o.rotateX(U*2.5);p.o.userData.f.scale.y=.85+.3*rnd(Math.floor(U*30))}
          p.l.position.copy(P);const lock=ease(clamp((U-.12)/.35));p.l.scale.setScalar(p.f*mix(1.5,1,lock));p.l.center.set(.5,.385);p.l.material.opacity=lock}
        p.bang(p.hit,U-p.k)});
      const ms=tg[3],mu=((t-ms.t0)%LP+LP)%LP;trail.forEach((sp,k)=>{const b=k*.06,a=mu-b;sp.visible=b<ms.k&&a>.05&&a<1.3;if(sp.visible){sp.position.copy(ms.p(b)).addScaledVector(v.copy(ms.p(b+.03)).sub(ms.p(b)).normalize(),-6);sp.scale.setScalar(1.1+a*2.4);sp.material.color.setScalar(T.lamp?.75:1);sp.material.opacity=.5*(1-a/1.3)}});
      for(let k=0;k<16;k++){const t0=cur.k-.95+k*.056,f=(u-t0)/.3,sd=k%2?.42:-.42,mz=gun.localToWorld(q.set(4.5,0,sd)).clone(),aim=cur.p(Math.min(cur.k,t0+.3)).add(v.set(rnd(k)-.5,rnd(k+4)-.5,rnd(k+8)-.5).multiplyScalar(k>12?.4:2.4*(1-k/16)));if(f>=0&&f<=1&&t0<cur.k-.2)shoot(tr[k],mz,aim,f);if(f>=0&&f<.16){const m=mf[k%2];m.visible=true;m.position.copy(mz);m.scale.setScalar(3+rnd(k)*1.6);ml.position.copy(mz);ml.intensity=190}}}
  }
  const VIEW={fly:{r:39,a:.3,e:-.015,t:[1,14.6,0]},debug:{r:47,a:-.18,e:.09,t:[10.5,10.2,0]},ulgen:{r:54,a:-.05,e:-.06,t:[2.500,12.6,0]}};
  function look(mode,a,e,r,off){const V0=VIEW[mode],tx=V0.t[0]+(off?off.x:0),ty=V0.t[1]+(off?off.y:0),tz=V0.t[2]+(off?off.z:0);cam.position.set(tx+r*Math.sin(a)*Math.cos(e),ty+r*Math.sin(e),tz+r*Math.cos(a)*Math.cos(e));const x=cam.position.x-grp.position.x;cam.position.y=Math.max(cam.position.y,height(((x%W)+W)%W,cam.position.z)+2.6);cam.lookAt(tx,ty,tz)}
  function shot(mode,t){const w=Math.PI*2/LOOPS[mode],V0=VIEW[mode],s=Math.sin(w*t),c=Math.cos(w*t);look(mode,V0.a+(mode=='fly'?.17:mode=='debug'?.08:.05)*s,V0.e+(mode=='fly'?.03:.015)*c,V0.r)}
  return{R,sc,cam,update,shot,look,VIEW,size(w,h,pr=1){R.setPixelRatio(pr);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()},render(){bg.position.set(cam.position.x,0,cam.position.z);R.render(sc,cam)}}
}
