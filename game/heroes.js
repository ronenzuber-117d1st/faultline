/* Tack and Relay. Also the template for future heroes: poses, sheet, drawing hooks (HX), moveset (MV). */
const AMB='#ffb52e',LIME='#c6ff3d',PINK='#ff3f9d';
Object.assign(P,{slapA:[-.2,-1.5,.5,.4,1.6,.45,-.5,-.45,-.3,0],slapB:[.4,1.75,-.2,-.6,1.4,.8,-.7,-.7,-.05,0],butt:[.95,-.5,1.2,-.7,1.2,.95,-1.1,-.75,-.1,0],clap:[.5,1.5,.2,1.4,.25,.9,-.9,-.8,0,0],
 line:[.35,1.65,-.05,-1.1,.9,1,-1.1,-.9,-.2,0],belly:[.5,2.3,.3,2,.3,-.35,-.4,-.6,-.3,.75],stretch:[.5,1.57,0,-1,1.2,.95,-.8,-.85,0,0],giant:[-.45,1.6,.05,1.5,.05,.6,-.6,-.5,-.35,0],
 stabA:[-.15,-.7,2,.5,1.4,.4,-.6,-.5,-.3,0],stabB:[.5,1.55,.02,-1.2,.5,1.1,-1.1,-.9,0,0],cutA:[.1,2.6,.6,-.5,1.5,.5,-.7,-.5,-.3,0],cutB:[.55,.6,.2,-1.1,.8,1,-1,-.85,-.1,0],riseB:[-.2,2.5,.1,-.8,1,.5,-.4,-.6,-.1,0],
 plunge:[.15,.15,.05,.5,.2,.5,-1.7,-.1,-1.5,0],skate:[.7,.4,.9,-1.3,.4,1.2,-1.4,-1,-.2,0]});
Object.assign(SPEC,{
 tack:{name:'Tack',skin:'#e3a07c',top:'#2f8f5b',slv:'skin',bot:'#4d3f63',boot:'#6b3d26',sole:AMB,glove:AMB,T:41,sh:24,hp:15.5,A:[19,16.5,14],L:[19.5,15.5,12.5],al:21.5,ll:24.5,s:1.13,fist:1.5},
 relay:{name:'Relay',skin:'#c98a5e',top:PINK,slv:'top',bot:'#2b2750',boot:'#f6f3ff',sole:LIME,glove:'#2b2750',T:33,sh:13,hp:9,A:[10.5,8.5,7],L:[14,11,8.5],al:18.5,ll:28,s:1.03,fist:.88}});
