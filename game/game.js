/* Faultline engine: waves, damage, enemies, drawing, input. Moves live in moves.js, art in art.js, the street in stage.js. */
const coarse=matchMedia('(pointer:coarse)').matches,free=e=>e.st==='idle'||e.st==='walk',K={},pr={};let sx=0,sy=0;
/* ---------- sound ---------- */
let ac,mute=false,nb,nextN=0,step=0;
function audio(){if(!ac)try{ac=new AudioContext();nb=ac.createBuffer(1,ac.sampleRate*.3,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1}catch(e){}ac&&ac.state==='suspended'&&ac.resume()}
function tone(f,f2,d,v,ty='square',at=0){if(!ac||mute)return;const t=ac.currentTime+at,o=ac.createOscillator(),a=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+d)}
function noise(d,v,fq,at=0){if(!ac||mute)return;const t=ac.currentTime+at,s=ac.createBufferSource(),a=ac.createGain(),b=ac.createBiquadFilter();s.buffer=nb;b.type='bandpass';b.frequency.value=fq;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(b).connect(a).connect(ac.destination);s.start(t);s.stop(t+d)}
const BASS=[55,0,55,82.4,0,55,73.4,0,49,0,49,73.4,0,98,61.7,65.4];
function music(){if(!ac||mute)return;if(nextN<ac.currentTime)nextN=ac.currentTime+.05;while(nextN<ac.currentTime+.15){const i=step%16,at=nextN-ac.currentTime,b=BASS[i];if(b)tone(b*2,b*2,.16,.045,'sawtooth',at);if(i%4===0)tone(130,45,.12,.16,'sine',at);if(i%8===4)noise(.1,.1,1800,at);if(i%2)noise(.03,.035,7000,at);nextN+=.134;step++}}
const thud=p=>{noise(.09,.35,p>12?500:900);tone(p>12?170:240,50,.12,.22,'triangle')};

/* ---------- world ---------- */
const Z0=242,Z1=338,LEN=5800;
const ZONES=[{x:430,w:['trooper','trooper','trooper']},{x:950,w:['shield','trooper','trooper']},{x:1500,w:['medic','trooper','trooper','shield']},{x:2100,w:['handler','drone','trooper','trooper']},{x:2700,w:['bruiser','trooper','trooper']},{x:3400,w:['shield','trooper','trooper','shield']},{x:4100,w:['medic','handler','drone','drone','trooper']},{x:4800,w:['shield','trooper','medic','trooper','shield']},{x:5450,w:['boss']}];
let zoom=1,mode='menu',pl,en=[],fx=[],quakes=[],items=[],props=[],cam=0,zone=0,locked=false,shake=0,hstop=0,combo=0,comboT=0,best=0,rush=0,split=0,hero=0,over=0,banner=null,hurtT=0;
const HEROES=['plumb','oboe','tack','relay'],demo=HEROES.map(k=>mk(k,0,0));
function mk(k,x,z,hp=100){return{k,x,z,y:0,vx:0,vy:0,f:1,hp,max:hp,st:'idle',t:0,pose:P.idle.slice(),cd:40+R()*80,slot:R()*6.28,ph:R()*9,mp:0,hitS:null,fl:0,inv:0}}
const HP={trooper:38,shield:52,medic:30,handler:44,drone:12,bruiser:260,boss:430};
let lives=3;
function start(h,z=0){const keep=z&&pl?pl.pw||0:0;lives=3;hero=h;audio();zone=z;en=[];fx=[];quakes=[];split=0;locked=false;rush=0;combo=0;over=0;best=z?best:0;
 pl=mk(HEROES[h],z?ZONES[z].x-190:90,290,MV[HEROES[h]].hp);pl.mp=h===1?25:60;pl.pw=Math.max(LVL,keep);waves=[];echoes=[];flames=[];cut=0;cam=Math.max(0,pl.x-W*.4);
 items=ZONES.slice(0,ZONES.length-1).filter((q,i)=>i>=z).map(q=>({x:q.x+240,z:268+R()*40}));
 props=z?[]:([{x:620,z:275},{x:1280,z:306},{x:1820,z:272},{x:2380,z:294},{x:3050,z:285},{x:3720,z:308},{x:4320,z:270},{x:5000,z:298}].map((v,i)=>({...v,hp:20,max:20,ty:i%2?'barrel':'crate'})));
 mode='play';$('menu').hidden=true;$('msg').hidden=true;$('pause').hidden=false;$('pad').hidden=!coarse;size();say(z?'Back on your feet':'Harbour Street',90)}
function say(t,d=70){banner={t,d,m:d}}
function text(x,y,t,c='#fff',s=15){fx.push({ty:'t',x,y,t,c,s,l:45,m:45})}
function spark(x,y,n=7,c='#fff'){fx.push({ty:'b',x,y,l:9,m:9,r:15+n*1.6,a:R()*3});for(let i=0;i<n;i++){const a=R()*6.28,v=2+R()*5;fx.push({ty:'s',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,l:16+R()*10,m:26,c})}}
function ring(x,y,r,c,d=24){fx.push({ty:'r',x,y,r,c,l:d,m:d})}
function set(e,s){e.st=s;e.t=0}


