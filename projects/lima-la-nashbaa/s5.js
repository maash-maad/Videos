// Scene 05 — the hadith of the two valleys of gold (متفق عليه)
// film 42.29 → 57.54 (15.25 s). Opens from the gold plate that closed scene 04; closes into a warm light plate.
// Two valleys side by side between mountains: the first full of gold, the second fills when he wants it; then dust; then light.
import { mixPose, makeScene, clamp, lerp, TAU, rng, hex, mix3, INK, PAPER, rgba, rough, ellipse, spline, eio, eo, ei, seg, rect, C, HERO, stand, walk, plate, wash, fbm, n2, LEAF_G, dustVeil } from './kit.js';

const O = 0.708, DUR = 15.25 - O, W = 4000, H = 4600;   // O: scene 04 now holds the silence after its last sentence
const T_V1 = 3.64, T_V2 = 6.31, T_DUST = 8.75, T_TAUBA = 11.18;
const GOLD = C.gold, GOLD_D = C.goldD, GOLD_L = hex('#f0d38a'), ROCK = hex('#b39a7a'), ROCK_D = hex('#8a735c');
const LEDGE = 2780;                                    // the rock shelf he stands on, in front of both valleys
const MAN0 = { x: 1250, y: LEDGE + 40, S: 380 }, MAN1 = { x: 1900, y: LEDGE + 40 };
// mountain ridge line, left → right: three peaks with the two valleys between them
const ridge = x => {
  const pk = (c, h, w) => h * Math.exp(-(((x - c) / w) ** 2));
  return 2620 - pk(250, 950, 700) - pk(2020, 900, 560) - pk(3800, 1000, 720) - 70 * (fbm(x * .003, 4, 4, 3) - .5);
};
const VALLEYS = [{ cx: 1150, w: 620 }, { cx: 2900, w: 640 }];
// the gold in a valley: a pile filling the V up to its brim, with a soft heaped top
const goldPoly = (v, fill = 1) => { const up = [], lo = [], top = 2080 + (1 - fill) * 420; for (let x = v.cx - v.w * 1.2; x <= v.cx + v.w * 1.2; x += 25) { const yb = ridge(x), heap = top - 110 * Math.max(0, Math.cos((x - v.cx) / v.w * Math.PI / 2)) ** 2; const u = Math.min(yb, heap); up.push([x, u]); lo.push([x, yb + 6]); } return [...up, ...lo.reverse()]; };

