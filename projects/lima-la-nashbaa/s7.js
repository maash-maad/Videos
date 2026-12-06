// Scene 07 — "تستيقظ كل يوم وأنت تنظر إلى ما ينقصك، ولا ترى ما أنعم الله به عليك! وتنسى أن هناك من يتمنى بعض ما تملكه أنت اليوم."
// film 71.375 → 82.33 (10.95 s). Opens on the very screen scene 06 ended on; the screen shrinks back into his phone:
// morning, he sits up in bed scrolling. Around him the blessings he does not look at take their colour.
// Then out of the window: a man pushes his bicycle along the street; an old motorcycle passes him.
import { feed, POST } from './feed.js';
import { makeScene, track, clamp, lerp, TAU, rng, hex, mix3, INK, rgba, ellipse, spline, eio, eo, seg, rect, C, HERO, walk, V, plate, SW, SH, LEAF_G, mixPose, stand, chairSit, drawPrims, figure } from './kit.js';

const DUR = 10.95, W = 2800, H = 4000;
// real proportions: he is 900 units tall (175 cm → 1 cm ≈ 5.14 units)
const S = 900, FLOOR = 3000, MAT = 2690;                 // mattress top 60 cm
const BED0 = 300, BED1 = 1330;                           // a 200 cm bed, headboard on the left
const HX = 560;                                          // his hip, sitting up against the pillow
const PHC = [772, 2470], PW = 40, PHH = 72;              // the phone in his hands (8 × 14 cm)
const WIN = { x0: 1760, x1: 2270, y0: 1880, y1: 2510 };  // window 100 × 122 cm, sill 95 cm
const T_BLESS = 3.88, T_FORGET = 6.67;
const BLESS = [4.75, 5.0, 5.25, 4.0, 4.3, 5.9];        // tea, bread & dates, water, lamp & book, slippers, plant — as the camera reaches each         // the blessings warm one by one as the voice says them

const cam = track([[1.0, PHC[0], PHC[1], 3.4], [3.0, 810, 2560, 1.05], [T_BLESS, 830, 2560, 1.05], [5.9, 1260, 2640, .98], [T_FORGET + .2, 1560, 2560, 1.0], [9.6, WIN.x0 + 250, 2230, 1.4], [DUR, WIN.x0 + 255, 2200, 2.9]]);
const camera = t => t < 1.0 ? { cx: PHC[0], cy: PHC[1], z: 3.4, rot: 0 } : cam(t);

