import { loadProjects, esc } from './projects.js';
import { imgTag } from './media.js';
const grid = document.getElementById('work-grid');
try {
  const all = await loadProjects();
  const pick = (all.filter(p => p.featured).length ? all.filter(p => p.featured) : all).slice(0, 4);
  if (pick.length) {
    grid.innerHTML = pick.map((p, i) => `<li class="card reveal"><div class="shot">${imgTag(p.cover, '', i < 2)}</div>
      <div class="meta"><div><h3><a href="portfolio.html?project=${esc(p.id)}">${esc(p.title)}</a></h3><span class="cat">${esc(p.category)}</span></div><span class="cat">${esc(p.year)}</span></div></li>`).join('');
    window.observeReveals && window.observeReveals(grid);
  }
} catch (e) { console.error('Portfolio unavailable, showing defaults', e); }