makeScene({ W, H, DUR, seed: 505,
  sources: [{ x: 2000, y: 2400, t: -9, v: 1e5, R: 1e5 }],
  build(P) {
    const { R } = P;
    // sky: warm, high clouds
    for (let i = 0; i < 40; i++) { const x = 200 + R() * 3600, y = 300 + R() * 1500, rx = 300 + R() * 400; P.wash(ellipse(x, y, rx, rx * .28, 22, R()), i % 3 ? hex('#ece2bf') : GOLD_L, { a: .1, j: rx * .15, layers: 3, edge: .08, seed: 100 + i, freq: .006 }); }
    for (const [x, y, rx] of [[900, 700, 420], [2600, 560, 480], [3500, 900, 300]]) { const pc = []; for (let k = 0; k < 10; k++) { const a = Math.PI + k / 9 * Math.PI; pc.push([x + Math.cos(a) * rx * (.85 + .3 * R()), y + Math.sin(a) * rx * .22 * (1 + .6 * R())]); } P.reserve(spline(pc, 4, true), .7, 10, x); P.wash(ellipse(x, y + 10, rx * .85, rx * .06, 18), hex('#d9b98a'), { a: .3, j: 8, edge: .2, seed: x | 0 }); }
    // the mountains
    const line = []; for (let x = 60; x <= W - 60; x += 25) line.push([x, ridge(x)]);
    const mount = [...line, [W - 60, LEDGE], [60, LEDGE]];
    P.reserve(mount, .6, 0);
    P.wash(mount, ROCK, { a: .5, j: 10, layers: 3, edge: .2, seed: 200 });
    for (const [c, w] of [[250, 700], [2020, 560], [3800, 720]]) P.wash(ellipse(c + w * .55, (ridge(c) + LEDGE) / 2 + 120, w * .6, (LEDGE - ridge(c)) * .55, 28, 2), ROCK_D, { a: .16, j: 60, layers: 3, edge: .05, seed: 210 + c, freq: .004 });   // shaded flanks, soft
    P.pen(line, { w: 2.8, seed: 220, gap: .3 }, 0, .001);
    for (let i = 0; i < 60; i++) { const x = 100 + R() * (W - 200), y0 = ridge(x) + 40 + R() * 300; if (y0 > LEDGE - 60) continue; P.pen([[x, y0], [x + 30 + R() * 50, y0 + 40 + R() * 70]], { w: 1.6, seed: 230 + i, over: 0 }, 0, .001); }
    // valley 1: full of gold from the start
    const g1 = goldPoly(VALLEYS[0]);
    P.reserve(g1, .7, 0); P.wash(g1, GOLD, { a: .62, j: 8, layers: 3, edge: .25, seed: 300 }); P.wash(g1.map(([x, y]) => [x + 40, y + 50]), GOLD_D, { a: .2, j: 30, seed: 301 });
    P.pen(g1.slice(0, g1.length / 2 | 0), { w: 2.4, seed: 302, gap: .3 }, 0, .001);
    for (let i = 0; i < 260; i++) { const x = VALLEYS[0].cx - VALLEYS[0].w + R() * VALLEYS[0].w * 2, y = 2050 + R() * 650; P.dab(x, y, 3 + R() * 7, R() * TAU, R() < .5 ? GOLD_D : GOLD_L, .4, 400 + i); }
    // the rock shelf in front
    const shelf = []; for (let x = 60; x <= W - 60; x += 40) shelf.push([x, LEDGE + 20 * Math.sin(x * .004) + 15 * (fbm(x * .01, 2, 2, 2) - .5)]);
    P.reserve([...shelf, [W - 60, H - 60], [60, H - 60]], .6, 0);
    P.wash([...shelf, [W - 60, H - 60], [60, H - 60]], hex('#c9b48f'), { a: .55, j: 14, layers: 3, seed: 500 });
    P.wash([...shelf.map(([x, y]) => [x, y + 260]), [W - 60, H - 60], [60, H - 60]], ROCK_D, { a: .18, j: 30, seed: 501 });
    P.pen(shelf, { w: 3, seed: 502, gap: .2 }, 0, .001);
    // stones and a few coins scattered on the shelf
    for (let i = 0; i < 28; i++) { const x = 120 + R() * (W - 240), y = LEDGE + 200 + R() * 1400, r = (10 + R() * 22) * (1 + (y - LEDGE) / 900); if (Math.abs(x - 1600) < 450 && y < LEDGE + 400) continue; const st = [...ellipse(x, y, r * 1.25, r * .8, 14, R()).filter(([, py]) => py <= y), [x + r * 1.25, y + r * .2], [x - r * 1.25, y + r * .2]]; P.reserve(st, .9, 0); P.wash(st, ROCK_D, { a: .6, seed: 520 + i, j: 2 }); P.wash(st.filter(([, py]) => py < y - r * .3), hex('#d8c6a4'), { a: .5, seed: 560 + i, j: 2 }); P.pen(st.slice(0, st.length - 2), { w: 1.8, seed: 580 + i, over: 0 }, 0, .001); P.wash(ellipse(x + r * .4, y + r * .25, r * 1.4, r * .25, 10), ROCK_D, { a: .25, seed: 590 + i }); }
    for (let i = 0; i < 26; i++) { const x = 300 + R() * (W - 600), y = LEDGE + 80 + R() * 600; P.wash(ellipse(x, y, 16, 6, 10), GOLD, { a: .7, seed: 600 + i }); P.pen(ellipse(x, y, 16, 6, 10), { w: 1.4, seed: 640 + i, over: 0 }, 0, .001); }
    for (let i = 0; i < 50; i++) { const x = 100 + R() * (W - 200), y = LEDGE + 120 + R() * 1500; P.pen([[x, y], [x + 50 + R() * 80, y + 3]], { w: 1.6, seed: 510 + i, over: 0 }, 0, .001); }
  },
  camera: t0 => {
    const t = t0 + O;
    const keys = [[O, 1290, 2260, .5], [T_V1, 1320, 2320, .68], [T_V2 - .2, 1360, 2330, .66], [T_V2 + 1.4, 2060, 2250, .42], [T_DUST + 1.2, 2080, 2260, .42], [T_TAUBA + .6, MAN1.x, 2420, .62], [15.25, MAN1.x, 2460, .7]];
    for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const a = keys[i - 1], b = keys[i], u = eio((t - a[0]) / (b[0] - a[0])); return { cx: lerp(a[1], b[1], u), cy: lerp(a[2], b[2], u), z: Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u)), rot: 0 }; }
    const k = keys[keys.length - 1]; return { cx: k[1], cy: k[2], z: k[3], rot: 0 };
  },
  draw: (t, D) => draw(t + O, D),
  screen: (t0, D) => { const t = t0 + O;
    dustVeil(D.ctx, eio(seg(t, 12.9, 15.25)), 42.292 + t);   // the wind keeps blowing until the earth covers everything
  },
});

