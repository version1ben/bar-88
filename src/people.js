import * as T from 'three';
import {dynMat} from './gfx.js';
let META,BUF,GEO=[],waiterGeo;
const geo=(m,skin)=>{const g=new T.BufferGeometry(),n8=new Int8Array(BUF,m.nr,m.n*4),A=(n,C,o,s,nm)=>g.setAttribute(n,new T.BufferAttribute(new C(BUF,o,m.n*s),s,nm));A('position',Uint16Array,m.p,4,true);
  const ib=new T.InterleavedBuffer(n8,4);g.setAttribute('normal',new T.InterleavedBufferAttribute(ib,3,0,true));g.setAttribute('aAO',new T.InterleavedBufferAttribute(ib,1,3,true));A('aC',Uint8Array,m.c,4,true);A('aO',Uint8Array,m.o,4,true);if(skin){A('skinIndex',Uint8Array,m.si,4,false);A('skinWeight',Uint8Array,m.sw,4,true);}g.setIndex(new T.BufferAttribute(new Uint32Array(BUF,m.i,m.ni),1));
  g.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),1.3);g.boundingBox=new T.Box3(new T.Vector3(-1,-.2,-1),new T.Vector3(1,2.2,1));return g;};
// the guests are textured models: one picture each, plus a see-through mask for hair cards
const guest=(c,G)=>{const g=new T.BufferGeometry(),A=(n,C,o,s,nm)=>g.setAttribute(n,new T.BufferAttribute(new C(G,o,c.n*s),s,nm)),ix=(o,n)=>new T.BufferAttribute(new (c.i32?Uint32Array:Uint16Array)(G,o,n),1);A('position',Uint16Array,c.p,4,true);A('normal',Int8Array,c.nr,4,true);A('aU',Float32Array,c.u,2,false);A('aO',Uint8Array,c.o,4,true);A('skinIndex',Uint8Array,c.si,4,false);A('skinWeight',Uint8Array,c.sw,4,true);g.setIndex(ix(c.i,c.ni));
  g.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),1.3);g.boundingBox=new T.Box3(new T.Vector3(-1,-.2,-1),new T.Vector3(1,2.2,1));const f=new T.BufferGeometry();for(const a in g.attributes)f.setAttribute(a,g.attributes[a]);f.setIndex(ix(c.f,c.nf));f.boundingSphere=g.boundingSphere;f.boundingBox=g.boundingBox;g.far=f;return g;};
const picture=async(f,r,srgb)=>{const q=await fetch('./assets/'+f);if(!q.ok)throw new Error('missing '+f);const t=new T.Texture(await createImageBitmap(await q.blob()));t.flipY=false;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;t.needsUpdate=true;r.initTexture(t);t.image.close?.();return t;};
export async function initPeople(meta,buf,wm,wb,r){META=meta;BUF=wb;waiterGeo=geo(wm.waiter,false);GEO=meta.cast.map(c=>guest(c,buf));
  await Promise.all(meta.cast.map(async(c,i)=>{const [map,alpha]=await Promise.all([picture('g-'+c.id+'.jpg',r,true),c.a?picture('g-'+c.id+'-a.jpg',r,false):null]);const rect=c.rect.map(q=>new T.Vector4(...q));while(rect.length<40)rect.push(new T.Vector4(0,0,1,1));GEO[i].tex={map,alpha,rect};}));}
