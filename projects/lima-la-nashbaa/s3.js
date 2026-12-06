// Scene 03 — "قال الله تعالى: ﴿ألهاكم التكاثر ۝ حتى زرتم المقابر﴾. تأمل هذه الآيات!"
// film 22.45 → 31.35 (8.9 s). Opens on him alone on the open page, exactly as scene 02 ends.
import { mixPose, makeScene, track, clamp, lerp, TAU, rng, hex, mix3, INK, PAPER, rgba, rough, ellipse, spline, drawPrims, eio, eo, ei, seg, rect, C, HERO, stand, walk, SW, SH, LEAF_G } from './kit.js';
import { wipe } from './wipe.js';

const DUR = 8.9, W = 3000, H = 5200;
const X0 = 1500, Y0 = 4300, S0 = 300, HOR = 1300;
const depthK = y => (y - HOR) / (Y0 - HOR);
const T_SAY = .24, T_TAKA = 1.8, T_MAQ = 3.68, T_TAAM = 6.17;
const GRAVES_Y = 1900;

// path: from his feet up to the horizon, narrowing
const pathAt = y => { const k = depthK(y); return [X0 - (40 + 260 * k), X0 + (40 + 260 * k)]; };
const STOP_Y = 2380;

makeScene({ W, H, DUR, seed: 303,
  sources: [ { x: X0, y: 3400, t: 1.6, v: 2600, R: 5200, sy: 1 }, { x: X0, y: GRAVES_Y, t: 3.9, v: 900, R: 1400, sy: 1.2 } ],
  build(P) {
    const { R } = P;
    // the ground line under him is already on the page (it closed scene 02)
    P.pen([[X0 - 420, Y0 + 6], [X0 + 420, Y0 + 8]], { w: 2.2, seed: 990 }, 0, .001);
    // the path: two edges drawn from his feet toward the horizon
    const L = [], Rr = []; for (let y = Y0 + 300; y >= HOR + 120; y -= 100) { const [a, b] = pathAt(y); L.push([a, y]); Rr.push([b, y]); }
    P.pen(L, { w: 2.6, seed: 11, gap: .3 }, .05, 1.4); P.pen(Rr, { w: 2.6, seed: 12, gap: .3 }, .1, 1.4);
    P.wash([...L, ...Rr.slice().reverse()], C.stone, { a: .35, seed: 13, j: 10 });
    // fields on both sides, fading into the distance
    P.wash(rect(80, HOR + 60, W - 80, H - 80), C.grass, { a: .26, seed: 14, j: 30, layers: 3, edge: .1 });
    P.wash(rect(80, HOR + 60, W - 80, HOR + 700), mix3(C.grass, C.haze, .5), { a: .2, seed: 15, j: 30 });
    P.pen([[160, HOR + 60], [W - 160, HOR + 64]], { w: 2, seed: 16, gap: .5 }, 1.0, .6);
    for (let i = 0; i < 70; i++) { const y = HOR + 200 + R() * (H - HOR - 400), x = 120 + R() * (W - 240), [a, b] = pathAt(y); if (x > a - 40 && x < b + 40) continue; const s = .4 + depthK(y); P.pen([[x, y], [x + 6 * s, y - 26 * s]], { w: 1.4 + s, seed: 100 + i, over: 0 }, 1.2 + (1 - depthK(y)) * .8 + R() * .3, .05); }
    // sky: soft, pale, quiet
    for (let i = 0; i < 30; i++) { const x = 200 + R() * 2600, y = 300 + R() * 950, rx = 260 + R() * 300; P.wash(ellipse(x, y, rx, rx * .3, 20, R()), i % 3 ? C.sky : C.skyW, { a: .12, j: rx * .15, layers: 3, edge: .08, seed: 200 + i, freq: .006 }); }
    // the graves: low, plain stones in a quiet field, with a tree giving shade
    P.wash(rough(ellipse(1500, GRAVES_Y + 40, 760, 230, 30), 50, 3), C.grassD, { a: .2, seed: 300, j: 30, layers: 3, edge: .1 });
    // simple graves, as Muslims bury: a low mound of earth with a small upright stone at its head
    const graves = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) graves.push([1040 + c * 230 + (r % 2) * 90 + (c > 1 ? 120 : 0), -40 + r * 95]);
    graves.filter(([x]) => Math.abs(x - X0) > 170 && Math.abs(x - 1846) > 110).forEach(([x, dy], i) => {
      const y = GRAVES_Y + dy, s = (.55 + depthK(y) * .5) * 1.5, w = 88 * s, h = 22 * s;
      const mound = [...ellipse(x, y - 4 * s, w, h * 2.1, 22).filter(([, py]) => py <= y - 4 * s), ...ellipse(x, y - 4 * s, w, h * .7, 22).filter(([, py]) => py > y - 4 * s)];
      P.shape(mound, C.earth, { a: .55, seed: 310 + i, t0: T_MAQ + .05 + i * .05, du: .25, w: 1.8, closed: false });
      P.wash(ellipse(x - w * .15, y - h * 1.1, w * .6, h * .5, 12), mix3(C.earth, [255, 255, 255], .4), { a: .4, seed: 340 + i }); P.wash(ellipse(x + w * .2, y - h * .2, w * .7, h * .6, 12), mix3(C.earth, C.violet, .35), { a: .25, seed: 350 + i });
      const sx = x - w * .78, sh = 62 * s, sw = 10 * s;
      P.shape([[sx - sw, y - 2], [sx - sw, y - sh], [sx, y - sh - 6 * s], [sx + sw, y - sh], [sx + sw, y - 2]], C.stone, { a: .6, seed: 360 + i, t0: T_MAQ + .2 + i * .05, du: .15, w: 1.6 });
      P.wash(ellipse(x, y + h * .9, w * 1.05, h * .4, 12), C.grassD, { a: .25, seed: 380 + i });
    });
    P.foliage([{ x: 1840, y: 1560, r: 210 }, { x: 1730, y: 1470, r: 160 }, { x: 1950, y: 1450, r: 150 }], { seed: 340, dens: 1.2, scale: 1.2 });
    P.shape([[1828, 1900], [1835, 1620], [1855, 1620], [1864, 1900]], C.woodD, { a: .55, seed: 341, t0: T_MAQ + .2, du: .25, w: 2.2 });
    for (let k = 0; k < 12; k++) { const a = -Math.PI * .95 + k / 11 * Math.PI * 1.1, rr = 270 + R() * 30, xx = 1840 + Math.cos(a) * rr * .9, yy = 1500 + Math.sin(a) * rr * .8; const sc = []; for (let s = 0; s < 6; s++) { const u = -1.1 + s * .44; sc.push([xx + Math.cos(a + u) * 24, yy + Math.sin(a + u) * 18]); } P.pen(sc, { w: 1.6, wob: .8, seed: 350 + k, over: 1, gap: .4 }, T_MAQ + .3 + k * .03, .06); }
  },
  // the camera grows him from the tiny figure that ended scene 02 to a readable size, then follows him up the road
  camera: t => {
    const k = eio(seg(t, 0, 1.6)), z = lerp(.45, .95, k) * lerp(1, 1.42, eio(seg(t, 1.6, 8.4))), y = yAt(t);
    const sy = lerp(1072, 1250, k);
    return { cx: X0 + 120 * eio(seg(t, 8.0, 8.9)), cy: y - (sy - 960) / z, z, rot: 0 };
  },
  draw,
  screen: (t, D) => wipe(D.ctx, seg(t, 8.2, 8.9), 'in'),
});

