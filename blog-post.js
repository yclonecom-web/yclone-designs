import { getPost, getPosts } from './data.js';
import { esc, imgTag, mountGallery, mountGrid, embedLinks } from './media.js';
const box = document.getElementById('post-content'), id = new URLSearchParams(location.search).get('id');
function clean(html) { const d = new DOMParser().parseFromString(html, 'text/html');
  d.querySelectorAll('script,style,object,embed,iframe').forEach(n => n.remove());
  d.querySelectorAll('*').forEach(n => [...n.attributes].forEach(a => { if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) n.removeAttribute(a.name); }));
  return d.body.innerHTML; }
const msg = t => box.innerHTML = `<p class="empty">${t} <a href="blog.html">Back to the journal</a></p>`;
if (!id) msg('No article selected.');
else try {
  const p = await getPost(id);
  if (!p) msg('Article not found.');
  else {
    const date = p.ts ? new Date(p.ts).toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Recent';
    const body = clean(p.content || '<p>No content available.</p>'), mins = Math.max(1, Math.round(body.replace(/<[^>]+>/g, ' ').split(/\s+/).length / 220));
    document.title = `${p.title} | Yclone Journal`;
    const url = new URL(location.href); url.hash = ''; const cu = 'https://yclone-designs.vercel.app/blog-post.html?id=' + encodeURIComponent(p.id);
    let cl = document.querySelector('link[rel=canonical]'); if (!cl) { cl = document.createElement('link'); cl.rel = 'canonical'; document.head.appendChild(cl); } cl.href = cu;
    const md = document.querySelector('meta[name=description]'); if (md && p.excerpt) md.content = p.excerpt.slice(0, 155);
    box.innerHTML = `<article class="post"><div class="post-meta"><span>${esc(p.category)}</span><span>${date}</span><span>${mins} min read</span></div>
      <h1>${esc(p.title)}</h1>${p.excerpt ? `<p class="stand">${esc(p.excerpt)}</p>` : ''}
      <div id="cover"></div><div class="prose">${body}</div><div id="extra" class="post-media"></div>
      <div class="post-foot"><a href="blog.html" class="btn">Back to the journal</a><button class="btn" id="copy" type="button">Copy link</button></div></article>`;
    const c = p.cover, cv = document.getElementById('cover');
    if (c && c.kind === 'image') cv.innerHTML = imgTag(c, p.title, true, 'cover'); else if (c) mountGallery(cv, [c], p.title); else cv.remove();
    embedLinks(box.querySelector('.prose'));
    const rest = p.media.filter(m => m !== c); if (rest.length) mountGrid(document.getElementById('extra'), rest); else document.getElementById('extra').remove();
    document.getElementById('copy').onclick = async e => { try { await navigator.clipboard.writeText(location.href); e.target.textContent = 'Link copied'; } catch { e.target.textContent = location.href; } };
    const bar = document.querySelector('.progress'); addEventListener('scroll', () => { const h = document.documentElement; bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight || 1) * 100) + '%'; }, { passive: true });
    const rel = (await getPosts()).filter(x => x.id !== id).slice(0, 3);
    if (rel.length) document.getElementById('more').innerHTML = `<div class="container"><h2 class="section-title" style="font-size:2.4rem;margin-bottom:2rem">Keep reading</h2><div class="posts-grid">${rel.map(r => `<article class="blog-card"><div class="card-image">${imgTag(r.cover, '')}</div><div class="card-content"><h3><a href="blog-post.html?id=${esc(r.id)}">${esc(r.title)}</a></h3><p>${esc(r.excerpt)}</p></div></article>`).join('')}</div></div>`;
  }
} catch (e) { console.error(e); msg('This article could not load.'); }
