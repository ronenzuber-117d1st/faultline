/* Big powers. One bar with three levels: pressing Special (no direction) spends every full level at once.
 To tune: PW holds names, damage per hit and timing. To add a hero: one entry in PW. */
const FIRE='#ff6a1f',EMB='#ffb52e',LVL=100;
let flames=[],cut=0;
const PS={t:0,lv:1,seen:new Map(),trail:[]};
/* hit a foe with a power, at most once every `gap` steps */
function sup(e,dm,dir,up,kb,gap,c){if(e.hp<=0||tick-(PS.seen.get(e)??-999)<gap)return;PS.seen.set(e,tick);const hs=hstop;e.sh=false;e.stk=0;if(e.st==='flip'||e.st==='flipfall')set(e,'fly');hitE(e,dm,{ty:'super',dir,up,kb,any:1,c});hstop=Math.min(Math.max(hs,2),3)}
const foes=()=>en.filter(e=>e.hp>0&&e.x>cam-40&&e.x<cam+W+40);
function boom(x,z,r,dm,y=46){shake=Math.max(shake,8+r*.07);fx.push({ty:'boom',x,y:z-y,z,r,l:34,m:34,a:R()*6});ring(x,z,r*1.35,'#ffe2a8',20);for(let i=0;i<10;i++){const a=R()*6.28,v=3+R()*7;fx.push({ty:'s',x,y:z-y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,l:20+R()*14,m:34,c:i%2?EMB:'#fff2c0'})}dust(x,z,8);noise(.3,.5,240);tone(120,26,.45,.45,'sawtooth');if(dm)for(const e of foes())if(Math.hypot(e.x-x,(e.z-z)*1.7)<r+(e.k==='boss'?24:0))sup(e,dm,sgn(e.x-x),7,5,8,EMB)}
function flame(x,z,h,dm,wait=0,life=46){flames.push({x,z,h,dm,t:-wait,life,ph:R()*9})}
/* fire that runs along the ground */
function fireLine(p,n,dm,gap=34){for(let i=0;i<n;i++)flame(p.x+p.f*(42+i*gap),p.z,74+i*5,dm,i*4,30)}
const PW={
 plumb:{col:'#0f9d94',names:['Coil','Serpent','Dragon'],dm:[24,24,27],R:[118,175,0],turns:[2,3,4],
  pose:()=>[P.giant,.4],
  len(l){return Math.round(this.turns[l-1]*24)+26},
  head(){const l=PS.lv,r=this.R[l-1]||Math.max(230,W*.46),g0=cl(PS.t/16,0,1),out=cl((this.len(l)-PS.t)/14,0,1);return{a:PS.t*.262,r:r*Math.min(g0,out),k:Math.min(g0,out)}},
  step(p){const h=this.head();p.vx=0;p.f=Math.cos(h.a)>=0?1:-1;if(PS.t%12===0){noise(.14,.2,700);tone(90,190,.16,.16,'sawtooth')}if(PS.t<8)return;
   for(const e of foes()){const dx=e.x-p.x,dz=(e.z-p.z)*2.2,d=Math.hypot(dx,dz);if(PS.lv<3&&d>h.r+34)continue;let q=Math.atan2(dz,dx)-h.a;q=Math.atan2(Math.sin(q),Math.cos(q));if(Math.abs(q)<.5||d<40)sup(e,this.dm[PS.lv-1],sgn(dx)||1,5.5,3.5,18,TEAL)}
   if(PS.lv===3&&PS.t===this.len(3)-10){quake(p.x,p.z,10,0,'super');shake=22;for(const e of foes())sup(e,30,sgn(e.x-p.x),9,5,1,TEAL)}},
  /* spine from the hand outwards; back half is drawn behind her, front half in front */
  draw(p,x,front){const h=this.head(),n=14+PS.lv*8,w0=8+PS.lv*4.5,span=2.1+PS.lv*.5,pts=[];if(h.k<=0)return;
   for(let i=0;i<=n;i++){const u=i/n,a=h.a-(1-u)*span,r=h.r*Math.pow(u,.72);pts.push([x+Math.cos(a)*r,p.z-58+Math.sin(a)*r*.3-Math.sin(u*PI*2+PS.t*.2)*9,Math.sin(a),u])}
   const wd=u=>(3.5+w0*Math.sin(Math.min(1,u*1.15)*PI*.62))*h.k;g.lineCap=g.lineJoin='round';
   for(let pass=0;pass<3;pass++)for(let i=1;i<=n;i++){const A=pts[i-1],B=pts[i];if((B[2]>=0)!==front)continue;const w=wd(B[3]),dx=B[0]-A[0],dy=B[1]-A[1],d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,s=uy*0-ux>0?1:-1;
    if(pass===0){g.globalAlpha=.22;line([A[0],A[1],B[0],B[1]],w*3.6,TEAL);g.globalAlpha=1;line([A[0],A[1],B[0],B[1]],w*2+6,INK)}
    else if(pass===1){if(i%2===0&&i<n){const fx0=-uy*s,fy0=ux*s;shape([B[0]+fx0*w*.7-ux*w*.7,B[1]+fy0*w*.7-uy*w*.7,B[0]+fx0*w*1.95-ux*w*.9,B[1]+fy0*w*1.95-uy*w*.9,B[0]+fx0*w*.7+ux*w*.6,B[1]+fy0*w*.7+uy*w*.6],'#ff7a2f',1.6)}line([A[0],A[1],B[0],B[1]],w*2,'#0f9d94')}
    else{line([A[0],A[1]-w*.35,B[0],B[1]-w*.35],w*1.05,TEAL);shape([B[0]-ux*w*.55,B[1]-uy*w*.55-w*.3,B[0]-uy*w*.5,B[1]+ux*w*.5-w*.3,B[0]+ux*w*.3,B[1]+uy*w*.3-w*.3],'#d9fff9',0)}}
   const H=pts[n],Q=pts[n-1];if((H[2]>=0)!==front)return;const z=(.62+PS.lv*.3)*h.k,ang=Math.atan2(H[1]-Q[1],H[0]-Q[0]),fl=Math.cos(ang)<0?-1:1;g.globalAlpha=.35;disc(H[0],H[1],46*z,TEAL);g.globalAlpha=1;
   g.save();g.translate(H[0],H[1]);g.rotate(ang);g.scale(z,z*fl);const j=Math.sin(PS.t*.5)*3;
   pa('M-12,-12L-44,-34L-30,-14L-50,-12L-26,0Z','#ff7a2f',2);pa(`M-16,4L4,8L34,${18+j}L40,${12+j}L22,6L8,0Z`,'#0b6f69',2);for(const q of[14,22,30])pa(`M${q},${9+j*.6}l3,-8l3,8Z`,'#fff4e2',.8);
   pa('M-20,-12L-2,-21L16,-17L40,-9L46,-2L38,4L10,5L-14,12L-26,2Z',TEAL,2.4);pa('M-20,-12L-2,-21L16,-17L4,-8L-14,-4Z','#d9fff9',0);pa('M-26,2L10,-2L38,4L10,5L-14,12Z','#12a59b',0);for(const q of[16,25,33])pa(`M${q},4l3,8l3,-8Z`,'#fff4e2',.8);
   pa('M8,-12L20,-9L10,-5Z','#ffe36a',1.2);pa('M13,-10.6L16,-9.6L13,-7Z',INK,0);disc(40,-4,1.8,INK);ln('M38,0C52,4 56,16 48,28M36,-8C52,-14 62,-8 68,-18',2.2,'#ff7a2f');g.restore()},
  under(p,x){this.draw(p,x,false)},over(p,x){this.draw(p,x,true)}},
 tack:{col:'#e2543f',names:['Flour burst','Chain blast','Oven door'],dm:[32,30,32],
  len:l=>[46,62,96][l-1],pose:()=>[PS.t<15?P.raise:PS.lv===3&&PS.t>56&&PS.t<70?P.raise:P.slam,.5],
  step(p){const t=PS.t,d=this.dm[PS.lv-1];p.vx=0;if(t===18)boom(p.x,p.z,PS.lv>1?118:124,d);if(PS.lv>1&&t===30)for(const s of[-1,1])boom(p.x+s*118,p.z+s*14,105,d);if(PS.lv>2&&t===42)for(const s of[-1,1])boom(p.x+s*238,p.z-s*14,125,d);
   if(PS.lv>2&&t===70){boom(p.x,p.z,290,0,70);shake=30;hurtFlash=10;for(const e of foes())sup(e,52,sgn(e.x-p.x),10,7,1,EMB)}},
  under(p,x){if(PS.t<18){const u=PS.t/18;for(let i=0;i<12;i++){const a=i*.524+PS.t*.1,r=110*(1-u)+14;disc(x+Math.cos(a)*r,p.z-50+Math.sin(a)*r*.6,2+u*4,i%2?EMB:'#fff2c0')}}},over(){}},
 oboe:{col:'#d9432a',names:['Kindle','Blaze','Encore'],dm:[28,26,26],
  len:l=>[54,66,92][l-1],pose:()=>[PS.t<13?P.coil:PS.lv===3&&PS.t>44&&PS.t<52?P.coil:P.raise,.5],
  step(p){const t=PS.t,d=this.dm[PS.lv-1];p.vx=0;if(t!==14&&!(PS.lv===3&&t===52))return;shake=12;tone(70,200,.6,.3,'sawtooth');noise(.5,.3,500);
   const circle=(r,n,h,w)=>{for(let i=0;i<n;i++){const a=i/n*6.283;flame(p.x+Math.cos(a)*r,cl(p.z+Math.sin(a)*r*.42,Z0,Z1),h,d,w+i%3*2,40)}};
   if(t===14){circle(62,7,104,0);if(PS.lv>1)circle(136,11,128,9);if(PS.lv>2)circle(220,14,146,18)}
   else{for(let i=0;i<9;i++)flame(cam+W*(i+.5)/9,i%2?258:318,205,44,Math.abs(i-4)*3,46)}},
  under(p,x){const a=cl(PS.t/14,0,1);g.globalAlpha=.5*a;disc(x,p.z,90*a,FIRE,0,30*a);g.globalAlpha=1},over(){}},
 relay:{col:PINK,names:['Rush','Express','Same second'],dm:[10,14,22],RG:[150,250,0],pass:11,
  len(){return this.pass*4+26},pose:()=>PS.t>8&&PS.t<54?[[.75,-1.1,.3,-1.4,.3,1.25*Math.sin(PS.t*1.3)+.2,-.9,-1.25*Math.sin(PS.t*1.3)+.1,-.9,0],.8]:[PS.t<=8?P.coil:P.blast,.5],
  /* four passes: out and back, twice */
  step(p){const t=PS.t-8,n=this.pass,l=PS.lv;p.vx=0;if(t===0){PS.x0=p.x;PS.z0=p.z;PS.trail=[]}if(t<0)return;const lo=cam+24,hi=cam+W-24,rg=this.RG[l-1],f=PS.f0,A=cl(l===3?(f>0?lo:hi):PS.x0-f*rg,lo,hi),B=cl(l===3?(f>0?hi:lo):PS.x0+f*rg,lo,hi),i=Math.floor(t/n),u=(t%n)/n;
   if(i<4){if(t%n===0){noise(.12,.22,3200);tone(300+i*90,900+i*120,.14,.1,'square')}const a=i===0?PS.x0:i%2?B:A,b=i%2?A:B,x=p.x;p.x=a+(b-a)*(u+1/n);p.f=sgn(b-a);p.z=cl(PS.z0+[0,-20,20,0][i],Z0,Z1);
    PS.trail.push({x:p.x,z:p.z,f:p.f,pose:p.pose.slice()});if(PS.trail.length>7)PS.trail.shift();for(let k=0;k<3;k++)fx.push({ty:'s',x:p.x-p.f*R()*40,y:p.z-12-R()*80,vx:p.f*26,vy:0,l:12,m:14,c:k%2?LIME:PINK});if(t%3===0)dust(p.x,p.z,2);
    const s=Math.min(x,p.x)-30,q=Math.max(x,p.x)+30;for(const e of foes())if(e.x>s&&e.x<q&&Math.abs(e.z-p.z)<[46,62,200][l-1])sup(e,this.dm[l-1],p.f,3.2,.4,n-2,LIME)}
   else if(i===4&&t%n===0){p.x=PS.x0;p.z=PS.z0;p.f=PS.f0;ring(p.x,p.z,120+l*70,LIME,22);ring(p.x,p.z,80+l*50,PINK,26);shake=10+l*4;if(l>1)for(const e of foes())if(l===3||Math.abs(e.x-p.x)<190)sup(e,10*l,sgn(e.x-p.x),7,5,1,PINK)}if(t>n*4)PS.trail.shift()},
  under(p){PS.trail.forEach((q,i)=>{g.globalAlpha=.12+i*.08;actor({...p,rp:{},x:q.x,z:q.z,f:q.f,pose:q.pose},q.x-cam,q.z,1,{flash:.75,fc:i%2?LIME:PINK,out:i%2?'#2b5c12':'#6b1145'})});g.globalAlpha=1},over(){}}};
