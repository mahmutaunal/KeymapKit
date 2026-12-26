// Reads the app's real strings, catalog and .kcm files and writes build/data.js,
// so every name, count and key legend in the video comes from the shipped sources.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const res = path.join(root, 'app/src/main/res');
const out = path.join(here, 'build');
fs.mkdirSync(out, { recursive: true });

function strings(file) {
  const xml = fs.readFileSync(file, 'utf8');
  const map = {};
  for (const m of xml.matchAll(/<string name="([^"]+)"[^>]*>([\s\S]*?)<\/string>/g)) {
    map[m[1]] = m[2].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\\'/g, "'").trim();
  }
  return map;
}
const str = {
  tr: strings(path.join(res, 'values/strings.xml')),
  en: strings(path.join(res, 'values-en/strings.xml')),
};

const catalogSrc = fs.readFileSync(
  path.join(root, 'app/src/main/java/com/alpware/keymapkit/layout/KeyboardLayoutCatalog.kt'), 'utf8');
const layouts = [...catalogSrc.matchAll(
  /KeyboardLayoutItem\(\s*"([^"]+)",\s*R\.string\.(\w+),\s*"[^"]+",\s*LayoutCategory\.(\w+),\s*(true|false)/g,
)].map(([, id, label, cat, popular]) => ({
  id, cat: cat.toLowerCase(), popular: popular === 'true',
  label: { tr: str.tr[label], en: str.en[label] ?? str.tr[label] },
}));

const PUNCT = { MINUS: '-', EQUALS: '=', LEFT_BRACKET: '[', RIGHT_BRACKET: ']', SEMICOLON: ';', APOSTROPHE: "'",
  GRAVE: '`', BACKSLASH: '\\', COMMA: ',', PERIOD: '.', SLASH: '/', SPACE: ' ', PLUS: '\\', POUND: '#' };
const fallback = (n) => (/^[A-Z]$/.test(n) ? n.toLowerCase() : /^\d$/.test(n) ? n : PUNCT[n]);
const unesc = (s) => s.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\(.)/g, '$1');

function kcm(id) {
  const src = fs.readFileSync(path.join(res, `raw/kcm_${id}.kcm`), 'utf8');
  const base = {};
  for (const m of src.matchAll(/^key (\w+) \{([\s\S]*?)^\}/gm)) {
    for (const line of m[2].split('\n')) {
      const p = line.match(/^\s*([\w+, ]+):\s*'((?:\\u[0-9a-fA-F]{4}|\\.|[^'])+)'/);
      if (p && p[1].split(',').map((s) => s.trim()).includes('base')) base[m[1]] = unesc(p[2]);
    }
  }
  const map = {};
  for (const m of src.matchAll(/^map key (\d+) (\w+)/gm)) {
    const c = base[m[2]] ?? fallback(m[2]);
    if (c && c !== ' ') map[m[1]] = c;
  }
  return map;
}

const US = {};
[[2, '1234567890-='], [16, 'qwertyuiop[]'], [30, "asdfghjkl;'"], [44, 'zxcvbnm,./']].forEach(([s, row]) =>
  [...row].forEach((c, i) => (US[s + i] = c)));
US[41] = '`'; US[43] = '\\'; US[86] = '\\';

const wanted = ['turkish_f', 'turkish_q', 'colemak', 'german_ibm', 'greek_220', 'russian_typewriter', 'persian_standard',
  'hindi_traditional', 'thai_kedmanee', 'hebrew_standard', 'united_states_dvorak'];
const maps = { us: US };
for (const id of wanted) maps[id] = kcm(id);

fs.writeFileSync(path.join(out, 'data.js'),
  `export const STR = ${JSON.stringify(str)};\nexport const LAYOUTS = ${JSON.stringify(layouts)};\nexport const MAPS = ${JSON.stringify(maps)};\n`);

const type = (word, layout) => [...word].map((c) => {
  if (c === ' ') return ' ';
  const code = Object.keys(maps[layout]).find((k) => maps[layout][k] === c);
  return maps.us[code];
}).join('');
console.log('layouts:', layouts.length, '| popular:', layouts.filter((l) => l.popular).map((l) => l.id).join(', '));
console.log('TR F "merhaba" on US map ->', type('merhaba', 'turkish_f'));
console.log('Colemak "hello" on US map ->', type('hello', 'colemak'), '|', type('keyboard', 'colemak'));
for (const id of wanted) console.log(id.padEnd(22), [16,17,18,19,20,21,30,31,32,33,34].map((c) => maps[id][c]).join(' '));

// Font and app icon
const fonts = ['/Applications/Android Studio.app/Contents/plugins/design-tools/resources/layoutlib/data/fonts/Roboto-Regular.ttf'];
fs.copyFileSync(process.env.ROBOTO_VF ?? fonts[0], path.join(out, 'Roboto-VF.ttf'));
fs.copyFileSync(path.join(res, 'mipmap-xxxhdpi/ic_launcher_foreground.png'), path.join(out, 'ic_foreground.png'));
fs.copyFileSync(path.join(root, 'assets/logo.png'), path.join(out, 'logo.png'));
