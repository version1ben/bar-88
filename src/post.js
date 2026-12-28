import * as T from 'three';
import {NOISE} from './glsl.js';
const VS=`varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
export class Post{
  constructor(r){
    this.r=r;this.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);this.scene=new T.Scene();
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
    this.quad=new T.Mesh(g);this.quad.frustumCulled=false;this.scene.add(this.quad);
    const M=(fs,u)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 vUv;\n'+fs,uniforms:u,depthTest:false,depthWrite:false});
    this.down=M(`uniform sampler2D t;uniform vec2 px;uniform float first;
      vec3 s(vec2 o){vec3 c=max(texture2D(t,vUv+o*px).rgb,vec3(0));return first>.5?min(c,vec3(24.))/(1.+max(c.r,max(c.g,c.b))*.08):c;}
      void main(){vec3 a=s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1));
      vec3 b=s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,2))+s(vec2(0,-2));vec3 c=s(vec2(-2,-2))+s(vec2(2,-2))+s(vec2(-2,2))+s(vec2(2,2));
      gl_FragColor=vec4(a*.125+s(vec2(0))*.125+b*.0625+c*.03125,1.);}`,{t:{},px:{value:new T.Vector2()},first:{value:0}});
    this.up=M(`uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0);
      for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){float w=(x==0?2.:1.)*(y==0?2.:1.)/16.;c+=w*texture2D(t,vUv+vec2(x,y)*px*1.3).rgb;}
      gl_FragColor=vec4(mix(texture2D(b,vUv).rgb,c,k),1.);}`,{t:{},b:{},px:{value:new T.Vector2()},k:{value:.62}});
    // volumetric haze inside the cafe: marches the baked light volume
    this.vol=M(`precision highp sampler3D;uniform sampler2D dep;uniform sampler3D uV0,uV1,uV2;uniform vec3 uVmin,uVsize,cp;uniform mat4 ipv;uniform float uT,dens,uCity;${NOISE}
      void main(){float z=texture2D(dep,vUv).r;vec4 p=ipv*vec4(vUv*2.-1.,z*2.-1.,1.);vec3 e=p.xyz/p.w;vec3 d=e-cp;float L=length(d);d/=L;
      vec3 a=(uVmin-cp)/d,b=(uVmin+uVsize-cp)/d;vec3 mn=min(a,b),mx=max(a,b);float t0=max(max(mn.x,mn.y),max(mn.z,0.)),t1=min(min(mx.x,mx.y),min(mx.z,min(L,24.)));
      vec3 s=vec3(0);float od=0.;if(t1>t0){float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float dt=(t1-t0)/14.;
      for(int i=0;i<14;i++){vec3 q=cp+d*(t0+dt*(float(i)+j));vec3 u=(q-uVmin)/uVsize;
        vec3 l=vec3(texture(uV0,u).r,texture(uV1,u).r,texture(uV2,u).r);
        float n=.55+.9*vn(q.xz*1.1+vec2(uT*.12,q.y*1.7-uT*.05));float k=dens*n*dt;s+=min(l,vec3(3.))*k*exp(-od);od+=k*.5;}}
      gl_FragColor=vec4(s,exp(-od));}`,{dep:{},uV0:{},uV1:{},uV2:{},uVmin:{value:new T.Vector3()},uVsize:{value:new T.Vector3(1,1,1)},cp:{value:new T.Vector3()},ipv:{value:new T.Matrix4()},uT:{value:0},uCity:{value:1},dens:{value:.0062}});
    this.comp=M(`uniform sampler2D t,b,v;uniform vec2 px,vpx;uniform float uT,exposure,useV,fade,bloom,focus;${NOISE}
      vec3 aces(vec3 c){c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);
        return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
      void main(){vec2 q=vUv-.5;float r2=dot(q,q);vec2 o=q*r2*.006;
        vec3 c=vec3(texture2D(t,vUv+o).r,texture2D(t,vUv).g,texture2D(t,vUv-o).b);
        // light sharpening, held inside the range of the neighbours so edges never ring
        {vec2 e=1./vec2(textureSize(t,0));vec3 n0=texture2D(t,vUv+vec2(e.x,0)).rgb,n1=texture2D(t,vUv-vec2(e.x,0)).rgb,n2=texture2D(t,vUv+vec2(0,e.y)).rgb,n3=texture2D(t,vUv-vec2(0,e.y)).rgb;vec3 lo=min(c,min(min(n0,n1),min(n2,n3))),hi=max(c,max(max(n0,n1),max(n2,n3)));c=clamp(c+(c-(n0+n1+n2+n3)*.25)*.55,lo,hi);}
        if(useV>.5){vec4 s=vec4(0);for(int i=0;i<4;i++){vec2 k=vec2(i&1,i>>1)*2.-1.;s+=texture2D(v,vUv+k*vpx*.9);}s*=.25;c=c*s.a+s.rgb;}
        vec3 bl=texture2D(b,vUv).rgb;c=mix(c,bl,bloom);
        c*=exposure*(1.-r2*.85);
        float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.12);
        c=aces(c);c=mix(c,c*c*(3.-2.*c),.22);
        c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
        float g=h21(gl_FragCoord.xy+fract(uT*7.13)*511.)-.5;c+=g*.028*(1.-.5*l);
        gl_FragColor=vec4(c*fade,1.);}`,{t:{},b:{},v:{},px:{value:new T.Vector2()},vpx:{value:new T.Vector2()},uT:{value:0},exposure:{value:1.36},useV:{value:0},fade:{value:1},bloom:{value:.11},focus:{value:0}});
  }
  size(w,h){
    [this.main,this.v,...(this.mips||[]),...(this.ups||[])].forEach(x=>x&&x.dispose());
    const o={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false};
    this.main=new T.WebGLRenderTarget(w,h,{...o,depthBuffer:true,samples:4});this.main.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);
    this.v=new T.WebGLRenderTarget(w>>1,h>>1,o);this.mips=[];this.ups=[];
    let a=w,b=h;for(let i=0;i<7;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);this.mips.push(new T.WebGLRenderTarget(a,b,o));this.ups.push(new T.WebGLRenderTarget(a,b,o));}
  }
  pass(m,rt){this.quad.material=m;this.r.setRenderTarget(rt);this.r.render(this.scene,this.cam);}
  render(scene,cam,t){
    const r=this.r;r.setRenderTarget(this.main);r.render(scene,cam);
    if(this.volOn){const u=this.vol.uniforms;u.dep.value=this.main.depthTexture;u.cp.value.copy(cam.position);u.ipv.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);u.uT.value=t;this.pass(this.vol,this.v);}
    let src=this.main.texture,sw=this.main.width,sh=this.main.height;
    this.mips.forEach((m,i)=>{const u=this.down.uniforms;u.t.value=src;u.px.value.set(1/sw,1/sh);u.first.value=i?0:1;this.pass(this.down,m);src=m.texture;sw=m.width;sh=m.height;});
    let last=this.mips[6];for(let i=5;i>=0;i--){const u=this.up.uniforms;u.t.value=last.texture;u.b.value=this.mips[i].texture;u.px.value.set(1/last.width,1/last.height);this.pass(this.up,this.ups[i]);last=this.ups[i];}
    const u=this.comp.uniforms;u.t.value=this.main.texture;u.b.value=last.texture;u.v.value=this.v.texture;u.vpx.value.set(1/this.v.width,1/this.v.height);u.useV.value=this.volOn?1:0;u.uT.value=t;this.pass(this.comp,null);
  }
}
