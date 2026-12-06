// Scene 10 — "فقد تملك القليل، وتكون أغنى الناس… وقد تملك الكثير، ولا تزال تبحث عن المزيد."
// film 109.6 → 120.0 (10.4 s). Opens on scene 09's last frame; a second page slides in below it: the apartment of scene 01,
// now ink only — the man still at the window. Then everything settles into dark green.
import { clamp, lerp, rng, rgba, TAU, fbm, n2, rough, ellipse, wash, hex, PAPER } from './engine.js';
const DUR = 10.4, SW = 1080, SH = 1920;
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ctx = document.getElementById('c').getContext('2d');
const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
const A = await load('assets/s9end_13.375.jpg'), B0 = await load('assets/ink_4.6.jpg');
// page B: frayed paper edge so it reads as a second sketchbook page
const B = document.createElement('canvas'); B.width = SW; B.height = SH; { const x = B.getContext('2d');
  x.drawImage(B0, 0, 0); x.globalCompositeOperation = 'destination-in'; x.beginPath();
  const pts = []; const m = (u, v) => { const n = (fbm(u * .006, v * .006, 7, 3) - .5) * 60; return n; };
  for (let u = 40; u <= SW - 40; u += 12) pts.push([u, 40 + m(u, 0)]); for (let v = 40; v <= SH - 40; v += 12) pts.push([SW - 40 + m(SW, v), v]);
  for (let u = SW - 40; u >= 40; u -= 12) pts.push([u, SH - 40 + m(u, SH)]); for (let v = SH - 40; v >= 40; v -= 12) pts.push([40 + m(0, v), v]);
  pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); }
const BY = 1500, BS = .86, BX = (SW - SW * BS) / 2;     // where page B lies in the spread (below page A's content)
const GREEN = [44, 64, 46];
window.DUR = DUR;
window.render = t => {
  // camera over the spread: starts exactly on page A (scene 09's last frame), drifts in a touch, then pulls back to show both pages
  const push = eio(seg(t, 0, 3.4)) * (1 - eio(seg(t, 3.5, 5.6)));
  const back = eio(seg(t, 3.5, 6.9));
  const z = lerp(1, 1.12, push) * lerp(1, .58, back), cx = lerp(540, 520, push), cy = lerp(lerp(960, 780, push), 1570, back);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = rgba(PAPER, 1); ctx.fillRect(0, 0, SW, SH);
  ctx.setTransform(z, 0, 0, z, SW / 2 - z * cx, SH / 2 - z * cy);
  ctx.drawImage(A, 0, 0, SW, SH);
  // the richness of the little: warm light glowing over page A
  const glow = eio(seg(t, .3, 2.4)) * (1 - .4 * back);
  if (glow > 0) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rgba([255, 214, 140], .35 * glow); ctx.beginPath(); ctx.ellipse(560, 640, 520, 520, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  // leaves still drifting down page A
  const R = rng(3); for (let k = 0; k < 10; k++) { const t0 = R() * 7, x0 = 300 + R() * 500, u = t - t0; if (u < 0 || u > 3.5) continue; ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rgba(k % 2 ? [147, 164, 92] : [217, 184, 96], .8); ctx.beginPath(); ctx.ellipse(x0 + u * 40 + Math.sin(u * 2 + k) * 24, 600 + u * 90, 7, 3.5, u * 3 + k, 0, TAU); ctx.fill(); ctx.restore(); }
  // page B slides up into place from below, ink only
  const inB = eio(seg(t, 3.5, 6.4));
  if (inB > 0) {
    const y = lerp(SH + 300, BY, inB);
    ctx.save(); ctx.globalAlpha = clamp(inB * 1.6); ctx.shadowColor = 'rgba(60,50,40,.18)'; ctx.shadowBlur = 30; ctx.drawImage(B, BX, y, SW * BS, SH * BS); ctx.restore();
  }
  // the end: everything settles into a dark natural green
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = eio(seg(t, 8.0, 9.4));
  if (g > 0) { ctx.fillStyle = rgba(GREEN, g); ctx.fillRect(0, 0, SW, SH); }
};
window.READY = true;
