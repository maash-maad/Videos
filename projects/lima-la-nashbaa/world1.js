// Scene 01 — The Desire: the static page (apartment, panoramic window, city at sunset)
// Layers: color (washes, revealed by the arrival field), ink + time (line drawing in stroke order)
import { rng, fbm, n2, hex, mix3, lerp, clamp, ellipse, spline, penStroke, rasterPen, wash, reserve, dab, foliage, rough, TAU } from './engine.js';

export const W = 2400, H = 4200;
export const WIN = [0, 3.4];                                   // ink time window (s)
export const WINDOW = { x0: 300, x1: 2100, y0: 520, y1: 2900, mull: [900, 1500], fw: 26 };
export const SUN = [1430, 2230];
export const MAN = { x: 1080, y: 3400, S: 1180, yaw: .06 };
export const PANE_R = { x0: 1500 + 13, x1: 2100 - 13, y0: 520 + 13, y1: 2900 - 13 };   // the pane that will hold the reflection
export const FLOOR = 3080, ROD = 460;
export const C = {
  skyHi: hex('#cfcba8'), skyMid: hex('#e8cf9e'), skyLow: hex('#e9b56c'), sunHalo: hex('#f0c978'), cloud: hex('#d6a27a'),
  far: hex('#c9b593'), mid: hex('#a8896a'), near: hex('#8a6d55'), haze: hex('#e2cfa8'), violet: hex('#5e5a78'), lit: hex('#f1cf7c'),
  frame: hex('#5b4636'), wall: hex('#d8c9aa'), sill: hex('#cdbb98'), wood: hex('#a9845a'), woodD: hex('#7c5f42'), sunFloor: hex('#ecc372'),
  pot: hex('#9a6a48'), clock: hex('#e2d6bb'),
};
export const LEAF_G = { sun: hex('#c3bd6d'), light: hex('#93a45c'), mid: hex('#6d8349'), dark: hex('#4f6a3c'), deep: hex('#3a5232') };

function cv(w, h, fill) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); if (fill) { x.fillStyle = fill; x.fillRect(0, 0, w, h); } return [c, x]; }
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

// noisy page boundary: everything frays into the paper a little inside the page edge
export function pageMask(x, y) {
  const n = (fbm(x * .004, y * .004, 5, 3) - .5) * 150 + (n2(x * .03, y * .03, 8) - .5) * 36;
  return Math.min(x - 70, W - 70 - x, y - 60, H - 55 - y) + n;
}