/* ---------- damage ---------- */
function hitE(e,d,o){ // o: kb,up,ty,dir
 if(e.hp<=0||e.st==='flip'||e.st==='flipfall'||e.k!=='boss'&&e.st==='down'&&!o.any)return false;
 const cx=e.x-o.dir*8,cy=e.z-e.y-48;
 if(e.k==='shield'&&e.sh&&!(e.open>0)&&o.ty==='combo'&&e.f===-o.dir){noise(.06,.3,3500);spark(cx,cy,3,'#c6d6df');e.x+=o.dir*2;text(e.x,e.z-112,'Block','#c6d6df',13);hstop=3;return false}
 if(e.k==='shield'&&['air','dash','charge'].includes(o.ty)&&e.sh){e.open=100;text(e.x,e.z-116,'Guard open','#fff')}
 if(e.k==='boss'){const L={combo:13,air:5,throw:2,special:2,dash:3,charge:4,super:999}[o.ty]||9;if(e.lt!==o.ty){e.ln=0;e.lt=o.ty}if(++e.ln>L){text(e.x,e.z-150,'Learned! Change it up','#ff9d8f',15);noise(.06,.3,3000);spark(cx,cy,3,'#9fb0b2');hstop=3;return false}}
 if(e.k==='bruiser'){const L={combo:8,air:4,throw:2,special:2,dash:2,charge:3,super:999}[o.ty]||5;if(e.lt!==o.ty){e.ln=0;e.lt=o.ty}if(++e.ln>L){text(e.x,e.z-150,'Change it up!','#ff9d8f',15);noise(.06,.3,3000);spark(cx,cy,3,'#9fb0b2');hstop=3;return false}}
 e.hp-=d;e.fl=6;combo++;comboT=110;best=Math.max(best,combo);spark(cx,cy,d>12?11:6,o.c||'#fff3c9');thud(d);hstop=Math.max(hstop,d>12?7:4);if(d>12)shake=Math.max(shake,6);
 if(o.ty!=='super')gainPower(pl,3);if(o.ty!=='special'&&o.ty!=='super')pl.mp=Math.min(100,pl.mp+MV[pl.k].gain);
 if(e.k==='drone'){const h=en.find(q=>q.k==='handler'&&q.hp>0);if(h&&o.ty!=='super'){e.hp=1;e.tg=h;set(e,'back');text(e.x,e.z-e.y-24,'Returned!',GOLD,16);return true}if(e.hp<=0)kill(e);else{e.vx=o.dir*5;set(e,'hurt')}return true}
 if(e.k==='boss'){e.dz=(e.dz||0)+d;if(e.hp<=0)return kill(e),true;if(e.dz>62&&free(e)||e.dz>100){e.dz=0;set(e,'hurt');e.hl=55;text(e.x,e.z-150,'Staggered!')}
  if(!split&&e.hp<e.max/2){split=1;shake=20;say('The street splits!',100);tone(90,28,.9,.4,'sawtooth');set(e,'cast')}return true}
 if(e.k==='bruiser'){e.dz=(e.dz||0)+d;if(e.hp<=0)return kill(e),true;if(e.dz>44&&free(e)||e.dz>80){e.dz=0;set(e,'hurt');e.hl=50;text(e.x,e.z-140,'Staggered!')}return true}
 e.tok=false;if(e.hp<=0||o.up||e.y>2){e.vy=o.up||4;e.y=Math.max(e.y,1);e.vx=o.dir*(o.kb||3);set(e,'fly')}else{e.vx=o.dir*(o.kb||2);e.hl=20;set(e,'hurt')}
 e.f=-o.dir;return true}
function kill(e){if(e.k==='boss'){set(e,'down');e.dead=1;over=150;shake=24;hstop=20;say('Harbour Street is free',150)}
 else if(e.k==='bruiser'){set(e,'down');e.dead=1;shake=14;hstop=12;say('Enforcer down!',90)}
 else if(e.k==='drone'){e.gone=1;spark(e.x,e.z-e.y,10,'#ff5a4e')}}
function smashProp(pr,p){if(pr.hp<=0)return;pr.hp-=20;spark(pr.x,pr.z-30,8,'#c8a060');thud(12);hstop=Math.max(hstop,4);gainPower(p,2);if(pr.hp<=0){spark(pr.x,pr.z-10,16,'#c8a060');dust(pr.x,pr.z,8);tone(170,55,.2,.18,'sawtooth');shake=Math.max(shake,4);if(R()<.45)items.push({x:pr.x,z:pr.z,orb:true})}}
function hurtP(d,dir,big){const p=pl;if(p.inv>0||p.hp<=0||p.st==='down'||p.st==='fly'||p.st==='pile'||p.st==='vault'||p.st==='super'||p.st==='swing'||p.st==='throw'||(p.m&&p.m.inv&&(p.st==='atk'||p.st==='airatk')))return;drop(p);p.run=0;p.gr=0;p.vh=0;
 p.hp-=d;hurtT=10;shake=big?10:5;hstop=5;thud(big?20:10);spark(p.x,p.z-p.y-50,6,'#ff5a4e');combo=0;p.mp=Math.min(100,p.mp+MV[p.k].hurt);if(p.k==='tack'&&p.st==='atk'&&!big&&p.hp>0)return;
 if(p.hp<=0||big||p.y>0){p.vy=6;p.vx=dir*4;p.y=Math.max(p.y,1);p.f=-dir;set(p,'fly')}else{p.vx=dir*3;set(p,'hurt')}}

function lane(e){const bot=split>0?Z1-40*split:Z1;e.z=cl(e.z,Z0,bot)}
function phys(e){e.x+=e.vx;if(e.y>0||e.vy>0){e.y+=e.vy;if(e.side>0)e.side--;else e.vy-=e.gr||(e.fl2>0?(e.fl2--,.13):.45);if(e.y<=0){e.y=0;e.vy=0;if(e===pl&&(e.st==='jump'||e.st==='airatk')){landP(e);return}if(['fly','thrown'].includes(e.st)){if(e!==pl&&e.st==='thrown'){e.st='x';hitE(e,12,{ty:'throw',dir:sgn(e.vx),any:1});e.y=0;e.vy=0}set(e,'down');shake=Math.max(shake,3);dust(e.x,e.z);tone(90,40,.12,.2,'sine')}}}}
function dust(x,z,n=6){for(let i=0;i<n;i++)fx.push({ty:'d',x:x+R()*40-20,y:z,vx:R()*2-1,vy:-R()*.8,l:22,m:22,r:4+R()*6})}

