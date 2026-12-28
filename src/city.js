import * as T from 'three';
import {NOISE,HAZE} from './glsl.js';
let seed=7;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},RR=(a,b)=>a+(b-a)*R(),pick=a=>a[Math.floor(R()*a.length)];
const GROUND=-240;
export const uT={value:0};
const U=()=>({uT});

// ---- tower prototypes: stacked tiers in unit space (x,z -.5...5, y 0..1)
function proto(tiers){
  const P=[],N=[],I=[];
  const ring=(n,w,d,y,rot)=>{const a=[];for(let i=0;i<n;i++){if(n===4){const c=[[-1,-1],[1,-1],[1,1],[-1,1]][i];a.push([c[0]*w/2,y,c[1]*d/2]);}
    else{const t=i/n*Math.PI*2+rot;a.push([Math.cos(t)*w/2,y,Math.sin(t)*d/2]);}}return a;};
  const quad=(a,b,c,d)=>{const i=P.length/3,u=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),v=new T.Vector3(d[0]-a[0],d[1]-a[1],d[2]-a[2]),n=v.cross(u).normalize();
    for(const p of [a,b,c,d]){P.push(...p);N.push(n.x,n.y,n.z);}I.push(i,i+2,i+1,i,i+3,i+2);};
  for(const [n,w0,d0,w1,d1,y0,y1] of tiers){const a=ring(n,w0,d0,y0,.4),b=ring(n,w1,d1,y1,.4);
    for(let i=0;i<n;i++){const j=(i+1)%n;quad(a[i],a[j],b[j],b[i]);}
    const k=P.length/3;for(const p of b){P.push(...p);N.push(0,1,0);}for(let i=1;i<n-1;i++)I.push(k,k+i+1,k+i);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);return g;
}
const PROTOS=[
  [[4,1,1,1,1,0,.72],[4,.82,.82,.82,.82,.72,.88],[4,.58,.58,.58,.58,.88,.95],[4,.34,.34,.3,.3,.95,1],[4,.03,.03,.01,.01,1,1.16]],
  [[4,1,.7,1,.7,0,.93],[4,.7,.5,.7,.5,.93,1],[4,.04,.04,.02,.02,1,1.1],[4,.03,.03,.02,.02,1,1.07]],
  [[4,1,1,.9,.9,0,.5],[4,.78,.78,.72,.72,.5,.74],[4,.55,.55,.5,.5,.74,.88],[12,.36,.36,.3,.3,.88,.95],[12,.2,.2,.02,.02,.95,1.12],[4,.015,.015,.01,.01,1.12,1.3]],
  [[16,1,1,1,1,0,.9],[16,1.08,1.08,1.08,1.08,.9,.93],[16,.8,.8,.6,.6,.93,1]],
  [[4,.46,1,.46,1,0,1],[4,1,.44,1,.44,0,.86],[4,.03,.03,.02,.02,1,1.12]],
  [[4,1,1,.62,.62,0,.96],[4,.3,.3,.25,.25,.96,1],[4,.02,.02,.01,.01,1,1.2]],
  [[6,1,1,.86,.86,0,.8],[6,.9,.9,.9,.9,.8,.83],[6,.7,.7,.5,.5,.83,1],[4,.03,.03,.01,.01,1,1.14]],
];
const towerMat=()=>new T.ShaderMaterial({uniforms:U(),vertexShader:`
  attribute vec4 aS;varying vec3 vP,vN,vW,vL;varying vec4 vS;varying float vTop;
  void main(){vec3 s=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  vP=position*s;vL=position;vN=normal;vS=aS;vTop=s.y;vec4 w=instanceMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying vec3 vP,vN,vW,vL;varying vec4 vS;varying float vTop;${NOISE}${HAZE}
  void main(){
    vec3 d=vW-cameraPosition;float D=length(d);d/=D;float seed=vS.x;
    vec3 an=abs(vN);float u=an.x>an.z?vP.z:vP.x;float v=vP.y;
    vec2 cs=vec2(mix(.85,2.1,vS.y*vS.y),mix(1.9,2.7,h11(seed*3.1)));
    vec2 q=vec2(u+200.,v)/cs,id=floor(q),f=fract(q),w=fwidth(q);
    float aa=clamp(max(w.x,w.y)*1.1,0.,1.);
    float fl=h21(vec2(id.y,seed*91.)),r=h21(id+seed*71.),r2=h21(id*1.7+seed*13.);
    float blk=smoothstep(.35,.65,vn(id*vec2(.13,.09)+seed*37.));
    float p=vS.z*(.25+.9*blk)*(.4+.9*fl);
    float room=h21(floor(id/vec2(3.+floor(vS.y*4.),1.))+seed*29.);float lit=step(1.-p,mix(r,room,.72))*(.06+.3*r2+2.6*pow(r2,7.));
    lit*=.7+.6*vn(vec2(u,v)*3.);
    vec2 e=smoothstep(vec2(.10,.18)-w,vec2(.10,.18)+w,f)*smoothstep(vec2(.90,.80)+w,vec2(.90,.80)-w,f);
    float win=mix(lit*e.x*e.y,p*.17,smoothstep(.35,1.,aa));
    vec3 cool=mix(vec3(.20,.62,1.),vec3(.72,.90,1.),r2);
    float hr=h21(id*.37+seed);vec3 col=cool;
    col=mix(col,vec3(1.,.62,.28),step(.90,hr+vS.w*.25));
    col=mix(col,vec3(.95,.16,.55),step(.975,hr)*(1.-aa));
    col=mix(col,vec3(.40,.75,1.),aa*.6);
    float side=1.-an.y;
    vec3 c=vec3(.006,.012,.026)*(.6+.8*vn(vP.xy*.12+seed*9.));
    // panel joints and mullions on near towers
    c*=.6+.5*smoothstep(.02,.1,abs(fract(q.x*.25)-.5));
    c+=vec3(.012,.055,.17)*(.35+.65*max(0.,-vN.y*.5+.5))*exp(-(vW.y+240.)*.008)*2.2;
    c+=vec3(.010,.028,.075)*pow(1.-abs(dot(vN,d)),3.);
    c+=win*col*side*1.25;
    // LED spines and crown lights
    float st=fract(seed*57.3);
    if(st>.55){float g=abs(fract(u/(vTop*.09+6.)+.5)-.5)*(vTop*.09+6.);float ln=smoothstep(.55+fwidth(u),.15,g)*side;
      ln*=mix(1.,.35,smoothstep(.0,4.,fwidth(u)));c+=ln*mix(vec3(.22,.65,1.),vec3(.55,.30,1.),step(.86,st))*(.9+.5*sin(v*.05-uT*.5+seed*40.))*1.5;}
    float cr=smoothstep(.90,.985,vL.y)*step(.38,fract(seed*23.7));
    float louv=smoothstep(.25,.45,abs(fract(u*.55)-.5))*(.35+.65*smoothstep(.2,.4,abs(fract(v*.4)-.5)));c+=cr*side*louv*mix(vec3(.08,.55,1.),vec3(.35,.62,1.),fract(seed*11.))*1.1;
    if(vL.y>1.02)c+=vec3(.25,.7,1.)*.5+vec3(3.,.12,.08)*step(1.09,vL.y)*step(.5,fract(uT*.4+seed*5.));
    float F=hazeAmt(D,vW.y);vec3 h=hazeCol(d);F=clamp(F+.10*smoothstep(.35,.7,fbm(vW.xz*.004+vec2(vW.y*.011,uT*.01))),0.,1.);
    // light bleeds through the mist before it disappears
    c=mix(c,h,F)+win*col*side*.12*(1.-F);
    gl_FragColor=vec4(c,1.);}`});

