/* Painted frames. tools/import_sheet.py writes sprites-<hero>.js, which fills SPR.
 A hero with painted frames uses them on hero select and in fights; the others are drawn by fig() in art.js. */
const SPR={},SPIMG={};
function sprite(e,name,i){const h=SPR[e.k],a=h&&h.anims[name];if(!a)return null;const key=e.k+name+i,m=SPIMG[key]||(SPIMG[key]=Object.assign(new Image,{src:a.frames[i]}));return m.complete&&m.naturalWidth?{m,h,dx:a.dx[i]||0}:null}
/* drawn inside lit(), so painted and code-drawn heroes share rim light, flash and outline */
function spriteDraw(e,s){const u=s.h.unitsPerCell,c=s.h.cell;g.scale(e.f,s.sy||1);g.imageSmoothingQuality='high';g.drawImage(s.m,-(s.h.origin[0]/c*u+s.dx),-s.h.origin[1]/c*u,u,u)}
/* hero select: idle loop, and every few seconds the painted punches. SHOW = [animation, steps each frame stays up] */
const SHOW=[['combo1',[4,7,4,3]],['combo2',[4,6,4,9,6,6]],['combo4',[12,6,12,7,6]]],REST=230;
const loaded={};
function painted(e){const h=SPR[e.k],A=h&&h.anims;if(!A||!A.idle)return null;if(!loaded[e.k]){loaded[e.k]=1;for(const k in A)for(let q=0;q<A[k].frames.length;q++)sprite(e,k,q)}return A}
/* idle: heights are eased between frames, so she moves on every refresh, not only when the picture changes */
function idleSprite(e,t){const a=SPR[e.k].anims.idle,n=a.frames.length,u0=calm?0:t/(n>4?8:9)%n,j=Math.floor(u0),s=sprite(e,'idle',j);if(!s||!a.h)return s;
 const at=q=>a.h[(q+n)%n],u=u0-j,w=u<.5?at(j-1)+(at(j)-at(j-1))*(u+.5):at(j)+(at(j+1)-at(j))*(u-.5);s.sy=calm?1:w/at(j);return s}
function menuSprite(e){const A=painted(e);if(!A)return null;
 const acts=calm?[]:SHOW.filter(q=>A[q[0]]&&A[q[0]].frames.length===q[1].length),len=acts.reduce((v,q)=>v+q[1].reduce((x,y)=>x+y,0),0);let t=tick%(REST+len)-REST;
 if(t>=0)for(const[k,d]of acts)for(let i=0;i<d.length;i++){if(t<d[i])return sprite(e,k,i);t-=d[i]}
 return idleSprite(e,tick%(REST+len))}
/* ---- fights ----
 WHICH: for each move, [animation, [frame, last step it shows], ...]. Steps count from the contact step h.
 Entries marked * are stand-ins until that move has its own sheet. */
const X=1e9,WHICH={plumb:{
 combo0:['combo1',[0,-2],[1,4],[2,6],[3,X]],combo1:['combo2',[0,-5],[1,-2],[2,1],[3,5],[4,8],[5,X]],combo2:['combo2',[0,-7],[1,-2],[2,2],[3,8],[4,11],[5,X]] /* * */,combo3:['combo4',[0,-2],[1,2],[2,11],[3,16],[4,X]],
 dash:['combo4',[1,X]] /* * */,charge:['combo1',[1,X]] /* * */,air:['hurt',[3,X]] /* * */,airD:['hurt',[3,X]] /* * */,
 spF:['combo2',[1,-3],[3,14],[4,X]] /* * */,spA:['combo4',[0,X]] /* * */}};
function moveName(M,m){const c=M.combo.indexOf(m);if(c>=0)return'combo'+c;for(const k in M)if(M[k]===m)return k}
function fightSprite(e){const A=painted(e),M=MV[e.k],W=WHICH[e.k];if(!A||!M||!W)return null;const s=e.st,t=e.t,go=(n,i)=>{const r=sprite(e,n,i);if(r){r.n=n;r.i=i}return r};
 if(s==='idle')return idleSprite(e,tick);
 if(s==='walk'){const a=A.walk,u=240/512;if(e.wx!==undefined&&e.wt!==tick){const d=Math.min(12,Math.hypot(e.x-e.wx,e.z-e.wz));e.wd=(e.wd||0)+d/u}if(e.wt!==tick||e.wx===undefined){e.wx=e.x;e.wz=e.z;e.wt=tick}
  const L=a.travel.reduce((p,q)=>p+q,0);let d=(e.wd||0)%L,i=0;while(d>=a.travel[i])d-=a.travel[i++];return go('walk',i)}
 e.wx=undefined;
 if((s==='atk'||s==='airatk')&&e.m){const q=W[moveName(M,e.m)];if(!q)return null;const h=e.m.h||e.m.hs[0];for(let i=1;i<q.length;i++)if(t-h<=q[i][1])return go(q[0],q[i][0])}
 if(s==='jump')return go('hurt',3);if(s==='hurt')return go('hurt',0);if(s==='fly')return go('hurt',1);if(s==='down')return go('hurt',t>28&&e.hp>0?3:2);
 if(s==='grab')return e.pk>6?go('combo1',1):go('combo4',2);if(s==='throw')return go('combo4',t<11?1:3);
 if(s==='pile')return go('combo4',e.vy>0?0:1);if(s==='super')return go('combo4',PS.t<14?0:2);
 return null}
/* tells the cable where her fist is */
function spriteHand(e,s,x,y,k){const h=s.h.hands&&s.h.hands[s.n]&&s.h.hands[s.n][s.i];if(h){const u=s.h.unitsPerCell/s.h.cell*k;e.hand=[x+e.f*(h[0]-s.h.origin[0])*u,y+(h[1]-s.h.origin[1])*u]}else e.hand=[x-e.f*9*k,y-56*k]}