makeScene({ W, H, DUR, seed: 707,
  sources: [{ x: 1300, y: 2500, t: -9, v: 1e5, R: 1e5 }],
  build(P) {
    const { R } = P;
    // a cool, quiet morning room
    P.wash(rect(80, 1000, W - 80, FLOOR), mix3(C.wall, C.cold, .22), { a: .38, seed: 10, j: 20, layers: 3 });
    P.wash(rect(80, FLOOR, W - 80, H - 80), C.wood, { a: .4, seed: 11, j: 14, layers: 3 });
    P.pen([[100, FLOOR], [W - 100, FLOOR + 3]], { w: 3, seed: 12 }, 0, .001);
    for (let i = 0; i < 8; i++) { const y = FLOOR + 90 + i * 110; P.pen([[120 + R() * 500, y], [900 + R() * 1600, y + 3]], { w: 1.6, seed: 13 + i, gap: .6 }, 0, .001); }
    // ---- the street outside the window: realistic low houses (3 m storeys), a pavement, the road ----
    const X0 = WIN.x0, X1 = WIN.x1, ROAD = 2430;         // ground line outside, far across the street (scale: 1 m ≈ 63 units)
    P.reserve(rect(X0, WIN.y0, X1, WIN.y1), .95, 0);
    P.wash(rect(X0, WIN.y0, X1, 2150), hex('#dfe6e2'), { a: .45, seed: 20, j: 10 });
    P.wash(rect(X0, 2060, X1, 2200), C.skyW, { a: .3, seed: 21, j: 10 });
    const houses = [[X0 - 60, X0 + 190, 2, C.beige, 1], [X0 + 200, X0 + 370, 2, hex('#d3c2a0'), 0], [X0 + 380, X1 + 60, 2, C.stone, 1]];
    const cl = (x0, y0, x1, y1) => rect(Math.max(x0, X0), Math.max(y0, WIN.y0), Math.min(x1, X1), Math.min(y1, WIN.y1));
    for (const [a, b, n, col, roof] of houses) {
      const top = ROAD - 40 - n * 190;
      P.shape(cl(a, top, b, ROAD - 40), col, { a: .5, seed: a | 0, t0: 0, du: .001, w: 2, shade: cl(b - 30, top, b, ROAD - 40) });
      if (roof && top - 60 > WIN.y0) P.shape([[Math.max(a - 10, X0), top], [Math.max(a + 10, X0), top - 60], [Math.min(b - 10, X1), top - 60], [Math.min(b + 10, X1), top]], C.red, { a: .45, seed: (a | 0) + 1, t0: 0, du: .001, w: 2 });
      else if (top > WIN.y0) P.pen([[Math.max(a - 6, X0), top + 2], [Math.min(b + 6, X1), top + 2]], { w: 2.4, seed: (a | 0) + 2 }, 0, .001);
      for (let f = 0; f < n; f++) for (let x = a + 30; x < b - 50; x += 80) {
        const wy = top + 50 + f * 190; if (wy < WIN.y0 + 10 || x < X0 + 6 || x + 44 > X1 - 6) continue; if (f === n - 1 && Math.abs(x - (a + b) / 2) < 40) continue;
        P.shape(rect(x, wy, x + 44, wy + 70), C.cold, { a: .45, seed: (x * 3 + wy) | 0, t0: 0, du: .001, w: 1.4 });
      }
      P.shape(rect((a + b) / 2 - 24, ROAD - 170, (a + b) / 2 + 24, ROAD - 40), C.woodD, { a: .55, seed: (a | 0) + 5, t0: 0, du: .001, w: 1.6 });
    }
    P.wash(rect(X0, ROAD - 40, X1, ROAD), C.stone, { a: .45, seed: 22 }); P.pen([[X0, ROAD - 40], [X1, ROAD - 40]], { w: 2, seed: 23 }, 0, .001);
    P.wash(rect(X0, ROAD, X1, WIN.y1), hex('#9a958a'), { a: .35, seed: 24 }); P.pen([[X0, ROAD], [X1, ROAD]], { w: 2, seed: 25 }, 0, .001);
    // window frame, mullion, sill
    const wf = [[X0, WIN.y0], [X1, WIN.y0], [X1, WIN.y1], [X0, WIN.y1]];
    P.shape(rect(X0 - 16, WIN.y0 - 16, X1 + 16, WIN.y0 + 4), C.frame, { a: .5, seed: 26, t0: 0, du: .001 });
    P.pen([...wf, wf[0]], { w: 3.2, seed: 27, smooth: false }, 0, .001);
    P.pen([[(X0 + X1) / 2, WIN.y0], [(X0 + X1) / 2, WIN.y1]], { w: 2.8, seed: 28 }, 0, .001);
    P.shape(rect(X0 - 36, WIN.y1, X1 + 36, WIN.y1 + 34), C.sill, { a: .5, seed: 29, t0: 0, du: .001 });
    P.wash([[X0, WIN.y1 + 34], [X1, WIN.y1 + 34], [X1 - 120, FLOOR], [X0 - 300, FLOOR]], C.lit, { a: .16, seed: 30, j: 30 });
    // ---- the bed: headboard, frame, legs, mattress ----
    P.shape(rect(BED0 - 50, 2180, BED0, FLOOR), C.woodD, { a: .58, seed: 40, t0: 0, du: .001 });
    P.shape(rect(BED1 - 10, 2560, BED1 + 30, FLOOR), C.woodD, { a: .58, seed: 41, t0: 0, du: .001 });
    P.shape(rect(BED0, MAT + 100, BED1, MAT + 160), C.woodD, { a: .58, seed: 42, t0: 0, du: .001 });
    P.shape(rect(BED0, MAT, BED1 - 10, MAT + 100), hex('#e8e2d4'), { a: .55, seed: 43, t0: 0, du: .001 });
    P.shape(rect(BED0 + 20, MAT + 160, BED0 + 60, FLOOR), C.woodD, { a: .5, seed: 44, t0: 0, du: .001 });
    // a framed picture and a small clock above the bed
    P.shape(rect(470, 1900, 760, 2120), C.woodD, { a: .5, seed: 38, t0: 0, du: .001 }); P.shape(rect(492, 1922, 738, 2098), hex('#cfd6c4'), { a: .45, seed: 39, t0: 0, du: .001 });
    P.wash(ellipse(615, 2040, 90, 34, 16), LEAF_G.light, { a: .35, seed: 37 }); P.wash(ellipse(560, 1980, 30, 30, 12), C.lit, { a: .4, seed: 36 });
    P.shape(ellipse(1040, 1980, 52, 52, 24), C.beige, { a: .5, seed: 35, t0: 0, du: .001, lines: [[[1040, 1980], [1040, 1948]], [[1040, 1980], [1064, 1986]]] });
    // a bedside table by the headboard (55 cm)
    P.shape(rect(20, FLOOR - 283, 230, FLOOR - 262), C.wood, { a: .58, seed: 45, t0: 0, du: .001 });
    P.shape(rect(30, FLOOR - 262, 220, FLOOR), C.wood, { a: .45, seed: 46, t0: 0, du: .001, lines: [[[60, FLOOR - 150], [190, FLOOR - 150]]] });
    // a low table between the bed and the window (45 cm)
    P.shape(rect(1430, FLOOR - 232, 1700, FLOOR - 212), C.wood, { a: .58, seed: 47, t0: 0, du: .001 });
    P.shape(rect(1450, FLOOR - 212, 1470, FLOOR), C.wood, { a: .55, seed: 48, t0: 0, du: .001 });
    P.shape(rect(1660, FLOOR - 212, 1680, FLOOR), C.wood, { a: .55, seed: 49, t0: 0, du: .001 });
  },
  camera,
  draw,
  screen,
});

