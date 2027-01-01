/* Drawing tools, comic Veenu and the twelve moves. Copied from index.html, so change them there first. */
const still = matchMedia('(prefers-reduced-motion: reduce)');
let paused = false;
const moving = () => !paused && !still.matches;

/* ═══════ SCENES — small looping cartoons, drawn on a 320 × 200 stage.
   Each one is a function of time, starring "Dot", the message from the graph at the top. ═══════ */
let c, INK, PAPER, MID, SOFT, LABEL = '#5F5F5F', GREY = '#8A8A8A', T = 0, LOOK = null;
/* boil: every line is redrawn a little differently ten times a second, like hand inking */
const boil = (a, b, n = 1.1) => (hash(a * .37 + b * 1.7 + Math.floor(T * 10) * 3.1) - .5) * n;
const solid = col => col === MID || col === SOFT ? GREY : col;
const tones = {};
function tone(col, r) {                                  // halftone dots as a fill
  const key = col + r; if (tones[key]) return tones[key];
  const k = document.createElement('canvas'), n = 20; k.width = k.height = n; const g = k.getContext('2d'); g.fillStyle = col;
  for (const [x, y] of [[0, 0], [n, 0], [0, n], [n, n], [n / 2, n / 2]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  const q = g.createPattern(k, 'repeat'); q.setTransform(new DOMMatrix().scale(.25)); return tones[key] = q;
}
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
const seg = (u, a, b) => { const k = Math.max(0, Math.min(1, (u - a) / (b - a))); return k * k * (3 - 2 * k); };
const mix = (a, b, k) => a + (b - a) * k;
const loop = (t, s) => (t % s) / s;
const hash = n => { const v = sin(n * 127.1) * 43758.5; return v - Math.floor(v); };

function line(x1, y1, x2, y2, w = 2, col = INK, dash = []) {
  c.beginPath(); c.moveTo(x1 + boil(x1, y1), y1 + boil(y1, x1)); c.lineTo(x2 + boil(x2, y2), y2 + boil(y2, x2)); c.lineWidth = w * 1.25; c.strokeStyle = solid(col); c.setLineDash(dash); c.stroke(); c.setLineDash([]);
}
const under = fill => { if (fill === MID || fill === SOFT) { c.fillStyle = PAPER; c.fill(); } };
function path(pts, w = 2, col = INK, fill) {
  c.beginPath(); pts.forEach((p, i) => { const x = p[0] + boil(i, 1), y = p[1] + boil(i, 5); i ? c.lineTo(x, y) : c.moveTo(x, y); });
  if (fill) { c.closePath(); under(fill); c.fillStyle = fill; c.fill(); }
  if (w) { c.lineWidth = w * 1.25; c.strokeStyle = solid(col); c.stroke(); }
}
function box(x, y, w, h, fill = PAPER, r = 4, sw = 2) {
  const a = boil(w, 1), b = boil(h, 2);
  if (sw >= 2 && w > 30 && h > 20) { c.beginPath(); c.roundRect(x + 4, y + 4, w, h, r); c.fillStyle = INK; c.fill(); }
  c.beginPath(); c.roundRect(x + a, y + b, w - a, h - b, r); if (fill) { under(fill); c.fillStyle = fill; c.fill(); }
  if (sw) { c.lineWidth = sw * 1.25; c.strokeStyle = INK; c.stroke(); }
}
function disc(x, y, r, fill = INK, sw = 0) {
  c.beginPath(); c.arc(x, y, Math.max(0, r + (r > 6 ? boil(r, 3, .7) : 0)), 0, TAU); if (fill) { under(fill); c.fillStyle = fill; c.fill(); }
  if (sw) { c.lineWidth = sw; c.strokeStyle = INK; c.stroke(); }
}
function say(s, x, y, size = 13, col = INK, align = 'center', weight = 600) {
  c.font = '700 ' + size + "px 'Comic Neue','Comic Sans MS',sans-serif"; c.textAlign = align; c.textBaseline = 'middle'; if (col !== PAPER) { c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = PAPER; c.strokeText(s, x, y); } c.fillStyle = col === MID ? LABEL : col; c.fillText(s, x, y);
}
function bubble(s, x, y, tail = 0, size = 11.5) {
  s = s.toUpperCase();
  if (s.endsWith('!')) {
    c.font = '700 ' + size + "px 'Comic Neue','Comic Sans MS',sans-serif"; const w = c.measureText(s).width, rx = w / 2 + 32, k = 1 + sin(T * 18) * .035;
    x = Math.max(rx - 6, Math.min(326 - rx, x)); y = Math.max(25, y); const pts = []; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, q = i % 2 ? .83 : 1.05; pts.push([x + cos(a) * rx * q * k, y + sin(a) * 23 * q * k]); }
    path(pts, 0, INK, INK); path(pts.map(q => [q[0] - 2, q[1] - 2]), 0, INK, PAPER); c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0] - 2, q[1] - 2) : c.moveTo(q[0] - 2, q[1] - 2)); c.closePath(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
    say(s, x - 2, y - 1, size); return;
  }          // tail: how far the pointer leans left or right
  c.font = '700 ' + size + "px 'Comic Neue','Comic Sans MS',sans-serif";
  const w = c.measureText(s).width + 18, bx = Math.max(3, Math.min(317 - w, x - w / 2));
  box(bx, y - 12, w, 24, PAPER, 12);
  const m = Math.max(bx + 14, Math.min(bx + w - 14, x));
  path([[m - 5, y + 11], [m + tail, y + 20], [m + 5, y + 11]], 2, INK); path([[m - 4, y + 10], [m + tail, y + 18], [m + 4, y + 10]], 0, INK, PAPER);
  say(s, bx + w / 2, y + 1, size);
}
/* Dot: a round body with eyes. mood: '', 'x' (gone), 'z' (asleep), 'o' (surprised), 'u' (happy) */
function dot(x, y, r = 11, mood = '', o = {}) {
  const id = o.id || 0, q = mood === 'z' || mood === 'x' ? 0 : sin(T * (mood === 'o' ? 26 : 13) + id * 1.9 + r) * (mood === 'o' ? .13 : .1);
  const px = x, py = y + r; c.save(); c.translate(px, py); c.rotate(mood === 'x' ? 1.2 : sin(T * 9 + id * 2) * (mood === 'u' ? .2 : .1)); c.scale(1 + q, 1 - q); c.translate(-px, -py);
  if (mood === 'o') for (let i = 0; i < 3; i++) { const a = -2.3 + i * .72; line(x + cos(a) * r * 1.3, y + sin(a) * r * 1.3, x + cos(a) * r * 1.75, y + sin(a) * r * 1.75, 1.8); }
  if (o.walk) for (let i = 0; i < 3; i++) { const dir = (o.look || 1) < 0 ? 1 : -1, l = 6 + hash(i + Math.floor(T * 12)) * r; line(x + dir * (r + 4), y - r * .5 + i * r * .5, x + dir * (r + 4 + l), y - r * .5 + i * r * .5, 1.5); }
  const wild = mood === 'o' ? 1.45 : 1.12, dark = o.fill !== 'paper', body = dark ? INK : PAPER, eye = dark ? PAPER : INK;
  if (o.walk) for (const s of [0, Math.PI]) { const k = sin(T * 11 + s) * r * .5; line(x + (s ? 1 : -1) * r * .25, y + r * .8, x + k, y + r * 1.55, 2); }
  disc(x, y, r, body, dark ? 0 : 2);
  let lx = o.look || .5, ly = 0;
  if (LOOK) { const d = Math.hypot(LOOK.x - x, LOOK.y - y) || 1; lx = (LOOK.x - x) / d; ly = (LOOK.y - y) / d; }
  const blink = (T * .6 + hash(Math.round(r * 7) + (o.id || 0)) * 3) % 3 < .07;
  for (const s of [-1, 1]) {
    const ex = x + s * r * .36 + lx * r * .1, ey = y - r * .12 + ly * r * .1;
    if (mood === 'x') { const q = r * .16; line(ex - q, ey - q, ex + q, ey + q, 1.5, eye); line(ex - q, ey + q, ex + q, ey - q, 1.5, eye); }
    else if (mood === 'z' || blink) line(ex - r * .18, ey, ex + r * .18, ey, 1.6, eye);
    else if (mood === 'u') { c.beginPath(); c.arc(ex, ey + r * .08, r * .2, Math.PI, 0); c.lineWidth = 1.6; c.strokeStyle = eye; c.stroke(); }
    else { disc(ex, ey, r * .25 * wild, eye); disc(ex + lx * r * .1 + (mood === 'o' ? boil(s, 9, r * .16) : 0), ey + ly * r * .1, r * (mood === 'o' ? .08 : .12), body); }
  }
  if (mood === 'o') { c.beginPath(); c.ellipse(x + lx * r * .1, y + r * .52, r * .2, r * (.22 + Math.abs(sin(T * 14)) * .14), 0, 0, TAU); c.fillStyle = eye; c.fill(); }
  if (mood === 'u') { c.beginPath(); c.arc(x, y + r * .22, r * .38, .1, Math.PI - .1); c.closePath(); c.fillStyle = eye; c.fill(); }
  c.restore();
}
/* sound effects: a spiky star slams in, rattles and shrinks away. k runs 0..1 */
function burst(word, x, y, k, size = 25) {
  const z = k < .18 ? 1.7 * seg(k, 0, .12) : k < .8 ? mix(1.25, 1, seg(k, .18, .32)) + sin(T * 40) * .03 : 1 - seg(k, .8, 1); if (z <= .02) return;
  c.font = size + "px Bangers,Impact,sans-serif"; const w = c.measureText(word).width, R = Math.max(30, w * .74);
  x = Math.max(R * .92, Math.min(320 - R * .92, x)); y = Math.max(28, Math.min(168, y));
  c.save(); c.translate(x, y); c.rotate(-.16 + sin(T * 34) * .03); c.scale(z, z);
  const star = m => { c.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, q = (i % 2 ? .7 : 1 + hash(i + word.length) * .22) * m; c.lineTo(cos(a) * R * q, sin(a) * R * .66 * q); } c.closePath(); };
  c.save(); c.translate(4, 5); star(1.06); c.fillStyle = INK; c.fill(); c.restore();
  star(1.06); c.fillStyle = PAPER; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); star(.86); c.fillStyle = MID; c.fill();
  c.font = size + "px Bangers,Impact,sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 7; c.lineJoin = 'round'; c.strokeStyle = PAPER; c.strokeText(word, 0, 1); c.fillStyle = INK; c.fillText(word, 0, 1); c.restore();
}
/* rays shooting out from an impact */
function rays(x, y, k) {
  c.globalAlpha = .9 * (1 - k);
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + hash(i) * .2, r = 46 + k * 120 + hash(i + 4) * 26; path([[x + cos(a) * r, y + sin(a) * r], [x + cos(a - .035) * 420, y + sin(a - .035) * 420], [x + cos(a + .035) * 420, y + sin(a + .035) * 420]], 0, INK, INK); }
  c.globalAlpha = 1;
}
const ground = (y = 172) => line(0, y, 320, y, 2);
function paper(x, y, w, h, fill = PAPER) { box(x, y, w, h, fill, 2, 1.6); for (let i = 1; i < 4; i++) line(x + w * .2, y + h * i / 4, x + w * .8, y + h * i / 4, 1.2, fill === INK ? PAPER : MID); }
function flag(x, y) { line(x, y, x, y - 46, 2); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) box(x + i * 6, y - 46 + j * 6, 6, 6, (i + j) % 2 ? INK : PAPER, 0, .5); }