/* ---------- enemies ---------- */
function enemy(e){const p=pl,b=e.k==='boss',mb=e.k==='bruiser',big=b||mb;e.t++;e.cd--;if(e.fl)e.fl--;if(e.open>0)e.open--;if(e.stk>0){e.stk--;if(free(e)||e.st==='wind'){if(e.st!=='idle')set(e,'idle');e.tok=false;e.vx=0;e.y=0;return}}
 const dx=p.x-e.x,dz=p.z-e.z,ad=Math.abs(dx),others=en.filter(o=>o!==e&&o.hp>0&&o.k!=='drone');
 if(e.k==='drone')return drone(e,dx,dz);
 const go=(x,z,v)=>{const a=x-e.x,c=z-e.z,d=Math.hypot(a,c);if(d>4){e.vx=a/d*v;e.z+=c/d*v*.75;e.st='walk'}else{e.vx=0;e.st='idle'}};
 switch(e.st){
 case'idle':case'walk':{e.f=sgn(dx);if(p.hp<=0){e.vx=0;e.st='idle';break}
  if(mb){if(e.cd>0)go(p.x-sgn(dx)*70,p.z,1.5);else{e.vx=0;const r=R();if(ad<95&&Math.abs(dz)<22&&r<.6){set(e,'wind');e.mv='punch'}else{set(e,'wind');e.mv='slam'}}break}
  if(b){if(e.cd>0)go(p.x-sgn(dx)*70,p.z,split?1.9:1.4);else{e.vx=0;const r=R();if(ad<95&&Math.abs(dz)<22&&r<.6){set(e,'wind');e.mv='punch'}else if(r<.75){set(e,'wind');e.mv='slam'}else set(e,'cast')}break}
  if(e.k==='medic'){const c=en.find(o=>o!==e&&o.hp<=0&&!o.gone&&o.st==='down'&&o.k!=='drone'&&!o.dead);if(c){go(c.x-26*sgn(c.x-e.x),c.z,2);if(Math.abs(c.x-e.x)<32&&Math.abs(c.z-e.z)<10){set(e,'tend');e.pt=c;e.vx=0;e.f=sgn(c.x-e.x)}break}if(others.length){flee(e,dx,go,180);break}}
  if(e.k==='handler'&&(others.length||en.some(o=>o.k==='drone'&&!o.gone))){e.rn=(e.rn||0)+1;if(e.rn>190){e.rn=0;e.vx=0;set(e,'puff');break}flee(e,dx,go,165);if(e.cd<0){set(e,'order');e.vx=0}break}
  const tok=en.filter(o=>o.tok).length;if(!e.tok&&e.cd<0&&tok<(rush>0?4:2))e.tok=true;
  if(e.tok){go(p.x-sgn(dx)*44,p.z,rush>0?2.6:e.k==='shield'?1.35:1.8);if(ad<56&&Math.abs(dz)<9&&p.y<30){set(e,'wind');e.vx=0}}
  else{const a=e.slot+tick*.004,r=125;go(p.x+Math.cos(a)*r*1.1,cl(290+Math.sin(a)*46,Z0,Z1),1.2)}break}
 case'wind':e.vx=0;if(e.t===1&&!big)text(e.x,e.z-122,'!','#ff8a78',24);if(e.t>(big?(e.mv==='slam'?(mb?34:42):30):26)){set(e,'hit');if(big&&e.mv==='punch')e.vx=e.f*8;if(big&&e.mv==='slam'){shake=mb?10:14;dust(e.x,e.z);tone(80,30,.4,.4,'sawtooth');ring(e.x,e.z,mb?120:150,'#fff6e6',22);if(p.y<14&&Math.hypot(dx,dz*1.5)<(mb?120:150))hurtP(mb?13:16,sgn(dx),1)}}break;
 case'hit':e.vx*=.85;if((big?e.mv==='punch'&&e.t<12:e.t===3)&&(dx*e.f)>-10&&(dx*e.f)<(big?86:58)&&Math.abs(dz)<(big?24:15)&&p.y<(big?60:42))hurtP(big?mb?14:18:e.k==='shield'?10:8,e.f,b);if(e.t>(big?34:22)){e.tok=false;e.cd=big?(mb?55:split?45:75):70+R()*90;set(e,'idle')}break;
 case'cast':e.vx=0;if(e.t===10){const n=split?6:4;for(let i=0;i<n;i++)quakes.push({x:i?cam+40+R()*(W-80):p.x,z:i?Z0+R()*60:p.z,t:0});tone(60,120,.6,.2,'sawtooth')}if(e.t>60){e.cd=split?40:70;set(e,'idle')}break;
 case'puff':e.vx=0;if(e.t===1)text(e.x,e.z-122,'Out of breath!',GOLD,16);if(e.t>120){e.cd=110;set(e,'idle')}break;
 case'order':if(e.t===18){if(R()<.5&&others.length){rush=150;text(e.x,e.z-115,'Rush!','#ff8a78',20)}else{text(e.x,e.z-115,'Dive!','#ff8a78',20);{const q=en.find(o=>o.k==='drone'&&o.hp>0);if(q)q.cd=0}}tone(700,900,.15,.1)}if(e.t>40){e.cd=330;set(e,'idle')}break;
 case'tend':if(!e.pt||e.pt.gone||e.pt.st!=='down'){set(e,'idle');break}if(e.t>110){const c=e.pt;c.hp=c.max*.55;c.gt=0;set(c,'idle');c.cd=60;text(c.x,c.z-95,'Revived','#8fe3a0');tone(500,1000,.2,.1,'sine');set(e,'idle')}break;
 case'hurt':e.vx*=b?0:.85;if(e.t>(e.hl||20)){e.cd=Math.min(e.cd,60);set(e,'idle')}break;
 case'fly':break;
 case'thrown':if(e.y<=0)break;for(const o of en)if(!e.hitS.has(o)&&o.hp>0&&Math.abs(o.x-e.x)<34&&Math.abs(o.z-e.z)<26&&o.y<80){e.hitS.add(o);hitE(o,12,{ty:'throw',dir:sgn(e.vx),kb:4,up:5})}break;
 case'flip':e.vx=0;e.y+=(84-e.y)*.16;if(e.t>48){e.vy=-13;set(e,'flipfall')}break;
 case'flipfall':e.y+=e.vy;if(e.y<=0){e.y=0;e.vy=0;e.st='x';shake=14;dust(e.x,e.z);hitE(e,24,{ty:'special',dir:pl.f,any:1});for(const o of en)if(o!==e&&o.hp>0&&o.k!=='drone'&&Math.abs(o.x-e.x)<48&&Math.abs(o.z-e.z)<26&&free(o))hitE(o,8,{ty:'special',dir:sgn(o.x-e.x),up:4});e.y=0;e.vy=0;set(e,'down')}break;
 case'down':e.vx*=.8;if(e.hp>0){if(e.t>44){e.cd=40;set(e,'idle')}}else if(!e.dead){const med=en.some(o=>o.k==='medic'&&o.hp>0);e.gt=(e.gt||0)+1;if(e.gt>(med?420:60))e.gone=1}else if(e.gt>=999)e.gone=1;break}
 if(e.st!=='flip'&&e.st!=='flipfall'&&e.st!=='held'&&e.st!=='upheld')phys(e);lane(e);
 if(locked){const lo=cam+16,hi=cam+W-16;if(e.x>lo&&e.x<hi)e.in=1;if(e.in){if(e.st==='thrown'&&(e.x<=lo||e.x>=hi)){e.side=0;e.vx*=-.25;shake=8;spark(e.x,e.z-e.y-30,9)}e.x=cl(e.x,lo,hi)}}
 for(const o of en)if(o!==e&&free(e)&&free(o)&&Math.abs(o.x-e.x)<26&&Math.abs(o.z-e.z)<9)e.z+=e.z>o.z||(e.z===o.z&&e.ph>o.ph)?.6:-.6}
