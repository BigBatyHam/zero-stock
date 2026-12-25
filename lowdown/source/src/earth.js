/* The ground. One canvas behind everything, drawn in metres: 0 is the surface, 7,000 is the opal floor. */
const Earth = (() => {
  const cv = document.querySelector('#earth'), g = cv.getContext('2d'); let W = 0, H = 0, D = 1, raf = 0;
  const LAY = [[0, '#6a4630'], [260, '#7d4a33'], [950, '#8c5a38'], [1850, '#55525a'], [2900, '#414753'], [4000, '#30344a'], [5200, '#262138'], [6300, '#1b1526']], FLOOR = 7000;
  const COL = ['#f3b63f', '#59c3f0', '#f0806a', '#7fdc9a', '#c79bf5', '#f59bc8'];
  let cam = { top: -900, span: 1900 }, from = null, to = null, t0 = 0, ms = 0, shafts = [], area = null, tower = false;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const R = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const wave = (x, i, a) => (Math.sin(x * .011 + i * 1.9) + Math.sin(x * .027 + i * 4.1) * .45) * a;
  function size() { D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; kick(); }
  function look(top, span, t = 900) { if (!t || still) { cam = { top, span }; to = null; } else { from = { ...cam }; to = { top, span }; t0 = performance.now(); ms = t; } kick(); }
  function dig(list, box, home) { tower = !!home; shafts = list; area = box; kick(); } // {d0,d1,at,name}
  const depthOf = (s, n) => still ? s.d1 : s.d0 + (s.d1 - s.d0) * ease(Math.max(0, Math.min(1, (n - s.at) / 1000)));
  function kick() { if (!raf) raf = requestAnimationFrame(draw); }
  function draw(n) {
    raf = 0; let busy = false;
    if (to) { const k = Math.min(1, (n - t0) / ms), e = ease(k); cam = { top: from.top + (to.top - from.top) * e, span: from.span + (to.span - from.span) * e }; if (k < 1) busy = true; else to = null; }
    g.setTransform(D, 0, 0, D, 0, 0); const sc = H / cam.span, Y = m => (m - cam.top) * sc, amp = Math.min(16, 90 * sc);
    const sky = g.createLinearGradient(0, Y(-1000), 0, Y(0)); sky.addColorStop(0, '#1b2036'); sky.addColorStop(.55, '#4d3a50'); sky.addColorStop(1, '#c4704a'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    if (Y(0) > 0) { // far range and the headframe
      g.fillStyle = '#5a3a42'; g.beginPath(); g.moveTo(0, Y(0) + 20); for (let x = 0; x <= W + 12; x += 12) g.lineTo(x, Y(0) - 34 - wave(x, 7, 15)); g.lineTo(W, Y(0) + 20); g.fill();
      if (tower) { const x = W * .74, y = Y(0) + 6, h = Math.min(W > 900 ? 230 : 150, H * (W > 900 ? .27 : .17)); g.strokeStyle = '#1d1420'; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - h * .3, y); g.lineTo(x - 8, y - h); g.lineTo(x + 8, y - h); g.lineTo(x + h * .3, y); g.moveTo(x + 8, y - h); g.lineTo(x + h * .75, y); g.stroke(); g.lineWidth = 3; g.beginPath(); for (let i = 1; i < 4; i++) { const a = h * .3 * (1 - i / 4) + 6, b = h * .3 * (1 - (i - 1) / 4) + 6; g.moveTo(x - b, y - h * (i - 1) / 4); g.lineTo(x + a, y - h * i / 4); g.lineTo(x - a, y - h * i / 4); } g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(x, y - h - 4, 15, 0, 7); g.stroke(); }
    }
    LAY.forEach(([m, c], i) => { const y = Y(m); if (y > H + 30) return; g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, y + (i ? wave(x, i, amp) : wave(x, 0, 2))); g.lineTo(W, H); g.fill(); g.strokeStyle = 'rgba(255,235,210,.07)'; g.lineWidth = 2; g.stroke(); });
    const cell = cam.span > 5200 ? 240 : 120, a = Math.max(0, Math.floor(cam.top / cell)), b = Math.min(FLOOR / cell, Math.ceil((cam.top + cam.span) / cell)); // stones and seams
    for (let r = a; r < b; r++) for (let c = 0; c < W / 46; c++) {
      const q = R(r * cell / 120, c), x = (c + R(c, r)) * 46, y = Y((r + R(r, c + 9)) * cell); if (q > .86) { const d = r * cell, col = d < 900 ? '#3f2a20' : q > .965 ? (d > 4600 ? '#8ff0dc' : d > 2700 ? '#f3c64a' : '#cfd8e0') : 'rgba(0,0,0,.28)'; g.fillStyle = col; g.globalAlpha = q > .965 ? .75 : .8; const s = 2 + R(x, 3) * 5; g.beginPath(); g.moveTo(x - s, y); g.lineTo(x - s * .2, y - s * .8); g.lineTo(x + s, y - s * .1); g.lineTo(x + s * .3, y + s * .7); g.fill(); g.globalAlpha = 1; } }
    const fy = Y(FLOOR); if (fy < H) { const o = g.createLinearGradient(0, 0, W, 0); ['#58d3c9', '#a7f0d2', '#f2a6c4', '#8fb4ff', '#8ff0dc'].forEach((c, i) => o.addColorStop(i / 4, c)); g.fillStyle = o; g.fillRect(0, fy, W, Math.max(5, 90 * sc)); g.fillStyle = '#0c0810'; g.fillRect(0, fy + Math.max(5, 90 * sc), W, H); }
    if (shafts.length && area) {
      const cw = area.w / shafts.length, wd = Math.min(W > 900 ? 58 : 34, cw * .4), f = W > 900 ? 1.5 : 1;
      shafts.forEach((s, i) => {
        const m = depthOf(s, n), x = area.x + cw * (i + .5), y = Y(m), top = Math.max(-5, Y(0) - 4); if (n < s.at + 1000 && !still) busy = true;
        g.fillStyle = '#0d090d'; g.fillRect(x - wd / 2, top, wd, Math.max(0, y - top)); g.fillStyle = 'rgba(255,235,210,.10)'; g.fillRect(x - wd / 2, top, 2, Math.max(0, y - top));
        const l = g.createRadialGradient(x, y - 6, 2, x, y - 6, wd * 1.9); l.addColorStop(0, COL[i] + 'aa'); l.addColorStop(1, COL[i] + '00'); g.fillStyle = l; g.fillRect(x - wd * 2, y - wd * 2, wd * 4, wd * 4);
        const j = n > s.at && n < s.at + 1000 && !still ? Math.sin(n / 18) * 1.5 : 0; g.fillStyle = COL[i]; g.beginPath(); g.moveTo(x - wd / 2 + j, y - 12); g.lineTo(x + wd / 2 + j, y - 12); g.lineTo(x + wd / 2 + j, y - 4); g.lineTo(x + j, y + 11); g.lineTo(x - wd / 2 + j, y - 4); g.fill();
        g.textAlign = 'center'; g.font = `800 ${23 * f}px Shoul`; const t = Math.round(m / 10) * 10; g.lineWidth = 5; g.strokeStyle = 'rgba(14,9,13,.85)'; g.lineJoin = 'round'; const ty = Math.min(H - 6, y + 12 + 22 * f); g.strokeText(t.toLocaleString('en-AU') + ' m', x, ty); g.fillStyle = '#f4ede1'; g.fillText(t.toLocaleString('en-AU') + ' m', x, ty);
        g.font = `700 ${14 * f}px Hank`; const nm = s.name.length > 11 && f === 1 ? s.name.slice(0, 10) + '…' : s.name; g.strokeText(nm, x, ty + 18 * f); g.fillText(nm, x, ty + 18 * f);
      });
    }
    if (busy) kick();
  }
  // fit every shaft between two screen heights
  function fit(depths, y0, y1, t) { let lo = Math.min(...depths), hi = Math.max(...depths); const min = 1300; if (hi - lo < min) lo = hi - min; const span = (hi - lo) * innerHeight / Math.max(60, y1 - y0); look(lo - y0 / innerHeight * span, span, t); }
  addEventListener('resize', size); size(); document.fonts && document.fonts.ready.then(kick);
  return { look, dig, fit, COL, kick };
})();