function signAtlas(){
  const c=document.createElement('canvas');c.width=2048;c.height=2048;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,2048,2048);
  const V=['夜雨珈琲電脳街','霓虹未来都市','機械人整備所','雲上茶館','二十四時営業','光合成研究','記憶交換所','天空鉄道'];
  x.textAlign='center';x.textBaseline='middle';
  V.forEach((s,i)=>{const X=i*256,n=s.length,h=1400/n;x.strokeStyle='#fff';x.lineWidth=6;x.globalAlpha=.55;x.strokeRect(X+22,14,212,1372);x.globalAlpha=1;
    [...s].forEach((ch,j)=>{x.font=`700 ${Math.min(190,h*.86)}px "Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif`;x.shadowColor='#fff';x.shadowBlur=16;x.fillStyle='#fff';x.fillText(ch,X+128,h*(j+.5));});});
  x.shadowBlur=8;['薄明喫茶','電脳酒場','ネオン街','夜光電機','無限充電','星空旅館'].forEach((s,i)=>{const X=(i%3)*682,Y=1424+(i>>1>>0)*0+Math.floor(i/3)*312;x.font='700 130px "Avenir Next","Hiragino Sans",sans-serif';
    x.strokeRect(X+14,Y+14,654,284);x.fillText(s,X+341,Y+160,600);});
  const t=new T.CanvasTexture(c);t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8;return t;
}
const quadG=()=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));g.setIndex([0,1,2,0,2,3]);return g;};
const inst=(g,n,a,k)=>g.setAttribute(n,new T.InstancedBufferAttribute(new Float32Array(a),k));
const add=(o)=>({transparent:true,depthWrite:false,blending:T.AdditiveBlending,...o});

