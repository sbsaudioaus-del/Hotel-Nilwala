/**
 * HOTEL NILWALA — CORE UI, NAVIGATION, PARALLAX, MODALS & INTERACTION CONTROLLER
 */
(function () {
  const DATA = window.HOTEL_NILWALA_DATA;

  function initStickyHeader() {
    const header = document.querySelector('.site-header');
    if (!header) return;

    const syncScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 18);
    };
    window.addEventListener('scroll', syncScroll, { passive: true });
    syncScroll();
  }

  function initMobileNav() {
    const toggle = document.querySelector('.mobile-menu-toggle');
    const drawer = document.querySelector('.nav-right');
    if (!toggle || !drawer) return;

    toggle.addEventListener('click', () => {
      const open = drawer.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });

    drawer.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('click', () => {
        drawer.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function initScrollReveal() {
    const elements = document.querySelectorAll('[data-reveal]');
    if (!elements.length) return;

    if (!('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
  }

  function initHeroParallax() {
    const heroImg = document.querySelector('.hero__img');
    if (!heroImg) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let ticking = false;
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(() => {
            const offset = Math.min(window.scrollY * 0.16, 90);
            heroImg.style.transform = `translate3d(0, ${offset}px, 0) scale(1.06)`;
            ticking = false;
          });
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  /**
   * Synchronize inline room gallery thumbnail clicks on rooms.html
   */
  function initRoomGallerySwitchers() {
    document.querySelectorAll('[data-room-gallery]').forEach((card) => {
      const mainImg = card.querySelector('.room-card__media img');
      const thumbBtns = card.querySelectorAll('.room-thumb-btn');
      if (!mainImg || !thumbBtns.length) return;

      thumbBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextSrc = btn.getAttribute('data-src');
          const nextAlt = btn.getAttribute('data-alt') || mainImg.alt;
          if (!nextSrc) return;
          mainImg.src = nextSrc;
          mainImg.alt = nextAlt;
          thumbBtns.forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
        });
      });
    });
  }

  /**
   * Room Details Modal (populated cleanly from verified js/data.js)
   */
  function ensureRoomDetailsModal() {
    if (document.getElementById('room-details-modal')) return;
    const modal = document.createElement('div');
    modal.id = 'room-details-modal';
    modal.className = 'modal-backdrop';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'room-modal-title');
    modal.innerHTML = `
      <div class="modal-dialog">
        <div class="modal-header">
          <div>
            <span class="eyebrow" id="room-modal-badge">Verified Room Category</span>
            <h2 class="modal-title" id="room-modal-title">Room Details</h2>
          </div>
          <button type="button" class="modal-close" data-close-modal aria-label="Close room details">&times;</button>
        </div>
        <div class="media-frame media-frame--tall" style="margin-bottom: 1rem;">
          <img id="room-modal-hero" src="" alt="">
        </div>
        <div id="room-modal-thumbs" class="room-thumbs" style="padding: 0 0 1rem;"></div>
        <p id="room-modal-desc" style="color: var(--text-muted); margin-bottom: 1rem;"></p>
        <div id="room-modal-specs" class="highlights-strip" style="margin-top: 0; margin-bottom: 1.25rem;"></div>
        <h3 style="font-family: var(--font-display); font-size: 1.25rem; margin-bottom: 0.6rem; color: var(--navy-900);">Verified Facilities & Amenities</h3>
        <div id="room-modal-amenities" class="amenity-chips"></div>
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:1rem; padding-top:1rem; border-top:1px solid var(--border-subtle);">
          <span id="room-modal-rate" style="font-size:0.86rem; color:var(--text-muted); font-weight:600;"></span>
          <button type="button" class="btn btn--primary" id="room-modal-book-btn">Inquire About This Room</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('[data-close-modal]')) {
        modal.classList.remove('is-open');
      }
    });
  }

  function openRoomDetails(roomId) {
    ensureRoomDetailsModal();
    const room = DATA.rooms.find((r) => r.id === roomId);
    if (!room) return;

    const modal = document.getElementById('room-details-modal');
    const heroImg = document.getElementById('room-modal-hero');
    const thumbsWrap = document.getElementById('room-modal-thumbs');

    document.getElementById('room-modal-badge').textContent = room.badge;
    document.getElementById('room-modal-title').textContent = room.name;
    document.getElementById('room-modal-desc').textContent = room.shortDesc;

    // Include any admin-customized rate note from localStorage
    const adminOverrides = JSON.parse(localStorage.getItem('hn_admin_room_notes') || '{}');
    document.getElementById('room-modal-rate').textContent =
      adminOverrides[room.id] || room.editableRateNote;

    if (room.photos.length) {
      heroImg.src = room.photos[0].src;
      heroImg.alt = room.photos[0].alt;
      thumbsWrap.innerHTML = room.photos
        .map(
          (p, i) => `
          <button type="button" class="room-thumb-btn ${i === 0 ? 'is-active' : ''}" data-src="${p.src}" data-alt="${p.alt}">
            <img src="${p.src}" alt="${p.alt}" loading="lazy">
          </button>`
        )
        .join('');

      thumbsWrap.querySelectorAll('.room-thumb-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          heroImg.src = btn.getAttribute('data-src');
          heroImg.alt = btn.getAttribute('data-alt');
          thumbsWrap.querySelectorAll('.room-thumb-btn').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
        });
      });
    }

    document.getElementById('room-modal-specs').innerHTML = `
      <div class="highlight-pill">
        <span class="highlight-pill__value" style="font-size:1.25rem;">${room.capacity}</span>
        <span class="highlight-pill__label">Max Occupancy</span>
      </div>
      <div class="highlight-pill">
        <span class="highlight-pill__value" style="font-size:1.25rem;">${room.bedType}</span>
        <span class="highlight-pill__label">Bed Configuration</span>
      </div>
      <div class="highlight-pill">
        <span class="highlight-pill__value" style="font-size:1.1rem;">${room.size.includes('Editable') ? 'On Inquiry' : room.size}</span>
        <span class="highlight-pill__label">Room Area</span>
      </div>
    `;

    document.getElementById('room-modal-amenities').innerHTML = room.amenities
      .map((item) => `<span class="amenity-chip">${item}</span>`)
      .join('');

    document.getElementById('room-modal-book-btn').onclick = () => {
      modal.classList.remove('is-open');
      if (window.HotelNilwalaBooking) {
        window.HotelNilwalaBooking.openModal({ roomType: room.name });
      }
    };

    modal.classList.add('is-open');
  }

  function initRoomDetailButtons() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-room-details]');
      if (!btn) return;
      e.preventDefault();
      openRoomDetails(btn.getAttribute('data-room-details'));
    });

    // Apply any saved admin notes to room cards
    const adminOverrides = JSON.parse(localStorage.getItem('hn_admin_room_notes') || '{}');
    document.querySelectorAll('[data-room-rate-note]').forEach((el) => {
      const id = el.getAttribute('data-room-rate-note');
      if (adminOverrides[id]) {
        el.textContent = adminOverrides[id];
      }
    });
  }

  function initEscapeKey() {
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      document.querySelectorAll('.modal-backdrop.is-open').forEach((m) => m.classList.remove('is-open'));
      const chat = document.querySelector('.chatbot-window.is-open');
      if (chat) chat.classList.remove('is-open');
    });
  }

  function syncSeasonalSnow() {
    const existing = document.getElementById('hn-snow-layer');
    const setting = localStorage.getItem('hn_admin_snow_enabled');
    const isDecember = new Date().getMonth() === 11;
    const enabled = setting === null ? isDecember : setting === 'true';

    if (!enabled || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (existing) existing.remove();
      return;
    }

    if (existing) return;
    const layer = document.createElement('div');
    layer.id = 'hn-snow-layer';
    layer.className = 'hn-snow-layer';
    layer.setAttribute('aria-hidden', 'true');

    const flakes = 34;
    for (let i = 0; i < flakes; i++) {
      const flake = document.createElement('span');
      flake.className = 'hn-snowflake';
      flake.textContent = i % 3 === 0 ? '❄' : '•';
      flake.style.left = `${(i * 2.9 + Math.random() * 4) % 100}%`;
      flake.style.fontSize = `${10 + (i % 4) * 4}px`;
      flake.style.opacity = `${0.55 + (i % 5) * 0.09}`;
      flake.style.animationDuration = `${7 + (i % 6) * 2.1}s`;
      flake.style.animationDelay = `${-(i % 7) * 1.4}s`;
      flake.style.setProperty('--snow-drift', `${(i % 2 === 0 ? 1 : -1) * (15 + (i % 4) * 10)}px`);
      layer.appendChild(flake);
    }

    document.body.appendChild(layer);
  }

  function refreshDynamicSections() {
    const savedRooms = localStorage.getItem('hn_admin_rooms');
    const rooms = savedRooms ? JSON.parse(savedRooms) : DATA.rooms;

    const homeRooms = document.getElementById('home-featured-rooms');
    const pageRooms = document.getElementById('rooms-page-grid');
    const roomMarkup = (r) => {
      const mainPhoto = (r.photos && r.photos[0]) || { src: 'assets/images/property/pool-river-view.jpg', alt: r.name };
      return `
        <article class="room-card">
          <div class="room-card__media">
            <img src="${mainPhoto.src}" alt="${mainPhoto.alt || r.name}" loading="lazy">
            <span class="room-card__badge">${r.badge || 'Hotel Nilwala'}</span>
            <span class="room-card__photo-count">${r.capacity}</span>
          </div>
          <div class="room-card__body">
            <h3 class="room-card__title">${r.name}</h3>
            <div class="room-card__specs">
              <span>${r.bedType}</span>
              <span>•</span>
              <span>${r.views || 'River / Garden View'}</span>
              <span>•</span>
              <span>${r.smoking || 'Non-smoking'}</span>
            </div>
            <p class="room-card__desc">${r.shortDesc}</p>
            <div class="amenity-chips">
              ${(r.amenities || []).slice(0, 5).map((a) => `<span class="amenity-chip">${a}</span>`).join('')}
            </div>
            <div class="room-card__footer">
              <span class="room-card__rate-note">${r.editableRateNote || 'Request current rates'}</span>
              <div class="room-card__actions">
                <button type="button" class="btn btn--outline btn--sm" data-room-details="${r.id}">Room Details</button>
                <button type="button" class="btn btn--primary btn--sm" data-open-booking data-room-type="${r.name}">Inquire Now</button>
              </div>
            </div>
          </div>
        </article>`;
    };

    if (homeRooms && savedRooms) homeRooms.innerHTML = rooms.map(roomMarkup).join('');
    if (pageRooms && savedRooms) pageRooms.innerHTML = rooms.map(roomMarkup).join('');

    const savedAttractions = localStorage.getItem('hn_admin_attractions');
    const attrGrid = document.getElementById('attractions-page-grid');
    if (attrGrid && savedAttractions) {
      const list = JSON.parse(savedAttractions);
      attrGrid.innerHTML = list
        .map(
          (a) => `
          <article class="attraction-card">
            ${
              a.image
                ? `<div class="attraction-card__media"><img src="${a.image}" alt="${a.alt || a.name}" loading="lazy"><span class="attraction-card__distance">${a.distance}</span></div>`
                : `<div class="attraction-card__landmark-visual"><span class="attraction-card__distance">${a.distance}</span><strong>${a.category}</strong></div>`
            }
            <div class="attraction-card__body">
              <span class="attraction-card__category">${a.category}</span>
              <h3 class="attraction-card__title">${a.name}</h3>
              <p class="attraction-card__desc">${a.desc}</p>
              <button type="button" class="btn btn--outline btn--sm" data-open-booking data-inquiry-note="Inquiry about ${a.name}">Arrange Excursion</button>
            </div>
          </article>`
        )
        .join('');
    }

    const galleryGrid = document.getElementById('hotel-gallery-grid');
    if (galleryGrid) {
      const gallery = JSON.parse(localStorage.getItem('hn_admin_gallery') || JSON.stringify(DATA.gallery || []));
      galleryGrid.innerHTML = gallery
        .map(
          (g) => `
          <figure class="media-frame media-frame--tall">
            <img src="${g.src}" alt="${g.caption}" loading="lazy">
            <figcaption class="media-badge"><strong>${g.caption}</strong></figcaption>
          </figure>`
        )
        .join('');
    }
  }

  window.HotelNilwalaUI = {
    refreshDynamicSections,
    syncSnow: syncSeasonalSnow
  };

  document.addEventListener('DOMContentLoaded', () => {
    initStickyHeader();
    initMobileNav();
    initScrollReveal();
    initHeroParallax();
    initRoomGallerySwitchers();
    initRoomDetailButtons();
    initEscapeKey();
    refreshDynamicSections();
    syncSeasonalSnow();
  });
})();
