// Scene 09 — "تذكر… ليس الغنى أن تملك كل شيء، وإنما الغنى أن لا يستعبدك ما لم تمتلكه. فاسع، واعمل، واطلب الحلال، لكن لا تجعل الدنيا تسكن قلبك."
// film 96.2 → 109.6 (13.4 s). Opens out of the green leaves of scene 08; ends on the whole page, ready to be laid above scene 10's second page.
import { greatTree } from './tree.js';
import { makeScene, track, clamp, lerp, TAU, rng, hex, mix3, INK, PAPER, rgba, rough, ellipse, spline, drawPrims, penStroke, eio, eo, ei, seg, rect, C, HERO, stand, walk, sit, V, plate, chairSit, SW, SH, LEAF_G } from './kit.js';

const DUR = 23.817, W = 2400, H = 3000;   // now also carries the closing (film 96.25 → 120.07): no second page, the camera only draws nearer
const T_GHINA = 1.4, T_SAY = 7.63, T_HEART = 10.68;
const ME = { x: 1020, y: 2140, S: 560 };
export const S9_END_CAM = { cx: 1200, cy: 1956, z: .45 };
const VIG = [
  { x: 720, y: 470, t: T_SAY + .05, kind: 'work' },
  { x: 1690, y: 470, t: T_SAY + .95, kind: 'feed' },
  { x: 1650, y: 2620, t: T_SAY + 1.85, kind: 'help' },
];

makeScene({ W, H, DUR, seed: 909,
  sources: [{ x: 1250, y: 1500, t: -9, v: 1e5, R: 1e5 }],
  build(P) {
    const { R } = P;
    // sky with soft gold light, distant hills
    P.wash(rect(0, 0, W, 2000), hex('#ece6cf'), { a: .45, seed: 9, j: 30, layers: 3 });
    for (let i = 0; i < 26; i++) { const x = 200 + R() * 2000, y = 200 + R() * 1500, rx = 260 + R() * 300; P.wash(ellipse(x, y, rx, rx * .35, 20, R()), i % 3 ? hex('#ece2bf') : hex('#dfe2c4'), { a: .12, j: rx * .15, layers: 3, edge: .08, seed: 30 + i, freq: .006 }); }
    const hillA = []; for (let x = 60; x <= W - 60; x += 40) hillA.push([x, 1850 - 120 * Math.sin(x * .0016 + 1) - 40 * Math.sin(x * .006)]);
    P.wash([...hillA, [W - 60, 2200], [60, 2200]], mix3(C.grass, C.haze, .45), { a: .45, seed: 40, j: 12 }); P.pen(hillA, { w: 2, seed: 41, gap: .4 }, 0, .001);
    // the near hill he sits on
    const hillB = []; for (let x = 60; x <= W - 60; x += 40) hillB.push([x, 2120 + 90 * Math.sin((x - 400) * .0012) + 25 * Math.sin(x * .01)]);
    P.reserve([...hillB, [W - 60, H - 60], [60, H - 60]], .6, 0);
    P.wash([...hillB, [W - 60, H - 60], [60, H - 60]], C.grass, { a: .55, seed: 42, j: 14, layers: 3 });
    P.wash([...hillB.map(([x, y]) => [x, y + 160]), [W - 60, H - 60], [60, H - 60]], C.grassD, { a: .2, seed: 43, j: 30 });
    P.pen(hillB, { w: 2.6, seed: 44, gap: .3 }, 0, .001);
    for (let i = 0; i < 120; i++) { const x = 100 + R() * (W - 200), y = 2200 + R() * 700, s = .6 + R() * .8; P.pen([[x, y], [x + 5 * s, y - 24 * s]], { w: 1.6, seed: 100 + i, over: 0 }, 0, .001); }
    for (let i = 0; i < 40; i++) P.dab(100 + R() * (W - 200), 2250 + R() * 650, 5 + R() * 6, R() * TAU, R() < .5 ? hex('#efe3a6') : hex('#f1f0e6'), .6, 900 + i);
    // the great tree
    greatTree(P);
    // shade under the tree and light through the leaves
    P.wash(ellipse(1280, 2190, 560, 90, 24, 1), C.grassD, { a: .3, seed: 52, j: 20 });
    for (let i = 0; i < 4; i++) P.wash([[900 + i * 160, 1500], [960 + i * 160, 1500], [760 + i * 200, 2300], [660 + i * 200, 2300]], C.lit, { a: .1, seed: 53 + i, j: 20 });
    // vignette frames (empty ovals; their drawings arrive when the voice says "فاسع، واعمل، واطلب الحلال")
    
  },
  camera: track([[0, 1300, 1100, 1.7], [3.0, 1120, 1750, .86], [T_SAY - 1.0, 1080, 1880, .98], [T_SAY + .7, 1200, 1490, .7], [T_HEART, 1200, 1495, .7], [14.8, 1180, 1530, .72], [DUR, 1090, 1930, 1.12]]),
  draw,
  screen: (t, D) => { card(D.ctx, t); },
});

