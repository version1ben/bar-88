// Relax mode: no orders, no clock, no hearts. Wander, take any free seat, sip a drink and listen to the rain.
import * as T from 'three';
import * as A from './audio.js';
const $=i=>document.getElementById(i),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)],ez=k=>k*k*(3-2*k);
export const Relax={
  beginRelax(){this.theme={};this.events=[];this.goals=[];this.hintStep=9;this.rn=6;this.everSat=false;$('hud').classList.remove('zone');this.fz=false;},
  relaxTick(dt){if(!this.study)this.gossip(dt);if((this.cw=(this.cw||0)-dt)<0){this.cw=1;A.crowd(clamp(this.guests.filter(g=>g.p.g.position.distanceTo(this.cam.position)<11).length*1.3,3,16)*(this.study?.5:1));}
    // people still come and go
    if((this.rn-=dt)<0){this.rn=rnd(3.5,7);if(this.guests.length<29){this.spawn(false);this.pairs();}}
    this.move(dt);this.interact(dt);const h=this.sat?(this.satT<7?(this.study?'Drag to look around. Click to take a sip.':'Click to take a sip. Walk to get up.'):''):this.everSat?'':'W A S D to walk. Click any free seat to sit down.';if(h!==this.hh){this.hh=h;$('hint').textContent=h;$('hint').hidden=!h;}},
  // guests bring their own drinks tonight
  chill(g){const d=pick(this.menu());g.cup=this.cupMesh({cup:d.need[0],ing:d.need.slice(1).map(id=>({id}))});this.scene.add(g.cup);this.setCup(g);g.st='drink';g.t=rnd(100,280);},
  sit(s){this.sat=s;this.satT=0;this.sipT=0;this.everSat=true;$('hud').classList.add('seated');s.free=false;this.vel.set(0,0,0);this.from={p:this.cam.position.clone(),yaw:this.yaw,pitch:this.pitch};this.toYaw=this.yaw+Math.atan2(Math.sin(s.ry+Math.PI-this.yaw),Math.cos(s.ry+Math.PI-this.yaw));
    // your own drink if you carried one over, otherwise one on the house
    const a=this.active(),y=s.y0;this.house=!(a&&a.ing.length);if(this.house){const d=pick(this.menu().slice(-8));this.mine=this.cupMesh({cup:d.need[0],ing:d.need.slice(1).map(id=>({id}))});}else this.mine=a.mesh;this.mine.removeFromParent();this.mine.scale.setScalar(1);this.scene.add(this.mine);const k=s.k==='stool'?0:.10;this.mineAt=new T.Vector3(s.tx-Math.cos(s.ry)*k,s.ty+y,s.tz+Math.sin(s.ry)*k);this.mine.position.copy(this.mineAt);A.tink(1500,.03);A.step(false);},
  stand(){if(!this.sat)return;this.sat.free=true;this.sat=null;$('hud').classList.remove('seated');this.mine.removeFromParent();this.mine=null;this.pitch=clamp(this.pitch,-.6,.6);if(this.held.length)this.layout();},
  sip(){if(this.satT>1.2&&this.sipT<=0){this.sipT=3;setTimeout(()=>this.sat&&A.tink(2100,.02),2600);}},
  seated(dt){const s=this.sat,k=this.keys,y=s.y0;this.satT+=dt;if(this.satT>1&&(k.KeyW||k.KeyA||k.KeyS||k.KeyD||k.ArrowUp||k.ArrowDown)){this.stand();return false;}
    if(k.ArrowLeft)this.yaw+=dt*1.4;if(k.ArrowRight)this.yaw-=dt*1.4;const e=ez(Math.min(1,this.satT/1.2)),c=this.cam.position,f=[Math.sin(s.ry),Math.cos(s.ry)],t=this.time;if(this.satT<1.2){this.yaw=this.from.yaw+(this.toYaw-this.from.yaw)*e;this.pitch=this.from.pitch+(-.06-this.from.pitch)*e;}
    const X=s.x+f[0]*.06,Y=y+s.h+.74+.004*Math.sin(t*1.25),Z=s.z+f[1]*.06,p=this.from.p;c.set(p.x+(X-p.x)*e,p.y+(Y-p.y)*e,p.z+(Z-p.z)*e);this.cam.rotation.set(this.pitch+.0015*Math.sin(t*1.25),this.yaw,0,'YXZ');this.rig.visible=false;
    // the glass travels from the table to you and back
    if(this.sipT>0){this.sipT-=dt;const q=ez(clamp(Math.min(this.sipT,3-this.sipT)*1.25,0,1)),h=new T.Vector3(.015,-.135,-.20).applyEuler(this.cam.rotation).add(c);this.mine.position.lerpVectors(this.mineAt,h,q);this.mine.rotation.set(0,this.yaw,0);this.mine.rotateX(.45*clamp((q-.8)*5,0,1));if(this.sipT<=0){this.mine.position.copy(this.mineAt);this.mine.rotation.set(0,0,0);}}
    return true;},
};
