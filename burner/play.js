'use strict';
/* The four mini-games. play(type, options, done) opens one full screen; done(win, bonus) runs when the player taps Continue. */
let G = null;
const GAME = {
  drive: { n: 'Getaway', x: 'Swipe, or tap left and right, to change lanes. Three crashes and they’ve got you. Grab the cash if you dare.' },
  heist: { n: 'Heist', x: 'Hold anywhere to move. Let go the moment the guard turns around.' },
  hack: { n: 'Hack', x: 'Watch the pattern, then repeat it. You can slip up once.' },
  talk: { n: 'Interrogation', x: 'Memorise your cover story. Vale will try to trip you up.' }
};
function play(type, o, done) {
  const el = $('#game'); G = { type, d: o.d || 1, t: 0, st: 'ready', done, stop: null }; el.hidden = false; el.className = 'g-' + type;
  el.innerHTML = `<canvas></canvas><div class="gin"><p class="lead">${esc(o.title || '')}</p><h1>${GAME[type].n}</h1><p>${GAME[type].x}</p>${type === 'talk' ? '' : `<p class="lead">Difficulty: ${['', 'easy', 'medium', 'hard'][G.d]}</p>`}<button class="btn p w" data-g="go">Go</button></div>`;
}
function gEnd(win, bonus, x) {
  if (!G || G.st === 'end') return; G.st = 'end'; G.win = win; G.bonus = clamp(bonus || 0, 0, 1); hooks.sfx(win ? 'win' : 'bad'); const g = G;
  setTimeout(() => { if (G !== g) return; const r = g.done(win, g.bonus) || ''; $('#game').insertAdjacentHTML('beforeend', `<div class="gin gres"><h1>${win ? 'Clean' : 'Blown'}</h1><p>${esc(x || '')}</p><p><b>${esc(r)}</b></p><button class="btn p w" data-g="out">Continue</button></div>`); save(); }, 650);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-g]'); if (!b || !G) return; audio(); const [a, v] = b.dataset.g.split(':');
  if (a === 'go') { G.st = 'on'; b.closest('.gin').remove(); ({ drive: gDrive, heist: gHeist, hack: gHack, talk: gTalk })[G.type](); }
  else if (a === 'out') { G = null; $('#game').hidden = true; $('#game').innerHTML = ''; draw(); }
  else if (G.tap) G.tap(v, b);
});
/* canvas set-up shared by Getaway and Heist: draws in a 390-wide space, however big the phone is */
function gCanvas(step) {
  const c = $('#game canvas'), x = c.getContext('2d'), g = G, dpr = Math.min(2, devicePixelRatio || 1), W = 390; let H = 700, last = performance.now();
  const size = () => { const r = c.getBoundingClientRect(); c.width = r.width * dpr; c.height = r.height * dpr; g.k = c.width / W; H = c.height / g.k; g.H = H; }; size(); addEventListener('resize', size);
  const loop = n => { if (G !== g) { removeEventListener('resize', size); return; } const dt = Math.min(.05, (n - last) / 1000); last = n; if (document.hidden || g.hold) return requestAnimationFrame(loop); g.t += dt; x.setTransform(g.k, 0, 0, g.k, 0, 0); step(x, dt, W, H); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
}
const rr = (x, a, b, w, h, r, f) => { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); x.fillStyle = f; x.fill(); };
const glow = (x, a, b, r, c, o) => { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, c); g.addColorStop(1, c.slice(0, 7) + '00'); x.globalAlpha = o; x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); x.globalAlpha = 1; };
function car(x, cx, cy, c, me, cop, t) {
  x.save(); x.translate(cx, cy); rr(x, -21, -35, 44, 78, 12, '#0006'); for (const [a, b] of [[-23, -26], [17, -26], [-23, 18], [17, 18]]) rr(x, a, b, 6, 15, 2, '#05090a'); rr(x, -20, -38, 40, 76, 12, c); rr(x, -20, -38, 7, 76, 6, '#ffffff22'); rr(x, 13, -38, 7, 76, 6, '#00000033');
  rr(x, -15, -17, 30, 16, 5, '#0d1f24'); rr(x, -13, -15, 12, 5, 2, '#ffffff33'); rr(x, -14, 17, 28, 10, 4, '#0d1f24'); rr(x, -14, 1, 28, 14, 3, '#ffffff1c');
  if (cop) { const a = (t * 5 | 0) % 2; rr(x, -14, 2, 13, 8, 2, a ? '#ff3b3b' : '#5a1212'); rr(x, 1, 2, 13, 8, 2, a ? '#12285a' : '#3b82ff'); }
  rr(x, -17, -38, 9, 5, 2, '#fff3c4'); rr(x, 8, -38, 9, 5, 2, '#fff3c4'); rr(x, -17, 33, 9, 5, 2, '#ff4a3d'); rr(x, 8, 33, 9, 5, 2, '#ff4a3d'); x.restore();
}
/* ---------- Getaway ---------- */
function gDrive() {
  const g = G, dur = 20 + g.d * 4, L0 = 57, LW = 69, lx = l => L0 + LW * (l + .5), cols = ['#5c8f8c', '#c9a15a', '#8a6fb0', '#d6d9d2', '#4f7199', '#9c4a3e'], R0 = rng(Date.now() | 0); g.l = 1; g.px = lx(1); g.hp = 3; g.cars = []; g.cash = []; g.got = 0; g.tot = 0; g.next = .5; g.off = 0; g.inv = 0; g.shake = 0; g.gap = 1; let gapLane = 1;
  const mv = d => { if (g.st !== 'on') return; const n = clamp(g.l + d, 0, 3); if (n !== g.l) { g.l = n; hooks.sfx('tap'); } }; g.move = mv;
  let sx = null; const c = $('#game canvas'); c.onpointerdown = e => { sx = e.clientX; }; c.onpointermove = e => { if (sx !== null && Math.abs(e.clientX - sx) > 34) { mv(Math.sign(e.clientX - sx)); sx = e.clientX; g.sw = 1; } }; c.onpointerup = e => { if (!g.sw && sx !== null) { const r = c.getBoundingClientRect(); mv(e.clientX - r.left < r.width / 2 ? -1 : 1); } g.sw = 0; sx = null; };
  gCanvas((x, dt, W, H) => {
    const on = g.st === 'on', v = (265 + g.d * 32 + g.t * 4) * (on ? 1 : .35), py = H - 215; g.off = (g.off + v * dt) % 120; g.inv -= dt; g.shake *= .9; g.px += (lx(g.l) - g.px) * Math.min(1, dt * 13);
    if (on && (g.next -= dt) < 0 && g.t < dur - 1.6) { g.next = (320 - g.d * 20) / v; const n = R0() < .12 + g.d * .13 ? 2 : 1, free = clamp(gapLane + (R0() * 3 | 0) - 1, 0, 3); gapLane = free; const ls = [0, 1, 2, 3].filter(l => l !== free).sort(() => R0() - .5).slice(0, n); for (const l of ls) g.cars.push({ l, y: -60 - R0() * 26, c: cols[R0() * cols.length | 0], s: .72 + R0() * .12 }); if (R0() < .5) { g.tot++; g.cash.push({ l: free, y: -60 }); } }
    x.save(); x.translate((Math.random() - .5) * g.shake, (Math.random() - .5) * g.shake); x.fillStyle = '#081416'; x.fillRect(-10, -10, W + 20, H + 20);
    for (let i = -1; i < H / 120 + 1; i++) { const y = i * 120 + g.off, k = Math.floor((g.t * v) / 120) - i; rr(x, -14, y + 6, 58, 104, 6, '#12292d'); rr(x, W - 44, y + 6, 58, 104, 6, '#12292d'); x.fillStyle = '#ffc06955'; x.fillRect(12, y + 26, 7, 9); x.fillRect(26, y + 62, 7, 9); x.fillRect(W - 24, y + 44, 7, 9); }
    rr(x, 50, -10, 290, H + 20, 0, '#1a2e32'); x.fillStyle = '#ffc069'; x.fillRect(53, -10, 2.5, H + 20); x.fillRect(334.5, -10, 2.5, H + 20); x.fillStyle = '#ffffff44'; for (let l = 1; l < 4; l++) for (let y = g.off % 60 - 60; y < H; y += 60) x.fillRect(L0 + LW * l - 1.5, y, 3, 28);
    for (let i = -1; i < H / 240 + 1; i++) { const y = i * 240 + (g.off * 2) % 240; glow(x, 52, y, 95, '#ffb45e', .32); glow(x, 338, y + 120, 95, '#ffb45e', .32); }
    for (const m of g.cash) { m.y += v * dt; const y = m.y; glow(x, lx(m.l), y, 34, '#82ebc2', .5); rr(x, lx(m.l) - 15, y - 9, 30, 18, 4, '#82ebc2'); rr(x, lx(m.l) - 5, y - 9, 10, 18, 0, '#f4f1e8'); if (on && !m.x && Math.abs(m.y - py) < 42 && Math.abs(lx(m.l) - g.px) < 34) { m.x = 1; g.got++; hooks.sfx('cash'); } } g.cash = g.cash.filter(m => m.y < H + 50 && !m.x);
    for (const o of g.cars) { o.y += v * o.s * dt; car(x, lx(o.l), o.y, o.c); if (on && g.inv < 0 && Math.abs(o.y - py) < 60 && Math.abs(lx(o.l) - g.px) < 30) { g.hp--; g.inv = 1.6; g.shake = 16; o.y -= 90; hooks.sfx('bad'); if (!g.hp) gEnd(false, 0, 'They boxed you in.'); } } g.cars = g.cars.filter(o => o.y < H + 80);
    const tg = g.st === 'end' && !g.win ? .52 : [.52, .8, 1.12, 1.55][g.hp]; g.gap += (tg - g.gap) * dt * 2.5; const cy = py + 88 * g.gap + 14; g.cx = (g.cx === undefined ? g.px : g.cx) + (g.px - (g.cx === undefined ? g.px : g.cx)) * dt * 3; const cx = g.cx;
    glow(x, cx, cy, 150, (g.t * 5 | 0) % 2 ? '#ff3b3b' : '#3b82ff', .5);
    x.save(); const b = x.createLinearGradient(0, py - 200, 0, py - 30); b.addColorStop(0, '#fff3c400'); b.addColorStop(1, '#fff3c455'); x.fillStyle = b; x.beginPath(); x.moveTo(g.px - 14, py - 34); x.lineTo(g.px - 52, py - 200); x.lineTo(g.px + 52, py - 200); x.lineTo(g.px + 14, py - 34); x.fill(); x.restore();
    if (cy < H + 60) car(x, cx, cy, '#e9eeee', 0, 1, g.t); if (g.inv < 0 || (g.t * 12 | 0) % 2) car(x, g.px, py, '#ff7a3d', 1); x.restore(); gHud(x, W, g.t / dur, g.hp, 3, g.got ? g.got + ' cash' : ''); if (on && g.t > dur) gEnd(true, g.tot ? g.got / g.tot : 0, g.hp === 3 ? 'Not a scratch.' : 'You lost them.');
  });
}
function gHud(x, W, p, hp, max, tx) {
  const T = 58; rr(x, 20, T, W - 40, 9, 5, '#ffffff2b'); rr(x, 20, T, Math.max(9, (W - 40) * clamp(p, 0, 1)), 9, 5, '#ffc069');
  for (let i = 0; i < max; i++) { x.beginPath(); x.arc(28 + i * 21, T + 28, 7, 0, 7); x.fillStyle = i < hp ? '#ff6a5c' : '#ffffff2b'; x.fill(); } if (tx) { x.font = '700 17px Archivo,system-ui'; x.fillStyle = '#82ebc2'; x.textAlign = 'right'; x.fillText(tx, W - 20, T + 34); }
}
/* ---------- Heist ---------- */
function gHeist() {
  const g = G, len = 1500 + g.d * 260, lim = 30 + g.d * 3; g.x = 0; g.hp = g.d > 2 ? 2 : 3; g.max = g.hp; g.dn = false; g.gs = 'away'; g.gt = 1.6; g.grace = 0; g.hit = 0; const c = $('#game canvas'); c.onpointerdown = () => { g.dn = true; }; c.onpointerup = c.onpointercancel = c.onpointerleave = () => { g.dn = false; }; g.key = d => { g.dn = d; };
  gCanvas((x, dt, W, H) => {
    const on = g.st === 'on', F = H * .7, mv = on && g.dn && g.hit <= 0; g.hit -= dt; g.gt -= dt; if (mv) g.x += 172 * dt;
    if (on && g.gt < 0) { if (g.gs === 'away') { g.gs = 'warn'; g.gt = .62 - g.d * .08; hooks.sfx('tap'); } else if (g.gs === 'warn') { g.gs = 'look'; g.gt = R(.9, 1.7); g.grace = .16; } else { g.gs = 'away'; g.gt = R(1.1, 2.7 - g.d * .25); } }
    if (g.gs === 'look') { g.grace -= dt; if (mv && g.grace < 0) { g.hp--; g.hit = 1.1; g.x = Math.max(0, g.x - 130); g.gs = 'away'; g.gt = 1.5; hooks.sfx('bad'); if (!g.hp) gEnd(false, 0, 'The torch caught you square in the face.'); } }
    const cam = g.x * .9; x.fillStyle = '#0b1b1e'; x.fillRect(0, 0, W, H); rr(x, 0, H * .2, W, F - H * .2, 0, '#143034');
    for (let i = Math.floor(cam / 150) - 1; i < (cam + W) / 150 + 1; i++) { const a = i * 150 - cam; rr(x, a, H * .2, 10, F - H * .2, 0, '#0e2528'); rr(x, a + 34, H * .27, 84, 54, 4, '#0c2226'); rr(x, a + 38, H * .27 + 4, 76, 46, 3, '#1d4a50'); x.fillStyle = '#0c2226'; x.fillRect(a + 74, H * .27, 4, 54); glow(x, a + 76, H * .2 + 6, 70, '#ffb45e', .16); }
    for (let i = Math.floor(cam / 210) - 1; i < (cam + W) / 210 + 1; i++) { const a = i * 210 - cam, h = 60 + (hash('c' + i) % 3) * 26; for (let j = 0; j < h; j += 28) { rr(x, a + (j % 56 ? 8 : 0), F - j - 30, 62, 28, 3, '#6d4c2c'); rr(x, a + (j % 56 ? 8 : 0), F - j - 30, 62, 6, 3, '#8a6238'); x.fillStyle = '#00000033'; x.fillRect(a + (j % 56 ? 36 : 28), F - j - 30, 4, 28); } }
    rr(x, 0, F, W, H - F, 0, '#08171a'); x.fillStyle = '#ffffff12'; x.fillRect(0, F, W, 2);
    const gx = W - 78, gy = F - 6, look = g.gs === 'look', warn = g.gs === 'warn';
    if (look) { const b = x.createLinearGradient(gx, 0, 0, 0); b.addColorStop(0, '#fff6cfcc'); b.addColorStop(1, '#fff6cf22'); x.fillStyle = b; x.beginPath(); x.moveTo(gx - 20, gy - 74); x.lineTo(-10, F - 190); x.lineTo(-10, F + 40); x.lineTo(gx - 20, gy - 62); x.fill(); } else glow(x, gx + 70, gy - 70, 90, '#fff6cf', .5);
    const goal = len - g.x; if (goal < 340) { const a = 130 + goal * .55; if (a < gx - 40) { glow(x, a, F - 20, 60, '#82ebc2', .6); rr(x, a - 24, F - 36, 48, 36, 7, '#2f7a5d'); rr(x, a - 10, F - 44, 20, 10, 4, '#1c5a43'); x.fillStyle = '#ffc069'; x.font = '800 22px Archivo,system-ui'; x.textAlign = 'center'; x.fillText('$', a, F - 10); } }
    // guard
    x.save(); x.translate(gx, gy); if (!look) x.scale(-1, 1); rr(x, -15, -28, 11, 30, 4, '#0c1420'); rr(x, 4, -28, 11, 30, 4, '#0c1420'); rr(x, -18, -84, 36, 60, 11, '#2b4a78'); rr(x, -18, -46, 36, 7, 0, '#0c1420'); rr(x, -12, -112, 24, 27, 10, '#d9a27c'); rr(x, -15, -116, 30, 11, 5, '#16263f'); rr(x, -21, -108, 17, 4, 2, '#16263f'); rr(x, -34, -74, 24, 9, 4, '#2b4a78'); rr(x, -44, -76, 16, 12, 3, '#ffd884'); x.restore();
    if (warn || look) { rr(x, gx - 15, gy - 160, 30, 34, 10, look ? '#ff5546' : '#ffc069'); x.fillStyle = '#1d0f03'; x.font = '800 24px Archivo,system-ui'; x.textAlign = 'center'; x.fillText('!', gx, gy - 134); }
    // you
    const s = Math.sin(g.t * 15) * (mv ? 1 : 0), cr = mv ? 0 : 14; x.save(); x.translate(100, F - 4); if (g.hit > 0 && (g.t * 14 | 0) % 2) x.globalAlpha = .35; x.lineCap = 'round'; x.strokeStyle = '#0a1012'; x.lineWidth = 11; for (const k of [1, -1]) { x.beginPath(); x.moveTo(0, -36 + cr); x.lineTo(s * 16 * k, -4); x.stroke(); } rr(x, -15, -78 + cr, 30, 48, 12, '#ff7a3d'); rr(x, -23, -72 + cr, 13, 34, 6, '#3f3a52'); x.strokeStyle = '#e8652b'; x.lineWidth = 9; x.beginPath(); x.moveTo(4, -66 + cr); x.lineTo(14 + s * 9, -48 + cr); x.stroke(); rr(x, -12, -103 + cr, 27, 28, 12, '#ff7a3d'); rr(x, -1, -97 + cr, 17, 18, 7, '#e0a67c'); rr(x, -1, -89 + cr, 17, 10, 5, '#14272b'); x.restore();
    if (look) { x.fillStyle = '#ff554614'; x.fillRect(0, 0, W, H); } gHud(x, W, g.x / len, g.hp, g.max, on ? Math.max(0, Math.ceil(lim - g.t)) + 's' : ''); x.textAlign = 'center'; x.font = '750 24px Archivo,system-ui'; x.fillStyle = look ? '#ff9086' : warn ? '#ffc069' : '#f4f1e8'; if (on) x.fillText(look ? 'Freeze!' : warn ? 'Turning...' : 'Hold to move', W / 2, F + (H - F) * .45);
    if (on && g.x >= len) gEnd(true, (g.hp / g.max) * .6 + clamp((lim - g.t) / lim, 0, .4), g.hp === g.max ? 'Nobody saw a thing.' : 'Messy, but you got the bag.'); else if (on && g.t > lim) gEnd(false, 0, 'Shift change. You ran out of time.');
  });
}
/* ---------- Hack ---------- */
function gHack() {
  const g = G, el = $('#game'), C = ['#ff6a5c', '#ffc069', '#82ebc2', '#6be3ea', '#90ccff', '#b0a3ff', '#ff8fae', '#d9ec7a', '#f4f1e8'], N = 2 + g.d; g.lives = 2; g.r = 0;
  el.insertAdjacentHTML('beforeend', `<div class="hk"><p class="lead" id="hkm">Watch</p><div class="hkd">${'<i></i>'.repeat(3)}</div><div class="pads">${C.map((c, i) => `<button data-g="pad:${i}" style="--p:${c}" aria-label="Pad ${i + 1}"></button>`).join('')}</div><div class="bar"><i id="hkb"></i></div></div>`);
  const pads = [...el.querySelectorAll('.pads button')], msg = x => { $('#hkm').textContent = x; }, wait = ms => new Promise(r => setTimeout(r, ms)), lit = async (i, ms) => { pads[i].classList.add('lit'); hooks.sfx('pad' + i); await wait(ms); pads[i].classList.remove('lit'); };
  const lim = 5 + g.d; const show = async () => { g.in = false; msg(g.r ? 'Next layer. Watch' : 'Watch'); await wait(550); for (const i of g.seq) { if (G !== g || g.st !== 'on') return; await lit(i, 330 - g.d * 30); await wait(110); } g.pos = 0; g.in = true; g.left = lim; msg('Your turn'); };
  const round = () => { g.seq = []; while (g.seq.length < N + g.r) { const n = Math.random() * 9 | 0; if (n !== g.seq[g.seq.length - 1]) g.seq.push(n); } show(); };
  const slip = async x => { g.in = false; g.lives--; hooks.sfx('bad'); el.querySelector('.hk').classList.add('no'); msg(x); await wait(700); if (G !== g) return; el.querySelector('.hk').classList.remove('no'); if (g.lives <= 0) return gEnd(false, 0, 'Too many wrong tries.'); show(); };
  g.tap = async (v, b) => { if (!g.in || g.st !== 'on') return; const i = +v; lit(i, 140); if (i !== g.seq[g.pos]) return slip('Wrong one. Last chance'); if (++g.pos === g.seq.length) { g.in = false; el.querySelectorAll('.hkd i')[g.r].className = 'on'; g.r++; hooks.sfx('ok'); if (g.r === 3) return gEnd(true, g.lives === 2 ? 1 : .4, g.lives === 2 ? 'First try.' : 'Close one, but you’re in.'); msg('Cracked'); await wait(600); if (G === g) round(); } };
  let last = performance.now(); const loop = n => { if (G !== g || g.st !== 'on') return; const dt = (n - last) / 1000; last = n; if (g.in && !document.hidden) { g.left -= dt; $('#hkb').style.transform = `scaleX(${clamp(g.left / lim, 0, 1)})`; if (g.left < 0) slip('Too slow. Last chance'); } requestAnimationFrame(loop); }; requestAnimationFrame(loop); round();
}
/* ---------- Interrogation ---------- */
const STORY = { where: [['at the beach', 'at the movies', 'at the gym', 'at a kebab shop', 'at the arcade'], 'Where were you last night?', 'So you were $, right?'], who: [['with Jaz', 'with your cousin', 'on your own', 'with Omar', 'with your boss'], 'Who were you with?', 'You told my partner you were $.'], car: [['in a white ute', 'on the train', 'on a scooter', 'in a red hatchback', 'in a taxi'], 'How did you get home?', 'We’ve got you on camera leaving $. Correct?'], when: [['at 9:15', 'at 10:40', 'at 11:30', 'just after midnight', 'at 8:20'], 'What time did you leave?', 'And you left $?'] };
function gTalk() {
  const g = G, el = $('#game'), ks = Object.keys(STORY), sh = a => [...a].sort(() => Math.random() - .5), T = {}; for (const k of ks) T[k] = pick(STORY[k][0]); g.ok = 0; g.i = 0;
  const plain = sh(ks).slice(0, 3).map(k => ({ q: STORY[k][1], a: T[k], o: sh([T[k], ...sh(STORY[k][0].filter(x => x !== T[k])).slice(0, 2)]) })), trick = sh(ks).slice(0, 2).map(k => { const lie = chance(.6), x = lie ? pick(STORY[k][0].filter(y => y !== T[k])) : T[k]; return { q: STORY[k][2].replace('$', x), a: lie ? 'No, that’s wrong' : 'Yes, that’s right', o: ['Yes, that’s right', 'No, that’s wrong'] }; }), Q = sh([...plain, ...trick]);
  el.insertAdjacentHTML('beforeend', `<div class="tk"><div class="vp">${VALE}</div><div id="tkb"></div></div>`); const box = $('#tkb'); let lim = 9, left = lim, mode = 'read';
  box.innerHTML = `<p class="lead">Your cover story</p><h2>You were ${T.where} ${T.who}. You left ${T.when} ${T.car}.</h2><div class="bar"><i id="tki"></i></div><button class="btn w" data-g="t:ready">I’ve got it</button>`;
  const ask = () => { const q = Q[g.i]; mode = 'ask'; lim = left = 7; box.innerHTML = `<p class="lead">Question ${g.i + 1} of ${Q.length}</p><h2>${q.q}</h2><div class="bar"><i id="tki"></i></div>${q.o.map((o, i) => `<button class="btn w" data-g="t:${i}">${o[0].toUpperCase() + o.slice(1)}</button>`).join('')}`; };
  const next = ok => { if (mode === 'wait') return; mode = 'wait'; if (ok) g.ok++; hooks.sfx(ok ? 'ok' : 'bad'); const q = Q[g.i]; box.querySelectorAll('.btn').forEach((b, i) => { b.disabled = true; if (q.o[i] === q.a) b.classList.add('yes'); }); setTimeout(() => { if (G !== g) return; g.i++; if (g.i < Q.length) ask(); else gEnd(g.ok >= 4, g.ok === 5 ? 1 : .4, `You got ${g.ok} of 5 right.`); }, 850); };
  g.tap = v => { if (g.st !== 'on') return; if (v === 'ready') { if (mode === 'read') ask(); } else if (mode === 'ask') next(Q[g.i].o[+v] === Q[g.i].a); };
  let last = performance.now(); const loop = n => { if (G !== g || g.st !== 'on') return; const dt = (n - last) / 1000; last = n; if (mode !== 'wait' && !document.hidden) { left -= dt; const b = $('#tki'); if (b) b.style.transform = `scaleX(${clamp(left / lim, 0, 1)})`; if (left < 0) mode === 'read' ? ask() : next(false); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
}
document.addEventListener('keydown', e => { if (!G || G.st !== 'on') return; if (G.move && e.key === 'ArrowLeft') G.move(-1); if (G.move && e.key === 'ArrowRight') G.move(1); if (G.key && e.key === ' ') { e.preventDefault(); G.key(true); } });
document.addEventListener('keyup', e => { if (G && G.key && e.key === ' ') G.key(false); });
