/* Faultline art: figures, lighting pass, ropes. Everything is original and drawn in code. */
const $=i=>document.getElementById(i),cv=$('c');let g=cv.getContext('2d');const main=g;
const INK='#0c0f1a',R=Math.random,cl=(v,a,b)=>v<a?a:v>b?b:v,sgn=v=>v<0?-1:1,PI=Math.PI;
const FONT='"Lilita One",Impact,sans-serif';
let W=640,H=360,S=1,night=true,tick=0;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const _m={};
function mix(a,b,t){const k=a+b+t;if(_m[k])return _m[k];const p=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),x=p(a),y=p(b);return _m[k]='#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')}
const dk=(c,t=.42)=>mix(c,'#1b1238',t),lt=(c,t=.3)=>mix(c,'#fff0d6',t);
const _p={},pth=d=>_p[d]||(_p[d]=new Path2D(d));
/* ---- primitives ---- */
function pa(d,c,ink=1.5){const p=pth(d);if(ink){g.strokeStyle=INK;g.lineWidth=ink*2;g.lineJoin='round';g.stroke(p)}if(c){g.fillStyle=c;g.fill(p)}}
function ln(d,w,c){g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.stroke(pth(d))}
function line(p,w,c){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
function shape(p,c,ink=1.5){g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();if(ink){g.strokeStyle=INK;g.lineWidth=ink*2;g.stroke()}g.fillStyle=c;g.fill()}
function disc(x,y,r,c,ink=0,ry=r){g.beginPath();g.ellipse(x,y,r,ry,0,0,7);if(ink){g.strokeStyle=INK;g.lineWidth=ink*2;g.stroke()}g.fillStyle=c;g.fill()}
function at(x,y,a,s,f){g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);f();g.restore()}
/* tapered, cel-shaded muscle segment */
function tap(a,b,w1,w2,bul,c,ink=1.5){const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,mx=a[0]+dx*.42,my=a[1]+dy*.42,m=(w1+w2)/4+bul;
 const o=(p,w)=>[p[0]+nx*w,p[1]+ny*w],q=(p,w)=>g.quadraticCurveTo(...o([mx,my],w),...p);
 const out=()=>{g.beginPath();g.moveTo(...o(a,w1/2));q(o(b,w2/2),m*1.25);g.lineTo(...o(b,-w2/2));q(o(a,-w1/2),-m*1.05);g.closePath()};
 if(ink){g.strokeStyle=INK;g.lineWidth=ink*2;out();g.stroke();g.beginPath();g.arc(a[0],a[1],w1/2,0,7);g.stroke();g.beginPath();g.arc(b[0],b[1],w2/2,0,7);g.stroke()}
 g.fillStyle=c;out();g.fill();disc(a[0],a[1],w1/2,c);disc(b[0],b[1],w2/2,c);
 g.fillStyle=dk(c);g.beginPath();g.moveTo(...o(a,w1/2));q(o(b,w2/2),m*1.25);g.lineTo(...o(b,w2*.06));q(o(a,w1*.12),m*.15);g.closePath();g.fill();
 g.strokeStyle=lt(c,.4);g.lineWidth=Math.max(1,w1*.1);g.lineCap='round';g.globalAlpha=.8;g.beginPath();g.moveTo(...o([a[0]+dx*.18,a[1]+dy*.18],-w1*.27));g.quadraticCurveTo(...o([mx,my],-m*.72),...o([a[0]+dx*.7,a[1]+dy*.7],-w2*.22));g.stroke();g.globalAlpha=1}
/* ---- poses: lean, armF up/low, armB up/low, legF up/low, legB up/low, rot ---- */
const P={idle:[.12,.45,1.75,.05,1.95,.42,-.5,-.32,-.36,0],idleO:[.04,.75,1.3,-.25,1.7,.34,-.62,-.42,-.3,0],jump:[.2,1.1,1.2,-.6,1.2,1.25,-1.8,.3,-1.4,0],
 run:[.5,1,1.5,-1,1.5,1,-1.2,-.8,-.9,0],
 w1:[-.1,-.6,2.1,.3,1.8,.4,-.5,-.35,-.3,0],p1:[.3,1.55,.05,-.3,2.1,.7,-.6,-.65,-.1,0],
 w2:[0,.6,1.7,-.9,2.2,.4,-.5,-.35,-.3,0],p2:[.42,.1,2.1,1.62,0,.75,-.75,-.75,0,0],
 w3:[.1,.5,1.6,.2,1.8,1.5,-2,-.1,-.2,0],p3:[-.45,-.2,1.4,-.7,1.2,1.62,-.05,-.12,-.12,0],
 low:[-.2,.8,1.6,-.4,1.6,1.08,0,-.1,-.4,0],round:[-.75,-.7,.7,1,.8,2.05,-.02,-.05,-.12,0],heel:[-.55,-1,.8,1,.7,1.75,-.05,-.05,-.2,0],
 w4:[.6,-.4,.8,.2,1.6,.9,-1.2,-.3,-.9,0],p4:[-.18,2.75,.15,-.5,1,.35,-.1,-.4,-.3,0],
 swA:[-.25,-1.2,.6,.4,1.7,.45,-.5,-.45,-.3,0],swB:[.38,1.6,.05,-1,.8,.85,-.7,-.75,-.05,0],
 ovA:[-.45,3.1,.2,2.7,.2,.35,-.3,-.6,-.3,0],ovB:[.8,1.15,.1,.9,.2,1.05,-1.2,-.75,-.1,0],
 shoulder:[.8,.7,2.1,-.7,1.3,1,-1.1,-.95,-.1,0],slide:[-1,-.8,.5,-1.3,.5,1.5,.04,1.05,-2,0],
 palm:[.4,1.5,.08,1.4,.1,.85,-.8,-.8,0,0],knee:[.15,1.3,.7,1.2,.7,1.5,-2.2,-.15,-.1,0],
 air:[.35,-.4,1.2,-1,1,1.05,0,.2,-1.9,0],stomp:[.12,-1,1.4,1.1,1.3,.12,-.06,.9,-2.1,0],anvil:[.55,.5,1.9,.3,2,1,-1.9,.6,-1.9,0],
 hurt:[-.5,.9,.6,.5,.7,.5,-.5,-.1,-.5,0],down:[0,.9,.3,-.5,.3,.2,-.3,-.1,-.1,-1.52],fly:[-.3,1.6,.3,-1.2,.3,.9,-.9,-.2,-.6,-.9],
 flip:[.2,2.4,.5,-2.4,-.4,.5,-.8,-.4,-.7,2.9],hold:[.15,1.5,.3,1.35,.3,.45,-.5,-.45,-.2,0],toss:[.5,1.9,0,1.7,0,.9,-.7,-.6,0,0],
 cast:[-.12,3,.05,-.5,1.4,.35,-.15,-.4,-.15,0],blast:[-.2,1.75,.1,-1.75,-.1,.6,-.65,-.6,-.3,0],coil:[.55,.9,2.2,.7,2.2,.8,-1.3,-.3,-1,0],
 wind:[-.3,-1.1,1.9,.5,1.5,.5,-.6,-.4,-.3,0],guard:[.1,1.2,1,.2,1.6,.4,-.5,-.35,-.3,0],tend:[.7,1.1,.2,.9,.3,1,-1.7,-.2,-1.5,0],
 point:[-.05,1.6,0,.1,1.6,.25,-.2,-.25,-.1,0],puff:[.8,.4,.5,.2,.5,.5,-.7,-.3,-.5,0],slam:[.8,1.2,0,1.1,0,1,-1.3,-.5,-.6,0],raise:[-.35,3,.1,2.8,.1,.4,-.4,-.4,-.3,0]};
