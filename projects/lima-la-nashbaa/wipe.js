// A foreground trunk/pillar passing the lens: covers the frame at p=1 ('in'), uncovers it ('out').
// Its texture lives in band coordinates, so both sides of the cut show the identical frame at the join.
import { rng, wash, ellipse, penStroke, drawPen, rough, hex, mix3, rgba, INK, PAPER, clamp, lerp } from './engine.js';
const SW = 1080, SH = 1920, BW = 2 * SW + 200;
const COL = hex('#6b5a44'), COL2 = hex('#4f4335');
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export function wipe(ctx, p, mode = 'in') {
  if (mode === 'in' && p <= 0) return; if (mode === 'out' && p >= 1) return;
  const L = mode === 'in' ? lerp(SW + 60, -100, eio(p)) : lerp(-100, -BW - 200, eio(p));
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const edge = (x0, s) => { const pts = []; for (let y = -40; y <= SH + 40; y += 30) pts.push([x0 + Math.sin(y * .011 + s) * 18 + Math.sin(y * .043 + s * 2) * 7, y]); return pts; };
  const left = edge(L, 1), right = edge(L + BW, 4).reverse(), poly = [...left, ...right];
  ctx.fillStyle = rgba(PAPER, 1); ctx.beginPath(); poly.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill();
  const R = rng(4711);
  wash(ctx, poly, COL, { a: .72, j: 8, layers: 3, edge: .25, seed: 41 });
  for (let i = 0; i < 26; i++) { const x = L + R() * BW, y = R() * SH, r = 120 + R() * 260; wash(ctx, ellipse(x, y, r * .35, r, 16, R()), i % 3 ? COL2 : mix3(COL, hex('#8a7a5a'), .5), { a: .22, j: r * .1, layers: 2, edge: .1, seed: 60 + i, freq: .01 }); }
  // bark: long vertical pen strokes that wobble
  for (let i = 0; i < 22; i++) { const x = L + 40 + R() * (BW - 80), y0 = R() * SH * .6, len = 300 + R() * 900, pts = []; for (let k = 0; k <= 12; k++) pts.push([x + Math.sin(k * .9 + i) * 10, y0 + len * k / 12]); drawPen(ctx, penStroke(pts, { w: 2.4 + R() * 1.6, wob: 1.6, seed: 80 + i, over: 0, gap: .5 }), 1, INK, .55); }
  drawPen(ctx, penStroke(left, { w: 4, wob: 1.4, seed: 7, over: 0 }), 1, INK, .9);
  drawPen(ctx, penStroke(right, { w: 4, wob: 1.4, seed: 8, over: 0 }), 1, INK, .9);
  ctx.restore();
}