/* ═══════ VEENU — the hero of the comic. Black patka, wire glasses, full beard, steel kara, and a hoodie for every chapter ═══════ */
const HOODS = {
  GCETTS: ['#fff', '#0B0B0B', ['GCETTS']], IITB: ['#5A5A5A', '#fff', ['IIT', 'BOMBAY']],
  swe: ['#0B0B0B', '#fff', ['SOFT', 'WARE']], ai: ['#0B0B0B', '#fff', ['AI']], ml: ['#0B0B0B', '#fff', ['ML']], ds: ['#0B0B0B', '#fff', ['DATA', 'SCIENCE']]
};
const roleNow = () => document.documentElement.dataset.role || 'ml';
let swapAt = -9;                                                     // when the visitor last picked another profile
const swapping = () => { const k = performance.now() / 1000 - swapAt; return moving() && k < .7 ? k / .7 : 1; };

/* x, y is the middle of the body; s the scale. o: hood, mood, cape [tail x, y], L and R arms [elbow x, y, hand x, y], legs (a name or two [hip, knee, foot]), feet [angle, angle], open [left, right], up (arms behind the head), cross, tilt, squeeze */
const LEGS = {
  stand: [[-6, 10, -9, 24, -10, 38], [6, 10, 9, 24, 10, 38]], wide: [[-6, 10, -15, 22, -19, 38], [6, 10, 15, 22, 19, 38]],
  fly: [[-5, 10, -9, 28, -4, 46], [6, 10, 22, 19, 9, 33]], land: [[-6, 10, -32, 6, -27, 33], [6, 10, 20, 25, 33, 32]], lotus: [[-6, 11, -30, 17, 6, 25], [6, 11, 30, 17, -6, 25]]
};
function hero(x, y, s, o = {}) {
  const keep = [INK, PAPER, MID, SOFT, GREY], K = '#0B0B0B', W = '#fff', SKIN = '#D9D9D9';
  INK = K; PAPER = W; MID = tone(K, 5.4); SOFT = tone(K, 2.7); GREY = '#8A8A8A';
  const hood = HOODS[o.hood || 'IITB'], mood = o.mood || 'smile', black = hood[0] === K, white = hood[0] === W, seam = white ? '#777' : '#A8A8A8';
  const ink = (lw, col = K) => { c.lineWidth = lw; c.strokeStyle = col; c.stroke(); };
  const limb = (p, w, fill, rim) => { for (const [lw, col] of rim ? [[w + 3.4, K], [w + .6, rim], [w - .9, fill]] : [[w + 3.4, K], [w, fill]]) { c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[2], p[3], p[4], p[5]); ink(lw, col); } };
  const shape = (draw, fill, lw = 2) => { c.beginPath(); draw(); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) ink(lw); };
  const stroke = (pts, lw, col) => { c.beginPath(); c.moveTo(pts[0], pts[1]); pts.length > 4 ? c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]) : c.lineTo(pts[2], pts[3]); ink(lw, col); };
  c.save(); c.translate(x, y); c.rotate(o.tilt || 0); c.scale(s * (o.squeeze === undefined ? 1 : Math.max(.08, Math.abs(o.squeeze))), s);

  /* cape, with folds running to the hem */
  if (o.cape) {
    const [cx, cy] = o.cape, f = i => sin(T * 11 + i * 1.3) * 5, hx = cx * .5, hy = -24 + (cy + 24) * .5;
    const hem = [[cx - 27 + f(1), cy + f(2)], [cx - 10 + f(2), cy - 6 + f(3)], [cx + 8 + f(3), cy + 4 + f(4)], [cx + 27 + f(4), cy - 3 + f(5)]];
    shape(() => { c.moveTo(-15, -25); c.quadraticCurveTo(hx - 27 + f(0), hy, ...hem[0]); c.lineTo(...hem[1]); c.lineTo(...hem[2]); c.lineTo(...hem[3]); c.quadraticCurveTo(hx + 27 + f(1), hy, 15, -25); }, W, 0);
    c.fillStyle = MID; c.fill(); ink(2.4);
    stroke([-5, -22, hx - 7 + f(2), hy, ...hem[1]], 1.8); stroke([5, -22, hx + 8 + f(3), hy, ...hem[2]], 1.8);
  }

  /* joggers and sneakers */
  const legs = typeof o.legs === 'object' ? o.legs : LEGS[o.legs || 'stand'];
  if (o.legs !== 'none') legs.forEach((p, i) => {
    limb(p, 9.5, '#2E2E2E'); c.beginPath(); c.moveTo(p[0] + (i ? 2.6 : -2.6), p[1] + 5); c.quadraticCurveTo(p[2] + (i ? 2.8 : -2.8), p[3], p[4] + (i ? 2.6 : -2.6), p[5] - 3); ink(1.2, '#C4C4C4');
    const side = i ? 1 : -1, an = o.feet ? o.feet[i] : o.legs === 'fly' ? side * .9 : 0;
    c.save(); c.translate(p[4], p[5]); c.rotate(an); c.scale(side, 1);
    shape(() => { c.moveTo(-5.5, -2); c.lineTo(4, -2); c.quadraticCurveTo(7, 1.5, 12, 2.5); c.quadraticCurveTo(14.5, 4, 13.5, 6.5); c.lineTo(-6, 6.5); c.quadraticCurveTo(-7.5, 2, -5.5, -2); }, W, 1.8);
    shape(() => c.roundRect(-7, 5, 21.5, 3, 1.4), K, 0); stroke([3, 0, 1, 2.5], 1.1); stroke([5.6, 1.4, 3.8, 3.8], 1.1); c.restore();
  });

  const arms = () => [o.L || [-27, -6, -15, 8], o.R || [27, -6, 15, 8]].forEach((a, i) => {
    const side = i ? 1 : -1, d = Math.atan2(a[3] - a[1], a[2] - a[0]);
    limb([side * 15, -19, ...a], 9.4, hood[0], black ? '#9A9A9A' : 0);
    stroke([a[0] * .72 + side * 2, a[1] * .7 - 6, a[0] * .74, a[1] * .7 - 2], 1, seam);                // elbow crease
    c.save(); c.translate(a[2], a[3]); c.rotate(d);
    shape(() => c.roundRect(-2.6, -5.6, 4, 11.2, 1.6), hood[0], 1.5); if (black) { c.beginPath(); c.roundRect(-1.9, -4.9, 2.6, 9.8, 1); ink(.7, '#9A9A9A'); }   // cuff
    if (o.open && o.open[i]) {
      shape(() => c.ellipse(5.8, 0, 4.6, 4.9, 0, 0, TAU), SKIN, 1.6);
      for (let k = 0; k < 4; k++) { const g = -.55 + k * .36; limb([8.4, -3.3 + k * 2.2, 10.5, -4 + k * 2.6, 9 + cos(g) * 6, sin(g) * 9], 2, SKIN); }
      limb([5, side * 4, 6, side * 7, 8, side * 8.6], 2.2, SKIN);
    } else {
      shape(() => c.roundRect(1.4, -5.4, 10, 10.8, 4), SKIN, 1.7);
      for (let k = 0; k < 3; k++) stroke([8, -2.7 + k * 2.7, 11, -2.7 + k * 2.7], 1); stroke([3.4, side * -1.5, 7.4, side * 1.6], 1.1);
    }
    if (i) shape(() => c.ellipse(2.3, 0, 1.5, 6, 0, 0, TAU), W, 1.3);                                       // the kara
    c.restore();
  });
  if (o.up) arms();

  /* hoodie: broad shoulders, ribbed hem, pocket, folds and a shaded side */
  const body = () => { c.moveTo(-10, -28); c.quadraticCurveTo(0, -31, 10, -28); c.quadraticCurveTo(19, -26, 20, -18); c.quadraticCurveTo(17.5, -4, 15.5, 12); c.quadraticCurveTo(0, 16, -15.5, 12); c.quadraticCurveTo(-17.5, -4, -20, -18); c.quadraticCurveTo(-19, -26, -10, -28); };
  shape(body, hood[0], 2.3);
  c.save(); c.beginPath(); body(); c.clip();
  if (white) { c.fillStyle = SOFT; c.beginPath(); c.moveTo(12, -30); c.quadraticCurveTo(8, -8, 11, 16); c.lineTo(24, 16); c.lineTo(24, -30); c.fill(); }
  else for (let i = 0; i < 5; i++) stroke([19, -19 + i * 6, 14.5 - i * .4, -15 + i * 6], 1, '#8E8E8E');
  c.restore();
  stroke([-15.5, 8.6, 0, 12.4, 15.5, 8.6], 1, seam); for (let i = -4; i < 5; i++) stroke([i * 3.3, 10.8 - Math.abs(i) * .35, i * 3.3, 13.4 - Math.abs(i) * .3], .8, seam);
  if (!o.cross) { stroke([-9.5, 10.4, -7.5, 5.4], 1.1, seam); stroke([9.5, 10.4, 7.5, 5.4], 1.1, seam); stroke([-7.5, 5.4, 7.5, 5.4], 1.1, seam); }
  const rows = hood[2], two = rows.length > 1; c.fillStyle = hood[1]; c.textAlign = 'center'; c.textBaseline = 'middle';
  rows.forEach((r, i) => { let z = two ? 8.4 : 14; c.font = z + 'px Bangers,Impact,sans-serif'; z *= Math.min(1, 25 / c.measureText(r).width); c.font = z + 'px Bangers,Impact,sans-serif'; c.fillText(r, 0, (two ? -7.6 + i * 7.6 : -3.4) - (o.cross ? 2 : 0)); });
  if (o.cape) for (const e of [-1, 1]) disc(e * 14, -25, 2.7, W, 1.5);
  if (o.cross) { const fore = (p, f) => { limb(p, 9.4, hood[0], black ? '#9A9A9A' : 0); c.save(); c.translate(p[4], p[5]); c.rotate(f < 0 ? Math.PI : 0); shape(() => c.roundRect(-1, -4.8, 8.5, 9.6, 4), SKIN, 1.6); stroke([4, -1.5, 7, -1.5], 1); stroke([4, 1.5, 7, 1.5], 1); if (f > 0) shape(() => c.ellipse(-1.5, 0, 1.5, 5.6, 0, 0, TAU), W, 1.3); c.restore(); }; fore([17, -18, 35, 15, -8, 11.5], -1); fore([-17, -18, -35, 13, 8, 7.5], 1); }
  else if (!o.up) arms();

  /* head */
  c.translate(0, -43 + (o.nod || 0)); c.rotate(o.head || 0); c.scale(.93, .93);
  shape(() => { c.moveTo(-19, 14); c.quadraticCurveTo(0, 34, 19, 14); c.quadraticCurveTo(21, 21, 13, 25); c.quadraticCurveTo(0, 31, -13, 25); c.quadraticCurveTo(-21, 21, -19, 14); }, hood[0], 1.8);   // the hood, resting round the neck
  for (const e of [-1, 1]) { shape(() => c.ellipse(e * 18.6, -1, 3.7, 5.6, e * .15, 0, TAU), SKIN, 1.7); stroke([e * 19.5, -3, e * 17.6, -1, e * 19, 1.5], 1); }
  const face = () => { c.moveTo(-18, -8); c.bezierCurveTo(-19, 6, -14, 18, 0, 20); c.bezierCurveTo(14, 18, 19, 6, 18, -8); c.bezierCurveTo(17, -26, -17, -26, -18, -8); };
  shape(face, SKIN, 2);
  c.save(); c.beginPath(); face(); c.clip(); c.fillStyle = tone('#5A5A5A', 3.1); c.beginPath(); c.moveTo(13, -22); c.quadraticCurveTo(8, -2, 11, 12); c.lineTo(22, 12); c.lineTo(22, -22); c.fill(); c.restore();
  const b = sin(T * 7) * .8, jaw = mood === 'yell' || mood === 'wow' ? 2.5 : 0;
  const edge = () => { c.moveTo(-18.8, -5); c.bezierCurveTo(-22, 6, -21, 17, -15, 23 + b); c.lineTo(-13.5, 21.5); c.lineTo(-10, 28.5 + b + jaw); c.lineTo(-7.5, 26); c.lineTo(-3.5, 31 + b + jaw); c.lineTo(0, 28.5 + jaw); c.lineTo(4, 31.5 - b + jaw); c.lineTo(7.5, 26); c.lineTo(10.5, 28.5 - b + jaw); c.lineTo(13.5, 21.5); c.lineTo(15, 23 - b); c.bezierCurveTo(21, 17, 22, 6, 18.8, -5); };
  shape(() => { edge(); c.lineTo(16, -3.5); c.bezierCurveTo(15.6, 4, 13, 9.5, 7.5, 9); c.quadraticCurveTo(3, 5.2, 0, 7); c.quadraticCurveTo(-3, 5.2, -7.5, 9); c.bezierCurveTo(-13, 9.5, -15.6, 4, -16, -3.5); }, K, 1);
  if (!white) { c.save(); c.beginPath(); c.rect(-30, 13, 60, 30); c.clip(); c.beginPath(); edge(); ink(1.2, '#B5B5B5'); c.restore(); }
  for (const [u, v, w] of [[-16.5, 7, 5], [-13, 13, 6], [-8.5, 19, 6], [-3, 22.5, 6], [3, 22.5, 6], [8.5, 19, 6], [13, 13, 6], [16.5, 7, 5]]) stroke([u, v, u * .98, v + w * .6, u * .8, v + w], .9, '#808080');
  /* mouth */
  if (mood === 'yell' || mood === 'wow') { const h = mood === 'wow' ? 3.6 : 5 + Math.abs(sin(T * 12)) * 1.4; shape(() => c.ellipse(0, 14.5, mood === 'wow' ? 3.2 : 6, h, 0, 0, TAU), '#3A3A3A', 1); if (mood === 'yell') shape(() => c.roundRect(-4.4, 10.6, 8.8, 2.6, 1), W, 0); c.beginPath(); c.ellipse(0, 14.5, mood === 'wow' ? 3.2 : 6, h, 0, 0, TAU); ink(1, '#EEE'); }
  else if (mood === 'focus') stroke([-4, 13.6, 0, 12.6, 4, 13.2], 1.9, W);
  else if (mood === 'smirk') stroke([-4.5, 13.4, 2, 15.5, 6.5, 10.8], 2, W);
  else { shape(() => { c.moveTo(-7.5, 11); c.quadraticCurveTo(0, 12.8, 7.5, 11); c.quadraticCurveTo(0, 21.5, -7.5, 11); }, W, .8); stroke([-5.4, 13.8, 0, 15.6, 5.4, 13.8], .7, '#999'); }
  /* nose, brows, eyes behind wire glasses */
  stroke([-1, -4, 4.4, 3.6, -1.6, 4.2], 1.6);
  const lift = mood === 'yell' || mood === 'wow' ? -2.4 : 0, angry = mood === 'focus' ? 2 : mood === 'yell' ? 1 : 0;
  for (const e of [-1, 1]) { const q = mood === 'smirk' && e > 0 ? -2.4 : 0; shape(() => { c.moveTo(e * 3, -12 + angry + lift + q * .4); c.quadraticCurveTo(e * 9, -16.4 + lift + q, e * 15, -11.8 + lift + q); c.quadraticCurveTo(e * 9, -13.4 + lift + q, e * 3.4, -9.8 + angry + lift + q * .4); }, K, .6); }
  const blink = loop(T + 1, 3.7) > .965 ? .1 : 1, lk = o.look || [0, 0], big = mood === 'wow' || mood === 'yell' ? 1.14 : 1;
  for (const e of [-1, 1]) {
    c.beginPath(); c.roundRect(e * 8.4 - 6.6, -9.8, 13.2, 11, [2.5, 2.5, 5.5, 5.5]); c.fillStyle = W; c.fill();
    shape(() => c.ellipse(e * 7.9 + lk[0], -4.3 + lk[1], 3 * big, 3.5 * big * blink, 0, 0, TAU), K, 0);
    if (blink === 1) { disc(e * 7.9 + lk[0] + 1, -5.6 + lk[1], 1.05, W, 0); stroke([e * 8.4 - 4.4, -7.2 + angry * (e < 0 ? 0 : .7), e * 8.4, -9.4, e * 8.4 + 4.4, -7.2 + angry * (e < 0 ? .7 : 0)], 1.5); }
    c.beginPath(); c.roundRect(e * 8.4 - 6.6, -9.8, 13.2, 11, [2.5, 2.5, 5.5, 5.5]); ink(1.35);
    stroke([e * 15, -7, e * 18.4, -5], 1.3);
  }
  stroke([-1.9, -8.8, 1.9, -8.8], 1.3); stroke([-1.9, -5.4, 0, -6.9, 1.9, -5.4], 1.3);
  if (o.glint) { const g = o.glint * 40 - 20; c.save(); c.beginPath(); for (const e of [-1, 1]) c.roundRect(e * 8.4 - 6, -9.2, 12, 9.8, 3); c.clip(); c.beginPath(); c.moveTo(g - 3, 3); c.lineTo(g + 3, -11); ink(4, '#BDBDBD'); c.restore(); }
  /* patka: close-fitting, arched over the brow, folds gathered towards the top */
  shape(() => { c.moveTo(-19.7, -5); c.bezierCurveTo(-22.4, -24, -17, -37, -7, -41); c.quadraticCurveTo(0, -44.5, 7, -41); c.bezierCurveTo(17, -37, 22.4, -24, 19.7, -5); c.bezierCurveTo(16, -14.5, 9, -20, 0, -20); c.bezierCurveTo(-9, -20, -16, -14.5, -19.7, -5); }, K, 1.5);
  c.beginPath(); c.moveTo(-20.4, -14); c.bezierCurveTo(-15, -25.5, -8, -29, 0, -29); c.bezierCurveTo(8, -29, 15, -25.5, 20.4, -14); ink(1.2, '#A5A5A5');
  stroke([-20.4, -18, -11, -33, 5, -37.5], .9, '#6E6E6E'); stroke([20.4, -18, 13, -32, 1, -35.5], .9, '#6E6E6E'); stroke([-16, -29, -7, -38.5, 4, -41], .8, '#5A5A5A');
  for (const e of [-1, 1]) stroke([e * 19, -11, e * 13, -20, e * 4, -23.5], .8, '#5A5A5A');
  c.restore(); [INK, PAPER, MID, SOFT, GREY] = keep;
}
function trophy(x, y, s, a = 0) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 14, -24, 7, 8, 0, 0, TAU); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }
  path([[-14, -36], [14, -36], [11, -18], [4, -11], [-4, -11], [-11, -18]], 2, INK, PAPER); box(-3, -11, 6, 7, PAPER, 0, 1.6); box(-13, -5, 26, 9, INK, 1, 0);
  say('1', 0, -25, 17); c.restore();
}
function laptop(x, y) { path([[x - 22, y - 14], [x + 18, y - 14], [x + 22, y], [x - 18, y]], 2, INK, '#3A3A3A'); disc(x, y - 7, 2.6, '#fff', 0); box(x - 26, y, 56, 5, '#fff', 2, 1.8); }
const typing = i => [(i ? 27 : -27), -2 + sin(T * 30 + i * 2) * 2, (i ? 11 : -11), 18 + Math.abs(sin(T * 24 + i * 1.6)) * 4];