/* ---- character sheets ---- */
const SPEC={
 plumb:{name:'Plumb',skin:'#a8633f',top:'#2f6bff',slv:'skin',bot:'#e9d3a6',boot:'#232a4d',sole:'#37f0d6',glove:'#ff7a2f',T:35,sh:17,hp:10.5,A:[13.5,10.5,8.5],L:[17,13,11],al:19,ll:26.5,s:1.06,fist:1.2},
 oboe:{name:'Oboe',skin:'#f0b58d',top:'#ff4f5e',slv:'skin',bot:'#252048',boot:'#fff4e2',sole:'#ff4f5e',glove:'skin',T:36,sh:15,hp:9,A:[11.5,9,7],L:[13.5,10.5,8.5],al:20.5,ll:29,s:1.05,fist:.98},
 trooper:{name:'Trooper',skin:'#d9a98a',top:'#4a4658',slv:'top',bot:'#3a374a',boot:'#1c1a28',sole:'#8a8698',glove:'#1c1a28',T:33,sh:16,hp:10.5,A:[12,10,8.5],L:[14.5,11.5,10],al:18,ll:23.5,s:1.02,fist:1.05,pl:'#e6dfd0',ac:'#ff4a3d'},
 shield:{name:'Shield bearer',skin:'#c99273',top:'#5b4a3c',slv:'top',bot:'#443a35',boot:'#211c1c',sole:'#9a8f7d',glove:'#211c1c',T:35,sh:20,hp:13.5,A:[15,12,10],L:[17.5,14,12],al:18,ll:22.5,s:1.08,fist:1.25,pl:'#f0b52e',ac:'#ff4a3d'},
 medic:{name:'Medic',skin:'#e6b797',top:'#e9efe6',slv:'top',bot:'#9c3763',boot:'#4b1c3a',sole:'#7dffb0',glove:'#9c3763',T:31,sh:13.5,hp:10.5,A:[10.5,8.5,7.5],L:[13,10.5,9],al:17,ll:22.5,s:.98,fist:.95,ac:'#7dffb0'},
 handler:{name:'Handler',skin:'#a87656',top:'#352b58',slv:'top',bot:'#1e1936',boot:'#ff4a3d',sole:'#2a0d14',glove:'#ff4a3d',T:38,sh:14,hp:8,A:[10.5,8.5,7],L:[11.5,9.5,8],al:21,ll:29,s:1.05,fist:.95,ac:'#ffd23d'},
 boss:{name:'The Surveyor',skin:'#c98d6c',top:'#ff6a2b',slv:'top',bot:'#2a3340',boot:'#12161d',sole:'#f0b52e',glove:'#9fb0b2',T:42,sh:28,hp:16,A:[22,18,16],L:[22,18,16],al:23,ll:23,s:1.42,fist:1.6},
 bruiser:{name:'The Enforcer',skin:'#9a7055',top:'#2a1a30',slv:'top',bot:'#2c2240',boot:'#1a0f20',sole:'#ff4a3d',glove:'#2a1a30',T:40,sh:24,hp:14,A:[18,15,13],L:[20,16,14],al:21,ll:22,s:1.32,fist:1.5,pl:'#ff4a3d',ac:'#ff9d00'}};
/* ---- ropes: braid, scarf ---- */
function rope(e,k,ax,ay,n,len,gx,gy){const r=e.rp||(e.rp={});let a=r[k];if(!a||Math.abs(a[0][0]-ax)>160)a=r[k]=Array.from({length:n},(_,i)=>[ax-i*len*.6*e.f,ay,ax-i*len*.6*e.f,ay]);
 a[0][0]=ax;a[0][1]=ay;for(let i=1;i<n;i++){const p=a[i],vx=(p[0]-p[2])*.84,vy=(p[1]-p[3])*.84;p[2]=p[0];p[3]=p[1];p[0]+=vx+gx*e.f+Math.sin(tick*.09+i*.9)*.12;p[1]+=vy+gy+Math.cos(tick*.07+i)*.06;const q=a[i-1],dx=p[0]-q[0],dy=p[1]-q[1],d=Math.hypot(dx,dy)||1;p[0]=q[0]+dx/d*len;p[1]=q[1]+dy/d*len}return a}
