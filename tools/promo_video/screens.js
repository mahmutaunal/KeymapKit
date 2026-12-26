// The app's screens rebuilt in dp (1 css px = 1 dp). Metrics, colors and copy follow the Compose sources
// and assets/screenshots. Custom text styles trim leading like Compose's default LineHeightStyle (see screens.css).
import { STR, LAYOUTS } from './build/data.js';

export const W = 1080 / 2.625, H = 2400 / 2.625;

const P = {
  keyboard: 'M20 7v10H4V7h16m0-2H4c-1.1 0-1.99.9-1.99 2L2 17c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm-9 3h2v2h-2zm0 3h2v2h-2zM8 8h2v2H8zm0 3h2v2H8zm-3 0h2v2H5zm0-3h2v2H5zm3 6h8v2H8zm6-3h2v2h-2zm0-3h2v2h-2zm3 3h2v2h-2zm0-3h2v2h-2z',
  tune: 'M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z',
  settings: 'M19.43 12.98c.04-.32.07-.64.07-.98 0-.34-.03-.66-.07-.98l2.11-1.65c.19-.15.24-.42.12-.64l-2-3.46c-.09-.16-.26-.25-.44-.25-.06 0-.12.01-.17.03l-2.49 1c-.52-.4-1.08-.73-1.69-.98l-.38-2.65C14.46 2.18 14.25 2 14 2h-4c-.25 0-.46.18-.49.42l-.38 2.65c-.61.25-1.17.59-1.69.98l-2.49-1c-.06-.02-.12-.03-.18-.03-.17 0-.34.09-.43.25l-2 3.46c-.13.22-.07.49.12.64l2.11 1.65c-.04.32-.07.65-.07.98 0 .33.03.66.07.98l-2.11 1.65c-.19.15-.24.42-.12.64l2 3.46c.09.16.26.25.44.25.06 0 .12-.01.17-.03l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.03.24.24.42.49.42h4c.25 0 .46-.18.49-.42l.38-2.65c.61-.25 1.17-.59 1.69-.98l2.49 1c.06.02.12.03.18.03.17 0 .34-.09.43-.25l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.65zm-1.98-1.71c.04.31.05.52.05.73 0 .21-.02.43-.05.73l-.14 1.13.89.7 1.08.84-.7 1.21-1.27-.51-1.04-.42-.9.68c-.43.32-.84.56-1.25.73l-1.06.43-.16 1.13-.2 1.35h-1.4l-.19-1.35-.16-1.13-1.06-.43c-.43-.18-.83-.41-1.23-.71l-.91-.7-1.06.43-1.27.51-.7-1.21 1.08-.84.89-.7-.14-1.13c-.03-.31-.05-.54-.05-.74s.02-.43.05-.73l.14-1.13-.89-.7-1.08-.84.7-1.21 1.27.51 1.04.42.9-.68c.43-.32.84-.56 1.25-.73l1.06-.43.16-1.13.2-1.35h1.39l.19 1.35.16 1.13 1.06.43c.43.18.83.41 1.23.71l.91.7 1.06-.43 1.27-.51.7 1.21-1.07.85-.89.7.14 1.13zM12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm0 6c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z',
  refresh: 'M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z',
  back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
  search: 'M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
  checkCircle: 'M16.59 7.58L10 14.17l-3.59-3.58L5 12l5 5 8-8zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z',
  check: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
  apps: 'M4 8h4V4H4v4zm6 12h4v-4h-4v4zm-6 0h4v-4H4v4zm0-6h4v-4H4v4zm6 0h4v-4h-4v4zm6-10v4h4V4h-4zm-6 4h4V4h-4v4zm6 6h4v-4h-4v4zm0 6h4v-4h-4v4z',
  shield: 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z',
  lock: 'M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM9 6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9V6zm9 14H6V10h12v10zm-6-3c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2z',
  wifi: 'M12 4C7.31 4 3.07 5.9 0 8.98L12 21 24 8.98C20.93 5.9 16.69 4 12 4z',
  battery: 'M15.67 4H14V2h-4v2H8.33C7.6 4 7 4.6 7 5.33v15.33C7 21.4 7.6 22 8.33 22h7.33c.74 0 1.34-.6 1.34-1.33V5.33C17 4.6 16.4 4 15.67 4z',
};
export const icon = (n, s = 24) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24"><path d="${P[n]}" fill="currentColor"/></svg>`;
const tonal = (n, size, cls = '') => `<div class="tonal ${cls}" style="width:${size}px;height:${size}px">${icon(n, size * 0.48)}</div>`;

