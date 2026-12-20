"""Plays the whole street with every hero and reports errors, win rate and moves used.
Usage: python tests/playtest.py   (needs playwright with chromium)"""
import pathlib
URL=(pathlib.Path(__file__).resolve().parent.parent/"game/index.html").as_uri()
import asyncio
from playwright.async_api import async_playwright
BOT='''(n)=>{const F=faultline;window.used=window.used||{};for(let i=0;i<n;i++){const s=F.s;if(s.mode!=='play')break;const p=s.pl,K=F.K,q=F.pr;
for(const k of 'lrud')K[k]=0;const t=s.en.filter(e=>e.hp>0).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0],r=Math.random();
if(!t)K.r=1;else{const dx=t.x-p.x,dz=t.z-p.z,dr=dx>0?'r':'l';if(Math.abs(dx)>42||Math.sign(dx)!=p.f)K[dr]=1;if(Math.abs(dz)>8)K[dz>0?'d':'u']=1;
if(Math.abs(dx)>110&&r<.02)p.run=Math.sign(dx);if(p.run&&Math.abs(dx)<90&&r<.3)q.a=1;
if(p.st==='grab'&&p.t>7){if(r<.1)q.a=1;else if(r<.14)q.j=1;else if(r<.18)q.g=1}
else if(p.y>0){if(r<.04)q.a=1;else if(r<.06){q.a=1;K.d=1}else if(r<.08)q.s=1}
else if(Math.abs(dx)<60&&Math.abs(dz)<16){if(r<.03||t.sh&&r<.1)q.g=1;else if(r<.06&&(p.pw>=300||p.pw>=100&&Math.random()<.2)){for(const k of 'lrud')K[k]=0;q.s=1}else if(p.mp>40&&r<.065){K[dr]=1;q.s=1}else if(r<.09)q.j=1;else if(r<.4)q.a=1}
if(K.a){if(p.ch>34)K.a=0}else if(r>.995)K.a=1}
if(window.god)p.hp=p.max;F.update();for(const k in q)q[k]=0;
if(p.m){const M=MV[p.k];for(const k in M)if(M[k]===p.m)used[p.k+' '+k]=1;const c=M.combo.indexOf(p.m);if(c>=0)used[p.k+' c'+c]=1}if(['pile','vault','swing'].includes(p.st))used[p.st]=1;if(p.st==='super')used[p.k+' power '+PS.lv]=1;s.en.forEach(e=>{if(['puff','back','tend'].includes(e.st))used[e.st]=1});
if(i%40===0)F.draw();for(const e of [p,...F.s.en])if(!isFinite(e.x+e.z+e.y+e.hp)||e.pose.some(v=>!isFinite(v)))return 'NaN '+e.k+e.st;}
const s=F.s;return JSON.stringify({m:s.mode,z:s.zone,hp:s.pl.hp|0,best:s.best,h:document.getElementById('mh').textContent})}'''
async def main():
  bad=0
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport=dict(width=900,height=506));errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(URL,wait_until='domcontentloaded');await pg.wait_for_timeout(500)
    for h,name in enumerate(('plumb','oboe','tack','relay')):
      for god,runs in ((1,1),(0,5)):
        wins=0
        for _ in range(runs):
          await pg.evaluate(f'window.god={god};faultline.start({h},0)');r=''
          for _ in range(40):
            r=await pg.evaluate(BOT,600)
            if '"m":"msg"' in r or 'NaN' in r: break
          wins+='Street cleared' in r;bad+='NaN' in r
        print(name,'with refilled health' if god else 'normal health',f'{wins}/{runs} cleared')
        if god and not wins: bad+=1
    print('moves seen:',sorted(await pg.evaluate('Object.keys(used)')));print('errors:',errs or 'none');await b.close()
  raise SystemExit(1 if bad or errs else 0)
asyncio.run(main())