function ribbon(pts,w0,w1,c){const L=[],M=[];for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,w=w0+(w1-w0)*i/(pts.length-1),nx=-(b[1]-a[1])/d*w,ny=(b[0]-a[0])/d*w;L.push(pts[i][0]+nx,pts[i][1]+ny);M.unshift(pts[i][0]-nx,pts[i][1]-ny)}
 shape([...L,...M],c);const mid=pts.flat();shape([...L,...pts.slice().reverse().flat()],dk(c,.35),0)}
const HX={}; /* per-hero drawing hooks: base colour, head, back, torso, over, leg, front (see heroes.js) */
/* ---- heads (centre 0,0, facing right, about 24 units tall) ---- */
const FACE='M-5,-8C-1,-11.5 6,-11 8.6,-6.5C9.4,-4.6 8.8,-3.4 9.3,-2L11.4,1.6C11.5,2.8 10.2,2.8 9.6,3L10.2,5L9.4,6.4C9.6,8.4 8.4,10.6 6.6,10.8C3.5,10.6 -1.5,8.4 -3.8,4.6C-6,1 -7,-5 -5,-8Z';
const FSH='M-5,-8C-2,-9 -.5,-7 0,-3C.5,2 2,7 6.6,10.8C3.5,10.6 -1.5,8.4 -3.8,4.6C-6,1 -7,-5 -5,-8Z';
function face(sk,eye,brow,hurt){pa(FACE,sk);pa(FSH,dk(sk,.35),0);pa('M8.4,-2.5L11.4,1.8L8.2,2.4Z',lt(sk,.22),0);disc(-2.8,.6,2.3,sk,1.1,3);ln('M-3.3,-.6Q-1.8,.4 -2.8,2',.9,dk(sk,.5));
 if(hurt){ln('M4,-3.4L7.6,-2L4.2,-.8',1.5,INK);ln('M6.2,6.6Q7.6,5.2 9.2,6.6',1.6,INK)}
 else{pa('M3.6,-2.2Q6.2,-4.4 8.7,-2.4Q6.8,-.3 4,-1Z','#fff',.4);disc(6.9,-2.2,1.5,eye,0,1.7);disc(7.2,-2.3,.7,INK);ln('M3.2,-2.1Q6,-4.9 9,-2.7',1.5,INK);ln('M6.2,6.3Q8,6.8 9.5,5.6',1.3,dk(sk,.8));ln('M7,8.3Q8,8.6 8.8,8.2',.8,dk(sk,.45))}
 ln('M2.6,-5.2Q5.6,-6.9 9,-4.6',2,brow)}
