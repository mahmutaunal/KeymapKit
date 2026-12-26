// Synthesizes the soundtrack from scratch (no samples): node audio.mjs events.json out.wav
import fs from 'node:fs';
const [, , evFile, outFile] = process.argv, { events, total } = JSON.parse(fs.readFileSync(evFile));
const SR = 48000, N = Math.ceil(total * SR), TAU = Math.PI * 2;
const bus = () => [new Float32Array(N), new Float32Array(N)];
const music = bus(), send = bus(), pads = bus(), sfx = bus(), bassB = bus();
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const put = (b, i, v, pan = 0) => { if (i >= 0 && i < N) { b[0][i] += v * Math.cos((pan + 1) * Math.PI / 4); b[1][i] += v * Math.sin((pan + 1) * Math.PI / 4); } };
const each = (t, d, f) => { const s = Math.round(t * SR), n = Math.round(d * SR); for (let i = 0; i < n; i++) f(s + i, i / SR); };

function pluck(t, m, g, pan = 0, dec = 5, wet = .5) {
  const f = hz(m); each(t, 1.4, (i, x) => { const e = Math.min(1, x / .003) * Math.exp(-x * dec), v = g * e * (Math.sin(TAU * f * x) + .35 * Math.exp(-x * 9) * Math.sin(TAU * f * 2 * x) + .16 * Math.exp(-x * 18) * Math.sin(TAU * f * 4.01 * x)); put(music, i, v, pan); put(send, i, v * wet, -pan); });
}
function pad(t, d, notes, g, bright = 900) {
  notes.forEach((m, k) => [-.07, .07].forEach((dt, s) => { const f = hz(m + dt); let l1 = 0, l2 = 0, ph = k * .37 + s * .5; const a = 1 - Math.exp(-TAU * bright / SR);
    each(t, d + .5, (i, x) => { ph = (ph + f / SR) % 1; const e = Math.min(1, x / .25) * (x > d ? Math.exp(-(x - d) * 9) : 1); l1 += a * (ph * 2 - 1 - l1); l2 += a * (l1 - l2); put(pads, i, l2 * e * g, s ? .6 : -.6); put(send, i, l2 * e * g * .35, s ? -.6 : .6); }); }));
}
function bass(t, d, m, g) { const f = hz(m); each(t, d, (i, x) => { const e = Math.min(1, x / .008) * Math.min(1, (d - x) / .04) * Math.exp(-x * 1.3); put(bassB, i, g * e * Math.tanh(1.5 * Math.sin(TAU * f * x) + .3 * Math.sin(TAU * f * 2 * x))); }); }
const kicks = [];
function kick(t, g) { kicks.push(t); each(t, .32, (i, x) => put(music, i, g * Math.exp(-x * 13) * Math.sin(TAU * (46 * x + 6.2 * (1 - Math.exp(-x * 26)) / 1.6)))); }
function hat(t, g, dec = 60) { let p = 0; each(t, .12, (i, x) => { const n = rnd(), h = n - p; p = n; put(music, i, g * h * Math.exp(-x * dec), .25); }); }
function clap(t, g) { let l = 0, b = 0; each(t, .25, (i, x) => { const n = rnd(); l += .28 * (n - l); b += .07 * (l - b); const e = Math.exp(-x * 22) + .6 * Math.exp(-Math.abs(x - .012) * 400); const v = g * (l - b) * e; put(music, i, v); put(send, i, v * .5); }); }
function click(t, g, o = {}) { // a soft mechanical key: click transient + body
  const { body = 210, hi = .5, pan = rnd() * .35 } = o; let l = 0, b = 0, f = body * (1 + rnd() * .07);
  each(t, .16, (i, x) => { const n = rnd(); l += hi * (n - l); b += .05 * (l - b); const v = g * ((l - b) * Math.exp(-x * 190) * 1.1 + .75 * Math.sin(TAU * f * x) * Math.exp(-x * 48) + .3 * (l - b) * Math.exp(-Math.abs(x - .055) * 330) * (x > .045 ? 1 : 0)); put(sfx, i, v, pan); put(send, i, v * .12, pan); });
}
function whoosh(t, d, g, up = true) { let l = 0, b = 0; each(t, d, (i, x) => { const p = x / d, e = Math.sin(Math.PI * p) ** 2, c = up ? .02 + .3 * p : .32 - .28 * p; l += c * (rnd() - l); b += c * .25 * (l - b); put(sfx, i, g * e * (l - b), up ? p * 1.2 - .6 : .6 - p * 1.2); put(send, i, g * .3 * e * (l - b)); }); }
function chime(t, notes, g, gap = .07) { notes.forEach((m, i) => pluck(t + i * gap, m, g, (i % 2 ? .4 : -.4), 2.4, .9)); }

