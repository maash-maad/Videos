// The street with the garage: shared by scene 01 (seen far below through the window) and scene 02 (up close).
import { clamp, lerp, hex, mix3, INK, rect, C, drawPrims, ellipse, spline, eo, eio, seg } from './kit.js';
export const W = 3000;
export const G = { x0: 1560, x1: 2080, yT: 2150, yB: 2560 };
export const sx = 1.76, cxm = (G.x0 + G.x1) / 2, by = 2745;
export const CAR = [[-210, 0], [-212, -52], [-160, -70], [-95, -118], [50, -122], [120, -76], [190, -64], [196, 0]].map(([x, y]) => [cxm + x * sx * .98, by + y * sx]);
export const CARWIN = [[cxm - 75 * sx, by - 110 * sx], [cxm - 65 * sx, by - 72 * sx], [cxm + 100 * sx, by - 72 * sx], [cxm + 45 * sx, by - 110 * sx]];
export const STREET = 2900, DRIVE = 2560;
export const CAM0 = [(G.x0 + G.x1) / 2, 2560, 1.27];   // the frame shared by the end of scene 01 and the start of scene 02
export function buildStreet(P) {
    const { cx, R } = P;
    // the evening air behind the houses (no bare paper above the roofs)
    P.wash(rect(-700, 0, 4500, 2580), hex('#eedcb8'), { a: .4, seed: 5, j: 40, layers: 3 });
    for (let i = 0; i < 6; i++) P.wash(ellipse(200 + i * 700, 700 + (i % 3) * 260, 420, 110, 20, i), hex('#e9c99a'), { a: .14, seed: 6 + i, j: 40, layers: 2, edge: .08, freq: .006 });
    // an ordinary family house: two storeys and a gabled roof on the left, a single garage with a lean-to roof on the right
    const body = rect(980, 1560, 1560, 2560);
    P.shape(body, C.beige, { a: .45, seed: 11, t0: 0, du: .001, shade: rect(1440, 1560, 1560, 2560) });
    P.shape([[930, 1570], [1270, 1230], [1610, 1570]], C.brown, { a: .55, seed: 13, t0: 0, du: .001 });
    P.pen([[1270, 1230], [1270, 1180], [1300, 1180], [1300, 1260]], { w: 2.2, seed: 17, smooth: false }, 0, .001);     // chimney
    for (const [x0, y0] of [[1040, 1700], [1330, 1700], [1040, 2100]]) { P.shape(rect(x0, y0, x0 + 160, y0 + 200), C.cold, { a: .38, seed: x0 + y0, t0: 0, du: .001, w: 2.2 }); P.pen([[x0 + 80, y0], [x0 + 80, y0 + 200]], { w: 1.6, seed: x0 + y0 + 1 }, 0, .001); P.pen([[x0, y0 + 100], [x0 + 160, y0 + 100]], { w: 1.6, seed: x0 + y0 + 2 }, 0, .001); P.wash(rect(x0 - 12, y0 + 200, x0 + 172, y0 + 218), C.sill, { a: .5, seed: x0 + y0 + 3 }); }
    P.shape(rect(1320, 2240, 1460, 2560), C.woodD, { a: .55, seed: 18, t0: 0, du: .001, w: 2.2 });                         // front door
    P.pen(ellipse(1440, 2410, 6, 6, 8), { w: 2, seed: 19, over: 0 }, 0, .001);
    P.shape([[1290, 2560], [1490, 2560], [1510, 2600], [1270, 2600]], C.stone, { a: .45, seed: 20, t0: 0, du: .001, w: 2 });   // step
    // the garage wing
    P.shape(rect(1530, 2060, 2110, 2560), mix3(C.beige, C.stone, .3), { a: .45, seed: 27, t0: 0, du: .001 });
    P.shape([[1520, 2070], [1560, 1980], [2130, 2040], [2130, 2075]], C.brown, { a: .55, seed: 28, t0: 0, du: .001 });
    // bushes and a small tree
    for (const [x, y, r] of [[1010, 2540, 60], [1100, 2550, 50], [2160, 2540, 55]]) { P.wash(ellipse(x, y - r * .5, r * 1.3, r * .8, 14), C.grassD, { a: .55, seed: x, j: 8 }); P.pen(ellipse(x, y - r * .5, r * 1.3, r * .8, 14).slice(10, 26), { w: 2, seed: x + 1, gap: .3 }, 0, .001); }
    P.foliage([{ x: 760, y: 2050, r: 210 }, { x: 680, y: 1930, r: 150 }, { x: 860, y: 1910, r: 150 }], { seed: 41, dens: 1.2, scale: 1.25 });
    P.shape([[745, 2560], [752, 2150], [772, 2150], [780, 2560]], C.woodD, { a: .5, seed: 42, t0: 0, du: .001, w: 2 });
    // a low garden fence
    P.pen([[80, 2470], [940, 2472]], { w: 2, seed: 43 }, 0, .001); for (let i = 0; i < 12; i++) P.pen([[120 + i * 70, 2560], [120 + i * 70, 2450]], { w: 1.8, seed: 44 + i }, 0, .001);
    P.pen([[2200, 2470], [2340, 2472]], { w: 2, seed: 60 }, 0, .001); for (let i = 0; i < 2; i++) P.pen([[2230 + i * 70, 2560], [2230 + i * 70, 2450]], { w: 1.8, seed: 61 + i }, 0, .001);
    // garage opening: the same washes and lines that closed scene 01, so the cut is invisible
    const mid = G.yT + (G.yB - G.yT) * .42;
    P.reserve(rect(G.x0, G.yT, G.x1, G.yB), .95, 0);
    P.wash(rect(G.x0, G.yT, G.x1, G.yB), hex('#c2bea0'), { a: .35, j: 6, layers: 2, edge: .35, seed: 850, edgeW: 1.2 });
    P.wash(rect(G.x0, G.yT, G.x1, mid), C.sill, { a: .65, j: 6, layers: 2, edge: .35, seed: 851, edgeW: 1.2 });
    P.wash(rect(G.x0 + 10, mid + 4, G.x1 - 10, G.yB), C.lit, { a: .22, j: 10, layers: 2, edge: .35, seed: 853, edgeW: 1.2 });
    P.pen([[G.x0, G.yB], [G.x0, G.yT], [G.x1, G.yT], [G.x1, G.yB]], { w: 2.4, wob: 1, over: 4, seed: 801, smooth: false }, 0, .001);
    // driveway, pavement, street
    P.shape([[G.x0 - 40, DRIVE], [G.x1 + 40, DRIVE], [G.x1 + 140, STREET - 120], [G.x0 - 140, STREET - 120]], C.stone, { a: .35, seed: 21, t0: 0, du: .001, reserve: .5 });
    P.wash(rect(60, STREET - 120, W - 60, STREET - 40), C.stone, { a: .3, seed: 22 });
    P.wash(rect(60, STREET - 40, W - 60, STREET + 260), hex('#8c8a80'), { a: .32, seed: 23, j: 10 });
    P.pen([[80, STREET - 120], [W - 80, STREET - 118]], { w: 2.8, seed: 24, gap: .5 }, 0, .001);
    P.pen([[80, STREET - 40], [W - 80, STREET - 38]], { w: 2.8, seed: 25, gap: .5 }, 0, .001);
    for (let i = 0; i < 7; i++) { const x = 140 + i * 330; P.pen([[x, STREET + 110], [x + 150, STREET + 111]], { w: 3, seed: 26 + i }, 0, .001); }
    P.pen([[80, STREET + 260], [W - 80, STREET + 262]], { w: 2.8, seed: 40, gap: .5 }, 0, .001);
    // the near side of the street: pavement, a grass verge and a low hedge (no bare paper below the road)
    P.wash(rect(60, STREET + 262, W - 60, STREET + 400), C.stone, { a: .34, seed: 41, j: 8 });
    P.pen([[80, STREET + 400], [W - 80, STREET + 402]], { w: 2.4, seed: 42, gap: .5 }, 0, .001);
    for (let i = 0; i < 16; i++) { const x = 120 + i * 170; P.pen([[x, STREET + 262], [x + 20, STREET + 400]], { w: 1.2, seed: 43 + i, over: 0 }, 0, .001); }
    P.wash(rect(60, STREET + 400, W - 60, STREET + 2400), C.grass, { a: .42, seed: 60, j: 14, layers: 3 });
    P.wash(rect(60, STREET + 700, W - 60, STREET + 2400), C.grassD, { a: .16, seed: 61, j: 30 });
    for (let i = 0; i < 90; i++) { const x = 100 + R() * (W - 200), y = STREET + 450 + R() * 1800; P.pen([[x, y], [x + 4, y - 20]], { w: 1.4, seed: 62 + i, over: 0 }, 0, .001); }
    P.foliage([...Array(9)].map((_, i) => ({ x: 200 + i * 300, y: STREET + 520, r: 120 })), { seed: 80, dens: 1, scale: .9, base: .85 });
    // lawn strips
    P.wash(rect(60, 2560, G.x0 - 60, STREET - 120), C.grass, { a: .35, seed: 70, j: 12 });
    P.wash(rect(G.x1 + 160, 2560, W - 60, STREET - 120), C.grass, { a: .35, seed: 71, j: 12 });
  
}
// ---------- the garage door: slats keep rolling up from where scene 01 left them ----------
export function door(t, D) {   // the garage door, closed: the car is parked outside on the driveway
  const panel = rect(G.x0 + 2, G.yT, G.x1 - 2, G.yB);
  drawPrims(D.ctx, [{ k: 'knock', poly: panel, a: .95 }, { k: 'wash', poly: panel, col: hex('#c2bea0'), a: .35, j: 6, seed: 850 }, { k: 'wash', poly: panel, col: C.sill, a: .6, j: 6, seed: 851 }, { k: 'wash', poly: rect(G.x0 + 2, G.yB - 120, G.x1 - 2, G.yB), col: C.violet, a: .08, j: 6, seed: 852 }], {});
  for (let i = 1; i <= 8; i++) { const y = G.yT + (G.yB - G.yT) * i / 9; D.line([[G.x0 + 6, y], [G.x1 - 6, y + 2]], 1, { w: 1.6, seed: 810 + i, gap: .5 }, INK, .95); }
  D.line([[G.x0 - 30, G.yT - 26], [G.x1 + 30, G.yT - 26]], 1, { w: 2, seed: 802 }, INK, .95);
}

