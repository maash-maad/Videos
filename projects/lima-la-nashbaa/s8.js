// Scene 08 — «انظروا إلى من أسفل منكم، ولا تنظروا إلى من هو فوقكم؛ فهو أجدر أن لا تزدروا نعمة الله عليكم» رواه مسلم
// film 82.333 → 96.25 (13.9 s). Opens out of the bright window plate of scene 07; closes into green leaves (scene 09).
// A street below a hill; on the hill a palace with a road winding up; on the street a small old house with a tree, a man with his bicycle at its door.
// He stands below the hill looking up at the palace on its top; at «انظروا إلى من أسفل منكم» he turns, walks to the old house, and stands there, thinking.
import { greatTree } from './tree.js';
import { fbm } from './kit.js';
import { makeScene, track, clamp, lerp, TAU, rng, hex, mix3, INK, rgba, ellipse, spline, eio, eo, seg, rect, C, HERO, stand, walk, V, plate, LEAF_G, mixPose } from './kit.js';

const DUR = 13.9, W = 5000, H = 4200, GROUND = 2720;
const T_LOOK = 3.68, T_UP = 6.02, T_NIMA = 8.65;
// one scale for everything: 1 m = 297 units (a 1.75 m man is 520)
const M = 297, S = 520;
const OLD = { x0: 860, x1: 860 + 4.2 * M, wall: 2.3 * M };           // the old house: 5 m wide, one low storey
const VILLA = { x0: 2450, x1: 2450 + 7 * M, h: 5.6 * M };          // the villa: 7 m wide, two storeys
const BASE = GROUND - 70;                                           // the houses stand back from the pavement edge
const X_START = 3050, X_STOP = 1330, T_GO = 3.75, T_ARR = 7.3;
const BIKE_MAN = { x: 1860, y: BASE + 20 };
const TX = 1120, TY = BASE + 10 - 2170;                            // scene 09's tree, moved here
const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
const NEXT = await load('assets/s9_0.jpg');

