import * as T from 'three';
import {NOISE,HAZE} from './glsl.js';
import {uT} from './city.js';
const VS=`varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
// ---------- procedural surface textures, painted on the GPU: r tint, g roughness, ba normal
export function makeTextures(r){
  const cam=new T.Camera(),sc=new T.Scene(),q=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)));q.frustumCulled=false;sc.add(q);
  const S=1024,tmp=new T.WebGLRenderTarget(S,S,{type:T.HalfFloatType,depthBuffer:false,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping});
  const A=new T.ShaderMaterial({uniforms:{K:{value:0}},vertexShader:VS,depthTest:false,fragmentShader:`uniform int K;varying vec2 vUv;${NOISE}
   float pn(vec2 p,vec2 b){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 a=mod(i,b),c=mod(i+1.,b);return mix(mix(h21(a),h21(vec2(c.x,a.y)),f.x),mix(h21(vec2(a.x,c.y)),h21(c),f.x),f.y);}
   float pf(vec2 u,vec2 b){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*pn(u*b+float(i)*0.,b);b*=2.;a*=.5;}return s;}
   vec2 vor(vec2 p,float b){vec2 i=floor(p),f=fract(p);float a=9.,c=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 g=vec2(x,y),o=h22(mod(i+g,b));float d=length(g+o-f);if(d<a){c=a;a=d;}else c=min(c,d);}return vec2(a,c);}
   vec3 wood(vec2 u,float s){float w=pf(u+s,vec2(3.,1.));float g=pf(u+vec2(s*.37,0.),vec2(34.,2.)),f=pf(u+s,vec2(190.,5.));float ring=.5+.5*sin((u.x*5.+w*2.2+s*9.)*6.2832);float pore=smoothstep(.62,.8,pf(u+s*.7,vec2(150.,9.)));
     return vec3(.42+.55*g*.9+.22*ring*g-.35*pore,.52+.25*f-.1*g,.5+.10*f+.12*g-.35*pore);}
   void main(){vec2 u=vUv;vec3 o=vec3(.5);
    if(K==0)o=wood(u,0.);
    else if(K==1){float n=8.,x=u.x*n,id=floor(x),off=h11(id*3.7+1.);float y=u.y*1.+off,row=floor(fract(y)*2.)+id*7.;float s=h11(row+id);vec3 w=wood(u*vec2(1.,1.)+vec2(0.,s),s);float e=min(fract(x),1.-fract(x))/n,e2=min(fract(y*2.),1.-fract(y*2.))/2.;float gap=smoothstep(.0008,.0028,min(e,e2));
      float wet=smoothstep(.45,.62,pf(u+.3,vec2(4.,4.)));float sc=smoothstep(.7,.9,pf(u,vec2(9.,200.)));o=vec3(w.x*(.55+.75*s)*mix(.25,1.,gap),mix(.24,.40,w.y)*mix(1.,.45,wet)+.12*sc+.3*(1.-gap),w.z*.45+.5*gap);}
    else if(K==2){float a=pf(u,vec2(5.)),b=pf(u+.4,vec2(26.)),c=pf(u,vec2(120.));float cr=smoothstep(.02,.0,abs(pf(u+.13,vec2(6.))-.5))*smoothstep(.5,.6,pf(u+.7,vec2(3.)));float drip=smoothstep(.55,.85,pf(u,vec2(30.,2.)));o=vec3(.35+.5*a+.35*b-.5*cr-.22*drip,.68+.2*c-.2*drip,.45+.18*a+.16*b+.09*c-.35*cr);}
    else if(K==3){float a=pf(u,vec2(3.,260.)),b=pf(u,vec2(6.)),sm=smoothstep(.5,.75,pf(u+.2,vec2(7.)));float sc=smoothstep(.86,.95,pn(u*vec2(40.,500.),vec2(40.,500.)));o=vec3(.75+.3*b-.15*sm,.30+.22*a+.25*sm-.1*sc,.5+.10*a-.10*sc);}
    else if(K==4){float n=140.;vec2 p=u*n;float w=.5+.5*sin(p.x*3.1416*2.)*sin(p.y*3.1416*2.);float th=pf(u,vec2(140.,8.))*.5+pf(u,vec2(8.,140.))*.5;o=vec3(.62+.35*w*th+.4*(pf(u,vec2(9.))-.3),.82,.35+.35*w+.3*th);}
    else if(K==5){float n=26.;vec2 p=u*vec2(n,n*1.3);float cx=fract(p.x)-.5;float yy=p.y+abs(cx)*1.1;float l=.5+.5*cos(yy*6.2832);float b=1.-pow(abs(cx)*2.,2.);float y=pf(u,vec2(200.));o=vec3(.35+.75*l*b*(.6+.7*y),.92,.15+.75*pow(max(0.,l*b),.6)+.18*y);}
    else if(K==6){vec2 v=vor(u*58.,58.);float e=smoothstep(.02,.28,v.y-v.x);float a=pf(u,vec2(5.));o=vec3(.62+.3*a+.22*e,.36+.24*a+.12*(1.-e),.3+.45*e+.2*a);}
    else if(K==7){float a=pf(u,vec2(6.)),b=pf(u,vec2(200.)),ed=smoothstep(.56,.72,pf(u+.5,vec2(14.)));float sc=smoothstep(.88,.97,pn(u*vec2(300.,14.),vec2(300.,14.)));o=vec3(.7+.35*a+.6*ed*sc-.2*ed,.42+.25*a+.2*ed,.5+.06*b+.12*a-.12*sc);}
    else if(K==8){float w=pf(u+.2,vec2(4.));float v=pow(1.-abs(2.*pf(u+w*.0,vec2(4.,6.))-1.),16.);float v2=pow(1.-abs(2.*pf(u+.4,vec2(9.,5.))-1.),22.);float sp=smoothstep(.78,.86,pn(u*260.,vec2(260.)));o=vec3(.45+.3*w+1.5*v+.7*v2+.5*sp,.17+.10*w,.5);}
    else if(K==9){vec2 p=u*vec2(8.,24.);p.x+=.5*mod(floor(p.y),2.);vec2 f=fract(p),id=mod(floor(p),vec2(8.,24.));vec2 e=min(f,1.-f)*vec2(1.,.34);float g=smoothstep(.012,.045,min(e.x,e.y));float s=h21(id);o=vec3(mix(.25,.55+.6*s+.2*pf(u,vec2(20.)),g),mix(.85,.10+.10*s,g),.25+.5*g+.10*pf(u+s,vec2(10.)));}
    else if(K==10){float n=11.,x=u.x*n;float f=fract(x);float gap=smoothstep(.02,.07,min(f,1.-f));float id=floor(x);float a=pf(u,vec2(6.)),b=pf(u,vec2(160.));float rib=.5+.5*sin(u.x*n*6.2832*7.);float wet=smoothstep(.42,.58,pf(u+.1,vec2(3.)));vec2 sq=vec2(f-.5,fract(u.y*5.)-.06);float bolt=smoothstep(.06,.045,length(sq*vec2(1.,2.2)));
      o=vec3((.55+.5*a+.2*h11(id))*mix(.3,1.,gap),mix(.44+.25*b,.07,wet)+.3*(1.-gap),mix(.0,.42+.10*rib*(1.-wet)+.07*b*(1.-wet),gap)+.10*bolt);}
    gl_FragColor=vec4(o,1.);}`});
  const B=new T.ShaderMaterial({uniforms:{t:{value:tmp.texture},k:{value:1}},vertexShader:VS,depthTest:false,fragmentShader:`uniform sampler2D t;uniform float k;varying vec2 vUv;void main(){vec2 e=vec2(1./1024.,0.);vec4 c=texture2D(t,vUv);float x=texture2D(t,vUv-e.xy).b-texture2D(t,vUv+e.xy).b,y=texture2D(t,vUv-e.yx).b-texture2D(t,vUv+e.yx).b;vec3 n=normalize(vec3(x*k,y*k,1.));gl_FragColor=vec4(clamp(c.r*.5,0.,1.),clamp(c.g,0.,1.),n.xy*.5+.5);}`});
  const k=[2.2,2.4,3.2,1.2,2.2,5,3.2,1.6,.4,3.4,3.4],out=[];
  for(let i=0;i<11;i++){A.uniforms.K.value=i;q.material=A;r.setRenderTarget(tmp);r.render(sc,cam);const rt=new T.WebGLRenderTarget(S,S,{depthBuffer:false,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:8});B.uniforms.k.value=k[i];q.material=B;r.setRenderTarget(rt);r.render(sc,cam);out.push(rt.texture);}
  r.setRenderTarget(null);return out;
}
// tex, tiles per metre, roughness lo/hi, metal, bump, colour
const M={
 floor:[1,.55,[.10,.62],0,.8,[.115,.056,.034]],deck:[10,.5,[.06,.75],.35,1,[.055,.060,.075]],ceil:[2,.5,[.5,1],0,1,[.045,.042,.048]],plaster:[2,.42,[.35,1],0,1,[.21,.135,.125]],
 wood:[0,.9,[.22,.75],0,.8,[.21,.092,.045]],lattice:[7,1.2,[.3,.8],0,.6,[.34,.09,.06]],dark:[7,1.1,[.22,.85],.65,1,[.035,.036,.045]],paint:[7,2,[.18,.65],.5,.6,[.022,.022,.032]],
 steel:[3,1,[.12,.62],1,.8,[.40,.40,.44]],chrome:[3,1.4,[.02,.20],1,.25,[.72,.73,.76]],copper:[3,1.2,[.12,.5],1,.6,[.74,.38,.22]],brass:[3,1.6,[.10,.48],1,.5,[.78,.52,.25]],rubber:[7,3,[.35,.9],0,.4,[.030,.030,.036]],
 linen:[4,1.5,[.7,1],0,.55,[.60,.53,.51],.35],knit:[5,1.6,[.8,1],0,1.3,[.52,.46,.43],.3],velvet:[4,2.2,[.55,.95],0,.5,[.62,.62,.62],.8],leather:[6,1.7,[.2,.75],0,.9,[.175,.052,.030]],
 wax:[2,3,[.25,.5],0,.12,[.80,.62,.46]],ceramic:[2,3,[.08,.3],0,.08,[.62,.62,.62]],leaf:[6,3,[.25,.6],0,.4,[.055,.13,.045]],paper:[4,3,[.6,1],0,.4,[.55,.55,.55]],bread:[2,8,[.4,.9],0,1,[.55,.30,.12]],beans:[6,9,[.2,.5],0,2,[.055,.022,.012]],
 stone:[8,.7,[.05,.4],0,.1,[.055,.050,.056]],tile:[9,1.5,[.05,.9],0,1,[.055,.15,.16]],
};
export const env={cIn:{value:null},cOut:{value:null},cBack:{value:null},cLow:{value:null},uPlane:{value:0},uCity:{value:1},uV0:{value:null},uV1:{value:null},uV2:{value:null},uVmin:{value:new T.Vector3()},uVsize:{value:new T.Vector3()},uRefl:{value:null},uRes:{value:new T.Vector2(1,1)},uSpec:{value:1},uB0:{value:new T.Vector3()},uB1:{value:new T.Vector3()},uBc:{value:new T.Vector3()},uMirror:{value:0},uCam:{value:new T.Vector3()}};
const COMMON=`precision highp sampler3D;uniform samplerCube cIn,cOut,cBack,cLow;uniform float uCity,uSpec;uniform sampler3D uV0,uV1,uV2;uniform vec3 uVmin,uVsize,uB0,uB1,uBc;
 vec3 boxp(vec3 p,vec3 r,vec3 mn,vec3 mx,vec3 c){vec3 a=(mx-p)/r,b=(mn-p)/r;vec3 m=max(a,b);float t=min(m.x,min(m.y,m.z));return p+r*max(t,0.)-c;}
 vec3 envAt(vec3 p,vec3 r,float rough){float l=pow(rough,.75)*6.2;if(p.y<-.36&&p.x>-.3||p.y>3.72){bool w=any(lessThan(p,uB0+vec3(.35,-.1,.3)))||any(greaterThan(p,uB1-vec3(.3,-.1,.3)));return textureLod(cLow,w?r:boxp(p,r,uB0,uB1,uBc),l).rgb;}if(p.z>7.1&&p.x>11.4)return textureLod(cIn,r,l).rgb*.8;if(p.z>7.1&&p.x>-.1)return textureLod(cBack,boxp(p,r,vec3(-70.,-40.,7.1),vec3(70.,3.55,80.),vec3(5.,1.6,10.6)),l).rgb;float k=smoothstep(-.9,.9,p.x)*smoothstep(-13.6,-13.,p.z);vec3 c=vec3(0);
  if(k>.01)c+=k*textureLod(cIn,boxp(p,r,vec3(-.05,0.,-13.),vec3(15.,3.55,7.),vec3(5.6,1.7,-4.6)),l).rgb;
  if(k<.99)c+=(1.-k)*textureLod(cOut,boxp(p,r,vec3(-70.,-40.,-80.),vec3(p.z<-13.2?70.:.0,p.z<-13.2?70.:3.55,7.),vec3(-2.7,1.7,-4.)),l).rgb;return c;}
 vec2 brdf(float r,float nv){vec4 q=r*vec4(-1,-.0275,-.572,.022)+vec4(1,.0425,1.04,-.04);float a=min(q.x*q.x,exp2(-9.28*nv))*q.x+q.y;return vec2(-1.04,1.04)*a+q.zw;}
 float ggx(vec3 n,vec3 v,vec3 l,float r){vec3 h=normalize(v+l+1e-4);float a=r*r,a2=a*a,nh=clamp(dot(n,h),0.,1.),nl=max(dot(n,l),0.),lh=max(dot(l,h),.1),d=nh*nh*(a2-1.)+1.;return nl*a2/(4.*d*d*max(.1,lh*lh)*(r+.5));}
 void volume(vec3 p,vec3 n,out vec3 E,out vec3 D){vec3 u=(p-uVmin)/uVsize;vec4 a=texture(uV0,u),b=texture(uV1,u),c=texture(uV2,u);vec3 L0=vec3(a.x,b.x,c.x);vec4 L=a*.3+b*.5+c*.2;D=L.yzw/max(L.x,1e-4);
   // L1 irradiance: quarter of the ambient plus the directional half
   E=max(vec3(0),L0*.25+.5*vec3(dot(a.yzw,n),dot(b.yzw,n),dot(c.yzw,n)));E=max(E,L0*.07);}
