/* Courses: shared settings and helpers for the sales, checkout, thank-you and student pages.
   Everything secret lives on the server (the CRM). This file only holds public settings. */
(function () {
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);

  var CONFIG = {
    // The CRM's public course API (same server as the lessons booking).
    API: local ? 'http://localhost:3000/api/courses' : 'https://crm-shilo-ai.vercel.app/api/courses',
    // Meta Pixel id (public). Empty = no pixel at all. Loads only after the visitor agrees in the cookie notice.
    PIXEL_ID: '1849164979397257',
    WHATSAPP: '972556613023'
  };

  function api(path, opts) {
    opts = opts || {};
    var headers = { 'Content-Type': 'application/json' };
    if (opts.token) headers.Authorization = 'Bearer ' + opts.token;
    return fetch(CONFIG.API + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        return { ok: res.ok, status: res.status, data: data };
      });
    });
  }

  function formatPrice(n) {
    return (Math.round(n * 100) / 100).toLocaleString('he-IL') + ' ₪';
  }

  /* ---------- toast ---------- */
  var toastEl, toastTimer;
  function toast(text) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = text;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      // Some in-app browsers refuse the modern API: fall back to the old way instead of failing.
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return legacyCopy(text);
  }
  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? resolve() : reject(); } catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }

  /* ---------- where the visitor came from (UTM), kept 30 days in this browser only ---------- */
  var ATTR_KEY = 'course_attribution';
  function captureAttribution() {
    try {
      var p = new URLSearchParams(location.search), found = {}, any = false;
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'].forEach(function (k) {
        var v = p.get(k); if (v) { found[k] = v.slice(0, 200); any = true; }
      });
      if (!any) return;
      found.landing = location.pathname;
      if (document.referrer) { try { found.referrer = new URL(document.referrer).hostname; } catch (e) {} }
      found.ts = Date.now();
      localStorage.setItem(ATTR_KEY, JSON.stringify(found));
    } catch (e) {}
  }
  function attribution() {
    try {
      var a = JSON.parse(localStorage.getItem(ATTR_KEY) || 'null');
      if (!a || Date.now() - a.ts > 30 * 864e5) return null;
      delete a.ts; return a;
    } catch (e) { return null; }
  }

  /* ---------- Meta Pixel: only with a configured id AND the visitor's consent ---------- */
  var CONSENT_KEY = 'shilo_marketing_consent';
  // Test switch for this browser only: events are recorded in window.__coursePixelLog instead of sent.
  try { window.__coursePixelDebug = localStorage.getItem('coursePixelDebug') === '1'; } catch (e) {}
  var queue = [];
  var pixelReady = false;

  function loadPixel() {
    if (pixelReady || !CONFIG.PIXEL_ID) return;
    /* Meta's standard base code */
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', CONFIG.PIXEL_ID);
    window.fbq('track', 'PageView');
    pixelReady = true;
    queue.splice(0).forEach(function (args) { window.fbq.apply(null, args); });
  }

  /** Queues a pixel event; it is sent only if/when the visitor agrees. */
  function track(name, params, eventId) {
    if (!CONFIG.PIXEL_ID && !window.__coursePixelDebug) return;
    var args = ['track', name, params || {}];
    if (eventId) args.push({ eventID: eventId });
    if (window.__coursePixelDebug) { (window.__coursePixelLog = window.__coursePixelLog || []).push(args); return; }
    if (pixelReady) window.fbq.apply(null, args); else queue.push(args);
  }

  function consentBar() {
    if (!CONFIG.PIXEL_ID) return;
    var choice = null;
    try { choice = localStorage.getItem(CONSENT_KEY); } catch (e) {}
    if (choice === 'yes') { loadPixel(); return; }
    if (choice === 'no') return;
    var bar = document.createElement('div');
    bar.className = 'consent';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'הסכמה לעוגיות');
    bar.innerHTML = '<p>האתר משתמש בעוגיות של Meta (פייסבוק ואינסטגרם) למדידת פרסום. אפשר לאשר או לסרב, וזה לא משפיע על ' + (/^\/(courses|learn)\//.test(location.pathname) ? 'הרכישה' : 'השימוש באתר') + '. <a href="/legal/privacy/">מדיניות הפרטיות</a></p>'
      + '<div class="actions"><button type="button" class="cta-btn" data-c="yes">אישור</button><button type="button" class="btn-secondary" data-c="no">לא, תודה</button></div>';
    bar.addEventListener('click', function (e) {
      var c = e.target.getAttribute && e.target.getAttribute('data-c');
      if (!c) return;
      try { localStorage.setItem(CONSENT_KEY, c); } catch (err) {}
      bar.remove();
      if (c === 'yes') loadPixel();
    });
    document.body.appendChild(bar);
  }

  function waLink(text) {
    return 'https://wa.me/' + CONFIG.WHATSAPP + '?text=' + encodeURIComponent(text);
  }

  window.Course = {
    CONFIG: CONFIG, api: api, formatPrice: formatPrice, toast: toast, copyText: copyText,
    attribution: attribution, track: track, waLink: waLink
  };

  captureAttribution();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', consentBar); else consentBar();
})();