// ---------- the blessings: drawn plainly, in muted colour; each takes full colour as it is named ----------
function blessings(D, t) {
  const c = i => .3 + .7 * eo(seg(t, BLESS[i], BLESS[i] + .8));
  const y = FLOOR - 232, ty = FLOOR - 283;
  // breakfast on the low table: tea, bread, dates, water
  D.shapeDyn([[1460, y], [1464, y - 46], [1506, y - 46], [1510, y]], C.red, { a: .62, seed: 60, w: 2, color: c(0) });
  D.line(ellipse(1518, y - 24, 11, 15, 10).slice(0, 7), 1, { w: 2, seed: 61, over: 0 });
  D.shapeDyn(ellipse(1570, y - 12, 48, 16, 16), C.bread, { a: .65, seed: 62, w: 2, color: c(1) });
  D.shapeDyn(ellipse(1630, y - 8, 34, 9, 14), C.stone, { a: .55, seed: 63, w: 1.6, color: c(1) });
  for (let i = 0; i < 4; i++) D.shapeDyn(ellipse(1614 + i * 11, y - 15 - (i % 2) * 5, 7, 5, 8), C.woodD, { a: .7, seed: 64 + i, w: 1.2, color: c(1) });
  D.shapeDyn([[1650, y], [1644, y - 86], [1658, y - 104], [1690, y - 104], [1698, y - 86], [1694, y]], C.water, { a: .55, seed: 68, w: 2, color: c(2) });
  // on the bedside table: a lamp and a book
  D.shapeDyn([[80, ty], [92, ty - 120], [100, ty - 120], [110, ty]], C.brown, { a: .55, seed: 70, w: 1.6, color: c(3) });
  D.shapeDyn([[40, ty - 120], [150, ty - 120], [126, ty - 200], [64, ty - 200]], C.beige, { a: .6, seed: 71, w: 2, color: c(3) });
  D.shapeDyn(rect(130, ty - 30, 215, ty), C.olive, { a: .6, seed: 72, w: 1.8, color: c(3) });
  // slippers by the bed, a plant by the window
  D.shapeDyn(ellipse(1180, FLOOR - 9, 52, 14, 12), C.olive, { a: .6, seed: 73, w: 1.8, color: c(4) }); D.shapeDyn(ellipse(1070, FLOOR - 7, 52, 14, 12), C.olive, { a: .6, seed: 74, w: 1.8, color: c(4) });
  D.shapeDyn([[2340, FLOOR], [2324, FLOOR - 130], [2436, FLOOR - 130], [2420, FLOOR]], hex('#9a6a48'), { a: .6, seed: 75, w: 2, color: c(5) });
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .32, l = 170 + (i % 3) * 50, tip = [2380 + Math.cos(a) * l, FLOOR - 130 + Math.sin(a) * l];
    D.shapeDyn(spline([[2380, FLOOR - 130], [lerp(2380, tip[0], .5) - 20, lerp(FLOOR - 130, tip[1], .5)], tip, [lerp(2380, tip[0], .5) + 20, lerp(FLOOR - 130, tip[1], .5)]], 3, true), i % 2 ? LEAF_G.mid : LEAF_G.light, { a: .65, seed: 80 + i, w: 1.8, color: c(5) }); }
}

