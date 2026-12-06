// Shared scene kit for the reel (1080×1920): page building, colour arrival, ink in stroke order, figures, camera, overlays.
import { clamp, lerp, TAU, rng, n2, fbm, hex, mix3, INK, PAPER, rgba, rough, ellipse, spline, arrivalField, sampleField, compositor,
  figure, drawPrims, penStroke, drawPen, rasterPen, wash, reserve, dab, foliage, R3, LEAF } from './engine.js';
import { stand, walk, sit, mixPose } from './poses.js';
import { MAN } from './look.js';
export { mixPose };
import { drawCaptions } from './captions.js';
const _q = new URLSearchParams(location.search);
const FILM0 = { 1: 0, 2: 7.0, 3: 22.458, 4: 31.375, 5: 43.0, 6: 57.542, 7: 71.375, 8: 82.333, 9: 96.25 }[_q.get('scene') ?? '1'] ?? 0;
const CAPS_ON = !_q.get('nocap');
export { clamp, lerp, TAU, rng, n2, fbm, hex, mix3, INK, PAPER, rgba, rough, ellipse, spline, figure, drawPrims, penStroke, drawPen, wash, reserve, dab, foliage, R3, LEAF, stand, walk, sit };
export const SW = 1080, SH = 1920;
export const HERO = MAN.A;
export const V = R3.V;
export const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const eo = t => 1 - Math.pow(1 - clamp(t), 3), ei = t => Math.pow(clamp(t), 3), ss = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
export const C = {
  violet: hex('#5e5a78'), haze: hex('#e2cfa8'), lit: hex('#f1cf7c'), gold: hex('#e0b25a'), goldD: hex('#b98a3a'), earth: hex('#9c8467'), dust: hex('#b7a58a'),
  wall: hex('#d8c9aa'), sill: hex('#cdbb98'), wood: hex('#a9845a'), woodD: hex('#7c5f42'), frame: hex('#5b4636'), sky: hex('#cfd6c4'), skyW: hex('#e8cf9e'),
  grass: hex('#a9b66a'), grassL: hex('#cfd08a'), grassD: hex('#6d8349'), olive: hex('#7d8a4e'), beige: hex('#d9cba8'), brown: hex('#8a6d55'), stone: hex('#c9bfae'),
  car: hex('#6f7f55'), car2: hex('#c79a3e'), cold: hex('#9fb0bf'), water: hex('#a9c4c8'), bread: hex('#d6a868'), red: hex('#b5654a'),
};
export const LEAF_G = { sun: hex('#c3bd6d'), light: hex('#93a45c'), mid: hex('#6d8349'), dark: hex('#4f6a3c'), deep: hex('#3a5232') };

function cv(w, h, fill) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); if (fill) { x.fillStyle = fill; x.fillRect(0, 0, w, h); } return [c, x]; }

// Camera keyframes: [[t, cx, cy, z], ...] eased with eio between keys (zoom interpolated in log space)
export function track(keys, ease = eio) {
  return t => {
    if (t <= keys[0][0]) return { cx: keys[0][1], cy: keys[0][2], z: keys[0][3], rot: keys[0][4] ?? 0 };
    for (let i = 1; i < keys.length; i++) {
      const a = keys[i - 1], b = keys[i];
      if (t <= b[0]) { const u = (b[5] ?? ease)((t - a[0]) / (b[0] - a[0])); return { cx: lerp(a[1], b[1], u), cy: lerp(a[2], b[2], u), z: Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u)), rot: lerp(a[4] ?? 0, b[4] ?? 0, u) }; }
    }
    const k = keys[keys.length - 1]; return { cx: k[1], cy: k[2], z: k[3], rot: k[4] ?? 0 };
  };
}