export const castInfo=i=>META.cast[i];
export const castN=()=>META.cast.length;
export function waiterArm(){const m=new T.Mesh(waiterGeo,dynMat({person:1}));m.frustumCulled=false;return m;}
const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const B={hips:0,spine:1,chest:2,neck:3,head:4,uaL:5,faL:6,haL:7,uaR:8,faR:9,haR:10,thL:11,shL:12,ftL:13,thR:14,shR:15,ftR:16};
export class Person{
  constructor(i){this.i=i;this.g=new T.Group();const J=META.cast[i].J;const bones=J.map(j=>{const b=new T.Bone();b.userData.w=[j[1],j[2],j[3]];return b;});J.forEach((j,k)=>{if(j[0]<0){bones[k].position.set(j[1],j[2],j[3]);this.g.add(bones[k]);}else{const p=J[j[0]];bones[k].position.set(j[1]-p[1],j[2]-p[2],j[3]-p[3]);bones[j[0]].add(bones[k]);}});
    this.mat=dynMat({person:1,tex:GEO[i].tex,glow:META.cast[i].bot?1.8:0});this.mat.uniforms.uLed.value.set(...META.cast[i].led);this.m=new T.SkinnedMesh(GEO[i],this.mat);this.g.add(this.m);this.g.updateMatrixWorld(true);this.m.bind(new T.Skeleton(bones),new T.Matrix4());this.m.boundingSphere=GEO[i].boundingSphere;this.b=bones;this.m.frustumCulled=true;
    this.p=Array.from({length:17},()=>[0,0,0]);this.hy=.95;this.t=Math.random()*50;this.ph=Math.random()*6;this.pose='stand';this.look=null;this.talk=0;this.sip=0;this.lean=Math.random();this.scale=1;this.g.scale.setScalar(this.scale);this.hx=0;this.hz=0;}
  // procedural acting: targets per joint, eased every frame
  update(dt,speed=0){this.t+=dt;const t=this.t,s=this.ph,R=Array.from({length:17},()=>[0,0,0]);let hy=.95;const S=Math.sin;
    if(this.pose==='walk'){this.wp=(this.wp||0)+dt*speed*4.35;const w=this.wp,a=S(w),c=Math.cos(w);R[B.thL][0]=-a*.52-.06;R[B.thR][0]=a*.52-.06;R[B.shL][0]=.12+Math.max(0,c)*.95;R[B.shR][0]=.12+Math.max(0,-c)*.95;R[B.ftL][0]=-.10+a*.22;R[B.ftR][0]=-.10-a*.22;R[B.uaL][0]=a*.42;R[B.uaR][0]=-a*.42;R[B.faL][0]=-.35-Math.max(0,-a)*.25;R[B.faR][0]=-.35-Math.max(0,a)*.25;R[B.uaL][2]=.06;R[B.uaR][2]=-.06;R[B.hips][1]=a*.08;R[B.hips][2]=c*.03;R[B.chest][1]=-a*.14;R[B.spine][0]=.04;hy=.935-Math.abs(a)*.022;}
    else if(this.pose==='sit'){const st=this.stool;hy=(this.seatH??.475)/this.scale+.105;R[B.thL]=[-1.50+(st?.32:0),.13,0];R[B.thR]=[-1.50+(st?.30:0),-.15,0];R[B.shL][0]=st?1.12:1.50+.05*S(s);R[B.shR][0]=st?1.18:1.42+.05*S(s+2);R[B.ftL][0]=.05;R[B.ftR][0]=.05;const l=this.lean;R[B.hips][0]=-.04+.10*l;R[B.spine][0]=.06+.10*l;R[B.chest][0]=.05+.06*l;
      const high=st?.18:0;R[B.uaL]=[-.80-.1*l-high,0,.10];R[B.faL]=[-.76+.12*l,-.45,0];R[B.uaR]=[-.78-.1*l-high,0,-.12];R[B.faR]=[-.76+.12*l,.45,0];R[B.haL]=[0,0,-.2];R[B.haR]=[0,0,.2];
      if(this.seatH===.45){R[B.uaL]=[-.40,0,.09];R[B.faL]=[-.80,-.38,0];R[B.uaR]=[-.38,0,-.10];R[B.faR]=[-.84,.40,0];}
      if(this.work){R[B.uaL]=[-.66-high,.10,.02];R[B.uaR]=[-.66-high,-.10,-.02];R[B.faL]=[-.98,-.42,0];R[B.faR]=[-.98,.42,0];const ty=S(t*.7+s)>-.35?1:0;R[B.haL][0]=.10*S(t*13+s)*ty;R[B.haR][0]=.10*S(t*11.3)*ty;R[B.head][0]+=.17;}
      else if(l>.72&&!this.drink){R[B.faR]=[-2.05,.15,0];R[B.uaR]=[-.95-high,.12,-.05];R[B.haR]=[-.2,0,.1];R[B.neck][2]=-.06;}
      if(this.sip>0){const k=Math.min(1,Math.min(this.sip,2.6-this.sip)*1.8);R[B.uaR]=[-.72-.28*k,.12*k,-.10];R[B.faR]=[-1.05-1.0*k,.50-.35*k,0];R[B.head][0]-=.10*k;this.sip-=dt;}}
    else{R[B.uaL]=[.05,0,.05];R[B.uaR]=[.05,0,-.05];R[B.faL][0]=-.22;R[B.faR][0]=-.22;const w=(this.lean>.5?1:-1)*(.8+.2*S(t*.23+s));R[B.hips][2]=.055*w;R[B.spine][2]=-.05*w;R[B.chest][2]=-.035*w;R[B.neck][2]=.03*w;R[B.thL]=[w>0?-.02:-.20,w>0?0:.12,-.055*w];R[B.thR]=[w>0?-.20:-.02,w>0?-.12:0,-.055*w];R[w>0?B.shR:B.shL][0]=.30;R[w>0?B.ftR:B.ftL][0]=-.08;R[B.faL][0]=-.30;R[B.faR][0]=-.24;hy=.944;}
    const br=S(t*1.35+s);R[B.chest][0]+=.014*br;R[B.uaL][2]+=.008*br;R[B.uaR][2]-=.008*br;R[B.neck][0]+=.03*S(t*.37+s);R[B.head][1]+=.16*S(t*.23+s*2)*S(t*.11);R[B.head][0]+=.03*S(t*.31+s);
    if(this.talk>0){this.talk-=dt;R[B.head][0]+=.055*S(t*7.3)*S(t*2.1);R[B.head][2]+=.05*S(t*3.1);R[B.faL][0]-=.22+.22*S(t*3.4);R[B.haL][0]+=.25*S(t*4.2);R[B.chest][1]+=.05*S(t*1.9);}
    if(this.look){const yaw=this.g.rotation.y,dx=this.look.x-this.g.position.x,dz=this.look.z-this.g.position.z;let a=Math.atan2(dx,dz)-yaw;a=Math.atan2(S(a),Math.cos(a));if(Math.abs(a)<2.1){a=Math.max(-1.15,Math.min(1.15,a));const e=Math.atan2(this.g.position.y+hy+.7-this.look.y,Math.hypot(dx,dz));R[B.neck][1]+=a*.35;R[B.head][1]=a*.55;R[B.chest][1]+=a*.10;R[B.head][0]+=Math.max(-.4,Math.min(.4,e))*.8-(this.pose==='sit'?.10:0);}}
    const k=this.pose==='walk'?14:5.5;for(let i=0;i<17;i++){const p=this.p[i];for(let e=0;e<3;e++)p[e]=damp(p[e],R[i][e],k,dt);this.b[i].rotation.set(p[0],p[1],p[2],'YXZ');}this.hy=damp(this.hy,hy,6,dt);this.b[0].position.y=this.hy;}
  detail(near){const g=near?GEO[this.i]:GEO[this.i].far;if(this.m.geometry!==g)this.m.geometry=g;}
  dispose(){this.mat.dispose();this.m.skeleton.dispose();}
}
