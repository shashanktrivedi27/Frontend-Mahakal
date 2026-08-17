// ── APP.JS — Core utilities, routing, modal, toast, and initialisation ────

// ── TOAST ──────────────────────────────────────────────────────────────────
function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className   = 'toast ' + type + ' show';
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 3200);
}

// ── MODAL ──────────────────────────────────────────────────────────────────
function openModal(title, html) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML     = html;
  document.getElementById('modal-overlay').classList.remove('hidden');
}

function closeModal(e) {
  if (!e || e.target === document.getElementById('modal-overlay')) {
    document.getElementById('modal-overlay').classList.add('hidden');
  }
}

// ── PAGE ROUTER ────────────────────────────────────────────────────────────
function showPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-links .nav-btn').forEach(b => b.classList.remove('active'));

  const el = document.getElementById('page-' + page);
  if (el) el.classList.add('active');

  const navMap = { home: 0, about: 1, nearby: 2, '84mahadev': 3, poojas: 4, bookings: 5, chatbot: 6 };
  const idx = navMap[page];
  if (idx !== undefined) {
    const btns = document.querySelectorAll('.nav-links .nav-btn');
    if (btns[idx]) btns[idx].classList.add('active');
  }

  switch (page) {
    case 'home':     renderHome();     break;
    case 'about':    renderAboutContent(); break;
    case 'nearby':   renderNearby();   break;
    case '84mahadev': render84Mahadev(); break;
    case 'poojas':   renderPoojas();   break;
    case 'bookings': renderBookings(); break;
    case 'admin':    renderAdmin();    break;
    case 'chatbot':
      setTimeout(() => { const i = document.getElementById('chat-input'); if (i) i.focus(); }, 100);
      break;
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── KEYBOARD SHORTCUTS ─────────────────────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

// ── THEME TOGGLE ───────────────────────────────────────────────────────────
function toggleTheme() {
  const isDay = document.documentElement.getAttribute('data-theme') === 'day';
  const newTheme = isDay ? 'night' : 'day';
  
  if (newTheme === 'day') {
    document.documentElement.setAttribute('data-theme', 'day');
    document.getElementById('theme-toggle').innerHTML = '<i class="ti ti-moon"></i>';
  } else {
    document.documentElement.removeAttribute('data-theme');
    document.getElementById('theme-toggle').innerHTML = '<i class="ti ti-sun"></i>';
  }
  
  localStorage.setItem('mahakal_theme', newTheme);
}

function initTheme() {
  const saved = localStorage.getItem('mahakal_theme');
  const toggleBtn = document.getElementById('theme-toggle');
  
  if (saved === 'day' || (!saved && window.matchMedia('(prefers-color-scheme: light)').matches)) {
    document.documentElement.setAttribute('data-theme', 'day');
    if (toggleBtn) toggleBtn.innerHTML = '<i class="ti ti-moon"></i>';
  } else {
    document.documentElement.removeAttribute('data-theme');
    if (toggleBtn) toggleBtn.innerHTML = '<i class="ti ti-sun"></i>';
  }
}

// ── INIT ───────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  await initDataCache();
  renderHome();
  const today = new Date().toISOString().split('T')[0];
  const dateInput = document.getElementById('book-date');
  if (dateInput) dateInput.min = today;
});