HX.tack={base:'#2f8f5b',
 head(e,hu){face(SPEC.tack.skin,'#4a2c1a','#f7f2ea',hu);pa('M-6.4,3.4C-9.4,0 -8.8,-6 -5,-7.4L-3,-3.4L-3.4,2.4Z','#f7f2ea',1.2);
  pa('M-8,-4.6C-13,-9 -10.6,-17.4 -3.4,-16.4C0,-21 12,-19.6 13,-12.4C13.4,-9 11,-6.6 9.2,-6.4Q0,-8.4 -8,-4.6Z','#fff4dd');pa('M-8,-4.6C-13,-9 -10.6,-17.4 -3.4,-16.4C-6,-12 -5,-8 -2,-6.4Q-5,-5.8 -8,-4.6Z',dk('#fff4dd',.3),0);ln('M0,-17.6Q3,-13 2,-8.4M7,-17.8Q8.6,-13 7,-8',1,dk('#fff4dd',.35));pa('M-7.6,-5.6Q1,-9.8 9.6,-7.2L9.4,-4.8Q1,-7.2 -7,-3Z','#d64532',1);
  pa('M4.2,3.2C6,1.8 9,1.8 11.2,3.2C14.4,3.4 16.6,6.4 16,10C14,8.2 11.6,7.6 9.4,7.8C7,10.8 3.4,11.8 .4,10.2C2.4,8.4 2.4,5 4.2,3.2Z','#f7f2ea',1.3);pa('M.4,10.2C2.4,8.4 2.4,5 4.2,3.2C4.6,6 4,8.6 2.6,10.9Z',dk('#f7f2ea',.3),0)},
 torso(t,a,b){pa('M-30,-46L30,-46L30,-20L-30,-20Z','#2f8f5b',0);pa('M-30,-46L-8,-46C-12,-30 -14,-12 -12,8L-30,8Z',dk('#2f8f5b'),0);pa('M-6,-33L16,-34C21,-22 21,-8 18,8L-10,8C-11,-8 -9,-22 -6,-33Z','#fff0d2',1.2);pa('M-6,-33L0,-33C-3,-20 -3,-6 -2,8L-10,8C-11,-8 -9,-22 -6,-33Z',dk('#fff0d2',.28),0);ln('M-5,-33L-9,-45M15,-34L14,-45',3,'#fff0d2');pa('M1,-15L14,-15.6L13.6,-5L2,-4.6Z',lt('#fff0d2',.5),1);ln('M4,-27Q8,-24.6 12,-27.4',1.4,dk('#fff0d2',.35));for(const[x,y]of[[6,-21],[11,-1],[-4,-9]])disc(x,y,1.7,'#fff')},
 over(){pa('M-17,-41C-10,-48 12,-48 19,-40L10,-35C5,-38 -4,-38 -10,-35Z','#1f6b42',1.4);pa('M-5,-40L9,-40L4,-32Z','#d64532',1.2)},
 front(e,h,a){g.globalAlpha=.3+.1*Math.sin(tick*.15);disc(h[0],h[1],17,'#ff6a1f');g.globalAlpha=1;at(h[0],h[1],PI/2-a,1.5,()=>{pa(FIST,'#5a2f2a',1.4);pa('M-3,0C1,1 6,1 8.2,0L8.4,2.4C7.4,5.4 1,5.6 -3,4Z','#3a1c22',0);ln('M-2,-2L1,-.6L.4,2L3,3.4M1,-.6L4.4,-2.6L6,-.6M4.4,-2.6L4.8,-4.4',1.5,'#ff6a1f');ln('M-2,-2L1,-.6L.4,2M1,-.6L4.4,-2.6',.7,'#ffe08a');pa('M-3,-4.4L-.6,-5L-.8,4.6L-3,4Z','#fff0d2',0)});for(let i=0;i<3;i++){const u=(tick*.018+i*.33)%1;disc(h[0]+Math.sin(i*2+tick*.07)*9,h[1]-8-u*24,1.8*(1-u)+.3,i%2?'#fff0d2':AMB)}}};
