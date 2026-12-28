// Everything you hear is synthesised: rain, city, chatter, a late-night jazz trio with sax, machines, trains.
let C,out,rev,music,amb,sfx,chat,ready=false,noiseB;const L={rain:null,tr:[]};
const N=(c,o)=>Object.assign(c,o);
const g=(v,to)=>{const n=C.createGain();n.gain.value=v;n.connect(to);return n;};
const flt=(t,f,q,to)=>{const n=C.createBiquadFilter();n.type=t;n.frequency.value=f;n.Q.value=q;n.connect(to);return n;};
const src=(to,rate=1,off=0)=>{const s=C.createBufferSource();s.buffer=noiseB;s.loop=true;s.playbackRate.value=rate;s.connect(to);s.start(0,off);return s;};
const rnd=(a,b)=>a+Math.random()*(b-a);
const S={master:.9,music:.55,amb:.8},K={music:1,rain:1,voices:1,bar:1,bell:1},B={};
// every sound, echoes included, runs through one of these, so a slider at nothing is truly silent
const lev=()=>({out:S.master,music:S.music*K.music,wetM:.9*S.music*K.music,rain:S.amb*K.rain,voices:S.amb*K.voices,wetV:1.25*S.amb*K.voices,bar:.9*K.bar,wetB:K.bar,bell:.9*K.bell});
function mix(){if(!ready)return;const l=lev();for(const k in l)B[k].gain.setTargetAtTime(l[k],C.currentTime,.1);}
export function vol(k,v){if(k in S)S[k]=v;mix();}
// study mode has its own five sliders and starts with all of them at zero; null gives the room back
export const PARTS=[['music','Jazz'],['rain','Rain and trains'],['voices','Quiet voices'],['bar','Bar sounds'],['bell','Timer bell']];
export function study(m){for(const k in K)K[k]=m?m[k]||0:1;mix();}
export function chime(focus){const n=focus?[67,72,76]:[76,72,67];tones(n,.10,.32,'sine',B.bell);}
export function start(set){for(const k in S)S[k]=set[k]??S[k];if(ready){C.resume();return;}C=new (window.AudioContext||window.webkitAudioContext)();
  const comp=C.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=3;comp.connect(C.destination);const V=lev();out=B.out=g(V.out,comp);
  noiseB=C.createBuffer(2,C.sampleRate*6,C.sampleRate);for(let ch=0;ch<2;ch++){const d=noiseB.getChannelData(ch);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
  const ir=C.createBuffer(2,C.sampleRate*2.4,C.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let lp=0;for(let i=0;i<d.length;i++){const t=i/d.length;lp+=((Math.random()*2-1)-lp)*(.55-.45*t);d[i]=lp*Math.pow(1-t,2.6);}}
  rev=C.createConvolver();rev.buffer=ir;rev.connect(g(.75,out));for(const k of ['music','rain','voices','bar','bell'])B[k]=g(V[k],out);for(const k of ['wetM','wetV','wetB'])B[k]=g(V[k],rev);music=B.music;amb=B.rain;sfx=B.bar;sfx.connect(g(.22,rev));chat=g(.75,B.voices);
  // rain: hiss, body and drips on metal
  L.rain=g(.03,amb);src(flt('highpass',1400,.3,flt('lowpass',8200,.3,L.rain)));L.body=g(.06,amb);src(flt('lowpass',520,.4,L.body),.8,2);src(flt('lowpass',90,.6,g(.26,amb)),.5,1);
  const drip=()=>{if(C.state==='running'&&L.out>.15){const o=C.createOscillator(),e=g(0,pan(rnd(-.9,.9),amb));const f=rnd(900,2600);o.frequency.setValueAtTime(f,C.currentTime);o.frequency.exponentialRampToValueAtTime(f*.55,C.currentTime+.05);e.gain.setValueAtTime(.018*L.out,C.currentTime);e.gain.exponentialRampToValueAtTime(.0001,C.currentTime+.06);o.connect(e);o.start();o.stop(C.currentTime+.08);}setTimeout(drip,rnd(60,300));};L.out=.5;drip();
  ready=true;C.resume();loopMusic();murmur();clinks();}
const pan=(p,to)=>{const n=C.createStereoPanner();n.pan.value=Math.max(-1,Math.min(1,p));n.connect(to);return n;};
// late-night smooth jazz: walking upright bass, electric piano, brushes and ride, a breathy sax that comes and goes
// each bar: bass root, rootless piano voicing, scale the sax improvises on (as pitch classes)
const F_=[5,7,9,10,0,2,4],CH=[[43,[58,62,65,69],F_],[36,[58,62,64,69],F_],[41,[57,60,64,67],F_],[38,[60,64,65,69],F_],[46,[57,60,62,65],F_],[40,[58,62,64,67],F_],[45,[55,61,64,70],[9,10,1,2,4,5,7]],[38,[60,64,65,69],F_],
 [43,[58,62,65,69],F_],[36,[58,61,64,69],[0,1,4,5,7,9,10]],[45,[55,60,64,71],F_],[38,[60,63,66,71],[2,3,6,7,9,11,0]],[43,[58,62,65,69],F_],[36,[58,62,64,69],F_],[41,[57,60,64,67],F_],[36,[58,62,64,69],F_]];let bar=0,nextT=0;
const hz=m=>440*Math.pow(2,(m-69)/12);
function ep(m,t,d,v){const o=C.createOscillator(),k=C.createOscillator(),kg=C.createGain(),e=C.createGain(),f=flt('lowpass',1500,.4,e);const w=rnd(-6,6);o.type='sine';o.frequency.value=hz(m);o.detune.value=w;k.frequency.value=hz(m)*2;kg.gain.setValueAtTime(hz(m)*1.1,t);kg.gain.exponentialRampToValueAtTime(hz(m)*.12,t+.8);k.connect(kg);kg.connect(o.frequency);o.connect(f);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+.02);e.gain.exponentialRampToValueAtTime(.0004,t+d);e.connect(music);e.connect(room());o.start(t);k.start(t);o.stop(t+d);k.stop(t+d);}
const room=()=>B.wetM;
function bass(m,t,d,v){const e=C.createGain(),f=flt('lowpass',900,.7,e);f.frequency.setValueAtTime(1100,t);f.frequency.exponentialRampToValueAtTime(260,t+.22);for(const [ty,k,a] of [['triangle',1,1],['sine',2,.28]]){const o=C.createOscillator(),w=C.createGain();w.gain.value=a;o.type=ty;o.frequency.setValueAtTime(hz(m)*k*.985,t);o.frequency.linearRampToValueAtTime(hz(m)*k,t+.035);o.connect(w);w.connect(f);o.start(t);o.stop(t+d+.08);}
  e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+.012);e.gain.exponentialRampToValueAtTime(v*.35,t+d*.8);e.gain.linearRampToValueAtTime(0,t+d+.05);e.connect(music);}
