// ══════════════════════════════════════════
// AccessHub — Main App Logic
// ══════════════════════════════════════════

// ── Render cards ──────────────────────────
function renderCards(items, gridId) {
  const grid = document.getElementById(gridId);
  if (!grid) return;

  if (!items || items.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" role="status">
        <div class="empty-icon">📭</div>
        <p>Geen inhoud gevind nie.</p>
      </div>`;
    return;
  }

  grid.innerHTML = items.map(item => `
    <article class="card" role="listitem" aria-label="${item.title}">
      <div class="card-icon" aria-hidden="true">${item.icon}</div>
      <h3 class="card-title">${item.title}</h3>
      <p class="card-desc">${item.desc}</p>
      <div class="card-meta">
        <span class="card-badge">${item.category}</span>
        ${item.version ? `<span class="card-badge">${item.version}</span>` : ''}
        ${item.free ? `<span class="card-badge free">Gratis</span>` : ''}
      </div>
      ${item.downloadUrl && item.downloadUrl !== '#'
        ? `<a href="${item.downloadUrl}" class="btn btn-download"
             aria-label="Laai ${item.title} af" download>
             ⬇ Laai Af
           </a>`
        : `<button class="btn btn-download" disabled
             aria-label="${item.title} nie beskikbaar nie" style="opacity:0.5;cursor:not-allowed;">
             Binnekort
           </button>`
      }
    </article>
  `).join('');
}

// ── Initial render ─────────────────────────
function renderAll() {
  renderCards(CONTENT_DATA.apps,   'apps-grid');
  renderCards(CONTENT_DATA.games,  'games-grid');
  renderCards(CONTENT_DATA.music,  'music-grid');
  renderCards(CONTENT_DATA.ebooks, 'ebooks-grid');

  // Update stat counts
  const s = id => document.getElementById(id);
  if (s('stat-apps'))   s('stat-apps').textContent   = CONTENT_DATA.apps.length;
  if (s('stat-games'))  s('stat-games').textContent  = CONTENT_DATA.games.length;
  if (s('stat-music'))  s('stat-music').textContent  = CONTENT_DATA.music.length;
  if (s('stat-ebooks')) s('stat-ebooks').textContent = CONTENT_DATA.ebooks.length;
}

// ── Search / filter ────────────────────────
function filterContent(query) {
  const q = query.toLowerCase().trim();

  if (!q) { renderAll(); return; }

  const filter = items => items.filter(item =>
    item.title.toLowerCase().includes(q) ||
    item.desc.toLowerCase().includes(q)  ||
    item.category.toLowerCase().includes(q)
  );

  renderCards(filter(CONTENT_DATA.apps),   'apps-grid');
  renderCards(filter(CONTENT_DATA.games),  'games-grid');
  renderCards(filter(CONTENT_DATA.music),  'music-grid');
  renderCards(filter(CONTENT_DATA.ebooks), 'ebooks-grid');
}

// ── Mobile menu toggle ─────────────────────
function toggleMenu() {
  const nav = document.querySelector('.nav-list');
  const btn = document.querySelector('.menu-toggle');
  if (!nav) return;
  const open = nav.classList.toggle('open');
  btn.setAttribute('aria-expanded', open);
  btn.setAttribute('aria-label', open ? 'Maak navigasie toe' : 'Maak navigasie oop');
}

// Close menu when a link is clicked
document.addEventListener('click', e => {
  if (e.target.classList.contains('nav-link')) {
    const nav = document.querySelector('.nav-list');
    if (nav) nav.classList.remove('open');
  }
});

// ── Auth helpers (localStorage for demo) ──
const Auth = {
  USERS_KEY: 'accesshub_users',
  SESSION_KEY: 'accesshub_session',

  getUsers() {
    try { return JSON.parse(localStorage.getItem(this.USERS_KEY) || '[]'); }
    catch(e) { return []; }
  },
  saveUsers(u) { localStorage.setItem(this.USERS_KEY, JSON.stringify(u)); },

  register(name, email, password) {
    const users = this.getUsers();
    if (users.find(u => u.email === email)) return { ok: false, msg: 'E-pos adres is al geregistreer.' };
    users.push({ name, email, password: btoa(password), joined: Date.now() });
    this.saveUsers(users);
    this.setSession({ name, email });
    return { ok: true };
  },

  login(email, password) {
    const users = this.getUsers();
    const u = users.find(u => u.email === email && u.password === btoa(password));
    if (!u) return { ok: false, msg: 'Verkeerde e-pos of wagwoord.' };
    this.setSession({ name: u.name, email });
    return { ok: true };
  },

  logout() { localStorage.removeItem(this.SESSION_KEY); },

  setSession(u) { localStorage.setItem(this.SESSION_KEY, JSON.stringify(u)); },
  getSession() {
    try { return JSON.parse(localStorage.getItem(this.SESSION_KEY)); }
    catch(e) { return null; }
  },
  isLoggedIn() { return !!this.getSession(); }
};

// ── Init ───────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  renderAll();

  // Update nav if logged in
  const session = Auth.getSession();
  if (session) {
    const authLinks = document.querySelectorAll('.nav-auth');
    authLinks.forEach(el => el.style.display = 'none');
    // Add logout + name
    const nav = document.querySelector('.nav-list');
    if (nav) {
      const li1 = document.createElement('li');
      li1.innerHTML = `<span class="nav-link" style="color:#44cc88">👤 ${session.name}</span>`;
      nav.appendChild(li1);

      const li2 = document.createElement('li');
      li2.innerHTML = `<a href="pages/upload.html" class="nav-link" style="background:#ff6600;color:#000">⬆ Laai Op</a>`;
      nav.appendChild(li2);

      const li3 = document.createElement('li');
      li3.innerHTML = `<a href="#" class="nav-link" onclick="Auth.logout();location.reload()">🚪 Uitlog</a>`;
      nav.appendChild(li3);
    }
  }
});
