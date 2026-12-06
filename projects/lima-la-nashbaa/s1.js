// Scene 01 — "كم مرة تمنيت شيئا، وقلت في نفسك: لو امتلكته لسعدت؟" (0 → 7.0 s; the voice starts at 1.2 s)
// Two planes with true parallax: the room (near) and the street far below the window (far).
// The camera starts wide in the room, then flies past the man, out through the glass and down onto the garage with the car —
// ending on exactly the frame that opens scene 02.
import { makeScene, makePage, clamp, lerp, TAU, rng, n2, hex, mix3, INK, PAPER, rgba, rough, ellipse, spline, figure, drawPrims, penStroke, drawPen, eio, eo, ei, seg, rect, C, HERO, stand, V, SW, SH, LEAF_G } from './kit.js';
import { buildStreet, door, myCar, CAM0 } from './street.js';

const DUR = 7.0;
// ---------- near plane: the room ----------
const WIN = { x0: 300, x1: 2100, y0: 520, y1: 2900, mull: [900, 1500], fw: 26 };
const PANES = [[WIN.x0, WIN.mull[0]], [WIN.mull[0], WIN.mull[1]], [WIN.mull[1], WIN.x1]].map(([a, b]) => [a + WIN.fw / 2, WIN.y0 + WIN.fw / 2, b - WIN.fw / 2, WIN.y1 - WIN.fw / 2]);
const FLOOR = 3080, ROD = 460, MAN = { x: 1080, y: 3400, S: 1180 };
const PN = [1700, 2450];                 // where the line of sight to the garage crosses the glass
// ---------- far plane: the city and the street below ----------
const OFF = [1400, 2000];                // scene 02's street, placed in the far page
const FP = [CAM0[0] + OFF[0], CAM0[1] + OFF[1]];   // = scene 02's opening camera centre
const SUNF = [2150, 2230], HOR = 2380;
// ---------- the camera: a dolly in depth ----------
const K_N = .458, DF = 2.2, C_END = 1.75, K_F = CAM0[2] * (DF - C_END) / DF;
const S_G = [540 + K_N * (PN[0] - 1200), 960 + K_N * (PN[1] - 2100)];
const dolly = t => .3 * eio(seg(t, .3, 4.6)) + 1.45 * eio(seg(t, 4.2, 6.9));

