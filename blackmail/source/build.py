import base64,glob,re,os
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
css=f"@font-face{{font-family:Grz;font-weight:100 900;src:url(data:font/woff2;base64,{b('node_modules/@fontsource-variable/grenze-gotisch/files/grenze-gotisch-latin-wght-normal.woff2')})}}"
css+=''.join(f".f{i}{{background-image:url(data:image/jpeg;base64,{b(f'art/f{i}.jpg')})}}" for i in range(6))+f".hero{{background-image:url(data:image/jpeg;base64,{b('art/hero.jpg')})}}"
css+=f"@font-face{{font-family:Sch;font-weight:400 900;src:url(data:font/woff2;base64,{b('node_modules/@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2')})}}"
r=lambda p:open('src/'+p).read()
icon=b('icon.png') if os.path.exists('icon.png') else ''
html=f'''<!DOCTYPE html>
<html lang="en-AU"><head><meta charset="utf-8"><title>Blackmail</title>
<meta name="claude:search" content="Blackmail, a phone party game for three players about lying, trading secrets and exposing each other. Pick secret moves, message rivals, demand money and guess their secret. Has a practice mode with bots. Dark, scary look: shadowed photos in a red-lit darkroom.">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#060404">
<meta property="og:title" content="Blackmail"><meta property="og:description" content="Three partners. Three secrets. One of you talks."><meta property="og:image" content="https://bigbatyham.github.io/zero-stock/blackmail/icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Blackmail">
<link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-180.png">
<style>{r('style.css')}
{css}</style></head><body>
<main id="app"><div id="screen" style="display:contents"></div><div id="sheet"></div><div id="toast" role="status"></div></main>
<script>
{r('engine.js')}
{r('net.js')}
{r('app.js')}
</script></body></html>'''
os.makedirs('dist',exist_ok=True); open('dist/index.html','w').write(html); print(len(html)//1024,'KB')
