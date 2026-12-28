// Everything that turns a shift into a challenge: lives, goals, themed nights, surprise events and the zone.
import * as T from 'three';
import {dynMat} from './gfx.js';
import * as A from './audio.js';
import {uT} from './city.js';
const $=i=>document.getElementById(i),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
export const RANKS=[[0,'New on the floor'],[6,'Bartender'],[15,'Mixologist'],[30,'Head of the bar'],[50,'Legend of floor 88'],[80,'Nobody pours like you']];
export const rank=s=>RANKS.filter(r=>s>=r[0]).pop()[1];
const THEMES=[{name:'Payday',txt:'Drinks pay 40% more, but nobody likes to wait',pay:1.4,pat:.82},{name:'Memory night',txt:'Half the orders hide the recipe and pay double',mem:.5},{name:'Party night',txt:'Groups keep stepping out of the lift',more:'party'},{name:'Storm night',txt:'The power is shaky. Tips are up by half',more:'cut',tip:1.5},{name:'Quick hands',txt:'Everything pours faster. Perfect drinks tip double',rate:1.3,ptip:2},{name:'Critics’ night',txt:'The critics are out. They pay triple',more:'vip'}];
const ZN={sky:'on Platform 88',terrace:'on the terrace',balcony:'on the balcony',garden:'in the Copper lounge',loft:'in the Cloud loft',roof:'on the rooftop'};
const FUSE=[14.93,1.5,2.35];
export const Fun={
  // ---- difficulty: grows every night and never quite stops
  patK(){const n=this.save.night-1;return Math.max(.6,1/(1+.03*n))*(this.theme.pat||1);},
  rateK(){return this.relax?1:Math.min(1.6,1+.035*(this.save.night-1))*(this.theme.rate||1);},
  zoneOf(base){if(this.relax)return {w:.24,mid:.86,drift:0,ph:0};const n=this.save.night,w=Math.min(.3,base*Math.max(.55,1-.03*(n-1))*(this.zoneT>0?1.9:1));return {w,mid:Math.min(1.15-w,n<3?.86:rnd(.5,.95)),drift:n<7?0:Math.min(.11,.04+.01*(n-7)),ph:rnd(0,6)};},
  payMul(g){return (g.vip?3:1)*(g.ticket.hid?2:1)*(this.theme.pay||1)*(this.up('gold')?1.1:1);},
  tipMul(q){return (1+.15*this.up('charm'))*(this.theme.tip||1)*(this.zoneT>0?1.5:1)*(q>.94?this.theme.ptip||1:1);},
  // ---- a new night
  startNight(menu,zone){const n=this.save.night,s=this.stats;this.zoneFn=zone;this.theme=n>=4&&n%2===0?THEMES[(n/2-2)%THEMES.length]:{};this.maxHearts=this.hearts=4+this.up('heart');this.flow=0;this.zoneT=0;this.dark=0;this.party=null;this.clearCoins();Object.assign(s,{run:0,vip:0,zones:0,top:0,at:{}});
    const pool=[['coins',2],['run',2],['vip',3],['party',3],['cut',4]].filter(e=>n>=e[1]).map(e=>e[0]).sort(()=>Math.random()-.5),list=[];if(this.theme.more)list.push(this.theme.more,this.theme.more);const N=n<2?0:Math.min(5,1+Math.ceil(n/3))+(list.length?1:0);for(let i=0;list.length<N;i++)list.push(pool[i%pool.length]);list.sort(()=>Math.random()-.5);
    this.events=list.map((k,i)=>({k,t:this.len*(.10+.80*(i+rnd(.1,.7))/N)}));
    // three goals, the same ones each time you retry a night
    let r=n*7919%233280;const R=()=>(r=(r*9301+49297)%233280)/233280,avg=menu.reduce((a,d)=>a+d.price,0)/menu.length,sv=Math.min(12,5+Math.ceil(n*.6)),round=v=>Math.round(v/10)*10,earn=round(sv*avg*(1.5+Math.min(2,n*.15))*(1+.15*this.up('blend')));
    const G=[['Serve '+sv+' guests',s=>s.served,sv],['Serve '+Math.ceil(sv*.55)+' perfect drinks',s=>s.perfect,Math.ceil(sv*.55)],['Get '+(2+Math.min(5,Math.ceil(n/3)))+' perfect drinks in a row',s=>s.top,2+Math.min(5,Math.ceil(n/3))],n<4?['Lose no more than one guest',s=>s.lost<2?1:0,1,1]:['Lose nobody',s=>s.lost?0:1,1,1]];
    if(n>1){const z=['sky','terrace','balcony','garden','loft','roof'][Math.floor(R()*6)],c=z==='sky'||z==='loft'?1:2;G.push([`Serve ${c===1?'a guest':'two guests'} ${ZN[z]}`,s=>s.at[z]||0,c]);const k=n<6?1:2;G.push([k===1?'Get in the zone':'Get in the zone twice',s=>s.zones,k]);}
    const g=[['Earn '+earn+' tokens',s=>s.earn,earn]];while(g.length<3)g.push(...G.splice(Math.floor(R()*G.length),1));this.goals=g.map(([t,f,m,end])=>({t,f,m,end,ok:false}));this.reward=20+10*n;this.hudLives();this.hudGoals();},
  announce(){const t=this.theme;if(t.name){this.toast(`${t.name}. ${t.txt}.`);}},
  // ---- losing people costs hearts
  lose(g){const s=this.stats;s.lost++;this.streak=0;this.flow=0;this.hearts-=g.vip?2:1;this.toast(g.vip?`${g.name} left, and will write about it`:`${g.name} got tired of waiting`);A.tones([57,52],.06,.12,'sine');if(g.party)g.party.bad=true;g.vip=false;this.leave(g);this.hudLives(true);if(this.hearts<=0&&this.state==='play')this.finish(true);},
  onServed(g,q){const s=this.stats,z=this.zoneFn(g.seat);s.at[z]=(s.at[z]||0)+1;s.top=Math.max(s.top,this.streak);if(g.vip){s.vip++;g.vip=false;if(q>.94&&this.hearts<this.maxHearts){this.hearts++;this.hudLives(true);this.toast('A glowing review. You win back a heart.');}else this.toast('The critic is impressed');}
    const p=g.party;if(p){g.party=null;if(++p.done===p.size&&!p.bad){const b=40+10*this.save.night;this.bonus(b,'Whole group served');}}this.checkGoals();},
  bonus(n,t){this.save.tokens+=n;this.stats.earn+=n;this.persist();this.hudTok();const e=document.createElement('div');e.className='pop';e.innerHTML=`+${n}<small>${t}</small>`;$('pops').append(e);setTimeout(()=>e.remove(),2600);A.tones([76,81,88],.05,.06);this.checkGoals();},
  // ---- the zone: perfect pours fill it, then everything goes your way for a while
  need(){return 10-2*this.up('flow');},
  poured(ok){if(this.relax||this.zoneT>0)return;if(!ok){this.flow=Math.max(0,this.flow-2);return;}if(++this.flow>=this.need()){this.flow=0;this.zoneT=this.zoneM=14+4*this.up('flow');this.stats.zones++;this.toast('You are in the zone. Tips up by half, pours made easy.');A.tones([64,71,76,83,88,95],.06,.06);this.checkGoals();}},
  checkGoals(end){for(const g of this.goals)if(!g.ok&&(!g.end||end)&&g.f(this.stats)>=g.m){g.ok=true;if(!end){this.toast(`Goal done: ${g.t.toLowerCase()}`);A.tones([72,79,84,91],.05,.07);}}this.hudGoals();},
  // ---- surprises
  fire(k){const sit=this.guests.filter(g=>g.st==='drink'&&g.p.sip<=0&&g.t>4);
    if(k==='vip'&&sit.length){const g=pick(sit);this.dropCup(g);g.vip=true;this.wants(g);const w=ZN[this.zoneFn(g.seat)];this.toast(`A critic is here: ${g.name}${w?', '+w:''}. Pays triple.`);A.tones([79,83,86,91],.05,.09);return;}
    if(k==='run'){const c=sit.filter(g=>!g.lv&&Math.hypot(g.seat.x-12.5,g.seat.z-6)>8&&!g.mate?.run);if(c.length){const g=pick(c);this.dropCup(g);this.leave(g);g.t=1.6;g.run=true;g.pace=1.48-.17*this.up('door');this.toast(`${g.name} is leaving without paying. Stop them before the lift!`);A.tones([84,78,84,78],.05,.1,'square');return;}}
    if(k==='party'&&this.guests.length<=29){this.party={size:0,left:this.save.night<8?3:4,done:0,t:0,bad:false};this.toast('A group just stepped out of the lift');A.ding(.8);return;}
    if(k==='cut'&&!this.dark){this.dark=45;this.release();this.toast('Power cut! Reset the fuse box beside the lift.');A.tones([48,43,36],.09,.12,'sawtooth');return;}
    this.dropCoins();},
  dropCup(g){if(g.cup){this.scene.remove(g.cup);g.cup=null;}},
  power(by){this.dark=0;A.tones([48,60,72,79],.06,.07);if(by)this.bonus(15+5*this.save.night,'Power is back');else this.toast('The backup power kicked in');},
  stop(g){g.run=false;g.pace=1;this.stats.run++;this.bonus(30+10*this.save.night,`${g.name} paid up`);this.say(g.name,pick(['Oh! Did I forget? How embarrassing. Here.','You are fast. Fine, fine. Keep the change.','I was only stretching my legs. Honest.']));},
  escaped(g){g.run=false;const n=Math.min(this.save.tokens,20+5*this.save.night);this.save.tokens-=n;this.hudTok();this.toast(`${g.name} got away. That cost you ${n} tokens.`);A.tones([55,50],.06,.12,'sine');},
  dropCoins(){this.clearCoins();const n=this.navs[0],P=[];for(let k=0;k<4000&&P.length<14;k++){const i=Math.floor(Math.random()*n.nx),j=Math.floor(Math.random()*n.nz);if(n.reach[j*n.nx+i]<0)continue;const [x,z]=n.pt(i,j);if(z<-12.5||z>6.2&&x>11||this.onStairs(x,z)||P.some(p=>Math.hypot(p[0]-x,p[1]-z)<1.7))continue;P.push([x,z]);}
    Game_geo.c=Game_geo.c||new T.CylinderGeometry(.085,.085,.016,22).rotateX(Math.PI/2);Game_geo.m=Game_geo.m||dynMat({color:[1,.62,.16],rough:.25,metal:.4,emis:.8});this.coins=P.map(([x,z])=>{const m=new T.Mesh(Game_geo.c,Game_geo.m);m.position.set(x,.95,z);this.scene.add(m);return m;});this.coinT=28;this.toast('Loose tokens all over the bar. Grab them!');A.tones([88,91,95,100],.04,.06);},
  clearCoins(){for(const c of this.coins||[])this.scene.remove(c);this.coins=[];},
  makeFuse(){const g=new T.Group(),add=(q,m,x,y,z)=>{const o=new T.Mesh(q,m);o.position.set(x,y,z);g.add(o);return o;},cu=dynMat({color:[.62,.36,.17],rough:.28,metal:1});add(new T.BoxGeometry(.09,.52,.38),cu,0,0,0);add(new T.BoxGeometry(.02,.44,.30),dynMat({color:[.05,.05,.06],rough:.35,metal:.6}),-.045,0,0);this.lever=add(new T.BoxGeometry(.10,.03,.10),cu,-.09,.06,0);this.fuseOn=dynMat({color:[.1,1,.35],emis:.9});this.fuseOff=dynMat({color:[1,.08,.04],emis:1.4});this.fuseLed=add(new T.SphereGeometry(.020,14,10),this.fuseOn,-.06,.16,.08);g.position.set(...FUSE);this.scene.add(g);
    this.fmark=new T.Mesh(this.spr.geo,this.spr.mat.clone());const m=this.fmark.material;m.uniforms.uT=uT;m.uniforms.c.value.set(1,.2,.1);m.depthTest=false;this.fmark.renderOrder=10;this.fmark.position.set(FUSE[0]-.12,FUSE[1]+.45,FUSE[2]);this.fmark.visible=false;this.scene.add(this.fmark);},
  funTick(dt){while(this.events.length&&this.clock>=this.events[0].t&&!this.closing)this.fire(this.events.shift().k);
    const p=this.party;if(p&&p.left>0&&(p.t-=dt)<=0){p.t=1.1;p.left--;const g=this.spawn(false);if(g){g.party=p;p.size++;this.pairs();}}
    if(this.zoneT>0)this.zoneT-=dt;if(this.dark>0&&(this.dark-=dt)<=0)this.power(false);const off=this.dark>0;this.fmark.visible=off;this.fuseLed.material=off?this.fuseOff:this.fuseOn;this.lever.position.y=off?-.10:.06;
    if(this.coins.length){this.coinT-=dt;const q=this.pos;for(const c of [...this.coins]){c.rotation.y+=dt*3;c.position.y=.95+.05*Math.sin(uT.value*3+c.position.x);if(this.lv===0&&!this.st&&Math.hypot(q.x-c.position.x,q.z-c.position.z)<.62){this.scene.remove(c);this.coins=this.coins.filter(x=>x!==c);const v=4+this.save.night;this.save.tokens+=v;this.stats.earn+=v;this.hudTok();A.tones([88+2*(14-this.coins.length)%12],.05,.05);this.flash(`+${v}`);if(!this.coins.length)this.bonus(30+10*this.save.night,'Every token found');}}if(this.coinT<=0)this.clearCoins();}
    const z=this.zoneT>0,v=z?this.zoneT/this.zoneM:this.flow/this.need();if(v!==this.fv){this.fv=v;$('flow').style.setProperty('--v',v);}if(z!==this.fz){this.fz=z;$('hud').classList.toggle('zone',z);$('flowt').textContent=z?'In the zone':'Perfect pours';}if((this.gt=(this.gt||0)-dt)<0){this.gt=.5;this.checkGoals();}},
  // ---- the end of the night
  settle(fail){this.dark=0;this.zoneT=0;this.fmark.visible=false;this.clearCoins();$('hud').classList.remove('zone');this.fz=false;if(!fail)this.checkGoals(true);else for(const g of this.goals)g.ok=false;const k=this.goals.filter(g=>g.ok).length;this.save.stars=(this.save.stars||0)+k;this.save.tokens+=k*this.reward;this.stats.stars=k;},
  hudLives(b){const e=$('lives');e.innerHTML=Array.from({length:this.maxHearts},(_,i)=>`<i class="${i<this.hearts?'on':''}">♥</i>`).join('');e.setAttribute('aria-label',`${this.hearts} of ${this.maxHearts} hearts left`);if(b){e.classList.remove('go');void e.offsetWidth;e.classList.add('go');}},
  hudGoals(){const h=this.goals.map(g=>{const v=Math.min(g.m,g.f(this.stats));return `<li class="${g.ok?'ok':g.end&&!v?'no':''}">${g.t}${!g.ok&&g.m>1?` <b>${v}/${g.m}</b>`:''}</li>`;}).join('');if(h!==this.gh){this.gh=h;$('goals').innerHTML=h;}},
};
const Game_geo={};