let hurtFlash=0;
function startSuper(p){const l=Math.min(3,Math.floor((p.pw||0)/LVL));if(!l){text(p.x,p.z-p.y-122,'Fill the power bar first','#fff',13);return false}p.pw-=l*LVL;PS.t=0;PS.lv=l;PS.seen=new Map;PS.trail=[];PS.f0=p.f;p.m=null;p.run=0;p.vx=0;p.glow=0;p.inv=0;set(p,'super');cut=calm?10:30;tone(110,660,.5,.22,'sawtooth');tone(220,880,.5,.12,'square',.1);return true}
FOLLOW.super={step(p){PS.t++;PW[p.k].step(p);if(PS.t>=PW[p.k].len(PS.lv)){PS.trail=[];p.vx=0;p.inv=30;set(p,'idle')}}};
/* runs every step: burning ground, power pickups */
function powersStep(){const p=pl;if(hurtFlash)hurtFlash--;for(const q of flames){q.t++;if(q.t===1)noise(.2,.16,600);if(q.t>3&&q.t<q.life-12)for(const e of foes())if(Math.abs(e.x-q.x)<34&&Math.abs(e.z-q.z)<(q.h>180?60:24)&&e.y<q.h)sup(e,q.dm,sgn(e.x-p.x)||1,6,2,20,FIRE)}flames=flames.filter(q=>q.t<q.life);
 for(const e of en)if(e.hp<=0&&!e.orb&&e.k!=='drone'&&e.k!=='boss'){e.orb=1;items.push({x:e.x,z:e.z,orb:1})}
 for(const i of items)if(i.orb){const dx=p.x-i.x,dz=p.z-i.z,d=Math.hypot(dx,dz);if(d<110&&d>1){i.x+=dx/d*3.4;i.z+=dz/d*3.4}}}