function flee(e,dx,go,r){const t=pl.x-sgn(dx)*r,lo=cam+30,hi=cam+W-30;let x=cl(t,lo,hi);if(Math.abs(x-pl.x)<90)x=dx>0?hi:lo;go(x,cl(290+Math.sin(tick*.01+e.ph)*40,Z0,Z1),1.5);e.f=sgn(dx)}
function drone(e,dx,dz){const boss=en.some(o=>o.k==='handler'&&o.hp>0);if(!boss){e.y-=4;e.x+=Math.sin(e.t);if(e.y<=4)kill(e);return}
 if(e.st==='back'){const h=e.tg;if(!h||h.hp<=0){kill(e);return}const X=h.x-e.x,Y=h.y+50-e.y,d=Math.hypot(X,Y)||1;e.f=sgn(X);e.x+=X/d*Math.min(d,11);e.y+=Y/d*Math.min(d,11);e.z+=(h.z-e.z)*.25;fx.push({ty:'s',x:e.x,y:e.z-e.y,vx:0,vy:0,l:14,m:14,c:GOLD});if(d<14||e.t>50){kill(e);e.hp=0;if(hitE(h,13,{ty:'special',dir:sgn(X)||1})&&h.hp>0){h.vx=0;h.rn=0;set(h,'puff');shake=10}}return}
 if(e.st==='hurt'){e.x+=e.vx;e.vx*=.9;if(e.t>20)set(e,'idle');return}
 if(e.st==='wind'){if(e.t>38){set(e,'dive');const d=Math.hypot(dx,62)||1;e.vx=cl(dx/17,-9,9);e.tz=pl.z}return}
 if(e.st==='dive'){e.x+=e.vx;e.z+=(e.tz-e.z)*.15;e.y-=5;if(Math.abs(dx)<22&&Math.abs(dz)<16&&Math.abs(e.y-pl.y-30)<42)hurtP(8,sgn(e.vx));if(e.y<12){dust(e.x,e.z);set(e,'rise');e.cd=230+R()*150}return}
 if(e.y<96)e.y+=1.2;else if(e.st==='rise')set(e,'idle');
 const a=e.slot+tick*.02;e.x+=(pl.x+Math.cos(a)*105-e.x)*.03;e.z+=(pl.z+Math.sin(a)*20-e.z)*.03;e.f=sgn(dx);if(e.cd<=0&&e.st==='idle'&&en.some(o=>o!==e&&(o.st==='dive'||o.st==='wind')&&o.k==='drone')){e.cd=50;return}if(e.cd<=0&&e.st==='idle'){set(e,'wind');text(e.x,e.z-e.y-20,'!','#ff8a78',22)}}

/* ---------- pose choice ---------- */
function target(e){const s=e.st;let p=P.idle,k=.34;const hp=MV[e.k]&&heroPose(e);if(hp){[p,k]=hp;for(let i=0;i<10;i++)e.pose[i]+=(p[i]-e.pose[i])*k;return}const ID=e.k==='oboe'?P.idleO:P.idle;p=ID;const b=e.k==='boss';
 if(s==='walk'){const c=Math.sin(tick*.2*(b?.6:1)+e.ph),d=Math.cos(tick*.2*(b?.6:1)+e.ph);p=[.2,.5-c*.5,1.3,.2+c*.5,1.3,c*.75+.1,-.25-Math.max(0,d)*.9,-c*.75+.1,-.25-Math.max(0,-d)*.9,0];k=.4}
 else if(s==='idle'){const c=Math.sin(tick*(e.k==='oboe'?.17:.09)+e.ph)*(e.k==='oboe'?.1:.06);p=ID.map((v,i)=>i<5?v+c*(i%2?1:-1):v)}
 
 else if(s==='jump')p=P.jump;
 else if(s==='hurt'||s==='held')p=P.hurt;else if(s==='down'){p=P.down;k=.35}
 else if(s==='fly'||s==='thrown')p=P.fly;else if(s==='flip'||s==='flipfall'||s==='upheld'){p=P.flip;k=.2}
 else if(s==='throw'){p=P.toss;k=.6}
 
 else if(s==='wind')p=b&&e.mv==='slam'?P.raise:P.wind;else if(s==='hit'){p=b&&e.mv==='slam'?P.slam:e.t<14?P.p1:P.idle;k=.6}
 else if(s==='cast')p=P.raise;else if(s==='tend')p=P.tend;else if(s==='order')p=P.point;else if(s==='puff'){const c=Math.sin(tick*.25)*.08;p=P.puff.slice();p[0]+=c}
 if(e.k==='shield'&&e.sh&&(s==='idle'||s==='walk')){p=p.slice();p[1]=P.guard[1];p[2]=P.guard[2]-.75}
 for(let i=0;i<10;i++)e.pose[i]+=(p[i]-e.pose[i])*k}

