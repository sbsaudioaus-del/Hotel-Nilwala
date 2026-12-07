/**
 * HOTEL NILWALA TEAM — LIVE FAQ CHATBOT WIDGET
 * Answers strictly using verified Hotel Nilwala facts.
 * Never invents room rates, availability, or unverified facilities.
 */
(function () {
  const DATA = window.HOTEL_NILWALA_DATA;
  const FALLBACK_MSG =
    'Thank you for contacting Hotel Nilwala. For further assistance, please contact our Hotel Nilwala Team through WhatsApp.';

  const QUICK_REPLIES = [
    'Room Inquiries',
    'Booking Assistance',
    'Wedding Inquiries',
    'Boat Safari',
    'Nearby Activities',
    'Contact Hotel'
  ];

  function getVerifiedReply(userInput) {
    const q = userInput.toLowerCase();

    if (q.includes('room') || q.includes('deluxe') || q.includes('superior') || q.includes('bed') || q.includes('facilit')) {
      return {
        text:
          'We offer two verified room categories at Hotel Nilwala:\n' +
          '1) Deluxe Double Room with Balcony and Sea View (24 m², 2 adults, 1 full/double bed, private balcony/terrace, AC, flat-screen TV, minibar, electric kettle, sea/river/garden view).\n' +
          '2) Superior Double Room (High floor, 2 adults, 1 queen bed, non-smoking, AC, ceiling fan, TV, seating area, tea/coffee station).\n' +
          'Live room availability and current rates are confirmed directly by our team upon inquiry.',
        handover: true
      };
    }

    if (q.includes('price') || q.includes('rate') || q.includes('cost') || q.includes('availab')) {
      return {
        text:
          'Current room rates and real-time availability are confirmed directly by the Hotel Nilwala reception team to ensure accurate seasonal offers. You can click "Book Now" or message us on WhatsApp (0701708944) with your check-in and check-out dates.',
        handover: true
      };
    }

    if (q.includes('book') || q.includes('reserv') || q.includes('check-in') || q.includes('check in') || q.includes('check-out') || q.includes('check out')) {
      return {
        text:
          'To make a booking inquiry, click "BOOK NOW" in the top bar or use our Booking Inquiry form to share your dates, guest count, and preferred room type. Verified property hours on Booking.com are Check-in: 2:00 PM – 6:00 PM and Check-out: 11:00 AM – 11:30 AM (pets are not allowed; cash is accepted on property).',
        handover: true
      };
    }

    if (q.includes('wedding') || q.includes('event') || q.includes('reception') || q.includes('banquet') || q.includes('party')) {
      return {
        text:
          'Hotel Nilwala offers meeting and banquet facilities (additional charge) along with a scenic riverside atmosphere ideal for weddings, receptions, and private or group celebrations. Specific capacity, decor, and tailored menu options are confirmed directly by our events team.',
        handover: true
      };
    }

    if (q.includes('boat') || q.includes('safari') || q.includes('river') || q.includes('water sport') || q.includes('canoe') || q.includes('fish')) {
      return {
        text:
          'Hotel Nilwala sits right alongside the serene river waterways in Aluthgama and can arrange memorable boat safaris for guests. On-site and nearby experiences include canoeing, fishing, swimming in our year-round outdoor pool overlooking the water, and nearby Bentota water sports.',
        handover: true
      };
    }

    if (q.includes('beach') || q.includes('attract') || q.includes('nearby') || q.includes('bentota') || q.includes('bawa') || q.includes('turtle') || q.includes('activit')) {
      return {
        text:
          'Verified nearby highlights around Hotel Nilwala include:\n' +
          '• Bentota Beach (200 m) & Moragalla Beach (800 m)\n' +
          '• Bentota Lake (2.1 km) & Aluthgama Railway Station (1.3 km)\n' +
          '• Brief Garden by Bevis Bawa (6 km) & Lunuganga Estate (7 km)\n' +
          '• Kosgoda Turtle Hatchery (13 km) & Kalutara Bodhiya (17 km).',
        handover: true
      };
    }

    if (q.includes('contact') || q.includes('location') || q.includes('address') || q.includes('phone') || q.includes('email') || q.includes('whatsapp') || q.includes('where')) {
      return {
        text:
          'Hotel Nilwala (Welcoming Guests Since 1992)\n' +
          'Location: Galle Road, Kaluwamodara, Aluthgama, Sri Lanka.\n' +
          'Telephone: +94 34 227 5017 | 0344 939 755 | +94 777 470 529\n' +
          'WhatsApp: 0701708944\n' +
          'Email: hotelnilwala1993@gmail.com / shehanabey1@gmail.com',
        handover: true
      };
    }

    if (q.includes('pool') || q.includes('restaurant') || q.includes('food') || q.includes('dining') || q.includes('wifi') || q.includes('wi-fi') || q.includes('internet')) {
      return {
        text:
          'Hotel Nilwala features an outdoor swimming pool with scenic water views, two on-site restaurants serving Sri Lankan, seafood, European, and Italian dishes, a bar, and free on-site parking. For specific dietary requests or Wi-Fi availability in your preferred room, please check directly with our team.',
        handover: true
      };
    }

    if (q.includes('hello') || q.includes('hi') || q.includes('hey') || q.includes('ayubowan')) {
      return {
        text:
          'Ayubowan! Welcome to Hotel Nilwala, welcoming guests since 1992 along the river in Aluthgama. How may our team assist you today — rooms, boat safaris, weddings, or directions?',
        handover: false
      };
    }

    return { text: FALLBACK_MSG, handover: true };
  }

  function injectChatWidget() {
    if (document.getElementById('hn-floating-dock')) return;

    const dock = document.createElement('div');
    dock.id = 'hn-floating-dock';
    dock.className = 'floating-dock';
    dock.innerHTML = `
      <button type="button" class="float-btn float-btn--book" data-open-booking aria-label="Open Booking Inquiry">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        <span>Book Now</span>
      </button>
      <a href="https://wa.me/${DATA.hotel.whatsapp.intl}" target="_blank" rel="noopener noreferrer" class="float-btn float-btn--whatsapp" aria-label="Chat on WhatsApp 0701708944">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.03 2a9.97 9.97 0 0 0-8.48 15.22L2 22l4.94-1.5A9.98 9.98 0 1 0 12.03 2zm5.82 14.12c-.25.7-1.44 1.35-2 1.43-.53.08-1.2.11-1.93-.12-.45-.14-1.02-.34-1.76-.66-3.1-1.34-5.13-4.46-5.28-4.67-.15-.21-1.26-1.67-1.26-3.19 0-1.51.79-2.26 1.07-2.57.28-.31.61-.39.81-.39.2 0 .41 0 .59.01.19.01.44-.07.69.53.25.61.86 2.11.94 2.26.08.15.13.33.03.53-.1.2-.15.33-.31.51-.15.18-.32.4-.46.53-.15.15-.31.32-.13.63.18.31.8 1.32 1.72 2.14 1.18 1.05 2.18 1.38 2.49 1.54.31.15.49.13.67-.08.18-.2.77-.9.98-1.21.21-.31.41-.26.69-.15.28.1 1.79.84 2.1 1 .31.15.51.23.59.36.08.13.08.74-.17 1.44z"/></svg>
        <span>WhatsApp</span>
      </a>
      <button type="button" id="hn-chatbot-toggle" class="float-btn float-btn--chat animate-float-gentle" aria-expanded="false" aria-controls="hn-chatbot-window">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        <span>Hotel Nilwala Team</span>
      </button>
    `;

    const chatWin = document.createElement('aside');
    chatWin.id = 'hn-chatbot-window';
    chatWin.className = 'chatbot-window';
    chatWin.setAttribute('aria-label', 'Hotel Nilwala Team Live Chat');
    chatWin.innerHTML = `
      <div class="chatbot-header">
        <div class="chatbot-header__brand">
          <img src="assets/logo/hotel-nilwala-logo.png" alt="Hotel Nilwala" class="chatbot-avatar">
          <div>
            <div class="chatbot-title">Hotel Nilwala Team</div>
            <div class="chatbot-status">Verified Information Assistant</div>
          </div>
        </div>
        <button type="button" id="hn-chatbot-close" style="color:#fff; font-size:1.35rem; padding:0.2rem 0.45rem;" aria-label="Close chat">&times;</button>
      </div>
      <div class="chatbot-messages" id="hn-chatbot-messages"></div>
      <div class="chatbot-quick-replies" id="hn-chatbot-chips">
        ${QUICK_REPLIES.map((label) => `<button type="button" class="quick-reply-chip">${label}</button>`).join('')}
      </div>
      <form class="chatbot-input-bar" id="hn-chatbot-form">
        <input type="text" id="hn-chatbot-input" placeholder="Ask about rooms, boat safari, location..." autocomplete="off" required>
        <button type="submit" class="chatbot-send-btn">Send</button>
      </form>
    `;

    document.body.appendChild(dock);
    document.body.appendChild(chatWin);

    const msgs = chatWin.querySelector('#hn-chatbot-messages');
    const toggleBtn = dock.querySelector('#hn-chatbot-toggle');
    const closeBtn = chatWin.querySelector('#hn-chatbot-close');
    const form = chatWin.querySelector('#hn-chatbot-form');
    const input = chatWin.querySelector('#hn-chatbot-input');

    function appendMessage(role, text, showHandover = false) {
      const bubble = document.createElement('div');
      bubble.className = `chat-msg chat-msg--${role}`;
      const p = document.createElement('div');
      p.style.whiteSpace = 'pre-line';
      p.textContent = text;
      bubble.appendChild(p);

      if (role === 'bot' && showHandover) {
        const waLink = document.createElement('a');
        waLink.href = `https://wa.me/${DATA.hotel.whatsapp.intl}?text=${encodeURIComponent('Hello Hotel Nilwala Team, I would like assistance with an inquiry from your website.')}`;
        waLink.target = '_blank';
        waLink.rel = 'noopener noreferrer';
        waLink.className = 'chat-handover-btn';
        waLink.textContent = 'Chat on WhatsApp (0701708944)';
        bubble.appendChild(waLink);
      }

      msgs.appendChild(bubble);
      msgs.scrollTop = msgs.scrollHeight;
    }

    appendMessage('bot', 'Hello! Welcome to Hotel Nilwala. How can we help you today?', false);

    function handleQuery(text) {
      const clean = text.trim();
      if (!clean) return;
      appendMessage('user', clean);
      const reply = getVerifiedReply(clean);
      setTimeout(() => {
        appendMessage('bot', reply.text, reply.handover);
      }, 220);
    }

    toggleBtn.addEventListener('click', () => {
      const open = chatWin.classList.toggle('is-open');
      toggleBtn.setAttribute('aria-expanded', String(open));
      if (open) input.focus();
    });

    closeBtn.addEventListener('click', () => {
      chatWin.classList.remove('is-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    });

    chatWin.querySelectorAll('.quick-reply-chip').forEach((chip) => {
      chip.addEventListener('click', () => handleQuery(chip.textContent));
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      handleQuery(input.value);
      input.value = '';
    });
  }

  document.addEventListener('DOMContentLoaded', injectChatWidget);
})();
