import { auth, signOut } from './firebase.js';
// Shared admin behaviour: logout button on every page, show/hide password on the login form.
const out = document.getElementById('logout-btn');
if (out) out.addEventListener('click', async e => { e.preventDefault(); try { await signOut(auth); } catch (err) { console.error(err); } location.href = 'index.html'; });
const pw = document.getElementById('password');
if (pw && pw.parentElement) { const b = document.createElement('button'); b.type = 'button'; b.className = 'pw-toggle'; b.textContent = 'Show'; b.setAttribute('aria-label', 'Show password');
  b.onclick = () => { const s = pw.type === 'password'; pw.type = s ? 'text' : 'password'; b.textContent = s ? 'Hide' : 'Show'; b.setAttribute('aria-label', s ? 'Hide password' : 'Show password'); }; pw.parentElement.appendChild(b); }
