// Scene 06 — "ليست المشكلة في أن تطلب الرزق… إنما المشكلة أن يصبح قلبك أسيرا لما لا تملك، فتنسى شكر ما بين يديك."
// film 57.542 → 71.39 (13.85 s). Opens as the dust wind of scene 05 clears; he works at his laptop; the thought comes,
// he stops, takes the phone from the desk; the camera goes into its screen: a feed — the villa, the car, the money — one by one.
import { feed, POST } from './feed.js';
import { makeScene, track, clamp, lerp, TAU, rng, hex, mix3, INK, PAPER, rgba, ellipse, spline, eio, eo, seg, rect, C, HERO, V, plate, chairSit, SW, SH, LEAF_G, dustVeil, mixPose } from './kit.js';

const DUR = 13.85, W = 2600, H = 4200;
// real proportions: he is 890 units tall (≈175 cm → 1 cm ≈ 5.1 units)
const S = 890, FLOOR = 3100, TOP = FLOOR - 410, MX = 965;          // desk top 80 cm
const DX0 = 1080, DX1 = 1640;                                      // desk 110 cm
const PHONE0 = [1345, TOP - 3];                                    // the phone lying on the desk (15 cm)
const T_STOP = 6.5, T_REACH = 7.1, T_LIFT = 7.9, T_UP = 8.7, T_ZOOM = 8.6, T_OPEN = 9.25, T_FULL = 9.95;
const T_S1 = 10.6, T_S2 = 11.75;
const PW = 40, PH = 72;
const SEATED = { ...HERO, shirtLen: .03 };                       // seated, the shirt ends on the seat instead of hanging through it                                            // phone in hand: 8 × 14 cm, screen-facing

const cam = track([
  [0, 1180, 2700, .98], [T_STOP, 1170, 2690, 1.06], [T_UP, 1130, 2600, 1.22],
  [T_OPEN + .25, 0, 0, 3.4],                                       // filled at runtime: the phone's centre
]);
let PHC = [1150, 2440];
const camera = t => {
  if (t <= T_UP) return cam(t);
  const a = cam(T_UP), u = eio(seg(t, T_UP, T_OPEN + .25));
  return { cx: lerp(a.cx, PHC[0], u), cy: lerp(a.cy, PHC[1], u), z: Math.exp(lerp(Math.log(a.z), Math.log(3.4), u)), rot: 0 };
};