// ---------- his car: deep colour when it is his, drains to ink when a better one passes ----------
export function myCar(t, D) {
  const drainK = eio(seg(t, 2.05, 3.3));
  D.shapeDyn(spline(CAR, 3, true), C.car, { a: .7 + .08 * eo(seg(t, 0, .9)), seed: 852, knock: .3, ink: 0 });
  D.drain(spline(CAR, 3, true).map(([x, y]) => [x, y + 2]), .78 * drainK);
  D.line(CAR, 1, { w: 2.6, seed: 830 }, INK, .95);
  for (const [i, x] of [[0, cxm - 140 * sx], [1, cxm + 130 * sx]]) { D.line(ellipse(x, by, 30 * sx, 30 * sx, 16), 1, { w: 2.6, seed: 831 + i }, INK, .95); D.line(ellipse(x, by, 12 * sx, 12 * sx, 12), 1, { w: 1.8, seed: 835 + i }, INK, .7); }
  D.line(CARWIN, 1, { w: 1.6, seed: 833, smooth: false }, INK, .95);
  D.shadow(cxm, by + 8, 380, 30, .3 * (1 - .6 * drainK));
  // "ثم امتلكته": the car answers its new owner — two blinks of the lights
  const blink = Math.max(Math.exp(-(((t - .45) / .07) ** 2)), Math.exp(-(((t - .75) / .07) ** 2)));
  if (blink > .02) for (const x of [cxm - 205 * sx * .98, cxm + 192 * sx * .98]) { D.ctx.save(); D.ctx.globalCompositeOperation = 'screen'; const g = D.ctx.createRadialGradient(x, by - 40 * sx, 0, x, by - 40 * sx, 90); g.addColorStop(0, `rgba(255,214,120,${.9 * blink})`); g.addColorStop(1, 'rgba(255,214,120,0)'); D.ctx.fillStyle = g; D.ctx.beginPath(); D.ctx.arc(x, by - 40 * sx, 90, 0, Math.PI * 2); D.ctx.fill(); D.ctx.restore(); }
}

