/* ==========================================================================
   HARI OM DHOSA — Public Interactive Experience
   Handles: Navigation & drawer, 3D hero parallax, interactive menu with
   category filters & editable prices, 3D card tilt, gallery lightbox,
   reviews carousel, validated prototype booking form & scroll reveals.
   ========================================================================== */

(() => {
const { MENU_CATEGORIES, GALLERY_ITEMS, Store } = window.HariOmData;

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const state = {
  activeCategory: 'All',
  searchQuery: '',
  editPricesMode: false,
  galleryCategory: 'All',
  lightboxIndex: -1,
  lastFocusedBeforeLightbox: null,
  reviewIndex: 0,
};

/* ---------- Utility Helpers ---------- */
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(message) {
  let toast = document.getElementById('app-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'app-toast';
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove('show'), 2800);
}

/* ---------- Sticky Header & Active Section Nav ---------- */
function initHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;

  const isSolid = header.classList.contains('header-solid');
  const onScroll = () => {
    if (!isSolid) {
      header.classList.toggle('scrolled', window.scrollY > 36);
    }
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Highlight active section on homepage
  const sectionLinks = Array.from(document.querySelectorAll('.nav-desktop a[href^="#"]'));
  if (!sectionLinks.length) return;

  const sections = sectionLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = `#${entry.target.id}`;
          sectionLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === id);
          });
        }
      });
    },
    { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
  );

  sections.forEach((sec) => observer.observe(sec));
}

/* ---------- Responsive Mobile Drawer ---------- */
function initMobileDrawer() {
  const toggleBtn = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const closeBtn = document.getElementById('drawer-close');
  const backdrop = document.getElementById('drawer-backdrop');
  if (!toggleBtn || !drawer) return;

  const setOpen = (open) => {
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    toggleBtn.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('no-scroll', open);
    if (open) {
      closeBtn?.focus();
    } else {
      toggleBtn.focus();
    }
  };

  toggleBtn.addEventListener('click', () => setOpen(true));
  closeBtn?.addEventListener('click', () => setOpen(false));
  backdrop?.addEventListener('click', () => setOpen(false));

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('open')) {
      setOpen(false);
    }
  });
}

/* ---------- 3D Layered Parallax Hero ---------- */
function initHeroParallax() {
  if (prefersReducedMotion) return;
  const hero = document.querySelector('.hero');
  const stage = document.getElementById('hero-stage-inner');
  const lampLeft = document.querySelector('.hero-lamp-left');
  const lampRight = document.querySelector('.hero-lamp-right');
  if (!hero || !stage) return;

  let rafId = null;
  let targetX = 0;
  let targetY = 0;

  hero.addEventListener('pointermove', (e) => {
    const rect = hero.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    targetX = nx;
    targetY = ny;

    if (!rafId) {
      rafId = requestAnimationFrame(() => {
        const rotY = targetX * 10;
        const rotX = -targetY * 8;
        stage.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
        if (lampLeft) lampLeft.style.transform = `translate3d(${(targetX * -12).toFixed(1)}px, ${(targetY * -8).toFixed(1)}px, 0)`;
        if (lampRight) lampRight.style.transform = `translate3d(${(targetX * 12).toFixed(1)}px, ${(targetY * -8).toFixed(1)}px, 0)`;
        rafId = null;
      });
    }
  });

  hero.addEventListener('pointerleave', () => {
    stage.style.transform = 'rotateX(0deg) rotateY(0deg)';
    if (lampLeft) lampLeft.style.transform = 'translate3d(0, 0, 0)';
    if (lampRight) lampRight.style.transform = 'translate3d(0, 0, 0)';
  });
}