makeScene({ W, H, DUR, seed: 808,
  sources: [{ x: 2400, y: 2300, t: -9, v: 1e5, R: 1e5 }],
  build(P) {
    const { R } = P;
    for (let i = 0; i < 16; i++) { const x = 200 + R() * 4600, y = 300 + R() * 1000, rx = 260 + R() * 260; P.wash(ellipse(x, y, rx, rx * .3, 20, R()), C.skyW, { a: .1, j: rx * .15, layers: 3, edge: .08, seed: 30 + i, freq: .006 }); }
    // ---- the old house: worn plaster, an old tiled roof, a timber door, shutters, a step ----
    const oT = BASE - OLD.wall;
    P.shape(rect(OLD.x0, oT, OLD.x1, BASE), hex('#d2c0a0'), { a: .5, seed: 40, t0: 0, du: .001, w: 2.4, shade: rect(OLD.x1 - 120, oT, OLD.x1, BASE) });
    for (let i = 0; i < 6; i++) { const x = OLD.x0 + 80 + R() * (OLD.x1 - OLD.x0 - 200), y = oT + 80 + R() * (OLD.wall - 200); P.wash(ellipse(x, y, 70 + R() * 80, 40 + R() * 40, 14, R()), hex('#b8a283'), { a: .35, seed: 41 + i, j: 10 }); }   // patched plaster
    for (let i = 0; i < 2; i++) { const x = OLD.x0 + 900 + i * 110, y = oT + 140 + i * 260; P.pen([[x, y], [x + 26, y + 30], [x + 14, y + 52], [x + 40, y + 90]], { w: 1.1, smooth: false, seed: 50 + i, over: 0 }, 0, .001); }   // cracks
    P.shape([[OLD.x0 - 60, oT + 6], [OLD.x0 + 60, oT - 260], [OLD.x1 - 60, oT - 260], [OLD.x1 + 60, oT + 6]], hex('#a9674a'), { a: .48, seed: 55, t0: 0, du: .001, w: 2.4 });
    for (let k = 1; k < 5; k++) P.pen([[OLD.x0 - 60 + k * 24, oT + 6 - k * 66], [OLD.x1 + 60 - k * 24, oT + 6 - k * 66]], { w: 1.3, seed: 56 + k, over: 0, gap: .5 }, 0, .001);   // rows of tiles
    const dx = OLD.x0 + .7 * M;
    P.shape(rect(dx, BASE - 1.9 * M, dx + .85 * M, BASE), hex('#7a5a40'), { a: .6, seed: 60, t0: 0, du: .001, w: 2, lines: [[[dx + 36, BASE - 1.65 * M], [dx + 36, BASE - 40]], [[dx + .85 * M - 36, BASE - 1.65 * M], [dx + .85 * M - 36, BASE - 40]]] });
    P.shape(rect(dx - 30, BASE, dx + .85 * M + 30, BASE + 26), C.stone, { a: .55, seed: 61, t0: 0, du: .001, w: 1.8 });
    const wx = OLD.x0 + 2.35 * M, wy = BASE - 1.75 * M;
    P.shape(rect(wx, wy, wx + .9 * M, wy + .9 * M), hex('#e8dcc4'), { a: .4, seed: 62, t0: 0, du: .001, w: 2 });
    P.shape(rect(wx - .36 * M, wy, wx - 8, wy + .9 * M), hex('#6d7f58'), { a: .5, seed: 63, t0: 0, du: .001, w: 1.8 }); P.shape(rect(wx + .9 * M + 8, wy, wx + 1.26 * M, wy + .9 * M), hex('#6d7f58'), { a: .5, seed: 64, t0: 0, du: .001, w: 1.8 });
    P.wash(ellipse(OLD.x0 + .35 * M, BASE - 150, 110, 60, 14), LEAF_G.mid, { a: .5, seed: 65 }); P.shape(rect(OLD.x0 + .2 * M, BASE - 110, OLD.x0 + .5 * M, BASE), hex('#9a6a48'), { a: .55, seed: 66, t0: 0, du: .001, w: 1.6 });
    // ---- far off on the right: a hill, and on its top a palace; a road winds up to it ----
    const hill = x => BASE - 100 - 980 * Math.exp(-(((x - 3950) / 950) ** 4)) - 120 * Math.exp(-(((x - 2700) / 400) ** 2));
    const hl = []; for (let x = 2000; x <= W - 60; x += 30) hl.push([x, hill(x)]);
    P.reserve([...hl, [W - 60, BASE], [2000, BASE]], .6, 0);
    P.wash([...hl, [W - 60, BASE], [2000, BASE]], mix3(C.grass, C.haze, .35), { a: .5, seed: 100, j: 14, layers: 3 });
    P.wash(ellipse(4400, BASE - 380, 600, 380, 30, 2), C.grassD, { a: .14, seed: 101, j: 60, freq: .004 });
    P.pen(hl, { w: 2.4, seed: 102, gap: .3 }, 0, .001);
    for (let i = 0; i < 26; i++) { const x = 2300 + R() * 2600, y = hill(x) + 40 + R() * (BASE - hill(x) - 80); if (y > BASE - 30) continue; P.pen([[x, y], [x + 4, y - 22]], { w: 1.4, seed: 103 + i, over: 0 }, 0, .001); }
    // the road: switchbacks from the street up to the gate
    const top = hill(3950);
    const road = [[2650, BASE], [3200, BASE - 180], [3700, BASE - 330], [3300, BASE - 520], [3650, BASE - 720], [4150, BASE - 860], [3950, top + 30]];
    const rd = spline(road, 10);
    for (let k = 0; k < rd.length - 1; k++) { const [x0, y0] = rd[k], [x1, y1] = rd[k + 1], w = lerp(60, 20, k / rd.length); P.wash([[x0 - w, y0], [x1 - w, y1], [x1 + w, y1], [x0 + w, y0]], hex('#e3d3b0'), { a: .5, seed: 110 + k, j: 2 }); }
    P.pen(rd.map(([x, y], k) => [x - lerp(60, 20, k / rd.length), y]), { w: 1.6, seed: 111, over: 0 }, 0, .001);
    P.pen(rd.map(([x, y], k) => [x + lerp(60, 20, k / rd.length), y]), { w: 1.6, seed: 112, over: 0 }, 0, .001);
    for (let k = 4; k < rd.length - 2; k += 6) { const [x, y] = rd[k]; P.shape([[x + 80, y], [x + 92, y - 100], [x + 104, y]], LEAF_G.dark, { a: .55, seed: 113 + k, t0: 0, du: .001, w: 1.2 }); }   // cypresses along it
    // the palace, far away on the hilltop: a wide classical house — columned portico and pediment, two wings, a balustrade, a gate and a fine car
    const px = 3950, py = top + 30;
    P.wash(rect(px - 520, py - 10, px + 520, py + 30), hex('#e3d3b0'), { a: .5, seed: 160 });
    for (const sx of [-1, 1]) P.shape(rect(px + sx * 230 - (sx > 0 ? 0 : 200), py - 170, px + sx * 230 + (sx > 0 ? 200 : 0), py), hex('#efe7d8'), { a: .6, seed: 170 + sx, t0: 0, du: .001, w: 1.8 });
    P.shape(rect(px - 230, py - 260, px + 230, py), hex('#f4eee2'), { a: .6, seed: 120, t0: 0, du: .001, w: 2, shade: rect(px + 170, py - 260, px + 230, py) });
    P.shape([[px - 120, py - 260], [px, py - 330], [px + 120, py - 260]], hex('#f6f0e4'), { a: .6, seed: 121, t0: 0, du: .001, w: 2 });
    for (let k = 0; k < 6; k++) { const cx = px - 100 + k * 40; P.pen([[cx, py - 255], [cx, py - 8]], { w: 2, seed: 122 + k, over: 0 }, 0, .001); }
    P.shape(rect(px - 24, py - 120, px + 24, py - 2), C.goldD, { a: .6, seed: 129, t0: 0, du: .001, w: 1.4 });
    for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const wx = px + sx * (155 + k * 0) - 18; if (k) continue; for (let f = 0; f < 2; f++) P.shape(rect(wx, py - 230 + f * 120, wx + 36, py - 160 + f * 120), C.cold, { a: .5, seed: 130 + f + sx * 3, t0: 0, du: .001, w: 1.2 }); }
    for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) { const wx = px + sx * (260 + k * 42) - (sx < 0 ? 30 : 0); P.shape(rect(wx, py - 130, wx + 26, py - 50), k === 1 ? C.gold : C.cold, { a: .5, seed: 140 + k + sx * 7, t0: 0, du: .001, w: 1.1 }); }
    P.pen([[px - 430, py - 170], [px + 430, py - 170]], { w: 1.6, seed: 150 }, 0, .001);
    for (let k = 0; k < 40; k++) P.pen([[px - 425 + k * 21.5, py - 170], [px - 425 + k * 21.5, py - 188]], { w: .9, seed: 151 + k, over: 0 }, 0, .001);   // balustrade
    P.pen([[px - 520, py + 20], [px - 80, py + 20]], { w: 1.4, seed: 195 }, 0, .001); P.pen([[px + 80, py + 20], [px + 520, py + 20]], { w: 1.4, seed: 196 }, 0, .001);
    P.shape(spline([[px + 260, py + 26], [px + 268, py + 10], [px + 300, py + 4], [px + 350, py + 10], [px + 360, py + 26]], 3, true), hex('#2f4a3a'), { a: .8, seed: 161, t0: 0, du: .001, w: 1.2 });   // a fine car at its gate
    for (const [fx, fy, fr] of [[px - 600, py + 20, 80], [px + 610, py + 10, 95], [px - 720, py + 110, 60]]) P.foliage([{ x: fx, y: fy - fr, r: fr }], { seed: fx | 0, dens: 1, scale: .7, base: .8 });   // gardens
    // ---- the great tree beside the old house (the very tree of scene 09) ----
    greatTree(P, TX, TY);
    P.wash(ellipse(1280 + TX, 2190 + TY, 560, 60, 24, 1), C.grassD, { a: .22, seed: 52, j: 20 });
    // ---- a dirt road: packed earth, wheel ruts, pebbles, tufts of grass at its edges ----
    P.wash(rect(80, BASE - 6, W - 80, H - 80), hex('#d3bd96'), { a: .34, seed: 90, j: 18, layers: 2 });
    P.pen([[100, BASE - 4], [W - 100, BASE - 2]], { w: 2, seed: 92, gap: .7 }, 0, .001);
    for (const ry of [GROUND + 230, GROUND + 420]) { const pts = []; for (let x = 100; x <= W - 100; x += 80) pts.push([x, ry + 14 * Math.sin(x * .004) + 8 * (fbm(x * .01, 2, 2, ry) - .5)]); P.wash(pts.map(([x, y]) => [x, y - 22]).concat(pts.slice().reverse().map(([x, y]) => [x, y + 22])), hex('#a88a62'), { a: .16, seed: ry, j: 6 }); P.pen(pts, { w: 1.4, seed: ry + 1, over: 0, gap: .6 }, 0, .001); }
    for (let i = 0; i < 180; i++) { const x = 100 + R() * (W - 200), y = BASE + 30 + R() * (H - BASE - 140), r = 3 + R() * 7; P.dab(x, y, r, R() * TAU, R() < .5 ? hex('#8a7356') : hex('#d8c3a0'), .55, 700 + i); }
    for (let i = 0; i < 60; i++) { const x = 100 + R() * (W - 200), y = BASE + 6 + R() * 40; P.pen([[x, y], [x - 6, y - 26]], { w: 1.4, seed: 900 + i, over: 0 }, 0, .001); P.pen([[x + 6, y], [x + 10, y - 22]], { w: 1.2, seed: 960 + i, over: 0 }, 0, .001); }
  },
  camera: track([
    [0, 3560, 1880, .64], [T_GO - .2, 3460, 1940, .66], [T_ARR, 1640, 2100, .7], [T_NIMA + .3, 1580, 2160, .76], [10.4, 1560, 2180, .84], [DUR, 1300 + TX, 1100 + TY, 1.7],
  ]),
  draw,
  screen: (t, D) => { plate(D.ctx, C.skyW, 1 - eio(seg(t, 0, 1.0)), 88, { n: 18, wa: .1 }); const x = eio(seg(t, DUR - 1.1, DUR)); if (x > 0) { D.ctx.save(); D.ctx.setTransform(1, 0, 0, 1, 0, 0); D.ctx.globalAlpha = x; D.ctx.drawImage(NEXT, 0, 0, 1080, 1920); D.ctx.restore(); } },
});