HX.relay={base:'#2b2750',
 head(e,hu){pa('M2,8C-6,12 -12,7 -11,-1C-11.6,-9 -6,-14 0,-14L3,-4Z','#d9c9f5');face(SPEC.relay.skin,'#ff3f9d','#6b4a7a',hu);
  pa('M-1.4,7.6C-7,10.6 -11.6,6.6 -11,-1C-11.4,-10 -5,-15 2,-14.8C8.4,-15 13,-11 13,-4.2C11.4,-7.4 9.4,-8.6 7.2,-8.4C5.6,-5.8 3,-4.4 1,-3.8C.4,0 1,4.4 -1.4,7.6Z','#f6efff');pa('M-1.4,7.6C-7,10.6 -11.6,6.6 -11,1.4Q-5,4.4 .2,2.2C.2,4.4 -.2,6 -1.4,7.6Z',PINK,0);ln('M-7,-7Q-8.4,-2 -7,3M-3.6,-9Q-5,-4 -3.6,1',1.1,'#b9a3e0');
  pa('M-8.6,-6.6C-8.6,-15.4 6,-18.4 11.6,-9.6Q1,-11 -8.6,-6.6Z',LIME);pa('M-8.6,-6.6C-8.6,-12 -5,-15 -1.6,-15.4C-3.6,-12.4 -3.4,-10 -2.6,-8.8Z',dk(LIME,.35),0);pa('M10.6,-10.4L18,-14.4L17.6,-9.8L11.8,-7.6Z',LIME,1.3);ln('M2,-15.4Q4,-13 4,-10.4',2.2,'#2b2750');pa('M3,2.6L7.6,1.8L7.8,3L3.2,3.8Z',LIME,0)},
 back(e,q){const a=q.loc(-8,-16),w=q.toW(a);for(const i of[0,1]){const r=rope(e,'r'+i,w[0],w[1]+i*5,6,6*q.k2,-.3+i*.1,.05+i*.2);if(!q.p[9])ribbon(r.map(q.toL),2.6,3.2,i?PINK:LIME)}
  at(0,0,q.L,1,()=>{pa('M-27,-24L-7,-27L-5,-5L-24,-1Z','#18b9ad',1.8);pa('M-27,-24L-7,-27L-6.4,-18L-26,-14Z','#0f8f88',1);pa('M-19,-17L-13,-18L-12.6,-13L-18.4,-12Z',LIME,1)})},
 torso(t,a,b){pa('M-20,-40L22,-40L21,-13Q6,-9 -18,-12Z',PINK,1.3);pa('M-20,-40L-5,-40C-8,-28 -8,-18 -7,-10L-18,-12Z',dk(PINK),0);pa('M4,-40L6.4,-40L6,-11L3.6,-11Z','#ffd0e6',0);pa('M-4,-25L4,-20L14,-27L14,-22.6L4,-15.4L-5,-20Z',LIME,0);line([-9,-36,11,-6],4.6,INK);line([-9,-36,11,-6],2.8,'#18b9ad')},
 over(){pa('M-10,-38C-7,-44 9,-45 12,-38L9,-33.6C3,-35.4 -3,-35.4 -8,-33Z','#d42a7f',1.3)},
 leg(m,d){line([...m(.06,1.4),...m(.94,1)],1.8,d?dk(LIME,.4):LIME)},
 front(e,h,a){at(h[0],h[1],PI/2-a,1,()=>{line([-13,0,38,0],7,INK);line([-13,0,38,0],4.2,'#f6f3ff');line([-13,1.2,38,1.2],1.6,'#b9a3e0');line([24,0,32,0],4.6,LIME);line([-12,0,-8,0],4.6,PINK);pa('M-3,-4C0,-5.4 5,-5.4 6,-3L6.4,2.2C5,4.8 1,5 -3,3.6Z','#2b2750',1)})}};
let echoes=[];
Object.assign(MV.plumb,{hp:120,col:'#ff7a2f',bar:TEAL,gain:6,hurt:0,gj:'pile',low:'Not enough charge'});
Object.assign(MV.oboe,{hp:115,col:'#18c9bb',bar:'#ff8a5c',gain:6,hurt:10,gj:'vault',low:'Land hits to bank sound'});
MV.tack={hp:155,spd:2.2,col:'#2f8f5b',bar:AMB,gain:5,hurt:17,gj:'swing',low:'Trade hits to get stickier',
 info:[['Combo','Slap, backhand, headbutt, thunderclap'],['Run + Hit','Doorway: a clothesline that clears the lane'],['Hold Hit','Haymaker: one huge swing'],['Jump + Hit','Elbow'],['Jump, down + Hit','Belly flop'],['Special','Proof: glue everyone nearby to the street'],['Forward + Special','Stretch: grab someone from across the street'],['Special in the air','Dough drop: land on them and stick them'],['Grab, then Hit','Headbutt'],['Grab, then Grab','Throw, aim with the stick'],['Grab, then Jump','Giant swing: use them to hit the rest'],['Always','Small hits never interrupt his attacks']],
 combo:[{d:18,h:7,r:60,dm:9,a:'slapA',b:'slapB',sm:[8,74,52,-.9,.5,'#fff']},{d:19,h:7,r:60,dm:10,a:'w2',b:'p2',vx:1.6,sm:[8,74,52,.8,-.5,AMB]},{d:22,h:9,r:54,dm:13,kb:3,a:'raise',b:'butt',vx:3},{d:36,h:14,r:72,z:30,dm:22,kb:7,up:6,big:1,a:'blast',b:'clap',sm:[16,70,66,-1.6,1.5,AMB]}],
 dash:{d:34,h:4,h2:24,r:56,z:24,dm:17,kb:5,up:7,ty:'dash',a:'line',b:'line',vx:6.6,vt:24,big:1},
 charge:{d:44,h:16,r:82,z:26,dm:34,kb:10,up:7,ty:'charge',a:'slapA',b:'slapB',vx:3,big:1,sm:[4,70,84,-1.7,.8,AMB]},
 air:{d:60,h:2,h2:60,r:44,dm:14,kb:3,up:-3,ty:'air',a:'anvil',b:'anvil'},
 airD:{d:90,h:2,h2:90,r:44,rb:34,dm:10,ty:'air',a:'belly',b:'belly',on:p=>{p.vy=Math.min(p.vy,2);p.gr=.6},land:p=>quake(p.x,p.z,96,18,'air')},
 sp:{d:40,h:15,r:0,cost:35,inv:1,a:'raise',b:'slam',on:p=>{glue(p.x,p.z,135,10)}},
 spF:{d:34,h:11,r:0,cost:20,inv:1,a:'slapA',b:'stretch',on:p=>reach(p)},
 spA:{d:90,h:2,r:0,cost:25,inv:1,a:'belly',b:'belly',on:p=>{p.vy=-2;p.gr=.8},land:p=>{quake(p.x,p.z,100,14,'special');glue(p.x,p.z,120,0)}}};