export function makePage(S) {
  const { W, H, DUR } = S;
  const WIN = [0, DUR];
  // ---------- static page ----------
  const [colorC, cx] = cv(W, H, '#fff');
  const [inkC, ik] = cv(W, H), [timeC, tk] = cv(W, H, '#fff');
  tk.globalCompositeOperation = 'darken';
  const P = {
    W, H, cx, ik, tk, R: rng(S.seed ?? 1),
    pen(pts, o, t0, du) { const st = penStroke(pts, { w: 3, wob: 1.2, over: 5, ...o }); if (st.P.length > 1) rasterPen(ik, tk, st, t0, du, WIN); return st; },
    wash(poly, col, o = {}) { wash(cx, poly, col, { a: .5, j: 4, layers: 2, edge: .3, ...o }); },
    reserve(poly, a = .85, j = 0, seed = 3) { reserve(cx, poly, a, j, seed); },
    // a filled, outlined shape: paper reserve + wash + shade side + ink outline in stroke order
    shape(poly, col, o = {}) {
      if (o.reserve !== 0) reserve(cx, poly, o.reserve ?? .85, 0);
      wash(cx, poly, col, { a: o.a ?? .55, j: o.j ?? 3, layers: 2, edge: .3, seed: o.seed ?? 1, dx: o.dx ?? 3, dy: o.dy ?? 2 });
      if (o.shade) wash(cx, o.shade === true ? poly.filter((p, i) => i >= poly.length / 2) : o.shade, mix3(col, C.violet, .45), { a: .22, j: 3, layers: 1, seed: (o.seed ?? 1) + 3 });
      if (o.t0 !== undefined) P.pen(o.closed === false ? poly : [...poly, poly[0], poly[1]], { w: o.w ?? 3, wob: o.wob ?? 1.1, seed: o.seed ?? 1, over: 4, gap: o.gap ?? .4, smooth: o.smooth ?? false }, o.t0, o.du ?? .4);
    },
    foliage(crown, o) { cx.save(); foliage(cx, crown, { pal: LEAF_G, ...o }); cx.restore(); },
    dab(x, y, r, a, col, al, seed) { cx.save(); cx.globalCompositeOperation = 'multiply'; dab(cx, x, y, r, a, col, al, seed); cx.restore(); },
  };
  const built = S.build(P) ?? {};
  // page edge: fray everything into the paper
  const mask = S.pageMask ?? ((x, y) => { const n = (fbm(x * .004, y * .004, 5, 3) - .5) * 150 + (n2(x * .03, y * .03, 8) - .5) * 36; return Math.min(x - 60, W - 60 - x, y - 60, H - 60 - y) + n; });
  { const [mc, mx] = cv(W, H); mx.fillStyle = '#fff';
    for (let y = 0; y < H; y += 4) for (let x = 0; x < W; x += 4) if (mask(x, y) < 0) mx.fillRect(x, y, 4, 4);
    const Rm = rng(31);
    for (let i = 0; i < 20000; i++) { const x = Rm() * W, y = Rm() * H, m = mask(x, y); if (m > 0 && m < 80 && Rm() < (1 - m / 80) * .5) dab(mx, x, y, 3 + Rm() * 8, Rm() * TAU, [255, 255, 255], .95, i); }
    cx.globalCompositeOperation = 'source-over'; cx.drawImage(mc, 0, 0);
    ik.save(); ik.globalCompositeOperation = 'destination-out'; ik.drawImage(mc, 0, 0); ik.restore();
  }
  const pack = () => { const out = new Uint8Array(W * H * 4); const A = ik.getImageData(0, 0, W, H).data; for (let i = 0, n = W * H; i < n; i++) { out[i * 4] = A[i * 4 + 3]; out[i * 4 + 3] = 255; } return out; };
  const packT = () => { const out = new Uint8Array(W * H * 4); const A = tk.getImageData(0, 0, W, H).data; for (let i = 0, n = W * H; i < n; i++) { out[i * 4] = A[i * 4]; out[i * 4 + 1] = 255; out[i * 4 + 3] = 255; } return out; };
  const GW = Math.round(W / 5), GH = Math.round(H / 5);
  const arr = arrivalField(W, H, GW, GH, S.sources ?? [], { amp: S.amp ?? 220 });
  const T = (x, y) => sampleField(arr, W, H, GW, GH, x, y);
  const glc = document.createElement('canvas'); glc.width = SW; glc.height = SH;
  const comp = compositor(glc, { W, H, color: colorC, ink: pack(), time: packT(), winA: WIN, winB: [0, 1], arr, gw: GW, gh: GH });
  return { W, H, T, built, comp: (cam, t) => { comp(cam, t); return glc; } };
}

