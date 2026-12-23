/* ==========================================================================
   HARI OM DHOSA — Admin Dashboard Concept Logic
   Client-side demo gate ONLY. Never use client-side passwords in production.
   ========================================================================== */

(() => {
const { MENU_CATEGORIES, Store } = window.HariOmData;

const DEMO_USER = 'admin';
const DEMO_PASS = 'tradition2026';

const AVAILABLE_IMAGES = [
  { label: 'Masala Dosa', path: 'assets/images/dish-masala-dosa.jpg' },
  { label: 'Cheese Dosa', path: 'assets/images/dish-cheese-dosa.jpg' },
  { label: 'Uttapam', path: 'assets/images/dish-uttapam.jpg' },
  { label: 'Dosa Fries', path: 'assets/images/dish-dosa-fries.jpg' },
  { label: 'Buttermilk', path: 'assets/images/dish-buttermilk.jpg' },
  { label: 'Soft Drinks', path: 'assets/images/dish-soft-drinks.jpg' },
  { label: 'Kitchen Tawa / Sada Dosa', path: 'assets/images/about-kitchen.jpg' },
  { label: 'Dining Hall', path: 'assets/images/ambience-dining.jpg' },
];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toast(msg) {
  let el = document.getElementById('admin-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'admin-toast';
    el.className = 'toast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 2600);
}

/* ---------- Auth Gate ---------- */
function renderAuthState() {
  const authed = Store.isAdminAuthenticated();
  const authScreen = document.getElementById('auth-screen');
  const shell = document.getElementById('admin-shell');
  if (authScreen) authScreen.hidden = authed;
  if (shell) shell.hidden = !authed;
  if (authed) refreshAll();
}

function initAuth() {
  const form = document.getElementById('auth-form');
  const errEl = document.getElementById('auth-error');

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const u = document.getElementById('auth-user').value.trim();
    const p = document.getElementById('auth-pass').value;
    if (u === DEMO_USER && p === DEMO_PASS) {
      Store.setAdminAuthenticated(true);
      if (errEl) errEl.textContent = '';
      renderAuthState();
      toast('Signed in to Admin Concept Preview.');
    } else if (errEl) {
      errEl.textContent = 'Invalid demo credentials. Use admin / tradition2026.';
    }
  });

  document.getElementById('logout-btn')?.addEventListener('click', () => {
    Store.setAdminAuthenticated(false);
    renderAuthState();
  });
}

/* ---------- Panel Navigation ---------- */
function initNav() {
  const btns = document.querySelectorAll('.sidebar-btn[data-panel]');
  const titleEl = document.getElementById('panel-title');
  const subEl = document.getElementById('panel-subtitle');

  const meta = {
    overview: ['Dashboard Overview', 'Summary of menu catalog, prototype reservations, enquiries, and sample reviews.'],
    menu: ['Menu Management', 'Add, edit, toggle availability, or remove dishes synced with the public menu.'],
    prices: ['Price Management', 'Bulk-update sample dish prices and save directly to the menu preview.'],
    reservations: ['Reservation Requests', 'Review table booking requests submitted via the public prototype form.'],
    enquiries: ['Customer Enquiries', 'Track catering, private dining, and general guest enquiries.'],
    reviews: ['Review Management', 'Add or moderate sample testimonials displayed on the public homepage.'],
  };

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.panel;
      btns.forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.admin-panel').forEach((p) => {
        p.classList.toggle('active', p.id === `panel-${target}`);
      });
      if (titleEl && meta[target]) titleEl.textContent = meta[target][0];
      if (subEl && meta[target]) subEl.textContent = meta[target][1];
    });
  });
}