export const keyboardName = { tr: 'Bluetooth Klavye', en: 'Bluetooth Keyboard' };
export const system = {
  tr: { title: 'Fiziksel klavye', lang: 'Türkçe (Türkiye)', def: 'Varsayılan', options: 'Seçenekler', shortcuts: 'Klavye kısayolları', shortcutsSub: 'Kısayol listesini göster' },
  en: { title: 'Physical keyboard', lang: 'English (US)', def: 'Default', options: 'Options', shortcuts: 'Keyboard shortcuts', shortcutsSub: 'Show available shortcuts' },
};
export const demo = {
  tr: { layout: 'turkish_f', word: 'merhaba', text: 'merhaba dünya', start: ['turkish_f', 'turkish_q'] },
  en: { layout: 'colemak', word: 'hello', text: 'hello world', start: ['colemak', 'united_kingdom_extended'] },
};
export const byId = (id) => LAYOUTS.find((l) => l.id === id);

export function buildScreens(lang) {
  const s = STR[lang], sys = system[lang];
  const cat = (c) => s[`layout_category_${c}`];

  const popular = LAYOUTS.filter((l) => l.popular);
  const onboarding = `
  <div class="scr" data-s="onboarding"><div class="view" style="top:0;bottom:148px"><div class="content" data-scroll="onboarding" style="padding:24px 16px">
    <div class="col center" style="gap:12px">
      <div class="hero-icon"><img src="./build/ic_foreground.png"></div>
      <div class="t headlineMedium">${s.onboarding_heading}</div>
      <div class="t bodyLarge var" style="align-self:stretch">${s.onboarding_body}</div>
    </div>
    <div class="row" style="margin-top:10px;padding:14px 0 4px">
      <div class="grow"><div class="t titleLarge">${s.recommended_layouts}</div><div class="t bodyMedium var" >${s.onboarding_selection_hint}</div></div>
      <div class="badge" data-v="obCount">2</div>
    </div>
    ${popular.map((l) => `<div class="selcard" data-ob="${l.id}" style="margin-top:10px">
      <div class="grow"><div class="t titleMedium">${l.label[lang]}</div><div class="bodySmall sub" style="margin-top:3px">${cat(l.cat)}</div></div>
      <div class="cbx">${icon('check', 20)}</div></div>`).join('')}
  </div></div>
  <div class="obbar"><div class="btn b48" data-hit="obContinue"><span data-v="obButton">${s.continue_with_count.replace('%1$d', 2)}</span></div>
    <div class="tbtn">${s.use_recommended}</div></div></div>`;

  const step = (n, txt) => `<div class="row" style="gap:12px"><div class="stepn">${n}</div><div class="t bodyLarge grow">${txt}</div></div>`;
  const home = `
  <div class="scr" data-s="home"><div class="view" style="top:88px;bottom:0"><div class="content" data-scroll="home" style="padding:12px 16px 56px;display:flex;flex-direction:column;gap:16px">
    <div class="hero col" style="gap:14px">${tonal('keyboard', 56, 'prim')}
      <div class="t headlineMedium">${s.home_heading}</div><div class="t bodyLarge" style="opacity:.8">${s.home_body}</div>
      <div style="height:2px"></div>
      <div class="btn b48 left" data-hit="manage">${icon('tune', 18)}<span style="margin-left:8px">${s.manage_layouts}</span><span class="grow"></span><span data-v="homeCount">2</span></div></div>
    <div class="row" style="gap:12px">
      ${[['tune', 'homeCount', s.active_layouts, 2], ['keyboard', '', s.physical_keyboards, 1]].map(([i, v, l, n]) => `<div class="status col grow">${tonal(i, 40)}<div class="t headlineSmall" ${v ? `data-v="${v}"` : ''}>${n}</div><div class="labelMedium var ell">${l}</div></div>`).join('')}</div>
    <div class="card low col" style="gap:16px"><div><div class="t titleLarge">${s.setup_title}</div><div class="t bodyMedium var" style="margin-top:calc(4px + var(--trim))">${s.home_setup_supporting}</div></div>
      ${step(1, s.home_setup_step_connect)}${step(2, s.home_setup_step_select)}${step(3, s.home_setup_step_test)}
      <div class="btn b40" data-hit="openKb">${icon('settings', 18)}<span style="margin-left:8px">${s.open_physical_keyboard_settings}</span></div></div>
    <div class="card cont col" style="gap:12px" data-hit="testCard"><div><div class="t titleLarge">${s.preview_title}</div><div class="t bodyMedium var" style="margin-top:calc(4px + var(--trim))">${s.preview_body}</div></div>
      <div class="field" data-v="field"><span data-v="fieldText"></span><i class="caret" data-v="fieldCaret"></i><span class="ph" data-v="fieldPh">${s.preview_placeholder}</span></div></div>
    <div class="card low col" style="gap:12px"><div class="row"><div class="grow"><div class="t titleLarge">${s.diagnostics_title}</div><div class="t bodyMedium" style="color:var(--primary)">${s.provider_ready}</div></div><div class="ricon">${icon('refresh')}</div></div>
      <div class="row" style="gap:10px"><span style="color:var(--primary);display:flex">${icon('keyboard', 18)}</span><div class="t bodyMedium">${keyboardName[lang]}</div></div></div>
    <div class="warn row" style="gap:12px;align-items:flex-start">${icon('checkCircle', 20)}<div class="bodySmall grow">${s.layout_change_warning}</div></div>
  </div></div>
  <div class="appbar"><div class="t titleLarge" style="font-weight:700">${s.app_title}</div><div class="gear">${icon('settings')}</div></div></div>`;

  const layouts = `
  <div class="scr" data-s="layouts">
    <div class="view" style="top:216px;bottom:0"><div class="content" data-scroll="layouts" style="padding:12px 16px 36px">
      ${LAYOUTS.map((l) => `<div class="lrow" data-lm="${l.id}"><div class="tonal lic">${icon('keyboard', 20.16)}</div><div class="grow"><div class="t titleMedium">${l.label[lang]}</div><div class="bodySmall sub">${cat(l.cat)}</div></div><div class="sw"><i></i></div></div>`).join('')}
    </div></div>
    <div class="appbar start"><div class="backb" data-hit="lmBack">${icon('back')}</div><div style="margin-left:56px"><div class="t titleLarge">${s.manage_layouts}</div><div class="bodySmall var" data-v="lmCount">${s.selected_count.replace('%1$d', 2)}</div></div></div>
    <div class="search" data-hit="search">${icon('search')}<div class="bodyLarge" style="margin-left:16px;position:relative;flex:1;height:24px"><span data-v="query"></span><i class="caret" data-v="queryCaret"></i><span class="ph" data-v="queryPh">${s.search_layouts}</span></div></div>
    <div class="chips"><div class="chip on">${s.all_layouts}</div>${['latin', 'cyrillic', 'arabic', 'indic', 'asian', 'semitic', 'african'].map((c) => `<div class="chip">${cat(c)}</div>`).join('')}</div>
  </div>`;

  // Android's own settings pages (not part of the app; representative).
  const sysPage = (id, title, body) => `<div class="scr sys" data-s="${id}"><div class="backb" style="top:36px">${icon('back')}</div><div class="systitle">${title}</div><div class="sysbody">${body}</div></div>`;
  const physkb = sysPage('physkb', sys.title, `
    <div class="syscat">${keyboardName[lang]}</div>
    <div class="sysgrp"><div class="sysrow" data-hit="langRow"><div class="grow"><b>${sys.lang}</b><small data-v="langSub">${sys.def}</small></div></div></div>
    <div class="syscat">${sys.options}</div>
    <div class="sysgrp"><div class="sysrow"><div class="grow"><b>${sys.shortcuts}</b><small>${sys.shortcutsSub}</small></div></div></div>`);
  const pick = lang === 'tr' ? ['turkish_f', 'turkish_q', 'united_states_dvorak'] : ['colemak', 'united_kingdom_extended', 'united_states_dvorak'];
  const picker = sysPage('picker', sys.lang, `
    <div class="syscat">${keyboardName[lang]}</div>
    <div class="sysgrp">${[['default', sys.def], ...pick.map((i) => [i, byId(i).label[lang]])].map(([i, l]) => `<div class="sysrow one" data-pk="${i}"><div class="radio"><i></i></div><b class="grow">${l}</b></div>`).join('')}</div>`);

  return `<div class="screen">${onboarding}${home}${layouts}${physkb}${picker}
    <div class="statusbar"><span>11:02</span><span class="grow"></span>${icon('wifi', 15)}${icon('battery', 16)}</div>
    <div class="navpill"></div><div class="touch"><i></i></div></div>`;
}