`;
const STAT_V=`attribute vec4 aC,aL,aD;varying vec3 vW,vN,vC,vD;varying vec4 vL;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normal;vC=aC.rgb*2.008;vL=vec4(aL.rgb*aL.rgb*6.,aL.a);vD=aD.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const SHADE=`
 vec3 shade(vec3 alb,float ro,float me,vec3 N,vec3 G,vec3 V,vec3 E,vec3 D,vec3 P,float sheen){
  vec3 dx=dFdx(N),dy=dFdy(N);ro=clamp(sqrt(ro*ro+min(.18,.5*(dot(dx,dx)+dot(dy,dy)))),.04,1.);
  float nv=clamp(abs(dot(N,V)),.02,1.);vec3 F0=mix(vec3(.04),alb,me);vec2 ab=brdf(ro,nv);
  vec3 R=reflect(-V,N);R=normalize(mix(R,N,ro*ro*.5));float occ=clamp(dot(E,vec3(.4))*3.2+.12,0.,1.);occ=mix(occ,1.,me*.35);
  vec3 s=envAt(P,R,ro)*(F0*ab.x+ab.y)*occ*uSpec;float dl=length(D);if(dl>.05){float r2=mix(1.,max(ro,.16),clamp(dl*1.1,0.,1.));s+=E*ggx(N,V,D/dl,r2)*(F0+(1.-F0)*pow(max(0.,1.-nv),5.)*.5)*dl*1.6;}
  vec3 d=alb*(1.-me)*E;d+=sheen*E*sqrt(alb+.01)*pow(max(0.,1.-nv),3.)*.9;return d+s;}
`;
export function staticMat(name,tex){const m=M[name];const fl=name==='floor'||name==='deck';
  return new T.ShaderMaterial({uniforms:{...env,uT,tx:{value:tex[m[0]]}},side:name==='leaf'||name==='linen'||name==='knit'?T.DoubleSide:T.FrontSide,vertexShader:STAT_V,fragmentShader:`uniform sampler2D tx;uniform float uT;varying vec3 vW,vN,vC,vD;varying vec4 vL;${NOISE}${COMMON}${SHADE}
  ${fl?'uniform sampler2D uRefl;uniform vec2 uRes;uniform float uMirror,uPlane;':''}
  void main(){vec3 G=normalize(vN+1e-6);if(!gl_FrontFacing)G=-G;vec3 V=normalize(cameraPosition-vW);vec3 w=pow(abs(G),vec3(6.));w/=w.x+w.y+w.z;vec3 p=vW*${m[1].toFixed(3)};
   vec4 a=vec4(0);vec3 N=vec3(0);
   if(w.x>.01){vec4 t=texture2D(tx,p.zy);vec2 n=(t.ba-.5)*2.*${m[4].toFixed(2)};a+=t*w.x;N+=w.x*vec3(0.,n.y,n.x);}
   if(w.y>.01){vec4 t=texture2D(tx,p.xz);vec2 n=(t.ba-.5)*2.*${m[4].toFixed(2)};a+=t*w.y;N+=w.y*vec3(n.x,0.,n.y);}
   if(w.z>.01){vec4 t=texture2D(tx,p.xy);vec2 n=(t.ba-.5)*2.*${m[4].toFixed(2)};a+=t*w.z;N+=w.z*vec3(n.x,n.y,0.);}
   N=normalize(G+N);vec3 alb=vec3(${m[5].map(v=>v.toFixed(4))})*vC*(a.r*2.*1.1);float ro=mix(${m[2][0].toFixed(3)},${m[2][1].toFixed(3)},a.g);
   ${name==='wood'||name==='plaster'||name==='dark'||name==='steel'?'float gr=vn(vW.xy*3.1+vW.z*2.7)*vn(vW.zy*7.+3.);alb*=.72+.75*gr;ro=clamp(ro+.22*(gr-.25),.04,1.);':''}
   vec3 E=vL.rgb*mix(1.,uCity,vL.a);vec3 D=vD;float hl=dot(N-G,D);E*=clamp(1.+hl*1.25,.25,2.2);
   vec3 c;
   ${fl?`
   float wet=0.;${name==='deck'?'float rf0=step(3.8,vW.y),op=step(-1.,vW.y)*(1.-rf0)*smoothstep(-13.1,-13.7,vW.z);wet=max(smoothstep(.0,-5.2,vW.x)*.8*(1.-rf0),op);if(rf0>.5)wet=.92*smoothstep(.42,.60,fbm(vW.xz*.42+3.))*step(vW.x+step(3.,vW.z)*9.+step(vW.z,-11.)*9.,10.);ro=mix(ro,ro*.55,wet);vec2 rp=vec2(0);if((vW.x<-4.2&&rf0<.5)||op>0.){for(int i=0;i<2;i++){vec2 q=vW.xz*(5.+float(i)*2.3)+float(i)*9.;vec2 id=floor(q),f=fract(q)-.5;float h=h21(id+float(i)*7.),t=fract(uT*.9+h);float d=length(f)-t*.45;rp+=normalize(f+1e-4)*sin(d*50.)*exp(-abs(d)*22.)*(1.-t)*step(.45,h);}}N=normalize(N+vec3(rp.x,0,rp.y)*.35*max(op,smoothstep(-4.2,-5.,vW.x)*(1.-rf0)));':''}
   float nv=clamp(dot(N,V),.02,1.);vec2 ab=brdf(ro,nv);vec3 F0=vec3(.045);vec3 F=F0*ab.x+ab.y;
   vec3 rf;if(uMirror>.5||abs(vW.y-uPlane)>.5)rf=envAt(vW,reflect(-V,N),ro);else{vec2 uv=gl_FragCoord.xy/uRes;uv.y=1.-uv.y;vec2 of=(N.xz)*vec2(.05,.11);float l=clamp(ro*7.5,0.,5.);rf=vec3(0);float s=.0035+ro*.02;rf+=textureLod(uRefl,uv+of,l).rgb*.4;rf+=textureLod(uRefl,uv+of+vec2(0,s*1.4),l).rgb*.15;rf+=textureLod(uRefl,uv+of-vec2(0,s*1.4),l).rgb*.15;rf+=textureLod(uRefl,uv+of+vec2(s*.5,0),l).rgb*.15;rf+=textureLod(uRefl,uv+of-vec2(s*.5,0),l).rgb*.15;}
   float oc=clamp(dot(E,vec3(.4))*5.+.25,0.,1.);c=alb*E+rf*F*oc*1.25;float dl=length(D);if(dl>.05)c+=E*ggx(N,V,D/dl,mix(1.,max(ro,.2),dl))*.05*dl;`
   :`c=shade(alb,ro,${m[3].toFixed(2)},N,G,V,E,D,vW,${(m[6]||0).toFixed(2)});`}
   ${name==='wax'?'c+=vec3(1.,.36,.09)*pow(clamp(dot(vL.rgb,vec3(.3)),0.,1.),1.5)*.35;':''}
   ${''}${name==='leaf'?'c+=vec3(.05,.12,.02)*E*max(0.,dot(-G,V)*0.+.5);':''}
   gl_FragColor=vec4(min(max(c,vec3(0)),vec3(60.)),1.);if(!(c.r+c.g+c.b<1e5))gl_FragColor=vec4(0,0,0,1);}`});}