/* ═══════ TWELVE MOVES — each takes u (0 to 1 through the move) and a place to stand ═══════ */
const arc = u => 4 * u * (1 - u), sway = () => [-34 + sin(T * 3) * 8, 26];
const dust = (x, y, k) => { for (let i = 0; i < 6; i++) { const a = -2.9 + i * .52; c.globalAlpha = Math.max(0, 1 - k); disc(x + cos(a) * (18 + k * 46), y + sin(a) * k * 22, 3 + k * 6, PAPER, 1.8); } c.globalAlpha = 1; };
const flick = (i, f = 14) => hash(i + Math.floor(T * f) * 7.3);
const cry = (w, x, y, z, a = 0, fill = PAPER) => { c.save(); c.translate(x, y); c.rotate(a); c.font = z + 'px Bangers,Impact,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = z * .26; c.strokeStyle = INK; c.strokeText(w, 0, 0); c.fillStyle = fill; c.fillText(w, 0, 0); c.restore(); };
const spikes = (x, y, r0, r1, n, col = INK) => { for (let i = 0; i < n; i++) { const a = (i + flick(i, 12) * .8) / n * TAU, r = r0 * (1 + flick(i + 40, 12) * .5), w = .03 + flick(i + 9, 12) * .05; path([[x + cos(a) * r, y + sin(a) * r], [x + cos(a - w) * r1, y + sin(a - w) * r1], [x + cos(a + w) * r1, y + sin(a + w) * r1]], 0, col, col); } };
const orb = (x, y, r) => { if (r < 1) return; spikes(x, y, r * 1.25, r * 1.9, 11); disc(x, y, r * 1.22, SOFT, 0); disc(x, y, r, PAPER, 2.4); c.lineWidth = 1.5; c.strokeStyle = INK; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x, y, r * (.3 + i * .22), T * 11 + i * 2, T * 11 + i * 2 + 2.4); c.stroke(); } };
const bolt = (x1, y1, x2, y2, n, w, j, seed = 0) => { const p = []; for (let i = 0; i <= n; i++) { const k = i / n, e = i && i < n ? (flick(i + seed) - .5) * j : 0; p.push([mix(x1, x2, k), mix(y1, y2, k) + e]); } for (const [lw, col] of [[w + 3, INK], [w, PAPER]]) { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); } };
const sword = (x, y, a, s = 1) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); path([[0, -3.4], [44, -4.2], [54, 0], [44, 4.2], [0, 3.4]], 2, INK, PAPER); line(4, 0, 44, 0, 1.2); box(-4, -8, 4.5, 16, INK, 1.5, 0); box(-14, -2.4, 11, 4.8, INK, 1.5, 0); disc(-15, 0, 3, PAPER, 1.6); c.restore(); };
const slash = (x, y, r, a, k, w = 13) => { if (k <= 0 || k >= 1) return; const s = a - 1.5, e = s + 3 * Math.min(1, k * 2.2), z = w * (1 - k); c.beginPath(); c.arc(x, y, r, s, e); c.arc(x + cos(a) * -z, y + sin(a) * -z, r, e, s, true); c.closePath(); c.fillStyle = PAPER; c.fill(); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke(); };
const bug = (x, y, r) => { const w = sin(T * 16) * r * .05; for (const e of [-1, 1]) { for (let i = 0; i < 3; i++) { const yy = y - r * .3 + i * r * .42; path([[x + e * r * .7, yy], [x + e * r * 1.25, yy - r * .22 + w], [x + e * r * 1.45, yy + r * .3]], 3, INK); } line(x + e * r * .3, y - r * .9, x + e * r * .6, y - r * 1.4 + w, 2.6); } disc(x, y, r, INK); for (const e of [-1, 1]) { path([[x - r * .25 + e * r * .5, y - r * .45 + (e > 0 ? r * .1 : 0) ], [x - r * .25 + e * r * .16, y - r * .2], [x - r * .25 + e * r * .46, y - r * .08]], 0, INK, PAPER); } const t = []; for (let i = 0; i < 9; i++) t.push([x - r * .8 + i * r * .15, y + r * (i % 2 ? .46 : .2)]); path(t, 2.4, PAPER); };
/* one of four floating gauntlets, each with a blade of its own */
const gauntlet = (x, y, a, s) => { sword(x, y, a, s * .72); c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); box(-13, -4.5, 9, 9, MID, 2, 1.8); box(-6, -5.5, 9, 11, PAPER, 3, 1.8); for (const k of [-2, 1.2]) line(0, k, 3, k, 1); c.restore(); };
/* a fist the size of a house, knuckles down */
const titanFist = (x, y, r) => { c.save(); c.translate(x, y); c.lineWidth = 3; const part = (a, b, w, h, q) => { c.beginPath(); c.roundRect(a * r, b * r, w * r, h * r, q * r); c.fillStyle = INK; c.fill(); c.strokeStyle = PAPER; c.lineWidth = Math.max(1.2, r * .035); c.stroke(); };
  c.beginPath(); c.roundRect(-r * 1.06, -r * .98, r * 2.12, r * 1.88, r * .36); c.fillStyle = PAPER; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke();
  part(-.98, -.92, 1.96, 1.3, .32); for (let i = 0; i < 4; i++) part(-.98 + i * .49, -.02, .49, .84 - (i % 3 ? 0 : .07), .2); c.save(); c.rotate(-.12); part(-.86, -.2, 1.16, .4, .2); c.restore();
  c.lineWidth = Math.max(1.4, r * .05); c.strokeStyle = PAPER; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc((-.73 + i * .49) * r, .62 * r, r * .13, .5, 2.2); c.stroke(); } c.beginPath(); c.moveTo(-.75 * r, -.5 * r); c.quadraticCurveTo(-.7 * r, -.78 * r, -.3 * r, -.8 * r); c.stroke(); c.restore(); };