/* ---------- step ---------- */
function update(){tick++;music();if(hurtT)hurtT--;if(banner&&--banner.d<=0)banner=null;if(shake>0)shake*=.86;
 zoom+=(1-zoom)*.12;if(cut>0){cut--;return}if(hstop>0){hstop--;fxs();return}
 if(comboT>0&&--comboT===0)combo=0;if(rush>0)rush--;
 player();for(const e of en)enemy(e);en=en.filter(e=>!e.gone);
 target(pl);en.forEach(e=>e.k!=='drone'&&target(e));
 if(split>0&&split<1.01)split=1;
 for(const q of quakes){q.t++;if(q.t===52){shake=Math.max(shake,7);tone(110,40,.25,.25,'sawtooth');if(Math.hypot(pl.x-q.x,(pl.z-q.z)*1.8)<42&&pl.y<16)hurtP(14,sgn(pl.x-q.x),1)}}quakes=quakes.filter(q=>q.t<80);
 const Zn=ZONES[zone];
 if(!locked&&Zn&&pl.x>Zn.x-40){locked=true;Zn.w.forEach((k,i)=>{const l=i%2&&k!=='boss',e=mk(k,0,250+((i*37)%84),HP[k]);e.x=l?Zn.x-W/2-50-i*22:Zn.x+W/2+50+i*22;if(k==='shield')e.sh=true;if(k==='drone')e.y=96;if(k==='boss'){e.ln=0;e.z=290;e.cd=90;say('The Surveyor',110)}if(k==='bruiser'){e.ln=0;e.z=290;e.cd=70;say('The Enforcer',90)}en.push(e)})}
 if(locked&&Zn&&!en.some(e=>e.hp>0)&&en.every(e=>e.gt>30||e.dead||e.k==='drone')){if(!en.some(e=>e.dead&&e.k==='boss')){locked=false;zone++;en.forEach(e=>e.gt=999);say('Go right',80);tone(520,780,.2,.1)}}
 const c=locked?Zn.x-W/2:pl.x-W*.42;cam+=(cl(c,0,LEN-W)-cam)*(locked?.12:.1);
 if(over&&--over===1)win();fxs()}
function fxs(){for(const f of fx){f.l--;if(f.vx!==undefined){f.x+=f.vx;f.y+=f.vy;if(f.ty==='s')f.vy+=.25}if(f.ty==='t')f.y-=.6}fx=fx.filter(f=>f.l>0)}
function msg(h,p,b,fn){mode='msg';$('ml').hidden=!h.endsWith('moves');$('mh').textContent=h;$('mp').textContent=p;$('mb1').textContent=b;$('mb1').onclick=fn;$('msg').hidden=false;$('mb1').focus()}
/* a lost life: drop back in on the spot; the landing clears some room */
function lose(){if(--lives>0){const p=pl;p.hp=p.max;p.pw=Math.max(LVL,p.pw||0);p.held=null;p.m=null;p.buf=0;p.vx=0;p.y=230;p.vy=0;p.back=1;set(p,'jump');p.inv=190;say(lives===1?'Last life':lives+' lives left',80);tone(220,660,.4,.16,'triangle');return}
 msg('Game over','All three lives are gone. Continue from this fight with three new ones.','Continue',()=>start(hero,zone))}
function win(){msg('Street cleared','Longest combo: '+best+' hits.','Play again',()=>start(hero,0))}
function menu(){mode='menu';$('msg').hidden=true;$('menu').hidden=false;$('pad').hidden=true;$('pause').hidden=true;cam=0;size()}

/* ---------- drawing ---------- */
function drawProp(e,x){const y=e.z-16;g.globalAlpha=.42;disc(x+4,e.z,20,'#04061a',0,5);g.globalAlpha=1;
 if(e.ty==='crate'){lit(x,y,1,()=>{pa('M-14,-20L14,-20L18,6L-18,6Z','#b08040',2.2);pa('M-14,-20L-5,-20L-6,6L-18,6Z','#7a5820',0);ln('M-18,-4L18,-4',2.5,INK);ln('M0,-20L0,6',2,INK);ln('M-14,-20L-18,-4',1.5,INK);ln('M14,-20L18,-4',1.5,INK)},{b:[22,24,44,36]})}
 else{lit(x,y,1,()=>{disc(0,0,13,'#5a3a28',1.6,13);disc(0,-5,12,'#7a5035',0,12);disc(0,-5,9,'#9a6845',0,9);disc(0,8,10,'#5a3a28',0,10);ln('M-13,-5L-13,8',2,INK);ln('M13,-5L13,8',2,INK);ln('M-13,-5Q0,-10 13,-5',1.5,INK);ln('M-13,8Q0,12 13,8',1.5,INK)},{b:[20,20,40,36]})}}
