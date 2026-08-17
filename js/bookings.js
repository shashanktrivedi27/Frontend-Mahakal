// ── AARTI BOOKINGS ─────────────────────────────────────────────────────────

async function confirmAartiBooking() {
  if (!currentUser) { showPage('login'); showToast('Please login to book.', 'error'); return; }
  if (!selectedAarti) { showToast('Please select an aarti slot.', 'error'); return; }

  const date     = document.getElementById('book-date').value;
  const devotees = parseInt(document.getElementById('book-devotees').value) || 1;

  if (!date) { showToast('Please select a date.', 'error'); return; }
  if (devotees < 1 || devotees > 10) { showToast('Devotees must be between 1 and 10.', 'error'); return; }

  try {
    const aarti = Cache.darshanSlots.find(a => a.id === selectedAarti);
    const bookingData = {
      userId: currentUser.id, slotId: selectedAarti, date, devotees, amount: aarti.fee * devotees
    };

    const postRes = await fetch('/api/bookings', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bookingData)
    });
    const result = await postRes.json();
    if (result.success) {
      showBookingSuccess(result.booking);
      loadAartiSlots();
    } else {
      showToast(result.error || 'Failed to book.', 'error');
    }
  } catch(e) {
    showToast('Server error.', 'error');
  }
}


// ── POOJA BOOKINGS ─────────────────────────────────────────────────────────

async function confirmPoojaBooking() {
  if (!currentUser) { showPage('login'); showToast('Please login to book.', 'error'); return; }
  if (!selectedPoojaId) { showToast('Please select a pooja package.', 'error'); return; }

  const date     = document.getElementById('book-pooja-date').value;
  const devotees = parseInt(document.getElementById('book-pooja-devotees').value) || 1;

  if (!date) { showToast('Please select a date.', 'error'); return; }
  if (devotees < 1 || devotees > 10) { showToast('Devotees must be between 1 and 10.', 'error'); return; }

  try {
    const pooja = Cache.poojaPackages.find(p => p.id === selectedPoojaId);
    const bookingData = {
      userId: currentUser.id, poojaId: selectedPoojaId, date, devotees, amount: pooja.fee * devotees
    };

    const postRes = await fetch('/api/bookings', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bookingData)
    });
    const result = await postRes.json();
    if (result.success) {
      showPoojaBookingSuccess(result.booking, pooja);
    } else {
      showToast(result.error || 'Failed to book.', 'error');
    }
  } catch(e) {
    showToast('Server error.', 'error');
  }
}

function showPoojaBookingSuccess(booking, pooja) {
  openModal('Pooja Confirmed <i class="ti ti-check" style="color:#8FCBA0"></i>', `
    <div style="text-align:center;margin-bottom:1.25rem">
      <div style="font-size:40px;margin-bottom:0.5rem; color:var(--gold-bright)"><i class="ti ti-om"></i></div>
      <div style="font-weight:600;color:#8FCBA0;font-size:16px">Your pooja is confirmed!</div>
      <div style="font-size:13px;color:var(--text-faint);margin-top:4px">May Mahadev bless you</div>
    </div>
    <div style="background:var(--green-lt);border:1px solid var(--green-dk);border-radius:10px;padding:1rem;margin-bottom:1rem">
      <div class="flex" style="justify-content:space-between;margin-bottom:6px"><span style="font-size:13px;color:#8FCBA0">Booking ID</span><span style="font-size:13px;font-weight:700;color:var(--text)">${booking.id}</span></div>
      <div class="flex" style="justify-content:space-between;margin-bottom:6px"><span style="font-size:13px;color:#8FCBA0">Pooja</span><span style="font-size:13px;font-weight:600;color:var(--text)">${pooja.name}</span></div>
      <div class="flex" style="justify-content:space-between;margin-bottom:6px"><span style="font-size:13px;color:#8FCBA0">Date</span><span style="font-size:13px;font-weight:600;color:var(--text)">${booking.date}</span></div>
      <div class="flex" style="justify-content:space-between;margin-bottom:6px"><span style="font-size:13px;color:#8FCBA0">Devotees</span><span style="font-size:13px;font-weight:600;color:var(--text)">${booking.devotees}</span></div>
      <div class="flex" style="justify-content:space-between"><span style="font-size:13px;color:#8FCBA0">Amount</span><span style="font-size:13px;font-weight:700;color:var(--text)">${booking.amount>0?'₹'+booking.amount.toLocaleString():'FREE'}</span></div>
    </div>
    ${generateQRPass(booking, pooja)}
    <div class="flex gap-2" style="margin-top:1rem">
      <button class="btn-outline" style="flex:1" onclick="printPass('${booking.id}')"><i class="ti ti-printer"></i> Print Pass</button>
      <button class="btn-primary" style="flex:1" onclick="closeModal();requireAuth('bookings')">View Bookings</button>
    </div>
  `);
}

