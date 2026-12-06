// The great tree of scene 09, also standing beside the old house in scene 08 (same drawing, moved by dx, dy)
import { C, rng } from './kit.js';
export function greatTree(P, dx = 0, dy = 0) {
  const R = rng(4321), T = ([x, y]) => [x + dx, y + dy];
  P.shape([[1222, 2170], [1248, 1900], [1255, 1650], [1215, 1480], [1250, 1470], [1290, 1600], [1318, 1460], [1352, 1468], [1338, 1660], [1350, 1900], [1380, 2170]].map(T), C.woodD, { a: .6, seed: 50, t0: 0, du: .001 });
  P.foliage([{ x: 1300, y: 1150, r: 520 }, { x: 900, y: 1300, r: 380 }, { x: 1700, y: 1280, r: 400 }, { x: 1250, y: 820, r: 380 }, { x: 1050, y: 1050, r: 300 }, { x: 1560, y: 980, r: 320 }].map(c => ({ ...c, x: c.x + dx, y: c.y + dy })), { seed: 51, dens: 1.5, scale: 1.7 });
  for (let k = 0; k < 30; k++) { const a = -Math.PI + k / 29 * Math.PI * 1.05, rr = 700 + R() * 60, xx = 1300 + Math.cos(a) * rr * 1.08, yy = 1200 + Math.sin(a) * rr * .72; const sc = []; for (let s = 0; s < 6; s++) { const u = -1.1 + s * .44; sc.push(T([xx + Math.cos(a + u) * 40, yy + Math.sin(a + u) * 30])); } P.pen(sc, { w: 2, wob: .8, seed: 60 + k, over: 1, gap: .4 }, 0, .001); }
}
