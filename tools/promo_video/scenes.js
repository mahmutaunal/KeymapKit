// render(t): the whole film as a pure function of time (seconds). Stills are frames of it.
import { STR, MAPS } from './build/data.js';
import { buildScreens, demo, byId, icon, W, H } from './screens.js';
import { createKeyboard, codeOf, legend, KB_W, KB_H } from './keyboard.js';

const lang = new URLSearchParams(location.search).get('lang') ?? 'en';
const s = STR[lang], D = demo[lang], $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const T = {
  en: { h: ['Right keys.', 'Wrong letters.'], rows: ['You press', 'Android types'], ob: ['Choose your layouts', 'Suggestions match your device language.'],
    lm: ['160 layouts, one search away', 'Find one and switch it on.'], as: ['Assign it to your keyboard', 'Right in Android’s own physical keyboard settings.'],
    ok: ['Same keys. Right letters.', 'Test it right inside the app.'], count: 'physical keyboard layouts', end: 'Any keyboard. Your layout.',
    facts: ['Works in every app', 'No root', 'Not an <em>on-screen</em> keyboard', 'What you type stays on your device'] },
  tr: { h: ['Tuşlar doğru.', 'Harfler yanlış.'], rows: ['Bastığınız', 'Android’in yazdığı'], ob: ['Düzenlerinizi seçin', 'Öneriler cihaz dilinize göre hazırlanır.'],
    lm: ['160 düzen, tek arama', 'Bulun, tek dokunuşla etkinleştirin.'], as: ['Klavyenize atayın', 'Android’in kendi fiziksel klavye ayarlarından.'],
    ok: ['Aynı tuşlar. Doğru harfler.', 'Uygulamanın içinde hemen test edin.'], count: 'fiziksel klavye düzeni', end: 'Her klavye. Sizin düzeniniz.',
    facts: ['Tüm uygulamalarda çalışır', 'Root gerekmez', 'Ekran klavyesi değil', 'Yazdıklarınız cihazınızda kalır'] },
}[lang];
document.documentElement.lang = lang;

// ---------- helpers
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, p) => a + (b - a) * p;
const out = (p) => 1 - Math.pow(1 - p, 4), io = (p) => (p < .5 ? 8 * p ** 4 : 1 - Math.pow(-2 * p + 2, 4) / 2);
const seg = (t, a, d, e = out) => e(clamp((t - a) / d));
const win = (t, a, b, i = .45, o = .3) => seg(t, a, i) * (1 - seg(t, b, o, (p) => p));
const kf = (t, ks) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) { const [a, x] = ks[i - 1], [b, y, e = io] = ks[i]; return lerp(x, y, e((t - a) / (b - a))); } return ks.at(-1)[1]; };
const pulse = (t, a) => (t < a ? clamp((t - a + .05) / .05) : t < a + .09 ? 1 : Math.exp(-(t - a - .09) * 11)) * (t < a - .05 ? 0 : 1);

// ---------- DOM
$('#screenHost').innerHTML = buildScreens(lang);
const root = $('.screen'), v = (n) => $$(`[data-v=${n}]`, root), scr = Object.fromEntries($$('.scr', root).map((e) => [e.dataset.s, e]));
const kb = createKeyboard($('#kbd'));
$$('#hook [data-h]').forEach((e, i) => (e.textContent = T.h[i])); $$('.hrow label').forEach((e, i) => (e.textContent = T.rows[i]));
const wrong = [...D.word].map((c) => MAPS.us[codeOf(D.layout, c)]);
$$('.cells').forEach((e, r) => (e.innerHTML = [...D.word].map((c, i) => `<div class="cell">${r ? wrong[i] : legend(D.layout, codeOf(D.layout, c))}</div>`).join('')));
$('#copy').innerHTML = ['ob', 'lm', 'as', 'ok'].map((k) => `<div class="cp" data-c="${k}"><h2>${T[k][0].replace('. ', '.<br>')}</h2><p>${T[k][1]}</p></div>`).join('');
$('#facts').innerHTML = T.facts.map((f, i) => `<div class="fact" style="left:${160 + (i % 2) * 820}px;top:${150 + (i >> 1) * 410}px"><i></i>${icon(['apps', 'shield', 'keyboard', 'lock'][i])}<span>${f}</span></div>`).join('');
$('#count .w').textContent = T.count; $('#chipfly').textContent = byId(D.layout).label[lang];
const F = [[-50, 250, 120, 0, 1], [1700, 90, 170, 1, 1], [1560, 300, 120, 0, .7], [1790, 420, 150, 1, .9], [60, 840, 170, 1, .9], [260, 960, 130, 0, .8], [1640, 860, 140, 0, .8], [1810, 980, 170, 1, 1], [480, -40, 110, 0, .5]];
$('#floats').innerHTML = F.map(([, , z, solid]) => `<div class="fk ${solid ? 's' : ''}" style="width:${z}px;height:${z}px"></div>`).join('');