makeScene({ W, H, DUR, seed: 606,
  sources: [{ x: 1300, y: 2600, t: -9, v: 1e5, R: 1e5 }],
  build(P) {
    const { R } = P;
    // the room: wall, window with a tree outside, floor
    P.wash(rect(80, 900, W - 80, FLOOR), C.wall, { a: .4, seed: 10, j: 20, layers: 3 });
    const WX0 = 1260, WX1 = 1720, WY0 = 2040, WY1 = 2600;        // window 90 × 110 cm, sill 98 cm above the floor
    P.reserve(rect(WX0, WY0, WX1, WY1), .9, 0);
    P.wash(rect(WX0, WY0, WX1, WY1), hex('#d6e0d6'), { a: .35, seed: 11, j: 10 });
    P.foliage([{ x: 1400, y: 2280, r: 120 }, { x: 1600, y: 2180, r: 140 }, { x: 1560, y: 2420, r: 100 }], { seed: 12, dens: 1.1, scale: 1.2, base: .8 });
    for (const [a, b] of [[[WX0, WY0], [WX1, WY0]], [[WX1, WY0], [WX1, WY1]], [[WX1, WY1], [WX0, WY1]], [[WX0, WY1], [WX0, WY0]], [[(WX0 + WX1) / 2, WY0], [(WX0 + WX1) / 2, WY1]], [[WX0, 2300], [WX1, 2300]]]) P.pen([a, b], { w: 3, seed: (a[0] + b[1]) | 0, smooth: false }, 0, .001);
    P.wash(rect(WX0 - 40, WY1, WX1 + 40, WY1 + 40), C.sill, { a: .5, seed: 13 }); P.pen([[WX0 - 40, WY1], [WX1 + 40, WY1]], { w: 2.6, seed: 14 }, 0, .001);
    P.wash([[WX0, WY1 + 40], [WX1, WY1 + 40], [WX1 + 260, FLOOR], [WX0 + 180, FLOOR]], C.lit, { a: .18, seed: 15, j: 30 });
    // a framed picture and a shelf on the wall behind him
    P.shape(rect(560, 2060, 780, 2340), C.woodD, { a: .5, seed: 20, t0: 0, du: .001 }); P.shape(rect(584, 2084, 756, 2316), hex('#cfd6c4'), { a: .45, seed: 21, t0: 0, du: .001 });   // a 47 × 59 cm picture
    P.wash(ellipse(640, 2230, 70, 46, 16), LEAF_G.light, { a: .4, seed: 22 });
    // floor
    P.wash(rect(80, FLOOR, W - 80, H - 80), C.wood, { a: .45, seed: 36, j: 14, layers: 3 });
    P.pen([[100, FLOOR], [W - 100, FLOOR + 3]], { w: 3, seed: 37 }, 0, .001);
    for (let i = 0; i < 9; i++) { const y = FLOOR + 80 + i * 110; P.pen([[120 + R() * 400, y], [800 + R() * 1500, y + 3]], { w: 1.6, seed: 38 + i, gap: .6 }, 0, .001); }
    P.wash(ellipse(1250, FLOOR + 30, 520, 40, 20), C.woodD, { a: .25, seed: 49 });
    // the desk (110 cm deep in this side view, 80 cm high)
    P.shape(rect(DX0, TOP, DX1, TOP + 34), C.woodD, { a: .62, seed: 50, t0: 0, du: .001 });
    P.shape(rect(DX0 + 24, TOP + 34, DX0 + 56, FLOOR), C.woodD, { a: .55, seed: 51, t0: 0, du: .001 });
    P.shape(rect(DX1 - 56, TOP + 34, DX1 - 24, FLOOR), C.woodD, { a: .55, seed: 52, t0: 0, du: .001 });
    P.shape(rect(DX1 - 330, TOP + 34, DX1 - 56, TOP + 150), C.wood, { a: .5, seed: 53, t0: 0, du: .001, lines: [[[DX1 - 220, TOP + 92], [DX1 - 166, TOP + 92]]] });
    // the chair: seat 45 cm, back 45 cm above it
    P.shape(rect(836, TOP + 172, 1066, TOP + 204), C.brown, { a: .6, seed: 60, t0: 0, du: .001 });
    P.shape(rect(846, TOP - 190, 876, FLOOR), C.brown, { a: .6, seed: 61, t0: 0, du: .001 });
    P.shape(rect(1034, TOP + 204, 1060, FLOOR), C.brown, { a: .6, seed: 62, t0: 0, du: .001 });
    // on the desk: the laptop (32 cm), a mug, a small plant
    P.shape(rect(1150, TOP - 12, 1312, TOP), hex('#8f969c'), { a: .62, seed: 70, t0: 0, du: .001 });
    P.shape([[1300, TOP - 12], [1314, TOP - 12], [1350, TOP - 116], [1336, TOP - 120]], hex('#6f767c'), { a: .65, seed: 71, t0: 0, du: .001 });
    P.shape([[1478, TOP], [1474, TOP - 52], [1522, TOP - 52], [1518, TOP]], C.beige, { a: .55, seed: 72, t0: 0, du: .001 });
    P.pen(spline([[1522, TOP - 42], [1544, TOP - 34], [1520, TOP - 16]], 6), { w: 2.2, seed: 73, over: 0 }, 0, .001);
    P.shape([[1560, TOP], [1552, TOP - 60], [1612, TOP - 60], [1604, TOP]], hex('#9a6a48'), { a: .6, seed: 74, t0: 0, du: .001 });
    P.foliage([{ x: 1582, y: TOP - 110, r: 60 }], { seed: 75, dens: 1, scale: .6, base: .7 });
  },
  camera,
  draw,
  screen,
});

