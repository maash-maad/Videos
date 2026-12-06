import { figure, drawPrims, handwrite } from './engine.js';
import { stand, walk, sit } from './poses.js';
import { MAN } from './look.js';
const ctx = document.getElementById('c').getContext('2d');
window.DUR = 1;
window.render = () => {
  ctx.fillStyle = '#f5eede'; ctx.fillRect(0, 0, 1920, 1080);
  const S = 410;
  const F = (lk, pose, x, y, yaw) => drawPrims(ctx, figure(MAN[lk], pose, { x, y, S, yaw }, { seed: (x * 7 + y) | 0 }));
  for (const [lk, y] of [['A', 500], ['B', 1010]]) {
    F(lk, stand(), 250, y, 0);                          // back (as in scene 1)
    F(lk, stand(), 520, y, -0.7);                       // 3/4 back
    F(lk, stand(), 790, y, -Math.PI / 2);               // profile
    F(lk, stand(), 1060, y, Math.PI);                   // front: blank face
    F(lk, walk(1.2), 1340, y, Math.PI / 2);             // walking
    F(lk, sit({ side: .04 }), 1650, y, 0.25);           // seated on grass (scene 13)
    ctx.fillStyle = '#4a3426'; ctx.font = 'italic 64px serif'; ctx.fillText(lk, 40, y - 400);
  }
};
window.READY = true;
