// Scene 02 — "ثم امتلكته… فلم تلبث أن رغبت في شيء آخر… بيت أكبر، وسيارة أفضل، ومال أكثر… لكن، لماذا لا نشبع؟"
// film 7.00 → 22.45 (15.45 s). Opens on the garage sketch exactly where scene 01 left it.
import { mixPose, makeScene, track, clamp, lerp, TAU, rng, hex, mix3, INK, PAPER, rgba, rough, ellipse, spline, penStroke, drawPen, drawPrims, eio, eo, ei, seg, rect, C, HERO, stand, walk, V, SW, SH } from './kit.js';

const DUR = 15.45, W = 3000, H = 4200;
// the garage, identical to scene 01's reflection
import { G, sx, cxm, by, CAR, CARWIN, STREET, DRIVE, CAM0, buildStreet, door, myCar } from './street.js';
const MAN0 = { x: 2215, y: 2790 }, MAN_END = { x: 1250, y: 2790 }, MS = 300;

// local time marks (film − 7.0)
const T_OWN = 0, T_WANT = 1.24, T_HOUSE = 4.25, T_CAR = 5.75, T_MONEY = 7.4, T_SEEM = 8.9, T_WHY = 13.2;

const scene = makeScene({ W, H, DUR, seed: 202,
  sources: [ { x: cxm, y: 2250, t: -9, v: 1e5, R: 1e5 } ],
  build(P) { buildStreet(P); },
  camera: (() => { const tr = track([
    [0, CAM0[0], CAM0[1], CAM0[2]], [1.0, 1880, 2580, 1.18], [2.2, 1950, 2560, 1.0], [3.9, 1900, 2560, .9], [5.4, 1520, 1720, .6], [8.9, 1520, 1700, .6], [12.6, 1260, 1900, .6], [15.2, MAN_END.x, MAN_END.y - 112 / .45, .45],
  ]); return t => { const c = tr(t), hw = 540 / c.z, hh = 960 / c.z, m = 90; c.cx = Math.min(Math.max(c.cx, m + hw), W - m - hw); c.cy = Math.min(Math.max(c.cy, m + hh), H - m - hh); return c; }; })(),
  draw,
});

// ---------- the newer car gliding past on the street ----------
const CAR2 = [[-330, 0], [-336, -60], [-250, -84], [-150, -150], [120, -156], [230, -92], [320, -78], [330, 0]];
function newCar(t, D) {
  const u = seg(t, 1.25, 4.3); if (u <= 0 || u >= 1) return;
  const K = 1.3, x = lerp(-600, 3000, ss2(u)), y = STREET + 170, poly = spline(CAR2.map(([a, b]) => [x + a * K, y + b * K]), 3, true);
  D.shadow(x, y + 8, 470, 32, .28);
  D.shapeDyn(poly, C.car2, { a: .68, seed: 870 + D.boil(t), shade: poly.filter(([, py]) => py > y - 40), lines: [[[x - 156, y - 182], [x - 143, y - 117], [x + 221, y - 117], [x + 136, y - 182]]] });
  for (const dx of [-286, 273]) D.line(ellipse(x + dx, y, 56, 56, 16), 1, { w: 2.8, seed: 880 + dx }, INK, 1);
}
const ss2 = u => u * u * (3 - 2 * u);

