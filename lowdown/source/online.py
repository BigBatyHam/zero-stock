import asyncio,random,sys,time
from playwright.async_api import async_playwright
random.seed(int(sys.argv[1])); MODE=sys.argv[2] if len(sys.argv)>2 else ''
URL='http://localhost:8123/index.html'; INIT="window.LOWDOWN_SPEED=.25;window.LOWDOWN_RELAYS=['ws://localhost:9101','ws://localhost:9102']"
ST="({k:S.k,over:S.over,depth:S.depth,rounds:S.rounds.map(r=>r.map(x=>(x.name||x.raw||'-')+':'+x.pts+(x.clash?'C':'')+(x.backed?'B':'')))})"
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(); errs=[];C=[];P=[]
    async def page(c):
      p=await c.new_page(); p.on('pageerror',lambda e:errs.append(str(e)[:300])); return p
    for i in range(3):
      c=await b.new_context(viewport={'width':[390,320,430][i],'height':[760,568,840][i]},device_scale_factor=2); await c.add_init_script(INIT); C.append(c); P.append(await page(c))
    await P[0].goto(URL); await P[0].click('[data-a="who:create"]'); await P[0].fill('#name','Hamza'); await P[0].click('#wf .btn'); await P[0].wait_for_selector('.code'); code=await P[0].evaluate('room.code')
    for i,n in((1,'Sam'),(2,'<b>Jo')):
      await P[i].goto(URL+'#'+code); await P[i].fill('#name',n); await P[i].click('#wf .btn')
    if MODE=='clash': await P[0].click('#clash')
    await P[0].wait_for_selector('[data-a=begin]:not([disabled]):has-text("3 players")'); await P[0].wait_for_timeout(700); await P[0].screenshot(path='shots/lobby.png'); await P[0].click('[data-a=begin]')
    t0=time.time(); shot=set(); gone=False; back=False; last=-1
    while time.time()-t0<200:
      for i,p in enumerate(P):
        if not p: continue
        try: r=await p.evaluate("""([i,mode])=>{ if(!S||S.over) return S&&S.over?'over':null; const x=Math.random();
          if(S.reveal){ const e=document.querySelector('[data-a^="back:"]'); if(e&&x<.5) e.click(); else if(x<.25){const n=document.querySelector('[data-a=next]'); n&&n.click()} return S.k }
          if(me.g.in[S.k]||since()<READY) return S.k; const el=document.querySelector('#ans'); if(!el) return S.k; const B=R.book(start.q[S.r]);
          if(mode==='clash'){ el.value=B.names[0][0]||B.names[1][0]; tryAnswer(); return S.k }
          if(x<.3){ const t=B.names[Math.random()*5|0]; if(t.length){el.value=t[Math.random()*t.length|0]; tryAnswer()} } else if(x<.4){ el.value='my odd answer '+i; tryAnswer(); const c=document.querySelector('[data-a=claim]'); if(c&&Math.random()<.5)c.click() } return S.k }""",[i,MODE])
        except Exception as e: errs.append(str(e)[:200]); r=None
        if isinstance(r,int): last=max(last,r)
      for i in(0,1):
        if P[i] and last in(3,4,5) and (i,last%2) not in shot:
          await P[i].wait_for_timeout(500 if last%2==0 else 1100); await P[i].screenshot(path=f'shots/g{i}{last%2}.png'); shot.add((i,last%2))
      if MODE=='drop' and last>=6 and not gone: await P[0].close(); P[0]=None; gone=True; print('host phone gone at',last)
      if gone and not back and last>=9: P[0]=await page(C[0]); await P[0].goto(URL); await P[0].click('[data-a=rejoin]'); await P[0].wait_for_timeout(2500); back=True; print('host back at',await P[0].evaluate('S&&S.k'),'others',await P[1].evaluate('S.k'))
      if MODE=='quit' and last>=5 and P[2]: await P[2].click('[data-a=quit]') if await P[2].query_selector('[data-a=quit]') else await P[2].evaluate('A.really()'); await P[2].wait_for_timeout(900); P[2]=None; print('third quit')
      if all([await p.evaluate('!!(S&&S.over)') for p in P if p]): break
      await asyncio.sleep(.25)
    L=[p for p in P if p]; r=[await p.evaluate(ST) for p in L]; print(r[0]); print('AGREE',all(x==r[0] for x in r),'errors',errs,round(time.time()-t0),'s')
    await L[1].wait_for_timeout(1500); await L[1].screenshot(path='shots/end1.png'); await L[0].screenshot(path='shots/end0.png')
    q=await L[0].evaluate('start.q'); await L[1].click('[data-a=begin]'); await L[1].wait_for_timeout(1500); print('rematch',[await p.evaluate('S&&[start.n,S.k,start.names.length]') for p in L],'repeats',len(set(q)&set(await L[0].evaluate('start.q'))))
    await b.close()
asyncio.run(main())