// ---------- the man ----------
function draw(t, D) {
  const { ctx } = D;
  const tp = Math.sin(t * 17) * .012, tp2 = Math.cos(t * 21) * .012, typing = 1 - seg(t, T_STOP - .2, T_STOP + .2);
  const look = eio(seg(t, T_STOP, T_REACH)), reach = eio(seg(t, T_REACH, T_LIFT)), lift = eio(seg(t, T_LIFT, T_UP));
  // hands on the keyboard, elbows down by his sides (not reaching): forearms ≈ level
  const kL = V(-.07, .47 + tp * typing, .24), kR = V(.07, .47 + tp2 * typing, .26);
  const onPhone = V(.05, (FLOOR - PHONE0[1]) / S + .01, (PHONE0[0] - MX) / S - .02);
  const atFace = V(.03, .6, .26);
  let handR = kR;
  if (reach > 0) handR = [lerp(kR[0], onPhone[0], reach), lerp(kR[1], onPhone[1], reach) + Math.sin(reach * Math.PI) * .05, lerp(kR[2], onPhone[2], reach)];
  if (lift > 0) handR = [lerp(onPhone[0], atFace[0], lift), lerp(onPhone[1], atFace[1], lift), lerp(onPhone[2], atFace[2], lift)];
  const handL = lift > 0 ? V(lerp(-.07, -.03, lift), lerp(.47, .55, lift), lerp(.24, .24, lift)) : kL;   // left hand comes up to steady the phone
  const pose = chairSit({ hipY: .305, lean: lerp(.1, .16, reach) - .04 * lift, nod: lerp(.2, .3, look) + .06 * lift, headYaw: 0,
    handL, handR, elbL: V(-.3, -1, -.2), elbR: V(.3, -1, -.2), footL: V(-.08, .02, .3), footR: V(.08, .02, .33) });
  D.shadow(MX + 80, FLOOR + 6, S * .25, S * .03, .3);
  const prims = D.person(SEATED, pose, { x: MX, y: FLOOR, S, yaw: Math.PI / 2 }, { color: 1, seed: 70, boil: D.boil(t) });
  // laptop screen glow while he works
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = rgba([205, 225, 240], .5 * (1 - .6 * look)); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(1301, TOP - 16); ctx.lineTo(1334, TOP - 112); ctx.stroke(); ctx.restore();
  // the phone
  const hR = prims.hand?.R ?? [MX + 300, FLOOR - 420];
  if (lift < .35) {
    const p = reach >= 1 && lift > 0 ? [lerp(PHONE0[0], hR[0] + 10, lift / .35), lerp(PHONE0[1], hR[1], lift / .35)] : PHONE0;
    D.shapeDyn(rect(p[0] - 38, p[1] - 7, p[0] + 38, p[1]), hex('#3a3f45'), { a: .8, seed: 90, w: 2 });
    if (reach < 1) { ctx.save(); ctx.fillStyle = rgba([210, 228, 240], .7 * eo(seg(t, T_STOP - .1, T_STOP + .3))); ctx.fillRect(p[0] - 30, p[1] - 8, 60, 2); ctx.restore(); }   // it lights up: a notification
  } else {
    const k = clamp((lift - .35) / .65), c = [hR[0] + lerp(10, 22, k), hR[1] - lerp(10, 30, k)];
    PHC = c;
    const body = rect(c[0] - PW / 2, c[1] - PH / 2, c[0] + PW / 2, c[1] + PH / 2);
    D.shapeDyn(body, hex('#2f3439'), { a: .85, seed: 91, w: 1.6 });
    phoneScreen(ctx, c[0] - PW / 2 + 3, c[1] - PH / 2 + 4, PW - 6, (PW - 6) * 16 / 9, t, D);
  }
}

const scrollAt = t => POST * (eio(seg(t, T_S1, T_S1 + .55)) + eio(seg(t, T_S2, T_S2 + .55)));
const likedAt = t => i => { const st = [10.2, T_S1 + .9, T_S2 + .9][i]; return st === undefined ? 0 : eo(seg(t, st, st + .35)); };
const phoneScreen = (ctx, x, y, w, h, t, D) => feed(ctx, x, y, w, h, scrollAt(t), D, likedAt(t));

// ---------- screen space: dust clears at the start; the phone screen opens to full frame ----------
function screen(t, D) {
  const { ctx } = D;
  dustVeil(ctx, 1 - eio(seg(t, 0, 1.7)), 57.542 + t);
  const o = eio(seg(t, T_OPEN, T_FULL));
  if (o > 0) {
    const c = D.cam, sx = SW / 2 + (PHC[0] - c.cx) * c.z, sy = SH / 2 + (PHC[1] - c.cy) * c.z;   // the phone's centre on screen
    const w0 = (PW - 6) * c.z, h0 = w0 * 16 / 9;
    const w = lerp(w0, SW, o), h = lerp(h0, SH, o), x = lerp(sx - w0 / 2, 0, o), y = lerp(sy - h0 / 2 + 1 * c.z, 0, o);
    const bz = lerp(3 * c.z, 26, o);                                 // the bezel grows out past the frame edges
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = rgba(INK, .25 * o); ctx.fillRect(0, 0, SW, SH);
    ctx.fillStyle = 'rgb(47,52,57)'; ctx.fillRect(x - bz, y - bz * 1.3, w + 2 * bz, h + 2.6 * bz);
    ctx.restore();
    phoneScreen(ctx, x, y, w, h, t, D);
  }
}