/* an arm that gets wider the further it stretches */
const stretch = (x0, y0, cx, cy, x1, y1, w0, w1) => { const a = [], b = []; for (let i = 0; i <= 18; i++) { const k = i / 18, q = 1 - k, px = q * q * x0 + 2 * q * k * cx + k * k * x1, py = q * q * y0 + 2 * q * k * cy + k * k * y1, dx = q * (cx - x0) + k * (x1 - cx), dy = q * (cy - y0) + k * (y1 - cy), l = Math.hypot(dx, dy) || 1, w = mix(w0, w1, k * k) / 2 + sin(T * 22 - i) * .6; a.push([px - dy / l * w, py + dx / l * w]); b.unshift([px + dy / l * w, py - dx / l * w]); } c.beginPath(); [...a, ...b].forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = '#D9D9D9'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); };
const tomoeEye = (x, y, r, side, open) => { c.save(); c.translate(x, y); c.scale(side, 1); c.beginPath(); c.moveTo(-r * 1.5, -r * .5); c.quadraticCurveTo(r * .2, -r * 1.25 * open, r * 1.7, -r * .25); c.quadraticCurveTo(r * .2, r * 1.25 * open, -r * 1.5, -r * .5); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.save(); c.clip();
  disc(0, 0, r * .92, '#0B0B0B', 0); disc(0, 0, r * .84, '#9A9A9A', 0); c.lineWidth = 1; c.strokeStyle = '#0B0B0B'; c.beginPath(); c.arc(0, 0, r * .52, 0, TAU); c.stroke(); disc(0, 0, r * .2, '#0B0B0B', 0);
  for (let i = 0; i < 3; i++) { c.save(); c.rotate(T * 5 + i * TAU / 3); c.beginPath(); c.arc(r * .52, 0, r * .16, 0, TAU); c.fillStyle = '#0B0B0B'; c.fill(); c.beginPath(); c.moveTo(r * .68, 0); c.quadraticCurveTo(r * .72, r * .32, r * .4, r * .42); c.quadraticCurveTo(r * .56, r * .22, r * .44, r * .1); c.fill(); c.restore(); } c.restore();
  c.beginPath(); c.moveTo(-r * 1.7, -r * .75); c.lineTo(r * 1.8, -r * 1.55); c.lineTo(r * 1.7, -r * 1.95); c.lineTo(-r * 1.5, -r * 1.15); c.fillStyle = '#fff'; c.fill(); c.restore(); };
