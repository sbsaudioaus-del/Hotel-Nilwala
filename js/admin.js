/**
 * HOTEL NILWALA — ADMINISTRATOR PANEL
 * Credentials: Username = HotelNilwala2026, Password = Hotelnilwala@2026 (configured in js/data.js)
 * Features:
 *  - Rooms: Add, Edit, Remove room categories (name, description, specs, image, rate note)
 *  - Nearby Attractions: Add, Remove attractions
 *  - Gallery: Add images (URL or local file upload) & Remove images
 *  - Seasonal Effect: Toggle December Snowfall (falls from top to bottom)
 *  - Guest Reviews: Approve / Delete submitted reviews
 */
(function () {
  const DATA = window.HOTEL_NILWALA_DATA;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getRooms() {
    const saved = localStorage.getItem('hn_admin_rooms');
    return saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(DATA.rooms));
  }

  function saveRooms(rooms) {
    localStorage.setItem('hn_admin_rooms', JSON.stringify(rooms));
    if (window.HotelNilwalaUI && window.HotelNilwalaUI.refreshDynamicSections) {
      window.HotelNilwalaUI.refreshDynamicSections();
    }
  }

  function getAttractions() {
    const saved = localStorage.getItem('hn_admin_attractions');
    return saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(DATA.nearbyAttractions));
  }

  function saveAttractions(list) {
    localStorage.setItem('hn_admin_attractions', JSON.stringify(list));
    if (window.HotelNilwalaUI && window.HotelNilwalaUI.refreshDynamicSections) {
      window.HotelNilwalaUI.refreshDynamicSections();
    }
  }

  function getGallery() {
    const saved = localStorage.getItem('hn_admin_gallery');
    return saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(DATA.gallery || []));
  }

  function saveGallery(list) {
    localStorage.setItem('hn_admin_gallery', JSON.stringify(list));
    if (window.HotelNilwalaUI && window.HotelNilwalaUI.refreshDynamicSections) {
      window.HotelNilwalaUI.refreshDynamicSections();
    }
  }

  function ensureAdminModal() {
    if (document.getElementById('hn-admin-modal')) return;

    const modal = document.createElement('div');
    modal.id = 'hn-admin-modal';
    modal.className = 'modal-backdrop';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'admin-modal-title');

    modal.innerHTML = `
      <div class="modal-dialog" style="width:min(900px, 100%);">
        <div class="modal-header">
          <div>
            <span class="eyebrow">Hotel Nilwala Management</span>
            <h2 class="modal-title" id="admin-modal-title">Administrator Control Panel</h2>
          </div>
          <button type="button" class="modal-close" data-close-admin aria-label="Close admin panel">&times;</button>
        </div>

        <div id="hn-admin-auth-view">
          <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Sign in with your Hotel Nilwala administrator credentials to manage rooms, gallery photos, nearby attractions, December seasonal effects, and guest reviews.
          </p>
          <form id="hn-admin-login-form" class="form-grid" style="max-width:520px;">
            <div class="form-group--full">
              <label class="form-label" for="hn-admin-user">Username *</label>
              <input type="text" class="form-control" id="hn-admin-user" placeholder="Enter username" required autocomplete="username">
            </div>
            <div class="form-group--full">
              <label class="form-label" for="hn-admin-pass">Password *</label>
              <input type="password" class="form-control" id="hn-admin-pass" placeholder="Enter password" required autocomplete="current-password">
            </div>
            <div class="form-group--full">
              <button type="submit" class="btn btn--navy">Sign In to Admin Panel</button>
            </div>
          </form>
          <div id="hn-admin-auth-msg"></div>
        </div>

        <div id="hn-admin-workspace" style="display:none;">
          <div id="hn-admin-tabs" style="display:flex; flex-wrap:wrap; gap:0.5rem; margin-bottom:1.5rem; padding-bottom:1rem; border-bottom:1px solid var(--border-light);">
            <button type="button" class="btn btn--primary btn--sm" data-admin-tab="rooms">Rooms</button>
            <button type="button" class="btn btn--outline btn--sm" data-admin-tab="attractions">Nearby Attractions</button>
            <button type="button" class="btn btn--outline btn--sm" data-admin-tab="gallery">Gallery</button>
            <button type="button" class="btn btn--outline btn--sm" data-admin-tab="seasonal">December Snow</button>
            <button type="button" class="btn btn--outline btn--sm" data-admin-tab="reviews">Guest Reviews</button>
          </div>

          <div id="hn-tab-rooms" class="hn-admin-tab-pane"></div>
          <div id="hn-tab-attractions" class="hn-admin-tab-pane" style="display:none;"></div>
          <div id="hn-tab-gallery" class="hn-admin-tab-pane" style="display:none;"></div>
          <div id="hn-tab-seasonal" class="hn-admin-tab-pane" style="display:none;"></div>
          <div id="hn-tab-reviews" class="hn-admin-tab-pane" style="display:none;"></div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('[data-close-admin]')) {
        modal.classList.remove('is-open');
      }
    });

    modal.querySelector('#hn-admin-login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const user = document.getElementById('hn-admin-user').value.trim();
      const pass = document.getElementById('hn-admin-pass').value;
      const msg = document.getElementById('hn-admin-auth-msg');

      if (user !== DATA.config.adminUsername || pass !== DATA.config.adminPasscode) {
        msg.innerHTML = '<div class="form-status-msg form-status-msg--error">Invalid username or password.</div>';
        return;
      }

      msg.innerHTML = '';
      document.getElementById('hn-admin-auth-view').style.display = 'none';
      document.getElementById('hn-admin-workspace').style.display = 'block';
      renderAllAdminTabs();
    });

    modal.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-admin-tab');
        modal.querySelectorAll('[data-admin-tab]').forEach((b) => {
          b.className = b === btn ? 'btn btn--primary btn--sm' : 'btn btn--outline btn--sm';
        });
        modal.querySelectorAll('.hn-admin-tab-pane').forEach((pane) => {
          pane.style.display = pane.id === `hn-tab-${target}` ? 'block' : 'none';
        });
      });
    });
  }

  function renderRoomsTab() {
    const pane = document.getElementById('hn-tab-rooms');
    const rooms = getRooms();

    pane.innerHTML = `
      <h3 style="font-family:var(--font-display); font-size:1.4rem; margin-bottom:0.85rem;">Manage Room Categories</h3>
      <div style="display:grid; gap:1rem; margin-bottom:1.75rem;">
        ${rooms
          .map(
            (r, idx) => `
          <div style="background:var(--sky-50); border:1px solid var(--border-light); border-radius:14px; padding:1.1rem;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.75rem; margin-bottom:0.75rem; flex-wrap:wrap;">
              <strong style="color:var(--navy-900);">${escapeHtml(r.name)}</strong>
              <button type="button" class="btn btn--outline btn--sm" data-remove-room="${idx}" style="color:#b91c1c; border-color:#fecaca;">Remove</button>
            </div>
            <div class="form-grid">
              <div>
                <label class="form-label">Room Name</label>
                <input class="form-control" data-room-field="${idx}:name" value="${escapeHtml(r.name)}">
              </div>
              <div>
                <label class="form-label">Capacity &amp; Bed</label>
                <input class="form-control" data-room-field="${idx}:bedType" value="${escapeHtml(r.bedType)}">
              </div>
              <div>
                <label class="form-label">Primary Image Path / URL</label>
                <input class="form-control" data-room-field="${idx}:photo0" value="${escapeHtml((r.photos && r.photos[0] && r.photos[0].src) || '')}">
              </div>
              <div>
                <label class="form-label">Rate / Availability Note</label>
                <input class="form-control" data-room-field="${idx}:editableRateNote" value="${escapeHtml(r.editableRateNote || '')}">
              </div>
              <div class="form-group--full">
                <label class="form-label">Description</label>
                <textarea class="form-control" style="min-height:70px;" data-room-field="${idx}:shortDesc">${escapeHtml(r.shortDesc)}</textarea>
              </div>
            </div>
            <div style="margin-top:0.75rem; text-align:right;">
              <button type="button" class="btn btn--navy btn--sm" data-save-room="${idx}">Save Changes</button>
            </div>
          </div>`
          )
          .join('')}
      </div>

      <h3 style="font-family:var(--font-display); font-size:1.35rem; margin-bottom:0.75rem;">Add New Room Category</h3>
      <form id="hn-add-room-form" class="form-grid" style="background:var(--white); border:1px solid var(--border-light); padding:1.1rem; border-radius:14px;">
        <div>
          <label class="form-label">Room Category Name *</label>
          <input class="form-control" name="name" placeholder="e.g., River View Family Suite" required>
        </div>
        <div>
          <label class="form-label">Bed Type *</label>
          <input class="form-control" name="bedType" placeholder="e.g., 2 Queen Beds" required>
        </div>
        <div>
          <label class="form-label">Capacity *</label>
          <input class="form-control" name="capacity" placeholder="e.g., 4 Adults" required>
        </div>
        <div>
          <label class="form-label">Image Path / URL *</label>
          <input class="form-control" name="image" value="assets/images/rooms/deluxe/deluxe-room-bed-desk.jpg" required>
        </div>
        <div class="form-group--full">
          <label class="form-label">Description *</label>
          <textarea class="form-control" name="shortDesc" style="min-height:70px;" placeholder="Describe the room..." required></textarea>
        </div>
        <div class="form-group--full">
          <button type="submit" class="btn btn--primary btn--sm">Add Room Category</button>
        </div>
      </form>
    `;

    pane.querySelectorAll('[data-save-room]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-save-room'));
        const list = getRooms();
        const item = list[idx];
        if (!item) return;

        item.name = pane.querySelector(`[data-room-field="${idx}:name"]`).value.trim() || item.name;
        item.bedType = pane.querySelector(`[data-room-field="${idx}:bedType"]`).value.trim() || item.bedType;
        item.editableRateNote = pane.querySelector(`[data-room-field="${idx}:editableRateNote"]`).value.trim();
        item.shortDesc = pane.querySelector(`[data-room-field="${idx}:shortDesc"]`).value.trim() || item.shortDesc;

        const newPhoto = pane.querySelector(`[data-room-field="${idx}:photo0"]`).value.trim();
        if (newPhoto) {
          if (!item.photos || !item.photos.length) item.photos = [{ src: newPhoto, alt: item.name }];
          else item.photos[0].src = newPhoto;
        }

        saveRooms(list);
        btn.textContent = 'Saved!';
        setTimeout(() => renderRoomsTab(), 900);
      });
    });

    pane.querySelectorAll('[data-remove-room]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-remove-room'));
        const list = getRooms();
        list.splice(idx, 1);
        saveRooms(list);
        renderRoomsTab();
      });
    });

    pane.querySelector('#hn-add-room-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target;
      const list = getRooms();
      list.push({
        id: 'room-' + Date.now(),
        name: f.name.value.trim(),
        badge: 'Hotel Nilwala',
        size: 'Confirmed upon inquiry',
        capacity: f.capacity.value.trim(),
        bedType: f.bedType.value.trim(),
        views: 'River / Garden View',
        smoking: 'Non-smoking',
        shortDesc: f.shortDesc.value.trim(),
        editableRateNote: 'Request current rates & availability',
        amenities: ['Air Conditioning', 'Private Bathroom', 'Non-Smoking'],
        photos: [{ src: f.image.value.trim(), alt: f.name.value.trim() }]
      });
      saveRooms(list);
      renderRoomsTab();
    });
  }

  function renderAttractionsTab() {
    const pane = document.getElementById('hn-tab-attractions');
    const items = getAttractions();

    pane.innerHTML = `
      <h3 style="font-family:var(--font-display); font-size:1.4rem; margin-bottom:0.85rem;">Manage Nearby Attractions</h3>
      <div style="display:grid; gap:0.75rem; margin-bottom:1.5rem;">
        ${items
          .map(
            (a, idx) => `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:1rem; background:var(--sky-50); border:1px solid var(--border-light); border-radius:12px; padding:0.85rem 1rem;">
            <div>
              <strong>${escapeHtml(a.name)}</strong> <span style="font-size:0.82rem; color:var(--ocean-700);">(${escapeHtml(a.distance)})</span>
              <div style="font-size:0.84rem; color:var(--text-muted);">${escapeHtml(a.category)}</div>
            </div>
            <button type="button" class="btn btn--outline btn--sm" data-remove-attraction="${idx}" style="color:#b91c1c; border-color:#fecaca;">Remove</button>
          </div>`
          )
          .join('')}
      </div>

      <h3 style="font-family:var(--font-display); font-size:1.35rem; margin-bottom:0.75rem;">Add Nearby Attraction</h3>
      <form id="hn-add-attraction-form" class="form-grid" style="background:var(--white); border:1px solid var(--border-light); padding:1.1rem; border-radius:14px;">
        <div>
          <label class="form-label">Attraction Name *</label>
          <input class="form-control" name="name" placeholder="e.g., Bentota River Mangrove Safari" required>
        </div>
        <div>
          <label class="form-label">Category *</label>
          <input class="form-control" name="category" placeholder="e.g., Boat Safari / Heritage" required>
        </div>
        <div>
          <label class="form-label">Distance from Hotel *</label>
          <input class="form-control" name="distance" placeholder="e.g., 2.5 km" required>
        </div>
        <div>
          <label class="form-label">Image URL (optional)</label>
          <input class="form-control" name="image" placeholder="assets/images/property/sunset-river-boat.jpg">
        </div>
        <div class="form-group--full">
          <label class="form-label">Short Description *</label>
          <textarea class="form-control" name="desc" style="min-height:68px;" required></textarea>
        </div>
        <div class="form-group--full">
          <button type="submit" class="btn btn--primary btn--sm">Add Attraction</button>
        </div>
      </form>
    `;

    pane.querySelectorAll('[data-remove-attraction]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-remove-attraction'));
        const list = getAttractions();
        list.splice(idx, 1);
        saveAttractions(list);
        renderAttractionsTab();
      });
    });

    pane.querySelector('#hn-add-attraction-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target;
      const list = getAttractions();
      list.push({
        name: f.name.value.trim(),
        category: f.category.value.trim(),
        distance: f.distance.value.trim(),
        image: f.image.value.trim() || null,
        alt: f.name.value.trim(),
        desc: f.desc.value.trim()
      });
      saveAttractions(list);
      renderAttractionsTab();
    });
  }

  function renderGalleryTab() {
    const pane = document.getElementById('hn-tab-gallery');
    const items = getGallery();

    pane.innerHTML = `
      <h3 style="font-family:var(--font-display); font-size:1.4rem; margin-bottom:0.85rem;">Manage Gallery Images</h3>
      <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(170px, 1fr)); gap:0.85rem; margin-bottom:1.5rem;">
        ${items
          .map(
            (g, idx) => `
          <div style="border:1px solid var(--border-light); border-radius:12px; overflow:hidden; background:var(--sky-50);">
            <img src="${escapeHtml(g.src)}" alt="${escapeHtml(g.caption)}" style="width:100%; height:110px; object-fit:cover;">
            <div style="padding:0.6rem; font-size:0.8rem;">
              <div style="margin-bottom:0.45rem; color:var(--navy-900); font-weight:600;">${escapeHtml(g.caption)}</div>
              <button type="button" class="btn btn--outline btn--sm" data-remove-gallery="${idx}" style="width:100%; color:#b91c1c; border-color:#fecaca;">Remove</button>
            </div>
          </div>`
          )
          .join('')}
      </div>

      <h3 style="font-family:var(--font-display); font-size:1.35rem; margin-bottom:0.75rem;">Add Image to Gallery</h3>
      <form id="hn-add-gallery-form" class="form-grid" style="background:var(--white); border:1px solid var(--border-light); padding:1.1rem; border-radius:14px;">
        <div>
          <label class="form-label">Image URL or Path</label>
          <input class="form-control" name="src" id="hn-gallery-url" placeholder="assets/images/property/pool-river-view.jpg">
        </div>
        <div>
          <label class="form-label">Or Upload Local Image</label>
          <input class="form-control" type="file" id="hn-gallery-file" accept="image/*">
        </div>
        <div class="form-group--full">
          <label class="form-label">Caption *</label>
          <input class="form-control" name="caption" placeholder="e.g., Sunset over Hotel Nilwala riverfront" required>
        </div>
        <div class="form-group--full">
          <button type="submit" class="btn btn--primary btn--sm">Add to Gallery</button>
        </div>
      </form>
    `;

    pane.querySelectorAll('[data-remove-gallery]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-remove-gallery'));
        const list = getGallery();
        list.splice(idx, 1);
        saveGallery(list);
        renderGalleryTab();
      });
    });

    pane.querySelector('#hn-add-gallery-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target;
      const fileInput = document.getElementById('hn-gallery-file');
      const urlVal = document.getElementById('hn-gallery-url').value.trim();
      const caption = f.caption.value.trim();

      if (fileInput.files && fileInput.files[0]) {
        const reader = new FileReader();
        reader.onload = () => {
          const list = getGallery();
          list.push({ src: reader.result, caption });
          saveGallery(list);
          renderGalleryTab();
        };
        reader.readAsDataURL(fileInput.files[0]);
      } else if (urlVal) {
        const list = getGallery();
        list.push({ src: urlVal, caption });
        saveGallery(list);
        renderGalleryTab();
      }
    });
  }

  function renderSeasonalTab() {
    const pane = document.getElementById('hn-tab-seasonal');
    const currentSetting = localStorage.getItem('hn_admin_snow_enabled');
    const isDecember = new Date().getMonth() === 11;
    const active = currentSetting === null ? isDecember : currentSetting === 'true';

    pane.innerHTML = `
      <h3 style="font-family:var(--font-display); font-size:1.4rem; margin-bottom:0.65rem;">December Seasonal Snowfall Effect</h3>
      <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1.25rem;">
        When enabled, gentle snowflakes fall smoothly from the top of the screen as visitors browse and scroll down the website during the December festive season.
      </p>
      <div style="background:var(--sky-50); border:1px solid var(--border-light); border-radius:14px; padding:1.25rem; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:1rem;">
        <div>
          <strong>Current Status: <span style="color:${active ? '#15803d' : '#64748b'};">${active ? 'ENABLED (Snow Falling)' : 'DISABLED'}</span></strong>
          <div style="font-size:0.84rem; color:var(--text-muted);">Auto-activates in December unless manually overridden.</div>
        </div>
        <div style="display:flex; gap:0.65rem;">
          <button type="button" class="btn btn--primary btn--sm" id="hn-snow-on">Enable Snow</button>
          <button type="button" class="btn btn--outline btn--sm" id="hn-snow-off">Disable Snow</button>
        </div>
      </div>
    `;

    pane.querySelector('#hn-snow-on').addEventListener('click', () => {
      localStorage.setItem('hn_admin_snow_enabled', 'true');
      if (window.HotelNilwalaUI && window.HotelNilwalaUI.syncSnow) window.HotelNilwalaUI.syncSnow();
      renderSeasonalTab();
    });

    pane.querySelector('#hn-snow-off').addEventListener('click', () => {
      localStorage.setItem('hn_admin_snow_enabled', 'false');
      if (window.HotelNilwalaUI && window.HotelNilwalaUI.syncSnow) window.HotelNilwalaUI.syncSnow();
      renderSeasonalTab();
    });
  }

  function renderReviewsTab() {
    const pane = document.getElementById('hn-tab-reviews');
    const all = JSON.parse(localStorage.getItem('hn_reviews_store_v1') || '[]');
    if (!all.length) {
      pane.innerHTML = '<p style="color:var(--text-muted); font-size:0.92rem;">No guest reviews submitted yet.</p>';
      return;
    }

    pane.innerHTML = `
      <h3 style="font-family:var(--font-display); font-size:1.4rem; margin-bottom:0.85rem;">Moderate Guest Reviews</h3>
      <div style="display:grid; gap:0.85rem;">
        ${all
          .map(
            (r) => `
          <div class="review-card" style="padding:1rem;">
            <div style="display:flex; justify-content:space-between; gap:1rem; flex-wrap:wrap;">
              <div>
                <strong>${escapeHtml(r.title)}</strong> (${r.rating}/5 ★) —
                <span style="font-size:0.75rem; font-weight:700; text-transform:uppercase; color:${r.status === 'approved' ? '#15803d' : '#b45309'};">${r.status}</span>
                <div style="font-size:0.8rem; color:var(--text-muted);">${escapeHtml(r.guestName)} · ${escapeHtml(r.email)}</div>
              </div>
              <div style="display:flex; gap:0.45rem;">
                ${r.status !== 'approved' ? `<button type="button" class="btn btn--primary btn--sm" data-adm-approve="${r.id}">Approve</button>` : ''}
                <button type="button" class="btn btn--outline btn--sm" data-adm-del="${r.id}">Delete</button>
              </div>
            </div>
            <p style="font-size:0.88rem; margin-top:0.5rem;">${escapeHtml(r.experience)}</p>
          </div>`
          )
          .join('')}
      </div>
    `;

    pane.querySelectorAll('[data-adm-approve]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-adm-approve');
        const list = JSON.parse(localStorage.getItem('hn_reviews_store_v1') || '[]');
        const target = list.find((x) => x.id === id);
        if (target) target.status = 'approved';
        localStorage.setItem('hn_reviews_store_v1', JSON.stringify(list));
        renderReviewsTab();
      });
    });

    pane.querySelectorAll('[data-adm-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-adm-del');
        const list = JSON.parse(localStorage.getItem('hn_reviews_store_v1') || '[]').filter((x) => x.id !== id);
        localStorage.setItem('hn_reviews_store_v1', JSON.stringify(list));
        renderReviewsTab();
      });
    });
  }

  function renderAllAdminTabs() {
    renderRoomsTab();
    renderAttractionsTab();
    renderGalleryTab();
    renderSeasonalTab();
    renderReviewsTab();
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-open-admin]')) {
        ensureAdminModal();
        document.getElementById('hn-admin-modal').classList.add('is-open');
      }
    });
  });
})();
