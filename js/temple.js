// ── TEMPLE PAGES — Home, About, Nearby Shrines, Aarti Slots ───────────────
let selectedAarti = null;

// ── HOME ───────────────────────────────────────────────────────────────────
async function renderHome() {
  let confirmedCount = 0;
  try {
    const res = await fetch('/api/bookings/stats');
    const stats = await res.json();
    confirmedCount = stats.totalConfirmed || 0;
  } catch (e) { console.error('Failed to load bookings stat'); }

  document.getElementById('home-stat-bookings').textContent = confirmedCount;

  document.getElementById('home-aartis').innerHTML = Cache.darshanSlots.map(a => `
    <div class="card" style="cursor:pointer" onclick="showPage('booking')">
      <div style="font-size:13px;font-weight:600;color:var(--text)">${a.name}</div>
      <div style="font-size:12px;color:var(--text-faint);margin-top:2px">${a.time_range}</div>
      <div class="flex gap-2" style="margin-top:8px">
        <span class="badge badge-gold">${a.fee > 0 ? '₹' + a.fee : 'Free'}</span>
        <span class="badge badge-green">${a.capacity} capacity</span>
      </div>
    </div>`).join('');

  document.getElementById('home-nearby').innerHTML = Cache.nearbyTemples.slice(0, 3).map(t => `
    <div class="shrine-card" onclick="openShrine(${t.id})">
      <img src="${t.image}" alt="${t.name}" style="width:100%;height:160px;object-fit:cover;border-radius:12px 12px 0 0;display:block;" />
      <div class="shrine-card-body">
        <h3 style="font-size:15px;font-weight:600;color:var(--text)">${t.name}</h3>
        <p style="font-size:12px;color:var(--text-faint);margin:3px 0 6px">${t.deity}</p>
        <span class="badge badge-ember">${t.distance}</span>
      </div>
    </div>`).join('');

  renderAboutContent();
}

// ── ABOUT THE TEMPLE ───────────────────────────────────────────────────────
function renderAboutContent() {
  const m = Cache.mahakal;
  document.getElementById('about-open').textContent = m.open;
  document.getElementById('about-close').textContent = m.close;
  document.getElementById('about-dress').textContent = m.dress;
  document.getElementById('about-nearby').textContent = m.nearby;
  document.getElementById('about-history').textContent = m.history;
  document.getElementById('about-significance').textContent = m.significance;
}

// ── NEARBY SHRINES LIST ────────────────────────────────────────────────────
function renderNearby() {
  document.getElementById('nearby-list').innerHTML = Cache.nearbyTemples.map(t => `
    <div class="shrine-card" onclick="openShrine(${t.id})">
      <img src="${t.image}" alt="${t.name}" style="width:100%;height:160px;object-fit:cover;border-radius:12px 12px 0 0;display:block;" />
      <div class="shrine-card-body">
        <h3 style="font-size:15px;font-weight:600;color:var(--text)">${t.name}</h3>
        <p style="font-size:12px;color:var(--text-faint);margin:3px 0 6px">${t.deity}</p>
        <p style="font-size:12px;color:var(--text-dim);margin-bottom:8px;line-height:1.5">${t.history.slice(0, 100)}…</p>
        <div class="flex gap-2" style="flex-wrap:wrap">
          <span class="badge badge-ember">${t.distance}</span>
          <span class="badge badge-gold">${t.fee}</span>
        </div>
      </div>
    </div>`).join('');
}

// ── SHRINE DETAIL ──────────────────────────────────────────────────────────
function openShrine(id) {
  const t = Cache.nearbyTemples.find(x => x.id === id);
  if (!t) return;

  const g = (id) => document.getElementById(id);
  g('shrine-img').src                = t.image;
  g('shrine-img').alt                = t.name;
  g('shrine-name').textContent       = t.name;
  g('shrine-deity').textContent      = 'Presiding Deity: ' + t.deity;
  g('shrine-distance').textContent   = t.distance;
  g('shrine-fee').textContent        = t.fee;
  g('shrine-open').textContent       = t.open;
  g('shrine-aarti').textContent      = t.aartiTimes;
  g('shrine-history').textContent    = t.history;
  g('shrine-significance').textContent = t.significance;
  g('shrine-ritual').textContent     = t.uniqueRitual;
  g('shrine-reach').textContent      = t.reach;

  showPage('shrine-detail');
}