export function buildCity(){
  const G=new T.Group(),towers=[],cells=new Set();
  // hand-placed heroes so the terrace view has a composition
  const hero=[[-196,-150,36,36,340,1],[-112,-250,30,30,370,2],[-250,-330,46,46,430,0],[-60,-330,38,38,460,2],[-330,-160,44,40,380,5],[-140,-420,50,44,520,0],[-20,-236,28,24,325,4],[-215,-20,40,40,300,3],[-205,110,38,38,350,1],[60,-260,40,40,400,0],[150,-210,46,40,360,6],[-420,-420,70,70,600,2]];
  for(const [x,z,w,d,h,p] of hero)towers.push({x,z,w,d,h,p,hero:1});
  let tries=0;while(towers.length<1250&&tries++<9000){
    const a=RR(Math.PI*.60,Math.PI*1.93),r=118+2100*Math.pow(R(),1.6),x=Math.cos(a)*r,z=Math.sin(a)*r;
    if(x>-52&&x<30&&z>-75)continue; if(Math.abs(z+84)<26&&r<900)continue; if(Math.abs(x+44)<20)continue;
    const cs=r<350?44:r<900?52:70,k=Math.round(x/cs)+','+Math.round(z/cs)+','+(r<350?0:r<900?1:2);if(cells.has(k))continue;cells.add(k);
    if(hero.some(h=>Math.hypot(h[0]-x,h[1]-z)<h[2]*1.1))continue;
    const top=r<190?RR(-160,-30):r<420?RR(-150,70)*(R()<.8?1:1.5):RR(-90,190)*(R()<.85?1:1.6);
    const w=RR(17,36)*(1+r/2400);towers.push({x,z,w,d:w*RR(.7,1.2),h:Math.max(50,top-GROUND),p:Math.floor(R()*PROTOS.length)});
  }
  // the opened corner looks south too, so the city carries on round that side
  {let n=0;for(let t=0;t<900&&n<170;t++){const a=RR(Math.PI*.30,Math.PI*.62),r=125+1900*Math.pow(R(),1.5),x=Math.cos(a)*r,z=Math.sin(a)*r;const cs=r<350?46:r<900?56:74,k='s'+Math.round(x/cs)+','+Math.round(z/cs);if(cells.has(k)||hero.some(h=>Math.hypot(h[0]-x,h[1]-z)<h[2]*1.1))continue;cells.add(k);const top=r<190?RR(-120,-20):r<420?RR(-120,90):RR(-60,200),w=RR(18,36)*(1+r/2400);towers.push({x,z,w,d:w*RR(.7,1.2),h:Math.max(50,top-GROUND),p:Math.floor(R()*PROTOS.length)});n++;}}
  // and the lounge downstairs has glass to the east
  {let n=0;for(let t=0;t<900&&n<170;t++){const a=RR(-Math.PI*.08,Math.PI*.31),r=125+1900*Math.pow(R(),1.5),x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(z+84)<26&&r<900)continue;const cs=r<350?46:r<900?56:74,k='s'+Math.round(x/cs)+','+Math.round(z/cs);if(cells.has(k)||hero.some(h=>Math.hypot(h[0]-x,h[1]-z)<h[2]*1.1))continue;cells.add(k);const top=r<190?RR(-120,-20):r<420?RR(-120,90):RR(-60,200),w=RR(18,36)*(1+r/2400);towers.push({x,z,w,d:w*RR(.7,1.2),h:Math.max(50,top-GROUND),p:Math.floor(R()*PROTOS.length)});n++;}}
  const mat=towerMat();
  PROTOS.forEach((p,i)=>{const L=towers.filter(t=>t.p===i);const g=proto(p),m=new T.InstancedMesh(g,mat,L.length),s=[];const M=new T.Matrix4(),q=new T.Quaternion(),Y=new T.Vector3(0,1,0);
    L.forEach((t,j)=>{t.rot=R()<.7?0:RR(-.5,.5);q.setFromAxisAngle(Y,t.rot);M.compose(new T.Vector3(t.x,GROUND,t.z),q,new T.Vector3(t.w,t.h,t.d));m.setMatrixAt(j,M);s.push(R(),R(),t.hero?.6:RR(.12,.5),R()<.12?.5:0);});
    g.setAttribute('aS',new T.InstancedBufferAttribute(new Float32Array(s),4));m.frustumCulled=false;G.add(m);});

  // ---- signs and their halos in the mist
  const P=[],X=[],S=[],C=[],V=[],HP=[],HC=[];
  const cols=[[.45,.75,1.3],[.45,.75,1.3],[.2,.9,1.3],[1.4,.2,.35],[1.3,.25,.8],[1.3,.6,.2],[.2,1.1,.9]];
  const sign=(x,y,z,yaw,w,h,uv,c,k=1)=>{P.push(x,y,z);X.push(Math.cos(yaw),-Math.sin(yaw));S.push(w,h);V.push(...uv);C.push(c[0]*k,c[1]*k,c[2]*k);
    HP.push(x,y,z,Math.max(w,h)*(h>w?1.35:1.7));HC.push(c[0]*.16*k,c[1]*.16*k,c[2]*.16*k);};
  const vert=i=>[i/8,1-1400/2048,1/8,1400/2048],hor=i=>[(i%3)*682/2048,1-(1424+(i/3|0)*312+312)/2048,682/2048,312/2048];
  sign(-176,14,-134,.90,13,76,vert(0),[.5,.78,1.4],1.25);
  sign(-104,40,-232,.42,8,54,vert(1),[.3,.8,1.3],1.2);
  for(const t of towers){const r=Math.hypot(t.x,t.z);if(r>760||R()>(r<350?.85:.5)||t.hero&&R()<.4)continue;
    const n=r<300?2:1;for(let i=0;i<n;i++){const fx=Math.abs(t.x)>Math.abs(t.z),sx=fx?-Math.sign(t.x)*(t.w/2+.8):RR(-.3,.3)*t.w,sz=fx?RR(-.3,.3)*t.d:-Math.sign(t.z)*(t.d/2+.8);
      if(t.rot)continue;const yaw=fx?(t.x<0?Math.PI/2:-Math.PI/2):(t.z<0?0:Math.PI);const c=pick(cols),top=GROUND+t.h;
      if(R()<.55){const h=RR(18,46);sign(t.x+sx,top-h*.6-RR(2,30),t.z+sz,yaw,h*.16,h,vert(Math.floor(R()*8)),c,RR(.7,1.5));}
      else{const w=RR(10,24);sign(t.x+sx,top-RR(6,60),t.z+sz,yaw,w,w*.45,hor(Math.floor(R()*6)),c,RR(.7,1.5));}}}
  const sg=quadG();inst(sg,'iP',P,3);inst(sg,'iX',X,2);inst(sg,'iS',S,2);inst(sg,'iV',V,4);inst(sg,'iC',C,3);sg.instanceCount=P.length/3;
  const sm=new T.Mesh(sg,new T.ShaderMaterial({uniforms:{uT,t:{value:signAtlas()}},side:T.DoubleSide,vertexShader:`attribute vec3 iP,iC;attribute vec2 iX,iS;attribute vec4 iV;varying vec2 vU;varying vec3 vC,vW;varying float vR;
    void main(){vec2 p=position.xy;vU=iV.xy+(p+.5)*iV.zw;vC=iC;vR=fract(iP.x*7.3+iP.z);vW=iP+vec3(iX.x,0,iX.y)*p.x*iS.x+vec3(0,p.y*iS.y,0);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
    fragmentShader:`uniform sampler2D t;varying vec2 vU;varying vec3 vC,vW;varying float vR;${NOISE}${HAZE}void main(){vec3 d=vW-cameraPosition;float D=length(d);float a=texture2D(t,vU).r;
    float fl=vR>.86?step(.18,vn(vec2(uT*9.,vR*90.))):1.;vec3 c=vC*(a*3.2+.07)*fl;c=mix(c,hazeCol(d/D),hazeAmt(D,vW.y)*.72);gl_FragColor=vec4(c,1.);}`}));sm.frustumCulled=false;G.add(sm);
  // loose window/holo halos
  for(let i=0;i<240;i++){const t=pick(towers),r=Math.hypot(t.x,t.z);if(r<90||r>1100)continue;const c=pick(cols);HP.push(t.x,GROUND+t.h*RR(.5,1.02),t.z,RR(25,80)*(1+r/900));HC.push(c[0]*.05,c[1]*.05,c[2]*.05);}
  // light wells rising out of the streets
  for(let i=0;i<150;i++){const a=RR(Math.PI*.6,Math.PI*1.9),r=RR(60,900);HP.push(Math.cos(a)*r,GROUND+RR(0,70),Math.sin(a)*r,RR(90,230));const m=R()<.14?[.09,.02,.07]:[.02,.075,.19];HC.push(m[0]*.6,m[1]*.6,m[2]*.6);}
  const hg=quadG();inst(hg,'iP',HP,4);inst(hg,'iC',HC,3);hg.instanceCount=HP.length/4;
  const hm=new T.Mesh(hg,new T.ShaderMaterial(add({uniforms:U(),vertexShader:`attribute vec4 iP;attribute vec3 iC;varying vec2 vU;varying vec3 vC;void main(){vU=position.xy*2.;vec4 m=viewMatrix*vec4(iP.xyz,1.);float D=length(m.xyz);vC=iC*exp(-D*.0012)*smoothstep(30.,90.,D);m.xy+=position.xy*iP.w;gl_Position=projectionMatrix*m;}`,
    fragmentShader:`varying vec2 vU;varying vec3 vC;void main(){float r=dot(vU,vU);float a=max(0.,exp(-r*4.)-.018);gl_FragColor=vec4(vC*a,1.);}`})));hm.frustumCulled=false;hm.renderOrder=3;G.add(hm);

  // ---- ground: streets far below
  const gr=new T.Mesh(new T.PlaneGeometry(6000,6000).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:U(),vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`varying vec3 vW;${NOISE}${HAZE}float st(vec2 p,float s){vec2 g=abs(fract(p/s)-.5)*s;float car=step(.55,h21(floor(vec2(p.x+uT*14.*(g.y<4.?1.:-1.),p.y)/vec2(7.,5.))));float car2=step(.55,h21(floor(vec2(p.x,p.y+uT*14.)/vec2(5.,7.))));
    return smoothstep(11.,3.,s*.5-g.y)*(.4+car)+smoothstep(11.,3.,s*.5-g.x)*(.4+car2);}
    void main(){vec3 d=vW-cameraPosition;float D=length(d);d/=D;float s=st(vW.xz,88.);vec3 c=mix(vec3(.12,.42,1.),vec3(1.,.55,.3),step(.72,vn(vW.xz*.012)))*s*1.6+vec3(.01,.03,.09);
    c=mix(c,hazeCol(d),hazeAmt(D,-240.));gl_FragColor=vec4(c,1.);}`}));gr.position.y=GROUND;gr.frustumCulled=false;G.add(gr);

  // ---- sky
  const sky=new T.Mesh(new T.SphereGeometry(3200,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U(),vertexShader:`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
    fragmentShader:`varying vec3 vD;${NOISE}${HAZE}void main(){gl_FragColor=vec4(hazeCol(normalize(vD)),1.);}`}));sky.renderOrder=-1;sky.frustumCulled=false;G.add(sky);

  // ---- drifting mist banks between the towers
  const MP=[];for(let i=0;i<26;i++){const a=RR(Math.PI*.62,Math.PI*1.85),r=110+900*Math.pow(R(),1.3);MP.push(Math.cos(a)*r,RR(-150,30),Math.sin(a)*r,RR(180,420)*(1+r/1200));}
  const mg=quadG();inst(mg,'iP',MP,4);mg.instanceCount=MP.length/4;
  const mm=new T.Mesh(mg,new T.ShaderMaterial(add({blending:T.NormalBlending,uniforms:U(),vertexShader:`attribute vec4 iP;varying vec2 vU;varying float vI;varying vec3 vW;void main(){vU=position.xy*2.;vI=iP.x;vec4 m=viewMatrix*vec4(iP.xyz,1.);m.xy+=position.xy*vec2(iP.w,iP.w*.42);vW=iP.xyz;gl_Position=projectionMatrix*m;}`,
    fragmentShader:`varying vec2 vU;varying float vI;varying vec3 vW;${NOISE}${HAZE}void main(){float e=max(0.,1.-dot(vU,vU));float n=fbm(vU*vec2(2.2,1.3)+vec2(vI+uT*.012,vI*.3));float a=e*e*smoothstep(.32,.75,n)*.55;gl_FragColor=vec4(hazeCol(normalize(vW-cameraPosition))*1.25+vec3(.004,.02,.06),a);}`})));mm.frustumCulled=false;mm.renderOrder=2;G.add(mm);

  // ---- flying traffic
  const A=[],B=[],CC=[];for(let l=0;l<20;l++){const z=l%2,y=RR(-120,45),o=RR(75,520)*-1,rev=R()<.5?-1:1,sp=RR(.012,.03)*rev,n=24;const col=rev>0?[1.6,1.3,.9]:[1.8,.25,.18];
    for(let i=0;i<n;i++){A.push(z?-900:o+RR(-3,3),y+RR(-1.5,1.5),z?o+RR(-3,3):900,sp);B.push(z?1500:0,0,z?0:-1800,R());const c=R()<.2?[.4,.9,1.8]:col;CC.push(...c);}}
  const tg=quadG();inst(tg,'iA',A,4);inst(tg,'iB',B,4);inst(tg,'iC',CC,3);tg.instanceCount=A.length/4;
  const tm=new T.Mesh(tg,new T.ShaderMaterial(add({uniforms:U(),vertexShader:`uniform float uT;attribute vec4 iA,iB;attribute vec3 iC;varying vec2 vU;varying vec3 vC;void main(){vU=position.xy*2.;vec3 p=iA.xyz+iB.xyz*fract(iB.w+uT*iA.w);vec3 d=normalize(iB.xyz);vec4 m=viewMatrix*vec4(p,1.);float D=length(m.xyz);
    vec3 dv=normalize((viewMatrix*vec4(d,0.)).xyz);vec3 s=normalize(cross(dv,normalize(m.xyz)));float w=.55+D*.0028;m.xyz+=dv*position.x*(5.+w*1.6)+s*position.y*w*1.6;vC=iC*exp(-D*.0021);gl_Position=projectionMatrix*m;}`,
    fragmentShader:`varying vec2 vU;varying vec3 vC;void main(){float r=dot(vU,vU);gl_FragColor=vec4(vC*(exp(-r*5.)-.007)*2.2,1.);}`})));tm.frustumCulled=false;tm.renderOrder=3;G.add(tm);

  const trains=buildTrains(G);
  const rain=buildRain();G.add(rain);
  G.userData={trains,rain,towers};
  return G;
}