// ---------- what he wants next, drawn in the open page and always ahead of him ----------
const WANTS = [
  { t: T_HOUSE, x: 1420, y: 760, kind: 'house', sc: .9, look: [.45, -.42] },
  { t: T_CAR, x: 760, y: 1080, kind: 'car', sc: 1.0, look: [.75, -.3] },
  { t: T_MONEY, x: 2040, y: 1060, kind: 'money', sc: 1.1, look: [.05, -.38] },
];
function wantPolys(w, ox, oy) {
  const k = w.sc ?? 1, X = x => w.x + x * k + ox, Y = y => w.y + y * k + oy;
  if (w.kind === 'house') return [   // a villa: two white storeys, flat roofs, wide glass, columns, a pool and palms
    { poly: [[X(-470), Y(170)], [X(-470), Y(-60)], [X(470), Y(-60)], [X(470), Y(170)]], col: hex('#f1ead8'), shade: [[X(300), Y(170)], [X(300), Y(-60)], [X(470), Y(-60)], [X(470), Y(170)]] },
    { poly: [[X(-520), Y(-60)], [X(520), Y(-60)], [X(520), Y(-90)], [X(-520), Y(-90)]], col: hex('#cfc4ae') },
    { poly: [[X(-300), Y(-90)], [X(-300), Y(-270)], [X(330), Y(-270)], [X(330), Y(-90)]], col: hex('#f4eee0'), shade: [[X(200), Y(-90)], [X(200), Y(-270)], [X(330), Y(-270)], [X(330), Y(-90)]] },
    { poly: [[X(-350), Y(-270)], [X(380), Y(-270)], [X(380), Y(-300)], [X(-350), Y(-300)]], col: hex('#cfc4ae') },
    { poly: [[X(-260), Y(-120)], [X(280), Y(-120)], [X(280), Y(-240)], [X(-260), Y(-240)]], col: hex('#9fbdcc') },
    { poly: [[X(-420), Y(140)], [X(-140), Y(140)], [X(-140), Y(-30)], [X(-420), Y(-30)]], col: hex('#9fbdcc') },
    { poly: [[X(60), Y(140)], [X(420), Y(140)], [X(420), Y(-30)], [X(60), Y(-30)]], col: hex('#9fbdcc') },
    { poly: [[X(-80), Y(170)], [X(-80), Y(0)], [X(20), Y(0)], [X(20), Y(170)]], col: C.woodD },
    { poly: [[X(-130), Y(170)], [X(-112), Y(170)], [X(-112), Y(-60)], [X(-130), Y(-60)]], col: hex('#e9e1cc') },
    { poly: [[X(40), Y(170)], [X(58), Y(170)], [X(58), Y(-60)], [X(40), Y(-60)]], col: hex('#e9e1cc') },
    { poly: [[X(-520), Y(170)], [X(560), Y(170)], [X(620), Y(240)], [X(-580), Y(240)]], col: hex('#cfc4ae') },
    { poly: [[X(180), Y(190)], [X(520), Y(190)], [X(560), Y(232)], [X(150), Y(232)]], col: hex('#7fb6c8') },
    { poly: [[X(-560), Y(180)], [X(-548), Y(-120)], [X(-534), Y(-120)], [X(-540), Y(180)]], col: C.woodD },
    { poly: spline([[X(-541), Y(-120)], [X(-640), Y(-150)], [X(-560), Y(-140)], [X(-540), Y(-190)], [X(-520), Y(-140)], [X(-440), Y(-150)]], 3, true), col: hex('#6d8349') },
    { poly: [[X(560), Y(180)], [X(572), Y(-80)], [X(586), Y(-80)], [X(580), Y(180)]], col: C.woodD },
    { poly: spline([[X(579), Y(-80)], [X(480), Y(-110)], [X(560), Y(-100)], [X(580), Y(-150)], [X(600), Y(-100)], [X(680), Y(-110)]], 3, true), col: hex('#6d8349') },
  ];
  if (w.kind === 'car') return [{ poly: spline(CAR2.map(([a, b]) => [X(a * .8), Y(b * .8)]), 3, true), col: C.car2, lines: [[[X(-96), Y(-112)], [X(-88), Y(-72)], [X(136), Y(-72)], [X(84), Y(-112)]]] }];
  const out = [];
  for (let i = 0; i < 3; i++) out.push({ poly: [[X(-150 + i * 18), Y(40 - i * 34)], [X(150 + i * 18), Y(40 - i * 34)], [X(150 + i * 18), Y(-30 - i * 34)], [X(-150 + i * 18), Y(-30 - i * 34)]], col: hex('#8fa06a') });
  for (let i = 0; i < 4; i++) out.push({ poly: ellipse(X(230 + (i % 2) * 20), Y(20 - i * 26), 70, 22, 16), col: C.gold });
  return out;
}
// soft mist around each wish, like smoke: pale puffs that drift and breathe, and a few curling wisps
function mist(D, x, y, rx, ry, t, seed, a) {
  const { ctx } = D, R = rng(seed);
  for (let k = 0; k < 16; k++) {
    const ang = R() * TAU, d = .35 + R() * .6, px = x + Math.cos(ang) * rx * d + Math.sin(t * .6 + k) * 18, py = y + Math.sin(ang) * ry * d + Math.cos(t * .5 + k) * 10 - t * 4;
    const r = (.35 + R() * .35) * rx * (1 + .05 * Math.sin(t * 1.1 + k));
    ctx.save(); ctx.translate(px, py); ctx.scale(1, .55);
    let g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(250,247,240,${.7 * a})`); g.addColorStop(.6, `rgba(246,242,233,${.3 * a})`); g.addColorStop(1, 'rgba(246,242,233,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'multiply'; g = ctx.createRadialGradient(r * .15, r * .3, 0, r * .15, r * .3, r * .9); g.addColorStop(0, `rgba(196,190,178,${.42 * a})`); g.addColorStop(1, 'rgba(205,199,186,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(r * .15, r * .3, r * .9, 0, TAU); ctx.fill(); ctx.restore();
  }
  for (let k = 0; k < 4; k++) { const sx0 = x - rx + R() * rx * 2, sy0 = y + ry * (.2 + R() * .5), pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push([sx0 + Math.sin(u * 5 + t * .9 + k) * 30, sy0 - u * ry * 1.1 - t * 6]); } D.line(pts, 1, { w: 1.8, wob: .6, seed: seed + k, over: 0 }, INK, .32 * a); }
}
function wants(t, D) {
  const away = t > T_SEEM ? (t - T_SEEM) : 0;
  for (const [i, w] of WANTS.entries()) {
    if (t < w.t) continue;
    const ink = eo(seg(t, w.t, w.t + .7)), col = eo(seg(t, w.t + .45, w.t + 1.1));
    const ox = -away * (55 + i * 12) + 10 * Math.sin(t * 1.3 + i), oy = -away * (18 + i * 6) + 8 * Math.sin(t * 1.7 + i * 2);
    const fade = eio(seg(t, T_WHY + .2, T_WHY + 1.6));
    const parts = wantPolys(w, ox, oy);
    mist(D, w.x + ox, w.y + oy - 40 * w.sc, 520 * w.sc, 300 * w.sc, t, 300 + i * 17, eo(seg(t, w.t - .2, w.t + .9)) * (1 - fade));
    for (const p of parts) D.shapeDyn(p.poly, p.col, { a: .62, seed: 900 + i * 10 + parts.indexOf(p) + (t > 5 ? D.boil(t) % 3 : 0), color: col, ink, shade: p.shade, lines: p.lines, knock: .95 });
    if (w.kind === 'car') for (const dx of [-176, 168]) D.line(ellipse(w.x + dx * w.sc + ox, w.y + oy, 34 * w.sc, 34 * w.sc, 14), ink, { w: 2.4, seed: 960 + dx }, INK, 1);
    if (fade > 0) { // they lift off the page as dabs and are gone
      const R = rng(40 + i), b = rough(ellipse(w.x + ox, w.y + oy - 60, 420, 360, 22), 60, 7 + i);
      D.drain(b, fade);
      for (let k = 0; k < 26; k++) { const a = R() * TAU, r = 120 + R() * 300 + fade * 380; const dx = w.x + ox + Math.cos(a) * r - fade * 160, dy = w.y + oy + Math.sin(a) * r * .7 - fade * 200; D.ctx.globalAlpha = (1 - fade) * .7; D.ctx.save(); D.ctx.globalCompositeOperation = 'multiply'; D.ctx.fillStyle = rgba(parts[k % parts.length].col, .6); D.ctx.beginPath(); D.ctx.ellipse(dx, dy, 9 + R() * 12, 6 + R() * 8, a, 0, TAU); D.ctx.fill(); D.ctx.restore(); D.ctx.globalAlpha = 1; }
    }
  }
}

// ---------- him ----------
const WALK0 = 9.0, WALK1 = 12.9;
function manState(t) {
  const look = clamp(seg(t, 1.35, 3.4));            // head follows the passing car (camera-facing: yaw π)
  if (t < WALK0 - .4) {
    const own = eio(seg(t, .5, 1.1)) * (1 - eio(seg(t, 1.6, 2.3)));
    let hy = lerp(.55, -.65, ss2(look)) * (t > 1.2 ? 1 : 0) + (t < 1.2 ? .1 : 0) + own * .3, nd = -.02 + own * .12;
    // looking up at each wish as it is named
    for (const w of WANTS) { const k = eio(seg(t, w.t - .1, w.t + .5)); hy = lerp(hy, w.look[0], k); nd = lerp(nd, w.look[1], k); }
    const pose = stand({ headYaw: hy, nod: nd, side: .01 * Math.sin(t), handR: V(lerp(.17, .34, own), lerp(.44, .5, own), lerp(.02, .12, own)), elbR: V(1, -1, 0) });
    return { pose, place: { x: MAN0.x, y: MAN0.y, S: MS, yaw: Math.PI } };
  }
  const turn = eio(seg(t, WALK0 - .4, WALK0 + .2));
  // he sets off, walks, and slows to a stop: the legs follow the distance he covers, never faster
  const d = MAN0.x - MAN_END.x, u = seg(t, WALK0, WALK1), x = MAN0.x - d * u * u * (3 - 2 * u);
  const ph = (MAN0.x - x) / MS * 7, amp = clamp(6 * u * (1 - u) * 1.3);
  let pose = mixPose(stand({}), walk(ph, { headYaw: -.1, nod: -.05 }), amp);
  const toAway = eio(seg(t, T_WHY + .4, T_WHY + 1.4));       // at "لماذا لا نشبع؟" he stops and turns his back to us, facing the empty page
  let yaw = lerp(Math.PI, -Math.PI / 2, turn);
  yaw = lerp(yaw, 0, toAway);
  if (toAway > 0) pose = stand({ nod: .04 * toAway, headYaw: 0 });
  return { pose, place: { x, y: MAN0.y, S: MS, yaw } };
}

function draw(t, D) {
  const { ctx } = D;
  door(t, D);
  myCar(t, D);
  const m = manState(t);
  D.shadow(m.place.x + 20, m.place.y + 4, MS * .2, MS * .035, .3);
  D.person(HERO, m.pose, m.place, { t, t0: .35, t1: 1.3, color: eo(seg(t, .7, 1.5)), seed: 70, boil: D.boil(t) });
  wants(t, D);
  newCar(t, D);
  // ending: the page drains back to paper around him, leaving him alone on the open page
  const e = eio(seg(t, T_WHY + .3, DUR - .2));
  if (e > 0) {
    ctx.save(); ctx.fillStyle = rgba(PAPER, .99 * e); ctx.fillRect(-200, -200, W + 400, H + 400); ctx.restore();
    // around him only a faint ground line remains
    D.line([[m.place.x - 420, m.place.y + 6], [m.place.x + 420, m.place.y + 8]], eo(seg(t, T_WHY + .9, T_WHY + 1.6)), { w: 2.2, seed: 990 }, INK, .7);
    // redraw him on top so the paper never dims him
    D.person(HERO, m.pose, m.place, { color: 1, seed: 70, boil: D.boil(t) });
  }
}