/* the guardian: a giant Sikh warrior in plate, with talwar and dhal; sw swings the blade (0 raised, 1 down) */
const titan = (x, g, z, k, sw) => { c.save(); c.beginPath(); c.rect(x - 400, -60, 800, g + 60); c.clip(); c.translate(x, g + (1 - k) * 195 * z); c.scale(z, z);
  const P = (d, f = PAPER, w = 2.3) => { const p = new Path2D(d); c.fillStyle = PAPER; c.fill(p); c.fillStyle = f; c.fill(p); if (w) { c.lineWidth = w; c.strokeStyle = INK; c.stroke(p); } }, L = (d, w = 1.6, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(new Path2D(d)); }, O = (a, b, r, f, w = 2) => { c.beginPath(); c.arc(a, b, r, 0, TAU); c.fillStyle = PAPER; c.fill(); c.fillStyle = f; c.fill(); if (w) { c.lineWidth = w; c.strokeStyle = INK; c.stroke(); } };
  const tube = (p, w, f) => { for (const [lw, col] of [[w + 4.6, INK], [w, f]]) { c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[2], p[3], p[4], p[5]); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); } };
  /* aura: long flames that lick upwards */
  c.beginPath(); c.moveTo(-98, 8); const N = 15; for (let i = 0; i < N; i++) { const a = -Math.PI + (i + .5) / N * Math.PI, b = -Math.PI + (i + 1) / N * Math.PI, f = 1.1 + .1 * sin(T * 5 + i * 2.1) + (i % 2) * .09, tx = cos(a) * 92 * f, ty = -60 + sin(a) * 112 * f - 10; c.quadraticCurveTo(cos(a - .12) * 100, -60 + sin(a - .12) * 108, tx, ty); c.quadraticCurveTo(cos(a) * 86, -56 + sin(a) * 100, cos(b) * 90, -58 + sin(b) * 100); } c.lineTo(98, 8); c.closePath(); c.fillStyle = PAPER; c.fill(); c.fillStyle = SOFT; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
  /* robe, chest and belt */
  P('M-46 -98 C-20 -110 20 -110 46 -98 L44 -44 L52 6 L-52 6 L-44 -44 Z', '#C9C9C9'); L('M-40 -8 L-44 6 M-26 -4 L-28 6 M26 -4 L28 6 M40 -8 L44 6', 1.5);
  for (const e of [-1, 1]) { c.save(); c.scale(e, 1); P('M22 -101 L45 -96 L43 -46 L32 -18 L20 -14 Z'); L('M26 -84 L44 -82 M28 -68 L43.5 -66 M30 -50 L43 -49 M30 -34 L38 -33'); for (const y of [-92, -75, -58, -42]) disc(38, y, 1.5, INK, 0); c.restore(); }
  P('M-47 -12 C-20 -4 20 -4 47 -12 L48 -2 C20 7 -20 7 -48 -2 Z', INK, 1); L('M-44 -7 C-20 1 20 1 44 -7', 1.3, PAPER);
  O(0, -46, 43, PAPER, 2.6); O(0, -46, 41, MID, 0); O(0, -46, 36.5, PAPER, 1.8); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; disc(cos(a) * 39.7, -46 + sin(a) * 39.7, 1.7, INK, 0); }
  /* shield arm and dhal */
  tube([-58, -88, -92, -70, -76, -40], 17, '#C9C9C9'); O(-76, -36, 33, INK, 2.6); c.lineWidth = 2; c.strokeStyle = PAPER; for (const r of [29, 13]) { c.beginPath(); c.arc(-76, -36, r, 0, TAU); c.stroke(); } for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * TAU / 4; disc(-76 + cos(a) * 20.5, -36 + sin(a) * 20.5, 3.8, PAPER, 0); } disc(-76, -36, 4, PAPER, 0); c.beginPath(); c.arc(-76, -36, 25, 3.5, 4.5); c.lineWidth = 1.6; c.strokeStyle = '#9A9A9A'; c.stroke();
  /* sword arm: talwar, bracer and kara */
  const hx = mix(86, 102, sw), hy = mix(-112, -48, sw), ex = mix(98, 88, sw), ey = mix(-74, -76, sw), an = mix(-1.25, .42, sw);
  c.save(); c.translate(hx, hy); c.rotate(an); P('M0 -4.5 C30 -6 58 -12 88 -33 C66 0 34 8 0 4.5 Z', PAPER, 2.4); L('M6 -.5 C32 -1 56 -7 76 -21', 1.2); P('M-3 -12 L4 -12 L4 12 L-3 12 Z', INK, 1); L('M-2 11 C-16 13 -19 7 -17 1', 2.4); P('M-17 -3 L-2 -3 L-2 3 L-17 3 Z', INK, 1); c.restore();
  tube([58, -90, ex, ey, hx, hy], 17, '#C9C9C9'); const d = Math.atan2(hy - ey, hx - ex); c.save(); c.translate(hx, hy); c.rotate(d); P('M-27 -11 L-9 -9.5 L-9 9.5 L-27 11 Z'); L('M-21 -10 L-21 10 M-15 -9.5 L-15 9.5', 1.3); c.beginPath(); c.roundRect(-5, -10, 3.6, 20, 1.6); c.fillStyle = PAPER; c.fill(); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.roundRect(-2, -9, 17, 18, 6); c.fillStyle = '#DEDEDE'; c.fill(); c.lineWidth = 2.2; c.stroke(); for (const q of [-4, 0, 4]) line(7, q, 13, q, 1.3); c.restore();
  /* layered shoulder plates */
  for (const e of [-1, 1]) { c.save(); c.scale(e, 1); P('M40 -84 C58 -92 78 -84 84 -62 C72 -68 58 -68 44 -62 Z'); P('M34 -96 C54 -106 78 -98 86 -76 C72 -84 56 -84 40 -76 Z', MID); P('M26 -108 C48 -120 74 -112 82 -90 C66 -98 50 -98 34 -90 Z'); L('M38 -106 C52 -111 64 -107 72 -99', 1.4); for (const [a, b] of [[38, -97], [56, -101], [72, -96]]) disc(a, b, 1.6, INK, 0); c.restore(); }
  /* head: the beard first, then a calm face, the moustache and the dastar */
  const w = sin(T * 3) * 1.5; P('M-21 -134 C-30 -112 -25 -94 -12 -84 C-6 -79 -2 -76 ' + w + ' -72 C4 -77 9 -80 13 -84 C25 -94 30 -112 21 -134 Z', INK, 1.5); L('M-20 -116 C-20 -100 -14 -92 -7 -85 M-12 -106 C-11 -96 -7 -88 -2 -80 M20 -116 C20 -100 14 -92 7 -85 M12 -106 C11 -96 7 -88 3 -80 M0 -102 C-1 -94 1 -88 0 -80', 1.1, '#A8A8A8');
  P('M-20 -138 L-14 -150 L14 -150 L20 -138 C20 -124 17 -114 10 -110 C4 -113 -4 -113 -10 -110 C-17 -114 -20 -124 -20 -138 Z', '#DEDEDE', 0); P('M-20 -138 C-20 -124 -17 -114 -10 -110 C-4 -113 4 -113 10 -110 C17 -114 20 -124 20 -138 Z', '#DEDEDE', 0);
  P('M0 -115 C-6 -119 -12 -113 -24 -119 C-21 -108 -8 -105 0 -110 C8 -105 21 -108 24 -119 C12 -113 6 -119 0 -115 Z', INK, 1); L('M-3.4 -106.6 C-1 -105.6 1 -105.6 3.4 -106.6', 1.5, '#DEDEDE');
  L('M-1.5 -131 C1 -125 4.5 -121 2 -118.6 L-2.4 -118.8', 1.6); for (const e of [-1, 1]) { c.save(); c.scale(e, 1); P('M3.5 -132 C9 -136.5 14 -136 18 -131.5 C13 -133.5 8 -132.5 4 -129.6 Z', INK, .8); P('M5 -126.5 C8.5 -130 13.5 -129.5 16 -126 C12.5 -123.6 8 -123.8 5 -126.5 Z', '#fff', 1); disc(10.6, -126.8, 2.3, INK, 0); L('M4.6 -127.2 C8.5 -130.8 13.5 -130.4 16.6 -126.4', 1.7); c.restore(); }
  P('M-24 -130 C-33 -146 -29 -164 -14 -178 C-6 -186 6 -186 14 -178 C29 -164 33 -146 24 -130 C18 -138 8 -143 0 -146 C-8 -143 -18 -138 -24 -130 Z', INK, 1.6);
  L('M-27 -140 C-16 -150 -4 -154 4 -162 M-29 -150 C-18 -158 -6 -162 6 -172 M27 -140 C18 -148 8 -151 0 -152 M29 -150 C21 -157 13 -160 5 -161 M-25 -160 C-16 -168 -8 -172 2 -180 M25 -160 C20 -166 14 -169 7 -171', 1.3, '#A8A8A8');
  for (const [y, rx, ry] of [[-155, 32, 7], [-168, 25, 5.5]]) for (const [lw, col] of [[6, INK], [3, '#fff']]) { c.beginPath(); c.ellipse(0, y, rx, ry, 0, .06, Math.PI - .06); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); } c.restore(); };