const near = makePage({ W: 2400, H: 4200, DUR, seed: 101,
  sources: [{ x: 1700, y: 2700, t: 1.9, v: 1700, R: 5000, sy: 1 }],
  build(P) {
    const { R } = P;
    const { x0, x1, y0, y1, mull, fw } = WIN;
    // walls (the panes stay bare paper: they are cut out and the far plane shows through)
    P.wash(rect(60, 60, x0 - 40, FLOOR), C.wall, { a: .42, j: 18, layers: 3, edge: .15, seed: 9 });
    P.wash(rect(x1 + 40, 60, 2340, FLOOR), C.wall, { a: .42, j: 18, layers: 3, edge: .15, seed: 10 });
    P.wash(rect(x0 - 40, 60, x1 + 40, y0 - 4), C.wall, { a: .36, j: 18, layers: 3, edge: .12, seed: 21 });
    P.wash(ellipse(x0 - 90, 1800, 160, 900, 22, 1), C.lit, { a: .18, j: 30, layers: 2, edge: .05, seed: 23, freq: .006 });
    P.wash(ellipse(x1 + 90, 1800, 160, 900, 22, 2), C.lit, { a: .18, j: 30, layers: 2, edge: .05, seed: 24, freq: .006 });
    const bands = [rect(x0 - fw / 2, y0 - fw / 2, x1 + fw / 2, y0 + fw / 2), rect(x0 - fw / 2, y1 - fw / 2, x1 + fw / 2, y1 + fw / 2), ...[x0, ...mull, x1].map(p => rect(p - fw / 2, y0, p + fw / 2, y1))];
    bands.forEach((f, i) => { P.reserve(f, .8, 0); P.wash(f, C.frame, { a: .55, j: 2, layers: 2, edge: .3, seed: 40 + i, dx: 3, dy: 2 }); });
    P.wash(rect(x0 - 60, y1 + fw / 2, x1 + 60, FLOOR), C.sill, { a: .45, j: 6, layers: 2, edge: .2, seed: 51 });
    P.wash(rect(x0 - 60, y1 + fw / 2 + 40, x1 + 60, FLOOR), mix3(C.sill, C.violet, .3), { a: .2, j: 8, layers: 2, edge: .1, seed: 52 });
    P.wash(rect(60, FLOOR, 2340, 4140), C.wood, { a: .45, j: 14, layers: 3, edge: .15, seed: 61 });
    const VP = [1200, 2200];
    for (let i = 0; i < 3; i++) { const a = PANES[i][0] + 10, b = PANES[i][2] - 10, yT = FLOOR + 14, yB = 4120, k = (yB - VP[1]) / (FLOOR - VP[1]); const poly = [[a, yT], [b, yT], [VP[0] + (b - VP[0]) * k * .92, yB], [VP[0] + (a - VP[0]) * k * .92, yB]]; P.reserve(poly, .35, 8, i); P.wash(poly, C.lit, { a: .42, j: 10, layers: 3, edge: .2, seed: 70 + i }); }
    P.wash(ellipse(1200, 250, 96, 96, 26, 1), hex('#e2d6bb'), { a: .55, j: 2, layers: 2, edge: .35, seed: 95, dx: 3, dy: 2 });
    // ink, in stroke order: the window first, the room after
    const lw = 3.2, wob = 1.3;
    P.pen([[x0 - fw / 2, y1 + fw / 2], [x0 - fw / 2, y0 - fw / 2], [x1 + fw / 2, y0 - fw / 2], [x1 + fw / 2, y1 + fw / 2]], { w: lw, wob, seed: 1, over: 8, smooth: false }, .0, .4);
    P.pen([[x0 + fw / 2, y1 - fw / 2], [x0 + fw / 2, y0 + fw / 2], [x1 - fw / 2, y0 + fw / 2], [x1 - fw / 2, y1 - fw / 2]], { w: lw * .7, wob, seed: 2, over: 6, smooth: false, gap: .6 }, .12, .4);
    P.pen([[x0 - 60, y1 + fw / 2], [x1 + 60, y1 + fw / 2]], { w: lw, wob, seed: 3, over: 10 }, .25, .25);
    P.pen([[x0 - 60, y1 + fw / 2 + 22], [x1 + 60, y1 + fw / 2 + 22]], { w: lw * .7, wob, seed: 4, over: 8, gap: .5 }, .3, .25);
    mull.forEach((m, i) => { for (const s of [-1, 1]) P.pen([[m + s * fw / 2, y0 + fw / 2], [m + s * fw / 2, y1 - fw / 2]], { w: lw * (s < 0 ? .8 : 1), wob, seed: 5 + i * 2 + (s + 1) / 2, over: 5, gap: .5 }, .28 + i * .07, .2); });
    P.pen([[80, FLOOR], [2320, FLOOR + 4]], { w: lw, wob, seed: 11, over: 10, gap: .4 }, .55, .45);
    P.pen([[x0 - 40, 380], [x0 - 40, FLOOR]], { w: lw * .8, wob, seed: 12, over: 6, gap: .5 }, .6, .3);
    P.pen([[x1 + 40, 380], [x1 + 40, FLOOR]], { w: lw * .8, wob, seed: 13, over: 6, gap: .5 }, .62, .3);
    P.pen([[110, ROD], [2290, ROD - 3]], { w: lw * 1.1, wob, seed: 14, over: 10 }, .4, .4);
    for (let i = 0; i < 13; i++) { const xb = -300 + i * 250, k = (4120 - VP[1]) / (FLOOR - VP[1]); const bot = [VP[0] + (xb - VP[0]) * k, 4120]; if (bot[0] < 80 || bot[0] > 2320) continue; P.pen([[xb, FLOOR + 6], bot], { w: lw * .6, wob, seed: 20 + i, over: 4, gap: .7 }, .9 + Math.abs(i - 6) * .04, .3); }
    P.pen(ellipse(1200, 250, 100, 100, 26), { w: lw, wob: .9, seed: 91, over: 6, gap: .3 }, .7, .3);
    for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, r0 = k % 3 ? 82 : 72; P.pen([[1200 + Math.cos(a) * r0, 250 + Math.sin(a) * r0], [1200 + Math.cos(a) * 90, 250 + Math.sin(a) * 90]], { w: lw * .55, wob: .3, seed: 92 + k, over: 0 }, .9 + k * .01, .02); }
  },
});