function head(k,e){const c=SPEC[k],hu=e.st==='hurt'||e.st==='down'||e.st==='held'||e.st==='fly',sk=c.skin;if(HX[k])return HX[k].head(e,hu);
 if(k==='plumb'){pa('M-6,2C-11,-2 -10,-12 -2,-14L4,-10L-2,3Z','#1d1530');face(sk,'#16cfc0','#1d1530',hu);
  pa('M-6.2,2.6C-8.6,-2 -8.2,-10 -3.5,-12.6C0,-16.6 7.5,-17.4 12.4,-12.8C15.8,-11.4 16.6,-7 15.4,-2.6C14.4,-5 13.6,-6 12.2,-7C12.6,-5 12,-3.6 11.2,-2.4C10.8,-5.4 9.4,-7.2 7.6,-8C7.4,-6.6 6.6,-5.6 5.6,-4.8C5.4,-6.8 4.2,-7.6 3.2,-7.8C1.8,-5.6 .6,-2 .4,2.6C-.6,1 -1,-.4 -1.2,-1.8C-2.6,-3 -4.6,-2 -4.8,.4Z','#2b1f45');
  pa('M-1,-12.2C3,-15.4 9,-14.6 12,-11.2C8.6,-12.6 3.4,-12.6 .4,-9.4Z','#6c5aa8',0);pa('M2.4,-13.8C6,-15.6 10.4,-14.4 12.8,-10.6C9.8,-13 6,-13.6 2.8,-12.6Z','#37f0d6',0);
  ln('M-5,-6L-2.4,-7.4M-5.4,-3.6L-3,-5',.9,'#6c5aa8');pa('M2.4,2.4L8,1.4L8.2,2.8L2.6,4Z','#ff7a2f',0);pa('M-3.8,4L-1.8,4L-2.8,8.6Z','#37f0d6',.8)}
 if(k==='oboe'){pa('M-4,3C-9,0 -9.4,-9 -4,-11L2,-6Z','#8c2f14');face(sk,'#222','#a33a14',hu);
  pa('M-5.6,2.6C-9,-3 -8.8,-9 -5.4,-12.2C-5.4,-16 -1,-20.6 5.6,-20.2C4.4,-19 4.4,-18.4 5,-18C9.4,-19.4 14.6,-17 16,-12.2C13.8,-13.4 12.6,-13 12.2,-12.2C12.4,-10 11.4,-7.6 9.4,-6.2C9.6,-8.6 8.4,-9.6 6.6,-9.2C4,-9.4 1.8,-8 .6,-5.4L-.8,-1.4L-3,-2.4L-3.6,.6Z','#ff7a22');
  pa('M-3,-11.8C-1.4,-16 2,-18.4 5,-18C9,-18.6 12.4,-16.4 13.8,-13.8C9,-15.6 3,-14.4 -.6,-9.6Z','#ffb04a',0);ln('M-5.6,-8C-5,-11 -3.4,-12.6 -2,-13.6',1.2,'#c24c14');
  ln('M-2.6,-1.4L4.4,-2.4',1.5,INK);disc(6.6,-1.9,3.3,'#1ad1c5',1.1,3);pa('M4.8,-3.4L6.8,-4.4L5,-.4L4,-1.2Z','#d5fffa',0);disc(10.7,-2.2,1.2,'#12a59b',.8,2.6);
  ln('M7.2,9.2L8.4,9.4',2.2,'#c9551b')}
 if(k==='trooper'||k==='shield'||k==='bruiser'){const pl=c.pl;pa('M-4,4L8,4L8.6,9L6,12L-2,11Z','#2b2838');
  pa('M-7,5C-10,-3 -9,-12 0,-14C7,-15 12,-10.4 12.4,-4L12.6,1L9,3L-2,3L-3,6Z',pl);pa('M-7,5C-10,-3 -9,-12 0,-14C-4,-10 -4,-2 -2,3L-3,6Z',dk(pl,.4),0);ln('M1,-13.6C5,-10 6,-7 6,-4',1.1,dk(pl,.4));
  pa('M2,-4.6L13.2,-5L13.4,1.4L9,3.2L3,2.4Z','#15131f',1);for(const[x,y]of[[6,-1.4],[10.6,-1.6]]){g.globalAlpha=.35;disc(x,y,3.6,c.ac);g.globalAlpha=1;disc(x,y,1.9,c.ac);disc(x+.5,y-.5,.7,'#fff')}
  pa('M6,4L13,3.4L14,8L9,10.4L5.6,8.4Z','#4a4658',1.2);ln('M8,5.6L12.4,5.2M8.4,7.6L12.6,7.2',.9,INK);if(k==='shield'){pa('M-4,-13.6L4,-17.6L6,-13.4L2,-12Z','#ff4a3d',1.2);pa('M-9.6,-3L-3,-4L-2.6,0L-8.8,1.4Z','#3a2f28',1)}}
 if(k==='medic'){face(sk,'#2a8','#5b2a1c',hu);pa('M4,1.6L11.6,1L12.4,6.4L8.4,11L2,8.4Z','#9c3763',1.2);disc(10,5.4,2.3,'#7dffb0',1);
  pa('M-9,12C-12,2 -11,-11 -2,-15C5,-17 11,-12 10.4,-7C7,-10.4 1.6,-9.4 .8,-4C0,2 2,7 4,11.4Z','#f4f7ee');pa('M-9,12C-12,2 -11,-11 -2,-15C-6,-8 -5,4 -1,12Z',dk('#e9efe6',.3),0);pa('M-5,-9H-2.6V-11.4H.2V-9H2.6V-6.4H.2V-4H-2.6V-6.4H-5Z','#ff4a6a',0)}
 if(k==='handler'){face(sk,'#fff','#111',hu);pa('M1.6,-5.6L12,-5L11.4,.2L2.6,.8Z','#ffd23d',1.2);pa('M3.4,-4.6L8,-4.4L5,0L3.4,0Z','#fff6cf',0);
  pa('M-6.4,3C-9,-4 -8,-12 0,-13C6,-13.6 10,-10.6 10,-7C5,-9.4 0,-8 -2,-3L-3.4,2Z','#e8e6f5');ln('M-5,-9L-11,-25M-3,-11L-5.4,-29',2.2,INK);ln('M-5,-9L-11,-25M-3,-11L-5.4,-29',1,'#9a93c8');disc(-11,-25,2.1,'#ff4a3d',1);disc(-5.4,-29,2.1,'#ff4a3d',1);pa('M-6,-4L-1.6,-4.6L-1.4,2.6L-5.4,3Z','#352b58',1.2)}
 if(k==='boss'){face(sk,'#ffb020','#4c4038',hu);pa('M-4,2C0,1 2,3.4 4.4,4C7,3 10,3 11,4.4C12.4,8 11,15 7,17.6C2,18 -3.6,12 -4,2Z','#57483f');ln('M1,7L3,13M4.6,7L6,14.4M8.4,7L8.6,13',1.1,'#8c786a');ln('M6.6,5.4L10,5.2',1.6,INK);
  pa('M-9,-5C-9,-14 -3,-17.4 2,-17C8,-17 12,-12 12,-7.6L18,-5.4L17.6,-3.4L9,-5L-9.4,-3Z','#fff4e2');pa('M-9,-5C-9,-14 -3,-17.4 2,-17C-3,-13 -3,-7 -2.6,-4Z',dk('#fff4e2',.3),0);pa('M1,-17.6L5,-17L7,-7L3,-7Z','#f0b52e',.9);ln('M2.2,-9L3.8,-1.4',1.2,dk(sk,.5))}}
