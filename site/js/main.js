/* ===================================================================
   WEDDING INVITATION — main.js
   All interactive features live here. Sections are loosely coupled:
   deleting a section's HTML will not break the remaining sections.
   =================================================================== */

/* ----------------------------------------------------------------
   CONFIG — Edit these values to match the real wedding details
   ---------------------------------------------------------------- */
const CONFIG = {
  // === COUNTDOWN ===
  // Set to the exact wedding date/time in local time (ISO format)
  // (We'll update the exact time once the ceremony time is confirmed)
  weddingDate: '2027-01-23T18:00:00',

  // === VENUE DIRECTIONS ===
  // Google Maps Directions URL targeting McKinley Park Pavilion, North Greenhills, San Juan City
  mapUrl: 'https://www.google.com/maps/dir/?api=1&destination=McKinley+Park+Pavilion,+North+Greenhills,+San+Juan+City',

  // === CALENDAR ===
  eventTitle:    'Jerlyn & Dondon Wedding',
  eventLocation: 'McKinley Park Pavilion, North Greenhills, San Juan City',
  eventDetails:  'The wedding of Jerlyn Ong and Dondon Bumatay. We look forward to celebrating with you!',
  // Date in YYYYMMDD format for calendar links
  calDate:       '20270123',
  // Time range in HHMMSS format (will update with confirmed ceremony time)
  calStartTime:  '180000',
  calEndTime:    '220000',

  // === GOOGLE SPREADSHEET (APPS SCRIPT) INTEGRATION ===
  // Direct, confidential connection to your Google Sheet:
  googleScriptUrl: 'https://script.google.com/macros/s/AKfycbywhzsXoMGjqnRKmSgSFY1IhblfA4r5Dlst03aCczNpNXOuCrUoqZTjny1pB9sqnC5C/exec',

  // Google Form fallback / dual-dispatch:
  googleForm: {
    enabled: true,
    formActionUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSc7l6Wnbq0GLFmbI5Y9-tDIh84YdEWmVkuqdlebeTllyMmghQ/formResponse',
    entryIds: {
      status:  'entry.1414055378', // Attendance (Yes / No)
      name:    'entry.1130333459', // Full Name
      guests:  'entry.77993587',   // Number of Guests
      dietary: 'entry.308504319',  // Dietary Restrictions (__other_option__)
      message: 'entry.541217887',  // Message for the Couple
    },
  },
};

/* ----------------------------------------------------------------
   FADE-IN on scroll (Intersection Observer)
   ---------------------------------------------------------------- */
function initFadeIn() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          observer.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll('.fade-in').forEach((el) => observer.observe(el));
}

/* ----------------------------------------------------------------
   LIVE COUNTDOWN
   ---------------------------------------------------------------- */
function initCountdown() {
  const target = document.getElementById('sec-countdown') || document.getElementById('countdown-target');
  if (!target) return;

  const weddingTime = new Date(CONFIG.weddingDate).getTime();

  const dEl = document.getElementById('cd-days');
  const hEl = document.getElementById('cd-hours');
  const mEl = document.getElementById('cd-minutes');
  const sEl = document.getElementById('cd-seconds');

  function tick() {
    const now  = Date.now();
    const diff = weddingTime - now;

    if (diff <= 0) {
      if (dEl) dEl.textContent = '00';
      if (hEl) hEl.textContent = '00';
      if (mEl) mEl.textContent = '00';
      if (sEl) sEl.textContent = '00';
      return;
    }

    const days    = Math.floor(diff / 86400000);
    const hours   = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    const pad = (n) => String(n).padStart(2, '0');

    function pulse(el, val) {
      if (!el) return;
      if (el.textContent !== pad(val)) {
        el.classList.remove('tick');
        void el.offsetWidth; // reflow
        el.classList.add('tick');
        el.textContent = pad(val);
        setTimeout(() => el.classList.remove('tick'), 250);
      }
    }

    pulse(dEl, days);
    pulse(hEl, hours);
    pulse(mEl, minutes);
    pulse(sEl, seconds);
  }

  tick();
  setInterval(tick, 1000);
}

/* ----------------------------------------------------------------
   VENUE — directions button
   ---------------------------------------------------------------- */
function initVenue() {
  const btn = document.getElementById('btn-directions');
  if (!btn) return;
  if (btn.tagName === 'A') {
    btn.href = CONFIG.mapUrl;
    return;
  }
  btn.addEventListener('click', () => window.open(CONFIG.mapUrl, '_blank', 'noopener'));
}

/* ----------------------------------------------------------------
   RSVP form
   ---------------------------------------------------------------- */
