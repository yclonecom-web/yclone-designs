/* Loaded on every page: fills [data-text] from Firestore and builds [data-gallery] sections. Page HTML stays as the fallback. */
import { getText, getGroup } from './data.js';
import { mountGrid } from './media.js';
const els = [...document.querySelectorAll('[data-text]')];
if (els.length) {
  const pages = [...new Set(els.map(e => e.dataset.text.split('.')[0]))];
  const got = await Promise.all(pages.map(p => getText(p).catch(() => ({}))));
  const T = Object.fromEntries(pages.map((p, i) => [p, got[i]]));
  els.forEach(e => { const [p, ...k] = e.dataset.text.split('.'), v = T[p][k.join('.')]; if (v && v.trim()) e.textContent = v.trim(); });
}
document.querySelectorAll('[data-gallery]').forEach(async el => {
  try { const items = await getGroup(el.dataset.gallery); if (items.length) { mountGrid(el.querySelector('[data-mount]') || el, items); el.hidden = false; } }
  catch (e) { console.warn('Gallery unavailable', e); }
});
