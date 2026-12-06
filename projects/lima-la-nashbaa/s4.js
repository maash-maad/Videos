// Scene 04 — "قد ينشغل الإنسان بجمع المال، ومنافسة الآخرين، وملاحقة المظاهر، حتى ينسى أن يسأل نفسه: هل أنا حقا بحاجة إلى كل هذا؟"
// film 31.35 → 42.25 (10.9 s). Opens as the foreground trunk from scene 03 slides off the lens.
import { mixPose, makeScene, track, clamp, lerp, TAU, rng, hex, mix3, INK, PAPER, rgba, rough, ellipse, spline, figure, drawPrims, penStroke, eio, eo, ei, seg, rect, C, HERO, stand, walk, plate, SW, SH } from './kit.js';
import { wipe } from './wipe.js';

const DUR = 10.9 + 0.708, W = 5600, H = 3800, GROUND = 2420;
const T_STOP = 8.1, T_ASK = 9.2, T_GONE = 10.55;   // T_GONE: his last sentence ends (film 41.92)
const MS = 620;
// the alley between two towers, through which the camera leaves for the valleys (scene 05 opening frame waits inside it)
// a narrow slit, no wider than he is, right behind him; the valley shows above his head
const GX = 3100, GW = 170, GL = GX - GW / 2, GR = GX + GW / 2, ZEND = 1080 / GW, VY0 = 1470, VY1 = VY0 + GW * 16 / 9, CYEND = (VY0 + VY1) / 2;
const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
const NEXT = await load('assets/s5_0.jpg'), VIEW = await load('assets/s5_0_noman.jpg');
const manX = t => { const u = seg(t, 0, T_STOP + .4); return 900 + 2200 * (2 * u - u * u); };

makeScene({ W, H, DUR, seed: 404,
  sources: [{ x: 2800, y: 1900, t: -9, v: 1e5, R: 1e5 }],
  build(P) {
    const { R } = P;
    // skyline of the financial district: tall, cool, crowded
    let x = 120;
    while (x < W - 200) {
      let w = 220 + R() * 300, top = 300 + R() * 900;
      let flank = 0;
      if (x >= GL && x < GR) { x = GR; w = 320 + R() * 120; top = -300; flank = 2; }
      else if (x < GL && x + w > GL - 120) { w = GL - x; top = -300; flank = 1; if (w < 180) { x -= 180 - w; w = GL - x; } }
      else if (x >= GL && x < GR) { x = GR; w = 320 + R() * 120; top = -300; flank = 2; }
      const col = [C.stone, hex('#b8c0c4'), hex('#c9c0ae'), hex('#a8b2b8')][Math.floor(R() * 4)];
      const poly = rect(x, top, x + w, GROUND - 40);
      if (flank) { P.reserve(poly, .95, 0); P.wash(flank === 1 ? rect(x + w - 70, top, x + w, GROUND - 40) : rect(x, top, x + 70, GROUND - 40), C.violet, { a: .22, seed: 870 + flank, j: 6 }); }
      P.shape(poly, flank ? hex(flank === 1 ? '#8f989e' : '#9aa3a8') : col, { a: flank ? .7 : .45, seed: x | 0, t0: 0, du: .001, w: 2.4, shade: rect(x + w * .7, top, x + w, GROUND - 40) });
      for (let r = top + 60; r < GROUND - 160; r += 70 + R() * 30) { if (R() < .3) continue; const k = 2 + Math.floor(R() * 3); for (let c = 0; c < k; c++) { const wx = x + 30 + c * (w - 60) / k; P.pen([[wx, r], [wx + (w - 60) / k * .55, r + 1]], { w: 1.6, wob: .5, seed: (r * 7 + c + x) | 0, over: 1 }, 0, .001); } }
      if (R() < .4) P.wash(rect(x + 20, top + 40, x + w - 20, top + 260), hex('#d9e2e6'), { a: .25, seed: (x | 0) + 5 });
      x += w + 20 + R() * 60;
    }
    // haze at their feet
    P.wash(rect(80, GROUND - 400, W - 80, GROUND - 20), hex('#e7e1d2'), { a: .35, seed: 40, j: 40 });
    // pavement and street
    P.wash(rect(80, GROUND - 40, W - 80, GROUND + 200), C.stone, { a: .42, seed: 41, j: 10 });
    P.pen([[100, GROUND - 40], [W - 100, GROUND - 38]], { w: 2.8, seed: 42 }, 0, .001);
    P.pen([[100, GROUND + 200], [W - 100, GROUND + 202]], { w: 2.8, seed: 43 }, 0, .001);
    for (let i = 0; i < 40; i++) { const px = 140 + i * 140; P.pen([[px, GROUND + 200], [px + 60, GROUND - 40]], { w: 1.4, seed: 44 + i, over: 0 }, 0, .001); }
    P.wash(rect(80, GROUND + 200, W - 80, H - 80), hex('#8c8a80'), { a: .3, seed: 45, j: 10 });
    for (let i = 0; i < 18; i++) { const px = 200 + i * 300; P.pen([[px, GROUND + 560], [px + 140, GROUND + 561]], { w: 3, seed: 90 + i }, 0, .001); }
  },
  camera: t => { const k = track([[0, 1250, 1880, .98], [T_STOP + .6, 3200, 1880, .96], [T_GONE - .3, 3110, 1900, 1.0], [DUR, GX, CYEND, ZEND]])(t); return k; },
  draw,
  screen: (t, D) => { wipe(D.ctx, seg(t, 0, .8), 'out'); const a = seg(t, DUR - .2, DUR); if (a > 0) { D.ctx.save(); D.ctx.globalAlpha = a; D.ctx.drawImage(NEXT, 0, 0, SW, SH); D.ctx.restore(); } },
});