const far = makePage({ W: 4400, H: 5800, DUR, seed: 102,
  sources: [{ x: SUNF[0], y: SUNF[1], t: 1.35, v: 1500, R: 9000, sy: 1.1 }],
  build(P) {
    const { R, cx, ik } = P;
    // sky at sunset
    for (let i = 0; i < 90; i++) { const x = 200 + R() * 4000, y = 300 + R() * (HOR - 300), u = clamp((y - 300) / (HOR - 300)); const col = u > .7 ? hex('#e9b56c') : u > .35 ? hex('#e8cf9e') : hex('#cfcba8'), rx = 260 + R() * 380; P.wash(ellipse(x, y, rx, rx * (.25 + R() * .2), 22, R()), col, { a: .1 + .14 * u, j: rx * .16, layers: 3, edge: .1, seed: 100 + i, freq: .006 }); }
    for (let k = 0; k < 4; k++) P.wash(ellipse(SUNF[0], SUNF[1], 560 - k * 110, 360 - k * 75, 28, k), hex('#f0c978'), { a: .12, j: 40, layers: 2, edge: .05, seed: 150 + k, freq: .005 });
    P.reserve(ellipse(SUNF[0], SUNF[1], 110, 110, 30), .9, 3, 7);
    for (const [x, y, rx] of [[1300, 900, 420], [3200, 750, 380], [2600, 1350, 300]]) { const pc = []; for (let k = 0; k < 10; k++) { const a = Math.PI + k / 9 * Math.PI; pc.push([x + Math.cos(a) * rx * (.85 + .3 * R()), y + Math.sin(a) * rx * .2 * (1 + .6 * R())]); } P.reserve(spline(pc, 4, true), .7, 10, x); P.wash(ellipse(x, y + 10, rx * .85, rx * .06, 18), hex('#d6a27a'), { a: .3, j: 8, edge: .2, seed: x | 0 }); }
    P.pen(ellipse(SUNF[0], SUNF[1], 112, 112, 22).slice(2, 16), { w: 1.6, wob: .8, seed: 77, over: 2, gap: .7 }, .35, .25);
    // distant skyline on the horizon: small, hazy, backlit
    let x = 120; while (x < 4280) { const w = 70 + R() * 120, top = HOR - 120 - R() * 420, col = mix3(R() < .5 ? hex('#a8896a') : hex('#c9b593'), hex('#e2cfa8'), .35 + R() * .3);
      if (Math.abs(x - SUNF[0]) < 160) { x += 180; continue; }
      const poly = rect(x, top, x + w, HOR + 40); P.reserve(poly, .7, 0); P.wash(poly, col, { a: .45, j: 3, layers: 2, edge: .3, seed: x | 0, dx: 2, dy: 1 }); P.wash(poly, mix3(col, C.violet, .4), { a: .12, j: 3, layers: 1, seed: (x | 0) + 3 });
      P.pen([[x, HOR + 40], [x, top], [x + w, top], [x + w, HOR + 40]], { w: 1.8, wob: .8, seed: x | 0, over: 3, gap: .5, smooth: false }, .45 + Math.abs(x - SUNF[0]) / 3000, .2); x += w + 10 + R() * 40; }
    P.wash(rect(80, HOR - 60, 4320, HOR + 160), hex('#e8cf9e'), { a: .3, seed: 180, j: 40 });
    // the town below, seen from high up: roofs and trees between the horizon and our street
    for (let r = 0; r < 4; r++) for (let i = 0; i < 11; i++) {
      const y = HOR + 220 + r * 230 + R() * 60, xx = 120 + i * 390 + R() * 140, w = 160 + R() * 130 + r * 30, h = 70 + r * 22, col = [C.red, C.brown, hex('#c9a27a'), C.stone][Math.floor(R() * 4)];
      if (y > 3200) continue;
      const roof = [[xx, y], [xx + w * .2, y - h], [xx + w * .8, y - h], [xx + w, y]]; P.reserve(roof, .7, 0); P.wash(roof, mix3(col, hex('#e2cfa8'), .3 - r * .07), { a: .5, seed: (xx + y) | 0, j: 3 });
      P.wash(rect(xx + 6, y, xx + w - 6, y + h * .9), mix3(C.beige, hex('#e2cfa8'), .3), { a: .4, seed: (xx + y + 1) | 0, j: 3 });
      P.pen([...roof, [xx + w, y + h * .9], [xx, y + h * .9], [xx, y]], { w: 1.4 + r * .3, wob: .7, seed: (xx * 3 + y) | 0, over: 2, gap: .5, smooth: false }, .7 + r * .12 + i * .02, .12);
      if (R() < .5) P.dab(xx + w + 30, y + 10, 30 + r * 8, 0, LEAF_G.mid, .5, (xx + y) | 0);
    }
    // neighbours on our street, left and right of the house with the garage
    for (const [a, b, top, col] of [[300, 1080, 3560, C.stone], [1150, 1990, 3420, hex('#d3c2a0')], [3860, 4300, 3500, C.beige]]) {
      P.shape(rect(a, top, b, 4560), col, { a: .42, seed: a, t0: .9, du: .2, w: 2.6 });
      P.shape([[a - 30, top + 4], [(a + b) / 2, top - 220], [b + 30, top + 4]], C.red, { a: .42, seed: a + 1, t0: .95, du: .2, w: 2.6 });
      for (let k = 0; k < 2; k++) P.shape(rect(a + 80 + k * 260, top + 200, a + 220 + k * 260, top + 380), C.cold, { a: .35, seed: a + 5 + k, t0: 1.0, du: .1, w: 2 });
    }
    for (const [a0, a1] of [[80, 1470], [3730, 4320]]) { P.wash(rect(a0, 4560, a1, 4780), C.grass, { a: .3, seed: 190 + a0, j: 12 }); P.wash(rect(a0, 4780, a1, 4860), C.stone, { a: .3, seed: 191 + a0 }); P.wash(rect(a0, 4860, a1, 5160), hex('#8c8a80'), { a: .32, seed: 192 + a0, j: 10 }); }
    for (const i of [0, 1, 2, 3, 12]) P.pen([[140 + i * 330, 5010], [290 + i * 330, 5011]], { w: 3, seed: 193 + i }, 1.0, .05);
    for (const [a0, a1] of [[80, 1470], [3730, 4320]]) { P.pen([[a0, 4860], [a1, 4862]], { w: 2.6, seed: 205 + a0 }, .95, .3); P.pen([[a0, 5160], [a1, 5162]], { w: 2.6, seed: 206 + a0 }, .95, .3); }
    // scene 02's street, exactly
    for (const c of [cx, ik, P.tk]) c.translate(OFF[0], OFF[1]);
    buildStreet(P);
    for (const c of [cx, ik, P.tk]) c.setTransform(1, 0, 0, 1, 0, 0);
  },
});