/* ---------- Scroll Reveal Observer ---------- */
function initScrollReveals() {
  const nodes = document.querySelectorAll('.reveal');
  if (!nodes.length) return;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    nodes.forEach((el) => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  nodes.forEach((el) => observer.observe(el));
}

/* ---------- Subtle 3D Card Tilt ---------- */
function bindCardTilt(container) {
  if (prefersReducedMotion || !window.matchMedia('(pointer: fine)').matches) return;

  container.querySelectorAll('.dish-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(950px) rotateX(${(-y * 5.5).toFixed(2)}deg) rotateY(${(x * 5.5).toFixed(2)}deg) translateY(-4px)`;
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}

/* ---------- Interactive Restaurant Menu ---------- */
function renderMenuTabs() {
  const tabsContainer = document.getElementById('menu-tabs');
  if (!tabsContainer) return;

  const items = Store.getMenu();

  tabsContainer.innerHTML = MENU_CATEGORIES.map((category) => {
    const count =
      category === 'All'
        ? items.length
        : items.filter((item) => item.category === category).length;
    const isSelected = state.activeCategory === category;
    return `
      <button
        type="button"
        role="tab"
        class="menu-tab"
        aria-selected="${isSelected}"
        data-category="${escapeHtml(category)}"
      >
        <span>${escapeHtml(category)}</span>
        <span class="tab-count">(${count})</span>
      </button>
    `;
  }).join('');

  tabsContainer.querySelectorAll('.menu-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeCategory = btn.dataset.category;
      renderMenuTabs();
      renderMenuGrid();
    });
  });
}