MV.relay={hp:118,spd:3.6,col:PINK,bar:LIME,gain:6,hurt:4,regen:14,gj:'tag',low:'Land hits to charge an echo',
 info:[['Combo','Five baton strikes, each one remembered'],['Run + Hit','Express: skate straight through them'],['Hold Hit','Rush order: a five-hit flurry'],['Jump + Hit','Baton sweep'],['Jump, down + Hit','Drop-off: plunge and bounce'],['Special','Replay: an echo repeats your last combo'],['Forward + Special','Shortcut: blink ahead, echo strikes behind'],['Special in the air','Split: your echo slams down, you stay up'],['Grab, then Hit','Baton poke'],['Grab, then Grab','Throw, aim with the stick'],['Grab, then Jump','Tag team: you and your echo hit together']],
 combo:[{d:11,h:4,r:70,dm:5,a:'stabA',b:'stabB',sm:[20,68,50,-.2,.15,LIME]},{d:12,h:5,r:70,dm:5,a:'cutA',b:'cutB',sm:[6,66,66,-1.3,.7,LIME]},{d:13,h:5,r:70,dm:6,a:'cutB',b:'riseB',vx:2,sm:[6,62,66,1,-1.2,PINK]},{d:15,h:6,r:72,rb:60,dm:7,out:1,a:'stabA',b:'blast',sm:[0,62,70,-3,3,LIME]},{d:25,h:9,r:88,dm:14,kb:7,up:5,big:1,a:'coil',b:'stabB',vx:5,sm:[26,66,66,-.35,.3,PINK]}],
 dash:{d:26,h:3,h2:20,r:40,rb:30,dm:12,kb:1,up:6,ty:'dash',a:'skate',b:'skate',vx:10,vt:19},
 charge:{d:46,hs:[6,12,18,24,33],r:78,dm:5,kb:1,ty:'charge',a:'stabA',b:'stabB',vx:1.2,vt:30,big:1,last:{dm:14,up:7,kb:6},seq:[[3,'stabA'],[7,'stabB'],[10,'cutA'],[13,'cutB'],[16,'stabA'],[19,'stabB'],[22,'cutB'],[26,'riseB'],[30,'coil'],[46,'stabB']],sm:[12,66,62,-.8,.6,LIME]},
 air:{d:24,hs:[4,11],r:68,rb:30,dm:8,kb:3,up:4,ty:'air',a:'cutA',b:'cutB',sm:[4,58,66,-1.6,1.2,LIME]},
 airD:{d:60,h:2,h2:60,r:28,rb:24,dm:10,ty:'air',a:'plunge',b:'plunge',on:p=>{p.vy=-5},hitF:p=>{p.vy=7.6;p.hitS=new Set;set(p,'jump');tone(500,800,.1,.1,'triangle')}},
 sp:{d:22,h:8,r:0,cost:30,inv:1,a:'coil',b:'cast',on:p=>echo(p.x,p.z,p.f,p.rec&&p.rec.length?p.rec.slice():MV.relay.combo)},
 spF:{d:22,h:6,r:0,cost:20,inv:1,a:'coil',b:'skate',on:p=>blink(p)},
 spA:{d:20,h:3,r:0,cost:20,inv:1,a:'coil',b:'riseB',on:p=>{const X=p.x;p.vy=7;echo(X,p.z,p.f,[MV.relay.combo[4]]);quake(X,p.z,84,16,'special')}}};