// ── 84 MAHADEV ─────────────────────────────────────────────────────────────
function render84Mahadev() {
  const m = Cache.chaurasiMahadev;
  document.getElementById('mahadev-title').textContent = m.name;
  document.getElementById('mahadev-tagline').textContent = m.tagline;
  document.getElementById('mahadev-img').src = m.image;
  document.getElementById('mahadev-duration').textContent = m.duration;
  document.getElementById('mahadev-best-time').textContent = m.bestTime;
  document.getElementById('mahadev-history').textContent = m.history;
  document.getElementById('mahadev-significance').textContent = m.significance;

  document.getElementById('mahadev-shrines-list').innerHTML = m.notableShrines.map(s => `
    <div class="card">
      <h4 style="font-size:15px;font-weight:600;color:var(--text)">${s.name}</h4>
      <p style="font-size:12px;color:var(--gold-bright);margin:4px 0">${s.location}</p>
      <p style="font-size:13px;color:var(--text-dim);margin-top:6px">${s.desc}</p>
    </div>
  `).join('');
}

// ── AARTI BOOKING SLOTS ────────────────────────────────────────────────────
async function loadAartiSlots() {
  const date = document.getElementById('book-date').value;
  if (!date) return;

  const today = new Date().toISOString().split('T')[0];
  if (date < today) {
    showToast('Cannot book for past dates.', 'error');
    document.getElementById('book-date').value = '';
    return;
  }

  let capacityBySlot = {};
  try {
    const res = await fetch(`/api/bookings/capacity?date=${date}`);
    capacityBySlot = await res.json();
  } catch(e) {
    console.error('Failed to load bookings capacity');
  }

  document.getElementById('slots-grid').innerHTML = Cache.darshanSlots.map(a => {
    const booked = capacityBySlot[a.id] || 0;
    const avail  = Math.max(0, a.capacity - booked);
    const pct    = Math.round((booked / a.capacity) * 100);
    const isFull = avail <= 0;
    const warn   = !isFull && avail < a.capacity * 0.1;
    return `
      <div class="slot${isFull?' full':''}" id="slot-${a.id}" onclick="${isFull?'':(`selectAartiSlot('${a.id}')`)}">
        <div class="slot-time">${a.time_range.split(' - ')[0]}</div>
        <div class="slot-label">${a.name}</div>
        <div class="slot-fee">${a.fee > 0 ? '₹' + a.fee : 'Free'}</div>
        <div class="slot-bar"><div class="slot-bar-fill" style="width:${pct}%;background:${isFull?'#8B2E2E':warn?'#C9A24B':'#2F5A3C'}"></div></div>
        <div class="slot-avail">${isFull?'Full':warn?avail+' left':avail+' seats'}</div>
      </div>`;
  }).join('');

  document.getElementById('slots-container').classList.remove('hidden');
  document.getElementById('select-date-hint').classList.add('hidden');
  selectedAarti = null;
}

function selectAartiSlot(aartiId) {
  selectedAarti = aartiId;
  document.querySelectorAll('.slot').forEach(s => s.classList.remove('selected'));
  const el = document.getElementById('slot-' + aartiId);
  if (el) el.classList.add('selected');
}

// ── POOJA PACKAGES ─────────────────────────────────────────────────────────
let selectedPoojaId = null;
let selectedPoojaFee = 0;

function renderPoojas() {
  document.getElementById('poojas-list').innerHTML = Cache.poojaPackages.map(p => `
    <div class="card" id="pooja-card-${p.id}" style="cursor:pointer; transition: all 0.2s ease" onclick="selectPooja('${p.id}')">
      <div style="font-size:15px;font-weight:600;color:var(--gold-bright)">${p.name}</div>
      <div style="font-size:13px;color:var(--text-dim);margin-top:4px;line-height:1.4">${p.description}</div>
      <div style="margin-top:10px">
        <span class="badge badge-gold">₹${p.fee}</span>
      </div>
    </div>`).join('');
    
  // Set min date for pooja booking
  const today = new Date().toISOString().split('T')[0];
  const dateInput = document.getElementById('book-pooja-date');
  if (dateInput) dateInput.min = today;
}

function selectPooja(id) {
  const p = Cache.poojaPackages.find(x => x.id === id);
  if (!p) return;
  
  selectedPoojaId = p.id;
  selectedPoojaFee = p.fee;
  
  // Highlight selected card
  document.querySelectorAll('#poojas-list .card').forEach(c => {
    c.style.borderColor = 'var(--bg-lighter)';
    c.style.borderWidth = '1px';
    c.style.borderStyle = 'solid';
  });
  const el = document.getElementById('pooja-card-' + id);
  if (el) el.style.borderColor = 'var(--gold-bright)';
  
  // Update booking details
  document.getElementById('select-pooja-hint').classList.add('hidden');
  document.getElementById('pooja-booking-container').classList.remove('hidden');
  
  document.getElementById('selected-pooja-name').textContent = p.name;
  document.getElementById('selected-pooja-desc').textContent = p.description;
  
  updatePoojaTotal();
}

function updatePoojaTotal() {
  const devotees = parseInt(document.getElementById('book-pooja-devotees').value) || 1;
  const total = selectedPoojaFee * devotees;
  document.getElementById('selected-pooja-fee').textContent = '₹' + total;
}
