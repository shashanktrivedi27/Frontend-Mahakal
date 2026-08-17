// ── ADMIN DASHBOARD ────────────────────────────────────────────────────────

async function renderAdmin() {
  if (!currentUser || currentUser.role !== 'admin') {
    showPage('home');
    showToast('Admin access required.', 'error');
    return;
  }

  let bookings = [];
  let users = [];
  try {
    const [bRes, uRes] = await Promise.all([
      fetch('/api/bookings'), fetch('/api/admin/users')
    ]);
    bookings = await bRes.json();
    users = await uRes.json();
  } catch(e) {
    showToast('Failed to load admin data', 'error'); return;
  }

  document.getElementById('adm-total-bookings').textContent = bookings.length;
  document.getElementById('adm-total-users').textContent    = users.filter(u => u.role === 'user').length;
  const revenue = bookings.filter(b => b.status === 'confirmed').reduce((a, b) => a + b.amount, 0);
  document.getElementById('adm-revenue').textContent = '₹' + revenue.toLocaleString();
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('adm-today-bookings').textContent = bookings.filter(b => b.date === today).length;

  const recent = [...bookings].reverse().slice(0, 5);
  document.getElementById('adm-recent-bookings').innerHTML = `
    <table>
      <thead><tr><th>Booking ID</th><th>Aarti</th><th>Date</th><th>Amount</th><th>Status</th></tr></thead>
      <tbody>
        ${recent.map(b => {
          const a = Cache.darshanSlots.find(x => x.id === b.slot_id);
          const badge = b.status === 'confirmed' ? 'badge-green' : 'badge-red';
          return `<tr>
            <td style="font-weight:600">${b.id}</td>
            <td>${a ? a.name : '—'}</td>
            <td>${b.date}</td>
            <td>${b.amount > 0 ? '₹' + b.amount.toLocaleString() : 'Free'}</td>
            <td><span class="badge ${badge}">${b.status}</span></td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>`;

  loadAdminSlots(bookings);
  loadAdminBookings(bookings, users);
  loadAdminTemples();
  loadAdminPoojas();
}

function showAdminSection(sec, el) {
  ['overview', 'slots-mgmt', 'all-bookings', 'temples-mgmt', 'poojas-mgmt'].forEach(s => {
    const e = document.getElementById('admin-' + s);
    if (e) e.classList.add('hidden');
  });
  const target = document.getElementById('admin-' + sec);
  if (target) target.classList.remove('hidden');

  document.querySelectorAll('.admin-nav-item').forEach(i => i.classList.remove('active'));
  if (el) el.classList.add('active');
}

function loadAdminSlots(bookings) {
  document.getElementById('admin-slots-table').innerHTML = Cache.darshanSlots.map(a => {
    const booked = bookings
      .filter(b => b.slot_id === a.id && b.status === 'confirmed')
      .reduce((acc, b) => acc + (b.devotees || 1), 0);
    const avail  = Math.max(0, a.capacity - booked);
    const badge  = avail === 0 ? 'badge-red' : avail < a.capacity * 0.1 ? 'badge-gold' : 'badge-green';
    const label  = avail === 0 ? 'Full' : avail < a.capacity * 0.1 ? 'Filling Up' : 'Available';
    return `<tr>
      <td style="font-weight:600">${a.name}</td>
      <td>${a.time_range}</td>
      <td>${a.fee > 0 ? '₹' + a.fee : 'Free'}</td>
      <td>
        ${a.capacity}
        <button class="btn-primary" style="padding:2px 6px;font-size:11px;margin-left:6px" onclick="updateSlotCapacity('${a.id}', ${a.capacity})">Edit</button>
      </td>
      <td>${booked}</td>
      <td>${avail}</td>
      <td><span class="badge ${badge}">${label}</span></td>
    </tr>`;
  }).join('');
}

async function updateSlotCapacity(id, currentCap) {
  const newCap = prompt('Enter new capacity for this slot:', currentCap);
  if (newCap === null || isNaN(newCap) || newCap < 0) return;
  
  try {
    const res = await fetch(`/api/admin/slots/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ capacity: parseInt(newCap) })
    });
    if (res.ok) {
      showToast('Capacity updated successfully', 'success');
      const slot = Cache.darshanSlots.find(s => s.id === id);
      if (slot) slot.capacity = parseInt(newCap);
      renderAdmin();
    } else {
      showToast('Failed to update capacity', 'error');
    }
  } catch (err) {
    showToast('Network error', 'error');
  }
}

function loadAdminBookings(bookings, users) {
  document.getElementById('admin-bookings-table').innerHTML = [...bookings].reverse().map(b => {
    const a = Cache.darshanSlots.find(x => x.id === b.slot_id);
    const u = users.find(x => x.id === b.user_id);
    const badge = b.status === 'confirmed' ? 'badge-green' : 'badge-red';
    return `<tr>
      <td style="font-weight:600">${b.id}</td>
      <td>${u ? u.fname + ' ' + u.lname : '—'}</td>
      <td>${a ? a.name : '—'}</td>
      <td>${b.date}</td>
      <td>${b.amount > 0 ? '₹' + b.amount.toLocaleString() : 'Free'}</td>
      <td><span class="badge ${badge}">${b.status}</span></td>
      <td>
        ${b.status === 'confirmed'
          ? `<button class="btn-danger" onclick="adminCancelBooking('${b.id}')">Cancel</button>`
          : '—'}
      </td>
    </tr>`;
  }).join('');
}

async function adminCancelBooking(id) {
  if (!confirm(`Admin cancel booking ${id}?`)) return;
  try {
    await fetch(`/api/bookings/${id}/cancel`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }
    });
    renderAdmin();
    showToast(`Booking ${id} cancelled by admin.`, 'success');
  } catch(e) {
    showToast('Error cancelling booking', 'error');
  }
}

// ── NEW MANAGEMENT FEATURES FOR ASSIGNMENT ─────────────────────────────────

function loadAdminTemples() {
  const el = document.getElementById('admin-temples-table');
  if(!el) return;
  el.innerHTML = Cache.temples.map(t => `
    <tr>
      <td style="font-weight:600">${t.name}</td>
      <td>${t.location}</td>
      <td><span class="badge badge-green">Active</span></td>
    </tr>
  `).join('');
}

function loadAdminPoojas() {
  const el = document.getElementById('admin-poojas-table');
  if(!el) return;
  el.innerHTML = Cache.poojaPackages.map(p => `
    <tr>
      <td style="font-weight:600">${p.name}</td>
      <td>₹${p.fee}</td>
      <td>${p.description}</td>
      <td><span class="badge badge-green">Active</span></td>
    </tr>
  `).join('');
}

async function handleAddTemple(e) {
  e.preventDefault();
  const name = document.getElementById('new-temple-name').value;
  const location = document.getElementById('new-temple-location').value;
  const history = document.getElementById('new-temple-history').value;
  
  try {
    const res = await fetch('/api/admin/temples', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, location, history, image: 'img/placeholder.png' })
    });
    if(res.ok) {
      showToast('Temple added successfully', 'success');
      await initDataCache(); // Reload cache
      renderAdmin(); // Re-render
      document.getElementById('form-add-temple').reset();
    }
  } catch(err) {
    showToast('Error adding temple', 'error');
  }
}
