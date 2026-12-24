'use strict';
/* Original pack art for the invented brands. 60 x 80 each. Clean shapes, lowercase wordmarks. */
const ART = (() => {
  const grad = (id, ...c) => `<defs><linearGradient id="g${id}" x1="0" y1="0" x2="0" y2="1">${c.map((x, i) => `<stop offset="${i / (c.length - 1)}" stop-color="${x}"/>`).join('')}</linearGradient><clipPath id="b${id}"><rect width="60" height="80" rx="4"/></clipPath><clipPath id="s${id}"><rect x="9" y="8" width="42" height="71" rx="12"/></clipPath></defs>`;
  const word = (t, y, s, f = '#fff', w = 800) => `<text x="30" y="${y}" fill="${f}" font-size="${s}" font-weight="${w}" text-anchor="middle" letter-spacing="-.3">${t}</text>`;
  const box = (id, c, art) => `${grad(id, ...c)}<g clip-path="url(#b${id})"><rect width="60" height="80" fill="url(#g${id})"/>${art}<path d="M0 13h60" stroke="#0003"/></g>`;
  const stick = (id, c, art) => `${grad(id, ...c)}<path d="M22 9V4q0-3 3-3h10q3 0 3 3v5z" fill="#16151c"/><g clip-path="url(#s${id})"><rect width="60" height="80" fill="url(#g${id})"/>${art}<rect x="13" y="18" width="2" height="26" rx="1" fill="#fff8"/></g>`;
  const raw = {
    // one ring left open, like a signal that dropped out
    cig: box('a', ['#f0402f', '#c4122d'], '<circle cx="30" cy="34" r="12" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="56 20" stroke-linecap="round" transform="rotate(-50 30 34)"/><circle cx="30" cy="34" r="3.500" fill="#fff"/>' + word('offline', 64, 13.5) + word('reds', 73, 8, '#ffc9c2', 600)),
    // morning light through a window
    cig2: box('b', ['#dcebff', '#7fb0f5', '#3d6fd6'], '<rect x="17" y="19" width="26" height="29" rx="13" fill="#fff"/><path d="M17 41q13-8 26 0v7H17z" fill="#2c57b8"/><circle cx="30" cy="33" r="5.500" fill="#ffb35c"/>' + word('slow', 61, 12.5) + word('sunday', 72, 12.5)),
    // skyline under a low sun
    cig3: box('c', ['#241a4a', '#b8486a', '#ffb648'], '<circle cx="30" cy="36" r="13" fill="#ffe08a"/><path d="M0 80V46h8v-8h9v12h6V33h9v15h7v-9h10v7h11v34z" fill="#1a1433"/><path d="M11 43h2M26 38h2M26 43h2M43 44h2" stroke="#ffe08a" stroke-width="2"/>' + word('rooftop', 65, 12.5, '#ffe08a') + word('gold', 74, 8, '#fff', 600)),
    // moon over the pool
    vape: stick('d', ['#0c2348', '#0f6f8c', '#2fd6c3'], '<circle cx="33" cy="24" r="8" fill="#fff6d8"/><path d="M9 40q5.500-4 10.500 0t10.500 0 10.500 0 10.500 0M9 46q5.500-4 10.500 0t10.500 0 10.500 0 10.500 0" fill="none" stroke="#bff7ef" stroke-width="2"/><path d="M27 36h12" stroke="#fff6d8" stroke-width="2" stroke-linecap="round"/>' + word('nite', 60, 11) + word('swim', 70, 11)),
    // mirror ball
    vape2: stick('e', ['#17131f', '#4a2390', '#b65cff'], '<path d="M30 8v12" stroke="#fff9" stroke-width="1.200"/><circle cx="30" cy="33" r="13" fill="#e6dcff"/><path d="M17.500 29h25M17.500 37h25M30 20v26" stroke="#4a2390" stroke-width="1.300"/><ellipse cx="30" cy="33" rx="6.500" ry="13" fill="none" stroke="#4a2390" stroke-width="1.300"/><path d="M22 29h2v8h-5v-8zM31 21h5l1 8h-6z" fill="#b65cff"/><path d="M45 19l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="#fff"/>' + word('afters', 63, 10.5)),
    // paper plane leaving a trail
    vape3: stick('f', ['#ffd9e6', '#ff8fb4', '#ff6a5e'], '<path d="M13 50q9 1 13-9" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 3" stroke-linecap="round"/><path d="M45 19L17 31l9 4z" fill="#fff"/><path d="M45 19L26 35l1 9 5-6z" fill="#ffc2d4"/><path d="M45 19L32 38l7 4z" fill="#fff"/>' + word('soft', 61, 10) + word('launch', 70, 10))
  };
  return Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, `<svg viewBox="0 0 60 80" font-family="Avenir Next,Futura,Poppins,system-ui,sans-serif" aria-hidden="true">${v}</svg>`]));
})();