// one breath of saxophone: legato notes [midi,start,length], vibrato that blooms on the long ones
function sax(ns,v){const t0=ns[0][1],l=ns[ns.length-1],t1=l[1]+l[2],e=C.createGain(),lp=flt('lowpass',1500,.8,flt('peaking',900,1.1,e)),o=C.createOscillator(),o2=C.createOscillator(),w=C.createGain(),vb=C.createOscillator(),vg=C.createGain();o.type='sawtooth';o2.type='triangle';w.gain.value=.42;vb.frequency.value=4.9;vg.gain.setValueAtTime(0,t0);vb.connect(vg);vg.connect(o.detune);vg.connect(o2.detune);o.connect(w);w.connect(lp);o2.connect(lp);
  const br=C.createBufferSource(),bg=C.createGain();br.buffer=noiseB;br.loop=true;bg.gain.value=.05;br.connect(bg);bg.connect(flt('bandpass',2100,.8,e));e.gain.setValueAtTime(0,t0);
  ns.forEach(([m,t,d],i)=>{for(const x of [o,o2]){if(!i){x.frequency.setValueAtTime(hz(m)*.955,t);}x.frequency.setTargetAtTime(hz(m),t,i?.018:.045);}const a=v*rnd(.8,1.08);e.gain.setTargetAtTime(a,t,.045);e.gain.setTargetAtTime(a*.62,t+d*.55,d*.3);lp.frequency.setTargetAtTime(1500+rnd(0,500),t,.05);lp.frequency.setTargetAtTime(950,t+d*.5,.25);vg.gain.setTargetAtTime(0,t,.03);if(d>.6)vg.gain.setTargetAtTime(16,t+.32,.22);});
  e.gain.setTargetAtTime(0,t1-.06,.09);e.connect(music);const w2=g(1.1,room());e.connect(w2);for(const x of [o,o2,vb,br]){x.start(t0);x.stop(t1+.7);}}