function shadow(e,x){const b=e.k==='boss'||e.k==='bruiser',r=Math.max(8,(b?36:e.k==='drone'?12:25)-e.y*.06);g.globalAlpha=.42;disc(x+6,e.z+1,r*1.15,'#04061a',0,b?9:6);g.globalAlpha=.4;disc(x,e.z,r*.7,'#04061a',0,b?6:4);g.globalAlpha=1}
function draw(){g.setTransform(S,0,0,S,0,0);
 if(mode==='menu'){split=0;cam=calm?200:200+tick*.25%1500;scene();const port=document.body.classList.contains('port'),k=port?1.22:Math.min(1.62,(H-30)/150);demo.forEach((e,i)=>{e.f=i>1?-1:1;e.mp=100;e.st='idle';e.vx=0;target(e);const x=W*[.13,.37,.63,.87][i],y=port?[318,338,338,318][i]:Math.min(305,H-14);e.z=y;e.x=x+cam;g.globalAlpha=.5;disc(x,y,36*k,'#04061a',0,10);g.globalAlpha=1;actor(e,x,y,k);});front();return}
 if(!pl)return;g.save();if(zoom>1.001&&!calm){const cx=pl.x-cam;g.translate(cx,H*.72);g.scale(zoom,zoom);g.translate(-cx,-H*.72)}if(shake>.5&&!calm)g.translate((R()-.5)*shake,(R()-.5)*shake);scene();
 for(const q of quakes){const x=q.x-cam;if(q.t<52){disc(x,q.z,42,'#ff4a3d66',0,20);g.strokeStyle='#ffd0b0';g.lineWidth=3;g.beginPath();g.ellipse(x,q.z,42*q.t/52,20*q.t/52,0,0,7);g.stroke()}}
 const all=[...en,pl,...items.map(i=>({...i,it:1})),...props.filter(p=>p.hp>0).map(p=>({...p,pp:1})),...quakes.filter(q=>q.t>=52).map(q=>({...q,qk:1})),...waves.map(w=>({...w,wv:1})),...echoes].sort((a,b)=>a.z-b.z);
 for(const f of fx)if(f.ty==='goo'){const u=Math.min(1,(f.m-f.l)/8),a=Math.min(1,f.l/25),x=f.x-cam;g.globalAlpha=a*.75;disc(x,f.y,f.r*u,'#b8660f',0,f.r*u*.36);disc(x,f.y-2,f.r*u*.95,AMB,0,f.r*u*.32);g.globalAlpha=a*.8;disc(x-f.r*.3,f.y-f.r*.12,f.r*.28*u,'#fff2b8',0,4)}g.globalAlpha=1;
 for(const e of en)if(e.stk>0){const x=e.x-cam;g.globalAlpha=.9;disc(x,e.z,30,AMB,1.5,9);g.globalAlpha=1}
 for(const e of all)if(!e.it&&!e.qk&&!e.wv&&!e.pp)shadow(e,e.x-cam);
 powersDraw(all,pl);all.sort((a,b)=>a.z-b.z);const SP=pl.st==='super'&&PW[pl.k];if(SP)SP.under(pl,pl.x-cam);
 for(const e of all){if(e.fl0){flameDraw(e.fl0,e.fl0.x-cam);continue}const x=e.x-cam;if(x<-140||x>W+140)continue;
  if(e.wv){for(let i=0;i<3;i++){g.globalAlpha=.85-i*.25;g.strokeStyle=i?TEAL:'#fff';g.lineWidth=7-i*2;g.beginPath();g.ellipse(x-e.f*i*13,e.z-48,12,42-i*6,0,e.f>0?-1.5:1.64,e.f>0?1.5:4.64);g.stroke()}g.globalAlpha=1;continue}
  if(e.fl0){continue}
  if(e.orb&&e.it){orbDraw(e,x);continue}
  if(e.it){const y=e.z-8+Math.sin(tick*.08)*2;g.globalAlpha=.35;disc(x,y-6,24,'#8fe3a0');g.globalAlpha=1;lit(x,y,1,()=>{pa('M-14,-12L14,-12L9,5L-9,5Z','#fff4e2');pa('M-14,-12L-4,-12L-3,5L-9,5Z','#b9a6a0',0);ln('M-11,-5L11,-5',3,'#ff4f5e');disc(0,-12,13,'#ff9a3d',1.3,3.4);disc(-4,-13,3,'#ffe08a',0,1.6)},{b:[24,26,48,38]});g.globalAlpha=.6;line([x-5,y-20,x-3+Math.sin(tick*.1)*2,y-30],2,'#fff');line([x+4,y-20,x+6+Math.sin(tick*.1+1)*2,y-31],2,'#fff');g.globalAlpha=1;continue}
  if(e.qk){const u=Math.sin(Math.min(1,(e.t-52)/28)*PI)*62;lit(x,e.z,1,()=>{shape([-34,6,-26,-u*.6,-10,-u,6,-u*.8,22,-u*1.05,35,6],'#5d6d84',2);shape([-10,-u,6,-u*.8,0,6,-14,6],'#8fa3b8',0);shape([22,-u*1.05,35,6,14,6],'#36435a',0)},{b:[44,74,88,86]});continue}
  if(e.pp){drawProp(e,x);continue}
  if(e.k==='drone'){bug(e,x);continue}
  if(e.inv>0&&e===pl&&free(pl)&&tick%6<3)continue;
  if(e.gt>30&&tick%6<3&&!en.some(o=>o.k==='medic'&&o.hp>0))continue;
  if(e.list){g.globalAlpha=.62;actor(e,x,e.z,1,{flash:.5,fc:LIME,out:'#2b5c12'});g.globalAlpha=1;const s=e.m.sm,u=(e.t-e.m.h+3)/10;if(u>0&&u<1)smear(x+s[0]*e.f,e.z-s[1],e.f,s[2],s[3],s[4],u,LIME);continue}
  const y=e.z-e.y-(e.vh||0);
  if(e===pl&&p0(e)){const m=e.m;if(m===MV[e.k].dash){g.globalAlpha=.55;for(let i=0;i<5;i++)line([x-e.f*(26+i*9),y-18-i*15,x-e.f*(70+i*14+R()*20),y-18-i*15],3,i%2?'#fff':TEAL);g.globalAlpha=1}}
  actor(e,x,y,1,{flash:e.fl>2?.8:0});
  if(e===pl&&e.k==='plumb'&&e.st!=='super')bobDraw(e,x);
  if(e===pl&&p0(e)&&e.m.sm){const m=e.m,s=m.sm;for(const h of m.hs||[m.h]){const u=(e.t-h+3)/10;if(u>0&&u<1)smear(x+s[0]*e.f,y-s[1],e.f,s[2],s[3],s[4],u,s[5])}}
  if(e.st==='puff')for(let i=0;i<3;i++){const a=tick*.1+i*2.1;disc(x+Math.cos(a)*18,y-118+Math.sin(a)*5,3.4,GOLD,1.2)}
  if(e.st==='tend'&&e.pt){const X=e.pt.x-cam;line([x+e.f*24,e.z-34,X,e.pt.z-12],3+Math.sin(tick*.4),'#7dffb0');g.fillStyle=INK;g.fillRect(x-21,e.z-114,42,8);g.fillStyle='#7dffb0';g.fillRect(x-19,e.z-112,38*Math.min(1,e.t/110),4)}
  if(e!==pl&&e.k!=='boss'&&e.k!=='bruiser'&&e.hp>0&&e.hp<e.max&&e.st!=='flip'){const Y=e.z-e.y-128;g.fillStyle=INK;g.fillRect(x-20,Y,40,7);g.fillStyle='#ff4a3d';g.fillRect(x-18,Y+2,36*e.hp/e.max,3)}}
 if(SP)SP.over(pl,pl.x-cam);
 for(const f of fx){const x=f.x-cam,u=f.l/f.m;g.globalAlpha=Math.min(1,u*2);if(FXD[f.ty]){FXD[f.ty](f,x,u);continue}
  if(f.ty==='s')line([x,f.y,x-f.vx*2.4,f.y-f.vy*2.4],4*u+.6,f.c);
  else if(f.ty==='b'){const p=[],q=[],n=18;for(let i=0;i<n;i++){const r=f.r*(i%2?.36:1+hsh(i+f.a)*.5)*(1.35-u*.4),a=f.a+i/n*6.283;p.push(x+Math.cos(a)*r*1.25,f.y+Math.sin(a)*r);q.push(x+Math.cos(a)*r*.75,f.y+Math.sin(a)*r*.6)}shape(p,'#ff8a3d',1.2);shape(q,'#fffbe0',0);g.globalAlpha=u*.35;disc(x,f.y,f.r*2.2,'#ffd76a')}
  else if(f.ty==='r'){g.strokeStyle=f.c;g.lineWidth=10*u+1;g.beginPath();g.ellipse(x,f.y,f.r*(1-u*u),f.r*(1-u*u)*.5,0,0,7);g.stroke()}
  else if(f.ty==='goo')continue;
  else if(f.ty==='arm'){const n=10,a=[];for(let i=0;i<=n;i++)a.push(x+(f.x2-f.x)*i/n,f.y+(f.y2-f.y)*i/n+Math.sin(i/n*PI)*16);line(a,15*u+5,INK);line(a,11*u+3,AMB);line(a,3*u,'#fff2b8')}
  else if(f.ty==='f'){g.globalAlpha=u*.4;disc(x,f.y,f.r*(1.2-u*.5),f.c,0,f.r*(.7-u*.3))}
  else if(f.ty==='d'){g.globalAlpha*=.6;disc(x,f.y,f.r*(1.6-u*.6),night?'#7f93ab':'#f3d3ac')}
  else if(f.ty==='ceil'){g.globalAlpha=Math.min(.8,u*2);disc(x,f.z-190,124,TEAL,1.5,14);disc(x,f.z-188,104,'#d9fff9',0,9);g.globalAlpha*=.2;shape([x-124,f.z-190,x+124,f.z-190,x+96,f.z,x-96,f.z],TEAL,0)}
  else if(f.ty==='t')lab(f.t,x,f.y,f.s,f.c,'center')}
 g.globalAlpha=1;front();g.restore();if(hurtFlash){g.fillStyle='#fff2d0';g.globalAlpha=hurtFlash*.07;g.fillRect(0,0,W,H);g.globalAlpha=1}if(hurtT){g.fillStyle='#ff2a3d';g.globalAlpha=hurtT*.025;g.fillRect(0,0,W,H);g.globalAlpha=1}hud();if(cut>0)cutDraw(pl)}
