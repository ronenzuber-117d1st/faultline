/* Every hero's moveset. To add a hero: add a sheet in art.js and an entry here.
 d length, h hit frame (hs several), r reach, rb reach behind, dm damage, kb push, up launch, a/b poses, vx lunge,
 sm smear [x,height,radius,from,to,colour], bob [from,to,cable length] for Plumb's weight */
const TEAL='#37f0d6',CORAL='#ff6a78',GOLD='#ffd76a';
const MV={
plumb:{spd:2.6,info:[['Combo','Jab, hook, swinging weight, overhead drop'],['Run + Hit','Freight: shoulder charge through a crowd'],['Hold Hit','Wrecking ball: the weight circles all round you'],['Jump + Hit','Boot stomp'],['Jump, down + Hit','Anvil: double gravity landing'],['Special','Ceiling: the crowd falls up, then down'],['Forward + Special','Haul: hook a line of enemies and reel them in'],['Special in the air','Hang time: float everyone below for a juggle'],['Grab, then Hit','Knee'],['Grab, then Grab','Sideways throw, aim with the stick'],['Grab, then Jump','Ceiling drop']],
 combo:[{d:14,h:5,r:58,dm:7,a:'w1',b:'p1',sm:[10,74,44,-.5,.35,'#fff']},{d:17,h:6,r:58,dm:8,a:'w2',b:'p2',vx:2,sm:[8,72,48,.7,-.5,GOLD]},{d:23,h:9,r:100,dm:11,kb:3,a:'swA',b:'swB',bob:[-1.8,1.75,46],sm:[14,62,88,1.9,-.15,TEAL]},{d:34,h:13,r:104,z:24,dm:18,up:8,kb:3,a:'ovA',b:'ovB',bob:[3.9,1,44],big:1,sm:[16,66,96,-2.1,.75,TEAL]}],
 dash:{d:30,h:4,h2:20,r:44,dm:13,kb:7,up:5,ty:'dash',a:'shoulder',b:'shoulder',vx:8,vt:20,big:1},
 charge:{d:46,hs:[10,20,30],r:108,rb:108,z:34,dm:9,kb:5,ty:'charge',out:1,a:'blast',b:'blast',spin:1,bob:[1.6,1.6,52],big:1,last:{dm:16,up:8},sm:[0,56,106,-3.1,3.1,TEAL]},
 air:{d:60,h:2,h2:60,r:46,dm:12,kb:4,up:4,ty:'air',a:'air',b:'air'},
 airD:{d:90,h:2,h2:90,r:34,rb:30,dm:10,up:-6,ty:'air',a:'anvil',b:'anvil',on:p=>{p.vy=-4;p.gr=.9;p.vx=0},land:p=>{quake(p.x,p.z,82,15,'air')}},
 sp:{d:38,h:14,r:0,dm:0,cost:40,inv:1,a:'coil',b:'cast',on:p=>ceiling(p)},
 spF:{d:34,h:11,r:0,dm:0,cost:20,inv:1,a:'swA',b:'swB',bob:[-1.8,1.6,150],on:p=>haul(p),sm:[0,66,70,.3,-.15,TEAL]},
 spA:{d:70,h:8,r:0,dm:0,cost:25,inv:1,a:'cast',b:'blast',on:p=>hang(p)}},
oboe:{spd:3.3,info:[['Combo','Six quick strikes, ending in a roundhouse'],['Run + Hit','Slide kick under guards'],['Hold Hit','Crescendo: three kicks and a sound wave'],['Jump + Hit','Spinning heel, hits twice'],['Jump, down + Hit','Drumroll: bounce from head to head'],['Special','Full blast: spends all banked sound'],['Forward + Special','Bass note: a wave through the whole lane'],['Special in the air','High note: burst below and a second jump'],['Grab, then Hit','Shout'],['Grab, then Grab','Throw, aim with the stick'],['Grab, then Jump','Vault over and kick them away']],
 combo:[{d:11,h:4,r:56,dm:4,a:'w1',b:'p1',sm:[10,76,44,-.4,.25,'#fff']},{d:11,h:4,r:56,dm:4,a:'w2',b:'p2',sm:[10,74,46,.4,-.3,'#fff']},{d:13,h:5,r:62,dm:5,a:'w3',b:'low',vx:2,sm:[6,34,56,1.3,.05,CORAL]},{d:14,h:5,r:66,dm:6,a:'w3',b:'heel',vx:2,sm:[4,56,62,1.2,-.4,CORAL]},{d:15,h:6,r:60,dm:7,kb:3,a:'coil',b:'palm',sm:[18,66,42,-.8,.8,TEAL]},{d:26,h:9,r:74,dm:13,kb:6,up:6,big:1,a:'w3',b:'round',sm:[0,62,76,1.5,-1.3,CORAL]}],
 dash:{d:30,h:3,h2:22,r:62,dm:10,kb:2,up:7,ty:'dash',a:'slide',b:'slide',vx:7.4,vt:22,low:1},
 charge:{d:48,hs:[7,14,21,33],r:72,dm:6,ty:'charge',a:'w3',b:'heel',vx:2,vt:24,big:1,last:{dm:10,up:5,kb:7,on:p=>wave(p,15,130)},seq:[[4,'heel'],[10,'w3'],[14,'low'],[17,'w3'],[22,'round'],[30,'coil'],[48,'palm']],sm:[2,58,68,1.3,-.8,CORAL]},
 air:{d:26,hs:[4,13],r:62,rb:40,dm:8,kb:4,up:4,ty:'air',a:'round',b:'heel',spin:1,sm:[0,54,66,-3,3,CORAL]},
 airD:{d:60,h:2,h2:60,r:30,rb:26,dm:9,ty:'air',a:'stomp',b:'stomp',on:p=>{p.vy=Math.min(p.vy,-3)},hitF:p=>{p.vy=7.2;p.hitS=new Set;p.t=3;p.cool=6;tone(380,620,.1,.1,'triangle')}},
 sp:{d:38,h:14,r:0,dm:0,cost:25,inv:1,a:'coil',b:'blast',on:p=>blast(p)},
 spF:{d:28,h:10,r:0,dm:0,cost:20,inv:1,a:'coil',b:'palm',on:p=>{wave(p,20,170);tone(80,50,.5,.4,'sawtooth')},sm:[18,66,42,-.8,.8,TEAL]},
 spA:{d:24,h:4,r:0,dm:0,cost:20,inv:1,a:'coil',b:'blast',on:p=>{p.vy=8.4;ring(p.x,p.z-p.y,120,TEAL,24);tone(500,900,.25,.16,'square');for(const e of en)if(e.hp>0&&Math.hypot(e.x-p.x,(e.z-p.z)*1.6)<105)hitE(e,14,{ty:'special',dir:sgn(e.x-p.x),kb:4,up:5,any:1})}}}};