export function makeScene(S) {
  const { W, H, DUR } = S;
  const PG = S.custom ? { T: () => -9, built: {}, comp: null } : makePage(S), T = PG.T, built = PG.built, comp = (cam, t) => PG.comp(cam, t);
  const glc = { width: SW };
  const cvs = document.getElementById('c'), ctx = cvs.getContext('2d');
  const tooth = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); const im = x.createImageData(512, 512); const R = rng(77);
    for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) { const v = n2(i * .35, j * .35, 3) * .6 + n2(i * .09, j * .09, 5) * .4; const g = 255 - Math.max(0, (v - .55)) * 55 - (R() < .004 ? 25 : 0); const k = (j * 512 + i) * 4; im.data[k] = g; im.data[k + 1] = g * .995; im.data[k + 2] = g * .985; im.data[k + 3] = 255; }
    x.putImageData(im, 0, 0); return c; })();
  const toothPat = ctx.createPattern(tooth, 'repeat');

  // ---------- dynamic helpers ----------
  const D = {
    ctx, T, built, W, H,
    boil: t => Math.floor(t * 12),
    colorAt: (x, y, t, d = .5) => clamp((t - T(x, y) - .05) / d),
    inkP(prims, t, t0, t1) { const inks = prims.filter(p => p.k === 'ink'), n = inks.length, u = clamp((t - t0) / (t1 - t0)); const m = new Map(); inks.forEach((p, i) => m.set(p, clamp(u * n - i * .75))); return p => m.get(p) ?? 1; },
    bloom: (x, y, R, seed = 3) => c2 => { c2.beginPath(); const n = R > 600 ? 96 : 32; for (let i = 0; i <= n; i++) { const a = i / n * TAU, r = R * (.84 + .32 * n2(Math.cos(a) * 1.6 + seed, Math.sin(a) * 1.6, seed)); const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; i ? c2.lineTo(px, py) : c2.moveTo(px, py); } c2.closePath(); },
    // a sketched person: ink draws on t0→t1, colour blooms with amount col (0..1) from the chest
    person(look, pose, place, o = {}) {
      const prims = figure(look, pose, place, { seed: o.seed ?? 70, boil: o.boil ?? 0 });
      const col = o.color ?? 1, cxp = place.x, cyp = place.y - place.S * .55;
      drawPrims(ctx, prims, { color: col, ink: o.t0 !== undefined ? D.inkP(prims, o.t, o.t0, o.t1) : 1, clip: col < 1 && col > 0 ? D.bloom(cxp, cyp, place.S * .75 * eo(col), 3) : null, knock: o.knock });
      return prims;
    },
    shadow(x, y, w, h, a, col = mix3(C.woodD, C.violet, .5)) { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rgba(col, a); ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, 0, TAU); ctx.fill(); ctx.restore(); },
    // paper laid back over a region (colour drains / things fade into the page)
    drain(poly, a) { if (a <= 0) return; ctx.save(); ctx.fillStyle = rgba(PAPER, clamp(a)); ctx.beginPath(); poly.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill(); ctx.restore(); },
    line(pts, p, o = {}, col = INK, al = 1, from = 0) { drawPen(ctx, penStroke(pts, { w: 2.6, wob: 1, over: 3, ...o }), p, col, al, from); },
    shapeDyn(poly, col, o = {}) {   // a dynamic sketched shape: knock + wash (by colour amount) + ink (by draw-on)
      const prims = [{ k: 'knock', poly, a: o.knock ?? .9 }, { k: 'wash', poly, col, a: o.a ?? .58, seed: o.seed ?? 1, dx: 3, dy: 2, j: o.j ?? 3 }];
      if (o.shade) prims.push({ k: 'wash', poly: o.shade, col: mix3(col, C.violet, .45), a: .25, seed: (o.seed ?? 1) + 2, j: 3 });
      prims.push({ k: 'ink', st: penStroke(o.closed === false ? poly : [...poly, poly[0], poly[1]], { w: o.w ?? 2.8, wob: o.wob ?? 1, seed: o.seed ?? 1, over: 3, gap: o.gap ?? .3, smooth: o.smooth ?? false }) });
      for (const l of o.lines ?? []) prims.push({ k: 'ink', st: penStroke(l, { w: (o.w ?? 2.8) * .7, wob: 1, seed: (o.seed ?? 1) + 9, over: 2 }), alpha: .8 });
      drawPrims(ctx, prims, { color: o.color ?? 1, ink: o.ink ?? 1, clip: o.clip });
      return prims;
    },
    screenFill(col, a) { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = rgba(col, a); ctx.fillRect(0, 0, SW, SH); ctx.restore(); },
  };
  let lastCam = null;
  window.DUR = DUR;
  D.setT = cam => { const c = Math.cos(cam.rot ?? 0), s = Math.sin(cam.rot ?? 0); ctx.setTransform(cam.z * c, cam.z * s, -cam.z * s, cam.z * c, SW / 2 - cam.z * (c * cam.cx - s * cam.cy), SH / 2 - cam.z * (s * cam.cx + c * cam.cy)); };
  D.tooth = cam => { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = toothPat; ctx.setTransform(.8, 0, 0, .8, 0, 0); ctx.fillRect(0, 0, SW / .8, SH / .8); ctx.restore(); };
  window.render = t => {
    if (S.custom) { ctx.setTransform(1, 0, 0, 1, 0, 0); S.custom(t, D); ctx.setTransform(1, 0, 0, 1, 0, 0); if (S.screen) S.screen(t, D); if (CAPS_ON) drawCaptions(ctx, FILM0 + t); return; }
    const cam = S.camera(t); lastCam = cam;
    const g = comp(cam, t);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(g, 0, 0);
    const c = Math.cos(cam.rot), s = Math.sin(cam.rot);
    D.world = () => ctx.setTransform(cam.z * c, cam.z * s, -cam.z * s, cam.z * c, SW / 2 - cam.z * (c * cam.cx - s * cam.cy), SH / 2 - cam.z * (s * cam.cx + c * cam.cy));
    D.cam = cam; D.world();
    S.draw(t, D);
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = toothPat; const z = cam.z * .8;
    ctx.setTransform(z * c, z * s, -z * s, z * c, SW / 2 - cam.z * (c * cam.cx - s * cam.cy), SH / 2 - cam.z * (s * cam.cx + c * cam.cy));
    const R = 1300 / cam.z; ctx.fillRect((cam.cx - R) / .8, (cam.cy - R) / .8, 2 * R / .8, 2 * R / .8); ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (S.screen) S.screen(t, D);
    if (CAPS_ON) drawCaptions(ctx, FILM0 + t);
  };
  window.READY = true;
  return D;
}