const p0=e=>(e.st==='atk'||e.st==='airatk')&&e.m;
function slab(x,y,w,h,u,c){const q=(a,b,k)=>{g.beginPath();g.moveTo(a+h*.5,y-k);g.lineTo(a+b+h*.5,y-k);g.lineTo(a+b-k*.3,y+h+k);g.lineTo(a-k*.3,y+h+k);g.closePath()};q(x-2,w+4,2.5);g.fillStyle=INK;g.fill();q(x,w,0);g.fillStyle='#39405a';g.fill();if(u>0){q(x,w*cl(u,0,1),0);g.fillStyle=c;g.fill();g.save();g.clip();g.fillStyle='#fff5';g.fillRect(x,y,w+h,h*.36);g.restore()}}
let hpS=1;function hud(){const p=pl,bw=Math.min(180,W*.4);hpS+=(p.hp/p.max-hpS)*.08;
 g.save();g.beginPath();g.moveTo(12,10);g.lineTo(58,10);g.lineTo(50,58);g.lineTo(4,58);g.closePath();g.fillStyle=MV[p.k].col;g.strokeStyle=INK;g.lineWidth=5;g.stroke();g.fill();g.clip();lit(27,43,1.55,()=>head(p.k,p),{b:[22,26,44,44],ink:1.2});g.restore();
 lab(SPEC[p.k].name,64,22,17);lab('x'+lives,70+bw,22,17,lives===1?'#ff6a5e':'#fff4e2','right');slab(63,28,bw,11,hpS,'#fff4e2');slab(63,28,bw,11,p.hp/p.max,p.hp/p.max<.3?'#ff4a3d':'#7be08a');const u=p.mp/100;slab(60,45,bw*.72,6,u,u>=.2?MV[p.k].bar:'#8a90a8');
 powerBar(p);if(combo>1){const z=22+Math.min(16,combo*.5);lab(combo,14,72+z,z*1.3,combo>15?GOLD:'#fff');lab('hits',18+g.measureText('0').width*String(combo).length*1.35,72+z,15,'#ff8a5c')}
 const b=en.find(e=>(e.k==='boss'||e.k==='bruiser')&&e.hp>0);if(b){const w=Math.min(340,W-70);slab((W-w)/2,H-18,w,9,b.hp/b.max,b.k==='bruiser'?'#ff8a3d':'#ff4a3d');lab(b.k==='bruiser'?'The Enforcer':'The Surveyor',W/2,H-24,15,'#fff','center')}
 if(rush>0)lab('Squad rush',W/2,72,17,'#ff8a5c','center');
 if(banner){const a=cl(Math.min(banner.d/12,(banner.m-banner.d)/8),0,1);g.globalAlpha=a;const s=Math.min(40,W/11);g.save();g.translate(W/2,132);g.rotate(-.04);g.fillStyle='#0c0f1acc';g.fillRect(-W,-s*.95,W*2,s*1.35);lab(banner.t,0,0,s,'#fff4e2','center');g.restore();g.globalAlpha=1}
 if(!locked&&zone<ZONES.length&&tick%50<32){const x=W-46,y=150;shape([x,y-8,x+14,y-8,x+14,y-18,x+34,y,x+14,y+18,x+14,y+8,x,y+8],'#ff4a3d',2.4)}}