function vignette(D, v, t) {
  const ink = seg(t, v.t + .2, v.t + 1.1), col = eo(seg(t, v.t + .6, v.t + 1.4)), out = 1 - eio(seg(t, 13.6, 15.0)); if (ink <= 0 || out <= 0) return;
  const { ctx } = D; ctx.save(); ctx.globalAlpha = out; ctx.translate(v.x, v.y); ctx.scale(.8, .8); ctx.translate(-v.x, -v.y);
  D.line(rough(ellipse(v.x, v.y, 380, 300, 40), 10, 7), seg(t, v.t, v.t + .5), { w: 2.6, seed: 200, gap: .3 });
  ctx.save(); ctx.beginPath(); rough(ellipse(v.x, v.y, 376, 296, 40), 10, 7).forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.clip();
  D.shapeDyn(rect(v.x - 400, v.y + 120, v.x + 400, v.y + 320), C.wood, { a: .35, color: col, ink: 0, knock: 0 });
  const S = 380, by = v.y + 150;
  if (v.kind === 'work') {
    D.shapeDyn(rect(v.x + 10, by - 140, v.x + 230, by - 124), C.woodD, { color: col, ink, w: 2 });
    D.shapeDyn([[v.x + 120, by - 144], [v.x + 180, by - 144], [v.x + 150, by - 230], [v.x + 140, by - 226]], hex('#7d848a'), { color: col, ink, w: 1.8 });
    D.person(HERO, { hipY: .27, lean: .14, nod: .2, footL: V(-.1, .02, .24), footR: V(.1, .02, .26), handL: V(-.06, .47, .3 + Math.sin(t * 15) * .01), handR: V(.06, .47, .31), elbL: V(-1, -.6, 0), elbR: V(1, -.6, 0) }, { x: v.x - 80, y: by, S, yaw: Math.PI / 2 }, { t, t0: v.t + .2, t1: v.t + 1.1, color: col, seed: 300, boil: D.boil(t) });
  } else if (v.kind === 'feed') {
    D.shapeDyn(rect(v.x - 200, by - 120, v.x + 220, by - 104), C.wood, { color: col, ink, w: 2 });
    for (const [dx, c] of [[-120, C.bread], [-10, C.red], [100, hex('#c9a45a')]]) D.shapeDyn(ellipse(v.x + dx, by - 132, 40, 14, 12), c, { color: col, ink, w: 1.6 });
    const kid = { ...HERO, top: hex('#c9a45a'), bottom: hex('#6b5a48') };
    D.person(kid, stand({ nod: -.1 }), { x: v.x + 190, y: by, S: S * .62, yaw: -Math.PI * .6 }, { t, t0: v.t + .3, t1: v.t + 1.1, color: col, seed: 310, boil: D.boil(t) });
    const pl = eio(seg(t, v.t + .9, v.t + 1.6));
    const p = D.person(HERO, { ...stand({ nod: .12 }), handL: V(-.08, lerp(.6, .5, pl), .3), handR: V(.08, lerp(.6, .5, pl), .3), elbL: V(-1, -.6, 0), elbR: V(1, -.6, 0), lean: .1 * pl }, { x: v.x - 170, y: by, S, yaw: Math.PI / 2 }, { t, t0: v.t + .2, t1: v.t + 1.1, color: col, seed: 311, boil: D.boil(t) });
    if (p.hand) { const h = p.hand.R; D.shapeDyn(ellipse(h[0] + 12, h[1] - 6, 46, 14, 12), C.stone, { color: col, ink, w: 1.6 }); }
  } else {
    // helping an old man up a step
    const elder = { ...HERO, top: hex('#e4dccb'), bottom: hex('#c9bfa8'), hair: hex('#d9d4c8'), robe: .97, pants: 0, wide: 0, flare: .08 };
    D.shapeDyn(rect(v.x - 40, by - 50, v.x + 300, by), C.stone, { color: col, ink, w: 2 });
    const k = eio(seg(t, v.t + 1.0, v.t + 2.2));
    D.person(elder, { ...stand({ nod: .15 }), lean: .18 }, { x: v.x + lerp(-30, 60, k), y: by - 50 * k, S: S * .92, yaw: Math.PI / 2 }, { t, t0: v.t + .3, t1: v.t + 1.1, color: col, seed: 320, boil: D.boil(t) });
    D.person(HERO, { ...stand({ nod: .06 }), handR: V(.2, .52, .22), elbR: V(1, -.5, 0) }, { x: v.x - 150 + 60 * k, y: by, S, yaw: Math.PI / 2 }, { t, t0: v.t + .2, t1: v.t + 1.1, color: col, seed: 321, boil: D.boil(t) });
  }
  ctx.restore(); ctx.restore();
}