/* the nine-tailed fox, seen from the side; gape opens its jaw */
const foxTail = (x0, y0, a, len, w, i) => { const l = [], r = [], t = []; let x = x0, y = y0, d = a; for (let j = 0; j <= 16; j++) { const k = j / 16, q = w * Math.pow(sin(Math.PI * Math.min(.985, k * .86 + .12)), .8); l.push([x + sin(d) * q, y - cos(d) * q]); r.unshift([x - sin(d) * q, y + cos(d) * q]); if (j > 11) t.push([x, y, d, q]); d += (.075 + sin(T * 3 + i * 1.3 - j * .35) * .075) * (i % 2 ? 1 : .6); x += cos(d) * len / 16; y += sin(d) * len / 16; }
  c.beginPath(); [...l, [x, y], ...r].forEach((p, j) => j ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = PAPER; c.fill(); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke();
  c.beginPath(); t.forEach(([a1, b1, d1, q], j) => { const X = a1 + sin(d1) * q, Y = b1 - cos(d1) * q; j ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.lineTo(x, y); t.reverse().forEach(([a1, b1, d1, q]) => c.lineTo(a1 - sin(d1) * q, b1 + cos(d1) * q)); c.closePath(); c.fillStyle = INK; c.fill(); };
const fox = (x, g, z, k, gape) => { c.save(); c.beginPath(); c.rect(x - 400, -60, 800, g + 60); c.clip(); c.translate(x, g + (1 - k) * 150 * z); c.scale(z, z);
  const P = (d, f = PAPER, w = 2.4) => { const p = new Path2D(d); c.fillStyle = f; c.fill(p); if (w) { c.lineWidth = w; c.strokeStyle = INK; c.stroke(p); } }, L = (d, w = 2, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(new Path2D(d)); };
  for (let i = 0; i < 9; i++) { const o = [0, 8, 1, 7, 2, 6, 3, 5, 4][i]; foxTail(-48, -26, Math.PI + .02 + o * .175, 74 + o * 5, 9.5, o); }
  P('M-66 4 C-88 -28 -66 -62 -28 -64 C-8 -74 4 -80 14 -84 L44 -52 C46 -36 40 -20 42 4 Z');                                            // body
  L('M-60 4 C-66 -24 -44 -42 -24 -30 C-12 -22 -16 -6 -22 4'); P('M-34 4 L-30 -6 L-4 -6 L6 4 Z'); L('M-14 4 L-12 -2 M-5 4 L-4 -2', 1.6);
  P('M12 -44 C4 -26 12 -12 8 4 L46 4 L40 -6 C34 -18 38 -30 36 -44', PAPER); L('M22 4 L23 -3 M32 4 L32 -3', 1.6); for (let i = 0; i < 3; i++) P('M' + (14 + i * 11) + ' 0 L' + (20 + i * 11) + ' 0 L' + (19 + i * 11) + ' 6 Z', INK, 0);
  L('M-50 -46 C-36 -58 -20 -54 -12 -44 M-42 -38 C-32 -46 -22 -44 -16 -38', 2.6); L('M6 -62 C14 -54 24 -50 34 -48 M2 -52 C10 -44 20 -40 30 -38', 2.6);     // seal marks
  P('M4 -76 L-10 -72 L2 -66 L-6 -56 L10 -56 L10 -46 L24 -50 L36 -44 L38 -60 Z');                                                            // ruff
  c.save(); c.translate(36, -66); c.rotate(gape * .5); P('M-8 -6 C6 4 22 2 36 -4 L32 6 C18 14 2 14 -10 6 Z'); for (let i = 0; i < 4; i++) P('M' + (8 + i * 7) + ' 1 l3 -8 l3 7 Z', PAPER, 1.3); c.restore();   // jaw
  P('M14 -98 C2 -112 -14 -124 -34 -132 C-24 -112 -14 -94 4 -82 Z', INK); P('M26 -102 C18 -120 6 -134 -10 -146 C-6 -124 2 -104 14 -92 Z'); L('M16 -100 C10 -114 4 -124 -3 -134', 1.8);          // ears
  P('M2 -80 C4 -98 20 -106 36 -102 C50 -100 62 -92 78 -88 C84 -86 84 -78 78 -76 C64 -74 50 -70 36 -66 C22 -60 6 -64 2 -80 Z');              // head
  for (let i = 0; i < 5; i++) P('M' + (44 + i * 7) + ' ' + (-71 - i * 1.1) + ' l3 8 l3.5 -8.8 Z', PAPER, 1.3); P('M74 -88.6 C82 -88 85 -84 80 -81 C76 -81 74 -84 74 -88.6 Z', INK, 0);
  P('M30 -92 C40 -96 50 -92 56 -84 C46 -82 36 -84 30 -92 Z', INK, 0); P('M37 -90 C43 -92 48 -89 51 -85.5 C45 -85 40 -86 37 -90 Z', PAPER, 0); L('M44.5 -91 L44.5 -85', 1.8); L('M30 -92 C18 -90 12 -84 8 -76', 2.6);
  L('M52 -76 L34 -80 M50 -73 L32 -73 M50 -71 L34 -66', 1.6); c.restore(); };
const beastBall = (x, y, r) => { if (r < 1) return; spikes(x, y, r * 1.2, r * 1.75, 12); disc(x, y, r * 1.16, PAPER, 2.2); disc(x, y, r, INK, 0); c.strokeStyle = PAPER; c.lineWidth = Math.max(1, r * .09); for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x, y, r * (.35 + i * .2), T * 9 + i * 2.1, T * 9 + i * 2.1 + 1.5); c.stroke(); } disc(x - r * .35, y - r * .4, r * .16, PAPER, 0); };
const MOVES = [
  ['Signature stance', 'BOSS!', (u, x, y, s, h) => hero(x, y + sin(T * 4) * .8, s, { hood: h, cross: 1, cape: sway(), mood: 'smirk', legs: 'wide', glint: seg(u, .3, .6) % 1, head: sin(T * 2) * .03 }), [.34, 256, 70]],
  /* a bored hero, an enormous bug, one punch */
  ['One punch', 'ONE PUNCH!', (u, x, y, s, h, far) => {
    const big = far > 100, hit = seg(u, .4, .43), X = x - far * .42, bx = X + far * .98, r = far * .3, gone = seg(u, .44, .8), px = X + 46 * s, py = y - 12 * s;
    if (u < .43) { const q = seg(u, 0, .3); bug(mix(bx + far * .9, bx, q) + sin(T * 30), y - r * .45, r); if (big && u > .1 && u < .36) cry('ROAR!', bx - 22, 34, 20, -.08); }
    else {
      if (u < .475) { if (big) box(-10, -10, 340, 220, INK, 0, 0); spikes(px, py, 24 * s, far * 1.9, 26, big ? PAPER : INK); }
      else { spikes(px, py, 30 * s, far * 1.7, 15, GREY); for (let i = 0; i < 16; i++) { const a = -1.15 + hash(i) * 2.1, d = far * (.3 + gone * (.5 + hash(i + 3))); c.globalAlpha = 1 - gone * .8; disc(px + 20 + cos(a) * d, py + sin(a) * d * .8, (2 + hash(i + 7) * 7) * (1 - gone * .5), i % 3 ? INK : PAPER, i % 3 ? 0 : 1.8); } c.globalAlpha = 1; for (let i = 0; i < 3; i++) { c.globalAlpha = 1 - gone; c.beginPath(); c.ellipse(px + 14 + i * 24 + gone * far * .6, py, 7 + i * 5, (22 + i * 13) * s, 0, 0, TAU); c.lineWidth = 3 - i * .7; c.strokeStyle = INK; c.stroke(); } c.globalAlpha = 1; }
    }
    if (big && hit) disc(X, y - 30, 52, PAPER, 0);
    hero(X - hit * 3, y, s, hit && u < .86 ? { hood: h, cape: [-64, -2], legs: 'wide', mood: 'focus', L: [-28, -4, -15, 4], R: [28, -13, 42, -12], tilt: .05 } : { hood: h, cape: sway(), mood: 'focus', legs: 'stand', look: u < .4 ? [1.6, 0] : [0, 0] });
    if (hit && u < .86) { const z = s * mix(1.9, 1.15, seg(u, .44, .6)); c.save(); c.translate(px + 2, py); c.scale(z, z); c.beginPath(); c.roundRect(-4, -8, 17, 16, 6); c.fillStyle = '#D9D9D9'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#0B0B0B'; c.stroke(); c.lineWidth = 1.1; for (let k = -1; k < 2; k++) { c.beginPath(); c.moveTo(7, k * 4); c.lineTo(12.4, k * 4); c.stroke(); } c.restore(); }
  }, [.48, 250, 50]],
  /* cup, chant, release */
  ['Kamehameha', 'HAAAA!', (u, x, y, s, h, far) => {
    const big = far > 100, ch = seg(u, .04, .46), go = seg(u, .48, .54), off = seg(u, .88, .97), fire = u > .48 && off < 1, X = x - far * .5 + (big ? 6 : 8), cx = X - 23 * s, cy = y + 2 * s;
    if (u < .5) for (let i = 0; i < 9; i++) { const a = hash(i) * TAU, q = 1 - (T * 1.6 + hash(i + 5)) % 1, r = 10 + q * 46; line(cx + cos(a) * r, cy + sin(a) * r, cx + cos(a) * (r + 9), cy + sin(a) * (r + 9), 2); }
    const hx = X + 44 * s, hy = y - 9 * s;
    if (fire) { const z = (1 - off) * (big ? 25 : 15) * go + sin(T * 60) * 1.5, e = mix(hx, X + far * 2.2, go), top = [], bot = []; for (let i = 0; i <= 14; i++) { const k = i / 14, q = z * Math.min(1, .45 + k * 2.4) * (1 + (flick(i) - .5) * .18); top.push([mix(hx, e, k), hy - q]); bot.unshift([mix(hx, e, k), hy + q]); } if (z > 1) { path([...top, ...bot], 3, INK, SOFT); path([...top.map(p => [p[0], hy + (p[1] - hy) * .6]), ...bot.map(p => [p[0], hy + (p[1] - hy) * .6])], 0, INK, PAPER); for (let i = 0; i < 6; i++) { const q = (T * 3 + hash(i)) % 1; line(mix(hx, e, q), hy - z * .4 + i * z * .16, mix(hx, e, q) + 24, hy - z * .4 + i * z * .16, 1.8); } } for (let i = 0; i < 7; i++) { const q = (T * 1.4 + hash(i)) % 1; box(X + 30 + hash(i + 2) * far * 1.2, y + 44 * s - q * 46, 5, 5, i % 2 ? INK : PAPER, 0, 1.5); } }
    hero(X + (fire ? -go * 4 + sin(T * 55) : sin(T * 50) * ch), y, s, fire ? { hood: h, cape: [-66, -8], mood: 'yell', legs: 'wide', open: [1, 1], L: [0, -4, 26, -5], R: [26, -24, 30, -13], look: [1.8, 0], tilt: -.08 } : { hood: h, cape: [-46, 16], mood: u > .88 ? 'smile' : 'focus', legs: 'wide', open: u > .88 ? 0 : [1, 1], L: u > .88 ? 0 : [-34, -8, -25, -8], R: u > .88 ? 0 : [4, 8, -18, 10], look: [1.6, 0], tilt: u > .88 ? 0 : .07 });
    if (u < .48) orb(cx, cy, 11 * ch * s); else if (fire) orb(hx + 2, hy, 15 * s * (1 - off));
    if (big) ['KA', 'ME', 'HA', 'ME'].forEach((w, i) => { const a = .06 + i * .1; if (u > a && u < .48) { const k = Math.min(1, (u - a) * 18); cry(w, 150 + i * 42, 62 - i * 6, mix(44, 27 + i * 2, k), -.08 + i * .03); } });
  }, [.56, 236, 42]],
  /* four gauntlets circle, then every blade falls at once */
  ["Pagma's Sword Dance", 'PINNACLE!', (u, x, y, s, h, far) => {
    const big = far > 100, st = Math.min(3, Math.floor(u / .18)), v = u < .72 ? (u % .18) / .18 : 1, end = seg(u, .74, .8), pose = [[30, -30, 34, -46, -1.1], [-2, -4, 20, 2, .5], [32, -8, 44, -14, -.1], [28, -36, 16, -58, -1.6]][st], dash = [-.18, .16, -.05, .1][st] * far * (1 - end), X = x + dash, Y = y - (st === 3 && u < .74 ? 16 * seg(v, 0, .5) : 0) * s;
    if (big) { c.globalAlpha = .18; for (const q of [.5, 1]) hero(X - dash * q * (1 - v) * 1.6, Y, s, { hood: h, legs: 'wide', mood: 'focus' }); c.globalAlpha = 1; }
    if (end && u < .95) { const k = seg(u, .76, .95); spikes(x, y - 10, 46 * s, far * 1.4, 18, GREY); for (let i = 0; i < 5; i++) slash(x, y - 12, (40 + i * 9) * s, -.6 + i * 1.3, k, 15); }
    for (let i = 0; i < 4; i++) { const a = T * 2.6 + i * TAU / 4, ox = cos(a) * 62 * s, oy = -16 * s + sin(a) * 34 * s, side = i % 2 ? 1 : -1, tx = side * (i < 2 ? 50 : 36) * s, ty = (i < 2 ? -18 : -66) * s; gauntlet(X + mix(ox, tx, end), y + mix(oy, ty, end), mix(Math.atan2(sin(a), cos(a)), side > 0 ? -.9 : -2.24, end), s * .8); }
    const p = end ? [30, -34, 22, -58, -1.35] : pose, hx = X + p[2] * s, hy = Y + p[3] * s;
    hero(X, Y, s, { hood: h, cape: [st % 2 ? 46 : -50, 10], mood: end ? 'yell' : 'focus', legs: st === 3 && u < .74 ? 'fly' : 'wide', L: [-30, -10, -36, 6], R: p.slice(0, 4), up: p[3] < -40, tilt: [.05, -.1, .12, 0][st] * (1 - end) });
    sword(hx, hy, p[4] + (end ? 0 : sin(v * 3) * .5), s * 1.05);
    if (u < .74) slash(X + 10 * s, Y - 14 * s, 44 * s, [-.5, .6, 0, -1.5][st], v, 16);
    if (big && u < .72) cry(['LINK', 'WAVE', 'KILL', 'TRANSCEND'][st], st % 2 ? 62 : 254, 62, mix(40, [30, 30, 32, 24][st], Math.min(1, v * 5)), st % 2 ? -.1 : .08);
  }, [.77, 262, 50]],
  ['Rasengan', 'RASENGAN!', (u, x, y, s, h, far) => {
    const ch = seg(u, .04, .36), go = seg(u, .42, .52), end = seg(u, .88, 1), X = x + mix(mix(-far * .4, far * .16, go), -far * .4, end), on = u < .88;
    if (u > .42 && u < .6) for (let i = 0; i < 7; i++) line(X - 40 - flick(i) * 90 * far / 150, y - 50 + i * 14, X - 34, y - 50 + i * 14, 2.4);
    const o = go > .5 ? [46, -12] : [-34, -14], r = 15 * ch * s * (go > .5 ? 1.3 : 1);
    if (go === 1 && on) { const k = seg(u, .52, .85); spikes(X + 54 * s, y - 12 * s, 24, far * .95, 16, GREY); for (let i = 0; i < 4; i++) { c.beginPath(); for (let j = 0; j < 24; j++) { const a = j * .32 + T * 9 + i * TAU / 4, q = (8 + j * 2.1) * (1 + k * .5) * s; c.lineTo(X + 54 * s + cos(a) * q, y - 12 * s + sin(a) * q); } c.lineWidth = 2.4 * (1 - k * .6); c.strokeStyle = INK; c.stroke(); } }
    hero(X, y, s, !on ? { hood: h, cape: sway(), mood: 'smirk', legs: 'wide' } : go > .5 ? { hood: h, cape: [-62, -8], mood: 'yell', legs: [[-6, 10, -18, 22, -30, 34], [6, 10, 24, 18, 24, 38]], open: [0, 1], L: [-32, -12, -42, 2], R: [28, -12, 38, -12], tilt: .12, look: [1.6, 0] } : { hood: h, cape: sway(), mood: 'focus', legs: 'wide', open: [1, 1], L: [-34, 2, -32, 2], R: [6, -2, -14, -14 + sin(T * 22) * 5], look: [-1.8, .6] });
    if (on) orb(X + o[0] * s + (go > .5 ? 8 * s : 0), y + o[1] * s, r);
  }, [.54, 78, 60]],
  /* the whole sky turns into a fist */
  ['Bajrang Gun', 'BAJRANG!', (u, x, y, s, h, far) => {
    const big = far > 100, g = y + 46 * s, X = x - far * .44, bx = X + far * .88, r = big ? 54 : 27, up = seg(u, .05, .2), show = seg(u, .24, .42), fall = u < .5 ? 0 : Math.min(1, (u - .5) / .055) ** 2, home = seg(u, .84, .95), hit = fall === 1 && home < .2, hover = big ? 26 : 22, fy = mix(mix(mix(-r * 2.4, hover, show), g - r * .86, fall), -r * 3.4, home), on = u > .05 && home < 1, k = seg(u, .555, .82);
    c.save(); if (hit && u < .68) c.translate((flick(1, 30) - .5) * 7 * (1 - k), (flick(2, 30) - .5) * 7 * (1 - k));
    if (hit && u < .585) { if (big) box(-12, -12, 344, 224, INK, 0, 0); spikes(bx, g - 8, r * .9, far * 1.9, 26, big ? PAPER : INK); }
    else if (hit) spikes(bx, g - 8, r * 1.1, far * 1.5, 14, GREY);
    if (show && !fall) { c.globalAlpha = .5 * show; c.beginPath(); c.ellipse(bx, g + 1, r * 1.2 * show, 6, 0, 0, TAU); c.fillStyle = INK; c.fill(); c.globalAlpha = 1; for (let i = 0; i < 3; i++) bolt(bx + (i - 1) * r * .9, fy + r * .5, bx + (i - 1) * r * 2 + (flick(i, 9) - .5) * 26, fy + r * (i === 1 ? 1.5 : 1.15), 7, 1.5, 30, i * 13); }
    if (u < .555) bug(bx + sin(T * 34) * (show ? 2 : .5), g - far * .17, far * .125);
    for (let i = 0; i < 6; i++) { const a = T * 1.5 + i * TAU / 6, w = (on ? up : 0) * s; if (w > .05) disc(X + cos(a) * 27 * w, y - 24 * s + sin(a) * 9 * w, 8 * w, PAPER, 1.8); }
    if (big && hit && u < .585) disc(X, y - 28, 50, PAPER, 0);
    const hop = on && !hit ? Math.abs(sin(T * 9)) * 4 : 0, hx = X + 24 * s, hy = y - 64 * s - hop;
    if (on) stretch(hx, hy + 3, mix(hx, (hx + bx) / 2, show), mix(hy - 40, -r * 1.5, show), mix(hx, bx, show), fy - r * .8 + (show ? 0 : -10), 9 * s, mix(12, r * 1.25, show));
    hero(X, y - hop, s, on && up > .3 ? { hood: h, cape: [-34 + sin(T * 8) * 12, 22], mood: 'yell', legs: 'wide', L: [-32, -14, -36, -32], R: [30, -36, 24, -60], up: 1, look: [1.4, hit ? 1 : -2] } : { hood: h, cape: sway(), mood: 'smirk', legs: 'wide' });
    if (show) titanFist(bx, fy, r * mix(.6, 1, show));
    if (hit) { dust(bx, g - 2, k); dust(bx - r * .8, g, k); dust(bx + r * .8, g, k); for (let i = 0; i < 7; i++) { const a = (i - 3) / 3; path([[bx + a * r, g], [bx + a * r * 1.5 + 5, g + 7], [bx + a * r * 1.7, g + 11], [bx + a * r * 2.3, g + 22]], 2); } for (let i = 0; i < 10; i++) { const a = -Math.PI * hash(i); box(bx + cos(a) * r * (1 + k * 1.3), g + sin(a) * r * (.6 + k * 1.6) + k * k * 30, 6, 6, i % 2 ? INK : PAPER, 0, 1.5); } }
    c.restore();
  }, [.6, 212, 36]],
  /* the army of finished projects climbs out of the floor */
  ['Shadow army', 'ARISE!', (u, x, y, s, h, far) => {
    const up = seg(u, .2, .5), down = seg(u, .9, 1), g = y + 46 * s;
    for (const [i, d] of [-.92, .92, -.66, .66, -.4, .4].entries()) { const k = seg(u, .2 + i * .03, .46 + i * .03) * (1 - down), q = x + d * far, z = (i < 2 ? .78 : i < 4 ? .95 : .72) * s, top = g - 74 * z * k; if (k < .02) continue;
      c.save(); c.beginPath(); c.rect(q - 40, -10, 80, g + 10); c.clip(); c.translate(q, top); c.scale(z, z); c.fillStyle = INK; c.beginPath(); c.moveTo(-10, -4); c.lineTo(-15, -20 - flick(i, 8) * 5); c.lineTo(-5, -11); c.lineTo(0, -25 - flick(i + 3, 8) * 6); c.lineTo(5, -11); c.lineTo(15, -20 - flick(i + 6, 8) * 5); c.lineTo(10, -4); c.quadraticCurveTo(13, 8, 7, 14); c.lineTo(21, 22); c.lineTo(17, 80); c.lineTo(-17, 80); c.lineTo(-21, 22); c.lineTo(-7, 14); c.quadraticCurveTo(-13, 8, -10, -4); c.fill(); c.lineWidth = 1.3; c.strokeStyle = '#9A9A9A'; c.stroke(); for (const e of [-1, 1]) path([[e * 2, 2], [e * 7.5, -1], [e * 6, 4]], 0, INK, '#fff'); c.restore();
      for (let j = 0; j < 3; j++) { const p = (T * .9 + hash(i * 3 + j)) % 1; c.globalAlpha = (1 - p) * k; disc(q - 14 + hash(i + j * 5) * 28, g - p * 44, 5 * (1 - p) + 1, INK); } c.globalAlpha = 1; }
    c.globalAlpha = .85 * up * (1 - down); c.beginPath(); c.ellipse(x, g, far * up, 7, 0, 0, TAU); c.fillStyle = INK; c.fill(); c.globalAlpha = 1;
    hero(x, y, s, { hood: h, cape: [sin(T * 5) * 20, mix(28, 6, up)], mood: u > .2 && u < .5 ? 'yell' : 'smirk', legs: 'wide', open: [0, 1], L: [-28, -4, -16, 8], R: [34, -4, 38, mix(4, -28, up)], glint: u > .55 ? seg(u, .55, .8) % 1 : 0 });
  }, [.26, 252, 34]],
  /* a private universe made of ones and zeros */
  ['Domain expansion', 'INFINITE CODE!', (u, x, y, s, h, far) => {
    const big = far > 100, k = seg(u, .22, .42) * (1 - seg(u, .9, 1)), R = k * (big ? 235 : 80);
    if (R > 2) { disc(x, y - 30 * s, R, INK); c.save(); c.beginPath(); c.arc(x, y - 30 * s, R, 0, TAU); c.clip();
      for (let i = 0; i < 46; i++) { const a = hash(i) * TAU, q = (hash(i + 50) + T * .16) % 1, r = (34 + q * q * 190) * far / 150; c.globalAlpha = Math.min(1, q * 2.4); say(['0', '1', '{ }', '+', '01', '<>'][i % 6], x + cos(a) * r, y - 30 * s + sin(a) * r, 7 + q * 9, '#fff'); } c.globalAlpha = 1;
      for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x, y - 24 * s, (66 + i * 20) * s, (19 + i * 7) * s, -.25, T * (1.4 - i * .3), T * (1.4 - i * .3) + 4.4); c.lineWidth = 2.6 - i * .6; c.strokeStyle = '#fff'; c.stroke(); } disc(x, y - 22 * s, 62 * s, '#fff', 0); disc(x, y - 22 * s, 58 * s, tone('#0B0B0B', 5.4), 0); disc(x, y - 22 * s, 52 * s, '#fff', 0); c.restore(); }
    hero(x, y - k * 6 + sin(T * 3) * 2 * k, s, { hood: h, cape: [sin(T * 2) * 14, 30], mood: u < .22 || k > .9 ? 'smirk' : 'focus', legs: 'stand', L: [-28, -2, -16, 9], R: u > .08 && u < .92 ? [31, 2, 23, -20] : [27, -6, 15, 8], glint: k > .9 ? (T * .6) % 1 : 0 });
    if (u > .08 && u < .92) { const X = x + 24.5 * s, Y = y - k * 6 + sin(T * 3) * 2 * k - 31 * s; for (const d of [-1.8, 1.8]) { for (const [w, col] of [[5.4, '#0B0B0B'], [2.6, '#D9D9D9']]) { c.beginPath(); c.moveTo(X + d * s, Y + 1); c.lineTo(X + (d < 0 ? 2.6 : -1.4) * s, Y - 11 * s); c.lineWidth = w * s; c.strokeStyle = col; c.stroke(); } } }
  }, [.4, 250, 160]],
  /* crouch, silence, gone */
  ['Thunder flash', 'FLASH!', (u, x, y, s, h, far) => {
    const big = far > 100, go = u >= .44, home = seg(u, .88, 1), a = x - far * .56, b = x + far * .28, k = seg(u, .44, .47), X = go ? mix(mix(a, b, k), a, home) : a, Y = y - 12 * s;
    if (!go) { const q = seg(u, .1, .42); for (let i = 0; i < 4; i++) bolt(a - 44 * s, y + 30 - i * 24, a + 44 * s, y + 20 - i * 26, 5, 1.2, 24 * q + 1, i * 9); }
    if (go && home < .1) { const f = 1 - seg(u, .5, .84); if (big && u < .475) box(-10, -10, 340, 220, INK, 0, 0); if (f > .02) for (let i = 0; i < 3; i++) bolt(a - 10, Y + (i - 1) * 20, b - 20, Y + (i - 1) * 9, 12, (i === 1 ? 8 : 3) * f, 34, i * 20); line(a - 20, Y, b, Y, 3 * f + .1); }
    if (u > .47 && u < .52 || !go || u > .475) hero(X, y + (go ? 2 : 6) * s, s, home ? { hood: h, cape: sway(), mood: 'smirk', legs: 'wide' } : go ? { hood: h, cape: [-60, 4], mood: 'focus', legs: [[-6, 10, -20, 20, -34, 33], [6, 10, 22, 18, 22, 36]], L: [-32, -6, -40, 8], R: [32, -12, 42, -8], tilt: .08 } : { hood: h, cape: [-42, 8 + sin(T * 20) * 4], mood: 'focus', legs: [[-6, 10, -20, 20, -32, 31], [6, 10, 24, 14, 20, 32]], L: [-28, 2, -16, 7], R: [16, 6, -8, 6], tilt: .2, head: .1 });
    if (!home) go ? u > .475 && sword(X + 43 * s, y - 8 * s, -.28, s) : sword(a - 12 * s, y + 10 * s, 2.75, s);
  }, [.5, 88, 50]],
  /* chakra cloak, nine tails, one very bad day for the horizon */
  ['Kurama mode', 'BEAST BOMB!', (u, x, y, s, h, far) => {
    const big = far > 100, g = y + 46 * s, z = big ? .94 : .62, rise = seg(u, .14, .34), k = rise * (1 - seg(u, .92, 1)), F = x - far * (big ? .22 : .16), ch = seg(u, .36, .6), fly = seg(u, .62, .71), boom = seg(u, .71, .93), kick = fly > 0 && u < .78 ? -5 * (1 - seg(u, .68, .78)) : 0, sh = ch > .1 && u < .62 ? sin(T * 55) * ch : 0, mx = F + 98 * z, my = g - 66 * z, tx = big ? x + far * .72 : x + far * 1.05, ty = g - 16 * s;
    if (fly === 1 && boom < 1) { c.globalAlpha = 1 - boom * .8; spikes(tx, ty, far * .2, far * 1.9, 22, big ? INK : GREY); c.globalAlpha = 1; }
    const cloak = seg(u, .02, .12); if (k < .98 && u < .5) { const p = []; for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, q = (i % 2 ? .8 : 1 + flick(i) * .3) * cloak * (1 - rise * .5); p.push([x + cos(a) * 44 * q * s, y + (-22 + sin(a) * 66 * q - Math.max(0, -sin(a)) * 12 * q) * s]); } if (cloak > .1 && rise < .7) path(p, 2.2, INK, SOFT); }
    if (k > .01) fox(F + sh + kick, g, z, k, u < .7 ? .25 + ch * .75 : 1 - boom * .8);
    for (let i = 0; i < 6 && u > .14 && u < .36; i++) dust(F - 50 * z + i * 24 * z, g, (T * 1.5 + hash(i)) % 1);
    hero(mix(x, F + 29 * z, k) + sh + kick, mix(y, g - 125 * z, k), mix(s, .5 * z, k), { hood: h, cape: [-46 + sin(T * 6) * 8, mix(24, 12, k)], mood: u > .6 && u < .86 ? 'yell' : u > .86 ? 'smirk' : 'focus', legs: 'wide', ...(u > .58 && u < .86 ? { L: [-28, -4, -15, 6], R: [30, -18, 44, -18], open: [0, 1] } : { cross: 1 }) });
    if (ch > 0 && fly < 1) { if (!fly) for (let i = 0; i < 16; i++) { const a = hash(i) * TAU, q = (T * 1.3 + hash(i + 5)) % 1, d = (1 - q) * 58 * z; disc(mx + cos(a) * d, my + sin(a) * d, 2 + 2 * (1 - q), i % 2 ? INK : PAPER, i % 2 ? 0 : 1.6); } beastBall(mix(mx, tx, fly * fly) + sh, mix(my, ty, fly * fly), 23 * z * ch); }
    if (fly === 1 && boom < 1) { const R = (14 + boom * 46) * (big ? 1 : .6); c.save(); c.beginPath(); c.rect(-50, -50, 500, g + 50); c.clip(); c.globalAlpha = Math.min(1, (1 - boom) * 3); disc(tx, g, R * 1.12, PAPER, 2.6); disc(tx, g, R, INK, 0); c.strokeStyle = PAPER; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(tx, g, R * (.4 + i * .2), Math.PI * (1.1 + flick(i, 8) * .3), Math.PI * (1.5 + flick(i + 4, 8) * .4)); c.stroke(); } c.restore(); c.beginPath(); c.ellipse(tx, g - R * .25, R * 1.7, R * .22, -.06, 0, TAU); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke(); c.globalAlpha = 1; dust(tx, g, boom); }
  }, [.725, 256, 46]],
  /* the eyes open, then the armoured giant stands up around him */
  ['Susanoo', 'SUSANOO!', (u, x, y, s, h, far) => {
    const big = far > 100, g = y + 46 * s, k = seg(u, .28, .5) * (1 - seg(u, .9, 1)), X = mix(x, x - far * .06, k), z = big ? .9 : .72, sw = u < .64 ? 0 : Math.min(1, (u - .64) / .05) * (1 - seg(u, .84, .9)), q = seg(u, .66, .84);
    if (k > .01) { if (u > .64 && u < .84) spikes(X + 120 * z, g - 50 * z, 30 * z, far * 1.4, 14, GREY); titan(X, g, z, k, sw); if (u > .64) { slash(X + 78 * z, g - 70 * z, 84 * z, -.15, q, 26); if (q > .15) for (let i = 0; i < 9; i++) box(X + (110 + hash(i) * 60) * z, g - sin(Math.min(1, q) * Math.PI) * (20 + hash(i + 4) * 70) * z, 6, 6, i % 2 ? INK : PAPER, 0, 1.5); } }
    for (let i = 0; i < 8 && u > .26 && u < .5; i++) { const p = (T * 1.2 + hash(i)) % 1; line(x - far * .5 + hash(i + 3) * far, g - p * 90, x - far * .5 + hash(i + 3) * far, g - p * 90 - 16, 2.4); }
    hero(X, mix(y, g - 34 * z, k) + sin(T * 3) * 2 * k, mix(s, .58 * z, k), { hood: h, cross: 1, cape: [sin(T * 4) * 22, mix(26, 34, k)], mood: sw ? 'yell' : 'focus', legs: k > .5 ? 'stand' : 'wide' });
    const e = seg(u, .02, .07) * (1 - seg(u, .25, .29)); if (e > .02) { const f = far / 150, H = 46 * e * f, cy = big ? 104 : y - 32 * s; c.save(); c.beginPath(); c.rect(x - 400, cy - H, 800, H * 2); c.clip(); c.fillStyle = '#0B0B0B'; c.fillRect(x - 400, cy - H, 800, H * 2); for (let i = 0; i < 12; i++) line(x - 170 * f + flick(i) * 60, cy - 42 * f + i * 7.4 * f, x + 170 * f - flick(i + 20) * 60, cy - 42 * f + i * 7.4 * f, 1, '#4A4A4A'); const open = seg(u, .07, .12); for (const d of [-1, 1]) { tomoeEye(x + d * 66 * f, cy + 10 * f, 23 * f, d, .1 + .9 * open); c.beginPath(); c.roundRect(x + d * 66 * f - 50 * f, cy - 21 * f, 100 * f, 60 * f, 14 * f); c.lineWidth = 2; c.strokeStyle = '#BDBDBD'; c.stroke(); } line(x - 16 * f, cy - 8 * f, x + 16 * f, cy - 8 * f, 2, '#BDBDBD'); c.restore(); for (const d of [-1, 1]) line(x - 200, cy + d * H, x + 200, cy + d * H, 3); }
  }, [.45, 270, 156]],
  ['Zero-gravity coding', 'TAP TAP!', (u, x, y, s, h) => { const f = sin(T * 2.4) * 5; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x, y + 46, 30 + i * 9 + f, 5 + i, 0, 0, TAU); c.globalAlpha = .7 - i * .2; c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); c.globalAlpha = 1; } hero(x, y - 6 + f, s, { hood: h, cape: [-38 + sin(T * 2) * 10, 34], legs: 'lotus', feet: [.1, -.1], mood: 'focus', look: [0, 2], nod: sin(T * 12) * .8, L: typing(0), R: typing(1) }); c.save(); c.translate(x, y + 16 * s + f); c.scale(s * .9, s * .9); laptop(0, 0); c.restore(); for (let i = 0; i < 4; i++) { const q = (T * .5 + i / 4) % 1; c.globalAlpha = 1 - q; say(['{ }', 'if', '01', '=>'][i], x + (i % 2 ? 1 : -1) * (44 + i * 6), y + 10 - q * 62, 13); c.globalAlpha = 1; } }, [.3, 262, 56]]
];
const MOVE_TIME = 4.2; let moveShift = 0, moveSeen = -1, moveClock = 0;


