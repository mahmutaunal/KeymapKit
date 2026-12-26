// Renders the rebuilt screens at device resolution and diffs them against assets/screenshots.
import fs from 'node:fs'; import { execFileSync, spawnSync } from 'node:child_process'; import { serve, openPage } from './chrome.mjs';
const srv = await serve(); const p = await openPage(null, { width: 412, height: 915, scale: 2.625 });
for (const [lang, n, s, y, h] of [['tr', 1, 'onboarding', 0, 1815], ['tr', 2, 'home', 0, 2142], ['tr', 3, 'layouts', 0, 2142], ['tr', 4, 'home', 456.8, 2142], ['en', 1, 'onboarding', 0, 1815], ['en', 2, 'home', 0, 2142]]) {
  await p.goto(`${srv.base}/check.html?lang=${lang}&s=${s}&y=${y}`);
  const f = `build/check_${lang}${n}.png`; fs.writeFileSync(f, await p.shot());
  const ref = `../../assets/screenshots/${lang}/${n}.png`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', ref, '-i', f, '-filter_complex', `[0]crop=1080:${h}:0:0,format=rgb24,split[a][a2];[1]crop=1080:${h}:0:0,format=rgb24,split[b][b2];[a][b]blend=all_mode=difference[d];[a2][b2][d]hstack=3,scale=1620:-1`, '-frames:v', '1', `build/diff_${lang}${n}.png`]);
  const r = spawnSync('ffmpeg', ['-hide_banner', '-i', ref, '-i', f, '-lavfi', `[0]crop=1080:${h - 70}:0:70,format=gray[a];[1]crop=1080:${h - 70}:0:70,format=gray[b];[a][b]ssim`, '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/All:([\d.]+)/)?.[1];
  console.log(f, r.toString());
}
p.close(); srv.close();