// ---------- the things he gathered, lining the road; each fades back into the page as he passes ----------
const THINGS = [
  { y: 3900, x: X0 - 400, kind: 'house' }, { y: 3650, x: X0 + 390, kind: 'car' }, { y: 3320, x: X0 - 360, kind: 'coins' }, { y: 3080, x: X0 + 330, kind: 'house' },
  { y: 2800, x: X0 - 300, kind: 'car' }, { y: 2600, x: X0 + 280, kind: 'coins' },
];
function thing(t, D, th, i) {
  const s = (.45 + depthK(th.y) * .75) * 1.15, X = x => th.x + x * s, Y = y => th.y + y * s;
  let parts;
  if (th.kind === 'house') parts = [{ p: [[X(-150), Y(0)], [X(-150), Y(-150)], [X(150), Y(-150)], [X(150), Y(0)]], c: C.beige }, { p: [[X(-180), Y(-145)], [X(0), Y(-280)], [X(180), Y(-145)]], c: C.red }, { p: [[X(-30), Y(0)], [X(-30), Y(-70)], [X(30), Y(-70)], [X(30), Y(0)]], c: C.woodD }];
  else if (th.kind === 'car') parts = [{ p: spline([[-170, 0], [-172, -46], [-120, -62], [-70, -110], [60, -112], [120, -66], [165, -56], [170, 0]].map(([a, b]) => [X(a), Y(b)]), 3, true), c: i % 2 ? C.car2 : C.car }];
  else { parts = []; for (let k = 0; k < 5; k++) parts.push({ p: ellipse(X(-60 + (k % 3) * 60), Y(-14 - Math.floor(k / 3) * 30), 52 * s, 18 * s, 14), c: C.gold }); }
  const t0 = T_TAKA - .1 + i * .18, ink = eo(seg(t, t0, t0 + .5)), col = eo(seg(t, t0 + .35, t0 + .9));
  const passT = manTimeAt(th.y + 80), gone = eio(seg(t, passT - .1, passT + 1.0));
  if (ink <= 0) return;
  if (gone >= 1) return;
  // fading: the drawing lifts off the page; a few dabs drift away
  D.ctx.save(); D.ctx.globalAlpha = 1 - gone;
  D.shadow(th.x, th.y + 6, 190 * s, 20 * s, .35 * col);
  for (const [k, q] of parts.entries()) D.shapeDyn(q.p, q.c, { a: .6, seed: 500 + i * 10 + k, color: col, ink, knock: .55, lines: th.kind === 'car' ? [[[X(-76), Y(-100)], [X(-66), Y(-62)], [X(110), Y(-62)], [X(56), Y(-100)]]] : undefined });
  if (th.kind === 'car') for (const dx of [-110, 110]) D.line(ellipse(X(dx), Y(0), 26 * s, 26 * s, 12), ink, { w: 2.2, seed: 540 + dx + i }, INK, 1);
  D.ctx.restore();
  if (gone > 0) { const R = rng(70 + i); D.ctx.save(); D.ctx.globalCompositeOperation = 'multiply'; for (let k = 0; k < 14; k++) { const a = R() * TAU, r = (40 + R() * 120) * s + gone * 200; D.ctx.fillStyle = rgba(parts[k % parts.length].c, .55 * (1 - gone)); D.ctx.beginPath(); D.ctx.ellipse(th.x + Math.cos(a) * r + gone * 120, th.y - 80 * s + Math.sin(a) * r * .6 - gone * 160, 8 + R() * 8, 5 + R() * 5, a, 0, TAU); D.ctx.fill(); } D.ctx.restore(); }
}

