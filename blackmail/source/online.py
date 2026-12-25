import asyncio,random,sys
from playwright.async_api import async_playwright
random.seed(int(sys.argv[1]) if len(sys.argv)>1 else 1)
URL='http://localhost:8123/index.html'
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(); errs=[]; C=[];P=[]
    async def page(c):
      p=await c.new_page(); p.on('pageerror',lambda e:errs.append(str(e))); return p
    for i in range(3):
      c=await b.new_context(viewport={'width':[390,375,430][i],'height':[760,600,840][i]})
      await c.add_init_script("window.BLACKMAIL_SPEED=.22;window.BLACKMAIL_RELAYS=['ws://localhost:9101','ws://localhost:9102']"); C.append(c); P.append(await page(c))
    await P[0].goto(URL); await P[0].click('[data-a="open:create"]'); await P[0].fill('#name','Hamza'); await P[0].click('[data-a="enter:create"]')
    await P[0].wait_for_selector('.code'); code=await P[0].evaluate('room.code')
    for i,n in((1,'Sam'),(2,'<b>Jo')):
      await P[i].goto(URL+'#'+code); await P[i].fill('#name',n); await P[i].click(f'[data-a="face:{i}"]'); await P[i].click('[data-a="enter:join"]'); await P[i].click('[data-a="ready"]')
    await P[0].wait_for_selector('[data-a="begin"]:not([disabled]):has-text("Start game")'); await P[0].wait_for_timeout(300); await P[0].screenshot(path='shots/lobby.png')
    if len(sys.argv)>3: await b.close(); return
    # wrong code and 4th player
    c4=await b.new_context(); await c4.add_init_script("window.BLACKMAIL_RELAYS=['ws://localhost:9101','ws://localhost:9102']"); p4=await page(c4); await p4.goto(URL+'#'+code); await p4.fill('#name','Late'); await p4.click('[data-a="enter:join"]'); await p4.wait_for_timeout(1500); print('4th player sees:',await p4.inner_text('#lob h2')); await p4.close()
    await P[0].click('[data-a="begin"]'); state='({k:S.k,over:S.over,cash:S.cash,ex:S.exposed})'; dead=False; last=-1; stuck=0
    import time; t0=time.time(); klock=time.time()
    while True:
      for i in range(3):
        p=P[i]
        if p is None: continue
        st=await p.evaluate(f'S?{state}:null')
        if not st or st['over']: continue
        try:
          await p.evaluate("""()=>{const q=mine();if(U.sheet)A.close();if(S.deal){const m=me.g.in[S.k]||{};if(m.done)return;const o=R.others(q);U.tab=o[Math.random()<.5?0:1];
           for(const a of S.now.list)if(a.type==='ask'&&a.to===q&&!S.now.list.some(x=>x.re===a.id))Math.random()<.5?A.payask(a.id):A.noask(a.id);
           const x=Math.random();if(x<.2)sendMsg({to:U.tab,type:'txt',x:'hey <img src=x onerror=boom()>'});else if(x<.35)sendMsg({to:U.tab,type:'ask',n:3,x:'Pay up'});else if(x<.45&&S.now.files[q].length)A.clue(0);
           else if(x<.8){const d=R.botDeal(S,q);if(d.acc)me.g.in[S.k]={done:false,acc:d.acc};A.done()}}
           else if(!me.g.in[S.k]&&Math.random()<.6)act(R.botMove(S,q));refresh()}""")
        except Exception as e: errs.append(str(e)[:200])
      live=[p for p in P if p]; ks=[await p.evaluate('S?S.k:-1') for p in live]
      if max(ks)!=last: last=max(ks); print('step',last,ks,round(time.time()-klock,1),'s'); klock=time.time()
      if last==5 and P[0] and not dead: await P[0].close(); P[0]=None; dead=True; print('-- host phone gone')
      if last>=8 and P[0] is None: P[0]=await page(C[0]); await P[0].goto(URL); await P[0].click('[data-a="rejoin"]'); await P[0].wait_for_timeout(1500); print('-- host back at step',await P[0].evaluate('S&&S.k'))
      if last==13 and len(sys.argv)>2 and P[2]: await P[2].evaluate('quit()'); await P[2].wait_for_timeout(1000); P[2]=None; print('-- third player quit for good')
      if last==11 and P[1] and not hasattr(main,'o'): main.o=1; await P[1].screenshot(path='shots/mid.png')
      if all(k==16 for k in ks) and (len(ks)==3 or last>13): break
      if time.time()-t0>400: print('TIMEOUT',ks); break
      await asyncio.sleep(.4)
    P=[p for p in P if p]; r=[await p.evaluate(state) for p in P]; print(r); print('all agree:',all(x==r[0] for x in r),'errors:',errs)
    for p in P: await p.evaluate("U.sheet=null;draw()")
    await P[1].wait_for_timeout(300); await P[1].screenshot(path='shots/end.png'); await P[1].evaluate("$('#end').scrollTop=520"); await P[1].screenshot(path='shots/end2.png')
    await P[0].click('[data-a="again"]'); await P[1].wait_for_timeout(1500); print('rematch:',[await p.evaluate('[start.n,S.k,U.sheet&&U.sheet.k]') for p in P])
    await P[1].evaluate("A.open('how');draw()"); await P[1].wait_for_timeout(300); await P[1].screenshot(path='shots/how.png')
    await b.close()
asyncio.run(main())