function gainPower(p,n){const a=Math.floor((p.pw||0)/LVL);p.pw=Math.min(300,(p.pw||0)+n);const b=Math.floor(p.pw/LVL);if(b>a){text(p.x,p.z-p.y-126,'Power level '+b,EMB,17);tone(520,1040,.22,.12,'triangle')}}
/* ---- drawing ---- */
function tongue(x,y,w,h,t,c,s){const a=Math.sin(t*.35+s)*w*.45,b=Math.sin(t*.27+s*2)*w*.3;g.beginPath();g.moveTo(x-w,y);g.bezierCurveTo(x-w*1.25,y-h*.35,x-w*.35+b,y-h*.5,x+a,y-h);g.bezierCurveTo(x+w*.5+b,y-h*.62,x+w*1.25,y-h*.35,x+w,y);g.quadraticCurveTo(x,y+w*.5,x-w,y);g.closePath();g.fillStyle=c;g.fill()}
function flameDraw(q,x){if(q.t<0)return;const u=Math.min(1,q.t/7)*Math.min(1,(q.life-q.t)/12),h=q.h*u,w=q.h>180?30:19,t=q.t;g.globalAlpha=.4*u;disc(x,q.z,w*2.6,FIRE,0,w*.8);g.globalAlpha=.16*u;disc(x,q.z-h*.4,w*2.2,FIRE,0,h*.6);g.globalAlpha=1;disc(x,q.z,w*1.3,INK,0,w*.4);
 tongue(x-w*.6,q.z,w*.62,h*.66,t,'#b3221a',q.ph+1);tongue(x+w*.62,q.z,w*.6,h*.58,t,'#b3221a',q.ph+3);tongue(x,q.z+1,w*1.05,h*1.03,t,'#d9331f',q.ph);tongue(x,q.z+1,w*.8,h*.8,t,FIRE,q.ph+.4);tongue(x-w*.1,q.z+1,w*.55,h*.56,t,EMB,q.ph+.9);tongue(x,q.z,w*.3,h*.34,t,'#fff6c9',q.ph+1.3);
 for(let i=0;i<3;i++){const k=(t*.05+i*.33+q.ph)%1;disc(x+Math.sin(q.ph+i*2+t*.1)*w,q.z-h*(.5+k*.8),2.4*(1-k),EMB)}}