/* ---------- Overview ---------- */
function renderOverview() {
  const menu = Store.getMenu();
  const reservations = Store.getReservations();
  const enquiries = Store.getEnquiries();
  const reviews = Store.getReviews();

  document.getElementById('kpi-dishes').textContent = menu.length;
  document.getElementById('kpi-available').textContent = `${menu.filter((m) => m.available !== false).length} active`;
  document.getElementById('kpi-reservations').textContent = reservations.length;
  document.getElementById('kpi-pending').textContent = `${reservations.filter((r) => r.status === 'Pending').length} pending`;
  document.getElementById('kpi-enquiries').textContent = enquiries.length;
  document.getElementById('kpi-reviews').textContent = reviews.length;

  const tbody = document.getElementById('overview-reservations-body');
  if (!tbody) return;
  tbody.innerHTML = reservations
    .slice(0, 5)
    .map(
      (r) => `
      <tr>
        <td><strong>${escapeHtml(r.id)}</strong></td>
        <td>${escapeHtml(r.name)}</td>
        <td>${escapeHtml(r.date)} · ${escapeHtml(r.time)}</td>
        <td>${Number(r.guests)}</td>
        <td><span class="status-badge ${r.status.includes('Confirmed') ? 'status-ok' : r.status === 'Cancelled' ? 'status-off' : 'status-pending'}">${escapeHtml(r.status)}</span></td>
      </tr>
    `
    )
    .join('');
}

