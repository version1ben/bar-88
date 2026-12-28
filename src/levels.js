// Four floors: the main bar, the Copper lounge under it, the Cloud loft under that, and the rooftop. Stairs, routes and the glass lift.
import * as T from 'three';
import {dynMat,specialMat} from './gfx.js';
import * as A from './audio.js';
import {uT} from './city.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ez=k=>k*k*(3-2*k);
export const H=[0,-3.6,-7.2,4,7.8],FLOOR=['the main bar','the Copper lounge','the Cloud loft','the rooftop','the secret spot'],SIGN=['88','87','86','RF'];
// collider tags that stop the player and the guests on each floor (8, the lift, always counts)
const PT=[[0,2,7],[1,2],[4,2],[6,7],[9]],GT=[[0,2,3,7],[1,5],[4],[6,7]];
const well={x0:5.5,x1:7.3,z0:-7.6,z1:-2.9,t:(x,z)=>(z+7.6)/4.7,top:[6.4,-2.45],bot:[6.4,-7.9],tag:2};
export const ST=[{...well,lo:1,hi:0},{...well,lo:2,hi:1},{lo:0,hi:3,x0:-.2,x1:5.6,z0:-15.9,z1:-14.2,t:x=>(x+.2)/5.8,top:[6.1,-15.05],bot:[-.6,-15.05],tag:7}];
const ORD=[2,1,0,3],sy=(s,x,z)=>H[s.lo]+(H[s.hi]-H[s.lo])*clamp(s.t(x,z),0,1),inS=(s,x,z)=>x>s.x0&&x<s.x1&&z>s.z0&&z<s.z1;
const boxes=l=>{const P=[],N=[],I=[];for(const [w,h,d,x,y,z] of l){const g=new T.BoxGeometry(w,h,d).translate(x,y,z),b=P.length/3;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);I.push(...[...g.index.array].map(i=>i+b));}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);return g;};
// the ladder to the hidden spot: where it stands, and where you are at its foot and its head
export const LAD={x:14.2,z:-10.98,foot:[14.2,-11.42],head:[14.2,-10.22],on:-11.36};
export const Levels={
  makeNav(lv){const S=.18,x0=-7.2,z0=-27.4,nx=126,nz=228,b=new Uint8Array(nx*nz),R=.19;for(const c of this.meta.col)if(GT[lv].includes(c[4]))for(let j=Math.floor((c[1]-R-z0)/S);j<=Math.ceil((c[3]+R-z0)/S);j++)for(let i=Math.floor((c[0]-R-x0)/S);i<=Math.ceil((c[2]+R-x0)/S);i++){if(i<0||j<0||i>=nx||j>=nz)continue;const x=x0+i*S,z=z0+j*S;if(x>c[0]-R&&x<c[2]+R&&z>c[1]-R&&z<c[3]+R)b[j*nx+i]=1;}
    const no=lv===1?(x,z)=>z>.05:lv===2?(x,z)=>z>-2.5:(x,z)=>x>11.2&&z<1.6||z>6.6&&x>11.3||(lv?x<5.8&&z<-13.4:x>-.4&&z<-13.6&&z>-16.4);
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)if(no(x0+i*S,z0+j*S))b[j*nx+i]=1;const cell=(x,z)=>[Math.round((x-x0)/S),Math.round((z-z0)/S)],pt=(i,j)=>[x0+i*S,z0+j*S];
    const n={S,nx,nz,b,cell,pt};const door=[this.door,[6.4,-8.1],[6.4,-8.1],[6.4,-14.6]][lv];const [di,dj]=cell(...door),reach=new Int32Array(nx*nz).fill(-1),q=[dj*nx+di];reach[q[0]]=0;for(let h=0;h<q.length;h++){const c=q[h],i=c%nx,j=c/nx|0;for(const [a,e] of [[1,0],[-1,0],[0,1],[0,-1]]){const I=i+a,J=j+e,k=J*nx+I;if(I<0||J<0||I>=nx||J>=nz||b[k]||reach[k]>=0)continue;reach[k]=reach[c]+1;q.push(k);}}n.reach=reach;return n;},
  // the way from one floor to another, one flight at a time; stair ends carry the flight and the floor they lead to
  route(x,z,X,Z,a,b){if(a===b)return this.path(x,z,X,Z,a);const i=ORD.indexOf(a),n=ORD[i+Math.sign(ORD.indexOf(b)-i)],k=ST.findIndex(s=>s.lo===a&&s.hi===n||s.hi===a&&s.lo===n),s=ST[k],up=s.hi===n,P=up?s.bot:s.top,Q=up?s.top:s.bot;return [...this.path(x,z,...P,a),P,[...Q,k,n],...this.route(...Q,X,Z,n,b)];},
  stairY:(k,x,z)=>sy(ST[k],x,z),
  onStairs:(x,z)=>inS(ST[0],x,z)||inS(ST[2],x,z),
  // put the player somewhere at once
  place(lv,x,z){this.climb=null;this.lv=lv;this.st=null;this.cab=false;this.pos.set(x,H[lv],z);this.vel.set(0,0,0);},
  // which floor or flight is under the player's feet
  track(p){const L=this.lift;this.cab=p.z>7.12&&Math.abs(p.x-12.5)<1.05&&(this.cab||!L.mv&&L.at===this.lv||this.intro>0);if(this.cab){this.st=null;return L.y;}
    const s=this.st;if(s){if(!inS(s,p.x,p.z)){this.lv=s.t(p.x,p.z)>.5?s.hi:s.lo;this.st=null;}}else for(const q of ST)if(inS(q,p.x,p.z)){const t=q.t(p.x,p.z);if(q.hi===this.lv&&t>.5||q.lo===this.lv&&t<=.5){this.st=q;break;}}
    return this.st?sy(this.st,p.x,p.z):H[this.lv];},
  blocks(c){const t=c[4];return t===8||(this.st?t===this.st.tag:!this.cab&&PT[this.lv].includes(t));},
  // guests on other floors are not drawn unless there is a way to see them
  sees(g){const f=g.fl,l=this.lv,c=this.cam.position,G=g.p.g.position;if(g.boxed)return false;if(f===l||f===3&&l===4||this.cab||this.intro>0)return true;const s=this.st;if(s&&(f===s.lo||f===s.hi))return true;if(l<3&&f<3)return Math.abs(f-l)<2&&Math.hypot(c.x-6.4,c.z+5.3)<4.2;return l<2&&f!==1&&f!==2&&c.z<-12&&(l>=3||G.z<-8);},
  // ---------------------------------------------------------------- the glass lift
  makeLift(){const car=new T.Group(),cu=dynMat({color:[.70,.40,.20],rough:.26,metal:1}),dk=dynMat({color:[.05,.05,.06],rough:.3,metal:.5}),led=dynMat({color:[.12,.6,1],emis:1.1}),pk=dynMat({color:[1,.16,.5],emis:1.1}),warm=dynMat({color:[1,.62,.32],emis:1.0}),gl=specialMat('glassy');gl.side=T.DoubleSide;
    const add=(p,g,m,o=0)=>{const q=new T.Mesh(g,m);q.renderOrder=o;p.add(q);return q;},cx=12.5,z0=7.24,z1=9.34,zc=(z0+z1)/2,w=.96,h=2.58;
    // cabin: a copper frame, glass on three sides, a dark stone floor and a glowing ceiling
    add(car,boxes([[1.92,.09,2.1,cx,-.045,zc]]),dk);add(car,boxes([[1.92,.05,2.1,cx,h+.06,zc]]),dk);
    add(car,boxes([...[-w,w].flatMap(x=>[z0+.02,z1-.02].map(z=>[.055,h,.055,cx+x,h/2,z])),...[0,.98,h].flatMap(y=>[[.05,.05,2.1,cx-w,y+.02,zc],[.05,.05,2.1,cx+w,y+.02,zc],[1.92,.05,.05,cx,y+.02,z1]]),[.03,.03,1.7,cx-w+.09,1.0,zc],[.92,.03,.03,cx-.36,1.0,z1-.09]]),cu);
    add(car,boxes([[.012,h,2.0,cx-w,h/2,zc],[.012,h,2.0,cx+w,h/2,zc],[1.86,h,.012,cx,h/2,z1]]),gl,6);
    add(car,boxes([[1.5,.012,.05,cx,h+.02,z0+.35],[1.5,.012,.05,cx,h+.02,z1-.35],[.05,.012,1.4,cx-.73,h+.02,zc],[.05,.012,1.4,cx+.73,h+.02,zc]]),warm);
    add(car,boxes([[.014,.014,2.0,cx-w+.05,.02,zc],[.014,.014,2.0,cx+w-.05,.02,zc]]),led);add(car,boxes([[1.8,.014,.014,cx,.02,z1-.05]]),pk);
    // the panel of floors, straight ahead as you step in
    const cv=document.createElement('canvas');cv.width=256;cv.height=560;const tx=new T.CanvasTexture(cv);const pm=new T.ShaderMaterial({uniforms:{t:{value:tx}},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D t;varying vec2 vU;void main(){vec3 k=texture2D(t,vU).rgb;gl_FragColor=vec4(k*k*1.7,1.);}'});const pan=add(car,new T.PlaneGeometry(.56,1.225),pm);pan.position.set(cx+.52,1.42,z1-.075);pan.rotation.y=Math.PI;add(car,boxes([[.61,1.28,.03,cx+.52,1.42,z1-.055]]),cu);
    // doors: glass in a copper frame, with the seam lit
    const door=(p,s)=>{const d=new T.Group(),W=1.0,X=0;add(d,boxes([[.05,2.5,.05,-W/2+.025,0,0],[.05,2.5,.05,W/2-.025,0,0],[W,.06,.05,0,1.22,0],[W,.10,.05,0,-1.20,0],[W,.03,.05,0,-.22,0]]),cu);add(d,boxes([[W-.08,2.4,.012,0,0,0]]),gl,6);add(d,boxes([[.008,2.4,.058,-s*(W/2-.004),0,0]]),led);d.position.set(cx+s*.5,1.27,7.11);p.add(d);return d;};
    const D=[door(car,-1),door(car,1)],shut=H.slice(0,4).map(y=>{const g=new T.Group();door(g,-1);door(g,1);g.position.y=y;this.scene.add(g);return g;});
    // privacy glass: it goes milky while guests step in and out of sight
    const fr=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{o:{value:0}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float o;varying vec3 p;void main(){float g=.75+.25*smoothstep(0.,2.6,p.y);gl_FragColor=vec4(vec3(.62,.40,.24)*g,o*.985);}'});const frost=add(car,boxes([[1.86,h,2.0,cx,h/2,zc]]),fr,7);frost.visible=false;
    // a call button on the frame beside the doors, on every floor
    const idle=dynMat({color:[.12,.7,1],emis:1.3}),lit=dynMat({color:[1,.5,.12],emis:2.2}),call=H.slice(0,4).map(y=>{const g=new T.Group();add(g,boxes([[.17,.34,.03,0,0,0]]),cu);add(g,boxes([[.14,.31,.012,0,0,-.012]]),dk);const r=add(g,new T.TorusGeometry(.045,.006,10,32),idle);r.position.z=-.020;const b=add(g,new T.CylinderGeometry(.030,.030,.02,24).rotateX(Math.PI/2),idle);b.position.z=-.020;const a=add(g,new T.ConeGeometry(.018,.026,3),idle);a.position.set(0,.105,-.020);const c=add(g,new T.ConeGeometry(.018,.026,3).rotateZ(Math.PI),idle);c.position.set(0,-.105,-.020);g.position.set(11.46,y+1.22,6.785);this.scene.add(g);return [r,b,a,c];});
    // arrival lamps and the spill of light across the floor
    const lamp=dynMat({color:[1,.55,.2],emis:.05});for(const [x,z] of [[11.72,6.80],[13.28,6.80]]){const b=add(car,new T.SphereGeometry(.036,20,14),lamp);b.position.set(x,2.64,z);}
    const spill=(z,c)=>{const m=add(car,new T.PlaneGeometry(2.6,2.1),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{uT,o:{value:0}},vertexShader:'varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float o;varying vec2 vU;void main(){float d=(vU.y+1.)*.5,w=max(o,.001)*(.68+d*.35),e=.03+d*.22;float a=smoothstep(w+e,w-e,abs(vU.x))*exp(-d*2.6)*smoothstep(1.,.75,d)*smoothstep(0.,.12,o);gl_FragColor=vec4(${c}*a,1.);}`}),7);m.rotation.x=-Math.PI/2;m.position.set(cx,.024,z);return m;};const out=spill(5.92,'vec3(.50,.27,.12)');
    this.scene.add(car);const L={car,D,shut,open:0,at:0,to:0,y:0,v:0,mv:0,lamp,out,glow:0,wt:0,frost,fk:0,cv,tx,ride:null,call:null,ct:0,btn:l=>call.forEach((q,i)=>q.forEach(m=>m.material=i===l?lit:idle))};this.lift=L;this.liftPanel(0);return L;},
  liftPanel(hot){const L=this.lift,x=L.cv.getContext('2d');x.fillStyle='#07060c';x.fillRect(0,0,256,560);[3,0,1,2].forEach((l,i)=>{const y=20+i*134,on=l===hot;x.strokeStyle=on?'#ff9a4a':'#35dcff';x.lineWidth=5;x.fillStyle=on?'rgba(255,140,60,.28)':'rgba(53,220,255,.10)';x.beginPath();x.roundRect(14,y,228,118,16);x.fill();x.stroke();x.fillStyle=on?'#ffd9a6':'#d5f7ff';x.textAlign='center';x.font='700 54px "Avenir Next",sans-serif';x.fillText(SIGN[l],128,y+58);x.font='700 24px "Avenir Next",sans-serif';x.lineWidth=2.5;x.beginPath();x.roundRect(28,y+16,36,36,8);x.stroke();x.fillText(4-i,46,y+43);x.font='600 27px "Avenir Next",sans-serif';x.fillText(['Main bar','Copper lounge','Cloud loft','Rooftop'][l],128,y+97);});L.tx.needsUpdate=true;},
  // where each button sits, for looking and clicking
  liftButtons(){const L=this.lift;return [3,0,1,2].map((l,i)=>({l,x:13.02,y:L.y+1.42+.6125-(20+59+i*134)/560*1.225,z:9.265}));},
  ridesTo(l){const L=this.lift;if(L.mv||l===L.at)return;L.ride=l;this.liftPanel(l);A.tones([76,83],.05,.07);},
  callLift(){const L=this.lift;if(L.call===this.lv)return;L.call=this.lv;L.ct=14;L.btn(this.lv);A.tones([79],.06,.07,'sine');},
  liftTick(dt){const L=this.lift,pp=this.pos,near=(p)=>Math.abs(p.x-12.5)<1.25&&p.z>5.1&&p.z<7.15,close=Math.abs(pp.x-12.5)<1.9&&pp.z>4.2&&pp.z<7.15,here=Math.hypot(pp.x-12.5,pp.z-7)<7;let want=0,vol=clamp(1-Math.hypot(pp.x-12.5,pp.y-L.y,pp.z-7)/16,.08,1);
    if(this.intro>0){want=this.intro<2.4?1:0;const t=clamp((6.2-this.intro)/3.8,0,1);L.y=-34*(1-t)*(1-t);L.at=L.to=0;L.ride=null;if(want&&!L.dg){L.dg=1;A.doors(1);}}
    else{L.dg=0;const G=this.guests,mine=this.state==='play'&&!this.cab&&!this.st&&close&&!this.sat,box=G.filter(g=>g.boxed||g.gone),thru=G.some(g=>!g.boxed&&!g.gone&&g.fl===0&&(g.st==='walk'||g.st==='exit')&&(g.p.g.position.z>=6.75&&Math.abs(g.p.g.position.x-12.5)<1.25||L.wt<3&&L.call===null&&near(g.p.g.position)));// a call from the player goes first; it lapses if you walk off or never step in
      if(mine&&(L.at!==this.lv||L.mv)&&L.call===null){L.call=this.lv;L.ct=14;L.btn(this.lv);}if(L.call!==null){if(L.at===L.call&&!L.mv)L.ct-=dt;if(this.cab||L.ct<=0||this.state!=='play'||this.lv!==L.call||Math.hypot(pp.x-12.5,pp.z-7)>9){L.call=null;L.btn(-1);}}
      L.wt=box.length&&!L.mv&&L.at===0&&!this.cab?L.wt+dt:0;
      if(!L.mv){L.y=H[L.at];if(L.ride!=null&&this.cab)L.to=L.ride;else if(!this.cab&&!(L.at===0&&G.some(g=>!g.boxed&&g.fl===0&&g.p.g.position.z>=7.15&&Math.abs(g.p.g.position.x-12.5)<1.25)))L.to=L.call!==null?L.call:mine?this.lv:thru||G.some(g=>g.boxed)?0:/* it knows which floor you are on and comes before you reach it */this.state==='play'&&!this.climb&&this.lv<4&&here?this.lv:L.at;else L.to=L.at;if(!this.cab)L.ride=null;
        const swap=L.at===0&&L.to===0&&!this.cab&&box.length&&!thru;L.fk=clamp(L.fk+(swap&&L.open<.02?dt*3.2:-dt*3.2),0,1);if(L.fk>=1)L.wt=0;if(L.fk>=1)for(const g of box){if(g.gone)this.remove(g);else g.boxed=false;}
        want=L.to===L.at&&!swap&&L.fk<.02&&(this.cab||mine||thru||L.call===L.at)?1:0;
        if(want&&L.open<.02&&!L.dn){L.dn=1;if(this.state==='play'){A.ding(.7*vol);A.doors(vol);}}if(!want&&L.open<.01)L.dn=0;
        if(L.to!==L.at&&L.open<.01){L.mv=1;L.v=0;if(this.state==='play'&&(this.cab||vol>.3))A.ride(Math.abs(H[L.to]-L.y)/2.2+1);this.onLevel&&this.onLevel(SIGN[L.to]);}}
      else{const d=H[L.to]-L.y,s=Math.sign(d),ac=this.cab?1.8:5,lim=Math.min(this.cab?2.3:8,Math.sqrt(2*ac*Math.abs(d))+.05);L.v+=clamp(s*lim-L.v,-dt*ac*1.2,dt*ac*1.2);if(Math.abs(L.v)>lim)L.v=s*lim;L.y+=L.v*dt;if(Math.abs(d)<.012||Math.sign(H[L.to]-L.y)!==s){L.y=H[L.to];L.at=L.to;L.mv=0;L.v=0;L.ride=null;if(this.cab)this.lv=L.at;this.liftPanel(L.at);this.onLevel&&this.onLevel(SIGN[L.at]);}}}
    const sp=.72;L.open=want?Math.min(1,L.open+dt*sp):Math.max(0,L.open-dt*sp*1.2);const e=ez(L.open),k=1-.5*e;[-1,1].forEach((s,i)=>{const d=L.D[i];d.scale.x=k;d.position.x=12.5+s*(e*.94+.5*k);});
    L.car.position.y=L.y;L.shut.forEach((g,l)=>g.visible=L.mv||L.at!==l||this.intro>2.4);L.frost.visible=L.fk>.01;L.frost.material.uniforms.o.value=ez(L.fk);
    const on=L.open>.02||want;L.glow+=((on?1:0)-L.glow)*(1-Math.exp(-(on?14:3)*dt));L.lamp.uniforms.uOrm.value.z=.05+L.glow*1.6;L.out.material.uniforms.o.value=e;},
  // ---------------------------------------------------------------- the ladder
  ladder(){const p=this.pos,L=LAD;return this.cab||this.st||this.sat||this.climb?0:this.lv===3&&Math.hypot(p.x-L.x,p.z-L.foot[1])<2.6?1:this.lv===4&&Math.hypot(p.x-L.x,p.z-L.head[1])<2.6?-1:0;},
  // walking into it is enough; no click needed
  bump(f,dt){const p=this.pos,d=this.ladder(),z=d>0?LAD.foot[1]:LAD.head[1],to=d>0?-Math.cos(this.yaw):Math.cos(this.yaw);this.bmp=d&&f>0&&to>.6&&Math.abs(p.x-LAD.x)<.42&&Math.abs(p.z-z)<.32?(this.bmp||0)+dt:0;if(this.bmp>.22)this.startClimb(d);},
  startClimb(d){if(this.climb||this.pour||!d)return;const w=(a)=>this.yaw+Math.atan2(Math.sin(a-this.yaw),Math.cos(a-this.yaw));this.climb={d,t:0,p:this.pos.clone(),yaw:this.yaw,pitch:this.pitch,to:w(Math.PI),r:0};this.bmp=0;this.vel.set(0,0,0);this.jy=this.jv=0;},
  climbTick(dt){const c=this.climb,p=this.pos,A0=c.d>0?.45:.75,B=1.75,C=c.d>0?.75:.25,y0=H[3],y1=H[4],from=c.d>0?y0:y1,to=c.d>0?y1:y0;c.t+=dt;const a=ez(clamp(c.t/A0,0,1)),b=clamp((c.t-A0)/B,0,1),e=ez(clamp((c.t-A0-B)/C,0,1)),k=b+(ez(b)-b)*.5,end=c.d>0?LAD.head:LAD.foot;
    p.x=c.p.x+(LAD.x-c.p.x)*a;p.z=c.p.z+(LAD.on-c.p.z)*a+(end[1]-LAD.on)*e;p.y=from+(to-from)*k;const r=Math.floor(k*9);if(r!==c.r){c.r=r;A.step(true);A.tink(520+r%2*70,.018);}
    // at the top you turn to the skyline
    this.yaw=c.yaw+(c.to-c.yaw)*a+(c.d>0?Math.PI/2*e:0);this.pitch=c.pitch+((c.d>0?.22:-.30)-c.pitch)*a+(c.d>0?-.27:.26)*e;const on=b>0&&b<1?1:0,s=Math.sin(k*9*Math.PI);this.cam.position.set(p.x+s*.022*on,p.y+1.66+Math.abs(s)*.018*on,p.z);this.cam.rotation.set(this.pitch,this.yaw,s*.012*on,'YXZ');this.rig.visible=false;
    if(e>=1){this.lv=c.d>0?4:3;p.y=H[this.lv];this.climb=null;if(this.lv===4&&!this.save.nook){this.save.nook=1;this.persist();this.toast('You found the secret spot');A.tones([72,79,84,88],.04,.12,'sine');}}},
  // guests wait for the doors before they walk through them
  liftBusy(g,w){const p=g.p.g.position;if(g.boxed||(this.lift.wt>=3||this.lift.call!==null)&&g.fl===0&&p.x>11.4&&p.z<6.75&&p.z>6&&w[1]>p.z)return true;return g.fl===0&&p.x>11.4&&(p.z>7.2&&w[1]<p.z||p.z<6.6&&p.z>6&&w[1]>p.z)&&(this.lift.at!==0||this.lift.mv||this.cab||this.lift.open<.75);},
};
