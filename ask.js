import { db, collection, addDoc, Timestamp } from './firebase.js';
import { sendToSheet } from './sheet.js';
// "Ask a question" box inside the project preview. Goes to the same Google Sheet as the contact form.
export function initAsk(dlg, project) {
  const btn = dlg.querySelector('#ask-btn'), form = dlg.querySelector('#ask-form'), msg = dlg.querySelector('#ask-msg'), q = form.querySelector('#ask-q'), em = form.querySelector('#ask-email');
  let last = 0;
  const reset = () => { form.hidden = true; btn.setAttribute('aria-expanded', 'false'); form.reset(); msg.textContent = ''; msg.className = ''; form.querySelector('button[type=submit]').disabled = false; };
  btn.addEventListener('click', () => { const open = form.hidden; form.hidden = !open; btn.setAttribute('aria-expanded', open); if (open) q.focus(); });
  form.addEventListener('submit', async e => {
    e.preventDefault(); const sub = form.querySelector('button[type=submit]'), p = project();
    if (form.elements.website.value) { msg.textContent = 'Thanks, your question was sent.'; return; }
    const question = q.value.trim(), email = em.value.trim();
    if (question.length < 5) { msg.className = 'err'; msg.textContent = 'Please type your question.'; q.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.className = 'err'; msg.textContent = 'Please enter a valid email so I can reply.'; em.focus(); return; }
    if (Date.now() - last < 15000) { msg.className = 'err'; msg.textContent = 'Please wait a few seconds before sending another.'; return; }
    sub.disabled = true; msg.className = ''; msg.textContent = 'Sending...';
    const f = { name: 'Question: ' + p.title, email, company: '', service: 'Portfolio question', budget: '', timeline: '', message: question + '\n\n(Asked about the project "' + p.title + '")', newsletter: 'false' };
    const r = await Promise.allSettled([sendToSheet(f), addDoc(collection(db, 'inquiries'), { ...f, type: 'question', projectId: p.id, newsletter: false, status: 'new', createdAt: Timestamp.now() })]);
    if (r.every(x => x.status === 'rejected')) { sub.disabled = false; msg.className = 'err'; msg.textContent = 'Could not send. Please email ntiisaackwasi30@gmail.com instead.'; return; }
    last = Date.now(); form.reset(); msg.className = 'ok'; msg.textContent = 'Thanks! Your question was sent. I will reply to ' + email + ' soon.'; sub.disabled = false;
  });
  return { reset };
}