// ---------- dynamic pieces ----------
function curtain(D, side, t) {
  const { ctx } = D, bo = D.boil(t);
  const outer = side < 0 ? 90 : 2310, inner0 = side < 0 ? 290 : 2110, hem = FLOOR - 26, N = 24;
  const sway = (y, ph) => { const u = (y - ROD) / (hem - ROD); return -side * (Math.pow(u, 1.6) * (26 + 20 * Math.sin(t * 1.3 + ph)) + 14 * Math.sin(t * 2.1 + y * .006 + ph) * u); };
  const inner = [], outerE = []; for (let i = 0; i <= N; i++) { const y = lerp(ROD + 8, hem, i / N); inner.push([inner0 + sway(y, 0), y]); outerE.push([outer + sway(y, 1.3) * .25, y]); }
  const hemPts = []; for (let k = 0; k <= 8; k++) { const u = k / 8; hemPts.push([lerp(inner[N][0], outerE[N][0], u), hem + 14 * Math.sin(u * 9 + t * 1.6) + 8]); }
  const poly = spline([...outerE, ...hemPts.slice().reverse(), ...inner.slice().reverse()], 2, true);
  const col = hex('#8b9260'), cc = clamp((t - 2.6) / .6);
  const prims = [{ k: 'knock', poly, a: .85 }, { k: 'wash', poly, col, a: .55, seed: 600 + side + bo, dx: 3, dy: 2, j: 4 }];
  for (let f = 1; f <= 3; f++) { const pts = []; for (let i = 0; i <= N; i++) { const y = lerp(ROD + 30, hem - 20, i / N); pts.push([lerp(outerE[i][0], inner[i][0], f / 4) + 10 * Math.sin(y * .01 + f * 2 + t * 1.1) * (i / N), y]); } prims.push({ k: 'wash', poly: [...pts, ...pts.slice().reverse().map(([x, y]) => [x - side * 30, y])], col: mix3(col, C.violet, .4), a: .26, seed: 620 + f + bo, j: 6 }); prims.push({ k: 'ink', st: penStroke(pts, { w: 1.8, wob: 1, seed: 660 + f + bo, over: 2, gap: .6 }), alpha: .7 }); }
  prims.push({ k: 'ink', st: penStroke(inner, { w: 3.2, wob: 1.2, seed: 650 + bo, over: 6 }) }, { k: 'ink', st: penStroke(outerE, { w: 2.6, wob: 1.2, seed: 651 + bo, over: 6, gap: .5 }) }, { k: 'ink', st: penStroke(hemPts, { w: 2.8, wob: 1, seed: 652 + bo, over: 4 }) });
  drawPrims(ctx, prims, { color: cc, ink: D.inkP(prims, t, .7, 1.8) });
}
function birds(D, t) {
  for (const [t0, x0, y0, s] of [[2.0, 700, 1500, 2.4], [2.4, 860, 1580, 2], [2.8, 560, 1650, 1.8]]) {
    const u = t - t0; if (u < 0) continue; const x = x0 + u * 380, y = y0 - u * 40 + 14 * Math.sin(u * 2), f = Math.sin(u * 9 + x0) * .5 + .5, w = 26 * s;
    D.line([[x - w, y - 8 * f * s - 4], [x - w * .4, y - 6 * f * s], [x, y + 3], [x + w * .4, y - 6 * f * s], [x + w, y - 8 * f * s - 4]], clamp(u / .3), { w: 2.2 * s, wob: .3, seed: 990 + x0, over: 0, smooth: true });
  }
}