// k feathered kick, s brush sweep, r ride, h hi-hat foot
function hit(t,type,v){const e=C.createGain();e.connect(music);if(type==='k'){const o=C.createOscillator();o.frequency.setValueAtTime(92,t);o.frequency.exponentialRampToValueAtTime(44,t+.10);e.gain.setValueAtTime(v,t);e.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(e);o.start(t);o.stop(t+.25);return;}
  const s=C.createBufferSource(),f=C.createBiquadFilter(),[ty,fr,q,at,d]={s:['bandpass',2600,.5,.07,.30],r:['bandpass',8200,1.6,.002,.42],h:['highpass',7600,.6,.002,.05]}[type];s.buffer=noiseB;f.type=ty;f.frequency.value=fr;f.Q.value=q;s.connect(f);f.connect(e);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+at);e.gain.exponentialRampToValueAtTime(.0006,t+at+d);s.start(t,rnd(0,4),at+d+.05);
  if(type==='r')for(const k of [3140,4270,5390]){const o=C.createOscillator(),q2=C.createGain();o.frequency.value=k;q2.gain.setValueAtTime(v*.07,t);q2.gain.exponentialRampToValueAtTime(.00005,t+.5);o.connect(q2);q2.connect(music);o.start(t);o.stop(t+.55);}}
let last=65;
function phrase(t,B,sc,next){// a short idea that moves mostly by step and settles on a chord note of the next bar
  const at=x=>{const b=Math.floor(x),q=x-b;return t+B*(b+(q>.4?.64:0));},pool=[];for(let m=57;m<78;m++)if(sc.includes(m%12))pool.push(m);let i=pool.reduce((a,m,k)=>Math.abs(m-last)<Math.abs(pool[a]-last)?k:a,0);
  const R=pick([[0,1.5,2,2.5,3],[.5,1,1.5,2.5],[1,1.5,2,3,3.5],[0,.5,1,2.5],[1.5,2,2.5,3.5]]),ns=[];let dir=last>70?-1:last<62?1:pick([-1,1]);for(const x of R){ns.push([pool[i],at(x),0]);if(Math.random()<.28)dir=-dir;i+=dir*(Math.random()<.8?1:2);if(i<0||i>=pool.length){dir=-dir;i=Math.max(0,Math.min(pool.length-1,i+dir*2));}}
  let end=next[0];for(const m of next)for(const o of [-12,0,12]){const q=m+o;if(q>57&&q<78&&Math.abs(q-ns[ns.length-1][0])<Math.abs(end-ns[ns.length-1][0]))end=q;}ns.push([end,at(4),B*rnd(1.8,2.8)]);for(let k=0;k<ns.length-1;k++)ns[k][2]=ns[k+1][1]-ns[k][1];last=end;return ns;}
function playBar(t,B){const n=CH.length,[rt,vo,sc]=CH[bar%n],nx=CH[(bar+1)%n],sw=.64,D=B*4,h=()=>rnd(-.008,.010);
  // walking bass: root, chord notes, then a half step into the next root
  const lo=m=>{while(m>50)m-=12;while(m<33)m+=12;return m;};[rt,lo(vo[pick([0,1])]),lo(vo[pick([2,3])]),nx[0]+pick([-1,1])].forEach((m,i)=>bass(m,t+B*i+h()+.004,B*.92,i%2?.15:.18));
  if(Math.random()<.22)bass(rt,t+B*(1+sw),B*.28,.11);
  // piano: soft off-beat chords, never the same bar twice
  for(const [x,d,v] of pick([[[0,2.6,.040],[2+sw,1.2,.030]],[[sw,2.2,.038]],[[0,1.2,.036],[1+sw,2.2,.036]],[[1+sw,.9,.034],[3+sw,1.6,.030]]]))vo.forEach((m,i)=>ep(m,t+B*x+i*.011+h()+.010,B*d+.5,v*rnd(.85,1.1)));
  if(bar%8===7)[0,1,2].forEach(i=>ep(vo[i+1]+12,t+B*(2+i*.66),1.6,.026));
  for(let i=0;i<4;i++){hit(t+B*i+Math.abs(h()),'r',i%2?.030:.022);if(i%2){hit(t+B*(i+sw),'r',.015);hit(t+B*i,'h',.022);}hit(t+B*i,'s',i%2?.034:.020);}hit(t,'k',.13);if(Math.random()<.4)hit(t+B*(2+sw),'k',.08);
  // the sax plays a while, then leaves the room to the trio
  if(bar%16>=2&&bar%32<26&&bar%2===0&&Math.random()<.88)sax(phrase(t,B,sc,nx[1]),.060);bar++;}