function draw(t, D) {
  const { ctx } = D;
  // falling leaves and a light breeze
  const R = rng(5);
  for (let k = 0; k < 34; k++) { const t0 = R() * 22, x0 = 700 + R() * 1200, u = t - t0; if (u < 0 || u > 4) continue; const x = x0 + u * 90 + Math.sin(u * 2.4 + k) * 50, y = 1400 + u * 200; ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rgba(k % 3 ? LEAF_G.light : hex('#d9b860'), .75); ctx.beginPath(); ctx.ellipse(x, y, 13, 6, u * 3 + k, 0, TAU); ctx.fill(); ctx.restore(); }
  // him: seated in the grass under the tree, calm, shoulders relaxed; breathing
  const up = eio(seg(t, 15.8, 16.8)) * (1 - eio(seg(t, 18.6, 19.8)));   // he lifts his head to the passing birds, then settles
  const pose = sit({ side: .03, headYaw: .12 + .04 * Math.sin(t * .5) + .25 * up, lean: -.06 + .01 * Math.sin(t * 1.1) - .04 * up, nod: -.04 - .2 * up });
  D.shadow(ME.x + 30, ME.y + 10, ME.S * .3, ME.S * .045, .25);
  D.person(HERO, pose, { x: ME.x, y: ME.y, S: ME.S, yaw: .35 }, { color: 1, seed: 70, boil: D.boil(t) });
  for (const v of VIG) vignette(D, v, t);
  life(D, t);
}

// ---------- life under the tree: birds crossing, butterflies, grass in the breeze ----------
function bird(D, x, y, s, ph, a = 1) {
  const f = Math.sin(ph) * .8;
  D.line([[x - 22 * s, y - 10 * s * f], [x - 9 * s, y - 2 * s], [x, y + 3 * s], [x + 9 * s, y - 2 * s], [x + 22 * s, y - 10 * s * f]], 1, { w: 2.2, wob: .2, seed: 5, over: 0 }, INK, .85 * a);
}
function life(D, t) {
  const { ctx } = D;
  // two flocks: one far and high early, one closer as he looks up
  for (const [t0, y0, n, sc, sp, dir] of [[2.0, 520, 5, .8, 260, 1], [14.6, 760, 7, 1.15, 330, -1], [20.5, 420, 4, .7, 240, 1]]) {
    const u = t - t0; if (u < 0 || u > 9) continue;
    for (let k = 0; k < n; k++) { const x = (dir > 0 ? 200 : 2200) + dir * (u * sp - k * 70) , y = y0 + Math.sin(u * .7 + k) * 30 + (k % 2) * 40 + k * 14; bird(D, x, y, sc, t * 9 + k * 1.3); }
  }
  // two butterflies over the grass near him
  for (const [cx, cy, c, k] of [[760, 2260, hex('#e9d27a'), 0], [1480, 2300, hex('#f0efe6'), 1]]) {
    const u = t * .6 + k * 2, x = cx + Math.sin(u) * 180 + Math.sin(u * 2.3) * 60, y = cy + Math.cos(u * 1.3) * 70 - Math.abs(Math.sin(u * 3)) * 40, fl = Math.abs(Math.sin(t * 14 + k));
    for (const sx of [-1, 1]) { ctx.save(); ctx.fillStyle = rgba(c, .9); ctx.strokeStyle = rgba(INK, .7); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(x + sx * 9 * fl, y, 10 * fl + 2, 7, sx * .4, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
  }
  // grass blades in the foreground bend with the breeze
  const R = rng(11);
  for (let i = 0; i < 70; i++) { const x = 300 + R() * 1800, y = 2300 + R() * 560, h = 26 + R() * 30, w = Math.sin(t * 1.6 + x * .004) * 10 + 6;
    D.line([[x, y], [x + w * .4, y - h * .55], [x + w, y - h]], 1, { w: 1.6, wob: .2, seed: 40 + i, over: 0 }, mix3(C.grassD, INK, .3), .7); }
}

// ---------- the channel's card at the very end ----------
const TITLE = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'assets/channel_title.png'; });
function card(ctx, t) {
  const a = eio(seg(t, 21.3, 22.1)); if (a <= 0) return;
  const w = 470, h = 186, x = (SW - w) / 2, y = 1390 + (1 - a) * 24, r = 32;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(246,241,228,.86)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = 'rgba(70,58,44,.25)'; ctx.lineWidth = 2; ctx.stroke();
  const tw = 290, th = tw * TITLE.height / TITLE.width; ctx.drawImage(TITLE, (SW - tw) / 2, y + 24, tw, th);
  ctx.fillStyle = 'rgba(92,84,74,.95)'; ctx.font = '500 28px "DejaVu Sans", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillText('@maash.maad', SW / 2, y + h - 26);
  ctx.restore();
}
