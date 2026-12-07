/**
 * HOTEL NILWALA — GUEST REVIEW & ADMIN MODERATION SYSTEM
 * - Never generates fake testimonials or fabricated ratings.
 * - Stores visitor reviews persistently in IndexedDB (with localStorage mirror
 *   and optional remote REST endpoint support in js/data.js).
 * - Includes spam protection (honeypot + randomized math challenge + rate cooldown).
 * - Requires administrator approval before any submitted review goes public.
 */
(function () {
  const DATA = window.HOTEL_NILWALA_DATA;
  const DB_NAME = 'hotel_nilwala_reviews_db';
  const STORE_NAME = 'reviews';
  const LS_KEY = 'hn_reviews_store_v1';
  let expectedMathAnswer = 7;

  function openDatabase() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function readAllReviews() {
    try {
      const db = await openDatabase();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
    } catch (_e) {
      return JSON.parse(localStorage.getItem(LS_KEY) || '[]');
    }
  }

  async function saveReviewRecord(record) {
    try {
      const db = await openDatabase();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(record);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (_e) {
      // Fallback handled below
    }
    const mirror = JSON.parse(localStorage.getItem(LS_KEY) || '[]').filter((r) => r.id !== record.id);
    mirror.push(record);
    localStorage.setItem(LS_KEY, JSON.stringify(mirror));
  }

  async function deleteReviewRecord(id) {
    try {
      const db = await openDatabase();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (_e) {
      // Fallback handled below
    }
    const mirror = JSON.parse(localStorage.getItem(LS_KEY) || '[]').filter((r) => r.id !== id);
    localStorage.setItem(LS_KEY, JSON.stringify(mirror));
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function refreshMathChallenge() {
    const labelEl = document.getElementById('review-spam-question');
    if (!labelEl) return;
    const a = Math.floor(Math.random() * 7) + 2;
    const b = Math.floor(Math.random() * 6) + 1;
    expectedMathAnswer = a + b;
    labelEl.textContent = `Spam Protection: What is ${a} + ${b}? *`;
  }

  async function renderPublishedReviews() {
    const container = document.getElementById('published-reviews-list');
    if (!container) return;

    const all = await readAllReviews();
    const approved = all
      .filter((r) => r.status === 'approved')
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    if (!approved.length) {
      container.innerHTML = `
        <div class="empty-reviews-notice">
          <strong>No direct website reviews published yet.</strong>
          <p style="margin-top:0.35rem; font-size:0.9rem;">We never publish fabricated testimonials. Verified guest ratings on Booking.com (8.8/10 across 32 reviews) and Agoda (8.5/10 across 37 reviews) are shown alongside our guest submission form — share your genuine stay experience with us!</p>
        </div>
      `;
      return;
    }

    container.innerHTML = approved
      .map((r) => {
        const stars = '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating);
        const dateStr = new Date(r.createdAt).toLocaleDateString();
        return `
          <article class="review-card">
            <div class="review-card__top">
              <div>
                <h4 style="font-family:var(--font-display); font-size:1.3rem; color:var(--navy-900);">${escapeHtml(r.title)}</h4>
                <div style="font-size:0.84rem; color:var(--text-muted);">${escapeHtml(r.guestName)} · ${dateStr} · Verified by Hotel Admin</div>
              </div>
              <div class="review-card__stars" aria-label="${r.rating} out of 5 stars">${stars}</div>
            </div>
            <p style="font-size:0.95rem; color:var(--text-main);">${escapeHtml(r.experience)}</p>
          </article>
        `;
      })
      .join('');
  }

  function initStarPicker() {
    const picker = document.getElementById('review-star-picker');
    const hiddenInput = document.getElementById('review-rating-value');
    if (!picker || !hiddenInput) return;

    const buttons = picker.querySelectorAll('.star-btn');
    const paint = (val) => {
      buttons.forEach((b) => {
        const score = Number(b.getAttribute('data-star'));
        b.classList.toggle('is-selected', score <= val);
      });
    };

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = Number(btn.getAttribute('data-star'));
        hiddenInput.value = String(val);
        paint(val);
      });
    });

    paint(Number(hiddenInput.value || 5));
  }

  function initReviewForm() {
    const form = document.getElementById('guest-review-form');
    if (!form) return;

    refreshMathChallenge();
    initStarPicker();

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const statusEl = document.getElementById('review-form-status');
      statusEl.innerHTML = '';

      // 1. Honeypot anti-spam check
      if (form.elements.websiteUrl && form.elements.websiteUrl.value.trim() !== '') {
        statusEl.innerHTML = '<div class="form-status-msg form-status-msg--error">Submission rejected by spam filter.</div>';
        return;
      }

      // 2. Cooldown check (prevent rapid duplicate submissions)
      const lastSubmit = Number(localStorage.getItem('hn_last_review_ts') || 0);
      if (Date.now() - lastSubmit < 30000) {
        statusEl.innerHTML = '<div class="form-status-msg form-status-msg--error">Please wait 30 seconds between review submissions.</div>';
        return;
      }

      const guestName = form.elements.guestName.value.trim();
      const email = form.elements.email.value.trim();
      const rating = Number(form.elements.rating.value);
      const title = form.elements.title.value.trim();
      const experience = form.elements.experience.value.trim();
      const spamAnswer = Number(form.elements.spamCheck.value.trim());

      if (!guestName || !email || !title || experience.length < 12) {
        statusEl.innerHTML =
          '<div class="form-status-msg form-status-msg--error">Please enter your name, valid email, review title, and at least 12 characters sharing your experience.</div>';
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        statusEl.innerHTML = '<div class="form-status-msg form-status-msg--error">Please enter a valid email address.</div>';
        return;
      }

      if (spamAnswer !== expectedMathAnswer) {
        statusEl.innerHTML = '<div class="form-status-msg form-status-msg--error">Verification answer is incorrect. Please try again.</div>';
        refreshMathChallenge();
        return;
      }

      const record = {
        id: 'rev_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
        guestName,
        email,
        rating: Math.min(5, Math.max(1, rating)),
        title,
        experience,
        status: 'pending',
        createdAt: new Date().toISOString()
      };

      await saveReviewRecord(record);
      localStorage.setItem('hn_last_review_ts', String(Date.now()));

      if (DATA.config.reviewsEndpoint) {
        try {
          await fetch(DATA.config.reviewsEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(record)
          });
        } catch (_err) {
          // Local IndexedDB moderation queue keeps the record safely
        }
      }

      form.reset();
      document.getElementById('review-rating-value').value = '5';
      initStarPicker();
      refreshMathChallenge();

      statusEl.innerHTML = `
        <div class="form-status-msg form-status-msg--success">
          Thank you, ${escapeHtml(guestName)}! Your review has been stored in our moderation queue and will appear publicly once approved by a Hotel Nilwala administrator.
        </div>
      `;
    });
  }

  /**
   * Administrator Moderation & Editable Room Notes Modal
   */
  function ensureAdminModal() {
    if (document.getElementById('hn-admin-modal')) return;

    const modal = document.createElement('div');
    modal.id = 'hn-admin-modal';
    modal.className = 'modal-backdrop';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'admin-modal-title');

    modal.innerHTML = `
      <div class="modal-dialog">
        <div class="modal-header">
          <div>
            <span class="eyebrow">Administrator Console</span>
            <h2 class="modal-title" id="admin-modal-title">Review Moderation & Room Notes</h2>
          </div>
          <button type="button" class="modal-close" data-close-admin aria-label="Close admin panel">&times;</button>
        </div>

        <div id="hn-admin-auth-view">
          <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Enter the hotel administrator passcode to moderate submitted guest reviews and update editable room rate notes.
            <br><small>(Configured in <code>js/data.js</code>; replace with server authentication in production.)</small>
          </p>
          <form id="hn-admin-login-form" style="display:flex; flex-wrap:wrap; gap:0.75rem;">
            <input type="password" class="form-control" id="hn-admin-pass" placeholder="Enter administrator passcode" style="flex:1; min-width:220px;" required>
            <button type="submit" class="btn btn--navy">Unlock Admin Panel</button>
          </form>
          <div id="hn-admin-auth-msg"></div>
        </div>

        <div id="hn-admin-workspace" style="display:none;">
          <h3 style="font-family:var(--font-display); font-size:1.35rem; margin-bottom:0.75rem;">Submitted Reviews Queue</h3>
          <div id="hn-admin-reviews-queue" style="display:grid; gap:0.85rem; margin-bottom:2rem;"></div>

          <h3 style="font-family:var(--font-display); font-size:1.35rem; margin-bottom:0.65rem;">Editable Room Information (Unverified Specs / Rates)</h3>
          <div id="hn-admin-room-editor" style="display:grid; gap:0.85rem;"></div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('[data-close-admin]')) {
        modal.classList.remove('is-open');
      }
    });

    modal.querySelector('#hn-admin-login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const val = document.getElementById('hn-admin-pass').value;
      const msg = document.getElementById('hn-admin-auth-msg');
      if (val !== DATA.config.adminPasscode) {
        msg.innerHTML = '<div class="form-status-msg form-status-msg--error">Incorrect passcode.</div>';
        return;
      }
      msg.innerHTML = '';
      document.getElementById('hn-admin-auth-view').style.display = 'none';
      document.getElementById('hn-admin-workspace').style.display = 'block';
      await renderAdminQueue();
      renderAdminRoomEditor();
    });
  }

  async function renderAdminQueue() {
    const queue = document.getElementById('hn-admin-reviews-queue');
    if (!queue) return;
    const all = await readAllReviews();

    if (!all.length) {
      queue.innerHTML = '<p style="color:var(--text-muted); font-size:0.9rem;">No guest reviews have been submitted in this browser database yet.</p>';
      return;
    }

    queue.innerHTML = all
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(
        (r) => `
        <div class="review-card" style="padding:1rem;">
          <div style="display:flex; justify-content:space-between; gap:1rem; flex-wrap:wrap; margin-bottom:0.45rem;">
            <div>
              <strong>${escapeHtml(r.title)}</strong> (${r.rating}/5 ★) —
              <span style="text-transform:uppercase; font-size:0.75rem; font-weight:700; color:${r.status === 'approved' ? '#15803d' : '#b45309'};">${r.status}</span>
              <div style="font-size:0.8rem; color:var(--text-muted);">${escapeHtml(r.guestName)} · ${escapeHtml(r.email)}</div>
            </div>
            <div style="display:flex; gap:0.45rem; align-items:center;">
              ${r.status !== 'approved' ? `<button type="button" class="btn btn--primary btn--sm" data-approve-review="${r.id}">Approve</button>` : ''}
              <button type="button" class="btn btn--outline btn--sm" data-delete-review="${r.id}">Delete</button>
            </div>
          </div>
          <p style="font-size:0.88rem; color:var(--text-main);">${escapeHtml(r.experience)}</p>
        </div>`
      )
      .join('');

    queue.querySelectorAll('[data-approve-review]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-approve-review');
        const target = all.find((x) => x.id === id);
        if (!target) return;
        target.status = 'approved';
        await saveReviewRecord(target);
        await renderAdminQueue();
        await renderPublishedReviews();
      });
    });

    queue.querySelectorAll('[data-delete-review]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await deleteReviewRecord(btn.getAttribute('data-delete-review'));
        await renderAdminQueue();
        await renderPublishedReviews();
      });
    });
  }

  function renderAdminRoomEditor() {
    const editor = document.getElementById('hn-admin-room-editor');
    if (!editor) return;
    const saved = JSON.parse(localStorage.getItem('hn_admin_room_notes') || '{}');

    editor.innerHTML = DATA.rooms
      .map(
        (room) => `
        <div style="background:var(--sky-50); padding:1rem; border-radius:12px; border:1px solid var(--border-light);">
          <label class="form-label" for="admin-note-${room.id}">${room.name} — Rate / Availability Note</label>
          <div style="display:flex; gap:0.6rem; flex-wrap:wrap;">
            <input class="form-control" id="admin-note-${room.id}" value="${escapeHtml(saved[room.id] || room.editableRateNote)}" style="flex:1; min-width:220px;">
            <button type="button" class="btn btn--navy btn--sm" data-save-room-note="${room.id}">Save Note</button>
          </div>
        </div>`
      )
      .join('');

    editor.querySelectorAll('[data-save-room-note]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-save-room-note');
        const input = document.getElementById(`admin-note-${id}`);
        const notes = JSON.parse(localStorage.getItem('hn_admin_room_notes') || '{}');
        notes[id] = input.value.trim();
        localStorage.setItem('hn_admin_room_notes', JSON.stringify(notes));
        document.querySelectorAll(`[data-room-rate-note="${id}"]`).forEach((el) => {
          el.textContent = notes[id];
        });
        btn.textContent = 'Saved';
        setTimeout(() => {
          btn.textContent = 'Save Note';
        }, 1600);
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderPublishedReviews();
    initReviewForm();
  });
})();