export function specialMat(name){
  const base={uniforms:{...env,uT},vertexShader:STAT_V};const H=`uniform float uT;varying vec3 vW,vN,vC,vD;varying vec4 vL;${NOISE}${COMMON}${SHADE}`;
  if(name==='emit')return new T.ShaderMaterial({...base,fragmentShader:H+`void main(){vec3 N=normalize(vN+1e-6),V=normalize(cameraPosition-vW);float k=pow(abs(dot(N,V)),1.6);vec3 c=vC;float m=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*5.2*(.45+.75*k)+vec3(m*m)*1.5*k*.5,1.);}`});
  if(name==='paperlamp')return new T.ShaderMaterial({...base,fragmentShader:H+`void main(){vec3 N=normalize(vN+1e-6),V=normalize(cameraPosition-vW);float f=vn(vec2(atan(N.z,N.x)*22.,vW.y*130.))*.35+vn(vW.xy*60.+vW.z*50.)*.25;float k=.42+.75*pow(abs(dot(N,V)),1.3);float low=.85-.35*N.y;gl_FragColor=vec4(vC*vec3(1.,.95,.85)*(k*low*(.82+f))*1.9+vC*vC*.12,1.);}`});
  if(name==='glassy')return new T.ShaderMaterial({...base,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,fragmentShader:H+`void main(){vec3 N=normalize(vN+1e-6),V=normalize(cameraPosition-vW);if(dot(N,V)<0.)N=-N;float nv=dot(N,V);float F=.04+.96*pow(clamp(1.-nv,0.,1.),4.);vec3 c=envAt(vW,reflect(-V,N),.03)*F*1.3;gl_FragColor=vec4(c+vec3(.01,.015,.02)*F,F*.5+.04);}`});
  if(name==='bottle'||name==='ice')return new T.ShaderMaterial({...base,fragmentShader:H+`void main(){vec3 N=normalize(vN+1e-6),V=normalize(cameraPosition-vW);float nv=abs(dot(N,V));float F=.04+.96*pow(clamp(1.-nv,0.,1.),5.);vec3 c=envAt(vW,reflect(-V,N),.05)*F*1.2;vec3 t=envAt(vW,normalize(refract(-V,N,.72)),.22);vec3 tint=${name==='ice'?'vec3(.75,.9,1.)':'pow(min(vC,vec3(1.2)),vec3(1.4))'};c+=tint*(t*.55+vL.rgb*.42)*(.35+.65*nv);${name==='ice'?'c+=vec3(.06,.12,.18);':''}gl_FragColor=vec4(min(max(c,vec3(0)),vec3(60.)),1.);if(!(c.r+c.g+c.b<1e5))gl_FragColor=vec4(0,0,0,1);}`});
  // the pool is a sheet with a tiled basin traced underneath it, lit from the sides
  if(name==='pool')return new T.ShaderMaterial({...base,fragmentShader:H+`float ht(vec2 p){return vn(p*1.7+uT*vec2(.22,.13))*.6+vn(p*3.9-uT*vec2(.17,.30))*.3+vn(p*8.+uT*.5)*.10;}
   void main(){vec2 q=vW.xz;float e=.03,a=ht(q);vec3 N=normalize(vec3(-(ht(q+vec2(e,0.))-a)/e*.060,1.,-(ht(q+vec2(0.,e))-a)/e*.060));vec3 V=normalize(cameraPosition-vW);vec3 r=refract(-V,N,.75);
    vec3 mn=vec3(-5.45,vW.y-1.2,-9.6),mx=vec3(-1.45,vW.y+.01,2.6),t3=max((mx-vW)/r,(mn-vW)/r);float t=min(t3.x,min(t3.y,t3.z));vec3 h=vW+r*t;vec2 u=t==t3.y?h.xz:t==t3.x?h.zy:h.xy;vec2 g=abs(fract(u*6.)-.5);float gr=smoothstep(.5,.45,max(g.x,g.y))*.35+.65;float s=h21(floor(u*6.));
    float ca=pow(1.-abs(vn(u*2.6+uT*.35)*2.-1.),7.)+.7*pow(1.-abs(vn(u*3.7-uT*.28+5.)*2.-1.),7.);float side=exp(-min(min(h.x-mn.x,mx.x-h.x),min(h.z-mn.z,mx.z-h.z))*1.1);
    vec3 b=mix(vec3(.03,.12,.14),vec3(.03,.25,.32)*(.7+.6*s),gr);vec3 li=vec3(.25,.85,1.)*(.20+1.5*side*exp((h.y-vW.y)*.8))+vec3(.55,1.,1.)*ca*.22;vec3 c=b*li*1.5*exp(-t*vec3(.75,.18,.13));
    float F=.02+.98*pow(clamp(1.-dot(N,V),0.,1.),5.);c=c*(1.-F)+textureLod(cLow,reflect(-V,normalize(N*vec3(1.5,1.,1.5))),.4).rgb*F*1.1;gl_FragColor=vec4(min(c,vec3(60.)),1.);}`});
  if(name==='window')return new T.ShaderMaterial({...base,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,fragmentShader:H+`
   vec3 drops(vec2 u,float t){vec2 a=vec2(9.,1.4);vec2 q=u*a;float col=floor(q.x);q.y+=t*(.10+.18*h11(col))+h11(col*3.7)*9.;vec2 id=floor(q),f=fract(q)-vec2(.5,0.);vec3 n=h21(id)>.35?vec3(h22(id),h21(id+3.)):vec3(0,0,-1);if(n.z<0.)return vec3(0);float tt=fract(t*(.05+n.z*.05)+n.z);float y=.92-.84*tt*tt;float w=u.y*20.;float x=(n.x-.5)*.6+sin(w+sin(w))*.06;vec2 d=(f-vec2(x,y))/a.yx*vec2(1.4*1.4/9.*4.6,1.);d=vec2((f.x-x)/9.,(f.y-y)/1.4);float r=.013+.011*n.y;float m=smoothstep(r,r*.55,length(d*vec2(1.,.82)));
     float tr=smoothstep(.006,.002,abs(d.x))*step(y,f.y)*smoothstep(1.,.2,(f.y-y))*.4;return vec3(d/r*m,m+tr);}
   vec3 beads(vec2 u){vec2 q=u*26.;vec2 id=floor(q),f=fract(q)-.5;vec2 h=h22(id);vec2 d=f-(h-.5)*.6;float r=.07+.20*pow(h21(id+9.),3.);float life=fract(uT*.03+h.x);float m=smoothstep(r,r*.5,length(d))*smoothstep(0.,.1,life)*smoothstep(1.,.8,life);return vec3(d/r*m,m);}
   void main(){bool sx=abs(vN.x)>.5;vec2 u=sx?vW.zy+vec2(0.,3.6):vW.xy;vec3 a=drops(u,uT),b=drops(u*1.7+4.,uT*1.2),c2=beads(u),c3=beads(u*2.1+7.);vec3 k=a+b+c2+c3*.7;float m=clamp(k.z,0.,1.);vec3 V=normalize(cameraPosition-vW);vec3 N=sx?vec3(V.x>0.?1.:-1.,0,0):vec3(0,0,V.z>0.?1.:-1.);float F=.04+.96*pow(clamp(1.-abs(dot(N,V)),0.,1.),5.);
    vec3 c=envAt(vW+(sx?vec3(.4,0,0):vec3(0,0,.1)),reflect(-V,N),.05)*F;vec3 rd=normalize(-V+(sx?vec3(0.,k.y,k.x):vec3(k.xy,0.))*.9);float up=clamp(-k.y*.5+.5,0.,1.);vec3 cit=mix(vec3(.02,.05,.16),vec3(.22,.55,1.2),up*up);cit+=vec3(1.4,1.6,2.)*smoothstep(.25,.0,length(k.xy-vec2(.28,-.45)))*m;
    float fog=.10*fbm(u*2.)+.05*smoothstep(1.4,.5,vW.y);c+=cit*m*.75+vec3(.03,.075,.2)*fog;gl_FragColor=vec4(c,clamp(m*.7+F*.4+fog*.8,0.,1.));}`});
}
// people and hand-held things, lit per pixel from the baked light volume
// ---- fine detail for the guests: makeup, irises, hair strands, lace, sequins and light fibres,
// drawn in the rest pose (vP) so it stays crisp however close you stand. Lens constants match tools/people.mjs
const PERSON_GLSL=`
 uniform vec4 uLip,uBrow,uShad,uBlush,uCy,uScr;
 float sq(float x){return x*x;}
 float lens(vec2 p){float dx=p.x-.0308,dy=p.y-.0036-dx*.13;const float Ru=(.0163*.0163+.0051*.0051)/.0102,Rl=(.0163*.0163+.0047*.0047)/.0094;return max(length(vec2(dx,dy-(.0051-Ru)))-Ru,length(vec2(dx,dy+(.0047-Rl)))-Rl);}
 float sgm(vec2 p,vec2 a,vec2 b,out float t){vec2 d=b-a;t=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*t);}
 void mx(inout vec3 a,vec3 b,float t){a=mix(a,b,clamp(t,0.,1.));}
 void makeup(inout vec3 alb,inout float ro,inout vec3 add){vec3 q=vP-vec3(0,1.665,.012);if(q.y<-.14)return;float a=abs(q.x),y=q.y,z=q.z,fem=uBlush.w,aa=fwidth(vP.x)+fwidth(vP.y)+1e-5;vec3 s0=alb;float fr=smoothstep(.035,.055,z);
  // living skin: warmer nose, cheeks and lids, faint mottling
  alb*=1.+.09*(vn(q.xy*230.+q.z*90.)-.5)+.07*(vn(q.xy*48.+7.)-.5);
  mx(alb,s0*vec3(1.05,.74,.68),.34*fr*exp(-sq(a/.013)-sq((y+.025)/.011)));
  mx(alb,uBlush.rgb,mix(.26,.52,fem)*exp(-sq((a-.044)/.019)-sq((y+.018-(a-.044)*.45)/.0135)));
  mx(alb,s0*vec3(.80,.66,.62),.30*fr*exp(-sq((a-.030)/.015)-sq((y+.0085)/.0045)));
  mx(alb,s0*vec3(.70,.58,.56),.42*exp(-sq((a-.052)/.013)-sq((y+.044-(a-.05)*.9)/.017)));mx(alb,s0*vec3(.78,.68,.66),.30*fr*exp(-sq((a-.0105)/.0032))*smoothstep(-.026,-.012,y)*smoothstep(.024,.010,y));mx(alb,min(s0*1.22+.02,vec3(.92)),.40*exp(-sq((a-.043)/.012)-sq((y+.004-(a-.043)*.5)/.0055))+.30*fr*exp(-sq(a/.0032))*smoothstep(-.024,-.016,y)*smoothstep(.022,.010,y));
  ro-=.13*fr*(exp(-sq((a-.043)/.014)-sq((y+.006)/.008))+exp(-sq(a/.0045))*step(-.026,y)*step(y,.03)+.7*exp(-sq(a/.006)-sq((y+.044)/.004)));
  vec2 p=vec2(a,y);float L=lens(p),up=smoothstep(-.002,.002,y-.0036-(a-.0308)*.13);
  mx(alb,uShad.rgb,fr*step(0.,L)*((.28+.40*fem)*exp(-sq((a-.034)/.0185)-sq((y-.0108)/.0068))+fem*.62*exp(-L/.0026)*smoothstep(.014,.030,a)));
  mx(alb,s0*vec3(.42,.32,.30),fr*up*.50*smoothstep(.0011+aa,.0002,abs(L-.0044-.0006*sin(a*90.)))*smoothstep(.047,.040,a)*smoothstep(.015,.021,a));
  float lw=mix(.0007,.0019,fem)*mix(.45,1.25,smoothstep(.018,.045,a));float ln=smoothstep(lw+aa,lw*.45,L)*mix(.42,1.,up)*mix(.65,1.,fem);
  float t;float w=sgm(p,vec2(.0460,.0060),vec2(.0540,.0112),t);ln=max(ln,fem*smoothstep(mix(.0014,.0002,t)+aa,mix(.0008,.0,t),w));mx(alb,vec3(.012,.008,.010),fr*ln*.96);
  mx(alb,s0*vec3(1.12,.70,.66),fr*.6*exp(-sq((a-.0165)/.0022)-sq((y-.0022)/.0024)));
  // brows, hair by hair
  float bt=(a-.0095)/.0435,yb=.0226+.0056*sin(clamp(bt,0.,1.)*2.3)-.0030*bt*bt+(1.-fem)*-.0012,th=mix(.0031,.0040,1.-fem)*(1.-.80*smoothstep(.25,1.,bt))*smoothstep(-.06,.18,bt);
  float sk=vn(vec2(a*1500.+(y-yb)*mix(-300.,1300.,bt),(y-yb)*260.));mx(alb,uBrow.rgb,fr*step(-.05,bt)*smoothstep(1.03,.90,bt)*smoothstep(th+aa,th*.35,abs(y-yb))*mix(.62,1.05,sk));
  // lips
  float yl=y-5.4*a*a,x=a/.0192;if(x<1.&&z>.05){float yt=-.0565+(.0092+.0007*fem)*pow(max(0.,1.-pow(x,1.9)),.85)*(1.-.17*exp(-sq(a/.0032))),yd=-.0568-.0108*pow(max(0.,1.-x*x),.62);float m=smoothstep(-.0009-aa,.0005,yt-yl)*smoothstep(-.0011-aa,.0005,yl-yd);
   vec3 lc=uLip.rgb*(.86+.28*vn(vec2(q.x*1500.,y*160.)));mx(alb,lc,m*mix(.58,.84,fem));ro=mix(ro,mix(.40,.24,fem),m);mx(alb,uLip.rgb*.12,fr*.85*smoothstep(.0009+aa,.0002,abs(yl+.0564))*smoothstep(1.,.8,x));}
  // stubble
  if(uCy.w>.0){float b=smoothstep(-.026,-.046,y+.35*max(0.,.02-z)-.10*max(0.,a-.03))*smoothstep(-.125,-.098,y)*smoothstep(-.012,.006,z);b*=1.-smoothstep(.030,.024,length(vec2(a,(yl+.0565)*1.9)))*.75;mx(alb,uBrow.rgb*.9+s0*.12,b*uCy.w*mix(.55,1.,vn(q.xy*1900.+q.z*1500.)));}
  // hairline seams of the machine underneath, with a few lit points
  float side=uCy.x>.75?1.:step(0.,q.x);if(uCy.x>.2&&a>.034){float zc=.031+.10*(y+.02)-6.*sq(y+.012);float d=abs(z-zc);float on=side*smoothstep(-.078,-.070,y)*smoothstep(.034,.028,y);mx(alb,vec3(.012),on*.92*smoothstep(.00065+aa,.0002,d));float cy=abs(fract(y*62.)-.5)/62.;add+=uLed*on*1.5*smoothstep(.0010+aa*.6,.0003,length(vec2(d,cy)));}
  if(uCy.y>.2){float d=abs(a-.0215-.05*(y+.066));float on=fr*smoothstep(-.108,-.100,y)*smoothstep(-.058,-.064,y);mx(alb,s0*.35,on*.55*smoothstep(.0005+aa,.0002,d));float f=abs(y-.052-.9*sq(a));mx(alb,vec3(.03),smoothstep(.030,.040,z)*.7*smoothstep(.0005+aa,.0002,f)*step(.004,a));add+=uLed*1.3*fr*smoothstep(.0021+aa,.0010,length(vec2(q.x,y-.052)));}
  if(uCy.z>.2&&a>.05){float r=length(vec2(y-.030,z-.036));mx(alb,vec3(.015),smoothstep(.0062+aa,.0056,r)*.9);add+=uLed*(1.5*smoothstep(.0007+aa,.0002,abs(r-.0043))+1.2*smoothstep(.0014+aa,.0006,r));}
 }
 float lidAO(){vec3 q=vP-vec3(0,1.665,.012);vec2 p=vec2(abs(q.x),q.y);float L=lens(p),dy=q.y-.0036-(p.x-.0308)*.13;return mix(.42,1.,smoothstep(.0002,-.0030-.0014*smoothstep(-.002,.004,dy),L));}
 void iris(inout vec3 alb,inout float ro,inout float em){vec3 q=vP-vec3(0,1.665,.012);vec2 p=(vec2(abs(q.x),q.y)-vec2(.0303,.0036))/.0165;float r=length(p),th=atan(p.y,p.x),aa=fwidth(r)+.004;vec3 ic=alb;float f=.55+.75*vn(vec2(th*13.,r*7.))+.35*vn(vec2(th*34.+3.,r*4.));f*=1.+1.1*smoothstep(.15,-.3,p.y)*smoothstep(.12,.3,r);ic*=f*1.7*smoothstep(.40,.32,r)*mix(.55,1.,smoothstep(.13,.20,r));ic=mix(ic,vec3(.003),smoothstep(.150+aa,.150-aa,r));
  vec3 sc=vec3(.58,.56,.56);sc=mix(sc,vec3(.52,.24,.21),smoothstep(.62,.95,abs(p.x))*.55);float m=smoothstep(.395-aa,.395+aa,r);alb=mix(ic,sc,m);em*=(1.-m)*smoothstep(.15,.2,r)*f*.8;ro=.06;}
 // embroidery: flower heads on a net, returns (fill, line)
 vec2 lacework(vec2 p){vec2 g=p*19.,i=floor(g),f=fract(g);float fill=0.,ln=0.;for(int b=-1;b<=1;b++)for(int a=-1;a<=1;a++){vec2 o=vec2(a,b),h=h22(i+o+3.7);vec2 d=o+.15+.7*h-f;float r=length(d),t=atan(d.y,d.x)+h.x*6.28,R=.30+.18*h.y,pt=R*(.62+.38*abs(cos(t*2.5)));float e=pt-r;fill=max(fill,smoothstep(0.,.03,e));ln=max(ln,smoothstep(.045,.012,abs(e)));ln=max(ln,smoothstep(.05,.0,abs(sin(t*2.5+1.57)))*step(r,pt)*step(.05,r)*.8);ln=max(ln,smoothstep(.055,.03,r));}
  float v=abs(vn(p*62.)-.5);ln=max(ln,smoothstep(.055,.02,v)*(1.-fill)*.8);return vec2(fill,ln);}
 void couture(float k,vec3 V,inout vec3 alb,inout float ro,inout float me,inout float em,inout vec3 N,inout vec3 add,inout vec3 Tn){
  if(k==7.){float u=vO.x,v=vO.y,s=vO.z;vec3 dx=dFdx(vW),dy=dFdy(vW);Tn=normalize(dx*dFdy(u)-dy*dFdx(u)+1e-9);em=0.;me=0.;ro=.55;
   if(s>.97){float c=u*27.+.6*v*sin(u*40.),px=fwidth(c),f=abs(fract(c)-.5)*2.;if(f>mix(.85,.04,v)+px*.4||v>.50+.50*h11(floor(c)+3.))discard;return;}
   float c=u*6.+s*37.,id=floor(c),r=h11(id*1.7+s*91.),f=abs(fract(c)-.5)*2.,px=fwidth(c);float tw=mix(1.3,.22,pow(v,1.5));tw*=mix(.30,1.,smoothstep(.0,.13,v));if(f>tw+px*.6*smoothstep(.0,.15,v)||v>.70+.32*r||v<.30*h11(r*57.)*step(.0,s))discard;alb*=(.62+.85*r)*mix(.35,1.,smoothstep(0.,.22,v));alb*=.8+.4*vn(vec2(u*60.+s*50.,v*5.));return;}
  vec3 bn=abs(vB);vec2 p=bn.z>.60?vP.xy:vP.zy+vec2(.31,0.);float far=fwidth(p.x)+fwidth(p.y);vec2 lw=far>.022?vec2(.35,.30):lacework(p);float hot=em;em=0.;me=0.;
  vec2 g=p*380.,id=floor(g),f=fract(g)-.5;float px=max(fwidth(g.x),fwidth(g.y)),near=smoothstep(1.3,.45,px),h=h21(id);float dens=k==6.?mix(.035,.95,max(lw.x*.62,lw.y)):lw.y*.6;float on=mix(dens*.62,step(h,dens)*smoothstep(.50,.38,length(f)),near);
  vec2 tl=h22(id+9.)-.5;vec3 N2=normalize(N+(vec3(tl,h-.5))*mix(.15,.85,near)*on);
  float tw=dot(V,vec3(23.,37.,29.))+h*63.;vec3 ir=.5+.5*cos(6.283*(vec3(.0,.33,.67)+h*.35+dot(N2,V)*.8+vP.y*1.6));vec3 jc=mix(vec3(.05,.42,.33),mix(vec3(.10,.25,.50),vec3(.38,.14,.50),smoothstep(.3,.8,ir.z)),smoothstep(.25,.85,ir.x))*(.6+.9*ir.y)+uLed*.06;
  if(k==8.){float u=vO.x,v=vO.y,ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float e=min(min(u,1.-u)*18.,(1.-v)*26.);float al=max(.30+.10*(1.-v),max(lw.y*.95,lw.x*.62));al=max(al,smoothstep(1.,.4,e)*.9);if(ig>al)discard;hot*=.10+.90*smoothstep(.55,1.,v);}
  float net=mix(1.,.72+.5*step(.5,fract(g.x*1.7+g.y*1.7)),near*.7);alb=mix(alb*net,mix(alb*1.6,jc,.85),on);alb=mix(alb,alb*1.8+jc*.16,max(lw.y,lw.x*.35)*.8);me=on*.88;ro=mix(.55,.20,on);N=N2;
  float gl=pow(.5+.5*sin(tw),30.)*on*near;add+=(jc*2.2+.25)*gl*.75;
  // light fibres sewn through the lace
  if(hot>.02){vec2 q=p*105.+17.,i2=floor(q),o=(h22(i2)-.5)*.5,f2=fract(q)-.5-o;float h2=h21(i2+31.),px2=max(fwidth(q.x),fwidth(q.y)),d=length(f2),lit=step(h2,hot*.80),tk=.55+.45*sin(uT*(1.2+h2*3.)+h2*90.);float core=smoothstep(.20+px2*.5,.06,d);core=mix(hot*.16,core*lit,smoothstep(2.2,.8,px2));add+=(uLed*.55+.45)*core*(2.6+5.*tk*h11(h2*77.))+uLed*lit*exp(-d*5.)*1.0+uLed*hot*hot*1.0;}
 }
`;
export function dynMat(o={}){const u={...env,uT,uCol:{value:new T.Vector3(...(o.color||[1,1,1]))},uOrm:{value:new T.Vector3(o.rough??.4,o.metal??0,o.emis??0)},uTint:{value:new T.Vector3(1,1,1)},uLed:{value:new T.Vector3(0,0,0)}};if(o.tex){u.tM={value:o.tex.map};u.tA={value:o.tex.alpha};u.uRect={value:o.tex.rect};u.uGlow={value:o.glow||0};}if(o.person)for(const k of ['uLip','uBrow','uShad','uBlush','uCy','uScr'])u[k]={value:new T.Vector4(.3,.12,.12,0)};
  return new T.ShaderMaterial({uniforms:u,transparent:!!o.glass,depthWrite:!o.glass,...(o.glass?{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}:{}),side:o.side??(o.person?T.DoubleSide:T.FrontSide),defines:{...(o.person?{PERSON:1}:{}),...(o.tex?{TEXP:1}:{}),...(o.tex?.alpha?{TEXA:1}:{}),...(o.glass?{GLASS:1}:{})},
  vertexShader:`${o.tex?'attribute vec2 aU;attribute vec4 aO;uniform vec4 uRect[40];varying vec2 vU;varying vec4 vR;':o.person?'attribute vec4 aC,aO;':''}varying vec3 vW,vN,vC,vP,vB;varying vec4 vO;varying float vA;uniform vec3 uCol,uOrm;
   #include <skinning_pars_vertex>
   void main(){vec3 p=position,n=normal;vA=1.;vB=normal;
   #ifdef PERSON
    p=position*2.5-.5;vA=aNormalW();
   #endif
   vP=p;
   #ifdef USE_SKINNING
    mat4 m=bindMatrixInverse*(skinWeight.x*getBoneMatrix(skinIndex.x)+skinWeight.y*getBoneMatrix(skinIndex.y)+skinWeight.z*getBoneMatrix(skinIndex.z)+skinWeight.w*getBoneMatrix(skinIndex.w))*bindMatrix;m/=max(.01,dot(skinWeight,vec4(1)));p=(m*vec4(p,1.)).xyz;n=mat3(m)*n;
   #endif
   #ifdef TEXP
    vC=vec3(1.);vO=vec4(aO.x,0.,0.,aO.w);vU=aU;vR=uRect[int(aO.z*255.+.5)];
   #elif defined(PERSON)
    vC=aC.rgb*aC.rgb;vO=aO;
   #else
    vC=uCol;vO=vec4(uOrm,0.);
   #endif
   vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*w;}`.replace('aNormalW()',o.person&&!o.tex?'aAO':'1.').replace('attribute vec4 aC,aO;','attribute vec4 aC,aO;attribute float aAO;'),
  fragmentShader:`${o.tex?'uniform sampler2D tM,tA;uniform float uGlow;varying vec2 vU;varying vec4 vR;':''}uniform float uT;uniform vec3 uTint,uLed;varying vec3 vW,vN,vC,vP,vB;varying vec4 vO;varying float vA;${NOISE}${COMMON}${SHADE}${o.person?PERSON_GLSL:''}
   float hd(vec3 p,float k){if(k<1.5)return vn(p.xy*900.+p.z*700.)*.5+vn(p.zy*420.)*.5;if(k<2.5)return .5+.25*sin(p.x*2400.+p.z*1800.)*sin(p.y*2400.)+.5*vn(p.xy*300.+p.z*260.);if(k<3.5)return vn(p.xy*420.+p.z*300.)*.6+vn(p.zy*160.+4.)*.6;return vn(vec2(p.x*700.+p.z*500.,p.y*50.));}
   void main(){vec3 G=normalize(vN+1e-6);if(!gl_FrontFacing)G=-G;vec3 V=normalize(cameraPosition-vW),N=G;vec3 alb=vC;float ro=vO.x,me=vO.y,em=vO.z,k=floor(vO.w*8.+.5);
   #ifdef TEXP
    {vec2 sz=vec2(abs(vR.z),vR.w),uv=vU,gx=dFdx(uv)*sz,gy=dFdy(uv)*sz;uv=vR.z<0.?fract(uv):clamp(uv,0.,1.);uv=vR.xy+uv*sz;float gm=max(length(gx),length(gy))*2048.,gs=min(1.,12./max(gm,1e-4));gx*=gs;gy*=gs;
     #ifdef TEXA
      float al=textureGrad(tA,uv,gx,gy).r,ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(al<mix(.30,.52,ig))discard;
     #endif
     alb=textureGrad(tM,uv,gx,gy).rgb;em=uGlow*smoothstep(.55,.85,max(alb.r,max(alb.g,alb.b))-min(alb.r,min(alb.g,alb.b)));if(k==1.)alb*=vec3(1.22,1.15,1.12);}
   #endif
   #ifdef PERSON
    vec3 add=vec3(0),Tn=vec3(0,1,0);float D0=length(cameraPosition-vW);
   #ifndef TEXP
    if(k>5.5&&k<8.5)couture(k,V,alb,ro,me,em,N,add,Tn);else if(k==1.)makeup(alb,ro,add);else if(k==5.)iris(alb,ro,em);
    if(k>.5&&k<4.5){float fade=smoothstep(6.,1.,D0);if(fade>.0){float h=hd(vP,k);vec3 px=dFdx(vW),py=dFdy(vW);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(py,G),r2=cross(G,px);float det=dot(px,r1);vec3 g=sign(det)*(hx*r1+hy*r2);float amp=(k<1.5?.00028:k<2.5?.00035:k<3.5?.0006:.0008)*fade;N=normalize(abs(det)*G-g*amp);alb*=mix(1.,.8+.4*h,fade*.7);}}
   #endif
    if(k>1.5&&k<3.5||k==6.||k==8.)alb*=uTint;
    if(me>.5){float s=vn(vP.xy*80.+vP.z*60.);ro=clamp(ro+.22*(s-.4),.05,1.);alb*=.85+.25*s;}
   #endif
   vec3 E,D;volume(vW+G*.05,N,E,D);
   #ifdef PERSON
    E*=k==1.?.92:.80;float el=dot(E,vec3(.3,.5,.2));E=mix(E,vec3(el)*vec3(1.12,.98,.92),k==1.?.58:.16);
   #endif
   #ifdef PERSON
    // soft beauty light that follows the viewer, so faces read in the dark corners
    vec3 rt=normalize(cross(V,vec3(0,1,0))+1e-4);float kl=max(0.,dot(N,normalize(V+vec3(0,.75,0)+rt*.75)));float nr=smoothstep(10.,2.5,D0),pk=max(0.,dot(N,normalize(V*.35-rt+vec3(0,.10,0)))),bl=max(0.,dot(N,normalize(V*.2+rt+vec3(0,.25,0))));E+=((k==1.||k==5.?
   #ifdef TEXP
    .62
   #else
    .30
   #endif
    :.17)*vec3(1.,.90,.88)*kl+vec3(.95,.20,.55)*pk*pk*(k==1.?.24:.10)+vec3(.10,.40,.85)*bl*bl*.13)*nr;
    if(uScr.w>.01){vec3 sl=uScr.xyz-vW;E+=vec3(.22,.50,.85)*uScr.w*max(0.,dot(N,normalize(sl)))/(1.+9.*dot(sl,sl));}
   #endif
   if(k==1.)ro=mix(.70,ro,smoothstep(.12,.62,abs(dot(N,V))));
   vec3 E0=E;
   if(k>.5&&k<1.5){vec3 e2,d2;volume(vW+G*.05,normalize(G-V*.0+vec3(0,.1,0)),e2,d2);e2*=.86;e2=mix(e2,vec3(dot(e2,vec3(.3,.5,.2)))*vec3(1.08,.98,.95),.58);E=mix(E,e2*vec3(1.1,.97,.92),vec3(.75,.35,.25));}
   float ao=mix(1.,vA,.85);E*=mix(vec3(ao),vec3(1.),k==1.?vec3(.35,.12,.08):vec3(0));
   #ifdef GLASS
    {if(dot(N,V)<0.)N=-N;float F=.05+.95*pow(clamp(1.-abs(dot(N,V)),0.,1.),3.);vec3 c=envAt(vW,reflect(-V,N),.04)*F*1.25;c+=E*ggx(N,V,normalize(D+1e-4),.2)*.2;gl_FragColor=vec4(c+alb*E*.1,F*.45+.05);return;}
   #endif
   float sh=k>1.5&&k<2.5?.5:k>3.5&&k<4.5?.25:k>5.5?.2:.06;vec3 c=shade(alb,ro,me,N,G,V,E,D,vW,sh);
   if(k>.5&&k<1.5)c+=alb*vec3(.9,.35,.22)*E0*pow(clamp(1.-abs(dot(N,V)),0.,1.),2.)*.30;
   if(k==5.){
   #ifdef PERSON
    c*=lidAO();
   #endif
   c+=envAt(vW,reflect(-V,G),.05)*.12+vec3(1.1,1.05,1.)*smoothstep(.9955,.9985,dot(G,normalize(V+vec3(0,.42,0)+normalize(cross(V,vec3(0,1,0)))*.30)))+vec3(.25,.4,.6)*smoothstep(.990,.997,dot(G,normalize(V+vec3(0,-.35,0)-normalize(cross(V,vec3(0,1,0)))*.35)));}
   #ifdef PERSON
    if(k==7.){vec3 L=normalize(V+vec3(0,1.1,0)+rt*.4);float th=dot(Tn,normalize(V+L)),sn=sqrt(max(0.,1.-th*th));float lE=dot(E,vec3(.33));c+=(vec3(.9,.92,1.)*.07*smoothstep(.05,.3,vO.y)*pow(sn,140.)+alb*3.2*pow(sn,26.)*.5)*(lE+.05)*mix(.4,1.,vA);}
    float fr=pow(clamp(1.-abs(dot(N,V)),0.,1.),3.);c+=mix(vec3(.85,.14,.52),vec3(.07,.46,.85),smoothstep(-.35,.35,dot(N,rt)))*fr*(k==1.?.16:k==7.?.05:.10)*(dot(E,vec3(.33))+.18);
    c+=add;
   #endif
   
   #ifdef TEXP
   c+=alb*em;
   #else
   c+=vC*em*(k>4.5?1.:2.6);
   #endif

   #ifdef PERSON
   #endif
   gl_FragColor=vec4(min(max(c,vec3(0)),vec3(60.)),1.);if(!(c.r+c.g+c.b<1e5))gl_FragColor=vec4(0,0,0,1);}`});}

