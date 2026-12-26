# a mate with an old page open pastes the new invite link, or types the code, and must still get into the lobby
import asyncio
from playwright.async_api import async_playwright
INIT="window.LOWDOWN_RELAYS=['ws://localhost:9101','ws://localhost:9102']"
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(); U='http://localhost:8123/index.html'; new=open('dist/index.html').read(); V=open('dist/version.txt').read()
    async def pg(old=None):
      c=await b.new_context(viewport={'width':1366,'height':680}); await c.add_init_script(INIT); p=await c.new_page(); p.on('pageerror',lambda e:print('ERR',e))
      if old:
        async def h(r):
          if '?' not in r.request.url: await r.fulfill(body=old,content_type='text/html')
          else: await r.continue_()
        await p.route('**/index.html*',h)
      return p
    host=await pg(); await host.goto(U); await host.click('[data-a="who:create"]'); await host.fill('#name','Hamza'); await host.click('#wf .btn'); await host.wait_for_selector('.code'); code=await host.evaluate('room.code'); link=f'{U}?v={V}#{code}'
    v3=open('/tmp/v3.html').read(); v3=v3
    m1=await pg(v3); await m1.goto(U); await m1.wait_for_timeout(500); await m1.goto(link); await m1.fill('#name','Sam'); await m1.click('#wf .btn')          # last version, pastes link
    m2=await pg(new.replace(V,'abc123')); await m2.goto(U); await m2.wait_for_timeout(1500); print('old page updated itself:',await m2.evaluate('VERSION')==V); await m2.evaluate(f"location.hash='{code}'"); await m2.wait_for_selector('#name'); await m2.fill('#name','Jo'); await m2.click('#wf .btn') # already open, hash only
    await host.wait_for_selector('[data-a=begin]:has-text("3 players")',timeout=15000); print('all three in one lobby:',await host.inner_text('#ppl')); await b.close()
asyncio.run(main())