// ---------- the crowd ----------
// men in cool blue-grey suits; women in long loose abayas and hijabs — the hero's olive is the only warm colour in the race
const MEN = [hex('#7f8794'), hex('#6c7686'), hex('#76808a'), hex('#8a909a'), hex('#5f6875')].map((top, i) => ({ skin: hex(['#c99a78', '#b5845f', '#d7ab8a'][i % 3]), hair: hex('#2e241e'), shortHair: 1, faceless: 1, sleeve: 'long', pants: 1, robe: 0, torso: [.09, .095, .118], shoe: hex('#3a3030'), top, bottom: mix3(top, hex('#2f343c'), .55) }));
const WOMEN = [[hex('#3e4552'), hex('#5b6270')], [hex('#55504c'), hex('#8a8580')], [hex('#6b7280'), hex('#3e4552')], [hex('#4a4f58'), hex('#9aa0a8')]].map(([abaya, scarf], i) => ({ skin: hex(['#c99a78', '#d7ab8a'][i % 2]), hair: scarf, hijab: scarf, faceless: 1, sleeve: 'long', robe: .98, flare: .075, torso: [.08, .082, .1], shoe: hex('#2f2a28'), top: abaya, bottom: abaya }));
const R0 = rng(77);
// spread in three depth lanes and evenly along the street, so nobody walks inside anybody else
const CROWD = [...Array(30)].map((_, i) => {
  const lane = i % 3, dir = lane === 1 ? -1 : 1, woman = i % 5 === 1 || i % 5 === 3, depth = lane / 2;
  return { dir, y: GROUND - 40 + lane * 50, S: MS * (.88 + depth * .16) * (woman ? .94 : 1), v: (lane === 1 ? 520 : 600 + (i % 4) * 40) * dir, x0: (Math.floor(i / 3) * 560 + lane * 190 + R0() * 120) % W, look: woman ? WOMEN[i % WOMEN.length] : MEN[i % MEN.length], phone: !woman && R0() < .4, case: !woman && R0() < .5, bag: woman && R0() < .6, seed: 200 + i };
});
const wrap = (x) => ((x % W) + W) % W;

function carrot(D, x, y, s, col, ph, a) {      // distant figure: a wash blob, two leg lines, a head dot
  const { ctx } = D;
  const body = ellipse(x, y - 70 * s, 18 * s, 34 * s, 10);
  drawPrims(ctx, [{ k: 'knock', poly: body, a: .5 }, { k: 'wash', poly: body, col, a: .55 * a, seed: (x | 0) % 97, j: 2 }], {});
  D.line([[x - 4 * s, y - 40 * s], [x - 9 * s + Math.sin(ph) * 7 * s, y]], 1, { w: 1.6, wob: .3, seed: 3, over: 0 }, INK, .8);
  D.line([[x + 4 * s, y - 40 * s], [x + 9 * s - Math.sin(ph) * 7 * s, y]], 1, { w: 1.6, wob: .3, seed: 4, over: 0 }, INK, .8);
  ctx.save(); ctx.fillStyle = rgba(INK, .85); ctx.beginPath(); ctx.arc(x, y - 112 * s, 9 * s, 0, TAU); ctx.fill(); ctx.restore();
}

