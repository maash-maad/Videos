const q = new URLSearchParams(location.search);
const n = q.get('scene') ?? '1';
if (q.get('sheet')) await import('./sheet.js'); else if (n === 'old1') await import('./scene1.js'); else await import(`./s${n}.js`);