/* ---- the rig ---- */
const FIST='M-3,-4.4C0,-6 6.4,-6 7.8,-3.4L8.4,2.4C7.4,5.4 1,5.6 -3,4Z',BOOT='M-5.2,-8L4.8,-8C5,-3.4 8.4,-2.4 12.4,0C14.2,1.2 14,4.4 13.6,5L-5.6,5C-6.6,1 -5.6,-4 -5.2,-8Z',SOLE='M-6,2.8L14,2.8L13.6,6.2L-5.6,6.2Z';
function fig(e,k2,x,y){const k=e.k,c=SPEC[k],p=e.pose,s=c.s*k2,q=(o,a,l)=>[o[0]+Math.sin(a)*l,o[1]+Math.cos(a)*l],ht=e.st==='atk'||e.st==='hit';
 const flipd=e.st==='flip'||e.st==='flipfall'||e.st==='upheld',sk=c.skin,slv=c.slv==='skin'?sk:c.top,gl=c.glove==='skin'?sk:c.glove;
 g.save();g.scale(e.f*c.s,c.s);g.lineCap=g.lineJoin='round';
 let T=m=>m;
 if(p[9]){const m=Math.min(1,Math.abs(p[9])),r=p[9],dy=flipd?-56:-11*m,d2=flipd?56:0;g.translate(0,dy);g.rotate(r);g.translate(0,d2);T=([a,b])=>{b+=d2;return[a*Math.cos(r)-b*Math.sin(r),a*Math.sin(r)+b*Math.cos(r)+dy]}}
 const kF=q([c.hp*.4,0],p[5],c.ll),fF=q(kF,p[5]+p[6],c.ll),kB=q([-c.hp*.4,0],p[7],c.ll),fB=q(kB,p[7]+p[8],c.ll),gy=-Math.max(fF[1],fB[1])-6;
 g.translate(0,gy);const toW=([a,b])=>{const v=T([a,b+gy]);return[x+v[0]*e.f*s,y+v[1]*s]},toL=w=>p[9]?null:[(w[0]-x)/(e.f*s),(w[1]-y)/s-gy];
 const L=p[0],up=[Math.sin(L),-Math.cos(L)],cs=Math.cos(L),sn=Math.sin(L),loc=(a,b)=>[a*cs-b*sn,a*sn+b*cs];
 const sF=loc(c.sh*.52,-c.T+5),sB=loc(-c.sh*.62,-c.T+5),nk=loc(1,-c.T);
 const eF=q(sF,p[1],c.al),hF=q(eF,p[1]+p[2],c.al),eB=q(sB,p[3],c.al),hB=q(eB,p[3]+p[4],c.al);
 const hc=[nk[0]+up[0]*13+1.5,nk[1]+up[1]*13];
 e.hand=toW(hF);e.headW=toW(hc);
 const fist=(h,a,sz,col,open)=>at(h[0],h[1],PI/2-a,sz,()=>{pa(FIST,col);pa('M-3,0C1,1 6,1 8.2,0L8.4,2.4C7.4,5.4 1,5.6 -3,4Z',dk(col,.35),0);ln('M5,-3.6L7.4,-3.4M5.2,-1.2L8,-1M5.2,1.2L8,1.4',.9,dk(col,.7));ln('M0,-1Q3,-2.4 4.4,1.4',1.6,dk(col,.45))});
 const boot=(f,a,col)=>{const r=a>.85?a-.25:a<-.75?a*.9:0;at(f[0],f[1],-r,c.L[2]/10.5,()=>{pa(BOOT,col);pa('M-5.2,-8L-1,-8C-1,-3 1,0 3,2.8L-6,2.8C-6.4,0 -5.6,-4 -5.2,-8Z',dk(col,.38),0);pa(SOLE,c.sole,1);ln('M2.4,-5L6,-4M3.2,-2.4L7.4,-1.2',1.1,k==='oboe'?'#ff4f5e':lt(col,.35))})};
 /* things behind the body */
 if(k==='plumb'){const a=loc(-5,-c.T-12),w=toW([a[0]+0,a[1]]),r=rope(e,'b',w[0],w[1],10,5.6*k2,-.34,.3);if(!p[9]){const t=r.map(toL);for(let i=t.length-1;i>0;i--){const z=6-i*.42;const bead=i===t.length-2;disc(t[i][0],t[i][1],bead?z*.85:z,bead?'#37f0d6':'#2b1f45',1.4);disc(t[i][0]+1,t[i][1]-1.4,z*.45,bead?'#d7fff8':'#6c5aa8')}}}
 if(k==='oboe'){const a=loc(-7,-c.T),w=toW(a);for(const[i,n]of[[0,9],[1,7]]){const r=rope(e,'s'+i,w[0],w[1]+i*3,n,6.4*k2,-.34+i*.1,.1+i*.16);if(!p[9])ribbon(r.map(toL),4.6,6.2,i?'#0f9d94':'#18c9bb')}}
 if(k==='medic')at(0,0,L,1,()=>{pa('M-26,-38C-27,-42 -12,-43 -12,-38L-11,-6C-12,-2 -25,-2 -26,-6Z','#3a4a55');pa('M-23,-34H-15V-9H-23Z','#7dffb0',1);g.globalAlpha=.8;pa('M-21.6,-32H-19.6V-11H-21.6Z','#fff',0);g.globalAlpha=1});
 if(k==='boss'){const b=loc(-20,-30);for(const a of[-2.75,-2.4,-2.05]){line([...b,...q(b,a,54)],9,INK);line([...b,...q(b,a,54)],5,'#f0b52e');line([...q(b,a,20),...q(b,a,30)],5.2,'#12161d')}}
 if(k==='handler'){const a=loc(-4,-6),w=toW(a),r=rope(e,'t',w[0],w[1],6,8*k2,-.14,.42);if(!p[9])ribbon(r.map(toL),8,15,c.top)}
 if(HX[k]&&HX[k].back)HX[k].back(e,{loc,toW,toL,L,c,k2,p});
 /* back arm and legs */
 tap(sB,eB,c.A[0],c.A[1],.8,dk(c.top,.25));tap(eB,hB,c.A[1]*.98,c.A[2],1.1,dk(slv,.25));fist(hB,p[3]+p[4],c.fist*.95,dk(gl,.2));
 const leg=(h,kn,f,a,d)=>{const col=d?dk(c.bot,.28):c.bot;tap(h,kn,c.L[0],c.L[1],1.3,col);tap(kn,f,c.L[1]*(k==='plumb'?1.16:1),c.L[2],k==='plumb'?2.4:1.6,col);
  const kp=[kn[0]+1,kn[1]];if(c.pl){at(kp[0],kp[1],-a*.5,1,()=>pa('M-2,-7L6.4,-5L7,4L1,8L-3,3Z',d?dk(c.pl,.35):c.pl,1.2))}
  if(k==='oboe'){const m=(u,o)=>[kn[0]+(f[0]-kn[0])*u+o,kn[1]+(f[1]-kn[1])*u];line([...m(.12,1.5),...m(.9,1)],2,d?'#a39ab8':'#fff4e2')}
  if(HX[k]&&HX[k].leg)HX[k].leg((u,o)=>[kn[0]+(f[0]-kn[0])*u+o,kn[1]+(f[1]-kn[1])*u],d);
  boot(f,a,d?dk(c.boot,.22):c.boot)};
 leg([-c.hp*.4,0],kB,fB,p[7]+p[8],1);leg([c.hp*.4,0],kF,fF,p[5]+p[6],0);
 /* torso */
 at(0,0,L,1,()=>{const t=c.T,a=c.sh,b=c.hp,body=(col)=>{g.beginPath();g.moveTo(-b,4);g.bezierCurveTo(-b*1.1,-t*.3,-a,-t*.45,-a,-t*.8);g.bezierCurveTo(-a*.9,-t*1.04,-a*.3,-t*1.06,0,-t*1.06);g.bezierCurveTo(a*.5,-t*1.06,a*.95,-t,a,-t*.76);g.bezierCurveTo(a*1.06,-t*.45,b*1.05,-t*.3,b,4);g.closePath();if(col){g.strokeStyle=INK;g.lineWidth=3;g.stroke();g.fillStyle=col;g.fill()}};
  const base=HX[k]?HX[k].base:k==='plumb'?'#f4efe4':k==='oboe'?'#1c1a30':c.top;body(base);g.save();body();g.clip();
  g.fillStyle=dk(base,.4);g.beginPath();g.moveTo(-a*1.2,-t*1.2);g.lineTo(-a*.2,-t*1.1);g.quadraticCurveTo(-a*.1,-t*.5,-b*.1,6);g.lineTo(-a*1.2,6);g.fill();
  if(HX[k])HX[k].torso(t,a,b);
  if(k==='plumb'){pa(`M-20,-40L-2,-39C-3,-30 -4,-22 -5,-15L-20,-15Z`,c.top,1.2);pa('M-20,-40L-11,-40C-13,-30 -13,-22 -12,-15L-20,-15Z',dk(c.top,.45),0);pa('M9,-40L22,-38L22,-15L10.5,-15C12,-24 11,-32 9,-40Z',c.top,1.2);pa('M9,-40L12,-40C14,-30 14,-22 12.6,-15L10.5,-15C12,-24 11,-32 9,-40Z',lt(c.top,.4),0);
   ln('M-1,-20Q3,-18 8,-20.6',1,dk(base,.45));ln('M3.4,-17L3.4,-7M-.4,-12Q3,-11 6.4,-12.4',.9,dk(base,.35));line([-4,-33,9,-22],2.6,'#ff7a2f')}
  if(k==='oboe'){for(let i=0;i<4;i++)ln(`M-3,${-29+i*6}Q3,${-27+i*6} 11,${-30+i*6}`,2,'#fff4e2');pa('M-20,-40L-2,-39C-5,-28 -4,-14 -3,6L-20,6Z',c.top,1.2);pa('M-20,-40L-10,-40C-12,-26 -11,-12 -10,6L-20,6Z',dk(c.top,.4),0);pa('M8,-40L22,-38L22,6L8.4,6C10,-12 10,-28 8,-40Z',c.top,1.2);pa('M8,-40L10.6,-40C12.6,-28 12.4,-12 10.6,6L8.4,6C10,-12 10,-28 8,-40Z',lt(c.top,.4),0);ln('M-16,-1L-3.4,-1M9,-1L20,-1',2.4,'#b01f3d')}
  if(c.pl){pa(`M${-a*.5},${-t*.98}L${a*.95},${-t*.95}L${a*.98},${-t*.5}L${a*.3},${-t*.34}L${-a*.42},${-t*.44}Z`,c.pl,1.3);pa(`M${-a*.5},${-t*.98}L${a*.05},${-t*.97}L${-a*.1},${-t*.4}L${-a*.42},${-t*.44}Z`,dk(c.pl,.35),0);disc(a*.5,-t*.7,2.4,c.ac,1);ln(`M${-b},-7L${b},-7`,4.4,'#15131f');for(let i=-1;i<2;i++)shape([i*6-2,-10,i*6+3,-10,i*6+3,-4,i*6-2,-4],dk(c.pl,.2),.8)}
  if(k==='medic'){ln('M3,-32L3,-2',1.2,dk(c.top,.4));pa('M5,-27H8V-30H11V-27H14V-24H11V-21H8V-24H5Z','#ff4a6a',.6);ln('M-12,-34L2,-18M-11,-12L3,-18',2.6,'#9c3763');ln('M-12,-3L12,-3',4,'#9c3763')}
  if(k==='handler'){pa('M2,-42L8,-42L5,4L0,4Z','#e8e6f5',1);pa('M4,-38L6.4,-38L5.6,-18L3.6,-14L2.8,-18Z','#ff4a3d',.8);ln('M-1,-40C-3,-24 -3,-10 -2,4M9,-40C9,-24 8,-10 6,4',1.6,'#ffd23d');ln('M-12,-6L12,-6',3.2,'#0f0c1f')}
  if(k==='boss'){pa('M-2,-46L10,-46L12,6L0,6Z','#e9e2d3',1.2);ln('M2,-30Q7,-27 12,-30M4,-20Q7,-18 11,-20',1.3,dk('#e9e2d3',.4));pa('M-30,-25L-1,-23L-1,-17L-30,-18Z','#fff1a8',.8);pa('M12,-23L32,-26L32,-19L12,-17Z','#fff1a8',.8);ln('M-18,0L18,0',6,'#12161d');shape([3,-4,11,-4,11,4,3,4],'#f0b52e',1)}
  g.restore();
  if(k==='plumb'){ln('M-11,1L11,1',5.4,INK);ln('M-11,1L11,1',3.2,'#ff7a2f');disc(-8,3,6.4,'#232a4d',1.4);disc(-8,3,3.4,'#37f0d6',.8);pa('M-12,-40C-6,-45 8,-45 13,-39L8,-35C3,-38 -4,-38 -8,-34Z','#1d47b8',1.4)}
  if(k==='oboe'){pa('M-11,-39C-9,-46 9,-47 12,-39C10,-33 -6,-31 -11,-36Z','#18c9bb',1.5);pa('M-11,-39C-9,-46 -2,-46 -1,-45C-4,-41 -4,-36 -4,-33C-8,-33 -11,-35 -11,-39Z','#0c8780',0);ln('M1,-43C4,-41 8,-41 10,-42M0,-38C4,-36 7,-36 10,-38',1,'#0c8780')}
  if(HX[k])HX[k].over();
  if(k==='boss')pa('M-22,-42C-14,-50 14,-50 24,-41L16,-38C8,-42 -8,-42 -14,-37Z','#b8401a',1.6)});
 /* neck, head */
 line([nk[0],nk[1]+2,hc[0]-2,hc[1]+4],9.5,INK);line([nk[0],nk[1]+2,hc[0]-2,hc[1]+4],7,dk(k==='trooper'||k==='shield'?'#2b2838':sk,.35));
 if(k==='oboe')at(0,0,L,1,()=>pa('M-9,-40C-6,-44 8,-44 11,-40C8,-35 -5,-34 -9,-40Z','#18c9bb',1.2));
 at(hc[0],hc[1],L*.45,k==='boss'?1.08:1,()=>head(k,e));
 /* front arm */
 tap(sF,eF,c.A[0],c.A[1],1.2,c.top);if(c.pl||k==='boss')at(sF[0],sF[1],-p[1]*.5,c.A[0]/12,()=>{const z=c.pl||'#f0b52e';pa('M-8,-5C-5,-11 7,-11 9,-4L7,5L-6,5Z',z,1.4);pa('M-8,-5C-6,-9 -3,-10 -1,-9.8L-2,5L-6,5Z',dk(z,.38),0)});
 tap(eF,hF,c.A[1],c.A[2],k==='plumb'?1.9:1.2,slv);
 if(c.slv==='skin'){const m=[eF[0]+(hF[0]-eF[0])*.06,eF[1]+(hF[1]-eF[1])*.06];at(m[0],m[1],PI/2-p[1]-p[2],1,()=>{pa(`M-3.6,${-c.A[1]*.62}L3,${-c.A[1]*.6}L3,${c.A[1]*.6}L-3.6,${c.A[1]*.62}Z`,k==='plumb'?'#ff7a2f':k==='tack'?'#fff0d2':'#b01f3d',1.1)})}
 if(k==='oboe'){const n=Math.ceil((e.mp||0)/25);for(let i=0;i<4;i++){const u=.34+i*.16,m=[eF[0]+(hF[0]-eF[0])*u,eF[1]+(hF[1]-eF[1])*u];at(m[0],m[1],PI/2-p[1]-p[2],1,()=>{if(i<n){g.globalAlpha=.35;line([0,-5.4,0,5.4],5,'#ff6a1f');g.globalAlpha=1}line([0,-4,0,4],1.9,i<n?'#ffe08a':'#8f5233')})}}
 if(k==='boss'){at(hF[0],hF[1],PI/2-p[1]-p[2],1,()=>{pa('M-12,-12L6,-15L16,-13L22,-16L26,-10L20,-7L27,-4L27,2L20,2L26,7L22,13L14,12L4,15L-12,12Z','#aebfc4',2);pa('M-12,2L20,2L26,7L22,13L14,12L4,15L-12,12Z','#5f6f80',0);disc(0,0,6,'#ff4a3d',1.4);disc(1,-1,2.4,'#fff')})}
 else fist(hF,p[1]+p[2],c.fist,gl);
 if(HX[k])HX[k].front(e,hF,p[1]+p[2]);
 if(e.glow&&typeof MV!=='undefined'&&MV[k]){g.globalAlpha=.35+.25*Math.sin(tick*.5);disc(hF[0],hF[1],15,MV[k].bar);g.globalAlpha=.8;disc(hF[0],hF[1],7,'#d7fff8');g.globalAlpha=1}
 if(k==='shield'&&e.sh)at(hF[0]+5,hF[1]+8,e.open>0?-.9:0,1,()=>{pa('M-5,-44L8,-40L13,-14L13,22L7,42L-5,42Z','#f0b52e',2);pa('M-5,-44L0,-42L3,-14L3,24L0,42L-5,42Z','#a5701f',0);for(const y of[-26,-8,10,28])pa(`M1,${y}L12,${y-8}L12.6,${y-1}L1,${y+7}Z`,'#26211c',0);pa('M2,-34L9,-32L10.4,-24L2,-25Z','#ff4a3d',1)});
 g.restore()}