function renderMenuGrid() {
  const grid = document.getElementById('menu-grid');
  const countLabel = document.getElementById('menu-count-label');
  if (!grid) return;

  const settings = Store.getSettings();
  const currency = settings.currencySymbol || '₹';
  const allItems = Store.getMenu();
  const query = state.searchQuery.trim().toLowerCase();

  const filtered = allItems.filter((item) => {
    const matchesCat = state.activeCategory === 'All' || item.category === state.activeCategory;
    const matchesQuery =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);
    return matchesCat && matchesQuery;
  });

  if (countLabel) {
    countLabel.textContent = `Showing ${filtered.length} of ${allItems.length} dishes`;
  }

  if (!filtered.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3 style="color: var(--color-maroon); margin-bottom: 0.5rem;">No dishes matched your filter</h3>
        <p style="color: var(--color-brown-muted); margin-bottom: 1.25rem;">Try clearing your search term or selecting another menu category.</p>
        <button type="button" class="btn btn-outline-maroon btn-sm" id="reset-menu-filter-btn">Show All Dishes</button>
      </div>
    `;
    document.getElementById('reset-menu-filter-btn')?.addEventListener('click', () => {
      state.activeCategory = 'All';
      state.searchQuery = '';
      const searchEl = document.getElementById('menu-search');
      if (searchEl) searchEl.value = '';
      renderMenuTabs();
      renderMenuGrid();
    });
    return;
  }

  grid.innerHTML = filtered
    .map((item) => {
      const frameStyle =
        item.imageZoom && item.imageZoom > 1
          ? `style="--img-zoom: ${Number(item.imageZoom)}; --img-origin: ${escapeHtml(item.imageOrigin || '50% 50%')};"`
          : '';
      const imgPos = item.imagePosition ? `style="object-position: ${escapeHtml(item.imagePosition)};"` : '';
      const spiceText = item.spiceLevel && item.spiceLevel !== 'None' ? `${escapeHtml(item.spiceLevel)} Spice` : 'Beverage';
      const hasButter = item.butterPrice !== null && item.butterPrice !== undefined && Number(item.butterPrice) > 0;
      const priceBlock = state.editPricesMode
        ? `
          <div class="dish-price-row">
            <div class="dish-price-col">
              <span class="dish-price-type">${hasButter ? 'Oil' : 'Price'}</span>
              <div class="price-editor">
                <span aria-hidden="true">${escapeHtml(currency)}</span>
                <label class="sr-only" for="price-input-${escapeHtml(item.id)}">Oil price for ${escapeHtml(item.name)}</label>
                <input
                  id="price-input-${escapeHtml(item.id)}"
                  class="price-input"
                  type="number"
                  min="1"
                  max="9999"
                  step="5"
                  value="${Number(item.price)}"
                  data-price-id="${escapeHtml(item.id)}"
                  data-price-kind="oil"
                />
              </div>
            </div>
            ${
              hasButter
                ? `
            <div class="dish-price-col">
              <span class="dish-price-type">Butter</span>
              <div class="price-editor">
                <span aria-hidden="true">${escapeHtml(currency)}</span>
                <label class="sr-only" for="butter-input-${escapeHtml(item.id)}">Butter price for ${escapeHtml(item.name)}</label>
                <input
                  id="butter-input-${escapeHtml(item.id)}"
                  class="price-input"
                  type="number"
                  min="1"
                  max="9999"
                  step="5"
                  value="${Number(item.butterPrice)}"
                  data-price-id="${escapeHtml(item.id)}"
                  data-price-kind="butter"
                />
              </div>
            </div>`
                : ''
            }
          </div>
        `
        : `
          <div class="dish-price-row">
            <div class="dish-price-col">
              ${hasButter ? '<span class="dish-price-type">Oil</span>' : '<span class="dish-price-type">Rate</span>'}
              <span class="dish-price">${escapeHtml(currency)}${Number(item.price)}</span>
            </div>
            ${
              hasButter
                ? `
            <div class="dish-price-col">
              <span class="dish-price-type">Butter</span>
              <span class="dish-price">${escapeHtml(currency)}${Number(item.butterPrice)}</span>
            </div>`
                : ''
            }
          </div>
          ${item.available === false ? '<span class="dish-price-note">Currently paused</span>' : ''}
        `;

      const bookingHref = document.getElementById('booking')
        ? '#booking'
        : 'index.html#booking';

      return `
        <article class="dish-card ${item.available === false ? 'is-unavailable' : ''}">
          <div class="dish-media">
            <div class="dish-media-frame" ${frameStyle}>
              <img
                src="${escapeHtml(item.image)}"
                alt="${escapeHtml(item.name)} — traditional South Indian dish at Hari Om Dhosa"
                loading="lazy"
                decoding="async"
                ${imgPos}
              />
            </div>
            ${item.badge ? `<span class="dish-badge">${escapeHtml(item.badge)}</span>` : ''}
            ${item.isVeg ? `<span class="veg-indicator" title="Pure Vegetarian" aria-label="Vegetarian"></span>` : ''}
          </div>
          <div class="dish-body">
            <div class="dish-meta-row">
              <span class="dish-category">${escapeHtml(item.category)}</span>
              <span class="dish-spice">${spiceText}</span>
            </div>
            <h3 class="dish-title">${escapeHtml(item.name)}</h3>
            <p class="dish-desc">${escapeHtml(item.description)}</p>
            <div class="dish-footer">
              <div class="dish-price-group">
                ${priceBlock}
              </div>
              <a class="dish-order-link" href="${bookingHref}" data-reserve-dish="${escapeHtml(item.name)}">
                Reserve Table
              </a>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  // Bind live inline price editing (Oil & Butter)
  if (state.editPricesMode) {
    grid.querySelectorAll('.price-input').forEach((input) => {
      input.addEventListener('change', () => {
        const nextPrice = Math.max(1, Math.min(9999, Math.round(Number(input.value) || 0)));
        input.value = nextPrice;
        const id = input.dataset.priceId;
        const kind = input.dataset.priceKind;
        const items = Store.getMenu().map((m) =>
          m.id === id
            ? kind === 'butter'
              ? { ...m, butterPrice: nextPrice }
              : { ...m, price: nextPrice }
            : m
        );
        Store.saveMenu(items);
        showToast('Menu price updated locally.');
      });
    });
  }

  // Pre-fill special request hint when clicking Reserve Table on a dish card
  grid.querySelectorAll('[data-reserve-dish]').forEach((link) => {
    link.addEventListener('click', () => {
      const notesField = document.getElementById('booking-requests');
      if (notesField && !notesField.value.trim()) {
        notesField.value = `Interested in trying: ${link.dataset.reserveDish}`;
      }
    });
  });

  bindCardTilt(grid);
}

function initMenu() {
  if (!document.getElementById('menu-grid')) return;

  renderMenuTabs();
  renderMenuGrid();

  const searchInput = document.getElementById('menu-search');
  searchInput?.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderMenuGrid();
  });

  const editToggle = document.getElementById('toggle-edit-prices');
  const resetBtn = document.getElementById('reset-prices-btn');
  editToggle?.addEventListener('change', (e) => {
    state.editPricesMode = e.target.checked;
    if (resetBtn) resetBtn.hidden = !state.editPricesMode;
    renderMenuGrid();
    showToast(
      state.editPricesMode
        ? 'Inline price editing enabled (saved locally).'
        : 'Exited price edit mode.'
    );
  });

  resetBtn?.addEventListener('click', () => {
    Store.resetMenu();
    renderMenuTabs();
    renderMenuGrid();
    showToast('Menu prices reset to default sample values.');
  });
}