// ---------- him walking away up the road ----------
const WALK0 = .9, WALK1 = 6.2;
const yAt = t => { const u = seg(t, WALK0, WALK1); return lerp(Y0, STOP_Y, u * u * (3 - 2 * u)); };
function manTimeAt(y) { let lo = WALK0, hi = WALK1; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (yAt(m) > y) lo = m; else hi = m; } return (lo + hi) / 2; }
function draw(t, D) {
  THINGS.forEach((th, i) => thing(t, D, th, i));
  const y = yAt(t), S = S0 * (.35 + .65 * depthK(y)) / 1, walking = t > WALK0 && t < WALK1 + .3;
  const ph = (Y0 - y) / 90;
  const uu = seg(t, WALK0, WALK1), amp = clamp(6 * uu * (1 - uu) * 1.3);
  const pose = mixPose(stand({ nod: t > T_TAAM ? .06 * eo(seg(t, T_TAAM, T_TAAM + 1)) : 0 }), walk(ph, { nod: -.02 }), amp);
  D.shadow(X0 + 10, y + 4, S * .18, S * .03, .22);
  D.person(HERO, pose, { x: X0 + Math.sin(ph * .5) * 3, y, S, yaw: 0 }, { color: 1, seed: 70, boil: D.boil(t) });
  // leaves crossing the field in the breeze during "تأمل"
  for (let k = 0; k < 7; k++) { const u = t - (T_MAQ + .5 + k * .55); if (u < 0 || u > 3) continue; const lx = 500 + k * 200 + u * 260, ly = 2050 + k * 60 + Math.sin(u * 3 + k) * 40 - u * 30; D.ctx.save(); D.ctx.globalCompositeOperation = 'multiply'; D.ctx.fillStyle = rgba(k % 2 ? LEAF_G.light : LEAF_G.mid, .7 * (1 - u / 3)); D.ctx.beginPath(); D.ctx.ellipse(lx, ly, 12, 6, u * 4 + k, 0, TAU); D.ctx.fill(); D.ctx.restore(); }
}
