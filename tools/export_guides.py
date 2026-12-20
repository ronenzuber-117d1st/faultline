"""Render pose guides (grey mannequins, so image models take only the pose from them) and reference art from the running game.
Usage: python tools/export_guides.py   (needs: pip install playwright && playwright install chromium)
Writes art/guides/<hero>/<anim>.png (2x2 sheet, 1024 px, flat key colour), art/reference/<hero>.png and art/anims.json"""
import asyncio, base64, json, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
KEYS = {'plumb': '#ff00ff', 'oboe': '#00ff00', 'tack': '#ff00ff', 'relay': '#0000ff'}
JS = r'''(KEYS)=>{const out=[];menuSprite=()=>null; /* guides always use the drawn rig, never painted frames */
LIT.day={amb:'rgba(0,0,0,0)',low:'rgba(30,10,60,.12)',r1:'#fff3dc',r2:'#b9d4ff'};night=false;
const snap=(w,h)=>cv.toDataURL('image/png'),CX=112,CY=212;
/* pose mannequin: light limbs are nearer the viewer, dark limbs farther away */
const NEAR='#eceef1',MID='#b9bec6',FAR='#6a707b';
function man(e,x,y){const c=SPEC[e.k],p=e.pose,q=(o,a,l)=>[o[0]+Math.sin(a)*l,o[1]+Math.cos(a)*l];g.save();g.translate(x,y);g.scale(e.f*c.s,c.s);g.lineCap=g.lineJoin='round';
 if(p[9]){g.translate(0,-11*Math.min(1,Math.abs(p[9])));g.rotate(p[9])}
 const kF=q([c.hp*.4,0],p[5],c.ll),fF=q(kF,p[5]+p[6],c.ll),kB=q([-c.hp*.4,0],p[7],c.ll),fB=q(kB,p[7]+p[8],c.ll);g.translate(0,-Math.max(fF[1],fB[1])-6);
 const L=p[0],loc=(a,b)=>[a*Math.cos(L)-b*Math.sin(L),a*Math.sin(L)+b*Math.cos(L)],sF=loc(c.sh*.5,-c.T+5),sB=loc(-c.sh*.5,-c.T+5),eF=q(sF,p[1],c.al),hF=q(eF,p[1]+p[2],c.al),eB=q(sB,p[3],c.al),hB=q(eB,p[3]+p[4],c.al);
 const far=1,foot=(f,a,col)=>at(f[0],f[1],-(a>.85?a-.25:a<-.5?a*.8:0),c.L[2]/10.5,()=>pa(BOOT,col,1.2)),arm=(s,el,h,col)=>{tap(s,el,c.A[0]*.9,c.A[1],.6,col,1.2);tap(el,h,c.A[1],c.A[2],.6,col,1.2);disc(h[0],h[1],c.A[2]*.72,col,1.2)},leg=(o,k,f,a,col)=>{tap(o,k,c.L[0],c.L[1],.8,col,1.2);tap(k,f,c.L[1],c.L[2],.8,col,1.2);foot(f,a,col)};
 const farArm=man.swap?[sF,eF,hF]:[sB,eB,hB],nearArm=man.swap?[sB,eB,hB]:[sF,eF,hF];
 arm(...farArm,FAR);leg([-c.hp*.4,0],kB,fB,p[7]+p[8],FAR);leg([c.hp*.4,0],kF,fF,p[5]+p[6],NEAR);
 at(0,0,L,1,()=>{const t=c.T,a=c.sh*.92,b=c.hp;shape([-b,5,-a,-t*.6,-a*.9,-t*.96,-a*.3,-t*1.04,a*.5,-t*1.04,a*.95,-t*.9,a*.9,-t*.5,b,5],MID,1.2)});
 const n=loc(1,-c.T),u=[Math.sin(L),-Math.cos(L)],h=[n[0]+u[0]*13+1.5,n[1]+u[1]*13];line([n[0],n[1],h[0],h[1]],7,MID);at(h[0],h[1],L*.45,1,()=>{disc(0,0,9.6,MID,1.2,11.6);shape([8.6,-2,12.6,2.4,8.4,3.4],MID,1);line([3,-2.4,8,-2.4],1.4,'#4a4f58')});
 if(e.k==='relay')at(nearArm[2][0],nearArm[2][1],PI/2-p[1]-p[2],1,()=>{line([-13,0,38,0],6,INK);line([-13,0,38,0],3.6,'#fff')});
 arm(...nearArm,NEAR);g.restore()}
const void_=document.createElement('canvas').getContext('2d');const setup=(px,units)=>{cv.width=cv.height=px;S=px/units;g.setTransform(S,0,0,S,0,0)};
const settle=(e,x,y,n=40)=>{e.rp={};e.z=y;for(let i=0;i<n;i++){tick++;g=void_;fig(e,1,x,y);g=main}};
const mkh=k=>Object.assign(mk(k,0,0),{mp:100,pose:(k==='oboe'?P.idleO:P.idle).slice()});
function sheet(k,name,frames,note,dx=[0,0,0,0]){setup(1024,480);g.fillStyle=KEYS[k];g.fillRect(0,0,480,480);frames.forEach((fn,i)=>{const e=mkh(k);fn(e);const x=(i%2)*240+CX+dx[i],y=(i>>1)*240+CY;settle(e,x,y,14);g.save();g.beginPath();g.rect((i%2)*240,(i>>1)*240,240,240);g.clip();man(e,x,y);g.restore()});out.push({k,name,note,dx,url:snap()})}
function sheet8(k,name,fn,note){cv.width=2048;cv.height=1024;S=2048/960;g.setTransform(S,0,0,S,0,0);g.fillStyle=KEYS[k];g.fillRect(0,0,960,480);for(let i=0;i<8;i++){const e=mkh(k);fn(i)(e);const x=(i%4)*240+CX,y=(i>>2)*240+CY;settle(e,x,y,14);g.save();g.beginPath();g.rect((i%4)*240,(i>>2)*240,240,240);g.clip();man(e,x,y);g.restore()}out.push({k,name,note,dx:Array(8).fill(0),url:snap()})}
const hold=p=>e=>{e.pose=p.slice()};
const run=(m,st,t)=>e=>{e.m=m;e.st=st;for(let i=0;i<=t;i++){e.t=i;tick++;target(e)}if(m.spin)e.f=1};
const move=(k,name,m,st,note)=>{const h=m.h||m.hs[0],d=Math.min(m.d,h+26),last=m.hs?m.hs[m.hs.length-1]:h;sheet(k,name,[run(m,st,Math.max(1,h-3)),run(m,st,h+1),run(m,st,Math.max(h+4,m.hs?last:h+4)),run(m,st,Math.max(h+7,Math.min(m.d-3,last+14)))],note,k==='tack'&&(name==='airD'||name==='spA')?[-30,-52,-52,-52]:undefined)};
const cyc=(k,runf)=>i=>e=>{const base=tick;e.st='walk';e.run=runf?1:0;e.ph=0;const rate=runf?.36:.2,ph=i*Math.PI/4;for(let j=0;j<30;j++){tick=ph/rate;target(e)}tick=base};
for(const k in KEYS){const M=MV[k],L=M.info.map(i=>i[1]);
 sheet(k,'idle',[0,1,2,3].map(i=>e=>{const c=Math.sin(i*Math.PI/2)*.09;e.pose=e.pose.map((v,j)=>j<5?v+c*(j%2?1:-1):v)}),'breathing fighting stance, a subtle four-beat loop');
 {const W8=[[.52,-.08],[.44,-.5],[.06,-.14],[-.22,-.06],[-.46,-.26],[-.42,-.8],[.36,-1.15],[.66,-.62]],R8=[[.62,-.36],[.12,-.6],[-.55,-.2],[-.75,-.9],[-.35,-1.75],[.42,-1.85],[1.05,-1.4],[.95,-.55]],V=[0,.05,.02,-.03];
 man.swap=1;sheet8(k,'walk',i=>e=>{const n=W8[i],f=W8[(i+4)%8],v=V[i%4];e.pose=[.12+v,.72+v,1.35,-.35-v,2.35,n[0],n[1],f[0],f[1],0]},'one full walking cycle in guard stance: the fists stay up, as in image 1, and only the legs walk. In the top row the nearer leg starts in front, in the bottom row the farther leg starts in front');man.swap=0;
 sheet8(k,'run',i=>e=>{const n=R8[i],f=R8[(i+4)%8],s=Math.cos(i*Math.PI/4);e.pose=[.42,-s*1.05,1.6,s*1.05,1.6,n[0],n[1],f[0],f[1],0]},'one full sprint cycle, leaning forward with the arms pumping. The bottom row repeats the top row with the other leg and arm leading')}
 sheet(k,'jump',[hold(P.coil),hold(P.jump),hold(P.air.map((v,i)=>(v+P.jump[i])/2)),hold(P.puff)],'jump: crouch, rise, peak, landing');
 M.combo.forEach((m,i)=>move(k,'combo'+(i+1),m,'atk','combo hit '+(i+1)+' of '+M.combo.length+': wind-up, contact, follow-through, recovery'));
 for(const[n,st,j]of[['dash','atk',1],['charge','atk',2],['air','airatk',3],['airD','airatk',4],['sp','atk',5],['spF','atk',6],['spA','airatk',7]])move(k,n,M[n],st,L[j].replace(/:.*/,'')+' attack ('+L[j]+'): wind-up, contact, follow-through, recovery');
 const pum=k==='tack'?P.butt:k==='relay'?P.stabB:P.knee;sheet(k,'grab',[hold(P.hold),hold(pum),hold(P.raise),hold(P.toss)],'grab: hold an unseen opponent, strike them, lift, throw. Draw the hero only');
 sheet(k,'hurt',[e=>{e.st='hurt';e.pose=P.hurt.slice()},e=>{e.st='fly';e.pose=P.fly.slice()},e=>{e.st='down';e.pose=P.down.slice()},hold(P.coil)],'hurt: flinch, knocked into the air, flat on the ground, getting up',[0,44,72,0])}
 for(const k in SPEC){const e=mk(k,0,0);e.mp=100;if(k==='shield')e.sh=true;const big=k==='boss'?250:190;cv.width=cv.height=1200;S=1200/big;g.setTransform(S,0,0,S,0,0);g.fillStyle='#eef0f4';g.fillRect(0,0,big,big);e.pose=(k==='oboe'?P.idleO:P.idle).slice();if(k==='shield'){e.pose[1]=1.2;e.pose[2]=.25}const x=big*.47,y=big*.9;settle(e,x,y,60);actor(e,x,y,1);out.push({k,name:'_ref',url:snap()})}
 return out}'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport=dict(width=900, height=506))
        await pg.goto((ROOT/'game/index.html').as_uri(), wait_until='domcontentloaded'); await pg.wait_for_timeout(600)
        meta = {}
        for o in await pg.evaluate(JS, KEYS):
            data = base64.b64decode(o['url'].split(',')[1])
            f = ROOT/'art/reference'/(o['k']+'.png') if o['name'] == '_ref' else ROOT/'art/guides'/o['k']/(o['name']+'.png')
            f.parent.mkdir(parents=True, exist_ok=True); f.write_bytes(data)
            if o['name'] != '_ref': meta.setdefault(o['k'], {'key': KEYS[o['k']], 'anims': {}})['anims'][o['name']] = {'note': o['note'], 'dx': o['dx']}
        (ROOT/'art/anims.json').write_text(json.dumps(meta, indent=1)); await b.close()
        print({k: len(v['anims']) for k, v in meta.items()})
asyncio.run(main())