let waves=[];
function wave(p,dm,l){waves.push({x:p.x+p.f*34,z:p.z,f:p.f,dm,l:l/6.5,s:new Set})}
function quake(x,z,r,dm,ty){shake=Math.max(shake,12);dust(x,z);dust(x,z);ring(x,z,r*1.3,TEAL,22);tone(90,30,.35,.35,'sawtooth');for(const e of en)if(e.hp>0&&e.k!=='drone'&&Math.abs(e.x-x)<r&&Math.abs(e.z-z)<40&&e.y<30)hitE(e,dm,{ty,dir:sgn(e.x-x),up:6,kb:4})}
function ceiling(p){const X=p.x+p.f*62;shake=12;ring(X,p.z,125,TEAL,34);fx.push({ty:'ceil',x:X,z:p.z,l:64,m:64});for(const e of en)if(e.hp>0&&Math.abs(e.x-X)<130&&Math.abs(e.z-p.z)<64){if(e.k==='boss'||e.k==='drone')hitE(e,26,{ty:'special',dir:p.f});else{e.tok=false;e.sh=false;e.vx=0;set(e,'flip')}}}
function haul(p){tone(200,70,.3,.25,'sawtooth');for(const e of en){const d=(e.x-p.x)*p.f;if(e.hp>0&&d>0&&d<230&&Math.abs(e.z-p.z)<26){const ok=hitE(e,9,{ty:'special',dir:-p.f,any:1});if(ok&&e.k!=='boss'&&e.k!=='drone'&&e.hp>0){e.sh=false;e.vx=-p.f*Math.max(0,d-46)*.15;e.hl=40;e.y=0;e.vy=0;set(e,'hurt');e.z=p.z+(e.z-p.z)*.4;e.f=-p.f}}}}
function hang(p){p.vy=1.4;p.gr=.06;ring(p.x,p.z,140,TEAL,40);tone(160,420,.6,.2,'triangle');for(const e of en)if(e.hp>0&&e.k!=='boss'&&e.k!=='drone'&&Math.hypot(e.x-p.x,(e.z-p.z)*1.6)<130){hitE(e,8,{ty:'special',dir:sgn(p.x-e.x),any:1,up:6.4,kb:.6});e.sh=false;e.fl2=70}else if(e.k==='boss'&&e.hp>0&&Math.abs(e.x-p.x)<130)hitE(e,18,{ty:'special',dir:p.f})}
function blast(p){const n=p.full/100,r=90+n*170;shake=12;for(let i=0;i<5;i++)fx.push({ty:'r',x:p.x,y:p.z-44,r:r*(1-i*.15),c:i%2?'#fff':CORAL,l:24+i*4,m:24+i*4});fx.push({ty:'f',x:p.x,y:p.z-50,r:r*.9,l:14,m:14,c:CORAL});tone(330,110,.5,.25,'sawtooth');tone(440,220,.5,.15,'square');for(const e of en)if(e.hp>0&&Math.hypot(e.x-p.x,(e.z-p.z)*1.6)<r){e.sh=false;hitE(e,10+n*34,{ty:'special',dir:sgn(e.x-p.x),kb:4+n*4,up:6,any:1,c:CORAL})}}
/* ---- player control ---- */
function use(m){const p=pl;if(m.super)return startSuper(p);if(m.cost){if(p.mp<m.cost){text(p.x,p.z-p.y-122,MV[p.k].low,'#fff',13);return false}p.full=p.mp;p.mp=m===MV.oboe.sp?0:p.mp-m.cost;tone(120,500,.25,.12,'sawtooth')}p.m=m;p.hitS=new Set;p.land=0;p.glow=0;set(p,p.y>0?'airatk':'atk');if(!m.cost)noise(.05,.08,2600);return true}
function strike(m,f,p=pl){const q=f&&m.last?{...m,...m.last}:m;if(q.on&&f)q.on(p);if(!m.r)return;for(const e of en){if(p.hitS.has(e))continue;const d=(e.x-p.x)*p.f;if(d>-(m.rb||12)&&d<m.r+(e.k==='boss'?18:0)&&Math.abs(e.z-p.z)<(m.z||18)&&Math.abs(e.y-p.y)<78){p.hitS.add(e);if(hitE(e,q.dm,{ty:m.ty||'combo',dir:m.out?sgn(e.x-p.x):p.f,kb:q.kb||2,up:q.up>0?q.up:0})){p.land=1;m.hitF&&m.hitF(p);if(m.big)zoom=1.05}}}
for(const pr of(props||[])){if(pr.hp<=0)continue;const d=(pr.x-p.x)*p.f;if(d>-8&&d<m.r&&Math.abs(pr.z-p.z)<(m.z||18)&&p.y<20)smashProp(pr,p)}}
function active(p){const m=p.m;if(m.hs){if(m.hs.includes(p.t)){p.hitS=new Set;strike(m,p.t===m.hs[m.hs.length-1])}}else if(m.h2){if(p.t===m.h&&m.on)m.on(p);if(p.cool>0)p.cool--;else if(p.t>=m.h&&p.t<=m.h2)strike(m)}else if(p.t===m.h){m.on&&m.on(p);strike(m)}}
function drop(p){if(p.held){const e=p.held;p.held=null;if(e.st==='held'||e.st==='upheld'){e.y=Math.max(0,e.y);set(e,e.y>2?'fly':'hurt')}}}
function toss(p,dir){const e=p.held,b=p.k==='plumb';if(dir)p.f=dir;p.held=null;set(p,'throw');e.vx=p.f*(b?10:8);e.vy=b?1.2:5;e.side=b?34:0;e.y=b?32:20;set(e,'thrown');e.hitS=new Set([e]);tone(300,90,.2,.15,'triangle');if(p.k==='oboe')p.mp=Math.min(100,p.mp+14)}
function landP(p){if(p.back){p.back=0;PS.seen=new Map;quake(p.x,p.z,120,6,'super')}const m=p.m;p.gr=0;if(p.st==='airatk'&&m&&m.land)m.land(p);set(p,'idle');p.vx*=.4}
function player(){const p=pl,M=MV[p.k];p.t++;if(p.inv>0)p.inv--;let mx=(K.r?1:0)-(K.l?1:0)+sx,mz=(K.d?1:0)-(K.u?1:0)+sy,m=Math.hypot(mx,mz);if(m>1){mx/=m;mz/=m}
 const dir=Math.abs(mx)>.6?sgn(mx):0;if(dir&&!p.ld){if(p.td===dir&&tick-p.tt<18)p.run=dir;p.td=dir;p.tt=tick}p.ld=dir;if(p.run&&dir!==p.run)p.run=0;
 if((p.k==='plumb'&&tick%8===0)||(M.regen&&tick%M.regen===0))p.mp=Math.min(100,p.mp+1);
 if(pr.a)p.buf=9;else if(p.buf)p.buf--;p.ch=K.a?(p.ch||0)+1:p.ch>0?-p.ch:0;p.glow=p.ch>30&&p.hp>0;const rel=p.ch<-30&&!(p.ch=0);
 const fwd=dir&&(dir===p.f||free(p));
 if(free(p)){const v=p.run?1.65:1;p.vx=mx*M.spd*v;p.z+=mz*1.9;if(Math.abs(mx)>.2)p.f=sgn(mx);p.st=m>.2?'walk':'idle';if(p.run&&tick%9===0)dust(p.x-p.f*10,p.z,1);
  if(pr.j){p.vy=8.6;p.y=1;set(p,'jump');tone(260,420,.1,.07,'triangle')}
  else if(pr.s)use(dir?M.spF:M.sp);
  else if(rel)use(M.charge);
  else if(pr.g){const e=en.filter(e=>e.k!=='drone'&&e.hp>0&&e.y<5&&!['down','fly','flip','flipfall','thrown'].includes(e.st)&&(e.x-p.x)*p.f>-12&&(e.x-p.x)*p.f<60&&Math.abs(e.z-p.z)<22).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];p.vx=0;
   if(e&&e.k==='boss'){set(p,'throw');hitE(e,14,{ty:'throw',dir:p.f})}else if(e){set(p,'grab');p.held=e;p.pm=0;e.tok=false;set(e,'held');if(e.sh){e.sh=false;text(e.x,e.z-112,'Shield gone!');noise(.2,.3,2500)}}else set(p,'throw')}
  else if(p.buf){p.buf=0;if(p.run)use(M.dash);else{p.c=p.ct>0?(p.c+1)%M.combo.length:0;if(!p.c)p.rec=[];(p.rec||(p.rec=[])).push(M.combo[p.c]);use(M.combo[p.c])}}
 }else if(p.st==='atk'){const q=p.m;if(q.vx&&p.t<=(q.vt||q.h+3))p.vx=q.vx*p.f;else p.vx*=.78;if(q.spin&&p.t%5===0)p.f=-p.f;active(p);
  const isC=M.combo.includes(q);if(isC&&p.t>q.h+2&&p.buf&&p.c<M.combo.length-1){p.buf=0;if(dir)p.f=dir;p.c++;(p.rec||(p.rec=[])).push(M.combo[p.c]);use(M.combo[p.c])}
  else if(isC&&p.land&&p.t>q.h+1&&pr.s)use(dir?M.spF:M.sp);else if(p.t>=q.d){p.ct=isC?16:0;set(p,'idle')}
 }else if(p.st==='jump'||p.st==='airatk'){p.vx+=(mx*3.2-p.vx)*.1;p.z+=mz*1.2;if(p.st==='jump'){if(pr.s)use(M.spA);else if(p.buf){p.buf=0;use(mz>.55?M.airD:M.air)}}else{const q=p.m;if(q.spin&&p.t%5===0)p.f=-p.f;active(p);if(p.t>=q.d){p.gr=0;set(p,'jump')}}
 }else if(p.st==='grab'){p.vx=0;const e=p.held;if(!e||e.st!=='held'){p.held=null;set(p,'idle')}else{e.x+=(p.x+p.f*28-e.x)*.4;e.z=p.z-.5;e.y=8;e.f=-p.f;if(p.pk>0)p.pk--;
   if(p.t>6&&p.buf&&!(p.pk>0)){p.buf=0;p.pk=12;p.pm++;e.hp=Math.max(1,e.hp-5);e.fl=6;hstop=4;combo++;comboT=110;spark(e.x,e.z-58,6);thud(9);p.mp=Math.min(100,p.mp+6);if(p.k==='oboe')ring(e.x-6,e.z-70,30,CORAL,12);if(p.pm>3)toss(p,0)}
   else if(p.t>6&&pr.j){if(FOLLOW[M.gj])FOLLOW[M.gj].go(p);else if(p.k==='plumb'){set(p,'pile');p.vy=10.5;p.y=1;e.st='upheld';p.inv=70}else{set(p,'vault');p.vx0=p.x;p.vt0=e.x+p.f*32;p.inv=30}}
   else if(p.t>6&&(pr.g||p.t>80))toss(p,dir)}
 }else if(p.st==='pile'){p.vx=p.f*1.4;const e=p.held;if(e){e.x=p.x+p.f*14;e.z=p.z+.5;e.y=p.y+26;e.f=p.f}if(p.vy<0)p.vy-=.5;if(p.y<=1&&p.t>3){p.held=null;p.y=0;p.vy=0;if(e){e.y=0;e.vy=0;e.st='x';hitE(e,30,{ty:'throw',dir:p.f,any:1,up:5})}quake(p.x+p.f*14,p.z,80,10,'throw');zoom=1.06;set(p,'throw')}
 }else if(p.st==='vault'){const u=p.t/13,e=p.held;p.vx=0;p.x=p.vx0+(p.vt0-p.vx0)*u;p.vh=Math.sin(u*PI)*62;if(u>=1){p.vh=0;p.f=-p.f;p.held=null;if(e){e.y=0;e.hl=30;set(e,'hurt')}use(M.combo[5])}
 }else if(FOLLOW[p.st]){FOLLOW[p.st].step(p)
 }else if(p.st==='throw'){p.vx=0;if(p.t>16)set(p,'idle')
 }else if(p.st==='hurt'){p.vx*=.85;if(p.t>18)set(p,'idle')
 }else if(p.st==='down'){p.vx*=.8;if(p.t>38){if(p.hp<=0){if(!over)lose()}else{p.inv=70;set(p,'idle')}}}
 if(p.ct>0&&p.st!=='atk')p.ct--;
 phys(p);p.x=cl(p.x,locked?cam+18:18,locked?cam+W-18:LEN-18);lane(p);
 items=items.filter(i=>{if(Math.abs(i.x-p.x)<26&&Math.abs(i.z-p.z)<20&&p.hp>0&&p.y<20){if(i.orb){gainPower(p,34);tone(660,1320,.12,.1,'triangle');return false}p.hp=Math.min(p.max,p.hp+45);text(p.x,p.z-112,'+45','#8fe3a0',20);tone(440,880,.2,.12,'triangle');return false}return true});
 for(const w of waves){w.l--;w.x+=w.f*6.5;for(const e of en)if(e.hp>0&&!w.s.has(e)&&Math.abs(e.x-w.x)<26&&Math.abs(e.z-w.z)<26&&e.y<110){w.s.add(e);if(e.k==='shield')e.open=100;hitE(e,w.dm,{ty:'special',dir:w.f,kb:5,up:4,c:TEAL})}}waves=waves.filter(w=>w.l>0);echoStep();powersStep()}
