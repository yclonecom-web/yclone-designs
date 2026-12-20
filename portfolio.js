import { loadProjects, esc } from './projects.js';
import { mountGallery, imgTag } from './media.js';
import { initAsk } from './ask.js';
const grid = document.getElementById('portfolio-container'), count = document.getElementById('count'),
  chips = document.getElementById('chips'), search = document.getElementById('portfolio-search'), dlg = document.getElementById('project-modal');
let all = [], cat = 'All', current = [], idx = 0;
const ask = initAsk(dlg, () => current[idx]);
const $ = id => document.getElementById(id);
function draw() {
  const q = search.value.toLowerCase().trim();
  current = all.filter(p => (cat === 'All' || p.category === cat) && (!q || `${p.title} ${p.category} ${p.year}`.toLowerCase().includes(q)));
  count.textContent = `${current.length} ${current.length === 1 ? 'project' : 'projects'}`;
  grid.innerHTML = current.length ? current.map((p, i) => `<li class="card reveal sz-${p.size}"><div class="shot">${imgTag(p.cover, p.title + ' preview', i < 3)}</div>
    <div class="meta"><div><h3><button type="button" data-i="${i}" aria-haspopup="dialog">${esc(p.title)}</button></h3><span class="cat">${esc(p.category)}</span></div><span class="cat">${esc(p.year)}</span></div></li>`).join('')
    : '<li class="empty" style="grid-column:1/-1">No matching projects. Try another search or category.</li>';
  window.observeReveals && window.observeReveals(grid);
}
function open(i) {
  idx = (i + current.length) % current.length; const p = current[idx];
  mountGallery(dlg.querySelector('.pic'), p.media, p.title); $('modal-title').textContent = p.title; $('modal-category').textContent = p.category;
  $('modal-year').textContent = p.year; $('modal-desc').textContent = p.desc;
  const l = $('modal-link'); l.hidden = !p.link; if (p.link) { l.href = p.link; l.firstElementChild.textContent = p.cta; }
  ask.reset(); $('modal-nav').hidden = current.length < 2; if (!dlg.open) dlg.showModal();
}
try {
  all = await loadProjects();
  if (!all.length) { grid.innerHTML = '<li class="empty" style="grid-column:1/-1">New projects are on the way. Check back soon.</li>'; count.textContent = ''; }
  else {
    const cats = ['All', ...new Set(all.map(p => p.category))];
    chips.innerHTML = cats.map(c => `<button type="button" class="chip" aria-pressed="${c === 'All'}">${esc(c)}</button>`).join('');
    chips.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; cat = b.textContent; chips.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
    search.addEventListener('input', draw); draw();
    const want = new URLSearchParams(location.search).get('project'), w = all.find(p => p.id === want);
    if (w) { cat = 'All'; draw(); open(current.indexOf(w)); }
  }
} catch (e) { console.error(e); grid.innerHTML = '<li class="empty" style="grid-column:1/-1">The project archive could not load. Please refresh and try again.</li>'; }
grid.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) open(+b.dataset.i); });
$('prev').addEventListener('click', () => open(idx - 1)); $('next').addEventListener('click', () => open(idx + 1));
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('.x')) dlg.close(); });