// ---------- the luxury car before the villa: long, low, dark green with gold trim (4.8 m) ----------
function car(D, x, y) {
  const s = 4.8 * M / 950, P = pts => pts.map(([a, b]) => [x + (a - 545) * s, y + (b - 700) * s]);
  D.shapeDyn(spline(P([[70, 700], [80, 610], [200, 570], [360, 470], [620, 455], [780, 530], [980, 560], [1020, 620], [1010, 700]]), 4, true), hex('#2f4a3a'), { a: .8, seed: 200, shade: P([[70, 660], [1015, 660], [1010, 700], [70, 700]]) });
  D.shapeDyn(spline(P([[380, 545], [440, 490], [610, 480], [720, 540]]), 4, true), C.cold, { a: .6, seed: 201 });
  D.line(P([[160, 610], [960, 600]]), 1, { w: 3, seed: 202, over: 0 }, C.gold, .9);
  D.line(spline(P([[220, 585], [500, 520], [800, 560]]), 8), 1, { w: 5, seed: 203, over: 0 }, [255, 252, 240], .55);
  for (const wx of [250, 830]) { const c = P([[wx, 700]])[0]; D.shapeDyn(ellipse(c[0], c[1], 92 * s, 92 * s, 26), hex('#2a2622'), { a: .9, seed: wx }); D.shapeDyn(ellipse(c[0], c[1], 50 * s, 50 * s, 20), C.gold, { a: .75, seed: wx + 1 }); }
  D.shadow(x, y + 6, 2.5 * M, .12 * M, .3);
}
// ---------- an old bicycle, side view, facing right (wheels 66 cm) ----------
function bicycle(D, x, y, s, seed) {
  const r = .19 * s, b = [x - .32 * s, y - r], f = [x + .32 * s, y - r], seat = [x - .12 * s, y - .55 * s], bar = [x + .26 * s, y - .62 * s], crank = [x - .02 * s, y - r];
  for (const w of [b, f]) { D.line(ellipse(w[0], w[1], r, r, 26), 1, { w: 2.6, seed: seed + w[0] | 0, over: 0 }); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI; D.line([[w[0] - Math.cos(a) * r, w[1] - Math.sin(a) * r], [w[0] + Math.cos(a) * r, w[1] + Math.sin(a) * r]], 1, { w: .9, seed: k, over: 0 }, INK, .4); } }
  D.line([b, crank, seat, b], 1, { w: 3, seed: seed + 1, over: 0, smooth: false }, C.red, .95);
  D.line([seat, [x + .22 * s, y - .5 * s], crank], 1, { w: 3, seed: seed + 2, over: 0, smooth: false }, C.red, .95);
  D.line([f, [x + .22 * s, y - .5 * s], bar], 1, { w: 2.6, seed: seed + 3, over: 0, smooth: false });
  D.line([[bar[0] - .06 * s, bar[1]], [bar[0] + .05 * s, bar[1] - .02 * s]], 1, { w: 3, seed: seed + 4, over: 0 });
  D.line([[seat[0] - .07 * s, seat[1] - .02 * s], [seat[0] + .08 * s, seat[1] - .02 * s]], 1, { w: 4, seed: seed + 5, over: 0 });
  D.shapeDyn(rect(b[0] - .05 * s, b[1] - r - .06 * s, b[0] + .2 * s, b[1] - r - .02 * s), C.brown, { a: .7, seed: seed + 6, w: 1.6 });   // a rack with a small parcel
  D.shapeDyn(rect(b[0], b[1] - r - .16 * s, b[0] + .16 * s, b[1] - r - .06 * s), C.beige, { a: .7, seed: seed + 7, w: 1.6 });
}