/* ---------- input ---------- */
const MAP={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',KeyJ:'a',KeyZ:'a',KeyK:'j',KeyX:'j',Space:'j',KeyL:'s',KeyC:'s',KeyI:'g',KeyV:'g'};
addEventListener('keydown',e=>{const k=MAP[e.code];if(mode==='play'){if(k){e.preventDefault();if(!e.repeat){K[k]=1;pr[k]=1}}if(e.code==='Escape'||e.code==='KeyP')pause()}});
addEventListener('keyup',e=>{const k=MAP[e.code];if(k)K[k]=0});addEventListener('blur',()=>{for(const k in K)K[k]=0;sx=sy=0});
for(const[i,k]of[['bA','a'],['bJ','j'],['bG','g'],['bS','s']]){const b=$(i);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);pr[k]=1;K[k]=1});for(const t of['pointerup','pointercancel'])b.addEventListener(t,()=>K[k]=0)}
let pid=null;const st=$('stick'),mv=e=>{const r=$('ring').getBoundingClientRect(),x=(e.clientX-r.left-62)/46,y=(e.clientY-r.top-62)/46,m=Math.max(1,Math.hypot(x,y));sx=x/m;sy=y/m;if(Math.hypot(sx,sy)<.18)sx=sy=0;$('nub').style.transform=`translate(${sx*38}px,${sy*38}px)`};
st.addEventListener('pointerdown',e=>{pid=e.pointerId;st.setPointerCapture(pid);mv(e)});st.addEventListener('pointermove',e=>{if(e.pointerId===pid)mv(e)});
for(const t of['pointerup','pointercancel'])st.addEventListener(t,e=>{if(e.pointerId===pid){pid=null;sx=sy=0;$('nub').style.transform=''}});
function moveList(h){$('ml').innerHTML=MV[h].info.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}
function pause(){moveList(pl.k);msg(SPEC[pl.k].name+' moves','Defeated enemies drop power crystals. Special spends every full power level at once. Knock a drone back and it stuns its handler.','Resume',()=>{$('msg').hidden=true;mode='play';last=performance.now()})}
HEROES.forEach((k,i)=>$('h'+i).onclick=()=>start(i));$('mb2').onclick=menu;$('pause').onclick=()=>mode==='play'&&pause();
const thm=n=>{night=n;$('theme').textContent=n?'Day':'Night';document.documentElement.style.setProperty('--ground',n?'#0a1428':'#5a2346')};
$('theme').onclick=()=>{thm(!night);try{localStorage.setItem('fl-night',night?1:0)}catch(e){}$('theme').blur()};
$('snd').onclick=()=>{mute=!mute;$('snd').textContent=mute?'Sound off':'Sound on';$('snd').blur()};
{let s=null;try{s=localStorage.getItem('fl-night')}catch(e){}const d=document.documentElement.dataset.theme;thm(s!==null?s==='1':d!=='light')}
if(coarse)$('help').textContent='Flick the stick twice to run. Press Moves in a fight to see your hero\'s full list.';
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()});

/* ---------- layout and loop ---------- */
let qual=1,slow=0,seen=0;
function size(){const w=innerWidth,h=innerHeight,port=w/h<1.1;document.body.classList.toggle('port',port);let ch=h;
 const m=$('menu');m.style.top='';$('tools').style.top='';if(port){ch=Math.min(h*.62,w/1.12)}else if(mode==='menu')ch=Math.max(h*.5,h-m.offsetHeight);
 if(port){m.style.top=ch+'px';$('tools').style.top=ch+10+'px'}H=360;W=cl(w/ch*360,400,900);const dpr=Math.min(2,devicePixelRatio||1)*qual;cv.style.width=w+'px';cv.style.height=ch+'px';cv.width=w*dpr;cv.height=ch*dpr;S=cv.width/W;H=cv.height/S;
 }
addEventListener('resize',size);size();
let last=performance.now(),acc=0;
function loop(t){requestAnimationFrame(loop);const gap=t-last;if(gap<200){slow+=gap;if(++seen===60){if(slow/60>23&&qual>.55){qual-=.15;size()}slow=seen=0}}acc+=Math.min(60,t-last);last=t;while(acc>=16.6){acc-=16.6;if(mode==='play'){update();for(const k in pr)pr[k]=0}else if(mode==='menu')tick++}draw()}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({hero,zone,on:mode!=='menu'}));
const boot=d=>{if(d&&d.on)start(d.hero|0,Math.min(d.zone|0,8));requestAnimationFrame(loop)};
hot?.ready?hot.ready(boot):boot(hot?.data);
window.faultline={get s(){return{mode,pl,en,zone,locked,cam,W,H,best,waves,lives}},start,K,pr,update,draw,set,use};
