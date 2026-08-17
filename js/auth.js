// ── GLOBAL FETCH INTERCEPTOR ───────────────────────────────────────────────
const originalFetch = window.fetch;
window.fetch = async (...args) => {
  let [resource, config] = args;
  
  if (typeof resource === 'string' && resource.startsWith('/api/')) {
    config = config || {};
    config.credentials = 'include'; // Ensure cookies (refresh token) are sent
    
    const token = localStorage.getItem('token');
    if (token) {
      config.headers = {
        ...config.headers,
        'Authorization': `Bearer ${token}`
      };
    }
  }
  
  let response = await originalFetch(resource, config);
  
  // If Unauthorized, attempt to refresh the token
  if ((response.status === 401 || response.status === 403) && typeof resource === 'string' && !resource.includes('/auth/refresh') && !resource.includes('/auth/login')) {
    try {
      const refreshRes = await originalFetch('/api/auth/refresh', { method: 'POST', credentials: 'include' });
      const refreshData = await refreshRes.json();
      
      if (refreshData.success && refreshData.token) {
        localStorage.setItem('token', refreshData.token);
        config.headers = config.headers || {};
        config.headers['Authorization'] = `Bearer ${refreshData.token}`;
        response = await originalFetch(resource, config); // Retry original request
      } else {
        doLogout(); // Refresh failed
      }
    } catch (e) {
      doLogout();
    }
  }
  return response;
};

// ── AUTHENTICATION ─────────────────────────────────────────────────────────
let currentUser = null;

function fillDemo(type) {
  document.getElementById('login-email').value = type === 'user' ? 'user@demo.com'  : 'admin@demo.com';
  document.getElementById('login-password').value  = type === 'user' ? 'demo123'        : 'admin123';
}

async function doLogin() {
  const email = document.getElementById('login-email').value.trim();
  const password  = document.getElementById('login-password').value;
  const errEl = document.getElementById('login-err');
  errEl.classList.add('hidden');

  if (!email || !password) { errEl.textContent = 'Please enter your email and password.'; errEl.classList.remove('hidden'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { errEl.textContent = 'Please enter a valid email address.'; errEl.classList.remove('hidden'); return; }

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (data.success) {
      if (data.token) localStorage.setItem('token', data.token);
      loginUser(data.user);
    } else {
      errEl.textContent = data.message || 'Invalid credentials.';
      errEl.classList.remove('hidden');
    }
  } catch (err) {
    errEl.textContent = 'Server error. Is the backend running?';
    errEl.classList.remove('hidden');
  }
}

function loginUser(user) {
  currentUser = user;
  document.getElementById('nav-guest').classList.add('hidden');
  document.getElementById('nav-user').classList.remove('hidden');
  document.getElementById('user-display-name').textContent = user.fname;
  document.getElementById('user-avatar-text').textContent  = user.fname[0].toUpperCase();
  if (user.role === 'admin') { showPage('admin'); showToast('Welcome Admin — Dashboard ready.', 'success'); }
  else                       { showPage('home');  showToast(`Jai Mahakal! Welcome, ${user.fname}`, 'success'); }
}

async function doRegister() {
  const fname  = document.getElementById('reg-fname').value.trim();
  const lname  = document.getElementById('reg-lname').value.trim();
  const email  = document.getElementById('reg-email').value.trim();
  const mobile = document.getElementById('reg-mobile').value.trim();
  const password   = document.getElementById('reg-password').value;
  const errEl  = document.getElementById('reg-err');
  const okEl   = document.getElementById('reg-ok');
  errEl.classList.add('hidden'); okEl.classList.add('hidden');

  if (!fname||!lname||!email||!mobile||!password) { errEl.textContent='All fields are required.'; errEl.classList.remove('hidden'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { errEl.textContent='Invalid email address.'; errEl.classList.remove('hidden'); return; }
  if (!/^\d{10}$/.test(mobile)) { errEl.textContent='Mobile must be exactly 10 digits.'; errEl.classList.remove('hidden'); return; }
  if (password.length < 6) { errEl.textContent='Password must be at least 6 characters.'; errEl.classList.remove('hidden'); return; }

  try {
    const res = await fetch('/api/auth/register', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fname, lname, email, mobile, password })
    });
    const data = await res.json();
    if (data.success) {
      okEl.innerHTML = '<i class="ti ti-check"></i> Account created! Logging you in...';
      okEl.classList.remove('hidden');
      
      // Auto-fill login form and log in
      document.getElementById('login-email').value = email;
      document.getElementById('login-password').value = password;
      setTimeout(() => doLogin(), 900);
    } else {
      errEl.textContent = data.message || data.error || 'Registration failed.';
      errEl.classList.remove('hidden');
    }
  } catch (err) {
    errEl.textContent = 'Server error. Is the backend running?';
    errEl.classList.remove('hidden');
  }
}