function showBookingSuccess(booking) {
  const aarti = Cache.darshanSlots.find(a => a.id === booking.slot_id);

  openModal('Darshan Confirmed <i class="ti ti-check" style="color:#8FCBA0"></i>', `
    <div style="text-align:center;margin-bottom:1.25rem">
      <div style="font-size:40px;margin-bottom:0.5rem; color:var(--gold-bright)"><i class="ti ti-om"></i></div>
      <div style="font-weight:600;color:#8FCBA0;font-size:16px">Your darshan is confirmed!</div>
      <div style="font-size:13px;color:var(--text-faint);margin-top:4px">Jai Mahakal — a blessed darshan awaits you</div>
    </div>
    <div style="background:var(--green-lt);border:1px solid var(--green-dk);border-radius:10px;padding:1rem;margin-bottom:1rem">
      <div class="flex" style="justify-content:space-between;margin-bottom:6px"><span style="font-size:13px;color:#8FCBA0">Booking ID</span><span style="font-size:13px;font-weight:700;color:var(--text)">${booking.id}</span></div>
      <div class="flex" style="justify-content:space-between;margin-bottom:6px"><span style="font-size:13px;color:#8FCBA0">Aarti</span><span style="font-size:13px;font-weight:600;color:var(--text)">${aarti.name}</span></div>
      <div class="flex" style="justify-content:space-between;margin-bottom:6px"><span style="font-size:13px;color:#8FCBA0">Time</span><span style="font-size:13px;font-weight:600;color:var(--text)">${aarti.time_range}</span></div>
      <div class="flex" style="justify-content:space-between;margin-bottom:6px"><span style="font-size:13px;color:#8FCBA0">Date</span><span style="font-size:13px;font-weight:600;color:var(--text)">${booking.date}</span></div>
      <div class="flex" style="justify-content:space-between;margin-bottom:6px"><span style="font-size:13px;color:#8FCBA0">Devotees</span><span style="font-size:13px;font-weight:600;color:var(--text)">${booking.devotees}</span></div>
      <div class="flex" style="justify-content:space-between"><span style="font-size:13px;color:#8FCBA0">Amount</span><span style="font-size:13px;font-weight:700;color:var(--text)">${booking.amount>0?'₹'+booking.amount.toLocaleString():'FREE'}</span></div>
    </div>
    ${generateQRPass(booking, aarti)}
    <div class="flex gap-2" style="margin-top:1rem">
      <button class="btn-outline" style="flex:1" onclick="printPass('${booking.id}')"><i class="ti ti-printer"></i> Print Pass</button>
      <button class="btn-primary" style="flex:1" onclick="closeModal();requireAuth('bookings')">View Bookings</button>
    </div>
  `);
}

function generateQRPass(booking, item) {
  const seed = booking.id.charCodeAt(2) + booking.id.charCodeAt(3);
  let pixels = '';
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
    if ((r + c + seed) % 3 !== 0) pixels += `<rect x="${8+c*14}" y="${8+r*14}" width="12" height="12" fill="#D4AF37"/>`;
  }
  return `
    <div class="qr-pass" id="qr-pass-${booking.id}" style="border:2px solid var(--gold-dim); background:rgba(212,175,55,0.04); padding:1.25rem; border-radius:12px; position:relative;">
      <div style="font-size:11px;font-weight:700;color:var(--gold-bright);letter-spacing:1px;margin-bottom:6px;display:flex;align-items:center;justify-content:center;gap:6px;"><i class="ti ti-ticket"></i> CEREMONIAL ENTRY PASS</div>
      <svg width="100" height="100" style="display:block;margin:0 auto">
        <rect width="100" height="100" fill="#12100E" rx="4"/>
        <rect x="2" y="2" width="96" height="96" fill="none" stroke="#D4AF37" stroke-width="2" rx="3"/>
        <rect x="4" y="4" width="28" height="28" fill="none" stroke="#D4AF37" stroke-width="2"/><rect x="8" y="8" width="20" height="20" fill="#D4AF37"/>
        <rect x="68" y="4" width="28" height="28" fill="none" stroke="#D4AF37" stroke-width="2"/><rect x="72" y="8" width="20" height="20" fill="#D4AF37"/>
        <rect x="4" y="68" width="28" height="28" fill="none" stroke="#D4AF37" stroke-width="2"/><rect x="8" y="72" width="20" height="20" fill="#D4AF37"/>
        ${pixels}
      </svg>
      <div style="font-size:14px;font-weight:700;color:var(--gold-bright);margin-top:8px;font-family:'Cinzel',serif;">Shri Mahakaleshwar Jyotirlinga</div>
      <div style="font-size:11px;color:var(--text-dim);margin-top:2px;">Booking ID: <strong style="color:var(--text);">${booking.id}</strong> • Date: <strong>${booking.date}</strong></div>
      <div style="font-size:11px;color:var(--text-faint);margin-top:2px">${item.name} ${item.time_range ? '— ' + item.time_range : ''}</div>
    </div>`;
}