function initRSVP() {
  const form = document.getElementById('rsvp-form');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!this.checkValidity()) {
      this.reportValidity();
      return;
    }
    handleRSVP(new FormData(this));
  });
}

function handleRSVP(data) {
  const name      = (data.get('name') || '').trim();
  const email     = (data.get('email') || '').trim();
  const statusRaw = data.get('status') || '';
  const status    = (statusRaw === 'attending' || statusRaw === 'Yes') ? 'Yes' : 'No';
  const contact   = (data.get('contact') || '').trim();
  const guests    = data.get('guests') || '1';
  const dietary   = (data.get('dietary') || '').trim();
  const message   = (data.get('message') || '').trim();

  const payload = {
    name,
    email,
    status,
    contact,
    guests,
    dietary: dietary || 'None',
    message,
    ts: new Date().toISOString(),
  };
  console.log('RSVP submitted:', payload);

  // 1. Primary: Submit directly to your Google Sheet via Google Apps Script
  if (CONFIG.googleScriptUrl) {
    try {
      fetch(CONFIG.googleScriptUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      }).catch((err) => console.error('Apps Script submission error:', err));
    } catch (err) {
      console.error('Apps Script fetch failed:', err);
    }
  }

  // 2. Secondary: Dual-dispatch to Google Form (if enabled)
  if (CONFIG.googleForm && CONFIG.googleForm.enabled && CONFIG.googleForm.formActionUrl) {
    const gf = CONFIG.googleForm;
    const ids = gf.entryIds;

    // Use a hidden iframe to submit via standard browser form POST (guarantees cookie & origin delivery without CORS blocks)
    try {
      const iframeName = 'gform_iframe_' + Date.now();
      const iframe = document.createElement('iframe');
      iframe.name = iframeName;
      iframe.style.position = 'absolute';
      iframe.style.width = '1px';
      iframe.style.height = '1px';
      iframe.style.opacity = '0';
      iframe.style.pointerEvents = 'none';
      document.body.appendChild(iframe);

      const hiddenForm = document.createElement('form');
      hiddenForm.method = 'POST';
      hiddenForm.action = gf.formActionUrl;
      hiddenForm.target = iframeName;

      function addField(k, v) {
        if (!k || v === undefined) return;
        const inp = document.createElement('input');
        inp.type = 'hidden';
        inp.name = k;
        inp.value = v;
        hiddenForm.appendChild(inp);
      }

      const formMessage = contact
        ? (message ? `${message} | Contact: ${contact}` : `Contact: ${contact}`)
        : message;

      if (ids.name)    addField(ids.name, name);
      if (ids.status)  addField(ids.status, status);
      if (ids.contact) addField(ids.contact, contact);
      if (ids.guests)  addField(ids.guests, guests);
      if (ids.dietary) {
        addField(ids.dietary, '__other_option__');
        addField(ids.dietary + '.other_option_response', dietary || 'None');
      }
      if (ids.message) addField(ids.message, ids.contact ? message : formMessage);

      document.body.appendChild(hiddenForm);
      hiddenForm.submit();

      // Clean up after 4 seconds
      setTimeout(() => {
        try {
          hiddenForm.remove();
          iframe.remove();
        } catch (e) {}
      }, 4000);
    } catch (err) {
      console.error('Error submitting via iframe:', err);
    }

    // Dual-dispatch via fetch (no-cors)
    try {
      const fd = new FormData();
      if (ids.name)    fd.append(ids.name, name);
      if (ids.status)  fd.append(ids.status, status);
      if (ids.contact) fd.append(ids.contact, contact);
      if (ids.guests)  fd.append(ids.guests, guests);
      if (ids.dietary) {
        fd.append(ids.dietary, '__other_option__');
        fd.append(ids.dietary + '.other_option_response', dietary || 'None');
      }
      if (ids.message) fd.append(ids.message, ids.contact ? message : formMessage);

      fetch(gf.formActionUrl, {
        method: 'POST',
        mode: 'no-cors',
        body: fd,
      }).catch(() => {});
    } catch (e) {}
  }

  // Backup to localStorage so you don't lose testing data
  try {
    const stored = JSON.parse(localStorage.getItem('wedding_rsvps') || '[]');
    stored.push(payload);
    localStorage.setItem('wedding_rsvps', JSON.stringify(stored));
  } catch (e) {
    console.warn('LocalStorage unavailable:', e);
  }

  // Show success message without reloading or leaving page
  const form = document.getElementById('rsvp-form');
  const success = document.getElementById('rsvp-success');
  if (form)    { form.style.display    = 'none'; }
  if (success) { success.style.display = 'block'; }
}

