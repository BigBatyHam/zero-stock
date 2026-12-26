import base64,os
b=lambda p:base64.b64encode(open(p,'rb').read()).decode(); r=lambda p:open('src/'+p).read()
F='node_modules/@fontsource-variable/'
css=''.join(f"@font-face{{font-family:{n};font-weight:100 900;src:url(data:font/woff2;base64,{b(F+p)})}}" for n,p in(('Shoul','big-shoulders/files/big-shoulders-latin-wght-normal.woff2'),('Hank','hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2')))
import hashlib
VER=hashlib.sha256((open('data.json').read()+''.join(r(f) for f in('engine.js','net.js','app.js'))).encode()).hexdigest()[:6]
U='https://bigbatyham.github.io/zero-stock/lowdown/'
html=f'''<!DOCTYPE html>
<html lang="en-AU"><head><meta charset="utf-8"><title>Lowdown</title>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#1b2036">
<meta name="claude:search" content="Lowdown, a rare-answer trivia game for two to six players on their own phones. Same seven questions, 25 seconds each, and rarer answers dig deeper. Has a daily solo dig and practice mode.">
<meta property="og:title" content="Lowdown"><meta property="og:description" content="Same question for everyone. The rarer your answer, the deeper you dig."><meta property="og:image" content="{U}icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Lowdown">
<link rel="apple-touch-icon" href="ICON"><link rel="icon" href="ICON">
<style>{r('style.css')}
{css}</style></head><body><canvas id="earth" aria-hidden="true"></canvas>
<main id="app"><div id="screen"></div></main><div id="sheet"></div><div id="toast" role="status"></div>
<script>
const VERSION='{VER}';
const DATA={open('data.json').read()};
{r('engine.js')}
{r('net.js')}
{r('earth.js')}
{r('app.js')}
</script></body></html>'''
os.makedirs('dist',exist_ok=True); open('dist/version.txt','w').write(VER); open('dist/index.html','w').write(html.replace('ICON','data:image/png;base64,'+b('icon.png'))); open('dist/web.html','w').write(html.replace('ICON','icon-180.png')); print(len(html)//1024,'KB')