// ---- sky trains
function buildTrains(G){
  const mat=k=>new T.ShaderMaterial({uniforms:{uT,uOn:{value:k}},vertexShader:`varying vec3 vP,vN,vW;void main(){vP=position;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`uniform float uOn;varying vec3 vP,vN,vW;${NOISE}${HAZE}void main(){vec3 d=vW-cameraPosition;float D=length(d);d/=D;vec3 c=vec3(.015,.022,.04);vec3 r=reflect(d,vN);c+=hazeCol(r)*(.25+.9*pow(1.-abs(dot(vN,d)),4.));
    if(uOn>.5){float side=step(.45,abs(normalize(vP*vec3(1,1,0)).x));float a=smoothstep(.12,.17,vP.y)*smoothstep(.98,.92,vP.y)*side;float x=vP.z/1.55,f=fract(x);a*=smoothstep(.06,.10,f)*smoothstep(.94,.90,f);
      float id=floor(x);float person=smoothstep(.17,.13,length((vec2(f,vP.y)-vec2(.3+.4*h11(id),.52))*vec2(1.5,1.)))+smoothstep(.26,.22,abs(f-(.3+.4*h11(id))))*step(vP.y,.4);person*=step(.4,h11(id+3.));
      vec3 w=mix(vec3(1.5,1.15,.75),vec3(.6,1.2,1.7),step(.75,h11(floor(vP.z/17.)+2.)));c=mix(c,w*(1.1-.85*clamp(person,0.,1.))*(.75+.4*vP.y),a);
      c+=vec3(.15,.75,1.8)*2.*smoothstep(.05,.02,abs(vP.y+.22))*side;c+=vec3(1.8,.2,.5)*smoothstep(.03,.01,abs(vP.y+.42))*side;}
    else{c+=vec3(.12,.5,1.3)*1.5*smoothstep(.94,.99,abs(vP.x))*step(0.,vP.y)*(.6+.4*sin(vP.z*.12-uT*5.));}
    c=mix(c,hazeCol(d),hazeAmt(D,vW.y));gl_FragColor=vec4(c,1.);}`});
  const body=()=>{const sec=[],n=28;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);sec.push([Math.sign(c)*Math.pow(Math.abs(c),.55)*1.45,Math.sign(s)*Math.pow(Math.abs(s),.6)*1.55+.15]);}
    const P=[],I=[];let base=0;for(let k=0;k<7;k++){const L=16.6,z0=-k*17.4;const prof=[];const nose=k===0,tail=k===6;
      const st=[];if(nose)for(let j=0;j<=8;j++){const t=j/8;st.push([z0+7*(1-t),Math.sin(t*Math.PI/2)*.93+.03]);}else st.push([z0,.84],[z0-.35,.97]);st.push([z0-1,1],[z0-L+1,1]);if(tail)for(let j=8;j>=0;j--){const t=j/8;st.push([z0-L-7*(1-t),Math.sin(t*Math.PI/2)*.93+.03]);}else st.push([z0-L+.35,.97],[z0-L,.84]);
      st.forEach(([z,s],r)=>{for(const p of sec)P.push(p[0]*s,(p[1]+.6)*s-.6,z);if(r)for(let i=0;i<n;i++){const a=base+(r-1)*n+i,b=base+(r-1)*n+(i+1)%n;I.push(a,a+n,b,b,a+n,b+n);}});base+=st.length*n;}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g;};
  const bg=body(),bm=mat(1);bm.side=T.DoubleSide;const rm=mat(0);
  const glow=(c,s)=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial(add({uniforms:{c:{value:new T.Vector3(...c)},s:{value:s}},vertexShader:`uniform float s;varying vec2 vU;void main(){vU=position.xy*2.;vec4 m=modelViewMatrix*vec4(0,0,0,1);m.xy+=position.xy*s;gl_Position=projectionMatrix*m;}`,fragmentShader:`uniform vec3 c;varying vec2 vU;void main(){float r=length(vU);gl_FragColor=vec4(c*(max(0.,exp(-r*r*26.)*2.+exp(-r*4.5)*.35-.012)),1.);}`})));m.frustumCulled=false;m.renderOrder=4;return m;};
  const lines=[{p:[-50,-5.5,0],yaw:0,v:46,period:27,off:6},{p:[-55,-11,0],yaw:Math.PI,v:42,period:34,off:19},{p:[0,6,-84],yaw:Math.PI/2,v:50,period:31,off:13}];
  const out=[];
  for(const l of lines){const g=new T.Group();g.position.set(...l.p);g.rotation.y=l.yaw;G.add(g);
    const rail=new T.Mesh(new T.BoxGeometry(2,.9,1500,1,1,1).translate(0,-2.1,0),rm);g.add(rail);
    const cable=new T.Mesh(new T.CylinderGeometry(1.1,1.5,235,14).translate(0,-120,0),rm);for(let i=-4;i<=4;i++){const c=cable.clone();c.position.z=i*130+66;g.add(c);}
    const t=new T.Group();t.add(new T.Mesh(bg,bm));const h=glow([2.2,2.7,3.2],26);h.position.set(0,-.1,7.4);t.add(h);const e=glow([2.6,.25,.2],14);e.position.set(0,-.1,-129);t.add(e);t.traverse(o=>o.frustumCulled=false);g.add(t);
    out.push({t,g,...l,near:0,z:-9999});}
  return {list:out,update(time,cam){let pulse=0;const w=new T.Vector3();for(const l of out){const ph=(time+l.off)%l.period,z=(ph-7)*l.v;l.t.visible=z<620;l.t.position.z=z;l.z=z;w.set(0,0,z-50);l.g.localToWorld(w);const d=w.distanceTo(cam);l.dist=d;l.world=w.clone();pulse+=Math.exp(-Math.pow(d/52,2));}return pulse;}};
}

// ---- rain: long streaks plus slow glowing droplets, never under the roof
function buildRain(){
  const n=5200,g=quadG(),A=[];for(let i=0;i<n;i++)A.push(R(),R(),R(),i<n*.8?R()*.5:1+R());inst(g,'iA',A,4);g.instanceCount=n;
  const m=new T.Mesh(g,new T.ShaderMaterial(add({uniforms:{uT,uRain:{value:1}},vertexShader:`uniform float uT,uRain;attribute vec4 iA;varying vec2 vU;varying float vA;
   void main(){bool drop=iA.w>=1.;float r=fract(iA.w*7.7);vec3 B=drop?vec3(46.,30.,46.):vec3(38.,26.,38.);float v=drop?1.3+r*1.6:15.+r*7.;vec3 vel=vec3(drop?-.5+sin(uT*.3+iA.x*40.)*.3:-1.6,-v,drop?.4:.9);
   vec3 p=iA.xyz*B+vel*uT;p=mod(p-cameraPosition,B)-B*.5+cameraPosition;
   bool cover=(p.x>-5.75&&p.z>-13.6&&p.y<3.7&&(p.z<7.4&&(p.y>-.4||p.x<15.3)||p.x>-.2&&p.z<12.7&&p.x<(p.z<9.7?13.8:11.6)))||p.y<-3.6&&p.z>-14.6&&p.z<-13.&&p.x>2.2&&p.x<10.6||(length(p.xz-vec2(-3.85,-23.9))<1.6&&p.y<2.3);bool in2=p.x>-5.4&&p.y>3.5&&p.z>-13.6&&(p.z<7.2||p.x>-.2&&p.z<12.7&&p.x<11.6);vec4 c=viewMatrix*vec4(p,1.);float D=length(c.xyz);
   vec3 dv=normalize((viewMatrix*vec4(vel,0.)).xyz),s=normalize(cross(dv,normalize(c.xyz)));vU=position.xy*2.;
   float w=drop?.018+D*.0013:.0045+D*.00062,l=drop?w:.55;c.xyz+=s*position.x*w+dv*position.y*l;
   vA=(cover||in2||D<1.2)?0.:(drop?1.5:.62)*smoothstep(24.,9.,D)*(.8+1.2*r)*uRain;gl_Position=vA<=0.?vec4(2.,2.,2.,1.):projectionMatrix*c;}`,
   fragmentShader:`varying vec2 vU;varying float vA;void main(){float a=exp(-vU.x*vU.x*4.)*(1.-vU.y*vU.y);gl_FragColor=vec4(vec3(.42,.70,1.1)*a*vA,1.);}`})));m.frustumCulled=false;m.renderOrder=5;return m;
}
