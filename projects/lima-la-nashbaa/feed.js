// The phone's social feed (scenes 06 and 07): drawn in 1080 × 1920 screen units into any rectangle.
import { clamp, lerp, TAU, rng, hex, mix3, INK, rgba, ellipse, spline, rect, C, LEAF_G } from './kit.js';
export const POST = 1500;
// ---------- the screen: a social feed, drawn in 1080 × 1920 "screen units" ----------
const CARD = 1080;
export function feed(ctx, x, y, w, h, scroll, D, liked) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.translate(x, y); ctx.scale(w / 1080, h / 1920);
  ctx.fillStyle = 'rgb(246,240,226)'; ctx.fillRect(0, 0, 1080, 1920);
  const off = 170 - scroll;
  for (let i = 0; i < 9; i++) post(ctx, KINDS[i % 3], off + i * POST, D, i, liked(i));
  // status bar and app bar stay put
  ctx.fillStyle = 'rgb(246,240,226)'; ctx.fillRect(0, 0, 1080, 150);
  inkLine(ctx, [[0, 150], [1080, 150]], 2, .35);
  ctx.fillStyle = rgba(INK, .75); ctx.fillRect(60, 44, 70, 14);
  for (let i = 0; i < 4; i++) ctx.fillRect(890 + i * 16, 58 - i * 8, 10, 8 + i * 8);
  ctx.strokeStyle = rgba(INK, .75); ctx.lineWidth = 3; ctx.strokeRect(970, 40, 54, 24); ctx.fillRect(974, 44, 36, 16);
  ring(ctx, 80, 110, 18); ctx.fillRect(470, 104, 140, 10);
  ctx.restore();
}
const inkLine = (ctx, pts, w, a) => { ctx.save(); ctx.strokeStyle = rgba(INK, a); ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.stroke(); ctx.restore(); };
const ring = (ctx, x, y, r, fill) => { ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (fill) { ctx.fillStyle = rgba(fill, .8); ctx.fill(); } ctx.strokeStyle = rgba(INK, .75); ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); };

