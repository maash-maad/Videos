import { hex } from './engine.js';
// الرجل: لباس عصري فضفاض — قميص علوي واسع فوق الورك، سروال واسع مستقيم، حذاء رياضي
export const MAN = {
  A: { skin: hex('#c49473'), hair: hex('#2e241e'), shortHair: 1, headW: .98, faceless: 1, neck: 1.35, hand: 1.15, foot: 1.45, loose: 1.3,
       torso: [.098, .104, .132], sleeve: 'long', shirtLen: .12, wide: 1, pants: 1,
       top: hex('#6f7d4a'), bottom: hex('#cbb894'), shoe: hex('#6b4f3a') },        // قميص زيتوني + سروال بيج
  B: { skin: hex('#c49473'), hair: hex('#2e241e'), shortHair: 1, headW: .98, faceless: 1, neck: 1.35, hand: 1.15, foot: 1.45, loose: 1.3,
       torso: [.098, .104, .132], sleeve: 'long', shirtLen: .12, wide: 1, pants: 1,
       top: hex('#d9cba8'), bottom: hex('#5e4a3a'), shoe: hex('#4a3a2e') },        // قميص بيج + سروال بني
};