function loopMusic(){const B=60/74;if(!nextT||nextT<C.currentTime)nextT=C.currentTime+.3;while(nextT<C.currentTime+2.5){playBar(nextT,B);nextT+=B*4;}setTimeout(loopMusic,700);}
// chatter: many small formant voices, blurred into a room
const VW=[[700,1150],[420,1950],[320,2200],[480,900],[560,1500],[360,780]];
export function speak(o={}){if(!ready||C.state!=='running')return;let t=C.currentTime+.01;const {pitch=150,n=6,v=.05,p=0,robot=.3,to=sfx,wet=.5}=o;const P=pan(p,to),w=g(wet,to===sfx?B.wetB:B.wetV);P.connect(w);const s=C.createOscillator();s.type='sawtooth';const e=C.createGain();e.gain.value=0;const f1=flt('bandpass',500,7,e),f2=flt('bandpass',1500,9,e);s.connect(f1);s.connect(f2);
  if(robot>.02){const rm=C.createOscillator(),rg=C.createGain();rm.type='square';rm.frequency.value=62;rg.gain.value=0;rm.connect(rg);const m=C.createGain();m.gain.value=1;rg.gain.value=robot;rg.connect(m.gain);e.connect(m);m.connect(P);rm.start();rm.stop(t+n*.3+.5);}else e.connect(P);
  s.start();for(let i=0;i<n;i++){const d=rnd(.08,.19),[a,b]=VW[Math.floor(Math.random()*6)];s.frequency.setTargetAtTime(pitch*rnd(.86,1.2)*(1-.12*i/n),t,.03);f1.frequency.setTargetAtTime(a,t,.025);f2.frequency.setTargetAtTime(b,t,.025);e.gain.setTargetAtTime(v*rnd(.5,1.1),t,.015);e.gain.setTargetAtTime(v*.06,t+d*.7,.02);t+=d+(Math.random()<.18?.12:0);}e.gain.setTargetAtTime(0,t,.04);s.stop(t+.4);}
