/**
 * HOTEL NILWALA — BOOKING, WEDDING, & CONTACT INQUIRY SYSTEM
 * Handles floating booking window, hero quick-inquiry transfer,
 * dedicated room/wedding/contact forms, WhatsApp dispatch (0701708944),
 * and honest Email dispatch (mailto + optional configured backend).
 */
(function () {
  const DATA = window.HOTEL_NILWALA_DATA;

  function buildBookingModalMarkup() {
    if (document.getElementById('booking-inquiry-modal')) return;

    const modal = document.createElement('div');
    modal.id = 'booking-inquiry-modal';
    modal.className = 'modal-backdrop';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'booking-modal-title');

    const today = new Date().toISOString().split('T')[0];

    modal.innerHTML = `
      <div class="modal-dialog">
        <div class="modal-header">
          <div>
            <span class="eyebrow">Direct Inquiry · Est. 1992</span>
            <h2 class="modal-title" id="booking-modal-title">Booking & Stay Inquiry</h2>
            <p style="font-size:0.9rem; color:var(--text-muted);">Request current rates and room availability directly with Hotel Nilwala, Aluthgama.</p>
          </div>
          <button type="button" class="modal-close" data-close-booking aria-label="Close booking window">&times;</button>
        </div>

        <form id="modal-booking-form" class="hn-booking-form" novalidate>
          <div class="form-grid">
            <div>
              <label class="form-label" for="bm-checkin">Check-in Date *</label>
              <input class="form-control" type="date" id="bm-checkin" name="checkin" min="${today}" required>
            </div>
            <div>
              <label class="form-label" for="bm-checkout">Check-out Date *</label>
              <input class="form-control" type="date" id="bm-checkout" name="checkout" min="${today}" required>
            </div>
            <div>
              <label class="form-label" for="bm-adults">Number of Adults *</label>
              <select class="form-control" id="bm-adults" name="adults" required>
                <option value="1">1 Adult</option>
                <option value="2" selected>2 Adults</option>
                <option value="3">3 Adults</option>
                <option value="4">4 Adults</option>
                <option value="5+">5+ Adults (Group)</option>
              </select>
            </div>
            <div>
              <label class="form-label" for="bm-children">Number of Children</label>
              <select class="form-control" id="bm-children" name="children">
                <option value="0" selected>0 Children</option>
                <option value="1">1 Child</option>
                <option value="2">2 Children</option>
                <option value="3+">3+ Children</option>
              </select>
            </div>
            <div class="form-group--full">
              <label class="form-label" for="bm-room">Preferred Room Type *</label>
              <select class="form-control" id="bm-room" name="roomType" required>
                <option value="Deluxe Double Room with Balcony and Sea View">Deluxe Double Room with Balcony and Sea View</option>
                <option value="Superior Double Room">Superior Double Room</option>
                <option value="Flexible / Recommend Best Available Option">Flexible / Recommend Best Available Option</option>
              </select>
            </div>
            <div>
              <label class="form-label" for="bm-name">Guest Name *</label>
              <input class="form-control" type="text" id="bm-name" name="guestName" placeholder="Your full name" required>
            </div>
            <div>
              <label class="form-label" for="bm-email">Email Address *</label>
              <input class="form-control" type="email" id="bm-email" name="email" placeholder="you@example.com" required>
            </div>
            <div class="form-group--full">
              <label class="form-label" for="bm-phone">Contact Number *</label>
              <input class="form-control" type="tel" id="bm-phone" name="phone" placeholder="+94 / International phone number" required>
            </div>
            <div class="form-group--full">
              <label class="form-label" for="bm-requests">Special Requests / Boat Safari or Transfer Notes</label>
              <textarea class="form-control" id="bm-requests" name="requests" placeholder="River view preference, airport shuttle request, boat safari arrangement, dietary notes..."></textarea>
            </div>
          </div>

          <div class="hn-form-feedback" aria-live="polite"></div>

          <div style="margin-top:1.25rem; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0.75rem;">
            <span style="font-size:0.8rem; color:var(--text-muted);">Check-in: 2:00 PM – 6:00 PM · Check-out: 11:00 AM – 11:30 AM</span>
            <button type="submit" class="btn btn--primary">Prepare Booking Inquiry</button>
          </div>
          <div class="hn-dispatch-container"></div>
        </form>
      </div>
    `;

    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('[data-close-booking]')) {
        modal.classList.remove('is-open');
      }
    });

    wireBookingForm(modal.querySelector('#modal-booking-form'));
  }

  function openBookingModal(prefill = {}) {
    buildBookingModalMarkup();
    const modal = document.getElementById('booking-inquiry-modal');
    const form = modal.querySelector('#modal-booking-form');

    if (prefill.checkin) form.elements.checkin.value = prefill.checkin;
    if (prefill.checkout) form.elements.checkout.value = prefill.checkout;
    if (prefill.adults) form.elements.adults.value = prefill.adults;
    if (prefill.children !== undefined) form.elements.children.value = prefill.children;
    if (prefill.roomType) {
      const opts = Array.from(form.elements.roomType.options);
      const match = opts.find((o) => o.value === prefill.roomType);
      if (match) form.elements.roomType.value = prefill.roomType;
    }
    if (prefill.requests) form.elements.requests.value = prefill.requests;

    modal.querySelector('.hn-form-feedback').innerHTML = '';
    modal.querySelector('.hn-dispatch-container').innerHTML = '';
    modal.classList.add('is-open');
  }

  function formatInquiryText(title, fields) {
    const lines = [`*${title} — Hotel Nilwala (Aluthgama)*`, '----------------------------------------'];
    fields.forEach(([label, val]) => {
      if (val !== undefined && val !== null && String(val).trim() !== '') {
        lines.push(`${label}: ${String(val).trim()}`);
      }
    });
    lines.push('----------------------------------------');
    lines.push('Kindly confirm current availability and rates.');
    return lines.join('\n');
  }

  async function renderDispatchOptions(container, subject, messageText) {
    const waUrl = `https://wa.me/${DATA.hotel.whatsapp.intl}?text=${encodeURIComponent(messageText)}`;
    const primaryEmail = DATA.hotel.emails[0];
    const ccEmail = DATA.hotel.emails[1];
    const mailtoUrl = `mailto:${primaryEmail}?cc=${encodeURIComponent(ccEmail)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(messageText)}`;

    let backendSentNote = '';
    if (DATA.config.emailEndpoint) {
      try {
        const res = await fetch(DATA.config.emailEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            to: DATA.hotel.emails,
            subject,
            message: messageText
          })
        });
        if (res.ok) {
          backendSentNote =
            '<div class="form-status-msg form-status-msg--success">Your email inquiry has been submitted through the configured email service to both hotel email addresses.</div>';
        } else {
          backendSentNote =
            '<div class="form-status-msg form-status-msg--error">The configured email server returned an error. Please use Send via Email (your mail client) or Send via WhatsApp below so your inquiry reaches us safely.</div>';
        }
      } catch (_err) {
        backendSentNote =
          '<div class="form-status-msg form-status-msg--error">Could not connect to the email backend. Please use Send via WhatsApp or open your email app below.</div>';
      }
    }

    container.innerHTML = `
      ${backendSentNote}
      <div class="dispatch-panel">
        <div class="dispatch-panel__title">Choose How to Send Your Inquiry</div>
        <p class="dispatch-panel__note">
          Your inquiry summary is ready below. Send instantly via <strong>WhatsApp (${DATA.hotel.whatsapp.display})</strong> or open a pre-filled email draft addressed to <strong>${primaryEmail}</strong> and <strong>${ccEmail}</strong>.
          ${!DATA.config.emailEndpoint ? '<em> (Note: Email button opens your device email app; no silent server email is sent without a configured backend.)</em>' : ''}
        </p>
        <div class="dispatch-actions">
          <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp">
            SEND VIA WHATSAPP
          </a>
          <a href="${mailtoUrl}" class="btn btn--navy">
            SEND VIA EMAIL
          </a>
          <button type="button" class="btn btn--outline btn--sm hn-copy-inquiry">
            Copy Inquiry Text
          </button>
        </div>
        <pre class="dispatch-preview"></pre>
      </div>
    `;

    container.querySelector('.dispatch-preview').textContent = messageText;

    const copyBtn = container.querySelector('.hn-copy-inquiry');
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(messageText);
        copyBtn.textContent = 'Copied!';
        setTimeout(() => {
          copyBtn.textContent = 'Copy Inquiry Text';
        }, 2200);
      } catch (_e) {
        copyBtn.textContent = 'Copy from box below';
      }
    });
  }

  function showFormError(container, msg) {
    container.innerHTML = `<div class="form-status-msg form-status-msg--error">${msg}</div>`;
  }

  function wireBookingForm(form) {
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const feedback = form.querySelector('.hn-form-feedback');
      const dispatchWrap = form.querySelector('.hn-dispatch-container');
      feedback.innerHTML = '';
      dispatchWrap.innerHTML = '';

      const checkin = form.elements.checkin.value;
      const checkout = form.elements.checkout.value;
      const guestName = form.elements.guestName.value.trim();
      const email = form.elements.email.value.trim();
      const phone = form.elements.phone.value.trim();

      if (!checkin || !checkout || !guestName || !email || !phone) {
        showFormError(feedback, 'Please complete all required booking inquiry fields.');
        return;
      }

      if (new Date(checkout) <= new Date(checkin)) {
        showFormError(feedback, 'Check-out date must be after the check-in date.');
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showFormError(feedback, 'Please enter a valid email address.');
        return;
      }

      const summary = formatInquiryText('Room Booking Inquiry', [
        ['Check-in Date', checkin],
        ['Check-out Date', checkout],
        ['Adults', form.elements.adults.value],
        ['Children', form.elements.children.value],
        ['Preferred Room Type', form.elements.roomType.value],
        ['Guest Name', guestName],
        ['Email Address', email],
        ['Contact Number', phone],
        ['Special Requests', form.elements.requests.value]
      ]);

      renderDispatchOptions(
        dispatchWrap,
        `Room Booking Inquiry - ${guestName} (${checkin} to ${checkout})`,
        summary
      );
    });
  }

  function wireHeroQuickInquiry() {
    const heroForm = document.getElementById('hero-quick-inquiry-form');
    if (!heroForm) return;
    const today = new Date().toISOString().split('T')[0];
    if (heroForm.elements.checkin) heroForm.elements.checkin.min = today;
    if (heroForm.elements.checkout) heroForm.elements.checkout.min = today;

    heroForm.addEventListener('submit', (e) => {
      e.preventDefault();
      openBookingModal({
        checkin: heroForm.elements.checkin.value,
        checkout: heroForm.elements.checkout.value,
        adults: heroForm.elements.adults.value,
        children: heroForm.elements.children.value,
        roomType: heroForm.elements.roomType.value
      });
    });
  }

  function wireWeddingForm() {
    const form = document.getElementById('wedding-inquiry-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const feedback = form.querySelector('.hn-form-feedback');
      const dispatchWrap = form.querySelector('.hn-dispatch-container');
      feedback.innerHTML = '';
      dispatchWrap.innerHTML = '';

      const name = form.elements.name.value.trim();
      const email = form.elements.email.value.trim();
      const phone = form.elements.phone.value.trim();
      const eventDate = form.elements.eventDate.value;
      const eventType = form.elements.eventType.value;
      const guestCount = form.elements.guestCount.value.trim();
      const requirements = form.elements.requirements.value.trim();

      if (!name || !email || !phone || !eventDate || !guestCount) {
        showFormError(feedback, 'Please complete all required wedding and event inquiry fields.');
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showFormError(feedback, 'Please provide a valid email address.');
        return;
      }

      const summary = formatInquiryText('Wedding & Special Event Inquiry', [
        ['Name', name],
        ['Email', email],
        ['Contact Number', phone],
        ['Event Date', eventDate],
        ['Event Type', eventType],
        ['Estimated Guests', guestCount],
        ['Additional Requirements', requirements]
      ]);

      renderDispatchOptions(
        dispatchWrap,
        `Wedding & Event Inquiry (${eventType}) - ${name}`,
        summary
      );
    });
  }

  function wireContactForm() {
    const form = document.getElementById('contact-inquiry-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const feedback = form.querySelector('.hn-form-feedback');
      const dispatchWrap = form.querySelector('.hn-dispatch-container');
      feedback.innerHTML = '';
      dispatchWrap.innerHTML = '';

      const fullName = form.elements.fullName.value.trim();
      const email = form.elements.email.value.trim();
      const phone = form.elements.phone.value.trim();
      const subject = form.elements.subject.value.trim();
      const message = form.elements.message.value.trim();

      if (!fullName || !email || !subject || !message) {
        showFormError(feedback, 'Please fill in your name, email, subject, and message.');
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showFormError(feedback, 'Please enter a valid email address.');
        return;
      }

      const summary = formatInquiryText('General & Travel Inquiry', [
        ['Full Name', fullName],
        ['Email Address', email],
        ['Phone Number', phone],
        ['Subject', subject],
        ['Message', message]
      ]);

      renderDispatchOptions(dispatchWrap, `Website Inquiry: ${subject} - ${fullName}`, summary);
    });
  }

  function initGlobalTriggers() {
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-open-booking]');
      if (!trigger) return;
      e.preventDefault();
      openBookingModal({
        roomType: trigger.getAttribute('data-room-type') || undefined,
        requests: trigger.getAttribute('data-inquiry-note') || undefined
      });
    });
  }

  window.HotelNilwalaBooking = {
    openModal: openBookingModal
  };

  document.addEventListener('DOMContentLoaded', () => {
    buildBookingModalMarkup();
    initGlobalTriggers();
    wireHeroQuickInquiry();
    document.querySelectorAll('.hn-booking-form').forEach(wireBookingForm);
    wireWeddingForm();
    wireContactForm();
  });
})();
