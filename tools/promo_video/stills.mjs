// node stills.mjs en|tr [t ...]  -> build/stills/<lang>_<n>.png
import fs from 'node:fs'; import { serve, openPage } from './chrome.mjs';
const [lang = 'en', ...ts] = process.argv.slice(2); const times = ts.length ? ts.map(Number) : [3.9, 6.8, 10.4, 17.3, 23.5, 24.55, 28.95, 34.9, 41, 45];
fs.mkdirSync('build/stills', { recursive: true }); const srv = await serve(); const p = await openPage(`${srv.base}/index.html?lang=${lang}`, { width: 1920, height: 1080, scale: 1 });
for (const [i, t] of times.entries()) { await p.evaluate(`render(${t})`); fs.writeFileSync(`build/stills/${lang}_${String(i + 1).padStart(2, '0')}.png`, await p.shot()); }
p.close(); srv.close(); console.log(lang, times.join(' '));