/* ---------- Food Gallery & Accessible Lightbox ---------- */
function getFilteredGallery() {
  return state.galleryCategory === 'All'
    ? GALLERY_ITEMS
    : GALLERY_ITEMS.filter((g) => g.category === state.galleryCategory);
}

function renderGallery() {
  const grid = document.getElementById('gallery-grid');
  if (!grid) return;

  const items = getFilteredGallery();
  grid.innerHTML = items
    .map(
      (item, idx) => `
      <button
        type="button"
        class="gallery-item ${item.span === 'wide' && state.galleryCategory === 'All' ? 'span-wide' : ''}"
        data-gallery-index="${idx}"
        aria-label="Open photograph: ${escapeHtml(item.title)}"
      >
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)} — ${escapeHtml(item.caption)}" loading="lazy" decoding="async" />
        <div class="gallery-caption">
          <span>${escapeHtml(item.category)}</span>
          <strong>${escapeHtml(item.title)}</strong>
        </div>
      </button>
    `
    )
    .join('');

  grid.querySelectorAll('.gallery-item').forEach((btn) => {
    btn.addEventListener('click', () => openLightbox(Number(btn.dataset.galleryIndex), btn));
  });
}

function updateLightboxView() {
  const items = getFilteredGallery();
  const item = items[state.lightboxIndex];
  if (!item) return;

  const img = document.getElementById('lightbox-image');
  const title = document.getElementById('lightbox-title');
  const desc = document.getElementById('lightbox-desc');
  const counter = document.getElementById('lightbox-counter');

  if (img) {
    img.src = item.image;
    img.alt = `${item.title} — ${item.caption}`;
  }
  if (title) title.textContent = item.title;
  if (desc) desc.textContent = item.caption;
  if (counter) counter.textContent = `${state.lightboxIndex + 1} / ${items.length}`;
}

function openLightbox(index, triggerEl) {
  const lightbox = document.getElementById('lightbox');
  if (!lightbox) return;

  state.lightboxIndex = index;
  state.lastFocusedBeforeLightbox = triggerEl;
  updateLightboxView();
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
  document.getElementById('lightbox-close')?.focus();
}

function closeLightbox() {
  const lightbox = document.getElementById('lightbox');
  if (!lightbox || !lightbox.classList.contains('open')) return;

  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('no-scroll');
  state.lastFocusedBeforeLightbox?.focus();
}

function initGallery() {
  const filters = document.getElementById('gallery-filters');
  const lightbox = document.getElementById('lightbox');
  if (!document.getElementById('gallery-grid')) return;

  const categories = ['All', ...new Set(GALLERY_ITEMS.map((g) => g.category))];
  if (filters) {
    filters.innerHTML = categories
      .map(
        (cat) => `
        <button
          type="button"
          class="gallery-filter-btn ${state.galleryCategory === cat ? 'active' : ''}"
          data-gcat="${escapeHtml(cat)}"
        >${escapeHtml(cat)}</button>
      `
      )
      .join('');

    filters.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.galleryCategory = btn.dataset.gcat;
        filters.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
        renderGallery();
      });
    });
  }

  renderGallery();

  if (lightbox) {
    document.getElementById('lightbox-close')?.addEventListener('click', closeLightbox);
    document.getElementById('lightbox-prev')?.addEventListener('click', () => {
      const items = getFilteredGallery();
      state.lightboxIndex = (state.lightboxIndex - 1 + items.length) % items.length;
      updateLightboxView();
    });
    document.getElementById('lightbox-next')?.addEventListener('click', () => {
      const items = getFilteredGallery();
      state.lightboxIndex = (state.lightboxIndex + 1) % items.length;
      updateLightboxView();
    });

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      const items = getFilteredGallery();
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') {
        state.lightboxIndex = (state.lightboxIndex - 1 + items.length) % items.length;
        updateLightboxView();
      }
      if (e.key === 'ArrowRight') {
        state.lightboxIndex = (state.lightboxIndex + 1) % items.length;
        updateLightboxView();
      }
    });
  }
}