/* pose for the current player state */
function heroPose(e){const s=e.st,m=e.m;if(s==='atk'||s==='airatk'){if(m.seq)return[P[m.seq.find(q=>e.t<=q[0])?.[1]||'idle'],.6];return[e.t<(m.h||8)-1?P[m.a]:e.t<m.d-5?P[m.b]:P.idle,.62]}
 if(s==='pile')return[e.vy>0?P.raise:P.ovB,.4];if(s==='vault')return[P.slide,.5];if(s==='super')return PW[e.k].pose(e);if(s==='swing')return[P.giant,.5];if(s==='grab')return e.pk>6?[e.k==='tack'?P.butt:e.k==='relay'?P.stabB:P.knee,.6]:[P.hold,.4];if(s==='walk'&&e.run){const a=Math.sin(tick*.36),b=Math.cos(tick*.36);return[[.5,-a*1.1,1.6,a*1.1,1.6,a*1.1+.15,-.5-Math.max(0,b)*1.3,-a*1.1+.15,-.5-Math.max(0,-b)*1.3,0],.5]}return null}
/* Plumb's weight on its cable */
function bobDraw(e,x){const m=e.m,at=(e.st==='atk'||e.st==='airatk')&&m&&m.bob;let hx=e.hand?e.hand[0]:x,hy=e.hand?e.hand[1]:0,a,l,z=1;
 if(at){const h=m.h||10,u=cl((e.t-h+4)/6,0,1);a=m.bob[0]+(m.bob[1]-m.bob[0])*u;l=m.bob[2]*(m===MV.plumb.spF?cl(1-Math.abs(e.t-h-3)/12,.15,1):e.t>m.d-8?.4:1);z=1.5;if(m.spin)a=1.6}else{const s=SPEC.plumb.s;hx=x-e.f*9*s;hy=e.z-e.y-(e.st==='down'?14:SPR[e.k]?54:48);a=cl(-e.vx*.06*e.f,-1,1)+Math.sin(tick*.05)*.12;l=17;if(['down','fly','pile'].includes(e.st))return}
 const bx=hx+Math.sin(a)*l*e.f,by=hy+Math.cos(a)*l;line([hx,hy,bx,by],3.4,INK);line([hx,hy,bx,by],1.3,'#cfe6ff');g.globalAlpha=.4;disc(bx,by,15*z,TEAL);g.globalAlpha=1;g.save();g.translate(bx,by);g.rotate(Math.atan2(by-hy,bx-hx)-PI/2);g.scale(z,z);pa('M-5,-4L5,-4L7,2L0,13L-7,2Z',TEAL,1.8);pa('M-5,-4L-1,-4L-1,11L0,13L-7,2Z','#0f9d94',0);pa('M1.6,-2.4L3.8,-2.4L4.6,1.4L2,4Z','#fff',0);g.restore()}