/* ---- lighting pass: ambient, rim lights, hit flash, clean outer ink ---- */
const bA=document.createElement('canvas'),bB=document.createElement('canvas'),cA=bA.getContext('2d'),cB=bB.getContext('2d');
const LIT={night:{amb:'rgba(22,30,96,.17)',low:'rgba(8,10,44,.3)',r1:'#ffb37a',r2:'#42e6f0'},day:{amb:'rgba(255,140,70,.1)',low:'rgba(96,24,80,.34)',r1:'#fff3c4',r2:'#ff8f8a'}};
function lit(x,y,k,fn,o={}){const bx=o.b||[150,205,300,238],q=S*k,w=Math.ceil(bx[2]*q),h=Math.ceil(bx[3]*q),l=LIT[night?'night':'day'];
 if(bA.width<w||bA.height<h){bA.width=bB.width=Math.max(w,bA.width);bA.height=bB.height=Math.max(h,bA.height)}
 const rs=c=>{c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.clearRect(0,0,bA.width,bA.height)},D=(c,s,dx=0,dy=0)=>c.drawImage(s,0,0,w,h,dx,dy,w,h);
 rs(cA);cA.setTransform(q,0,0,q,bx[0]*q,bx[1]*q);g=cA;fn();g=main;cA.setTransform(1,0,0,1,0,0);cA.globalAlpha=1;cA.globalCompositeOperation='source-atop';
 cA.fillStyle=l.amb;cA.fillRect(0,0,w,h);const gr=cA.createLinearGradient(0,(bx[1]-75)*q,0,bx[1]*q);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,l.low);cA.fillStyle=gr;cA.fillRect(0,0,w,h);
 for(const[c,dx,a]of[[l.r1,-2.1,.95],[l.r2,1.5,.75]]){rs(cB);D(cB,bA);cB.globalCompositeOperation='source-in';cB.fillStyle=c;cB.fillRect(0,0,w,h);cB.globalCompositeOperation='destination-out';D(cB,bA,dx*q,1.1*q);cA.globalAlpha=a;D(cA,bB)}
 if(o.flash){cA.globalAlpha=o.flash;cA.fillStyle=o.fc||'#fff';cA.fillRect(0,0,w,h)}
 rs(cB);const t=(o.ink||1.9)*q;for(let i=0;i<8;i++)D(cB,bA,Math.cos(i*PI/4)*t,Math.sin(i*PI/4)*t);cB.globalCompositeOperation='source-in';cB.fillStyle=o.out||INK;cB.fillRect(0,0,w,h);
 const X=x-bx[0]*k,Y=y-bx[1]*k;g.drawImage(bB,0,0,w,h,X,Y,w/S,h/S);g.drawImage(bA,0,0,w,h,X,Y,w/S,h/S)}