/* ---------- Customer Reviews Carousel (Sample Reviews) ---------- */
function getVisibleReviewCount() {
  if (window.innerWidth <= 640) return 1;
  if (window.innerWidth <= 1100) return 2;
  return 3;
}

function renderReviews() {
  const track = document.getElementById('reviews-track');
  const dotsWrap = document.getElementById('carousel-dots');
  if (!track) return;

  const reviews = Store.getReviews().filter((r) => r.approved !== false);
  if (!reviews.length) {
    track.innerHTML = `<p style="grid-column: 1/-1; text-align: center;">No reviews published yet.</p>`;
    return;
  }

  const perView = Math.min(getVisibleReviewCount(), reviews.length);
  const maxStart = Math.max(0, reviews.length - perView);
  if (state.reviewIndex > maxStart) state.reviewIndex = maxStart;

  const slice = [];
  for (let i = 0; i < perView; i++) {
    slice.push(reviews[(state.reviewIndex + i) % reviews.length]);
  }

  track.innerHTML = slice
    .map((rev) => {
      const stars = '★'.repeat(rev.rating) + '☆'.repeat(Math.max(0, 5 - rev.rating));
      return `
        <article class="review-card">
          <div class="review-stars" aria-label="${rev.rating} out of 5 stars">${stars}</div>
          <blockquote class="review-quote">“${escapeHtml(rev.text)}”</blockquote>
          <div class="review-author-row">
            <div class="review-author">
              <strong>${escapeHtml(rev.author)}</strong>
              <span>${escapeHtml(rev.origin)}</span>
            </div>
            <span class="review-sample-tag">${escapeHtml(rev.date || 'Sample')}</span>
          </div>
        </article>
      `;
    })
    .join('');

  if (dotsWrap) {
    dotsWrap.innerHTML = reviews
      .map(
        (_, i) => `
        <button
          type="button"
          class="carousel-dot ${i === state.reviewIndex ? 'active' : ''}"
          aria-label="View review ${i + 1}"
          data-rev-dot="${i}"
        ></button>
      `
      )
      .join('');

    dotsWrap.querySelectorAll('.carousel-dot').forEach((dot) => {
      dot.addEventListener('click', () => {
        state.reviewIndex = Number(dot.dataset.revDot);
        renderReviews();
      });
    });
  }
}

function initReviews() {
  if (!document.getElementById('reviews-track')) return;

  renderReviews();

  document.getElementById('review-prev')?.addEventListener('click', () => {
    const reviews = Store.getReviews().filter((r) => r.approved !== false);
    if (!reviews.length) return;
    state.reviewIndex = (state.reviewIndex - 1 + reviews.length) % reviews.length;
    renderReviews();
  });

  document.getElementById('review-next')?.addEventListener('click', () => {
    const reviews = Store.getReviews().filter((r) => r.approved !== false);
    if (!reviews.length) return;
    state.reviewIndex = (state.reviewIndex + 1) % reviews.length;
    renderReviews();
  });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(renderReviews, 160);
  });
}