function printPass(bookingId) {
  const passEl = document.getElementById('qr-pass-' + bookingId);
  if (!passEl) { showToast('Pass not found.', 'error'); return; }
  const win = window.open('', '_blank', 'width=400,height=600');
  win.document.write(`
    <html><head><title>Mahakal Darshan Pass — ${bookingId}</title>
    <style>body{font-family:'Cinzel','Rozha One',Georgia,serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;background:#12100E}
    .wrap{border:2px solid #D4AF37;border-radius:14px;padding:1.5rem;text-align:center;background:#1A1713;color:#F2EBE1}</style>
    </head><body><div class="wrap">${passEl.innerHTML}</div>
    <script>window.onload=()=>{window.print();}</script>
    </body></html>`);
  win.document.close();
}

function renderBookings() {
  filterBookings('all', document.getElementById('filter-all'));
}

async function filterBookings(filter, btn) {
  document.querySelectorAll('[onclick^="filterBookings"]').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  const el = document.getElementById('bookings-list');
  if (!currentUser) { el.innerHTML = '<p class="text-muted text-sm">Please login to see your bookings.</p>'; return; }

  let bookings = [];
  try {
    const res = await fetch(`/api/bookings/my?userId=${currentUser.id}`);
    bookings = await res.json();
  } catch (e) {
    el.innerHTML = '<p class="text-muted text-sm">Server error.</p>'; return;
  }

  if (filter === 'confirmed') bookings = bookings.filter(b => b.status === 'confirmed');
  if (filter === 'cancelled') bookings = bookings.filter(b => b.status === 'cancelled');

    if (!bookings.length) {
      el.innerHTML = `<div class="card" style="text-align:center;padding:2.5rem">
        <div style="font-size:40px;margin-bottom:0.75rem; color:var(--gold-bright);"><i class="ti ti-om"></i></div>
        <div style="font-weight:600;margin-bottom:0.25rem;color:var(--text)">No bookings found</div>
        <p class="text-muted text-sm">Book your first aarti darshan to get started.</p>
        <button class="btn-primary" style="margin-top:1rem" onclick="showPage('booking')">Book Darshan</button>
      </div>`;
      return;
    }

    el.innerHTML = [...bookings].reverse().map(b => {
      const aarti = Cache.darshanSlots.find(a => a.id === b.slot_id);
      const pooja = Cache.poojaPackages.find(p => p.id === b.pooja_id);
      const item = aarti || pooja;
      
      const badgeClass = b.status === 'confirmed' ? 'badge-green' : 'badge-red';
      const today = new Date().toISOString().split('T')[0];
      const canCancel = b.status === 'confirmed' && b.date > today;

      return `
        <div class="booking-item">
          <div class="booking-icon"><i class="ti ti-om"></i></div>
          <div class="booking-info">
            <h4>${item ? item.name : 'Booking'}</h4>
            <p>${item && item.time_range ? item.time_range : 'Anytime'} &nbsp;•&nbsp; ${b.date} &nbsp;•&nbsp; ${b.devotees} devotee${b.devotees>1?'s':''}</p>
            <div class="flex gap-2" style="margin-top:5px;flex-wrap:wrap">
              <span class="badge ${badgeClass}">${b.status}</span>
              <span style="font-size:11px;color:var(--text-faint)">${b.id}</span>
              ${b.amount>0?`<span style="font-size:11px;color:var(--text-dim)">₹${b.amount.toLocaleString()}</span>`:''}
            </div>
          </div>
          <div class="booking-actions">
            ${b.status==='confirmed' ? `<button class="nav-btn" style="font-size:12px" onclick="reprintPass('${b.id}')"><i class="ti ti-ticket"></i> Pass</button>`:''}
            ${canCancel ? `<button class="btn-danger" onclick="cancelBooking('${b.id}')">Cancel</button>` : ''}
            ${b.status==='cancelled' ? '<span style="font-size:12px;color:var(--text-faint)">Cancelled</span>' : ''}
          </div>
        </div>`;
    }).join('');
  }

async function reprintPass(bookingId) {
  try {
    const res = await fetch('/api/bookings/my');
    const all = await res.json();
    const b = all.find(x => x.id === bookingId);
    if (!b) return;
    const aarti = Cache.darshanSlots.find(a => a.id === b.slot_id);
    const pooja = Cache.poojaPackages.find(p => p.id === b.pooja_id);
    const item = aarti || pooja;
    openModal('Entry Pass', generateQRPass(b, item) +
      `<button class="btn-outline w-full" style="margin-top:1rem" onclick="printPass('${b.id}')"><i class="ti ti-printer"></i> Print Pass</button>`);
  } catch(e) {
    showToast('Failed to load pass.', 'error');
  }
}

async function cancelBooking(id) {
  try {
    const res = await fetch('/api/bookings/my');
    const all = await res.json();
    const b = all.find(x => x.id == id);
    const today = new Date().toISOString().split('T')[0];
    if (!b) return;
    if (b.date <= today) { showToast('Cannot cancel a booking for today or past dates.', 'error'); return; }

    if (confirm(`Cancel booking ${id}?\nThis action cannot be undone.`)) {
      await fetch(`/api/bookings/${id}/cancel`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }
      });
      renderBookings();
      showToast('Booking cancelled successfully.');
    }
  } catch(e) {
    showToast('Server error.', 'error');
  }
}
