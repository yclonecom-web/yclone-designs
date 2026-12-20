/* Content layer: one place that reads Firestore. Everything is cached, retried, and filtered on the client so a missing field never hides a document. */
import { db, collection, getDocs, doc, getDoc, where, query } from './firebase.js';
import { parseMedia } from './media.js';
const mem = {}, KEY = 'yc2:', fresh = /[?&]fresh\b/.test(location.search);
const ts = t => !t ? 0 : t.toMillis ? t.toMillis() : t.seconds ? t.seconds * 1000 : typeof t === 'number' ? t : (Date.parse(t) || 0);
const limit = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('Firestore timed out')), ms))]);
function cached(key, fetcher, ttl = 3e5) {
  if (mem[key]) return mem[key];
  return mem[key] = (async () => {
    let c = null; try { c = JSON.parse(localStorage.getItem(KEY + key)); } catch {}
    if (c && !fresh && Date.now() - c.t < ttl) return c.v;
    let err;
    for (const wait of [9000, 15000]) { try { const v = await limit(fetcher(), wait); try { localStorage.setItem(KEY + key, JSON.stringify({ t: Date.now(), v })); } catch {} return v; } catch (e) { err = e; } }
    if (c) { console.warn('Showing saved content, Firestore unreachable', err); return c.v; }
    throw err;
  })().catch(e => { delete mem[key]; throw e; });
}
const list = v => !v ? [] : Array.isArray(v) ? v.flatMap(list) : typeof v === 'string' ? v.split(/\s+/).filter(Boolean) : typeof v === 'object' ? [v] : [];
/** Collects every media link on a document: cover + gallery + videos + documents, in that order, de-duplicated. */
export function mediaOf(x) {
  const out = [], seen = new Set();
  const add = (v, h) => list(v).forEach(i => { const m = parseMedia(i, h), k = m && (m.src || m.embed || m.open); if (k && !seen.has(k)) { seen.add(k); out.push(m); } });
  add(x.imageImageUrl || x.imageUrl || x.image || x.cover, 'image'); add(x.media || x.gallery || x.images, 'image');
  add(x.videoUrl || x.videos || x.video || x.youtube, 'video'); add(x.docUrl || x.docs || x.documents || x.document || x.file, 'doc');
  return out;
}
const coverOf = media => media.find(m => m.kind !== 'doc' && (m.src || m.thumb)) || media[0] || null;
const num = v => (v === '' || v == null || !Number.isFinite(+v)) ? 1e6 : +v;

export const getProjects = () => cached('portfolio', async () => {
  const s = await getDocs(collection(db, 'portfolio')), a = [];
  s.forEach(d => { const x = d.data(); if (x.published === false) return; const media = mediaOf(x), t = ts(x.createdAt);
    a.push({ id: d.id, title: x.ProjectName || x.title || 'Untitled', category: x.category || 'Design', year: t ? new Date(t).getFullYear() : new Date().getFullYear(),
      desc: x.description || x.excerpt || 'Full case study details coming soon.', link: x.projectLink || '', cta: x.cta || 'View project', featured: !!x.featured, size: ['square','landscape','tall','wide'].includes(x.size) ? x.size : 'standard', order: num(x.order), ts: t, cover: coverOf(media), media }); });
  return a.sort((p, q) => p.order - q.order || q.ts - p.ts);
});
export const getPosts = () => cached('blog', async () => {
  const s = await getDocs(collection(db, 'blog')), a = [];
  s.forEach(d => { const x = d.data(); if (x.published === false) return; const media = mediaOf(x);
    a.push({ id: d.id, title: x.title || 'Untitled', category: x.category || 'uncategorized', excerpt: x.excerpt || '', content: x.content || '', ts: ts(x.createdAt), cover: coverOf(media), media, size: ['square','landscape','tall','wide'].includes(x.size) ? x.size : 'standard' }); });
  return a.sort((p, q) => q.ts - p.ts);
});
export const getPost = async id => (await getPosts()).find(p => p.id === id) || null;
/** site_text/<page> holds plain text keys, e.g. site_text/about { philosophy_1: "..." } -> data-text="about.philosophy_1" */
export const getText = page => cached('text:' + page, async () => {
  const s = await getDoc(doc(db, 'site_text', page)), o = {}; if (s.exists()) Object.entries(s.data()).forEach(([k, v]) => { if (typeof v === 'string') o[k] = v; }); return o;
});
/** media collection: one document per item (or many via arrays), tagged with group: "behind-the-scenes" */
export const getGroup = name => cached('group:' + name, async () => {
  const s = await getDocs(query(collection(db, 'media'), where('group', '==', name))), rows = [];
  s.forEach(d => { const x = d.data(); if (x.published === false) return; const items = [], one = parseMedia({ url: x.url || x.link, caption: x.caption || x.title, type: x.type }, x.type || 'image'); if (one) items.push(one); mediaOf(x).forEach(m => items.push(m));
    rows.push({ order: num(x.order), ts: ts(x.createdAt), items }); });
  return rows.sort((p, q) => p.order - q.order || q.ts - p.ts).flatMap(r => r.items);
});
