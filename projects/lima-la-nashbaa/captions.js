// On-screen words: everything the voice says, timed to the recording (film seconds).
// Narration: ink lettering with a soft paper halo, low in the frame.
// The ayah and the two hadiths: on a paper card, line by line as they are read, the source beneath.
const SW = 1080, SH = 1920;
const load = async (w, f) => { const ff = new FontFace('Amiri', `url(fonts/${f})`, { weight: w }); await ff.load(); document.fonts.add(ff); };
await Promise.all([load('400', 'amiri-arabic-400-normal.woff2'), load('700', 'amiri-arabic-700-normal.woff2')]);

const say = (a, b, text) => ({ a, b, text });
export const CAPS = [
  say(1.15, 3.35, 'كَمْ مَرَّةً تَمَنَّيْتَ شَيْئًا،'),
  say(3.4, 4.62, 'وَقُلْتَ فِي نَفْسِكَ:'),
  say(4.9, 6.55, 'لَوِ امْتَلَكْتُهُ لَسَعِدْتُ؟'),
  say(6.82, 7.95, 'ثُمَّ امْتَلَكْتَهُ…'),
  say(8.18, 10.8, 'فَلَمْ تَلْبَثْ أَنْ رَغِبْتَ فِي شَيْءٍ آخَرَ!'),
  say(11.15, 15.55, 'بَيْتٌ أَكْبَرُ، وَسَيَّارَةٌ أَفْضَلُ، وَمَالٌ أَكْثَرُ…'),
  say(15.85, 19.8, 'وَكَأَنَّ السَّعَادَةَ دَائِمًا فِي الشَّيْءِ الَّذِي لَمْ نَحْصُلْ عَلَيْهِ بَعْدُ!'),
  say(20.18, 22.35, 'لَكِنْ، لِمَاذَا لَا نَشْبَعُ؟'),
  say(22.63, 23.95, 'قَالَ اللَّهُ تَعَالَى:'),
  { a: 24.2, b: 29.45, card: 'ayah', lines: [[24.2, '﴿أَلْهَاكُمُ التَّكَاثُرُ ۝ حَتَّىٰ زُرْتُمُ الْمَقَابِرَ﴾']], src: '[التكاثر: ١–٢]' },
  say(29.57, 31.3, 'تَأَمَّلْ هَذِهِ الْآيَاتِ!'),
  say(31.49, 35.3, 'قَدْ يَنْشَغِلُ الْإِنْسَانُ بِجَمْعِ الْمَالِ، وَمُنَافَسَةِ الْآخَرِينَ،'),
  say(35.32, 36.95, 'وَمُلَاحَقَةِ الْمَظَاهِرِ،'),
  say(37.05, 39.1, 'حَتَّى يَنْسَى أَنْ يَسْأَلَ نَفْسَهُ:'),
  say(39.38, 42.1, 'هَلْ أَنَا حَقًّا بِحَاجَةٍ إِلَى كُلِّ هَذَا؟'),
  say(42.49, 45.45, 'وَقَالَ رَسُولُ اللَّهِ ﷺ:'),
  { a: 45.83, b: 57.3, card: 'hadith', lines: [[45.83, '«لَوْ أَنَّ لِابْنِ آدَمَ وَادِيًا مِنْ ذَهَبٍ'], [48.5, 'أَحَبَّ أَنْ يَكُونَ لَهُ وَادِيَانِ،'], [50.94, 'وَلَنْ يَمْلَأَ فَاهُ إِلَّا التُّرَابُ،'], [53.37, 'وَيَتُوبُ اللَّهُ عَلَى مَنْ تَابَ»']], src: 'مُتَّفَقٌ عَلَيْهِ', srcAt: 55.86 },
  say(57.76, 60.2, 'لَيْسَتِ الْمُشْكِلَةُ فِي أَنْ تَطْلُبَ الرِّزْقَ،'),
  say(60.24, 62.35, 'أَوْ تَسْعَى إِلَى تَحْسِينِ حَيَاتِكَ؛'),
  say(62.5, 64.8, 'فَذَلِكَ لَيْسَ مَذْمُومًا فِي ذَاتِهِ.'),
  say(65.08, 68.95, 'إِنَّمَا الْمُشْكِلَةُ أَنْ يُصْبِحَ قَلْبُكَ أَسِيرًا لِمَا لَا تَمْلِكُ،'),
  say(69.06, 71.25, 'فَتَنْسَى شُكْرَ مَا بَيْنَ يَدَيْكَ.'),
  say(71.57, 75.1, 'تَسْتَيْقِظُ كُلَّ يَوْمٍ وَأَنْتَ تَنْظُرُ إِلَى مَا يَنْقُصُكَ،'),
  say(75.17, 77.8, 'وَلَا تَرَى مَا أَنْعَمَ اللَّهُ بِهِ عَلَيْكَ!'),
  say(77.96, 82.2, 'وَتَنْسَى أَنَّ هُنَاكَ مَنْ يَتَمَنَّى بَعْضَ مَا تَمْلِكُهُ أَنْتَ الْيَوْمَ.'),
  say(82.58, 85.6, 'وَقَالَ رَسُولُ اللَّهِ ﷺ:'),
  { a: 85.92, b: 96.05, card: 'hadith', lines: [[85.92, '«انْظُرُوا إِلَى مَنْ أَسْفَلَ مِنْكُمْ،'], [88.26, 'وَلَا تَنْظُرُوا إِلَى مَنْ هُوَ فَوْقَكُمْ؛'], [90.89, 'فَهُوَ أَجْدَرُ أَنْ لَا تَزْدَرُوا نِعْمَةَ اللَّهِ عَلَيْكُمْ»']], src: 'رَوَاهُ مُسْلِمٌ', srcAt: 94.82 },
  say(96.45, 97.4, 'تَذَكَّرْ…'),
  say(97.55, 99.85, 'لَيْسَ الْغِنَى أَنْ تَمْلِكَ كُلَّ شَيْءٍ،'),
  say(99.96, 103.55, 'وَإِنَّمَا الْغِنَى أَنْ لَا يَسْتَعْبِدَكَ مَا لَمْ تَمْتَلِكْهُ.'),
  say(103.78, 106.65, 'فَاسْعَ، وَاعْمَلْ، وَاطْلُبِ الْحَلَالَ،'),
  say(106.83, 109.6, 'لَكِنْ لَا تَجْعَلِ الدُّنْيَا تَسْكُنُ قَلْبَكَ.'),
  say(109.78, 113.15, 'فَقَدْ تَمْلِكُ الْقَلِيلَ، وَتَكُونُ أَغْنَى النَّاسِ…'),
  say(113.3, 117.3, 'وَقَدْ تَمْلِكُ الْكَثِيرَ، وَلَا تَزَالُ تَبْحَثُ عَنِ الْمَزِيدِ.'),
];