function actor(e,x,y,k=1,o){const p=mode==='menu'?menuSprite(e):mode==='play'||mode==='msg'?fightSprite(e):null;if(p)spriteHand(e,p,x,y,k);lit(x,y,k,()=>p?spriteDraw(e,p):fig(e,k,x,y),p?{...o,ink:.8}:o);if(p&&e.glow){const a=x-e.f*9*k,b=y-56*k;g.globalAlpha=.35+.25*Math.sin(tick*.5);disc(a,b,17*k,MV[e.k].bar);g.globalAlpha=.8;disc(a,b,7*k,'#d7fff8');g.globalAlpha=1}}
function bug(e,x){const y=e.z-e.y+(calm?0:Math.sin(tick*.2+e.ph)*2),hot=e.st==='wind';g.globalAlpha=.5;disc(x,y,hot?26:17,hot?'#ff4a3d55':'#ff4a3d22');g.globalAlpha=1;
 lit(x,y,1,()=>{g.scale(e.f,1);const w=Math.sin(tick*1.1)*7;g.globalAlpha=.6;pa(`M-2,-7L-24,${-20-w}L-16,-6Z`,'#bdf6ff',1);pa(`M4,-7L22,${-22+w}L15,-5Z`,'#bdf6ff',1);g.globalAlpha=1;pa('M-15,0C-14,-10 4,-13 13,-5L18,0L12,7C2,11 -12,10 -15,0Z','#54478c');pa('M-15,0C-12,4 4,4 18,0L12,7C2,11 -12,10 -15,0Z','#2a2150',0);ln('M-6,-8L-4,8M2,-9L3,8',1.2,INK);disc(11,0,4.6,hot?'#fff':'#ff4a3d',1.3);disc(12.4,-1.4,1.5,'#fff');ln('M-6,9L-11,17M2,9L0,18M8,7L10,16',2,INK)},{b:[34,34,68,60],flash:e.fl?.8:0})}
/* crescent smear for strikes */
function smear(x,y,f,r,a0,a1,u,c,fat=.42){const n=14,o=[],i2=[],tip=a0+(a1-a0)*Math.min(1,u*1.7),tail=a0+(a1-a0)*Math.max(0,u*1.5-.5);for(let i=0;i<=n;i++){const t=i/n,a=tail+(tip-tail)*t,ri=r*(1-fat*Math.sin(t*PI*.5+.1)*(t<1?1:0));o.push(x+Math.cos(a)*r*f,y+Math.sin(a)*r);i2.unshift(x+Math.cos(a)*ri*f,y+Math.sin(a)*ri)}
 g.globalAlpha=cl(1.5-u*1.5,0,.92);shape([...o,...i2],c,0);g.globalAlpha*=.9;g.strokeStyle='#fff';g.lineWidth=2.2;g.beginPath();for(let i=0;i<o.length;i+=2)i?g.lineTo(o[i],o[i+1]):g.moveTo(o[i],o[i+1]);g.stroke();g.globalAlpha=1}
function lab(t,x,y,s,c='#fff',al='left'){g.font=s+'px '+FONT;g.textAlign=al;g.lineJoin='round';g.strokeStyle=INK;g.lineWidth=s*.28;g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)}