async function doLogout() {
  try { await fetch('/api/auth/logout', { method: 'POST' }); } catch(e) {}
  currentUser = null;
  localStorage.removeItem('token');
  document.getElementById('nav-guest').classList.remove('hidden');
  document.getElementById('nav-user').classList.add('hidden');
  closeModal();
  showPage('home');
  showToast('Logged out. Jai Mahakal.');
}

function requireAuth(page) {
  if (!currentUser) { showPage('login'); showToast('Please login to continue.', 'error'); }
  else showPage(page);
}

async function toggleUserMenu() {
  if (!currentUser) return;
  let myBookings = [];
  try {
    const res = await fetch(`/api/bookings/my`);
    myBookings = await res.json();
  } catch (e) { console.error('Failed to fetch user bookings'); }

  const confirmed  = myBookings.filter(b => b.status === 'confirmed').length;
  openModal('My Account', `
    <div style="text-align:center;margin-bottom:1.25rem">
      <div style="width:64px;height:64px;border-radius:50%;background:linear-gradient(135deg,var(--gold),var(--gold-dim));display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:700;color:#1A1610;margin:0 auto 0.75rem">${currentUser.fname[0].toUpperCase()}</div>
      <div style="font-size:18px;font-weight:600;color:var(--text)">${currentUser.fname} ${currentUser.lname}</div>
      <div style="font-size:13px;color:var(--text-faint);margin-top:2px">${currentUser.email}</div>
      <div style="font-size:12px;color:var(--text-faint);margin-top:2px"><i class="ti ti-phone"></i> ${currentUser.mobile}</div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;background:var(--bg-raised);border:1px solid var(--border);border-radius:10px;padding:0.75rem;margin-bottom:1rem">
      <div style="text-align:center"><div style="font-size:22px;font-weight:700;color:var(--gold-bright)">${myBookings.length}</div><div style="font-size:11px;color:var(--text-faint)">Total Bookings</div></div>
      <div style="text-align:center"><div style="font-size:22px;font-weight:700;color:#8FCBA0">${confirmed}</div><div style="font-size:11px;color:var(--text-faint)">Confirmed</div></div>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px">
      <button class="btn-primary" onclick="closeModal();requireAuth('bookings')"><i class="ti ti-ticket"></i> My Bookings</button>
      ${currentUser.role==='admin' ? '<button class="btn-outline" onclick="closeModal();showPage(\'admin\')"><i class="ti ti-settings"></i> Admin Dashboard</button>' : ''}
      <button onclick="doLogout()" style="padding:10px;border:1px solid var(--red-dk);border-radius:8px;background:transparent;color:#E0998A;cursor:pointer;font-size:14px;font-family:'Plus Jakarta Sans',sans-serif;transition:all 0.15s;display:flex;align-items:center;justify-content:center;gap:6px;" onmouseover="this.style.background='var(--red-lt)'" onmouseout="this.style.background='transparent'"><i class="ti ti-logout"></i> Logout</button>
    </div>
  `);
}