const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
function wrap(ctx, words, max) {
  const lines = []; let cur = [];
  for (const w of words) { const t = [...cur, w].join(' '); if (ctx.measureText(t).width > max && cur.length) { lines.push(cur); cur = [w]; } else cur.push(w); }
  if (cur.length) lines.push(cur); return lines;
}
// one line, revealed word by word from the right (Arabic): words before k fully, word k fading in
function revealLine(ctx, words, cx, y, times, tf, a, col) {
  const full = words.join(' '), W = ctx.measureText(full).width, xr = cx + W / 2;
  let prev = 0;
  for (let i = 0; i < words.length; i++) {
    const wA = ease((tf - times[i]) / .22); if (wA <= 0) break;
    const end = i === words.length - 1 ? W + 40 : ctx.measureText(words.slice(0, i + 1).join(' ') + ' ').width;
    ctx.save(); ctx.beginPath(); ctx.rect(xr - end, y - 90, end - prev + (i ? 0 : 40), 180); ctx.clip();
    ctx.globalAlpha = a * wA;
    ctx.shadowColor = 'rgba(248,243,230,1)'; ctx.shadowBlur = 18; ctx.fillStyle = 'rgba(248,243,230,.7)';
    for (let k = 0; k < 2; k++) ctx.fillText(full, cx, y);
    ctx.shadowBlur = 0; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(248,243,230,.92)'; ctx.lineWidth = 10; ctx.strokeText(full, cx, y);
    ctx.fillStyle = col; ctx.fillText(full, cx, y);
    ctx.restore();
    prev = end;
  }
}
// word times: spread over the spoken span by the length of each word
function wordTimes(words, a, b) {
  const L = words.map(w => w.replace(/[\u064B-\u0652]/g, '').length + 1), T = L.reduce((x, y) => x + y, 0); let acc = 0;
  return words.map((w, i) => { const t = a + (b - a) * acc / T; acc += L[i]; return t; });
}
const Y = 1480;                       // narration: above the app's bottom bar, below the action
export function drawCaptions(ctx, tf) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const c of CAPS) {
    if (tf < c.a - .05 || tf > c.b + .4) continue;
    const a = 1 - ease((tf - c.b) / .4);
    if (!c.card) continue;            // the narration is heard, not written: only the ayah and the hadiths are on screen
    if (!c.card) {
      ctx.font = '700 60px Amiri';
      const words = c.text.split(' '), times = wordTimes(words, c.a, Math.max(c.a + .3, c.b - .35));
      const ls = wrap(ctx, words, 920), lh = 94, y0 = Y - (ls.length - 1) * lh / 2; let k = 0;
      ls.forEach((l, i) => { revealLine(ctx, l, SW / 2, y0 + i * lh, times.slice(k, k + l.length), tf, a, 'rgb(40,32,26)'); k += l.length; });
      continue;
    }
    // the ayah / hadith: high in the frame, line by line and word by word, the source beneath
    const big = c.card === 'ayah', lh = big ? 108 : 92;
    ctx.font = (big ? '700 64px' : '700 58px') + ' Amiri';
    const rows = [];
    c.lines.forEach(([t, s], j) => { const words = s.split(' '), tEnd = (c.lines[j + 1]?.[0] ?? (c.srcAt ?? c.b)) - .3, times = wordTimes(words, t, Math.max(t + .3, tEnd)); let k = 0; wrap(ctx, words, 900).forEach(l => { rows.push([l, times.slice(k, k + l.length)]); k += l.length; }); });
    const y0 = 330;
    rows.forEach(([l, times], i) => { const ba = ease((tf - times[0] + .1) / .3); if (ba <= 0) return; const w = ctx.measureText(l.join(' ')).width + 64;
      ctx.save(); ctx.globalAlpha = a * ba * .62; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect((SW - w) / 2, y0 + i * lh - lh / 2 + 4, w, lh - 8, 22); ctx.fill(); ctx.restore(); });
    rows.forEach(([l, times], i) => revealLine(ctx, l, SW / 2, y0 + i * lh, times, tf, a, big ? 'rgb(46,66,40)' : 'rgb(40,32,26)'));
    const sa = ease((tf - (c.srcAt ?? c.a + .6)) / .4);
    if (sa > 0) { const ys = y0 + rows.length * lh + 6; ctx.globalAlpha = a * sa; ctx.strokeStyle = 'rgba(128,96,52,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(SW / 2 - 80, ys - 26); ctx.lineTo(SW / 2 + 80, ys - 26); ctx.stroke();
      ctx.font = '700 42px Amiri'; { const w = ctx.measureText(c.src).width + 50; ctx.save(); ctx.globalAlpha = a * sa * .62; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect((SW - w) / 2, ys + 14 - 32, w, 64, 18); ctx.fill(); ctx.restore(); }
      ctx.shadowColor = 'rgba(248,243,230,1)'; ctx.shadowBlur = 14; ctx.fillStyle = 'rgba(248,243,230,.85)'; for (let k = 0; k < 3; k++) ctx.fillText(c.src, SW / 2, ys + 14);
      ctx.shadowBlur = 0; ctx.fillStyle = 'rgb(118,86,44)'; ctx.fillText(c.src, SW / 2, ys + 14); ctx.globalAlpha = 1; }
  }
  ctx.restore();
}