function draw(t, D) {
  const { ctx } = D;
  const dust = eio(seg(t, T_DUST, T_DUST + 2.4));
  // valley 2 fills with gold when he wants it: the pen draws the heap, the gold rises from the valley floor
  const fill = eo(seg(t, T_V2 + .3, T_V2 + 2.0));
  if (fill > 0) {
    const g2 = goldPoly(VALLEYS[1], fill);
    D.shapeDyn(g2, GOLD, { a: .62, seed: 600, knock: .7, ink: 0 });
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; wash(ctx, g2.map(([x, y]) => [x + 40, y + 50]), GOLD_D, { a: .2, j: 30, seed: 601 }); ctx.restore();
    D.line(g2.slice(0, g2.length / 2 | 0), eo(seg(t, T_V2 + .3, T_V2 + 1.4)), { w: 2.4, seed: 602, gap: .3 });
    const R = rng(7); for (let i = 0; i < 120 * fill; i++) { const x = VALLEYS[1].cx - VALLEYS[1].w + R() * VALLEYS[1].w * 2, y = 2050 + (1 - fill) * 380 + R() * 650; ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rgba(R() < .5 ? GOLD_D : GOLD_L, .4); ctx.beginPath(); ctx.ellipse(x, y, 3 + R() * 6, 2 + R() * 4, R() * 3, 0, TAU); ctx.fill(); ctx.restore(); }
  }
  // glints on the gold while it is gold
  const R1 = rng(9 + D.boil(t));
  for (let i = 0; i < 30 * (1 - dust); i++) { const v = VALLEYS[i % 2]; if (i % 2 && fill < .5) continue; const x = v.cx - v.w * .8 + R1() * v.w * 1.6, y = 2100 + R1() * 500; ctx.save(); ctx.fillStyle = rgba([255, 247, 220], .85); ctx.beginPath(); ctx.ellipse(x, y, 6, 6, 0, 0, TAU); ctx.fill(); ctx.restore(); D.line([[x - 16, y], [x + 16, y]], 1, { w: 1.3, seed: i, over: 0 }, INK, .35); }
  // "إلا التراب": a wind of dust sweeps across, and the gold becomes earth
  if (dust > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rgba(mix3(C.earth, [255, 255, 255], .3), .55 * dust); ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = rgba([128, 128, 128], .65 * dust); ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  const storm = clamp(seg(t, T_DUST - .2, T_DUST + .6));
  if (storm > 0) {
    const Rd = rng(31);
    for (let i = 0; i < 16; i++) {     // drifting dust clouds
      const sp = 600 + Rd() * 500, x = ((Rd() * W + (t - T_DUST) * sp) % (W + 1600)) - 800, y = 1700 + Rd() * 1300, r = 380 + Rd() * 420;
      ctx.save(); ctx.translate(x, y); ctx.scale(1, .45); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(160,132,96,${.72 * storm})`); g.addColorStop(.55, `rgba(170,144,108,${.4 * storm})`); g.addColorStop(1, 'rgba(176,152,118,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.restore();
    }
    for (let i = 0; i < 700; i++) {    // grains on the wind
      const sp = 900 + Rd() * 900, x = ((Rd() * W + (t - T_DUST) * sp) % (W + 400)) - 200, y = 1500 + Rd() * 1700 + Math.sin(t * 3 + i) * 20;
      ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rgba(i % 3 ? C.dust : hex('#8a7356'), .85 * storm); ctx.beginPath(); ctx.ellipse(x, y, 10 + (i % 5) * 5, 3 + (i % 2), -.05, 0, TAU); ctx.fill(); ctx.restore();
    }
    for (let i = 0; i < 16; i++) {     // the wind itself, drawn
      const u = ((t - T_DUST) * 1.3 + i / 16) % 1, x0 = -200 + u * (W + 400), y0 = 1600 + (i * 157) % 1500, pts = [];
      for (let k = 0; k <= 20; k++) { const s = k / 20, r = s < .65 ? 0 : (s - .65) / .35; pts.push([x0 + s * 520, y0 - Math.sin(s * 3) * 22 - (1 - Math.cos(r * 5)) * 50 * r]); }
      D.line(pts, 1, { w: 3, wob: .6, seed: 700 + i, over: 0 }, INK, .85 * storm * Math.sin(u * Math.PI));
    }
  }
  // the man: on the shelf in front of the first valley; turns to the second, walks toward it, stops; in the light he bows his head
  const turn = eio(seg(t, T_V2 + .2, T_V2 + 1.0)), g0 = seg(t, T_V2 + .9, T_DUST + .2), go = g0 * g0 * (3 - 2 * g0), amp = clamp(6 * g0 * (1 - g0) * 1.3);
  const x = lerp(MAN0.x, MAN1.x, go), y = MAN0.y;
  const bow = eio(seg(t, T_TAUBA + .4, T_TAUBA + 1.8)), cover = eio(seg(t, T_DUST + .3, T_DUST + 1.2)) * (1 - eio(seg(t, T_TAUBA - .4, T_TAUBA + .6)));
  const base = stand({ nod: lerp(-.06, .22, bow), headYaw: lerp(-.15, .3, turn) * (1 - bow), lean: .04 * cover });
  if (cover > 0) { base.handL = [-.05, lerp(.45, .86, cover), lerp(.02, .12, cover)]; base.elbL = [-1, 0, .3]; }   // shielding his face from the dust
  const pose = mixPose(base, walk(go * 11, { nod: -.03 }), amp);
  if (new URLSearchParams(location.search).get('noman')) return;
  D.shadow(x + 18, y + 4, MAN0.S * .22, MAN0.S * .03, .3);
  D.person(HERO, pose, { x, y, S: MAN0.S, yaw: lerp(.15, -.75, turn) * (1 - bow) + bow * .1 }, { color: 1, seed: 70, boil: D.boil(t) });
}