/* ═══════ PANELS for the other pages: <canvas data-move="2" data-hood="ml"> plays one move on a loop ═══════ */
function useCanvas(el, w = 320, h = 200) {
  const W = Math.round(el.clientWidth * Math.min(devicePixelRatio || 1, 2)), H = Math.round(W * h / w); if (!W) return false;
  if (el.width !== W || el.height !== H) { el.width = W; el.height = H; }
  c = el.getContext('2d'); INK = '#0B0B0B'; PAPER = '#fff'; GREY = '#8A8A8A'; MID = tone(INK, 5.4); SOFT = tone(INK, 2.7); LOOK = null;
  c.setTransform(W / w, 0, 0, W / w, 0, 0); c.clearRect(0, 0, w, h); c.lineCap = c.lineJoin = 'round'; c.globalAlpha = 1; return true;
}
function playMove(i, u, x, y, s, hood, far) {
  const m = MOVES[i]; for (let k = 0; k < 20; k++) { const a = k / 20 * TAU + T * .08; c.globalAlpha = .07; path([[160, 100], [160 + cos(a - .08) * 330, 100 + sin(a - .08) * 330], [160 + cos(a + .08) * 330, 100 + sin(a + .08) * 330]], 0, INK, INK); } c.globalAlpha = 1;
  ground(178); c.save(); c.beginPath(); c.rect(0, 0, 320, 200); c.clip(); m[2](u, x, y, s, hood, far); c.restore();
  const [at, bx, by] = m[3], k = (u - at) * MOVE_TIME / 1.15; if (k > 0 && k < 1) burst(m[1], bx, by, k, m[1].length > 9 ? 21 : 25);
}
(function(){
  const all = [...document.querySelectorAll('canvas[data-move]')], btn = document.getElementById('motion'); let raf = 0, last = 0, t = MOVE_TIME * .5;
  const paint = () => all.forEach(el => { const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || !useCanvas(el)) return; T = t; playMove(+el.dataset.move, loop(t, MOVE_TIME), 160, 130, 1, el.dataset.hood || 'ml', 150); });
  const tick = now => { raf = requestAnimationFrame(tick); const dt = Math.min(.05, (now - last) / 1000); if (dt < .014) return; last = now; t += dt; paint(); };
  const play = () => { cancelAnimationFrame(raf); if (all.length && moving() && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } else paint(); };
  if (btn) { btn.hidden = still.matches; btn.addEventListener('click', () => { paused = !paused; btn.textContent = paused ? 'Play motion' : 'Pause motion'; play(); dispatchEvent(new Event('motionchange')); }); }
  still.addEventListener('change', play); document.addEventListener('visibilitychange', play); addEventListener('resize', paint); addEventListener('scroll', () => { if (!moving()) paint(); }, { passive: true });
  play(); if (document.fonts) document.fonts.ready.then(play);
  /* hover or focus a chart mark to read its value */
  const tip = document.createElement('div'); tip.id = 'tip'; tip.hidden = true; document.body.append(tip);
  const show = (e, x, y) => { tip.textContent = e.dataset.tip; tip.hidden = false; tip.style.left = Math.max(6, Math.min(innerWidth - tip.offsetWidth - 6, x + 14)) + 'px'; tip.style.top = Math.max(6, y - tip.offsetHeight - 12) + 'px'; };
  addEventListener('pointermove', ev => { const e = ev.target.closest && ev.target.closest('[data-tip]'); e ? show(e, ev.clientX, ev.clientY) : tip.hidden = true; });
  addEventListener('scroll', () => { tip.hidden = true; }, { passive: true });
})();