// ---------- the street: a man pushing his bicycle; an old motorcycle passes him ----------
const SO = 115;                                          // a person out there: 1.75 m → 115 units
function bicycle(D, x, y, s, seed) {                     // side view, facing right; wheels 66 cm
  const r = .19 * s, b = [x - .32 * s, y - r], f = [x + .32 * s, y - r], seat = [x - .12 * s, y - .55 * s], bar = [x + .26 * s, y - .62 * s], crank = [x - .02 * s, y - r];
  for (const w of [b, f]) { D.line(ellipse(w[0], w[1], r, r, 22), 1, { w: 1.8, seed: seed + w[0] | 0, over: 0 }); D.line([[w[0] - 2, w[1]], [w[0] + 2, w[1]]], 1, { w: 2, seed: 3, over: 0 }); }
  D.line([b, crank, seat, b], 1, { w: 2.2, seed: seed + 1, over: 0, smooth: false }, C.red, .95);
  D.line([seat, [x + .22 * s, y - .5 * s], crank], 1, { w: 2.2, seed: seed + 2, over: 0, smooth: false }, C.red, .95);
  D.line([f, [x + .22 * s, y - .5 * s], bar], 1, { w: 2, seed: seed + 3, over: 0, smooth: false });
  D.line([[bar[0] - .05 * s, bar[1]], [bar[0] + .04 * s, bar[1] - .02 * s]], 1, { w: 2.4, seed: seed + 4, over: 0 });
  D.line([[seat[0] - .06 * s, seat[1] - .02 * s], [seat[0] + .07 * s, seat[1] - .02 * s]], 1, { w: 3, seed: seed + 5, over: 0 });
  return bar;
}
function motorcycle(D, x, y, s, t) {                     // an old motorcycle, side view, facing left: round lamp, tank, sprung seat
  const r = .2 * s, f = [x - .44 * s, y - r], b = [x + .44 * s, y - r];
  for (const w of [f, b]) { D.shapeDyn(ellipse(w[0], w[1], r, r, 22), hex('#2f2b28'), { a: .8, seed: w[0] | 0, w: 1.6 }); D.shapeDyn(ellipse(w[0], w[1], r * .45, r * .45, 14), C.stone, { a: .7, seed: 7, w: 1.2 }); }
  D.shapeDyn([[x - .44 * s, y - r - .06 * s], [x - .3 * s, y - .48 * s], [x - .16 * s, y - .5 * s]], C.car, { a: 0, seed: 8, w: 1.8, closed: false });
  D.shapeDyn(spline([[x - .26 * s, y - .5 * s], [x - .2 * s, y - .62 * s], [x + .06 * s, y - .6 * s], [x + .1 * s, y - .48 * s], [x - .2 * s, y - .44 * s]], 3, true), hex('#7a2f22'), { a: .75, seed: 9, w: 1.8 });     // tank
  D.shapeDyn(rect(x - .12 * s, y - .44 * s, x + .2 * s, y - .26 * s), hex('#4a4440'), { a: .7, seed: 10, w: 1.6 });                                  // engine
  D.shapeDyn(rect(x + .08 * s, y - .62 * s, x + .36 * s, y - .56 * s), hex('#3a2a22'), { a: .8, seed: 11, w: 1.6 });                                  // seat
  D.shapeDyn(ellipse(x - .4 * s, y - .58 * s, .06 * s, .06 * s, 12), C.gold, { a: .8, seed: 12, w: 1.4 });                                       // round lamp
  D.line([[x - .1 * s, y - .24 * s], [x + .6 * s, y - .2 * s]], 1, { w: 2.4, seed: 13, over: 0 }, hex('#8a8580'), 1);                              // exhaust
  D.line([[x - .32 * s, y - .5 * s], [x - .34 * s, y - .7 * s], [x - .24 * s, y - .74 * s]], 1, { w: 2, seed: 14, over: 0 });                       // handlebar
  for (let k = 0; k < 3; k++) { const pu = ((t * 3 + k / 3) % 1); D.shadow(x + .66 * s + pu * .5 * s, y - .22 * s - pu * .06 * s, .05 * s * (1 + 2 * pu), .03 * s * (1 + 2 * pu), .25 * (1 - pu), C.stone); }   // a puff of exhaust
}
function street(D, t) {
  const { ctx } = D, y = 2420;
  ctx.save(); ctx.beginPath(); ctx.rect(WIN.x0, WIN.y0, WIN.x1 - WIN.x0, WIN.y1 - WIN.y0); ctx.clip();
  // the man walking beside his bicycle, slowly, left → right (1 m/s)
  const wx = 1560 + t * 52, ph = t * 6.2;
  const pose = walk(ph, { nod: .02 }); pose.handR = [.05, .55, .3]; pose.handL = [-.05, .55, .32];
  D.shadow(wx + 10, y + 2, SO * .3, SO * .03, .25);
  D.person({ ...HERO, top: hex('#a28b6c'), bottom: hex('#5e5448'), shirtLen: 0 }, pose, { x: wx, y, S: SO, yaw: Math.PI / 2 - .25 }, { color: 1, seed: 120, boil: D.boil(t) });
  bicycle(D, wx + .42 * SO, y + 6, SO, 130);
  // the old motorcycle comes the other way, right → left (≈ 8 m/s), and passes him at about 8.4 s
  const mx = 2007 - (t - 8.6) * 480;
  if (mx > WIN.x0 - 200 && mx < WIN.x1 + 200) {
    const my = y + 40, rider = chairSit({ hipY: .64, lean: .2, nod: .05, footL: V(-.1, .26, .2), footR: V(.1, .26, .22), handL: V(-.12, .84, .36), handR: V(.12, .84, .36) });
    motorcycle(D, mx, my, SO, t);
    D.person({ ...HERO, top: hex('#5b5146'), bottom: hex('#3e3a36'), shirtLen: 0, hair: hex('#6a5f55') }, rider, { x: mx + .18 * SO, y: my, S: SO, yaw: -Math.PI / 2 }, { color: 1, seed: 140, boil: D.boil(t) });
    D.shapeDyn(ellipse(mx + .2 * SO, my - 1.27 * SO, .07 * SO, .06 * SO, 14), C.cold, { a: .75, seed: 141, w: 1.4 });   // an old open helmet
  }
  ctx.restore();
}

