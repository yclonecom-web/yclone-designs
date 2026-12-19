/* Media layer: turns any pasted link (image, YouTube/Vimeo, Google Drive, Docs, PDFs) into something the pages can render safely. */
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const PLACE = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 5"><rect width="4" height="5" fill="#E7E1D4"/><path d="M1 1.6l1 1.6 1-1.6M2 3.2v1" stroke="#1530FF" stroke-width=".32" fill="none"/></svg>');
const YT = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/|v\/))([\w-]{11})/;
const VM = /vimeo\.com\/(?:video\/)?(\d+)/;
const GDOC = /docs\.google\.com\/(document|presentation|spreadsheets)\/d\/([\w-]+)/;
const GD = /drive\.google\.com\/(?:file\/d\/|open\?(?:[^#]*&)?id=|uc\?(?:[^#]*&)?id=|thumbnail\?(?:[^#]*&)?id=)([\w-]+)/;
const GDF = /drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/([\w-]+)/;
const warned = new Set();
const warn = (u, why) => { if (!warned.has(u)) { warned.add(u); console.warn('[media] ' + why + ': ' + u); } };

/** parseMedia(link | {url, caption, type}, hint) -> {kind:'image'|'video'|'doc', src, embed, thumb, fb, open, cap, provider} */
export function parseMedia(input, hint = 'image') {
  if (!input) return null;
  const o = typeof input === 'string' ? { url: input } : input;
  let url = String(o.url || o.link || o.src || '').trim();
  if (!/^(https?:\/\/|assets\/|\.\/|\/)/i.test(url)) return null;
  const cap = o.caption || o.title || '', want = ['image', 'video', 'doc'].includes(o.type) ? o.type : hint;
  const base = { cap, open: url, src: '', embed: '', thumb: '', fb: '' };
  let m;
  if ((m = url.match(YT))) {
    const t = (url.match(/[?&](?:t|start)=(\d+)/) || [])[1];
    return { ...base, kind: 'video', provider: 'youtube', embed: `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0&modestbranding=1${t ? '&start=' + t : ''}`, thumb: `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg`, open: `https://youtu.be/${m[1]}` };
  }
  if ((m = url.match(VM))) return { ...base, kind: 'video', provider: 'vimeo', embed: `https://player.vimeo.com/video/${m[1]}` };
  if ((m = url.match(GDOC))) return { ...base, kind: 'doc', provider: 'gdoc', embed: `https://docs.google.com/${m[1]}/d/${m[2]}/preview` };
  if ((m = url.match(GDF))) return { ...base, kind: 'doc', provider: 'gfolder', embed: `https://drive.google.com/embeddedfolderview?id=${m[1]}#grid` };
  if ((m = url.match(GD))) {
    const id = m[1], thumb = `https://drive.google.com/thumbnail?id=${id}&sz=w1600`, fb = `https://lh3.googleusercontent.com/d/${id}=w1600`, open = `https://drive.google.com/file/d/${id}/view`;
    return want === 'image' ? { ...base, kind: 'image', provider: 'drive', src: thumb, fb, open }
      : { ...base, kind: want, provider: 'drive', embed: `https://drive.google.com/file/d/${id}/preview`, thumb: `https://drive.google.com/thumbnail?id=${id}&sz=w800`, fb, open };
  }
  if ((m = url.match(/^https?:\/\/(?:www\.)?imgur\.com\/([A-Za-z0-9]{5,8})\/?$/))) return { ...base, kind: 'image', src: `https://i.imgur.com/${m[1]}.jpg` };
  if (/^https?:\/\/(?:www\.)?(ibb\.co|postimg\.cc)\/[\w-]+\/?$/i.test(url)) { warn(url, 'This is a page link, not an image. Use the "Direct link" (i.ibb.co/...)'); return { ...base, kind: 'image', bad: 'page-link' }; }
  url = url.replace(/^https?:\/\/(?:www\.)?dropbox\.com/, 'https://dl.dropboxusercontent.com').replace(/([?&])dl=0&?/, '$1').replace(/[?&]$/, '');
  const ext = ((url.split(/[?#]/)[0].match(/\.(\w{2,5})$/) || [])[1] || '').toLowerCase();
  if (/^(mp4|webm|mov|m4v)$/.test(ext) || (want === 'video' && !/^(jpe?g|png|webp|gif|avif|svg)$/.test(ext))) return { ...base, kind: 'video', provider: 'file', embed: url, open: url };
  if (/^(pdf|docx?|pptx?|xlsx?)$/.test(ext) || (want === 'doc' && !/^(jpe?g|png|webp|gif|avif|svg)$/.test(ext))) return { ...base, kind: 'doc', provider: 'file', embed: `https://docs.google.com/gview?embedded=1&url=${encodeURIComponent(url)}`, open: url };
  return { ...base, kind: 'image', src: url, open: url };
}

export const imgTag = (m, alt = '', eager = false, cls = '') => {
  const s = m && (m.kind === 'image' ? m.src : m.thumb);
  return `<img${cls ? ` class="${cls}"` : ''} src="${esc(s || PLACE)}"${m && m.fb ? ` data-fb="${esc(m.fb)}"` : ''} alt="${esc(alt)}" width="800" height="1000" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" referrerpolicy="no-referrer">`;
};
if (typeof document !== 'undefined') addEventListener('error', e => {
  const i = e.target; if (!i || i.tagName !== 'IMG' || i.dataset.done) return;
  if (i.dataset.fb) { i.src = i.dataset.fb; delete i.dataset.fb; } else { i.dataset.done = 1; i.src = PLACE; i.classList.add('is-missing'); }
}, true);

const player = m => m.provider === 'file'
  ? `<video src="${esc(m.embed)}" controls autoplay playsinline></video>`
  : `<iframe src="${esc(m.embed)}${m.embed.includes('?') ? '&' : '?'}autoplay=1" title="${esc(m.cap || 'Video')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
const tag = m => m.kind === 'video' ? '<span class="tag">&#9654; Video</span>' : m.kind === 'doc' ? '<span class="tag">Document</span>' : '';

/** A group viewer: big stage + thumbnail strip. Images, videos (click to play) and documents (inline preview) can be mixed. */
export function mountGallery(el, items, title = '', start = 0) {
  items = (items || []).filter(Boolean);
  el.classList.add('mg');
  if (!items.length) { el.innerHTML = `<div class="mg-stage">${imgTag(null, title)}</div>`; return; }
  el.innerHTML = '<div class="mg-stage"></div>' + (items.length > 1 ? `<div class="mg-thumbs">${items.map((m, i) => `<button type="button" data-i="${i}" aria-label="Show item ${i + 1}">${imgTag(m, '')}${tag(m)}</button>`).join('')}</div>` : '');
  const stage = el.querySelector('.mg-stage'), thumbs = [...el.querySelectorAll('.mg-thumbs button')];
  function show(i) {
    const m = items[i], cap = m.cap ? `<p class="mg-cap">${esc(m.cap)}</p>` : '';
    if (m.kind === 'image') stage.innerHTML = imgTag(m, m.cap || title, true) + cap;
    else if (m.kind === 'video') { stage.innerHTML = `<button class="mv" type="button" aria-label="Play video">${imgTag(m, m.cap || title, true)}<span class="play"></span></button>` + cap; stage.querySelector('.mv').onclick = e => { e.currentTarget.outerHTML = player(m); }; }
    else stage.innerHTML = `<iframe class="mf" src="${esc(m.embed)}" title="${esc(m.cap || 'Document')}" loading="lazy" allowfullscreen></iframe><a class="mo" href="${esc(m.open)}" target="_blank" rel="noopener">Open in a new tab</a>` + cap;
    thumbs.forEach((b, k) => b.setAttribute('aria-current', k === i));
  }
  thumbs.forEach(b => b.onclick = () => show(+b.dataset.i));
  show(Math.min(start, items.length - 1));
}

let dlg;
export function openViewer(items, i = 0) {
  if (!dlg) { dlg = document.createElement('dialog'); dlg.className = 'viewer'; dlg.innerHTML = '<button class="x" type="button" aria-label="Close">&times;</button><div class="vbody"></div>';
    dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('.x')) dlg.close(); });
    dlg.addEventListener('close', () => { dlg.querySelector('.vbody').innerHTML = ''; }); document.body.appendChild(dlg); }
  mountGallery(dlg.querySelector('.vbody'), items, '', i); if (!dlg.open) dlg.showModal();
}
/** A grid of tiles that open in the viewer. Good for behind-the-scenes videos, document sets, extra photos. */
export function mountGrid(el, items) {
  items = (items || []).filter(Boolean);
  el.innerHTML = `<ul class="mgrid">${items.map((m, i) => `<li><button type="button" data-i="${i}" aria-label="Open ${esc(m.cap || m.kind)}">${imgTag(m, m.cap)}${m.kind === 'video' ? '<span class="play"></span>' : ''}${tag(m)}</button>${m.cap ? `<p>${esc(m.cap)}</p>` : ''}</li>`).join('')}</ul>`;
  el.querySelector('.mgrid').onclick = e => { const b = e.target.closest('button[data-i]'); if (b) openViewer(items, +b.dataset.i); };
}
/** Inside article text: a line that is only a YouTube / Drive / image link becomes a player, preview or picture. */
export function embedLinks(root) {
  root.querySelectorAll('p,div').forEach(p => {
    const a = p.children.length === 1 && p.children[0].tagName === 'A' ? p.children[0] : null, t = (a ? a.href : p.textContent).trim();
    if (!/^https?:\/\/\S+$/.test(t) || (p.textContent.trim() !== t && !(a && p.textContent.trim() === a.textContent.trim()))) return;
    const m = parseMedia(t, GD.test(t) || GDOC.test(t) || GDF.test(t) ? 'doc' : 'image'); if (!m || m.bad) return;
    const box = document.createElement('figure'); box.className = 'embed'; mountGallery(box, [m]); p.replaceWith(box);
  });
}