function glue(x,z,r,dm){shake=8;fx.push({ty:'goo',x,y:z,r,l:130,m:130});tone(140,60,.4,.25,'triangle');for(const e of en)if(e.hp>0&&e.k!=='drone'&&Math.hypot(e.x-x,(e.z-z)*1.8)<r){if(dm)hitE(e,dm,{ty:'special',dir:sgn(e.x-x),any:1,c:AMB});if(e.hp>0){e.sh=false;e.stk=e.k==='boss'?60:170}}}
function reach(p){tone(150,400,.25,.2,'triangle');const ok=en.filter(e=>e.hp>0&&e.k!=='drone'&&!['flip','flipfall','thrown','upheld'].includes(e.st)&&(e.x-p.x)*p.f>0&&(e.x-p.x)*p.f<225&&Math.abs(e.z-p.z)<34).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];if(!ok)return;fx.push({ty:'arm',x:p.x+p.f*20,y:p.z-74,x2:ok.x,y2:ok.z-60,l:12,m:12});if(ok.k==='boss'){hitE(ok,18,{ty:'special',dir:-p.f});return}ok.sh=false;ok.tok=false;ok.stk=0;ok.vy=0;p.held=ok;p.pm=0;set(ok,'held');set(p,'grab')}
function echo(x,z,f,list){const q=mk('relay',x,z);Object.assign(q,{f,list,i:0,m:list[0],st:'atk',hitS:new Set});echoes.push(q);ring(x,z,60,LIME,18);tone(700,350,.2,.1,'sine')}
function blink(p){const x0=p.x,x1=cl(p.x+p.f*185,locked?cam+18:18,locked?cam+W-18:LEN-18);for(let i=0;i<6;i++)fx.push({ty:'s',x:x0+(x1-x0)*i/6,y:p.z-20-i*13,vx:p.f*22,vy:0,l:14,m:16,c:i%2?LIME:PINK});for(const e of en)if(e.hp>0&&(e.x-x0)*(e.x-x1)<0&&Math.abs(e.z-p.z)<26&&e.y<90){if(e.sh)e.open=100;hitE(e,10,{ty:'special',dir:p.f,kb:1,up:0,c:LIME})}echo(x0,p.z,p.f,[MV.relay.combo[1],MV.relay.combo[4]]);p.x=x1}
function echoStep(){for(const q of echoes){q.t++;if(q.t===q.m.h)strike(q.m,1,q);if(q.t>=q.m.d-2){q.i++;if(q.i<q.list.length){q.m=q.list[q.i];q.t=0;q.hitS=new Set;q.x+=q.f*5}else q.gone=1}target(q)}echoes=echoes.filter(q=>!q.gone)}
/* hero-specific follow-ups after Grab, then Jump */
const FOLLOW={swing:{go(p){set(p,'swing');p.held.st='upheld';p.inv=80;p.sw=new Map},step(p){const e=p.held;p.vx=0;if(!e){set(p,'idle');return}const a=p.t*.3;p.f=Math.cos(a)>=0?1:-1;e.x=p.x+Math.cos(a)*52;e.z=p.z+Math.sin(a)*8;e.y=18;if(p.t%10===0)noise(.08,.14,900);for(const o of en)if(o!==e&&o.hp>0&&Math.hypot(o.x-p.x,(o.z-p.z)*1.7)<82&&o.y<70&&!(tick-(p.sw.get(o)||-99)<30)){p.sw.set(o,tick);hitE(o,13,{ty:'throw',dir:sgn(o.x-p.x),up:5,kb:5})}if(p.t>62){e.st='held';toss(p,0)}}},
 tag:{go(p){const e=p.held;p.held=null;e.y=0;e.hl=40;set(e,'hurt');e.x=p.x+p.f*40;echo(e.x+p.f*46,p.z,-p.f,[MV.relay.combo[0],MV.relay.combo[2],MV.relay.combo[4]]);p.inv=40;use(MV.relay.charge)},step(){}}};