const FXD={boom(f,x,u){const k=1-u,r=f.r*(.35+.65*Math.min(1,k*2.6)),q=[];g.globalAlpha=Math.min(1,u*1.8)*.85;for(let i=0;i<9;i++){const a=f.a+i*.698;disc(x+Math.cos(a)*r*.62,f.y+Math.sin(a)*r*.42-k*18,r*.33,k>.45?'#3a2740':'#b3321f')}
  g.globalAlpha=Math.min(1,u*2.2);for(let i=0;i<8;i++){const a=f.a*2+i*.785;disc(x+Math.cos(a)*r*.46,f.y+Math.sin(a)*r*.32-k*10,r*.3*u+4,k>.4?'#d9331f':FIRE)}if(u>.35){for(let i=0;i<20;i++){const a=f.a+i/20*6.283,d=r*(i%2?.42:.86+hsh(i+f.a)*.3);q.push(x+Math.cos(a)*d,f.y+Math.sin(a)*d*.74)}shape(q,EMB,k<.3?2:0);disc(x,f.y,r*.42*u,'#fff8dc',0,r*.32*u)}}};
function orbDraw(i,x){const y=i.z-16+Math.sin(tick*.1+i.x)*3;g.globalAlpha=.35;disc(x,y,17+Math.sin(tick*.2)*2,EMB);g.globalAlpha=1;g.save();g.translate(x,y);g.rotate(Math.sin(tick*.06)*.25);pa('M0,-12L7,-3L4,9L-4,9L-7,-3Z',EMB,2);pa('M0,-12L2,-2L-1,9L-4,9L-7,-3Z','#e2702a',0);pa('M1,-8L4,-3L2,3Z','#fff8dc',0);g.restore()}
function powerBar(p){const x=60,y=56,w=Math.min(180,W*.4)*.72/3-5,c=PW[p.k].col;for(let i=0;i<3;i++){const u=cl(((p.pw||0)-i*LVL)/LVL,0,1);slab(x+i*(w+7.5),y,w,7,u,u>=1?(tick%30<15?'#fff2c0':EMB):'#c9702a')}const l=Math.floor((p.pw||0)/LVL);if(l)lab('Lv '+l,x+3*(w+7.5)+6,y+8,13,EMB)}
/* portrait band when a power starts */
function cutDraw(p){const T=calm?10:30,u=1-cut/T,s=cl(u*5,0,1)*cl((1-u)*6,0,1),h=H*.4*s,y=H*.46,q=PW[p.k];g.fillStyle='rgba(6,8,24,.62)';g.fillRect(0,0,W,H);if(h<4)return;g.save();g.beginPath();g.moveTo(0,y-h*.5+14);g.lineTo(W,y-h*.5-14);g.lineTo(W,y+h*.5-14);g.lineTo(0,y+h*.5+14);g.closePath();g.fillStyle=INK;g.fill();g.clip();g.fillStyle=q.col;g.fillRect(0,y-h*.5+6,W,h-12);g.globalAlpha=.3;for(let i=0;i<14;i++){const X=((hsh(i)*W*1.4-u*W*1.6)%(W*1.3)+W*1.3)%(W*1.3)-80;g.fillStyle='#fff';g.fillRect(X,y-h*.5+hsh(i+5)*h,90+hsh(i+8)*90,2+hsh(i)*4)}g.globalAlpha=1;
 const e={...p,f:1,st:'idle',rp:{},pose:P.idle.slice(),x:0,z:0},k=W<460?2.3:2.7,c=SPEC[p.k];actor(e,W*.24+u*14,y+(c.T+c.ll*1.9+9)*c.s*k+8,k);g.restore();const z=Math.min(44,W/12);lab(q.names[PS.lv-1],W*.43-u*10,y+z*.2,z,'#fff4e2');for(let i=0;i<3;i++){const X=W*.43+8+i*24-u*10,Y=y+z*.75;shape([X,Y-9,X+8,Y,X,Y+9,X-8,Y],i<PS.lv?EMB:'#0c0f1a88',2)}}