makeScene({ W: 10, H: 10, DUR, custom(t, D) {
  const { ctx } = D;
  const c = dolly(t), w = eio(clamp(c / C_END));
  const zN = K_N / Math.max(.02, 1 - c), zF = K_F * DF / (DF - c);
  const Sf = [lerp(S_G[0], 540, w), lerp(S_G[1], 960, w)];
  const camN = { cx: PN[0] - (Sf[0] - 540) / zN, cy: PN[1] - (Sf[1] - 960) / zN, z: zN, rot: 0 };
  const camF = { cx: FP[0] - (Sf[0] - 540) / zF, cy: FP[1] - (Sf[1] - 960) / zF, z: zF, rot: 0 };
  // far plane
  ctx.drawImage(far.comp(camF, t), 0, 0);
  D.setT(camF);
  birds(D, t);
  ctx.save(); ctx.globalAlpha = eo(seg(t, .9, 1.6)); ctx.translate(OFF[0], OFF[1]); door(0, D); myCar(0, D); ctx.restore();
  // near plane: the room, with the panes cut out so the far plane shows through
  if (c < .94) {
    const g = near.comp(camN, t);
    const sx = x => 540 + zN * (x - camN.cx), sy = y => 960 + zN * (y - camN.cy);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, SW, SH);
    for (const [a, b, e, f] of PANES) ctx.rect(sx(e), sy(b), sx(a) - sx(e), sy(f) - sy(b));
    ctx.clip('evenodd'); ctx.drawImage(g, 0, 0); ctx.restore();
    D.setT(camN);
    // the clock's second hand
    if (t > 1.0) { const s = Math.floor(t + 23), a = s / 60 * TAU - Math.PI / 2; for (const [ang, L, wd] of [[(10 / 12) * TAU - Math.PI / 2 + .1, 52, 3.4], [(2 / 12) * TAU - Math.PI / 2, 76, 2.8], [a, 84, 1.4]]) D.line([[1200, 250], [1200 + Math.cos(ang) * L, 250 + Math.sin(ang) * L]], 1, { w: wd, wob: .2, seed: 900 + L, over: 0 }); }
    // the man at the window: he looks down at the street; on "لو امتلكته" his hand comes to the glass
    const r = eio(seg(t, 3.4, 4.9));
    const pose = stand({ side: .012 * Math.sin(t * .8) - .012 * r, lean: .04 * r, headYaw: .08 * r + .04 * Math.sin(t * .5), nod: lerp(.05, .2, eio(seg(t, 2.4, 4.4))), handR: V(lerp(.2, .17, r), lerp(.44, .74, r), lerp(.02, .36, r)), elbR: V(1, -1, .1) });
    const mc = clamp((t - 2.15) / .5);
    D.shadow(MAN.x, MAN.y + 6, MAN.S * .2, MAN.S * .03, .3 * mc);
    const prims = figure(HERO, pose, { x: MAN.x, y: MAN.y, S: MAN.S, yaw: .06 }, { seed: 70, boil: D.boil(t) });
    drawPrims(ctx, prims, { color: mc, ink: D.inkP(prims, t, .45, 1.6), clip: mc < 1 && mc > 0 ? D.bloom(MAN.x, MAN.y - MAN.S * .55, 700 * eo(mc), 3) : null });
    curtain(D, -1, t); curtain(D, 1, t);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  D.tooth();
} });