/* ----------------------------------------------------------------
   ADD TO CALENDAR (Smart device detection)
   ---------------------------------------------------------------- */
function initCalendar() {
  const btn = document.getElementById('btn-add-calendar');
  if (!btn) return;

  function generateIcs() {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Jerlyn and Dondon Wedding//EN',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `DTSTART:${CONFIG.calDate}T${CONFIG.calStartTime}`,
      `DTEND:${CONFIG.calDate}T${CONFIG.calEndTime}`,
      `SUMMARY:${CONFIG.eventTitle}`,
      `LOCATION:${CONFIG.eventLocation}`,
      `DESCRIPTION:${CONFIG.eventDetails}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = 'jerlyn-dondon-wedding.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function openGoogleCal() {
    const base   = 'https://calendar.google.com/calendar/r/eventedit?';
    const start  = `${CONFIG.calDate}T${CONFIG.calStartTime}`;
    const end    = `${CONFIG.calDate}T${CONFIG.calEndTime}`;
    const params = new URLSearchParams({
      text:     CONFIG.eventTitle,
      dates:    `${start}/${end}`,
      details:  CONFIG.eventDetails,
      location: CONFIG.eventLocation,
    });
    window.open(base + params.toString(), '_blank');
  }

  btn.addEventListener('click', () => {
    const ua = navigator.userAgent || navigator.vendor || window.opera || '';
    const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/.test(ua);
    const isMac = /Macintosh|Mac OS X/.test(ua) && !isIOS;

    if (isIOS || isMac) {
      // iPhone, iPad, Mac -> Native Apple Calendar
      generateIcs();
    } else if (isAndroid) {
      // Android phone / tablet -> Native Google Calendar
      openGoogleCal();
    } else {
      // Windows PC, Laptop -> Download .ics (opens Windows Calendar / Outlook)
      generateIcs();
    }
  });
}

/* ----------------------------------------------------------------
   AUDIO PLAYER (background music)
   ---------------------------------------------------------------- */
function initAudio() {
  const btn   = document.getElementById('audio-toggle');
  const audio = document.getElementById('bg-audio');
  if (!btn || !audio) return;

  audio.loop = true;

  // Fallback loop handler in case a browser or server fails native <audio loop> seek at EOF
  audio.addEventListener('ended', () => {
    audio.currentTime = 0;
    audio.play().then(() => btn.classList.add('playing')).catch(() => {});
  });

  btn.addEventListener('click', () => {
    if (audio.paused) {
      audio.play().then(() => btn.classList.add('playing')).catch(() => {});
    } else {
      audio.pause();
      btn.classList.remove('playing');
    }
  });
}

/* ----------------------------------------------------------------
   ENVELOPE OPENING (fullscreen cover -> unfold -> main site)
   ---------------------------------------------------------------- */
function initEnvelope() {
  const overlay = document.getElementById('sec-envelope');
  const openBtn = document.getElementById('btn-open-envelope');
  if (!overlay || !openBtn) return;

  const shell = overlay.querySelector('.envelope-scene') || overlay.querySelector('.envelope-card-frame') || overlay.querySelector('.envelope-shell');
  let opened = false;

  document.body.classList.add('envelope-locked');

  async function openEnvelope() {
    if (opened) return;
    opened = true;
    openBtn.disabled = true;

    // Start background music on user gesture if an audio source is configured
    const audio = document.getElementById('bg-audio');
    const audioBtn = document.getElementById('audio-toggle');
    if (audio && audio.querySelector('source') && audio.paused) {
      audio.play().then(() => {
        if (audioBtn) audioBtn.classList.add('playing');
      }).catch(() => {});
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReducedMotion) {
      overlay.classList.add('is-opening');
      await new Promise((resolve) => setTimeout(resolve, 1380));
    }

    overlay.classList.add('is-closing');
    document.body.classList.remove('envelope-locked');

    const animations = typeof overlay.getAnimations === 'function' ? overlay.getAnimations() : [];
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((anim) => anim.finished)),
        new Promise((resolve) => setTimeout(resolve, 1000)),
      ]);
    }

    overlay.hidden = true;
    window.scrollTo({ top: 0, behavior: 'auto' });

    const hero = document.getElementById('sec-hero');
    if (hero) {
      hero.setAttribute('tabindex', '-1');
      hero.focus({ preventScroll: true });
    }
  }

  openBtn.addEventListener('click', openEnvelope);
  if (shell) {
    shell.addEventListener('click', openEnvelope);
  }
}

/* ----------------------------------------------------------------
   Boot
   ---------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  initEnvelope();
  initFadeIn();
  initCountdown();
  initVenue();
  initRSVP();
  initCalendar();
  initAudio();
});