// ---------- him, sitting up in bed against the pillow, legs under the quilt ----------
function draw(t, D) {
  blessings(D, t);
  street(D, t);
  const breath = Math.sin(t * 1.1) * .01;
  // pillow behind his back
  D.shapeDyn(spline([[BED0 + 10, MAT], [BED0 + 6, MAT - 210], [BED0 + 60, MAT - 250], [BED0 + 190, MAT - 200], [BED0 + 200, MAT]], 4, true), hex('#f2eee4'), { a: .55, seed: 150, w: 2.2 });
  const pose = chairSit({ hipY: (FLOOR - MAT + 30) / S, lean: -.06 + breath, nod: .38, headYaw: 0,
    footL: V(-.08, (FLOOR - MAT - 50) / S, .74), footR: V(.08, (FLOOR - MAT - 50) / S, .76),
    handL: V(-.04, .56, .21), handR: V(.04, .56, .22), elbL: V(-.3, -1, 0), elbR: V(.3, -1, 0) });
  const prims = D.person(HERO, pose, { x: HX, y: FLOOR, S, yaw: Math.PI / 2 }, { color: 1, seed: 70, boil: D.boil(t) });
  // the quilt over his legs, from his waist to the foot of the bed
  const knee = [HX + .42 * S, MAT - 70];
  D.shapeDyn(spline([[HX - 30, MAT + 6], [HX - 20, MAT - 70], [HX + 140, MAT - 66], knee, [HX + .62 * S, MAT - 48], [BED1 - 30, MAT - 64], [BED1 + 6, MAT + 70], [HX + 400, MAT + 84], [HX - 30, MAT + 66]], 4, true), hex('#c9b48f'), { a: .62, seed: 160, w: 2.4,
    lines: [[[HX + 200, MAT - 80], [HX + 260, MAT + 40]], [[HX + 700, MAT - 50], [HX + 740, MAT + 50]]] });
  // the phone in his hands; its screen is the feed
  const c = prims.hand?.R ? [(prims.hand.R[0] + (prims.hand.L?.[0] ?? prims.hand.R[0])) / 2 + 14, (prims.hand.R[1] + (prims.hand.L?.[1] ?? prims.hand.R[1])) / 2 - 24] : PHC;
  D.phc = c;
  D.shapeDyn(rect(c[0] - PW / 2, c[1] - PHH / 2, c[0] + PW / 2, c[1] + PHH / 2), hex('#2f3439'), { a: .85, seed: 91, w: 1.6 });
  phoneScreen(D.ctx, c[0] - PW / 2 + 3, c[1] - PHH / 2 + 4, PW - 6, (PW - 6) * 16 / 9, t, D);
}