// ---- score, 120 BPM
const Am = [57, 60, 64, 69], F = [53, 57, 60, 65], C = [55, 60, 64, 67], G = [55, 59, 62, 67], Em = [52, 55, 59, 64];
pad(0, 5, [45, 52, 57, 60], .05, 420); bass(0, 2.4, 33, .28); bass(2.5, 2.3, 32, .28); hat(.5, .04); 
for (let t = 1; t < 5; t += 1) hat(t + .5, .035);
kick(5, .7); pad(5, 3, F, .055, 900); bass(5, 2.6, 29, .4); chime(5, [65, 69, 72, 77, 81], .13); 
const verse = [Am, F, C, G], roots = new Map([[Am, 33], [F, 29], [C, 36], [G, 31], [Em, 28]]);
const chords = []; for (let i = 0; i < 9; i++) chords.push([8 + i * 2, 2, verse[i % 4]]);
[[26, F], [28, C], [30, G], [32, Am], [34, F], [36, G], [38, Em], [40, G]].forEach(([t, c]) => chords.push([t, 2, c]));
for (const [t, d, c] of chords) {
  const lift = t >= 26, brk = t >= 38; pad(t, d, lift && !brk ? [...c, c[1] + 12] : c, lift ? .047 : .036, lift ? 1500 : 800);
  const r = roots.get(c); brk ? bass(t, 1.8, r, .36) : [0, .75, 1, 1.75].forEach((o, i) => bass(t + o, i % 2 ? .22 : .45, r, lift ? .42 : .34));
  const arp = [c[0] + 12, c[2] + 12, c[3] + 12, c[2] + 12, c[1] + 24, c[3] + 12, c[2] + 12, c[1] + 12];
  if (!(t >= 26 && t < 30)) arp.forEach((m, i) => pluck(t + i * .25, m, (i % 4 ? .05 : .075) * (lift ? 1.2 : 1), i % 2 ? .5 : -.5, 7));
  if (!brk) for (let k = 0; k < 4; k++) { kick(t + k * .5, t < 12 ? .42 : .6); if (t >= 12) hat(t + k * .5 + .25, .055); if (lift) { hat(t + k * .5 + .125, .025); hat(t + k * .5 + .375, .025); } if (k % 2 && t >= 14) clap(t + k * .5, lift ? .5 : .34); }
}
whoosh(25, 1, .5, true); kick(42, .8); pad(42, 3.4, [48, 55, 60, 64, 67], .055, 1200); bass(42, 3.2, 24 + 12, .42); chime(42, [67, 72, 76, 79, 84], .15, .085);

// ---- sound effects from the picture's own timeline
const mel = [69, 72, 76, 77, 76, 72, 79, 76, 81, 79, 84, 81, 84]; let ri = 0;
for (const e of events) {
  if (e.type === 'wrong') { click(e.t, .75, { body: 190 }); each(e.t + .05, .16, (i, x) => put(sfx, i, .085 * Math.exp(-x * 16) * (Math.sin(TAU * 146.8 * x) + .8 * Math.sin(TAU * 155.6 * x)))); }
  if (e.type === 'right') { click(e.t, .62, e.space ? { body: 140 } : {}); if (!e.space) pluck(e.t + .01, mel[ri++ % mel.length], .13, rnd() * .3, 4, .8); }
  if (e.type === 'key') click(e.t, .5); if (e.type === 'tap') click(e.t, .42, { body: 420, hi: .25, pan: .3 });
  if (e.type === 'switch') { click(e.t, .5, { body: 380, hi: .3, pan: .3 }); pluck(e.t + .02, 76, .08, .3, 6); pluck(e.t + .1, 81, .09, .3, 6); }
  if (e.type === 'flip') for (let k = 0; k < 6; k++) click(e.t + k * .045, .17 - k * .012, { body: 300 + k * 25, pan: -.6 + k * .24 });
  if (e.type === 'thock') { click(e.t, 1.05, { body: 105, hi: .3, pan: 0 }); }
}
whoosh(4.6, .7, .55, false); whoosh(7.5, .9, .5); whoosh(18.4, .6, .25, false); whoosh(23.6, 1.2, .5); whoosh(24.85, 1.2, .8); whoosh(31.6, .9, .55); whoosh(37.7, .8, .45, false); whoosh(41.5, .7, .45);

// ---- mix: sidechain, reverb, soft clip
const duck = new Float32Array(N).fill(1); for (const k of kicks) each(k, .35, (i, x) => { if (i < N) duck[i] = Math.min(duck[i], 1 - .45 * Math.exp(-x * 11)); });
const wet = bus(); [0, 1].forEach((c) => {
  for (const [ms, g] of [[29.7, .8], [37.1, .79], [41.1, .775], [43.7, .765], [53.3, .74]]) { const D = Math.round((ms + c * .9) * SR / 1000), b = new Float32Array(D); let j = 0, lp = 0; for (let i = 0; i < N; i++) { const o = b[j]; lp += .35 * (o - lp); b[j] = send[c][i] + lp * g; if (++j === D) j = 0; wet[c][i] += o * .16; } }
  for (const ms of [5, 1.7]) { const D = Math.round(ms * SR / 1000), b = new Float32Array(D); let j = 0; for (let i = 0; i < N; i++) { const o = b[j], x = wet[c][i], y = o - .7 * x; b[j] = x + .7 * y; if (++j === D) j = 0; wet[c][i] = y; } }
});
const buf = Buffer.alloc(44 + N * 4); buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { const t = i / SR, fade = Math.min(1, t / .02) * Math.min(1, Math.max(0, (total - .05 - t) / 1.6)); for (const c of [0, 1]) { const v = music[c][i] * .8 + (pads[c][i] * 1.25 + bassB[c][i] * .42) * duck[i] + sfx[c][i] * 1.05 + wet[c][i] * .7; buf.writeInt16LE(Math.round(Math.tanh(v * .9) * 32000 * fade), 44 + i * 4 + c * 2); } }
fs.writeFileSync(outFile, buf); console.log('audio', total, 's');