// ---------- timeline constants
const HOOK = 1, STEP = .25, CUTS = { logo: 5, ob: 8, lm: 13, as: 19, ok: 25, count: 32, facts: 38, end: 42, total: 47 };
const obTap = lang === 'en' ? 10.25 : null, obGo = 11.5, manage = 13, search = 15.25, typed = 15.5, tog = 17.25, back = 18.5, openKb = 20.25, row = 21.75, pick = 23.25, TYPE = 26.25;
const keyEvents = [...[...D.word].map((c, i) => [HOOK + i * STEP, codeOf(D.layout, c)]), ...[...D.text].map((c, i) => [TYPE + i * STEP, codeOf(D.layout, c)])];
const SEQ = [[31, D.layout], [33, 'greek_220'], [33.75, 'russian_typewriter'], [34.5, 'persian_standard'], [35.25, 'hindi_traditional'], [36, 'thai_kedmanee'], [36.75, lang === 'tr' ? 'turkish_q' : 'turkish_f']];

// ---------- layout measurements (dp inside the phone screen)
let M = {};
const pos = (el) => { let x = el.offsetWidth / 2, y = el.offsetHeight / 2; for (let e = el; e && e !== root; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return [x, y]; };
const hit = (q) => pos($(q, root));
const slide = (el, x, o, on) => { el.style.display = on ? '' : 'none'; el.style.transform = `translateX(${x}px)`; el.style.opacity = o; };

function phoneUI(t) {
  // which layouts are on
  const obSel = lang === 'tr' ? D.start : t >= obTap ? D.start : ['united_kingdom_extended'];
  $$('.selcard', root).forEach((e) => e.classList.toggle('on', obSel.includes(e.dataset.ob)));
  v('obCount')[0].textContent = obSel.length; v('obButton')[0].textContent = s.continue_with_count.replace('%1$d', obSel.length);
  const sel = t >= tog ? [...D.start, 'united_states_dvorak'] : D.start;
  v('homeCount').forEach((e) => (e.textContent = sel.length)); v('lmCount')[0].textContent = s.selected_count.replace('%1$d', sel.length);
  const q = 'dvorak'.slice(0, clamp(Math.floor((t - typed) / .125) + 1, 0, 6));
  v('query')[0].textContent = q; v('queryPh')[0].style.display = q ? 'none' : ''; v('queryCaret')[0].style.display = t > search && t < 18.4 ? '' : 'none';
  $$('.lrow', root).forEach((e) => { e.classList.toggle('on', sel.includes(e.dataset.lm)); e.style.display = !q || e.textContent.toLowerCase().includes(q) || e.dataset.lm.includes(q) ? '' : 'none'; });
  const picked = t >= pick; $$('[data-pk]', root).forEach((e) => e.classList.toggle('on', e.dataset.pk === (picked ? D.layout : 'default')));
  const n = clamp(Math.floor((t - TYPE) / STEP) + 1, 0, D.text.length), focus = t > 25;
  v('fieldText')[0].textContent = D.text.slice(0, n); v('fieldPh')[0].style.display = n ? 'none' : ''; v('field')[0].classList.toggle('focus', focus);
  v('fieldCaret')[0].style.display = focus && (n && t < TYPE + D.text.length * STEP || t % 1 < .5) ? '' : 'none';
  // screens; in-app transition mirrors KeymapPredictiveScreenHost (260 ms slide by 1/10 width + fade)
  const f = seg(t, manage + .08, .26), b = seg(t, back + .08, .24), toSet = seg(t, openKb + .1, .4), toPick = seg(t, row + .1, .4), home2 = t >= 25;
  slide(scr.onboarding, 0, 1, t < obGo + .1);
  slide(scr.home, t < back ? -W / 12 * f : -W / 10 * (1 - b), t < back ? 1 - f * .99 : b, t >= obGo + .1 && (t < openKb + .5 || home2));
  slide(scr.layouts, t < back ? W / 10 * (1 - f) : W / 6 * b, t < back ? f : 1 - b, t >= manage + .08 && t < back + .4);
  slide(scr.physkb, W * (1 - toSet), 1, t >= openKb + .1 && t < 25);
  slide(scr.picker, W * (1 - toPick), 1, t >= row + .1 && t < 25);
  // scrolling
  const S = { onboarding: kf(t, [[9, 0], [10, M.obScroll]]), layouts: q ? 0 : kf(t, [[13.6, 0], [14.6, 2600], [15.2, 0]]), home: home2 ? M.homeMax : kf(t, [[19.1, 0], [19.95, M.setup]]) };
  for (const k in S) $(`[data-scroll=${k}]`, root).style.transform = `translateY(${-S[k]}px)`;
  // touch indicator
  const taps = [[obTap, () => M.colemak], [obGo, () => M.go], [manage, () => M.manage], [search, () => M.search], [tog, () => M.dvorak], [back, () => M.back], [openKb, () => M.openKb], [row, () => M.row], [pick, () => M.pick]];
  const tp = $('.touch', root); tp.style.opacity = 0;
  for (const [a, p] of taps) if (a && t > a - .3 && t < a + .35) { const [x, y] = p(); tp.style.opacity = t < a ? clamp((t - a + .3) / .15) : 1 - clamp((t - a - .1) / .25); tp.style.transform = `translate(${x}px,${y}px) scale(${t < a ? lerp(1.35, .85, seg(t, a - .15, .15)) : lerp(.85, 1.5, seg(t, a, .35))})`; }
}

function measure() {
  $$('.scr', root).forEach((e) => (e.style.display = ''));
  const home = $('[data-scroll=home]', root); M.homeMax = home.offsetHeight - home.parentElement.offsetHeight;
  M.obScroll = 150; M.setup = clamp(hit('[data-hit=openKb]')[1] - 520, 0, M.homeMax);
  const cy = hit('[data-ob=colemak] .cbx'); M.colemak = [cy[0], cy[1] - M.obScroll];
  M.go = hit('[data-hit=obContinue]'); M.manage = hit('[data-hit=manage]'); M.search = hit('[data-hit=search]'); M.back = [28, 56];
  const ok = hit('[data-hit=openKb]'); M.openKb = [ok[0], ok[1] - M.setup]; M.row = hit('[data-hit=langRow]'); M.pick = hit(`[data-pk=${D.layout}]`); M.field = hit('[data-v=field]')[1] - M.homeMax;
  $$('.lrow', root).forEach((e) => (e.style.display = e.dataset.lm.includes('dvorak') ? '' : 'none')); M.dvorak = hit('[data-lm=united_states_dvorak] .sw');
}

export function render(t) {
  phoneUI(t);
  // background
  $$('.fk').forEach((e, i) => { const [x, y, , , z] = F[i]; e.style.opacity = 1 - win(t, 38, 41.8, .4, .3); e.style.transform = `translate(${x + Math.sin(t * .22 + i) * 14}px,${y - t * 1.6 * z + 30}px) rotate(${-14 + Math.sin(t * .16 + i * 2) * 5}deg)`; });
  // hook
  const hk = $('#hook'), ho = 1 - seg(t, 4.7, .3, (p) => p); hk.style.opacity = ho; hk.style.display = ho ? '' : 'none';
  const h = $$('#hook [data-h]'); h[0].style.opacity = 1; $$('.hrow label').forEach((e, r) => (e.style.opacity = seg(t, HOOK - .25 + r * .08, .4))); h[1].style.opacity = seg(t, 2.9, .4); h[1].style.transform = `translateY(${(1 - seg(t, 2.9, .5)) * 24}px)`;
  $$('.cells').forEach((c, r) => [...c.children].forEach((e, i) => { const p = seg(t, HOOK + i * STEP + r * .08, .28); e.style.opacity = p; e.style.transform = `translateY(${(1 - p) * 26}px) scale(${lerp(.8, 1, p)})`; }));
  // phone
  const ph = $('#phone'), on = t > 7.6 && t < 32.4; ph.parentElement.style.display = on ? '' : 'none';
  const fy = (y, sc, at = 540) => at - (y - H / 2) * sc;
  if (on) {
    const sc = kf(t, [[13, 1.26], [14, 1.3], [16.4, 1.3], [17.1, 1.42], [18.4, 1.42], [19.4, 1.3], [21.2, 1.3], [22, 1.45], [24.1, 1.45], [25.2, 1.42], [26.4, 1.76], [31.4, 1.82]]);
    const y = kf(t, [[7.7, 1700], [8.6, fy(400, 1.26), out], [9.2, fy(400, 1.26)], [10.2, fy(500, 1.26)], [12, fy(500, 1.26)], [12.8, fy(400, 1.26)], [16.4, fy(400, 1.3)], [17.1, fy(330, 1.42)], [18.4, fy(330, 1.42)], [19.4, fy(470, 1.3)], [21.2, fy(420, 1.3)], [22, fy(360, 1.45)], [24.1, fy(360, 1.45)], [25.2, fy(M.field - 20, 1.42, 372)], [26.4, fy(M.field - 20, 1.76, 372)], [31.4, fy(M.field - 20, 1.82, 372)], [32.3, -900]]);
    const ry = kf(t, [[7.7, -30], [8.7, -11, out], [13, -7], [19, -11], [25, -7], [31, -5]]);
    ph.style.transform = `translate(${kf(t, [[24, 1385], [25.2, 1300]])}px,${y}px) rotateY(${ry}deg) rotateX(3deg) scale(${sc})`;
  }
  // keyboard
  const K = $('#kbd'), kon = t < 5.8 || (t > 23.6 && t < 38.6); K.parentElement.style.display = kon ? '' : 'none';
  if (kon) {
    const ky = kf(t, [[0, 850], [4.7, 830], [5.6, 1650], [23.6, 1600], [24.7, 850, out], [31.7, 850], [32.5, 700], [37.9, 690], [38.5, 1700]]);
    const ks = kf(t, [[0, 1.5], [4.7, 1.54], [23, 1.38], [31.7, 1.4], [32.5, 1.6], [38, 1.64]]);
    const kx = kf(t, [[0, 960], [23, 960], [31.7, 960]]), rx = kf(t, [[0, 46], [23, 46], [31.7, 46], [32.5, 36]]);
    K.style.transform = `translate(${kx - KB_W / 2}px,${ky - KB_H / 2}px) scale(${ks}) rotateX(${rx}deg)`;
    const press = (c) => { let m = 0; for (const [a, k] of keyEvents) if (k === c) m = Math.max(m, pulse(t, a)); return m; };
    const wave = (k) => { const r = Math.hypot(k.cx - KB_W / 2, (k.cy - KB_H / 2) * 1.4), d = (t - 24.9) * 900 - r; return t > 24.9 && t < 26.2 ? Math.exp(-((d / 90) ** 2)) : 0; };
    const layoutAt = (k) => { if (t < 31.9) return { layout: D.layout, flip: 1 }; const l = t - k.cx / KB_W * .28; let i = 0; while (i + 1 < SEQ.length && l >= SEQ[i + 1][0]) i++; const a = SEQ[i][0], n = SEQ[i + 1]?.[0] ?? 1e9; return { layout: SEQ[i][1], flip: Math.min(i ? clamp((l - a) / .1) : 1, clamp((n - l) / .1)) }; };
    kb.update({ press, light: (k) => Math.max(wave(k), t > 32.4 && k.letter ? (1 - layoutAt(k).flip) * .8 : 0), layoutAt });
  }
  // layout chip: phone -> keyboard
  const cf = $('#chipfly'), cp = seg(t, 23.75, 1.1, io); cf.style.opacity = t < 23.6 || t > 25.1 ? 0 : Math.min(seg(t, 23.6, .2), 1 - seg(t, 24.85, .2));
  cf.style.transform = `translate(${lerp(1385, 960, cp)}px,${lerp(520, 760, cp) - Math.sin(cp * Math.PI) * 120}px) translate(-50%,-50%) scale(${lerp(1, .7, cp)})`;
  // copy column
  const C = { ob: [8.4, 12.9], lm: [13.3, 18.8], as: [19.3, 23.6], ok: [25.6, 31.7] };
  $$('.cp').forEach((e) => { const [a, b] = C[e.dataset.c], o = win(t, a, b, .5, .25), low = e.dataset.c === 'ok'; e.style.opacity = o; e.style.display = o ? '' : 'none'; if (o) e.style.transform = `translateY(${(low ? 96 : 540 - e.offsetHeight / 2) + (1 - seg(t, a, .6)) * 40}px)`; });
  // logo (intro + end card)
  const L = $('#logo'), end = t > 41, lo = end ? seg(t, 42, .4) : win(t, 5, 7.6, .4, .3), a0 = end ? 42 : 5; L.style.opacity = lo; L.style.display = lo ? '' : 'none';
  $('#logo .tag').textContent = end ? T.end : s.app_subtitle; $('#logo .by').style.display = end ? '' : 'none';
  $('#logo img').style.transform = `scale(${lerp(.7, 1, seg(t, a0, .6))})`; [['.name', .15], ['.tag', .35], ['.by', .6]].forEach(([q, d]) => { const e = $('#logo ' + q), p = seg(t, a0 + d, .5); e.style.opacity = p; e.style.transform = `translateY(${(1 - p) * 26}px)`; });
  // count
  const cn = $('#count'), co = win(t, 32.2, 37.8, .4, .25); cn.style.opacity = co; cn.style.display = co ? '' : 'none'; $('#count .n').textContent = Math.round(160 * seg(t, 32.2, 1.1));
  let si = 0; while (si + 1 < SEQ.length && t >= SEQ[si + 1][0] + .12) si++; $('#count .lname').textContent = byId(SEQ[si][1]).label[lang];
  // facts
  const fa = $('#facts'), fo = win(t, 38.3, 41.8, .3, .25); fa.style.opacity = fo; fa.style.display = fo ? '' : 'none';
  $$('.fact').forEach((e, i) => { const a = 38.5 + i * .5, p = seg(t, a - .2, .35), k = pulse(t, a), lit = t < a ? 0 : .55 + .45 * Math.exp(-(t - a) * 4); e.style.opacity = p; e.style.setProperty('--d', lerp(20, 6, k)); e.firstChild.style.opacity = lit * .85; });
}
await document.fonts.ready; await Promise.all($$('img').map((i) => i.decode())); measure(); render(0); window.render = render; window.CUTS = CUTS;
window.EVENTS = [
  ...keyEvents.map(([t, code]) => ({ t, type: t < 10 ? 'wrong' : 'right', space: code === 57 })),
  ...[...'dvorak'].map((_, i) => ({ t: typed + i * .125, type: 'key' })),
  ...[obTap, obGo, manage, search, back, openKb, row].filter(Boolean).map((t) => ({ t, type: 'tap' })),
  ...[tog, pick].map((t) => ({ t, type: 'switch' })),
  ...SEQ.slice(1).map(([t]) => ({ t, type: 'flip' })), ...T.facts.map((_, i) => ({ t: 38.5 + i * .5, type: 'thock' })),
]; window.ready = 1;