/* ---------- Menu Management ---------- */
function populateFormSelects() {
  const catSel = document.getElementById('dish-category');
  const imgSel = document.getElementById('dish-image');
  if (catSel) {
    catSel.innerHTML = MENU_CATEGORIES.filter((c) => c !== 'All')
      .map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`)
      .join('');
  }
  if (imgSel) {
    imgSel.innerHTML = AVAILABLE_IMAGES.map(
      (img) => `<option value="${escapeHtml(img.path)}">${escapeHtml(img.label)}</option>`
    ).join('');
  }
}

function renderMenuTable() {
  const tbody = document.getElementById('admin-menu-body');
  if (!tbody) return;
  const items = Store.getMenu();

  tbody.innerHTML = items
    .map(
      (item) => `
      <tr>
        <td>
          <div class="thumb-cell">
            <img src="${escapeHtml(item.image)}" alt="" />
            <div>
              <strong>${escapeHtml(item.name)}</strong><br />
              <small style="color: var(--color-brown-muted);">${escapeHtml(item.category)}</small>
            </div>
          </div>
        </td>
        <td><strong>₹${Number(item.price)}</strong></td>
        <td>${item.butterPrice ? `<strong>₹${Number(item.butterPrice)}</strong>` : '—'}</td>
        <td>
          <span class="status-badge ${item.available !== false ? 'status-ok' : 'status-off'}">
            ${item.available !== false ? 'Available' : 'Paused'}
          </span>
        </td>
        <td>
          <div class="row-actions">
            <button type="button" class="mini-btn" data-edit-dish="${escapeHtml(item.id)}">Edit</button>
            <button type="button" class="mini-btn" data-toggle-dish="${escapeHtml(item.id)}">${item.available !== false ? 'Pause' : 'Enable'}</button>
            <button type="button" class="mini-btn danger" data-delete-dish="${escapeHtml(item.id)}">Delete</button>
          </div>
        </td>
      </tr>
    `
    )
    .join('');

  tbody.querySelectorAll('[data-edit-dish]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = Store.getMenu().find((m) => m.id === btn.dataset.editDish);
      if (!item) return;
      document.getElementById('dish-id').value = item.id;
      document.getElementById('dish-name').value = item.name;
      document.getElementById('dish-category').value = item.category;
      document.getElementById('dish-price').value = item.price;
      document.getElementById('dish-butter-price').value = item.butterPrice || '';
      document.getElementById('dish-spice').value = item.spiceLevel || 'Mild';
      document.getElementById('dish-badge').value = item.badge || '';
      document.getElementById('dish-image').value = item.image;
      document.getElementById('dish-desc').value = item.description;
      document.getElementById('dish-form-title').textContent = `Edit Dish: ${item.name}`;
      document.getElementById('dish-name').focus();
    });
  });

  tbody.querySelectorAll('[data-toggle-dish]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const updated = Store.getMenu().map((m) =>
        m.id === btn.dataset.toggleDish ? { ...m, available: m.available === false } : m
      );
      Store.saveMenu(updated);
      refreshAll();
      toast('Dish availability updated.');
    });
  });

  tbody.querySelectorAll('[data-delete-dish]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const updated = Store.getMenu().filter((m) => m.id !== btn.dataset.deleteDish);
      Store.saveMenu(updated);
      refreshAll();
      toast('Dish removed from local menu preview.');
    });
  });
}

function initDishForm() {
  const form = document.getElementById('admin-dish-form');
  const clearForm = () => {
    form?.reset();
    document.getElementById('dish-id').value = '';
    document.getElementById('dish-form-title').textContent = 'Add New Food Item';
  };

  document.getElementById('dish-form-reset')?.addEventListener('click', clearForm);
  document.getElementById('reset-default-menu-btn')?.addEventListener('click', () => {
    Store.resetMenu();
    refreshAll();
    toast('Default sample menu restored.');
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('dish-id').value;
    const name = document.getElementById('dish-name').value.trim();
    const price = Math.max(1, Number(document.getElementById('dish-price').value) || 0);
    const description = document.getElementById('dish-desc').value.trim();
    if (!name || !description) return;

    const butterRaw = Number(document.getElementById('dish-butter-price').value);
    const record = {
      id: id || `dish-${Date.now()}`,
      name,
      category: document.getElementById('dish-category').value,
      price,
      butterPrice: butterRaw > 0 ? Math.round(butterRaw) : null,
      spiceLevel: document.getElementById('dish-spice').value,
      badge: document.getElementById('dish-badge').value.trim(),
      image: document.getElementById('dish-image').value,
      description,
      isVeg: true,
      available: true,
    };

    const list = Store.getMenu();
    const existingIdx = list.findIndex((m) => m.id === record.id);
    if (existingIdx >= 0) {
      list[existingIdx] = { ...list[existingIdx], ...record };
      toast(`Updated "${name}".`);
    } else {
      list.unshift(record);
      toast(`Added "${name}" to menu.`);
    }
    Store.saveMenu(list);
    clearForm();
    refreshAll();
  });
}

/* ---------- Price Management ---------- */
function renderPricesTable() {
  const tbody = document.getElementById('admin-prices-body');
  if (!tbody) return;
  const items = Store.getMenu();

  tbody.innerHTML = items
    .map(
      (item) => `
      <tr>
        <td><strong>${escapeHtml(item.name)}</strong></td>
        <td>${escapeHtml(item.category)}</td>
        <td>
          <label class="sr-only" for="bulk-price-${escapeHtml(item.id)}">Oil price for ${escapeHtml(item.name)}</label>
          ₹ <input class="admin-price-input" id="bulk-price-${escapeHtml(item.id)}" type="number" min="1" max="9999" value="${Number(item.price)}" data-bulk-id="${escapeHtml(item.id)}" />
        </td>
        <td>
          ${
            item.butterPrice
              ? `₹ <input class="admin-price-input" id="bulk-butter-${escapeHtml(item.id)}" type="number" min="1" max="9999" value="${Number(item.butterPrice)}" data-bulk-butter="${escapeHtml(item.id)}" />`
              : '—'
          }
        </td>
        <td><button type="button" class="mini-btn" data-save-price="${escapeHtml(item.id)}">Update</button></td>
      </tr>
    `
    )
    .join('');

  tbody.querySelectorAll('[data-save-price]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.savePrice;
      const input = document.getElementById(`bulk-price-${id}`);
      const butterInput = document.getElementById(`bulk-butter-${id}`);
      const next = Math.max(1, Math.min(9999, Math.round(Number(input?.value) || 0)));
      const nextButter = butterInput ? Math.max(1, Math.min(9999, Math.round(Number(butterInput.value) || 0))) : null;
      Store.saveMenu(
        Store.getMenu().map((m) => (m.id === id ? { ...m, price: next, butterPrice: nextButter ?? m.butterPrice } : m))
      );
      refreshAll();
      toast(`Updated price for item.`);
    });
  });
}

function initPriceActions() {
  document.getElementById('save-all-prices-btn')?.addEventListener('click', () => {
    const oilMap = {};
    const butterMap = {};
    document.querySelectorAll('[data-bulk-id]').forEach((inp) => {
      oilMap[inp.dataset.bulkId] = Math.max(1, Math.min(9999, Math.round(Number(inp.value) || 0)));
    });
    document.querySelectorAll('[data-bulk-butter]').forEach((inp) => {
      butterMap[inp.dataset.bulkButter] = Math.max(1, Math.min(9999, Math.round(Number(inp.value) || 0)));
    });
    Store.saveMenu(
      Store.getMenu().map((m) => ({
        ...m,
        price: oilMap[m.id] ?? m.price,
        butterPrice: butterMap[m.id] ?? m.butterPrice,
      }))
    );
    refreshAll();
    toast('All Oil & Butter prices saved.');
  });

  const s = Store.getSettings();
  const ownerInp = document.getElementById('set-owner');
  const phoneInp = document.getElementById('set-phone');
  const hoursInp = document.getElementById('set-hours');
  const addrInp = document.getElementById('set-address');
  if (ownerInp) ownerInp.value = s.ownerName || '';
  if (phoneInp) phoneInp.value = s.phonePlaceholder || '';
  if (hoursInp) hoursInp.value = s.hoursPlaceholder || '';
  if (addrInp) addrInp.value = s.addressPlaceholder || '';

  document.getElementById('admin-settings-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const current = Store.getSettings();
    const phone = phoneInp.value.trim();
    const waDigits = phone.replace(/\D/g, '');
    Store.saveSettings({
      ...current,
      ownerName: ownerInp.value.trim(),
      phonePlaceholder: phone,
      whatsappNumberPlaceholder: waDigits || current.whatsappNumberPlaceholder,
      hoursPlaceholder: hoursInp.value.trim(),
      addressPlaceholder: addrInp.value.trim(),
    });
    toast('Hotel contact & timing updated.');
  });
}

/* ---------- Reservations ---------- */
function renderReservations() {
  const tbody = document.getElementById('admin-reservations-body');
  if (!tbody) return;
  const items = Store.getReservations();

  tbody.innerHTML = items
    .map(
      (r) => `
      <tr>
        <td><strong>${escapeHtml(r.id)}</strong></td>
        <td>${escapeHtml(r.name)}<br /><small style="color: var(--color-brown-muted);">${escapeHtml(r.phone)}</small></td>
        <td>${escapeHtml(r.date)}<br /><small>${escapeHtml(r.time)}</small></td>
        <td>${Number(r.guests)}</td>
        <td>${escapeHtml(r.requests || 'None')}</td>
        <td><span class="status-badge ${r.status.includes('Confirmed') ? 'status-ok' : r.status === 'Cancelled' ? 'status-off' : 'status-pending'}">${escapeHtml(r.status)}</span></td>
        <td>
          <div class="row-actions">
            <button type="button" class="mini-btn" data-res-status="Confirmed (Demo)" data-res-id="${escapeHtml(r.id)}">Confirm (Demo)</button>
            <button type="button" class="mini-btn" data-res-status="Cancelled" data-res-id="${escapeHtml(r.id)}">Cancel</button>
            <button type="button" class="mini-btn danger" data-res-del="${escapeHtml(r.id)}">Delete</button>
          </div>
        </td>
      </tr>
    `
    )
    .join('');

  tbody.querySelectorAll('[data-res-status]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const updated = Store.getReservations().map((r) =>
        r.id === btn.dataset.resId ? { ...r, status: btn.dataset.resStatus } : r
      );
      Store.saveReservations(updated);
      refreshAll();
      toast('Reservation prototype status updated.');
    });
  });

  tbody.querySelectorAll('[data-res-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      Store.saveReservations(Store.getReservations().filter((r) => r.id !== btn.dataset.resDel));
      refreshAll();
      toast('Reservation record deleted.');
    });
  });
}

/* ---------- Enquiries ---------- */
function renderEnquiries() {
  const tbody = document.getElementById('admin-enquiries-body');
  if (!tbody) return;
  const list = Store.getEnquiries();

  tbody.innerHTML = list
    .map(
      (enq) => `
      <tr>
        <td><strong>${escapeHtml(enq.name)}</strong><br /><small style="color: var(--color-brown-muted);">${escapeHtml(enq.contact)}</small></td>
        <td>${escapeHtml(enq.topic)}</td>
        <td>${escapeHtml(enq.message)}</td>
        <td><span class="status-badge ${enq.status === 'Replied' ? 'status-ok' : 'status-pending'}">${escapeHtml(enq.status)}</span></td>
        <td>
          <div class="row-actions">
            <button type="button" class="mini-btn" data-enq-toggle="${escapeHtml(enq.id)}">${enq.status === 'Replied' ? 'Reopen' : 'Mark Replied'}</button>
            <button type="button" class="mini-btn danger" data-enq-del="${escapeHtml(enq.id)}">Delete</button>
          </div>
        </td>
      </tr>
    `
    )
    .join('');

  tbody.querySelectorAll('[data-enq-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      Store.saveEnquiries(
        Store.getEnquiries().map((e) =>
          e.id === btn.dataset.enqToggle ? { ...e, status: e.status === 'Replied' ? 'New' : 'Replied' } : e
        )
      );
      refreshAll();
      toast('Enquiry status updated.');
    });
  });

  tbody.querySelectorAll('[data-enq-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      Store.saveEnquiries(Store.getEnquiries().filter((e) => e.id !== btn.dataset.enqDel));
      refreshAll();
      toast('Enquiry deleted.');
    });
  });
}

/* ---------- Reviews ---------- */
function renderReviewsAdmin() {
  const tbody = document.getElementById('admin-reviews-body');
  if (!tbody) return;
  const list = Store.getReviews();

  tbody.innerHTML = list
    .map(
      (r) => `
      <tr>
        <td><strong>${escapeHtml(r.author)}</strong><br /><small style="color: var(--color-brown-muted);">${escapeHtml(r.origin)}</small></td>
        <td>${'★'.repeat(r.rating)}</td>
        <td>${escapeHtml(r.text)}</td>
        <td><span class="status-badge ${r.approved !== false ? 'status-ok' : 'status-off'}">${r.approved !== false ? 'Published' : 'Hidden'}</span></td>
        <td>
          <div class="row-actions">
            <button type="button" class="mini-btn" data-rev-toggle="${escapeHtml(r.id)}">${r.approved !== false ? 'Hide' : 'Publish'}</button>
            <button type="button" class="mini-btn danger" data-rev-del="${escapeHtml(r.id)}">Delete</button>
          </div>
        </td>
      </tr>
    `
    )
    .join('');

  tbody.querySelectorAll('[data-rev-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      Store.saveReviews(
        Store.getReviews().map((r) =>
          r.id === btn.dataset.revToggle ? { ...r, approved: r.approved === false } : r
        )
      );
      refreshAll();
      toast('Review visibility updated.');
    });
  });

  tbody.querySelectorAll('[data-rev-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      Store.saveReviews(Store.getReviews().filter((r) => r.id !== btn.dataset.revDel));
      refreshAll();
      toast('Sample review removed.');
    });
  });
}

function initReviewForm() {
  document.getElementById('admin-review-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const author = document.getElementById('rev-author').value.trim();
    const origin = document.getElementById('rev-origin').value.trim() || 'Erode';
    const rating = Number(document.getElementById('rev-rating').value);
    const text = document.getElementById('rev-text').value.trim();
    if (!author || !text) return;

    const list = Store.getReviews();
    list.unshift({
      id: `rev-${Date.now()}`,
      author: author.includes('Sample') ? author : `Sample — ${author}`,
      origin,
      rating,
      date: 'Sample Review',
      text,
      approved: true,
    });
    Store.saveReviews(list);
    e.target.reset();
    refreshAll();
    toast('Sample review added to homepage carousel.');
  });
}

function refreshAll() {
  renderOverview();
  renderMenuTable();
  renderPricesTable();
  renderReservations();
  renderEnquiries();
  renderReviewsAdmin();
}

document.addEventListener('DOMContentLoaded', () => {
  populateFormSelects();
  initAuth();
  initNav();
  initDishForm();
  initPriceActions();
  initReviewForm();
  renderAuthState();
});
})();