// ---------- shared transition plates (identical on both sides of a cut) ----------
// full-frame wash with a soft breathing edge: used as the wipe between two scenes
export function plate(ctx, col, a, seed = 1, o = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = rgba(PAPER, a); ctx.fillRect(0, 0, SW, SH);
  ctx.globalCompositeOperation = 'multiply';
  const R = rng(seed);
  for (let i = 0; i < (o.n ?? 26); i++) { const x = R() * SW, y = R() * SH, r = 260 + R() * 420; wash(ctx, ellipse(x, y, r, r * (.6 + R() * .5), 20, R()), col, { a: (o.wa ?? .16) * a, j: r * .15, layers: 2, edge: .08, seed: seed * 50 + i, freq: .006 }); }
  ctx.restore();
}

// Chair sit, bed sit, kneel: poses not in the demo library (body units; yaw 0 faces away)
export function chairSit(o = {}) {
  return { hipY: o.hipY ?? .27, hipZ: 0, lean: o.lean ?? .12, side: o.side ?? 0, twist: o.twist ?? 0, headYaw: o.headYaw ?? 0, nod: o.nod ?? 0,
    footL: o.footL ?? V(-.1, .02, .24), footR: o.footR ?? V(.1, .02, .26),
    handL: o.handL ?? V(-.12, .42, .26), handR: o.handR ?? V(.12, .42, .27), elbL: V(-1, -.6, 0), elbR: V(1, -.6, 0) };
}

// ---------- dust veil: the wind of earth that closes scene 05 and opens scene 06 ----------
// screen space; tf = FILM time so both sides of the cut draw the very same grains
export function dustVeil(ctx, a, tf) {
  if (a <= 0) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const R = rng(4242);
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = `rgba(172,148,112,${a})`; ctx.fillRect(0, 0, SW, SH);
  for (let i = 0; i < 22; i++) {                       // rolling clouds of dust, all drifting right
    const sp = 260 + R() * 260, x = ((R() * 2400 + tf * sp) % 2400) - 660, y = R() * SH, r = 260 + R() * 340;
    ctx.save(); ctx.translate(x, y); ctx.scale(1, .5); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    const dk = R() < .5; g.addColorStop(0, dk ? `rgba(140,112,80,${.55 * a})` : `rgba(196,176,140,${.5 * a})`); g.addColorStop(1, 'rgba(172,148,112,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.restore();
  }
  ctx.globalCompositeOperation = 'multiply';
  for (let i = 0; i < 520; i++) {                      // grains on the wind
    const sp = 500 + R() * 700, x = ((R() * 1400 + tf * sp) % 1400) - 160, y = R() * SH + Math.sin(tf * 3 + i) * 8;
    ctx.fillStyle = i % 3 ? `rgba(150,124,92,${.8 * a})` : `rgba(110,88,62,${.8 * a})`;
    ctx.beginPath(); ctx.ellipse(x, y, 5 + (i % 5) * 3, 1.5 + (i % 2), -.05, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