function powersDraw(all,p){for(const q of flames)if(q.t>=0)all.push({z:q.z,fl0:q});if(p.st==='super'){g.fillStyle='rgba(4,6,26,.5)';g.fillRect(-20,-20,W+40,H+40)}}
/* ---- the rest of each kit, re-themed ---- */
MV.plumb.sp={super:1,d:40,h:14,r:0,a:'ovA',b:'giant'};MV.oboe.sp={super:1,d:40,h:14,r:0,a:'coil',b:'raise'};MV.tack.sp={super:1,d:40,h:14,r:0,a:'raise',b:'slam'};MV.relay.sp={super:1,d:40,h:10,r:0,a:'coil',b:'run'};
MV.tack.low='Trade hits to build pressure';MV.oboe.low='Land hits to build heat';
Object.assign(MV.tack.spF,{vx:6,on:p=>{const X=p.x+p.f*66;PS.seen=new Map;boom(X,p.z,78,20,62)}});
Object.assign(MV.tack.spA,{land:p=>{PS.seen=new Map;boom(p.x,p.z,112,22,24)}});
MV.oboe.spF.on=p=>{PS.seen=new Map;fireLine(p,6,17);tone(80,160,.4,.3,'sawtooth')};
MV.oboe.charge.last.on=p=>{PS.seen=new Map;fireLine(p,3,12)};
MV.oboe.spA.on=p=>{p.vy=8.4;PS.seen=new Map;for(const s of[-1,0,1])flame(p.x+s*44,p.z,90,16,s?4:0,34);tone(300,700,.25,.16,'square')};
const say3=(k,t)=>{const a=MV[k].info,i=a.findIndex(q=>q[0]==='Special');a[i]=['Special: power',t]};
say3('plumb','Her weight becomes a dragon and whips around her. Level 3 fills the street');say3('tack','Explosions. One, then three, then the whole street');say3('oboe','Fire rises from the ground in one, two or three rings');say3('relay','Runs out and back twice, hitting everyone. Higher levels reach further');
const sayM=(k,n,t)=>{MV[k].info.find(q=>q[0]===n)[1]=t};
sayM('tack','Forward + Special','Powder punch: a lunge that explodes');sayM('tack','Special in the air','Bomb drop: explodes on landing');sayM('oboe','Forward + Special','Fire line: flames race down the lane');sayM('oboe','Special in the air','Updraft: fire below and a second jump');sayM('oboe','Hold Hit','Crescendo: three kicks and a burst of fire');
