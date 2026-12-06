// Scene 01 — The Desire (7.0 s). VO line 1 starts at 1.2 s.
import { clamp, lerp, TAU, rng, n2, hex, mix3, INK, rgba, rough, ellipse, spline, arrivalField, sampleField, compositor, figure, drawPrims, penStroke, drawPen, R3 } from './engine.js';
import { stand } from './poses.js';
import { MAN as LOOKS } from './look.js';
import { buildWorld, W, H, WINDOW, SUN, MAN, PANE_R, FLOOR, ROD, C } from './world1.js';

const DUR = 7.0;
const q = new URLSearchParams(location.search);
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const eo = t => 1 - Math.pow(1 - clamp(t), 3), ei = t => Math.pow(clamp(t), 3);
const seg = (t, a, b) => clamp((t - a) / (b - a));
const LOOK = LOOKS.A;

const world = buildWorld();
const GW = 480, GH = 270;
const arr = arrivalField(W, H, GW, GH, [
  { x: SUN[0], y: SUN[1], t: 1.35, v: 1250, R: 4200, sy: 1.15 },
  { x: 1200, y: 3000, t: 2.1, v: 1500, R: 3000, sy: 1.2 },
], { amp: 230 });
const INKONLY = !!q.get('inkonly'); if (INKONLY) arr.fill(999);
const T = (x, y) => sampleField(arr, W, H, GW, GH, x, y);
const colorAt = (x, y, t) => clamp((t - T(x, y) - .05) / .5);

const cvs = document.getElementById('c'), ctx = cvs.getContext('2d');
const glc = document.createElement('canvas'); glc.width = 1080; glc.height = 1920;
const comp = compositor(glc, { ...world, arr, gw: GW, gh: GH });
const tooth = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); const im = x.createImageData(512, 512); const R = rng(77);
  for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) { const v = n2(i * .35, j * .35, 3) * .6 + n2(i * .09, j * .09, 5) * .4; const g = 255 - Math.max(0, (v - .55)) * 55 - (R() < .004 ? 25 : 0); const k = (j * 512 + i) * 4; im.data[k] = g; im.data[k + 1] = g * .995; im.data[k + 2] = g * .985; im.data[k + 3] = 255; }
  x.putImageData(im, 0, 0); return c; })();
const toothPat = ctx.createPattern(tooth, 'repeat');
const boilOf = t => Math.floor(t * 12);
function inkProgress(prims, t, t0, t1) { const inks = prims.filter(p => p.k === 'ink'), n = inks.length, u = clamp((t - t0) / (t1 - t0)); const m = new Map(); inks.forEach((p, i) => m.set(p, clamp(u * n - i * .75))); return p => m.get(p) ?? 1; }
const bloomClip = (cx, cy, R, seed) => c2 => { c2.beginPath(); const n = 24; for (let i = 0; i <= n; i++) { const a = i / n * TAU, r = R * (.8 + .4 * n2(Math.cos(a) * 2 + seed, Math.sin(a) * 2, seed)); const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; i ? c2.lineTo(x, y) : c2.moveTo(x, y); } c2.closePath(); };

// ---------- Camera: wide page → slow push toward him and the city → dive into the reflection on the right pane ----------
const CAM0 = { cx: 1200, cy: 2100, z: .458 }, CAM1 = { cx: 1230, cy: 2330, z: .76 }, CAM2 = { cx: 1800, cy: 2140, z: 1.95 };
function camera(t) {
  const a = eio(seg(t, .15, 6.0)), b = eio(seg(t, 4.9, 6.9));
  let cx = lerp(CAM0.cx, CAM1.cx, a), cy = lerp(CAM0.cy, CAM1.cy, a), lz = lerp(Math.log(CAM0.z), Math.log(CAM1.z), a);
  cx = lerp(cx, CAM2.cx, b); cy = lerp(cy, CAM2.cy, b); lz = lerp(lz, Math.log(CAM2.z), b);
  return { cx, cy, z: Math.exp(lz), rot: 0 };
}