export function buildWorld() {
  const [colorC, cx] = cv(W, H, '#fff');
  const [inkC, ik] = cv(W, H), [timeC, tk] = cv(W, H, '#fff');
  tk.globalCompositeOperation = 'darken';
  const R = rng(1201);
  const pen = (pts, o, t0, du) => { const st = penStroke(pts, o); if (st.P.length > 1) rasterPen(ik, tk, st, t0, du, WIN); return st; };
  const { x0, x1, y0, y1, mull, fw } = WINDOW;
  const panes = [x0, ...mull, x1];
  const clipWindow = ctx => { ctx.beginPath(); for (let i = 0; i < panes.length - 1; i++) ctx.rect(panes[i] + fw / 2, y0 + fw / 2, panes[i + 1] - panes[i] - fw, y1 - y0 - fw); ctx.clip(); };
  const dSun = (x, y) => Math.hypot(x - SUN[0], (y - SUN[1]) * 1.2);

  // ================= Sky (inside the window) =================
  cx.save(); clipWindow(cx);
  for (let i = 0; i < 70; i++) {
    const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0 - 300), u = clamp((y - y0) / 1700);
    const col = u > .7 ? C.skyLow : u > .35 ? C.skyMid : C.skyHi, rx = 220 + R() * 360;
    wash(cx, ellipse(x, y, rx, rx * (.25 + R() * .2), 22, R()), col, { a: .1 + .14 * u, j: rx * .16, layers: 3, edge: .1, seed: 100 + i, freq: .006 });
  }
  // halo around the low sun, then the sun itself reserved as paper
  for (let k = 0; k < 4; k++) wash(cx, ellipse(SUN[0], SUN[1], 520 - k * 100, 340 - k * 70, 28, k), C.sunHalo, { a: .12, j: 40, layers: 2, edge: .05, seed: 150 + k, freq: .005 });
  reserve(cx, ellipse(SUN[0], SUN[1], 96, 96, 30), .9, 3, 7);
  // two long clouds: reserved paper with a warm belly
  for (const [x, y, rx] of [[800, 980, 360], [1750, 760, 320], [1200, 1420, 260], [600, 1700, 200]]) {
    const pc = []; for (let k = 0; k < 10; k++) { const a = Math.PI + k / 9 * Math.PI; pc.push([x + Math.cos(a) * rx * (.85 + .3 * R()), y + Math.sin(a) * rx * .22 * (1 + .6 * R())]); }
    reserve(cx, spline(pc, 4, true), .7, 10, x);
    wash(cx, ellipse(x, y + 10, rx * .85, rx * .07, 18), C.cloud, { a: .3, j: 8, edge: .2, seed: x | 0 });
  }
  cx.restore();

  // ================= Skyline (seen through the glass, backlit by the sun) =================
  const B = [];
  const LAY = [
    { n: 11, top: [2280, 2480], hw: [55, 110], col: C.far, mixH: .6, lw: 1.6 },
    { n: 6, top: [2000, 2360], hw: [65, 120], col: C.mid, mixH: .4, lw: 2.0 },
    { n: 4, top: [1700, 2100], hw: [85, 140], col: C.near, mixH: .2, lw: 2.4 },
  ];
  LAY.forEach((L, li) => { for (let i = 0; i < L.n; i++) {
    const x = x0 + 40 + (i + R() * .8) / L.n * (x1 - x0 - 80), hw = lerp(L.hw[0], L.hw[1], R());
    if (li === 2 && Math.abs(x - SUN[0]) < 230) continue;               // keep the sun clear
    if (li === 2 && Math.abs(x - MAN.x) < 120) continue;
    let top = lerp(L.top[0], L.top[1], R()); if (li < 2 && Math.abs(x - SUN[0]) < 200) top = Math.max(top, SUN[1] + 20);
    B.push({ x, hw, top, li, col: mix3(L.col, C.haze, L.mixH), lw: L.lw, step: R() < .35 ? [top + 40 + R() * 80, hw * (.55 + R() * .2)] : null, spire: li > 0 && R() < .18 });
  } });
  cx.save(); clipWindow(cx);
  for (const b of B) {
    const base = 3000, poly = b.step ? [[b.x - b.hw, base], [b.x - b.hw, b.step[0]], [b.x - b.step[1], b.step[0]], [b.x - b.step[1], b.top], [b.x + b.step[1], b.top], [b.x + b.step[1], b.step[0]], [b.x + b.hw, b.step[0]], [b.x + b.hw, base]]
      : [[b.x - b.hw, base], [b.x - b.hw, b.top], [b.x + b.hw, b.top], [b.x + b.hw, base]];
    reserve(cx, poly, .8, 0);
    wash(cx, poly, b.col, { a: .42 + b.li * .06, j: 3, layers: 2, edge: .3, seed: b.x | 0, dx: 3, dy: 2 });
    // backlit: the face toward us is in shade (violet), a thin lit rim on the side facing the sun
    const sunSide = SUN[0] > b.x ? 1 : -1, sw = b.hw * 2;
    wash(cx, poly, mix3(b.col, C.violet, .45), { a: .14 + b.li * .04, j: 3, layers: 1, edge: .2, seed: (b.x | 0) + 3 });
    const rim = [[b.x + sunSide * b.hw, b.top + 6], [b.x + sunSide * (b.hw - sw * .12), b.top + 6], [b.x + sunSide * (b.hw - sw * .12), base], [b.x + sunSide * b.hw, base]];
    reserve(cx, rim, .35, 2, b.x | 0); wash(cx, rim, C.lit, { a: .35, j: 2, layers: 1, edge: .1, seed: (b.x | 0) + 5 });
    // lit windows: a few golden dabs on the nearer blocks
    if (b.li === 2) for (let k = 0; k < 5; k++) { const wx = b.x + (R() - .5) * b.hw * 1.5, wy = b.top + 40 + R() * (2800 - b.top); if (R() < .6) dab(cx, wx, wy, 5 + R() * 5, 0, C.lit, .55, k + (b.x | 0)); }
  }
  // haze at the base of the city (the city recedes into gold)
  for (let i = 0; i < 10; i++) { const x = x0 + R() * (x1 - x0); wash(cx, ellipse(x, 2750 + R() * 120, 380, 90, 20, R()), C.skyMid, { a: .08, j: 30, layers: 2, edge: .05, seed: 300 + i, freq: .006 }); }
  cx.restore();
  // skyline ink: outlines, in order from the sun outward (the light draws the city)
  for (const b of B) {
    const t = .45 + dSun(b.x, b.top) / 2400 + R() * .1, lw = b.lw, wob = lw * .45, sd = b.x | 0;
    const top = b.step ? [[b.x - b.hw, 2900], [b.x - b.hw, b.step[0]], [b.x - b.step[1], b.step[0]], [b.x - b.step[1], b.top], [b.x + b.step[1], b.top], [b.x + b.step[1], b.step[0]], [b.x + b.hw, b.step[0]], [b.x + b.hw, 2900]]
      : [[b.x - b.hw, 2900], [b.x - b.hw, b.top], [b.x + b.hw, b.top], [b.x + b.hw, 2900]];
    ik.save(); ik.globalCompositeOperation = 'destination-out'; ik.beginPath(); ik.rect(b.x - b.step?.[1] + 2 || b.x - b.hw + 2, b.top + 2, (b.step ? b.step[1] : b.hw) * 2 - 4, 1700); if (b.step) { ik.rect(b.x - b.hw + 2, b.step[0] + 2, b.hw * 2 - 4, 1700); } ik.fill(); ik.restore();
    pen(top, { w: lw, wob, seed: sd, over: lw * 2.5, gap: .5, smooth: false }, t, .22);
    if (b.spire) pen([[b.x, b.top], [b.x + 2, b.top - 70 - (b.x % 50)]], { w: lw * .8, wob, seed: sd + 1, over: 2 }, t + .2, .05);
    if (b.li > 0) for (let k = 0; k < 2 + b.li; k++) { const yy = b.top + 50 + k * (90 + (sd % 40)); if (yy > 2860) break; const xx = b.x - b.hw * .6 + (n2(k, sd) * b.hw * .5); pen([[xx, yy], [xx + b.hw * (.4 + n2(sd, k) * .5), yy + 1]], { w: lw * .7, wob, seed: sd + 10 + k, over: 1 }, t + .15 + k * .03, .04); }
  }
  // the sun: a few ink rays, very light
  pen(ellipse(SUN[0], SUN[1], 98, 98, 22).slice(2, 16), { w: 1.4, wob: .8, seed: 77, over: 2, gap: .7 }, .35, .25);

  // ================= Room =================
  // walls (cooler and darker away from the window: the room is lit from behind the man)
  for (const [a, b] of [[0, x0 - 40], [x1 + 40, W]]) {
    const poly = rect(a, 0, b, FLOOR);
    wash(cx, poly, C.wall, { a: .42, j: 18, layers: 3, edge: .15, seed: a + 9 });
    const far = a === 0 ? rect(0, 0, 140, FLOOR) : rect(W - 140, 0, W, FLOOR);
    wash(cx, far, mix3(C.wall, C.violet, .35), { a: .22, j: 40, layers: 2, edge: .05, seed: a + 11, freq: .006 });
  }
  wash(cx, rect(x0 - 40, 0, x1 + 40, y0 - 4), C.wall, { a: .36, j: 18, layers: 3, edge: .12, seed: 21 });
  // golden spill on the walls beside the window
  wash(cx, ellipse(x0 - 90, 1800, 160, 900, 22, 1), C.sunFloor, { a: .18, j: 30, layers: 2, edge: .05, seed: 23, freq: .006 });
  wash(cx, ellipse(x1 + 90, 1800, 160, 900, 22, 2), C.sunFloor, { a: .18, j: 30, layers: 2, edge: .05, seed: 24, freq: .006 });
  // window frame + mullions
  const frameBands = [rect(x0 - fw / 2, y0 - fw / 2, x1 + fw / 2, y0 + fw / 2), rect(x0 - fw / 2, y1 - fw / 2, x1 + fw / 2, y1 + fw / 2), ...panes.map(p => rect(p - fw / 2, y0, p + fw / 2, y1))];
  for (const [i, f] of frameBands.entries()) { reserve(cx, f, .8, 0); wash(cx, f, C.frame, { a: .55, j: 2, layers: 2, edge: .3, seed: 40 + i, dx: 3, dy: 2 }); }
  // sill and low wall under the window
  wash(cx, rect(x0 - 60, y1 + fw / 2, x1 + 60, FLOOR), C.sill, { a: .45, j: 6, layers: 2, edge: .2, seed: 51 });
  wash(cx, rect(x0 - 60, y1 + fw / 2 + 40, x1 + 60, FLOOR), mix3(C.sill, C.violet, .3), { a: .2, j: 8, layers: 2, edge: .1, seed: 52 });
  // floor: warm wood, lighter where the sun falls through each pane
  wash(cx, rect(0, FLOOR, W, H), C.wood, { a: .45, j: 14, layers: 3, edge: .15, seed: 61 });
  wash(cx, rect(0, FLOOR + 220, W, H), C.woodD, { a: .14, j: 30, layers: 2, edge: .05, seed: 62, freq: .005 });
  const VP = [1200, 2200];
  const proj = (x, y) => { const k = (y - VP[1]) / (FLOOR - VP[1]); return [VP[0] + (x - VP[0]) * k, y]; };
  for (let i = 0; i < panes.length - 1; i++) {          // sun patches: each pane casts a parallelogram toward the camera
    const a = panes[i] + fw / 2 + 10, b = panes[i + 1] - fw / 2 - 10, yT = FLOOR + 14, yB = H - 30, k = (yB - VP[1]) / (FLOOR - VP[1]);
    const poly = [[a, yT], [b, yT], [VP[0] + (b - VP[0]) * k * .92, yB], [VP[0] + (a - VP[0]) * k * .92, yB]];
    reserve(cx, poly, .35, 8, i); wash(cx, poly, C.sunFloor, { a: .42, j: 10, layers: 3, edge: .2, seed: 70 + i });
  }
  cx.save(); cx.globalCompositeOperation = 'multiply';
  // ================= Clock (right wall) =================
  wash(cx, ellipse(1200, 250, 96, 96, 26, 1), C.clock, { a: .55, j: 2, layers: 2, edge: .35, seed: 95, dx: 3, dy: 2 });
  cx.restore();

  // ================= Room ink, in stroke order =================
  const lw = 3.2, wob = 1.3;
  // window: outer frame first (the first lines on the page), then mullions
  pen([[x0 - fw / 2, y1 + fw / 2], [x0 - fw / 2, y0 - fw / 2], [x1 + fw / 2, y0 - fw / 2], [x1 + fw / 2, y1 + fw / 2]], { w: lw, wob, seed: 1, over: 8, smooth: false }, .05, .45);
  pen([[x0 + fw / 2, y1 - fw / 2], [x0 + fw / 2, y0 + fw / 2], [x1 - fw / 2, y0 + fw / 2], [x1 - fw / 2, y1 - fw / 2]], { w: lw * .7, wob, seed: 2, over: 6, smooth: false, gap: .6 }, .2, .4);
  pen([[x0 - 60, y1 + fw / 2], [x1 + 60, y1 + fw / 2]], { w: lw, wob, seed: 3, over: 10 }, .3, .25);
  pen([[x0 - 60, y1 + fw / 2 + 22], [x1 + 60, y1 + fw / 2 + 22]], { w: lw * .7, wob, seed: 4, over: 8, gap: .5 }, .36, .25);
  mull.forEach((m, i) => { for (const s of [-1, 1]) pen([[m + s * fw / 2, y0 + fw / 2], [m + s * fw / 2, y1 - fw / 2]], { w: lw * (s < 0 ? .8 : 1), wob, seed: 5 + i * 2 + (s + 1) / 2, over: 5, gap: .5 }, .32 + i * .07, .2); });
  // floor line, wall corners, ceiling line
  pen([[60, FLOOR], [W - 60, FLOOR + 4]], { w: lw, wob, seed: 11, over: 10, gap: .4 }, .7, .5);
  pen([[x0 - 40, 380], [x0 - 40, FLOOR]], { w: lw * .8, wob, seed: 12, over: 6, gap: .5 }, .8, .35);
  pen([[x1 + 40, 380], [x1 + 40, FLOOR]], { w: lw * .8, wob, seed: 13, over: 6, gap: .5 }, .85, .35);
  // curtain rod
  pen([[110, ROD], [W - 110, ROD - 3]], { w: lw * 1.1, wob, seed: 14, over: 10 }, .5, .4);
  for (const x of [110, W - 110]) pen(ellipse(x, ROD, 12, 12, 10), { w: lw * .8, wob: .5, seed: x, over: 1 }, .85, .1);
  // floorboards toward the vanishing point
  for (let i = 0; i < 13; i++) { const xb = -300 + i * 250 + R() * 40, k = (H - 60 - VP[1]) / (FLOOR - VP[1]); const xt = xb; const top = [xt, FLOOR + 6], bot = [VP[0] + (xt - VP[0]) * k, H - 60]; if (bot[0] < 80 || bot[0] > W - 80) continue; pen([top, bot], { w: lw * .6, wob, seed: 20 + i, over: 4, gap: .7 }, 1.4 + Math.abs(i - 6) * .05, .3); }
  for (let i = 0; i < 9; i++) { const y = FLOOR + 60 + i * i * 7 + i * 30, x = 150 + R() * 1900; pen([[x, y], [x + 60 + R() * 80, y + 1]], { w: lw * .45, wob, seed: 40 + i, over: 2 }, 1.6 + i * .04, .05); }
  // clock
  pen(ellipse(1200, 250, 100, 100, 26), { w: lw, wob: .9, seed: 91, over: 6, gap: .3 }, 1.0, .3);
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, r0 = k % 3 ? 82 : 72; pen([[1200 + Math.cos(a) * r0, 250 + Math.sin(a) * r0], [1200 + Math.cos(a) * 90, 250 + Math.sin(a) * 90]], { w: lw * .55, wob: .3, seed: 92 + k, over: 0 }, 1.25 + k * .01, .02); }

  // ================= Page edge: everything frays into the paper =================
  { const [mc, mx] = cv(W, H); mx.fillStyle = '#fff';
    for (let y = 0; y < H; y += 4) for (let x = 0; x < W; x += 4) if (pageMask(x, y) < 0) mx.fillRect(x, y, 4, 4);
    const Rm = rng(31);
    for (let i = 0; i < 26000; i++) { const x = Rm() * W, y = Rm() * H, m = pageMask(x, y); if (m > 0 && m < 80 && Rm() < (1 - m / 80) * .5) dab(mx, x, y, 3 + Rm() * 8, Rm() * TAU, [255, 255, 255], .95, i); }
    cx.globalCompositeOperation = 'source-over'; cx.drawImage(mc, 0, 0);
    ik.save(); ik.globalCompositeOperation = 'destination-out'; ik.drawImage(mc, 0, 0); ik.restore();
    cx.globalCompositeOperation = 'multiply';
    for (let i = 0; i < 7000; i++) { const x = Rm() * W, y = Rm() * H, m = pageMask(x, y); if (m < 0 && m > -70 && Rm() < (1 + m / 70) * .6) { const k = Rm(); dab(cx, x, y, 4 + Rm() * 10, Rm() * TAU, y > FLOOR ? C.wood : k < .5 ? C.wall : C.skyMid, .25 + Rm() * .25, 50000 + i); } }
    cx.globalCompositeOperation = 'source-over';
  }

  // ================= Pack =================
  const [eC, ex] = cv(W, H), [eT, et] = cv(W, H, '#fff');
  const pack = (r, g) => { const out = new Uint8Array(W * H * 4); const A = r.getImageData(0, 0, W, H).data, Bd = g.getImageData(0, 0, W, H).data; for (let i = 0, n = W * H; i < n; i++) { out[i * 4] = A[i * 4 + 3]; out[i * 4 + 1] = Bd[i * 4 + 3]; out[i * 4 + 3] = 255; } return out; };
  const packT = (r, g) => { const out = new Uint8Array(W * H * 4); const A = r.getImageData(0, 0, W, H).data, Bd = g.getImageData(0, 0, W, H).data; for (let i = 0, n = W * H; i < n; i++) { out[i * 4] = A[i * 4]; out[i * 4 + 1] = Bd[i * 4]; out[i * 4 + 3] = 255; } return out; };
  return { W, H, color: colorC, ink: pack(ik, ex), time: packT(tk, et), winA: WIN, winB: [0, 1] };
}
