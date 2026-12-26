// node render.mjs <en|tr> [--preview]   final: 1080p60 in assets/video/<lang>/ (add --4k for a 4K60 copy)
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync, spawn, spawnSync } from 'node:child_process'; import { serve, openPage } from './chrome.mjs';
const lang = process.argv[2] ?? 'en', preview = process.argv.includes('--preview');
const audioOnly = process.argv.includes('--audio-only'), encodeOnly = process.argv.includes('--encode-only'); // encode-only: reuse finished frames
const fps = preview ? 20 : 60, scale = preview ? .5 : 2, workers = +(process.env.WORKERS ?? (preview ? 4 : 6)), dir = `build/frames_${lang}`;
if (!audioOnly && !encodeOnly) { fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); }
const srv = await serve(), url = `${srv.base}/index.html?lang=${lang}`, t0 = Date.now();
const pages = await Promise.all(Array.from({ length: workers }, () => openPage(url, { width: 1920, height: 1080, scale })));
const total = await pages[0].evaluate('CUTS.total'), n = Math.round(total * fps), limit = audioOnly || encodeOnly ? 0 : +(process.env.LIMIT ?? n); let next = 0;
fs.writeFileSync(`build/events_${lang}.json`, JSON.stringify({ total, events: await pages[0].evaluate('EVENTS') }));
await Promise.all(pages.map(async (p) => { for (let i; (i = next++) < limit;) { await p.evaluate(`render(${i / fps})`); await fs.promises.writeFile(path.join(dir, String(i).padStart(5, '0') + '.jpg'), await p.shot('jpeg', preview ? 85 : 96)); if (i % 300 === 0) console.log(`${i}/${n} ${((Date.now() - t0) / 1000).toFixed(0)}s`); } }));
pages.forEach((p) => p.close()); srv.close();
if (limit < n && !audioOnly && !encodeOnly) { console.log(`${limit} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s`); process.exit(); }
const wav = `build/audio_${lang}.wav`; execFileSync('node', ['audio.mjs', `build/events_${lang}.json`, wav], { stdio: 'inherit' });
const EQ = 'lowshelf=f=110:g=-2,equalizer=f=320:t=q:w=0.9:g=-1.5,highshelf=f=2600:g=7,', LN = EQ + 'loudnorm=I=-15:TP=-2.5:LRA=11', m = JSON.parse(spawnSync('ffmpeg', ['-hide_banner', '-i', wav, '-af', LN + ':print_format=json', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/\{[\s\S]*\}/)[0]);
const af = `${LN}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,aresample=48000`;
const out = preview ? 'build' : `../../assets/video/${lang}`; fs.mkdirSync(out, { recursive: true });
if (audioOnly) {
  for (const f of fs.readdirSync(out).filter((f) => f.endsWith('.mp4'))) { execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', `${out}/${f}`, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', af, '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-t', String(total), `build/${f}`]); fs.renameSync(`build/${f}`, `${out}/${f}`); console.log('audio updated:', f); }
  process.exit();
}
const enc = (file, w, crf) => new Promise((ok, no) => spawn('ffmpeg', ['-y', '-v', 'error', '-framerate', String(fps), '-i', `${dir}/%05d.jpg`, '-i', wav,
  '-vf', `scale=${w}:-2:flags=lanczos:out_color_matrix=bt709:out_range=tv,noise=alls=2:allf=t,format=yuv420p`, '-af', af, '-c:v', 'libx264', '-preset', 'medium', '-crf', String(crf), '-profile:v', 'high',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-t', String(total), `${out}/${file}`], { stdio: 'inherit' })
  .on('exit', (c) => { if (c) return no(new Error('ffmpeg ' + c)); console.log(`${out}/${file}`, (fs.statSync(`${out}/${file}`).size / 1e6).toFixed(1) + ' MB'); ok(); }));
await Promise.all(preview ? [enc(`preview_${lang}.mp4`, 960, 22)] : [enc(`keymapkit_promo_${lang}_1080p.mp4`, 1920, 20), ...(process.argv.includes('--4k') ? [enc(`keymapkit_promo_${lang}_4k.mp4`, 3840, 18)] : [])]);
console.log('done', ((Date.now() - t0) / 1000).toFixed(0) + 's');
process.exit();