// ---------- Curtains: hang from the rod, inner edges breathe with the breeze ----------
function curtain(side, t) {
  const bo = boilOf(t), R = rng(500 + side * 7 + bo);
  const outer = side < 0 ? 90 : W - 90, inner0 = side < 0 ? 290 : W - 290, hem = FLOOR - 26, N = 18;
  const sway = (y, ph) => { const u = (y - ROD) / (hem - ROD); return side * -1 * (Math.pow(u, 1.6) * (26 + 20 * Math.sin(t * 1.3 + ph)) + 14 * Math.sin(t * 2.1 + y * .006 + ph) * u); };
  const inner = [], outerE = [];
  for (let i = 0; i <= N; i++) { const y = lerp(ROD + 8, hem, i / N); inner.push([inner0 + sway(y, 0) + side * 0, y]); outerE.push([outer + sway(y, 1.3) * .25, y]); }
  const hemPts = []; for (let k = 0; k <= 8; k++) { const u = k / 8, x = lerp(inner[N][0], outerE[N][0], u); hemPts.push([x, hem + 14 * Math.sin(u * 9 + t * 1.6) + 8]); }
  const poly = spline([...outerE, ...hemPts.slice().reverse(), ...inner.slice().reverse()], 2, true);
  const col = hex('#8b9260'), shade = mix3(col, C.violet, .4), lw = 3.2;
  const prims = [{ k: 'knock', poly, a: .85 }, { k: 'wash', poly, col, a: .55, seed: 600 + side + bo, dx: 3, dy: 2, j: 4 }];
  // folds: soft shade bands + ink fold lines following the sway
  const folds = []; for (let f = 1; f <= 4; f++) { const u = f / 5; const pts = []; for (let i = 0; i <= N; i++) { const y = lerp(ROD + 30, hem - 20, i / N); pts.push([lerp(outerE[i][0], inner[i][0], u) + 10 * Math.sin(y * .01 + f * 2 + t * 1.1) * (i / N), y]); } folds.push(pts); }
  for (const [i, fp] of folds.entries()) { const band = [...fp, ...fp.slice().reverse().map(([x, y]) => [x + side * -34, y])]; prims.push({ k: 'wash', poly: band, col: shade, a: .26, seed: 620 + i + bo, j: 6 }); }
  // the inner edge catches the sun: a thin golden glaze
  const rim = [...inner, ...inner.slice().reverse().map(([x, y]) => [x + side * 22, y])];
  prims.push({ k: 'wash', poly: rim, col: C.lit, a: .4, seed: 640 + bo, j: 4 });
  prims.push({ k: 'ink', st: penStroke(inner, { w: lw, wob: 1.2, seed: 650 + bo, over: 6 }) });
  prims.push({ k: 'ink', st: penStroke(outerE, { w: lw * .8, wob: 1.2, seed: 651 + bo, over: 6, gap: .5 }) });
  prims.push({ k: 'ink', st: penStroke(hemPts, { w: lw * .9, wob: 1, seed: 652 + bo, over: 4 }) });
  for (const [i, fp] of folds.entries()) prims.push({ k: 'ink', st: penStroke(fp.slice(i % 2, N - (i % 3)), { w: lw * .55, wob: 1, seed: 660 + i + bo, over: 2, gap: .6 }), alpha: .7 });
  // rings on the rod
  for (let k = 0; k <= 4; k++) { const x = lerp(outer, inner0, k / 4); prims.push({ k: 'ink', st: penStroke(ellipse(x, ROD + 6, 11, 14, 8), { w: lw * .6, wob: .4, seed: 680 + k, over: 1 }) }); }
  return { prims, cx: lerp(outer, inner0, .5), cy: (ROD + hem) / 2 };
}

// ---------- The breeze, drawn: ink curls that draw on and erase from the tail ----------
const CURLS = [[2.2, 320, 1500, 1], [3.0, 2080, 1200, -1], [3.9, 300, 2300, 1]];
function curls(t) {
  for (const [t0, x, y, dir] of CURLS) {
    const u = (t - t0) / 1.2; if (u <= 0 || u >= 1) continue;
    const pts = []; for (let i = 0; i <= 26; i++) { const s = i / 26; const r = s < .62 ? 0 : (s - .62) / .38; const a = r * 5.2; pts.push([x + dir * (s * 260 + Math.sin(a) * 34 * r), y - Math.sin(s * 3) * 18 - (1 - Math.cos(a)) * 34 * r]); }
    const st = penStroke(pts, { w: 2.2, wob: .8, seed: (x | 0) + boilOf(t), over: 0 });
    drawPen(ctx, st, eo(u * 1.6), INK, .75, ei(clamp((u - .45) / .55)));
  }
}

// ---------- Far birds crossing the sunset sky ----------
const BIRDS = [[2.2, 520, 1250, 1], [2.6, 640, 1310, .8], [3.0, 440, 1350, .7]];
function birds(t) {
  ctx.save(); ctx.beginPath(); ctx.rect(WINDOW.x0 + 13, WINDOW.y0 + 13, WINDOW.x1 - WINDOW.x0 - 26, WINDOW.y1 - WINDOW.y0 - 26); ctx.clip();
  for (const [t0, x0, y0, s] of BIRDS) {
    const u = t - t0; if (u < 0) continue;
    const x = x0 + u * 160, y = y0 - u * 22 + 8 * Math.sin(u * 2), f = Math.sin(u * 9 + x0) * .5 + .5, w = 26 * s;
    const st = penStroke([[x - w, y - 8 * f - 4], [x - w * .4, y - 6 * f], [x, y + 3], [x + w * .4, y - 6 * f], [x + w, y - 8 * f - 4]], { w: 2.2 * s, wob: .3, seed: 990 + x0, over: 0, smooth: true });
    drawPen(ctx, st, clamp(u / .3), INK, .8 * clamp((T(x, y) < t) ? 1 : .6));
  }
  ctx.restore();
}