// The 3D data is stored as lossless PNG pictures (three bytes a pixel, no row filters). Read them without a canvas so the bytes stay exact.
export async function load(parts,size,onp){const out=new Uint8Array(Math.ceil(size/4)*4),got=parts.map(()=>0);let at=0;const starts=parts.map(p=>{const s=at;at+=p.n;return s;});
  await Promise.all(parts.map(async(p,pi)=>{const r=await fetch('./assets/'+p.f);if(!r.ok)throw new Error('missing '+p.f);const rd=r.body.getReader(),bits=[];for(;;){const {done,value}=await rd.read();if(done)break;bits.push(value);got[pi]+=value.length;onp&&onp(got.reduce((a,b)=>a+b,0));}
    const buf=new Uint8Array(await new Blob(bits).arrayBuffer()),dv=new DataView(buf.buffer),z=[];for(let o=8;o<buf.length;){const l=dv.getUint32(o);if(dv.getUint32(o+4)===0x49444154)z.push(buf.subarray(o+8,o+8+l));o+=l+12;}
    const px=new Uint8Array(await new Response(new Blob(z).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()),W=p.w*3;let w=starts[pi],left=p.n;for(let y=0;left>0;y++){const c=Math.min(W,left);out.set(px.subarray(y*(W+1)+1,y*(W+1)+1+c),w);w+=c;left-=c;}}));return out.buffer;}

export function buildWorldMeshes(meta,buf,tex){const G=new T.Group();
  for(const [name,m] of Object.entries(meta.mats)){const g=new T.BufferGeometry(),at=(n,A,off,s,norm)=>g.setAttribute(n,new T.BufferAttribute(new A(buf,off,m.n*s),s,norm));
    at('position',Float32Array,m.p,3,false);at('normal',Int8Array,m.nr,4,true);at('aC',Uint8Array,m.c,4,true);at('aL',Uint8Array,m.l,4,true);at('aD',Int8Array,m.d,4,true);const I=new Uint32Array(buf,m.i,m.ni),P=g.attributes.position.array,mat=M[name]?staticMat(name,tex):specialMat(name);
    // split into room-sized chunks that share vertices, so whatever is out of view is skipped
    const cells=new Map(),key=new Int32Array(m.ni/3);for(let t=0;t<key.length;t++){const a=I[t*3]*3,Y=P[a+1],bd=P[a+2]<-13.3&&Y>-3||P[a+2]>7.13&&P[a]>11.4?4:Y<-3.75?2:Y<-.25?1:Y>3.68?3:0,k=(m.ni<9000||name==='glassy'||name==='window'?0:1+Math.floor((P[a]+60)/4.5)+100*Math.floor((P[a+2]+60)/4.5))+10000*bd;key[t]=k;cells.set(k,(cells.get(k)||0)+1);}
    const out=new Map();for(const [k,n] of cells)out.set(k,{i:new Uint32Array(n*3),n:0,lo:[1e9,1e9,1e9],hi:[-1e9,-1e9,-1e9]});for(let t=0;t<key.length;t++){const c=out.get(key[t]);for(let e=0;e<3;e++){const v=I[t*3+e];c.i[c.n++]=v;for(let q=0;q<3;q++){const x=P[v*3+q];if(x<c.lo[q])c.lo[q]=x;if(x>c.hi[q])c.hi[q]=x;}}}
    for(const [ck,c] of out){const h=new T.BufferGeometry();for(const a in g.attributes)h.setAttribute(a,g.attributes[a]);h.setIndex(new T.BufferAttribute(c.i,1));h.boundingBox=new T.Box3(new T.Vector3(...c.lo),new T.Vector3(...c.hi));h.boundingSphere=h.boundingBox.getBoundingSphere(new T.Sphere());
     const o=new T.Mesh(h,mat);o.name=name;o.userData.chunk=1;o.userData.band=Math.floor(ck/10000);o.matrixAutoUpdate=false;if(name==='glassy')o.renderOrder=6;if(name==='window')o.renderOrder=6;G.add(o);}}
  const vol=meta.vol.map(off=>{const [x,y,z]=meta.G.n,t=new T.Data3DTexture(new Uint16Array(buf,off,x*y*z*4),x,y,z);t.type=T.HalfFloatType;t.format=T.RGBAFormat;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;});
  [env.uV0.value,env.uV1.value,env.uV2.value]=vol;const g=meta.G;env.uVmin.value.set(...g.min.map((v,i)=>v-g.step[i]/2));env.uVsize.value.set(...g.n.map((v,i)=>v*g.step[i]));
  return G;}

export function buildFlames(F){const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('iP',new T.InstancedBufferAttribute(new Float32Array(F.flat()),4));g.instanceCount=F.length;
  const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{uT},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`attribute vec4 iP;varying vec2 vU;varying float vS,vK;void main(){vU=position.xy*2.;vS=iP.x*31.+iP.z*17.;vK=step(3.,iP.w);float s=mix(.20,iP.w*.085,vK);vec4 c=viewMatrix*vec4(iP.xyz+vec3(0,mix(.018,s*.34,vK),0),1.);c.xy+=position.xy*s;c.z+=.03;gl_Position=projectionMatrix*c;}`,
  fragmentShader:`uniform float uT;varying vec2 vU;varying float vS,vK;${NOISE}void main(){
   // a real fire: tongues that rise, split and fade
   if(vK>.5){float y=vU.y*.5+.5,t=uT*1.25;float n=vn(vec2(vU.x*2.6+vS,vU.y*1.5-t*2.2))*.62+vn(vec2(vU.x*5.6-vS,vU.y*3.2-t*3.6))*.38;float x=vU.x+(n-.5)*.75*y;float w=.46*pow(1.-y,.75)*smoothstep(-.02,.16,y);float b=smoothstep(w,w*.15,abs(x))*smoothstep(.98,.55,y+(n-.5)*.9)*smoothstep(0.,.10,y);
    vec3 c=mix(vec3(1.5,.24,.025),vec3(2.1,1.05,.26),b*b*smoothstep(.85,.1,y))*b*1.25;c+=vec3(1.,.30,.06)*max(0.,exp(-dot(vU,vU)*3.2)-.045)*.07;gl_FragColor=vec4(c,1.);return;}
   vec2 p=vU*.10;float fl=.8+.35*vn(vec2(uT*6.,vS));p.x+=(vn(vec2(uT*3.2-p.y*40.,vS))-.5)*.010*smoothstep(-.01,.03,p.y);float y=(p.y+.018)/.042/fl;float w=.0062*sqrt(max(0.,y))*sqrt(max(0.,1.-y))*2.2*(1.-.45*y);float b=smoothstep(w,w*.35,abs(p.x))*step(0.,y)*step(y,1.);
   vec3 c=mix(vec3(1.6,.55,.10),vec3(2.4,1.5,.6),smoothstep(.75,.1,y))*b*4.;c=mix(c,vec3(.12,.2,.9)*b,smoothstep(.16,.0,y)*.7);float r=length(p-vec2(0,.004));c+=vec3(1.,.36,.08)*max(0.,exp(-r*36.)-.028)*.55*fl;gl_FragColor=vec4(min(max(c,vec3(0)),vec3(60.)),1.);if(!(c.r+c.g+c.b<1e5))gl_FragColor=vec4(0,0,0,1);}`}));m.frustumCulled=false;m.renderOrder=7;return m;}