const KINDS = ['villa', 'car', 'money'];
function post(ctx, kind, y0, D, i, liked) {
  if (y0 > 1920 || y0 + POST < 0) return;
  // header: avatar and a name, as plain marks (no words on screen)
  ring(ctx, 80, y0 + 50, 34, [C.olive, C.red, C.gold, C.cold][i % 4]);
  ctx.fillStyle = rgba(INK, .55); ctx.fillRect(135, y0 + 34, 220, 14); ctx.fillStyle = rgba(INK, .28); ctx.fillRect(135, y0 + 60, 140, 10);
  for (let k = 0; k < 3; k++) { ctx.fillStyle = rgba(INK, .6); ctx.beginPath(); ctx.arc(990 + k * 18, y0 + 50, 5, 0, TAU); ctx.fill(); }
  // the picture
  ctx.save(); ctx.translate(0, y0 + 110); ctx.beginPath(); ctx.rect(0, 0, 1080, CARD); ctx.clip();
  ({ villa, car, money })[kind](ctx, D, i);
  ctx.restore();
  // actions: heart (fills when the post settles on screen — the heart taken), comment, send
  const pop = 1 + .25 * Math.sin(Math.PI * liked);
  const hy = y0 + 110 + CARD + 70;
  ctx.save(); ctx.translate(80, hy); ctx.scale(pop, pop); ctx.beginPath(); ctx.moveTo(0, 18); ctx.bezierCurveTo(-46, -12, -24, -44, 0, -20); ctx.bezierCurveTo(24, -44, 46, -12, 0, 18); ctx.closePath();
  if (liked > 0) { ctx.fillStyle = rgba(C.red, .9 * liked); ctx.fill(); } ctx.strokeStyle = rgba(INK, .8); ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
  ctx.save(); ctx.strokeStyle = rgba(INK, .8); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(180, hy - 4, 26, .4, TAU - .2); ctx.lineTo(160, hy + 26); ctx.closePath(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(250, hy - 22); ctx.lineTo(300, hy - 2); ctx.lineTo(250, hy + 20); ctx.lineTo(262, hy - 2); ctx.closePath(); ctx.stroke(); ctx.restore();
  ctx.fillStyle = rgba(INK, .45); ctx.fillRect(56, hy + 60, 600, 12); ctx.fillStyle = rgba(INK, .25); ctx.fillRect(56, hy + 92, 420, 10);
}

// the three pictures — washes and ink, as on the rest of the page
const shp = (ctx, D, poly, col, o = {}) => D.shapeDyn(poly, col, { a: .6, w: 3, seed: 1, ...o });
function villa(ctx, D) {
  ctx.fillStyle = 'rgb(214,226,222)'; ctx.fillRect(0, 0, 1080, 640);
  shp(ctx, D, ellipse(840, 200, 220, 50, 20), [240, 236, 224], { a: .5, w: 0, seed: 2 });
  shp(ctx, D, rect(-10, 600, 1090, 1090), C.grass, { a: .55, seed: 3 });
  // palms
  for (const [px, s] of [[120, 1], [980, .9]]) { D.line(spline([[px, 820], [px + 14 * s, 560], [px + 40 * s, 300]], 10), 1, { w: 9 * s, seed: px, over: 0 }, C.brown, .9);
    for (let k = 0; k < 7; k++) { const a = -Math.PI + k / 6 * Math.PI, tip = [px + 40 * s + Math.cos(a) * 190 * s, 300 + Math.sin(a) * 90 * s + 60]; shp(ctx, D, spline([[px + 40 * s, 300], [(px + 40 * s + tip[0]) / 2, 300 + Math.sin(a) * 120 * s - 20], tip, [(px + 40 * s + tip[0]) / 2, 300 + Math.sin(a) * 60 * s + 10]], 4, true), LEAF_G.mid, { a: .7, w: 2, seed: 10 + k + px }); } }
  // the villa: two wide white storeys, flat roofs, glass, gold light
  shp(ctx, D, rect(170, 420, 910, 760), [238, 230, 212], { seed: 30, shade: rect(760, 420, 910, 760) });
  shp(ctx, D, rect(300, 250, 820, 430), [242, 236, 220], { seed: 31, shade: rect(700, 250, 820, 430) });
  shp(ctx, D, rect(140, 400, 940, 430), C.stone, { seed: 32 }); shp(ctx, D, rect(270, 232, 850, 256), C.stone, { seed: 33 });
  for (let k = 0; k < 4; k++) shp(ctx, D, rect(330 + k * 120, 280, 420 + k * 120, 400), C.cold, { a: .55, seed: 40 + k });
  for (let k = 0; k < 5; k++) shp(ctx, D, rect(210 + k * 140, 480, 320 + k * 140, 740), k === 2 ? C.gold : C.cold, { a: k === 2 ? .7 : .55, seed: 50 + k });
  // the pool in front
  shp(ctx, D, [[120, 860], [960, 860], [1030, 1000], [50, 1000]], C.water, { a: .7, seed: 60 });
  for (let k = 0; k < 6; k++) D.line([[200 + k * 130, 920 + (k % 2) * 30], [260 + k * 130, 922 + (k % 2) * 30]], 1, { w: 3, seed: 61 + k, over: 0 }, [255, 255, 255], .7);
  shp(ctx, D, rect(-10, 760, 1090, 860), C.beige, { seed: 62 });
}
function car(ctx, D) {
  ctx.fillStyle = 'rgb(230,224,210)'; ctx.fillRect(0, 0, 1080, 1080);
  shp(ctx, D, rect(-10, 700, 1090, 1090), C.stone, { a: .5, seed: 2 });
  D.line([[0, 700], [1080, 700]], 1, { w: 3, seed: 3 });
  // long, low, gleaming
  const body = spline([[70, 700], [80, 610], [200, 570], [360, 470], [620, 455], [780, 530], [980, 560], [1020, 620], [1010, 700]], 4, true);
  shp(ctx, D, body, hex('#2f4a3a'), { a: .82, seed: 10, shade: [[70, 660], [1015, 660], [1010, 700], [70, 700]] });
  shp(ctx, D, spline([[380, 545], [440, 490], [610, 480], [720, 540]], 4, true), C.cold, { a: .6, seed: 11 });
  D.line([[160, 610], [960, 600]], 1, { w: 4, seed: 12, over: 0 }, C.gold, .9);
  D.line(spline([[220, 585], [500, 520], [800, 560]], 8), 1, { w: 6, seed: 13, over: 0 }, [255, 252, 240], .6);
  for (const wx of [250, 830]) { shp(ctx, D, ellipse(wx, 700, 92, 92, 26), hex('#2a2622'), { a: .9, seed: wx }); shp(ctx, D, ellipse(wx, 700, 50, 50, 20), C.gold, { a: .75, seed: wx + 1 }); }
  shp(ctx, D, ellipse(540, 790, 520, 26, 24), hex('#5a4a3a'), { a: .35, w: 0, seed: 20 });
}
function money(ctx, D) {
  ctx.fillStyle = 'rgb(226,216,196)'; ctx.fillRect(0, 0, 1080, 1080);
  shp(ctx, D, rect(-10, 640, 1090, 1090), C.woodD, { a: .5, seed: 2 });
  // stacks of notes, each with its band
  const NOTE = hex('#8fa06a');
  for (const [sx, n] of [[120, 6], [330, 9], [540, 7]]) for (let k = 0; k < n; k++) { const y = 740 - k * 46; shp(ctx, D, rect(sx, y - 44, sx + 190, y), k % 2 ? NOTE : mix3(NOTE, [255, 255, 255], .15), { a: .75, seed: sx + k, w: 2.4 }); if (k % 3 === 1) shp(ctx, D, rect(sx + 75, y - 44, sx + 115, y), C.beige, { a: .8, seed: sx + k + 50, w: 1.6 }); }
  // and gold coins, heaped
  const R = rng(5); for (let k = 0; k < 26; k++) { const cx = 790 + (R() - .5) * 280, cy = 760 - Math.max(0, 1 - Math.abs(cx - 790) / 150) * 160 + R() * 40; shp(ctx, D, ellipse(cx, cy, 52, 20, 18), k % 3 ? C.gold : C.goldD, { a: .85, seed: 100 + k, w: 2 }); }
  shp(ctx, D, ellipse(880, 870, 52, 20, 18), C.gold, { a: .85, seed: 140, w: 2 });
}