/* ---------- Table Booking Prototype Form ---------- */
function initBookingForm() {
  const form = document.getElementById('booking-form');
  if (!form) return;

  const alertBox = document.getElementById('booking-alert');
  const dateInput = document.getElementById('booking-date');
  if (dateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    dateInput.min = `${yyyy}-${mm}-${dd}`;
    if (!dateInput.value) dateInput.value = `${yyyy}-${mm}-${dd}`;
  }

  const fields = {
    name: {
      el: document.getElementById('booking-name'),
      err: document.getElementById('err-name'),
      validate: (v) => (v.trim().length >= 2 ? '' : 'Please enter your full name (at least 2 characters).'),
    },
    phone: {
      el: document.getElementById('booking-phone'),
      err: document.getElementById('err-phone'),
      validate: (v) => {
        const digits = v.replace(/\D/g, '');
        return digits.length >= 10 && digits.length <= 13
          ? ''
          : 'Please enter a valid 10–13 digit contact phone number.';
      },
    },
    date: {
      el: document.getElementById('booking-date'),
      err: document.getElementById('err-date'),
      validate: (v) => (v ? '' : 'Please select your preferred dining date.'),
    },
    time: {
      el: document.getElementById('booking-time'),
      err: document.getElementById('err-time'),
      validate: (v) => (v ? '' : 'Please select a preferred time slot.'),
    },
    guests: {
      el: document.getElementById('booking-guests'),
      err: document.getElementById('err-guests'),
      validate: (v) => {
        const n = Number(v);
        return n >= 1 && n <= 20 ? '' : 'Please enter between 1 and 20 guests.';
      },
    },
  };

  const validateField = (key) => {
    const field = fields[key];
    if (!field?.el) return true;
    const message = field.validate(field.el.value);
    field.el.setAttribute('aria-invalid', String(Boolean(message)));
    if (field.err) field.err.textContent = message;
    return !message;
  };

  Object.keys(fields).forEach((key) => {
    fields[key].el?.addEventListener('blur', () => validateField(key));
    fields[key].el?.addEventListener('input', () => {
      if (fields[key].el.getAttribute('aria-invalid') === 'true') {
        validateField(key);
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const results = Object.keys(fields).map(validateField);
    const allValid = results.every(Boolean);

    if (!allValid) {
      if (alertBox) {
        alertBox.className = 'form-alert error show';
        alertBox.textContent =
          'Please review the highlighted fields above before submitting your table request.';
      }
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      firstInvalid?.focus();
      return;
    }

    const record = Store.addReservation({
      name: fields.name.el.value.trim(),
      phone: fields.phone.el.value.trim(),
      date: fields.date.el.value,
      time: fields.time.el.value,
      guests: Number(fields.guests.el.value),
      requests: document.getElementById('booking-requests')?.value.trim() || 'None',
    });

    if (alertBox) {
      alertBox.className = 'form-alert success show';
      alertBox.innerHTML = `
        <strong>Prototype Request Saved (${escapeHtml(record.id)})</strong><br />
        Thank you, ${escapeHtml(record.name)}. Your request for <strong>${record.guests} guests</strong> on
        <strong>${escapeHtml(record.date)}</strong> at <strong>${escapeHtml(record.time)}</strong> has been recorded
        <em>locally in this prototype</em> and appears inside the Admin Dashboard preview.
        <strong>This is not a live confirmed reservation</strong> — connect a backend or WhatsApp booking service before launch.
      `;
    }

    form.reset();
    if (dateInput) dateInput.value = record.date;
    showToast(`Prototype request ${record.id} saved locally.`);
  });
}

/* ---------- Hydrate Contact & Hotel Details ---------- */
function hydrateSettings() {
  const s = Store.getSettings();
  document.querySelectorAll('[data-setting]').forEach((el) => {
    const key = el.dataset.setting;
    if (s[key]) el.textContent = s[key];
  });

  const waBtn = document.getElementById('contact-whatsapp-btn');
  if (waBtn && s.whatsappNumberPlaceholder) {
    const cleanWa = String(s.whatsappNumberPlaceholder).replace(/\D/g, '');
    waBtn.href = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
      'Hello Hari Om Dhosa (Rajkot), I would like to enquire about a table / order.'
    )}`;
  }

  const callLink = document.getElementById('contact-phone-link');
  if (callLink && s.phonePlaceholder) {
    const cleanTel = String(s.phonePlaceholder).replace(/[^\d+]/g, '');
    callLink.href = `tel:${cleanTel}`;
  }

  const dirBtn = document.getElementById('contact-directions-btn');
  const mapLink = document.getElementById('map-directions-link');
  if (s.googleMapsDirectionsUrl) {
    if (dirBtn) dirBtn.href = s.googleMapsDirectionsUrl;
    if (mapLink) mapLink.href = s.googleMapsDirectionsUrl;
  }

  const mapIframe = document.getElementById('contact-map-iframe');
  if (mapIframe && s.mapEmbedUrl) {
    mapIframe.src = s.mapEmbedUrl;
  }
}

/* ---------- Initialize ---------- */
document.addEventListener('DOMContentLoaded', () => {
  hydrateSettings();
  initHeader();
  initMobileDrawer();
  initHeroParallax();
  initScrollReveals();
  initMenu();
  initGallery();
  initReviews();
  initBookingForm();
});
})();