// painted signs, posters, screens
export function buildDecals(D){const G=new T.Group(),J='"Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif',L='"Avenir Next","Futura","Century Gothic",sans-serif',cache={},live=[];let ktv=null,kt=-9;const SONG=['Rain on the eighty-eighth floor','Half my heart is copper wire','You still knock upon my door','Set my quiet side on fire','Pour the midnight in a cup','Let the sky train carry sound','When the lights are looking up','Nobody is coming down','Oh, halflight, stay','Oh, halflight, stay a while'];
  const canv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,w,h);x.textAlign='center';x.textBaseline='middle';f(x,w,h);const t=new T.CanvasTexture(c);t.anisotropy=8;t.userData={c,x};return t;};
  const glow=(x,s,X,Y,W)=>{x.fillStyle='#fff';x.shadowColor='#fff';x.shadowBlur=14;x.fillText(s,X,Y,W);x.shadowBlur=0;x.fillText(s,X,Y,W);};
  const vert=s=>canv(160,900,(x,w,h)=>{x.fillStyle='#1c1c1c';x.fillRect(0,0,w,h);x.strokeStyle='#fff';x.lineWidth=5;x.strokeRect(9,9,w-18,h-18);[...s].forEach((c,i)=>{x.font='700 118px '+J;glow(x,c,w/2,h*(i+.5)/s.length*.94+h*.03);});});
  const poster=(bg,fg,kan,t,sub)=>canv(512,704,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,bg[0]);g.addColorStop(1,bg[1]);x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle=fg;x.beginPath();x.arc(w*.5,h*.40,w*.30,0,7);x.fill();x.save();x.globalCompositeOperation='multiply';for(let i=0;i<9;i++){x.fillStyle=bg[1];x.fillRect(0,h*(.42+i*.022),w,3+i*1.6);}x.restore();
      x.fillStyle=bg[1];x.beginPath();x.moveTo(w*.36,h*.33);x.lineTo(w*.64,h*.33);x.quadraticCurveTo(w*.63,h*.5,w*.5,h*.5);x.quadraticCurveTo(w*.37,h*.5,w*.36,h*.33);x.fill();x.lineWidth=12;x.strokeStyle=bg[1];x.beginPath();x.arc(w*.655,h*.385,w*.05,-1.4,1.7);x.stroke();
      x.fillStyle='#fff';x.font='700 84px '+J;x.fillText(kan,w/2,h*.77);x.font='600 34px '+L;x.fillText(t,w/2,h*.88);x.globalAlpha=.7;x.font='500 20px '+L;x.fillText(sub,w/2,h*.94);x.globalAlpha=1;for(let i=0;i<2600;i++){x.fillStyle=`rgba(${i%2?0:255},${i%2?0:255},${i%2?0:255},.05)`;x.fillRect(Math.random()*w,Math.random()*h,2,2);}});
  const T0={kanji1:()=>vert('薄明珈琲'),kanji2:()=>vert('夜雨休憩'),kanji3:()=>vert('銅灯酒場'),loft:()=>canv(900,144,(x,w,h)=>{x.font='700 92px '+J;x.letterSpacing='12px';glow(x,'雲の隠れ家',w/2,h/2+4,w*.94);}),roof:()=>canv(900,144,(x,w,h)=>{x.font='700 96px '+J;x.letterSpacing='34px';glow(x,'屋上天国',w/2+17,h/2+4,w*.94);}),moon:()=>vert('月見酒'),nook:()=>vert('ひみつ'),garden:()=>canv(900,144,(x,w,h)=>{x.font='700 92px '+J;x.letterSpacing='14px';glow(x,'銅の展望酒場',w/2,h/2+4,w*.94);}),level:()=>canv(250,100,(x,w,h)=>{x.font='700 72px '+L;glow(x,'88',w/2,h/2+4);}),poster1:()=>poster(['#7a1d12','#1a0608'],'#ff8a3c','夜の珈琲','雨季の焙煎','八十八階で抽出'),poster2:()=>poster(['#123a63','#050b1c'],'#66d9ff','空中鉄道','空の旅へどうぞ','九分ごとに発車'),poster3:()=>poster(['#3d1140','#0c0412'],'#ff4d6d','半分人間','心はひとつ','どなたも歓迎'),
   title:()=>canv(1400,320,(x,w,h)=>{x.font='700 200px '+J;x.letterSpacing='56px';glow(x,'薄明喫茶',w/2+28,h*.44,w*.94);x.letterSpacing='14px';x.font='600 44px '+J;glow(x,'雨の夜も営業中',w/2,h*.89);}),
   listen:()=>canv(900,144,(x,w,h)=>{x.font='700 92px '+J;x.letterSpacing='10px';glow(x,'夜空の酒場',w/2,h/2+4,w*.94);}),platform:()=>canv(1000,142,(x,w,h)=>{x.font='700 88px '+J;x.letterSpacing='10px';glow(x,'八十八番線',w*.5,h/2+4,w*.9);}),tv1:()=>canv(1024,576,()=>{}),tv2:()=>canv(4,4,()=>{}),tank:()=>canv(4,4,()=>{}),game1:()=>canv(4,4,()=>{}),game2:()=>canv(4,4,()=>{}),
   lift:()=>canv(720,112,(x,w,h)=>{x.font='700 68px '+J;x.letterSpacing='8px';glow(x,'天空昇降機',w/2,h/2+4);}),
   menu:()=>canv(3000,344,(x,w,h)=>{x.textAlign='left';const I=['ネオンエスプレッソ','クロームラテ','桜サーキット','青い静電気','幽霊抹茶','柚子の雷','紫の暴動','真夜中の約束'],P=[16,24,38,32,34,40,48,54];I.forEach((s,i)=>{const X=60+(i%4)*735,Y=100+(i>>2)*140;x.font='700 56px '+J;x.fillStyle='#fff';x.fillText(s,X,Y,530);x.globalAlpha=.6;x.fillText('◈'+P[i],X+560,Y);x.globalAlpha=1;});}),
   screen:()=>canv(768,440,()=>{})};
  for(const d of D){if(d.k==='kanjiR')continue;const tex=cache[d.k]||(cache[d.k]=T0[d.k]());const poster=d.k.startsWith('poster');
   const m=new T.Mesh(new T.PlaneGeometry(d.w,d.h),new T.ShaderMaterial({uniforms:{...env,uT,t:{value:tex},c:{value:new T.Vector3(...d.c)},s:{value:d.x*3+d.z}},vertexShader:`varying vec2 vU;varying vec3 vW,vN;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`uniform sampler2D t;uniform vec3 c;uniform float s,uT;varying vec2 vU;varying vec3 vW,vN;${NOISE}${COMMON}void main(){vec3 k=texture2D(t,vU).rgb;${poster?'k=pow(k,vec3(2.2));vec3 E,D;volume(vW+vN*.3,vN,E,D);vec3 V=normalize(cameraPosition-vW);float F=.04+.9*pow(clamp(1.-abs(dot(vN,V)),0.,1.),5.);gl_FragColor=vec4(k*(E*1.1+c*.10+.06)+envAt(vW,reflect(-V,vN),.12)*F,1.);':
     d.k==='tank'?`vec2 u=vU*vec2(4.6,1.);vec3 q=mix(vec3(.005,.05,.13),vec3(.03,.32,.46),vU.y);q+=vec3(.10,.4,.45)*pow(max(0.,1.-abs(vn(vec2(u.x*3.+uT*.2,u.y*1.5-uT*.1))*2.-1.)),8.)*vU.y*.6;for(int i=0;i<9;i++){float f=float(i),h=h11(f*3.3+1.),dir=h>.5?1.:-1.;vec2 c0=vec2(fract(h*7.+uT*dir*(.012+.012*h))*5.4-.4,.2+.6*h11(f+9.)+.05*sin(uT*.6+f));vec2 e=(u-c0)*vec2(dir,1.);float s=.10+.09*h11(f+4.);e/=s;e.y+=.08*sin(uT*4.+f-e.x*3.);float body=smoothstep(.06,-.04,length(e*vec2(.62,1.7))-.42);float tail=smoothstep(.05,-.03,abs(e.y)-(.06+max(0.,-e.x-.5)*.75))*step(-1.15,e.x)*step(e.x,-.45);float m=max(body,tail);vec3 fc=mix(vec3(1.4,.42,.10),vec3(.5,.25,1.5),step(.55,h11(f+2.)));q=mix(q,fc*(.55+.5*step(.0,sin(e.x*14.))),m*.92);q+=fc*exp(-dot(e,e)*.9)*.10;}vec2 b=vec2(u.x*7.,u.y*7.-uT*.9);vec2 bi=floor(b),bf=fract(b)-.5;q+=vec3(.3,.7,.8)*smoothstep(.03,.0,abs(length(bf-(h22(bi)-.5)*.6)-.07))*step(.93,h21(bi));gl_FragColor=vec4(q*1.5,1.);`:d.k==='game1'?`vec2 u=vU*2.-1.;float hz=u.y+.05;vec3 q=vec3(.03,.0,.07);if(hz<0.){float z=.35/-hz;vec2 g=vec2(u.x*z*2.2,z*1.5+uT*2.);vec2 a=abs(fract(g)-.5);q+=vec3(1.,.1,.55)*(smoothstep(.44,.5,a.x)+smoothstep(.42,.5,a.y))*exp(hz*-.2)*smoothstep(-.02,-.25,hz);}else{float r=length(vec2(u.x,u.y-.38));q+=mix(vec3(1.,.15,.4),vec3(1.,.75,.15),u.y+.2)*smoothstep(.42,.40,r)*step(.25,fract(u.y*9.)+u.y);}vec2 c0=u-vec2(.45*sin(uT*.9),-.55);q=mix(q,vec3(.2,1.3,1.5),smoothstep(.02,.0,max(abs(c0.x)-.13,abs(c0.y)-.05)));gl_FragColor=vec4(q*1.5*(.8+.2*sin(vU.y*500.)),1.);`:d.k==='game2'?`vec2 p=floor(vU*vec2(54.,50.));vec3 q=vec3(.0,.012,.03);vec2 i=floor((p-vec2(4.+3.*sin(floor(uT*2.)*.7),24.))/vec2(8.,7.));vec2 f=mod(p-vec2(4.+3.*sin(floor(uT*2.)*.7),24.),vec2(8.,7.));if(i.x>=0.&&i.x<6.&&i.y>=0.&&i.y<3.&&h21(i+floor(uT*.12))>.2){float a=abs(f.x-2.5);float on=step(f.x,5.)*step(f.y,4.)*step(.5,f.y+step(1.,a)*step(a,2.))*(1.-step(2.5,f.y)*step(f.y,3.5)*step(.6,a)*step(a,1.6));q+=on*mix(vec3(.1,1.,.6),vec3(.9,.3,1.),i.y*.5);}float sx=27.+20.*sin(uT*.8);q+=vec3(.2,.8,1.4)*step(abs(p.x-sx),3.)*step(abs(p.y-4.),1.);q+=vec3(1.4,1.2,.5)*step(abs(p.x-27.-20.*sin(floor(uT)*.8)),.5)*step(abs(p.y-6.-40.*fract(uT)),1.5);gl_FragColor=vec4(q*1.6,1.);`:
     d.k==='tv1'?'k=pow(k,vec3(2.2));gl_FragColor=vec4(k*1.9*(.86+.14*sin(vU.y*1100.))+.004,1.);':d.k==='tv2'?`vec2 u=(vU-vec2(.5,.46))*vec2(1.77,1.);float r=length(u),a=atan(u.y,u.x);vec3 q=mix(vec3(.10,.01,.12),vec3(.01,.05,.16),vU.y);float b=.17+.035*vn(vec2(abs(a)*6.,uT*3.))+.015*sin(uT*7.);q+=mix(vec3(1.4,.2,.6),vec3(.2,.7,1.5),vU.x)*(smoothstep(.012,.0,abs(r-b))+smoothstep(.007,.0,abs(r-b*1.5))*.5+exp(-abs(r-b)*22.)*.35);float n=floor(vU.x*40.),hh=.05+.26*vn(vec2(n*.9,uT*4.))*(.6+.4*sin(n*.35+uT));q+=mix(vec3(1.2,.25,.5),vec3(.2,.6,1.4),vU.x)*step(vU.y,hh)*step(.2,fract(vU.x*40.))*step(.25,fract(vU.y*34.));gl_FragColor=vec4(q*1.4,1.);`:
     d.k==='screen'?'k=pow(k,vec3(2.2));k*=.8+.2*sin(vU.y*900.);gl_FragColor=vec4(k*1.7+.006,1.);':`float a=k.g;float f=${d.k==='kanji2'?'(vn(vec2(uT*14.,s))<.10?.45:1.)':'1.'};vec3 q=c*a*3.0*f+vec3(1.)*pow(a,6.)*.8*f;gl_FragColor=vec4(q+vec3(.006),1.);`}}`}));
   m.position.set(d.x,d.y,d.z);m.rotation.y=d.ry;m.name=d.k;G.add(m);if(d.k==='screen')live.push(tex);if(d.k==='tv1')ktv=tex;}
  // the wall screen shows a slow skyline equaliser
  G.userData.level=s=>{const {c,x}=cache.level.userData;x.fillStyle='#000';x.fillRect(0,0,250,100);x.fillStyle='#fff';x.font='700 72px '+L;x.fillText(s,125,54);cache.level.needsUpdate=true;};
  G.userData.sing=t=>{if(!ktv||t-kt<.12)return;kt=t;const {c,x}=ktv.userData,w=1024,h=576,L0=4.4,i=Math.floor(t/L0)%SONG.length,f=(t/L0)%1;const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#1b0f45');g.addColorStop(.55,'#53215f');g.addColorStop(1,'#0c2a5c');x.shadowBlur=0;x.fillStyle=g;x.fillRect(0,0,w,h);
    for(let k=0;k<46;k++){const r=Math.abs(Math.sin(k*91.7)*43758.5)%1,X=((r*w*1.2-t*(8+r*22))%w+w)%w,H=60+r*230;x.fillStyle=`rgba(8,8,34,${.35+.3*(k%3)/2})`;x.fillRect(X,h-H,34,H);x.fillStyle=k%4?'rgba(130,200,255,.5)':'rgba(255,130,190,.6)';for(let q=0;q<5;q++)if((k*q)%3)x.fillRect(X+6+(q%2)*13,h-H+12+q*22,7,5);}
    x.strokeStyle='rgba(180,220,255,.22)';x.lineWidth=2;for(let k=0;k<50;k++){const X=(k*83)%w,Y=(k*137+t*520)%h;x.beginPath();x.moveTo(X,Y);x.lineTo(X-5,Y+26);x.stroke();}
    x.textAlign='left';x.textBaseline='middle';const line=(s,Y,p,sz)=>{x.font='700 '+sz+'px '+L;const W=Math.min(w-70,x.measureText(s).width),X=(w-W)/2;x.shadowColor='#000';x.shadowBlur=12;x.fillStyle=p===0?'rgba(255,255,255,.55)':'#fff';x.fillText(s,X,Y,W);if(p>0){x.save();x.beginPath();x.rect(X-6,Y-sz,(W+12)*p,sz*2);x.clip();x.shadowColor='#ff5fae';x.shadowBlur=22;x.fillStyle='#ffb3d6';x.fillText(s,X,Y,W);x.restore();}};
    line(SONG[i],h*.60,Math.min(1,f*1.18),58);line(SONG[(i+1)%SONG.length],h*.78,0,40);x.shadowBlur=0;x.fillStyle='rgba(255,255,255,.75)';x.font='600 24px '+L;x.fillText('Night Rain, by Lumen',36,46);ktv.needsUpdate=true;};
  G.userData.update=t=>{for(const tx of live){const {c,x}=tx.userData,w=c.width,h=c.height;const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#04102a');g.addColorStop(1,'#1c4fa8');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#ff7a4a';x.beginPath();x.arc(w*.7,h*.42,74,0,7);x.fill();for(let l=0;l<3;l++){x.fillStyle=['#12357c','#0a2050','#050d24'][l];for(let i=0;i<34;i++){const a=Math.sin(i*12.9+l*7)*43758.5,r=a-Math.floor(a);const H=h*(.22+.42*r*(1-l*.16)+.06*Math.sin(t*(1.1+r)+i))*(1-l*.2);x.fillRect(((i*31-t*(4+l*7))%(34*31)+34*31)%(34*31)-60,h-H,26,H);}}
     x.textAlign='left';x.fillStyle='#fff';x.font='600 30px '+L;x.fillText('Radio 88.0',34,48);x.globalAlpha=.7;x.font='500 20px '+L;x.fillText('Rain for circuits, side B',34,78);x.globalAlpha=1;tx.needsUpdate=true;}};
  return G;}

// planar reflections for the wet floor, plus the two captured reflection rooms
export class Mirror{constructor(){this.cam=new T.PerspectiveCamera();this.rt=null;}
  size(w,h){this.rt&&this.rt.dispose();this.rt=new T.WebGLRenderTarget(w>>1,h>>1,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});env.uRefl.value=this.rt.texture;env.uRes.value.set(w,h);}
  render(r,scene,cam,h=0){env.uPlane.value=h;const c=this.cam;c.projectionMatrix.copy(cam.projectionMatrix);const S=new T.Matrix4().set(1,0,0,0,0,-1,0,2*h,0,0,1,0,0,0,0,1);
    // reflect across y=0 but keep handedness: the image comes out upside down and the floor samples it with v flipped
    c.matrixWorld.multiplyMatrices(S,cam.matrixWorld).multiply(new T.Matrix4().makeScale(1,-1,1));c.matrixWorldInverse.copy(c.matrixWorld).invert();c.matrixAutoUpdate=false;c.matrixWorldAutoUpdate=false;
    const P=c.projectionMatrix;
    // oblique near plane at the floor
    const pl=new T.Plane(new T.Vector3(0,1,0),-h-.004).applyMatrix4(c.matrixWorldInverse),q=new T.Vector4(),e=P.elements,cp=new T.Vector4(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);
    const inv=P.clone().invert();q.set(Math.sign(cp.x)*Math.sign(e[0]),Math.sign(cp.y)*Math.sign(e[5]),1,1).applyMatrix4(inv);cp.multiplyScalar(2/cp.dot(q));e[2]=cp.x;e[6]=cp.y;e[10]=cp.z+1;e[14]=cp.w;c.projectionMatrixInverse.copy(P).invert();
    c.position.setFromMatrixPosition(c.matrixWorld);env.uMirror.value=1;env.uRefl.value=null;const off=[],all=[],fr=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,c.matrixWorldInverse)),sp=new T.Sphere();
    // the clipped mirror camera confuses the built-in culling, so test against the plain one here
    scene.traverseVisible(o=>{if(!o.isSkinnedMesh&&!o.userData.chunk)return;const e=o.matrixWorld.elements,p=cam.position;sp.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);if(o.isSkinnedMesh&&Math.hypot(e[12]-p.x,e[14]-p.z)>6.5||sp.center.y+sp.radius<h||o.userData.chunk&&(o.userData.far?sp.center.distanceTo(p)-sp.radius>7:sp.center.distanceTo(p)-sp.radius>18)||!fr.intersectsSphere(sp))off.push(o);else{all.push(o);o.frustumCulled=false;}});for(const o of off)o.visible=false;r.setRenderTarget(this.rt);
    const gl=r.getContext();r.render(scene,c);for(const o of off)o.visible=true;for(const o of all)o.frustumCulled=true;env.uMirror.value=0;env.uRefl.value=this.rt.texture;r.setRenderTarget(null);}
}
export function captureRooms(r,scene){const mk=()=>new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const black=new T.CubeTexture(Array.from({length:6},()=>{const c=document.createElement('canvas');c.width=c.height=2;return c;}));black.needsUpdate=true;env.cIn.value=env.cOut.value=env.cBack.value=env.cLow.value=black;env.uMirror.value=1;
  let last;for(let i=0;i<2;i++){const a=mk(),b=mk(),d=mk(),e=mk();const e2=mk(),e3=mk();for(const [rt,p] of [[a,[5.6,1.7,-4.6]],[b,[-2.7,1.7,-4]],[d,[5,1.6,10.6]],[e,[9,-1.9,-9]],[e2,[6.4,-5.5,-8.6]],[e3,[1.4,5.8,-4]]]){const c=new T.CubeCamera(.1,4000,rt);c.position.set(...p);c.updateMatrixWorld(true);c.update(r,scene);}last&&last.forEach(x=>x.dispose());env.cIn.value=a.texture;env.cOut.value=b.texture;env.cBack.value=d.texture;env.rooms=[[e,[-.05,-3.6,-12.8],[13.5,-.42,.2],[9,-1.9,-9]],[e2,[2.6,-7.2,-14.2],[10.2,-4.4,-2.4],[6.4,-5.5,-8.6]],[e3,[-70,-60,-80],[70,70,80],[1.4,5.8,-4]]].map(([t,...v])=>[t.texture,...v.map(q=>new T.Vector3(...q))]);env.room=-1;setRoom(0);last=[a,b,d,e,e2,e3];}env.uMirror.value=0;}
// one reflection room is shared by the lounge, the loft and the rooftop: whichever you are in
export function setRoom(i){if(env.room===i)return;env.room=i;const [t,a,b,c]=env.rooms[i];env.cLow.value=t;env.uB0.value.copy(a);env.uB1.value.copy(b);env.uBc.value.copy(c);}