// ---------- The reflection on the right pane: the garage he will soon own, drawn faintly on the glass ----------
const REF = (() => {
  const x0 = 1570, x1 = 2030, yT = 1700, yB = 2520, St = [];
  const add = (pts, o, t0, d) => St.push({ st: penStroke(pts, { w: 2.4, wob: 1, over: 4, ...o }), t0, d });
  add([[x0, yB], [x0, yT], [x1, yT], [x1, yB]], { seed: 801, smooth: false }, 4.2, .55);
  add([[x0 - 30, yT - 26], [x1 + 30, yT - 26]], { seed: 802, w: 2 }, 4.5, .3);
  for (let i = 1; i <= 7; i++) { const y = lerp(yT, yT + (yB - yT) * .45, i / 7); add([[x0 + 6, y], [x1 - 6, y + 2]], { seed: 810 + i, w: 1.6, gap: .5 }, 4.5 + i * .05, .2); }
  const sx = (x1 - x0) / 440, cxm = (x0 + x1) / 2, by = yB - 20;
  const car = [[-210, 0], [-212, -52], [-160, -70], [-95, -118], [50, -122], [120, -76], [190, -64], [196, 0]].map(([x, y]) => [cxm + x * sx * .98, by + y * sx]);
  add(car, { seed: 830, w: 2.6 }, 4.9, .55);
  add(ellipse(cxm - 140 * sx, by, 30, 30, 14), { seed: 831, w: 2.2 }, 5.3, .15);
  add(ellipse(cxm + 130 * sx, by, 30, 30, 14), { seed: 832, w: 2.2 }, 5.35, .15);
  add([[cxm - 75 * sx, by - 110 * sx], [cxm - 65 * sx, by - 72 * sx], [cxm + 100 * sx, by - 72 * sx], [cxm + 45 * sx, by - 110 * sx]], { seed: 833, w: 1.6, smooth: false }, 5.4, .2);
  add([[x0 - 50, yB + 15], [x1 + 50, yB + 17]], { seed: 834, w: 2 }, 5.1, .3);
  return { x0, x1, yT, yB, St, car };
})();
function reflection(t, cam) {
  const P = PANE_R, k = seg(t, 3.9, 5.2);
  if (k <= 0) return;
  // glass sheen: the city behind softens and the reflection is drawn over it
  ctx.save(); ctx.beginPath(); ctx.rect(P.x0, P.y0, P.x1 - P.x0, P.y1 - P.y0); ctx.clip();
  ctx.fillStyle = rgba([243, 236, 220], .42 * eio(k)); ctx.fillRect(P.x0, P.y0, P.x1 - P.x0, P.y1 - P.y0);
  ctx.restore();
  // the reflection takes over: the rest of the page drains back to paper around it
  const take = eio(seg(t, 5.9, 6.95));
  if (take > 0) {
    ctx.save(); ctx.beginPath(); ctx.rect(-500, -500, W + 1000, H + 1000);
    const hole = rough(ellipse((REF.x0 + REF.x1) / 2, (REF.yT + REF.yB) / 2 + 10, 330 + 260 * take, 520 + 500 * take, 26), 40, 5);
    hole.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
    ctx.fillStyle = rgba([245, 238, 222], .97 * take); ctx.fill('evenodd');
    ctx.fillStyle = rgba([245, 238, 222], .9 * take); ctx.beginPath(); hole.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  const ca = seg(t, 4.9, 6.1);
  if (ca > 0) {
    const mid = REF.yT + (REF.yB - REF.yT) * .42;
    drawPrims(ctx, [
      { k: 'wash', poly: [[REF.x0, REF.yT], [REF.x1, REF.yT], [REF.x1, REF.yB], [REF.x0, REF.yB]], col: hex('#c2bea0'), a: .25 + .1 * take, seed: 850, j: 6 },
      { k: 'wash', poly: [[REF.x0, REF.yT], [REF.x1, REF.yT], [REF.x1, mid], [REF.x0, mid]], col: C.sill, a: .45 + .2 * take, seed: 851, j: 6 },
      { k: 'wash', poly: [[REF.x0 + 10, mid + 4], [REF.x1 - 10, mid + 4], [REF.x1 - 10, REF.yB], [REF.x0 + 10, REF.yB]], col: C.lit, a: .14 + .08 * take, seed: 853, j: 10 },
      { k: 'wash', poly: spline(REF.car, 3, true), col: hex('#6f7f55'), a: .5 + .2 * take, seed: 852, j: 3 },
    ], { color: ca, clip: bloomClip(1800, 2250, 700 * eo(ca), 4) });
  }
  for (const s of REF.St) drawPen(ctx, s.st, eo(seg(t, s.t0, s.t0 + s.d)), INK, .55 + .4 * take);
  // two diagonal glints say "glass"
  for (const [i, o] of [[0, 0], [1, 80]].entries()) drawPen(ctx, penStroke([[P.x0 + 40 + o, P.y0 + 900 + o], [P.x0 + 260 + o, P.y0 + 650 + o]], { w: 1.6, wob: .6, seed: 870 + i, over: 0 }), eo(seg(t, 4.1 + i * .15, 4.5 + i * .15)), INK, .4 * (1 - take));
}

// ---------- Clock: second hand ticks every second ----------
function clockHand(t, col) {
  const s = Math.floor(t + 23), a = s / 60 * TAU - Math.PI / 2, b = (10 / 12) * TAU - Math.PI / 2 + .1, c = (2 / 12) * TAU - Math.PI / 2;
  if (t < 1.3) return;
  for (const [ang, L, w] of [[b, 52, 3.4], [c, 76, 2.8], [a, 84, 1.4]]) drawPen(ctx, penStroke([[1200, 250], [1200 + Math.cos(ang) * L, 250 + Math.sin(ang) * L]], { w, wob: .2, seed: 900 + L, over: 0 }), 1, INK, .9);
}

// ---------- The man: still, back to us, a slow breath and a small weight shift ----------
function manPrims(t) {
  // desire: on "لو امتلكته…" he lifts his head toward the sun and lays his right hand on the glass
  const r = eio(seg(t, 3.3, 4.9)), V = R3.V;
  const hand = V(lerp(.2, .17, r), lerp(.44, .74, r), lerp(.02, .36, r));
  const pose = stand({ side: .012 * Math.sin(t * .8) - .012 * r, lean: .03 * r, headYaw: lerp(-.04 + .05 * Math.sin(t * .5), .1, r), nod: lerp(-.03, .07, eio(seg(t, 2.6, 4.4))), handR: hand, elbR: V(1, -1, .1) });
  return figure(LOOK, pose, { x: MAN.x, y: MAN.y, S: MAN.S, yaw: MAN.yaw }, { seed: 70, boil: boilOf(t) });
}
function manShadow(a) {   // the low sun throws his shadow toward us across the floor
  if (a <= 0) return;
  const x = MAN.x, y = MAN.y, poly = rough([[x - 95, y - 6], [x + 95, y - 6], [x + 210, y + 700], [x + 30, y + 760], [x - 150, y + 700]], 14, 3);
  drawPrims(ctx, [{ k: 'wash', poly, col: mix3(C.woodD, C.violet, .5), a: .2 * a, seed: 960, j: 14, layers: 3 }], {});
}

window.DUR = DUR;
window.render = t => {
  const cam = INKONLY ? { cx: 1200, cy: 2150, z: .5, rot: 0 } : camera(t);
  comp(cam, t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(glc, 0, 0);
  ctx.setTransform(cam.z, 0, 0, cam.z, 540 - cam.z * cam.cx, 960 - cam.z * cam.cy);
  clockHand(t);
  const mc = colorAt(MAN.x, MAN.y - MAN.S * .5, t);
  manShadow(mc);
  const mp = manPrims(t);
  drawPrims(ctx, mp, { color: mc, ink: inkProgress(mp, t, .55, 1.7), clip: mc < 1 ? bloomClip(MAN.x, MAN.y - MAN.S * .55, 640 * eo(mc), 3) : null });
  for (const side of [-1, 1]) { const c = curtain(side, t), cc = colorAt(c.cx, c.cy, t); drawPrims(ctx, c.prims, { color: cc, ink: inkProgress(c.prims, t, .9 + (side > 0 ? .15 : 0), 2.0), clip: cc < 1 ? bloomClip(c.cx, c.cy, 900 * eo(cc), 5 + side) : null }); }
  birds(t);
  curls(t);
  if (!INKONLY) reflection(t, cam);
  // paper grain over everything
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = toothPat; const z = cam.z * .8;
  ctx.setTransform(z, 0, 0, z, 540 - cam.z * cam.cx, 960 - cam.z * cam.cy); ctx.fillRect((cam.cx - 700 / cam.z) / .8, (cam.cy - 1100 / cam.z) / .8, 1400 / z, 2200 / z); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
};
window.READY = true;