// ---------- passers-by ----------
const MEN = [hex('#7f8794'), hex('#8a7a62'), hex('#5f6875')].map((top, i) => ({ skin: hex(['#c99a78', '#b5845f', '#d7ab8a'][i]), hair: hex('#2e241e'), shortHair: 1, faceless: 1, sleeve: 'long', pants: 1, torso: [.09, .095, .118], shoe: hex('#3a3030'), top, bottom: mix3(top, hex('#2f343c'), .5) }));
const WOMAN = { skin: hex('#c99a78'), hair: hex('#6b7280'), hijab: hex('#6b7280'), faceless: 1, sleeve: 'long', robe: .98, flare: .075, torso: [.08, .082, .1], shoe: hex('#2f2a28'), top: hex('#4a4f58'), bottom: hex('#4a4f58') };
const WALKERS = [
  { look: MEN[0], x0: -1800, v: 380, y: GROUND + 40, t0: 0, seed: 300 },                  // the two men walking together, talking
  { look: MEN[1], x0: -2020, v: 380, y: GROUND + 54, t0: 0, seed: 310, talk: 1 },
  { look: WOMAN, x0: 5300, v: -330, y: GROUND + 30, t0: 0, seed: 320 },
  { look: MEN[2], x0: 4700, v: -400, y: GROUND + 60, t0: 0, seed: 330 },
];

