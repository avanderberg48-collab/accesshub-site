// ══════════════════════════════════════════
// AccessHub — Main App Logic (English, real uploads only)
// ══════════════════════════════════════════

const UPLOADS_KEY = 'accesshub_uploads';

// ── Load all content from localStorage uploads ──
function loadContent() {
  try {
    return JSON.parse(localStorage.getItem(UPLOADS_KEY) || '[]');
  } catch(e) { return []; }
}

// ── Render cards ──────────────────────────
function renderCards(items, gridId) {
  const grid = document.getElementById(gridId);
  if (!grid) return;

  if (!items || items.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" role="status">
        <div class="empty-icon">📭</div>
        <p>No content here yet. <a href="pages/register.html" style="color:#ff6600">Register</a> to upload the first item!</p>
      </div>`;
    return;
  }

  grid.innerHTML = items.map(item => `
    <article class="card" role="listitem" aria-label="${item.title}">
      <div class="card-icon" aria-hidden="true">${item.icon || '📦'}</div>
      <h3 class="card-title">${item.title}</h3>
      <p class="card-desc">${item.desc}</p>
      <div class="card-meta">
        <span class="card-badge">${item.category}</span>
        ${item.version ? `<span class="card-badge">${item.version}</span>` : ''}
        <span class="card-badge free">Free</span>
      </div>
      ${item.downloadUrl && item.downloadUrl !== '#'
        ? `<a href="${item.downloadUrl}" class="btn btn-download"
             aria-label="Download ${item.title}" target="_blank" rel="noopener">
             ⬇ Download
           </a>`
        : `<button class="btn btn-download" disabled style="opacity:0.5;cursor:not-allowed;">
             Coming Soon
           </button>`
      }
    </article>
  `).join('');
}

// ── Render all sections ────────────────────
function renderAll(data) {
  const all = data || loadContent();

  const byCategory = cat => all.filter(i => i.category === cat);

  renderCards(byCategory('apps'),   'apps-grid');
  renderCards(byCategory('games'),  'games-grid');
  renderCards(byCategory('music'),  'music-grid');
  renderCards(byCategory('ebooks'), 'ebooks-grid');

  // Update stat counts
  ['apps','games','music','ebooks'].forEach(cat => {
    const el = document.getElementById('stat-' + cat);
    if (el) el.textContent = byCategory(cat).length;
  });
}

// ── Search / filter ────────────────────────
function filterContent(query) {
  const q = query.toLowerCase().trim();
  const all = loadContent();
  if (!q) { renderAll(all); return; }

  const filtered = all.filter(item =>
    item.title.toLowerCase().includes(q) ||
    item.desc.toLowerCase().includes(q)  ||
    (item.category || '').toLowerCase().includes(q)
  );

  renderCards(filtered.filter(i => i.category === 'apps'),   'apps-grid');
  renderCards(filtered.filter(i => i.category === 'games'),  'games-grid');
  renderCards(filtered.filter(i => i.category === 'music'),  'music-grid');
  renderCards(filtered.filter(i => i.category === 'ebooks'), 'ebooks-grid');
}

// ── Mobile menu toggle ─────────────────────
function toggleMenu() {
  const nav = document.querySelector('.nav-list');
  const btn = document.querySelector('.menu-toggle');
  if (!nav) return;
  const open = nav.classList.toggle('open');
  if (btn) {
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }
}

document.addEventListener('click', e => {
  if (e.target.classList.contains('nav-link')) {
    const nav = document.querySelector('.nav-list');
    if (nav) nav.classList.remove('open');
  }
});

// ── Auth ───────────────────────────────────
const Auth = {
  USERS_KEY:   'accesshub_users',
  SESSION_KEY: 'accesshub_session',

  getUsers() {
    try { return JSON.parse(localStorage.getItem(this.USERS_KEY) || '[]'); }
    catch(e) { return []; }
  },
  saveUsers(u) { localStorage.setItem(this.USERS_KEY, JSON.stringify(u)); },

  register(name, email, password) {
    const users = this.getUsers();
    if (users.find(u => u.email === email))
      return { ok: false, msg: 'This email address is already registered.' };
    users.push({ name, email, password: btoa(password), joined: Date.now() });
    this.saveUsers(users);
    this.setSession({ name, email });
    return { ok: true };
  },

  login(email, password) {
    const users = this.getUsers();
    const u = users.find(u => u.email === email && u.password === btoa(password));
    if (!u) return { ok: false, msg: 'Incorrect email or password.' };
    this.setSession({ name: u.name, email });
    return { ok: true };
  },

  logout()     { localStorage.removeItem(this.SESSION_KEY); },
  setSession(u){ localStorage.setItem(this.SESSION_KEY, JSON.stringify(u)); },
  getSession() {
    try { return JSON.parse(localStorage.getItem(this.SESSION_KEY)); }
    catch(e) { return null; }
  },
  isLoggedIn() { return !!this.getSession(); }
};

// ── Init ───────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  renderAll();

  const session = Auth.getSession();
  if (session) {
    // Hide login/register, show upload + logout
    document.querySelectorAll('.nav-auth').forEach(el => el.style.display = 'none');
    const nav = document.querySelector('.nav-list');
    if (nav) {
      const items = [
        `<span class="nav-link" style="color:#44cc88">👤 ${session.name}</span>`,
        `<a href="pages/upload.html" class="nav-link" style="background:#ff6600;color:#000">⬆ Upload</a>`,
        `<a href="#" class="nav-link" onclick="Auth.logout();location.reload()">🚪 Logout</a>`
      ];
      items.forEach(html => {
        const li = document.createElement('li');
        li.innerHTML = html;
        nav.appendChild(li);
      });
    }
  }
});