// the feed carries on from scene 06 (money post at the top), scrolling on and on
const STEPS = [2.4, 3.6, 4.8, 6.0, 7.2, 8.4, 9.6];
const scrollAt = t => POST * (2 + STEPS.reduce((s, a) => s + eio(seg(t, a, a + .5)), 0));
const likedAt = t => i => i < 3 ? 1 : eo(seg(t, STEPS[i - 3] + .9, STEPS[i - 3] + 1.25));
const phoneScreen = (ctx, x, y, w, h, t, D) => feed(ctx, x, y, w, h, scrollAt(t), D, likedAt(t));

function screen(t, D) {
  const { ctx } = D;
  // the full-frame screen shrinks back into the phone in his hands
  const o = 1 - eio(seg(t, .25, 1.15));
  if (o > 0) {
    const cm = D.cam, P = D.phc ?? PHC, sx = SW / 2 + (P[0] - cm.cx) * cm.z, sy = SH / 2 + (P[1] - cm.cy) * cm.z;
    const w0 = (PW - 6) * cm.z, h0 = w0 * 16 / 9;
    const w = lerp(w0, SW, o), h = lerp(h0, SH, o), x = lerp(sx - w0 / 2, 0, o), y = lerp(sy - h0 / 2 + cm.z, 0, o), bz = lerp(3 * cm.z, 26, o);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = rgba(INK, .25 * o); ctx.fillRect(0, 0, SW, SH);
    ctx.fillStyle = 'rgb(47,52,57)'; ctx.fillRect(x - bz, y - bz * 1.3, w + 2 * bz, h + 2.6 * bz);
    ctx.restore();
    feed(ctx, x, y, w, h, scrollAt(t), D, likedAt(t));
  }
  plate(ctx, C.skyW, eio(seg(t, 10.3, DUR)), 88, { n: 18, wa: .1 });
}