function draw(t, D) {
  const { ctx } = D;
  // the man with his bicycle at the old house: he wipes its seat with a cloth; later he looks up at our man and nods
  const bx = BIKE_MAN.x, wipe = Math.sin(t * 5) * .04, glance = eio(seg(t, 8.2, 9.0)) * (1 - eio(seg(t, 11.6, 12.4)));
  bicycle(D, bx + .55 * S, BIKE_MAN.y, S, 130);
  const bp = stand({ nod: lerp(.18, -.02, glance), headYaw: lerp(.2, -.7, glance), lean: .08 * (1 - glance) });
  bp.handR = [.18 + wipe, lerp(.56, .45, glance), .3 * (1 - glance) + .1]; bp.elbR = [1, -.5, 0];
  D.shadow(bx + 30, BIKE_MAN.y + 4, S * .3, S * .035, .28);
  const bpr = D.person({ ...HERO, top: hex('#a28b6c'), bottom: hex('#5e5448'), shirtLen: 0 }, bp, { x: bx, y: BIKE_MAN.y, S, yaw: Math.PI / 2 - .5 * glance }, { color: 1, seed: 120, boil: D.boil(t) });
  if (bpr.hand?.R && glance < .5) D.shapeDyn(ellipse(bpr.hand.R[0] + 6, bpr.hand.R[1] + 6, 16, 10, 10), C.cold, { a: .7, seed: 121, w: 1.2 });   // the cloth
  // our man: looking at the villa; at «انظروا إلى من أسفل منكم» he turns and walks to the old house; there he stands and thinks
  const g = seg(t, T_GO, T_ARR), go = g * g * (3 - 2 * g), amp = clamp(6 * g * (1 - g) * 1.3);
  const x = lerp(X_START, X_STOP, go), y = GROUND;
  const turn = eio(seg(t, T_GO - .35, T_GO + .2)), face = eio(seg(t, T_ARR - .3, T_ARR + .5));
  const yaw = t < T_GO + .2 ? lerp(0, -Math.PI / 2, turn) : lerp(-Math.PI / 2, -.12, face);   // 0 = his back to us, facing the houses
  const think = eio(seg(t, T_NIMA - .2, T_NIMA + .8));
  const base = stand({ nod: t < T_GO ? -.2 * (1 - turn) : lerp(-.04, .14, think), headYaw: t < T_GO ? .1 : 0 });
  if (think > 0) { base.handR = [lerp(.18, .02, think), lerp(.42, .64, think), lerp(0, .1, think)]; base.elbR = [1, -.6, .3]; }   // a hand to his chest
  const pose = mixPose(base, walk(go * 13, { nod: -.03 }), amp);
  // passers-by behind him (further back) are drawn first, those in front after
  const walkers = WALKERS.map(w => ({ ...w, x: w.x0 + w.v * t }));
  const draw1 = w => { if (w.x < D.cam.cx - 1300 || w.x > D.cam.cx + 1300) return; const ph = w.x / S * 6.4 * Math.sign(w.v); let p = walk(ph, { nod: w.talk ? .04 : -.03 }); if (w.look.hijab) p = mixPose(stand({ nod: -.03 }), p, .62); if (w.talk) p.headYaw = .45 + .15 * Math.sin(t * 3);
    D.shadow(w.x + 14, w.y + 4, S * .18, S * .028, .22); D.person(w.look, p, { x: w.x, y: w.y, S: S * (1 + (w.y - GROUND) / 1400), yaw: w.v > 0 ? Math.PI / 2 : -Math.PI / 2 }, { color: 1, seed: w.seed, boil: D.boil(t) }); };
  walkers.filter(w => w.y < y).forEach(draw1);
  D.shadow(x + 16, y + 4, S * .2, S * .03, .3);
  D.person(HERO, pose, { x, y, S, yaw }, { color: 1, seed: 70, boil: D.boil(t) });
  walkers.filter(w => w.y >= y).forEach(draw1);
}