function alley(D) {
  const { ctx } = D, y1 = GROUND - 40, y0 = VY0;
  ctx.save(); ctx.beginPath(); ctx.rect(GL, -400, GW, y1 + 400); ctx.clip();
  const g = ctx.createLinearGradient(0, 0, 0, y0 + 2); g.addColorStop(0, 'rgb(244,238,218)'); g.addColorStop(1, 'rgb(238,228,205)');
  ctx.fillStyle = g; ctx.fillRect(GL, -400, GW, y0 + 402);
  ctx.fillStyle = 'rgb(184,165,136)'; ctx.fillRect(GL, VY1 - 2, GW, y1 - VY1 + 2);   // the valley's ground runs on down behind him
  ctx.drawImage(VIEW, GL, y0, GW, VY1 - y0);
  const back = eio(seg(D.t, T_GONE + .2, DUR - .15));            // he is there now, in front of the valley
  if (back > 0) { ctx.globalAlpha = back; ctx.drawImage(NEXT, GL, y0, GW, VY1 - y0); }
  ctx.restore();
  // the towers' inner edges, inked again over the view
  D.line([[GL, -300], [GL, y1]], 1, { w: 2.8, seed: 801, over: 0 }); D.line([[GR, -300], [GR, y1]], 1, { w: 2.8, seed: 802, over: 0 });
}

function draw(t, D) {
  const { ctx } = D;
  D.t = t; alley(D);
  const gone = seg(t, 9.3, 10.3);
  const drainK = eio(seg(t, T_STOP + .2, T_ASK + .8));     // when he stops, the race loses its colour
  // far stream
  // mid crowd + him, sorted by depth
  const items = CROWD.map(c => ({ y: c.y, c }));
  items.push({ y: GROUND + 30, me: true });
  items.sort((a, b) => a.y - b.y);
  const mx = manX(t), walking = t < T_STOP + .5;
  for (const it of items) {
    if (it.me) {
      const stop = seg(t, T_STOP, T_STOP + .5), uu = seg(t, 0, T_STOP + .4);
      const ph = (mx - 900) / MS * 6.4, amp = clamp((1 - uu) * 3);
      const pose = mixPose(stand({ nod: 0 }), walk(ph, { nod: -.04 }), amp);
      ctx.save(); ctx.globalAlpha = 1 - eio(seg(t, T_GONE - .1, T_GONE + .55));
      if (ctx.globalAlpha > 0) {
        D.shadow(mx + 20, GROUND + 34, MS * .2, MS * .03, .3);
        D.person(HERO, pose, { x: mx, y: GROUND + 30, S: MS, yaw: stop > .5 ? lerp(Math.PI / 2, .15, eio(seg(t, T_ASK - .2, T_ASK + .7))) : Math.PI / 2 }, { color: 1, seed: 70, boil: D.boil(t) });
      }
      ctx.restore();
      continue;
    }
    const c = it.c; const x = wrap(c.x0 + c.v * t);
    if (Math.abs(x - D.cam.cx) > 1300) continue;
    const ph = x / c.S * 6.4 * c.dir;
    let pose = walk(ph, { nod: c.phone ? .35 : -.03 });
    if (c.look.hijab) pose = mixPose(stand({ nod: -.03 }), pose, .62);   // shorter steps in a long abaya
    if (c.phone) { pose.handR = [.06, .62, .2]; pose.elbR = [1, -1, 0]; }
    D.shadow(x + 20, c.y + 4, c.S * .18, c.S * .028, .22 * (1 - gone));
    const prims = figure(c.look, pose, { x, y: c.y, S: c.S, yaw: c.dir > 0 ? Math.PI / 2 : -Math.PI / 2 }, { seed: c.seed, boil: D.boil(t) });
    if (gone >= 1) continue;
    ctx.save(); ctx.globalAlpha = (1 - .45 * drainK) * (1 - gone); drawPrims(ctx, prims, { color: .85 * (1 - drainK * .45) }); ctx.restore();
    if ((c.case || c.bag) && !c.phone && prims.hand) { const h = prims.hand.L ?? prims.hand.R; if (h) { ctx.save(); ctx.globalAlpha = (1 - .55 * drainK) * (1 - gone); D.shapeDyn(c.bag ? rect(h[0] - 22, h[1] + 4, h[0] + 22, h[1] + 50) : rect(h[0] - 34, h[1] + 6, h[0] + 34, h[1] + 56), c.bag ? hex('#7a6a58') : hex('#5a4a3a'), { a: .7 * (1 - drainK * .8), seed: c.seed + 1, w: 2 }); ctx.restore(); } }
  }
}
