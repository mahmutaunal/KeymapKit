// A 60% ISO keyboard whose legends come from the app's .kcm files (Linux scan codes -> characters).
import { MAPS } from './build/data.js';
const U = 64, R = [
  [41, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, [14, 2, '⌫']],
  [[15, 1.5, '⇥'], 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, [28, 1.5, '⏎']],
  [[58, 1.5, '⇪'], 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 43, [0, 1.5, '']],
  [[42, 1.25, '⇧'], 86, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, [54, 2.75, '⇧']],
  [[29, 1.25, 'ctrl'], [125, 1.25, '◇'], [56, 1.25, 'alt'], [57, 6.25, ''], [100, 1.25, 'alt'], [127, 1.25, 'fn'], [126, 1.25, '≡'], [97, 1.25, 'ctrl']],
];
export const KB_W = 15 * U + 40, KB_H = 5 * U + 40;
const COMB = /\p{M}/u;
export function legend(layout, code) {
  const c = MAPS[layout][code]; if (!c) return '';
  if (COMB.test(c)) return '\u25CC' + c;
  if (code <= 13) return c;
  const up = c.toLocaleUpperCase(layout.startsWith('turkish') ? 'tr' : 'en');
  return up.length === 1 ? up : c;
}
export const codeOf = (layout, ch) => ch === ' ' ? 57 : +Object.keys(MAPS[layout]).find((k) => MAPS[layout][k] === ch);
export function createKeyboard(el) {
  el.className = 'kb'; el.style.width = KB_W + 'px'; el.style.height = KB_H + 'px';
  const keys = new Map();
  R.forEach((row, r) => { let x = 0; row.forEach((k) => {
    const [code, w, txt] = Array.isArray(k) ? k : [k, 1, null];
    if (code === 0) { x += w; return; } // covered by the ISO Enter key
    const d = document.createElement('div'); d.className = 'key' + (txt !== null ? ' mod' : '');
    const enter = code === 28;
    Object.assign(d.style, { left: 20 + x * U + 4 + 'px', top: 20 + r * U + 4 + 'px', width: w * U - 8 + 'px', height: (enter ? 2 : 1) * U - 8 + 'px' });
    d.innerHTML = `<i></i><b>${txt ?? ''}</b>`; el.append(d);
    keys.set(code, { el: d, glow: d.firstChild, text: d.lastChild, code, cx: 20 + (x + w / 2) * U, cy: 20 + (r + .5) * U, letter: txt === null });
    x += w;
  }); });
  return {
    keys,
    // layoutAt(key) -> {layout, flip 0..1}; press(code) -> 0..1; light(key) -> 0..1
    update({ layoutAt, press = () => 0, light = () => 0 }) {
      for (const k of keys.values()) {
        const p = press(k.code), g = Math.min(1, Math.max(light(k), p));
        k.el.style.setProperty('--d', (8 - 6 * p).toFixed(2)); k.glow.style.opacity = g.toFixed(3);
        if (k.letter) { const { layout, flip } = layoutAt(k); const s = legend(layout, k.code); if (k.text.textContent !== s) k.text.textContent = s; k.text.style.transform = `scaleY(${flip.toFixed(3)})`; }
      }
    },
  };
}