L.crowd=6;function murmur(){if(C.state==='running'){const k=L.crowd;for(let i=0;i<Math.ceil(k/2.4);i++)if(Math.random()<.8)speak({pitch:pick([95,110,130,170,205,230]),n:Math.floor(rnd(4,13)),v:rnd(.016,.044)*(1-.35*(L.out||0)),p:rnd(-.9,.9),robot:Math.random()<.4?.4:0,to:L.ch||(L.ch=flt('lowpass',1250,.3,chat)),wet:.9});if(Math.random()<.06)for(let i=0;i<4;i++)setTimeout(()=>speak({pitch:rnd(180,260),n:1,v:.03,p:.3,to:L.ch,wet:1,robot:0}),i*150);}setTimeout(murmur,rnd(350,900));}
const pick=a=>a[Math.floor(Math.random()*a.length)];
function clinks(){if(C.state==='running')tink(rnd(1900,3600),.012,rnd(-.8,.8),B.voices);setTimeout(clinks,rnd(1200,5200));}
export function tink(f=2400,v=.05,p=0,to=sfx){if(!ready)return;const t=C.currentTime,P=pan(p,to);for(const [m,k] of [[1,1],[2.76,.5],[5.4,.22]]){const o=C.createOscillator(),e=g(0,P);o.frequency.value=f*m;e.gain.setValueAtTime(v*k,t);e.gain.exponentialRampToValueAtTime(.0001,t+.5/m);o.connect(e);o.start(t);o.stop(t+.6);}}
export function tones(ns,v=.06,gap=.08,type='triangle',to=sfx){if(!ready)return;ns.forEach((m,i)=>{const t=C.currentTime+i*gap,o=C.createOscillator(),e=g(0,to);o.type=type;o.frequency.value=hz(m);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+.008);e.gain.exponentialRampToValueAtTime(.0002,t+.45);o.connect(e);o.start(t);o.stop(t+.5);});}
export function step(wet){if(!ready)return;const t=C.currentTime,s=C.createBufferSource(),e=g(0,pan(rnd(-.15,.15),sfx)),f=flt('lowpass',wet?1500:620,.8,e);s.buffer=noiseB;e.gain.setValueAtTime(wet?.06:.09,t);e.gain.exponentialRampToValueAtTime(.0005,t+.10);s.connect(f);s.start(t,rnd(0,5),.14);}
let H=null;export function pour(kind){if(!ready||H)return;const e=g(0,sfx),t=C.currentTime;e.gain.setTargetAtTime(kind==='milk'?.16:kind==='espresso'?.12:.09,t,.08);const f=flt('bandpass',kind==='milk'?3800:kind==='espresso'?420:1100,kind==='milk'?.7:1.4,e),s=src(f,1,rnd(0,4));f.frequency.linearRampToValueAtTime(kind==='milk'?1700:kind==='espresso'?520:2300,t+3);let o;if(kind==='espresso'){o=C.createOscillator();o.type='sawtooth';o.frequency.value=58;o.connect(flt('lowpass',240,1,g(.10,e)));o.start();}H={e,s,o};}
export function pourEnd(){if(!H)return;const h=H;H=null;h.e.gain.setTargetAtTime(0,C.currentTime,.05);setTimeout(()=>{h.s.stop();h.o&&h.o.stop();},400);}
// lift bell: two struck notes with inharmonic overtones and a long tail
export function ding(v=1){if(!ready)return;const t0=C.currentTime+.02;[[1318.5,0],[1046.5,.42]].forEach(([f,d])=>{[[1,1,1.9],[2.0,.28,1.2],[2.76,.30,.75],[5.4,.13,.28]].forEach(([m,a,l])=>{const o=C.createOscillator(),k=g(0,sfx),t=t0+d;o.type='sine';o.frequency.value=f*m;k.gain.setValueAtTime(0,t);k.gain.linearRampToValueAtTime(.30*a*v,t+.004);k.gain.exponentialRampToValueAtTime(.0001,t+l);o.connect(k);o.start(t);o.stop(t+l+.05);});});}
export function doors(v=1){if(!ready)return;const t=C.currentTime,e=g(0,sfx),f=flt('bandpass',420,.9,e),s=src(f,.7);e.gain.setTargetAtTime(.16*v,t,.12);f.frequency.linearRampToValueAtTime(900,t+1.5);e.gain.setTargetAtTime(0,t+1.3,.12);setTimeout(()=>s.stop(),2300);}
export function ride(d){if(!ready)return;const t=C.currentTime,e=g(0,sfx),f=flt('lowpass',210,.8,e),s=src(f,.6),o=C.createOscillator(),k=g(.12,e);o.type='triangle';o.frequency.setValueAtTime(74,t);o.frequency.linearRampToValueAtTime(98,t+d*.5);o.frequency.linearRampToValueAtTime(52,t+d);o.connect(k);o.start(t);e.gain.setTargetAtTime(.5,t,.3);e.gain.setTargetAtTime(0,t+d-.5,.2);setTimeout(()=>{s.stop();o.stop();},(d+1)*1000);tones([64,71],.03,.3,'sine');}
// a cocktail shaker: ice rattling against steel in time
export function shake(){if(!ready)return;for(let i=0;i<3;i++)setTimeout(()=>tink(rnd(3000,5200),.030,rnd(-.2,.2)),i*22);const t=C.currentTime,s=C.createBufferSource(),e=g(0,sfx),f=flt('bandpass',4200,1.2,e);s.buffer=noiseB;e.gain.setValueAtTime(.10,t);e.gain.exponentialRampToValueAtTime(.0006,t+.09);s.connect(f);s.start(t,rnd(0,5),.12);}
export function ice(){for(let i=0;i<5;i++)setTimeout(()=>tink(rnd(2600,4400),.035),i*60);}
// per-frame: rain grows on the terrace, trains swell and pan past
export function frame(px,trains,cam,right){if(!ready)return;const t=C.currentTime,o=px;L.out=o;L.rain.gain.setTargetAtTime(.014+.050*o,t,.3);L.body.gain.setTargetAtTime(.045+.045*o,t,.3);chat.gain.setTargetAtTime(1.45-.55*o,t,.4);
  trains.forEach((r,i)=>{let n=L.tr[i];if(!n){const P=pan(0,amb),e=g(0,P),f=flt('lowpass',600,.5,e);src(f,.7,i);const h=C.createOscillator(),h2=g(.09,e);h.type='triangle';h.connect(h2);h.start();n=L.tr[i]={P,e,f,h};}const d=r.dist||999,k=Math.exp(-Math.pow(d/70,2));n.e.gain.setTargetAtTime(k*(.22+.35*o),t,.08);n.f.frequency.setTargetAtTime(260+1500*k,t,.1);n.h.frequency.setTargetAtTime(230+90*k,t,.2);if(r.world){const x=(r.world.x-cam.x)*right.x+(r.world.z-cam.z)*right.z;n.P.pan.setTargetAtTime(Math.max(-1,Math.min(1,x/60)),t,.1);}});}
export function crowd(n){L.crowd=n;}
export const suspend=()=>C&&C.suspend(),resume=()=>C&&C.resume();
// browsers can put sound to sleep (tab switch, headphones unplugged): any click or key wakes it
export const wake=()=>{if(C&&C.state!=='running')C.resume();};
