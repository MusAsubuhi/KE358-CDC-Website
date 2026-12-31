/* KE358 Likoni CDC: shared script. Vanilla JS. */
document.addEventListener('DOMContentLoaded', function () {
  var cfg = window.KE358 || {};
  var all = function (s, root) { return Array.prototype.slice.call((root || document).querySelectorAll(s)); };

  /* Menu */
  var navbar = document.querySelector('.navbar');
  var burger = document.querySelector('.hamburger');
  var overlay = document.querySelector('.mobile-overlay');
  var scrim = document.querySelector('.mobile-scrim');
  function menu(open) {
    [overlay, scrim, burger].forEach(function (el) { el.classList.toggle('is-open', open); });
    burger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger && overlay && scrim) {
    burger.addEventListener('click', function () { menu(!overlay.classList.contains('is-open')); });
    scrim.addEventListener('click', function () { menu(false); });
    all('a', overlay).forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay.classList.contains('is-open')) { menu(false); burger.focus(); }
    });
  }
  function onScroll() { if (navbar) navbar.classList.toggle('is-solid', window.scrollY > 40); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Questions */
  all('.accordion-item').forEach(function (item) {
    var t = item.querySelector('.accordion-trigger');
    var p = item.querySelector('.accordion-panel');
    p.style.visibility = 'hidden';
    t.addEventListener('click', function () {
      var open = !item.classList.contains('is-open');
      item.classList.toggle('is-open', open);
      t.setAttribute('aria-expanded', String(open));
      p.style.visibility = open ? 'visible' : 'hidden';
      p.style.maxHeight = open ? p.scrollHeight + 'px' : null;
    });
  });

  /* Show only what has been configured (see config.js) */
  all('[data-show]').forEach(function (el) { el.hidden = !cfg[el.dataset.show]; });
  all('[data-hide-when]').forEach(function (el) { el.hidden = !!cfg[el.dataset.hideWhen]; });
  all('[data-text]').forEach(function (el) { el.textContent = cfg[el.dataset.text] || ''; });
  all('[data-link]').forEach(function (el) {
    var kind = el.dataset.link, v = cfg[kind];
    if (!v) return;
    if (kind === 'email') { el.href = 'mailto:' + v; el.textContent = v; }
    if (kind === 'phone' || kind === 'childSafetyPhone') { el.href = 'tel:' + v.replace(/\s/g, ''); el.textContent = v; }
    if (kind === 'whatsapp') { el.href = 'https://wa.me/' + v; }
  });
  all('[data-social]').forEach(function (box) {
    Object.keys(cfg.social || {}).forEach(function (name) {
      if (!cfg.social[name]) return;
      var a = document.createElement('a');
      a.href = cfg.social[name];
      a.rel = 'noopener';
      a.textContent = name.charAt(0).toUpperCase() + name.slice(1);
      a.className = 'text-link';
      box.appendChild(a);
      box.hidden = false;
    });
  });

  /* Enquiry forms: POST to formEndpoint, else open the visitor's email app,
     else stay hidden behind the "visit us" notice. */
  var channel = cfg.formEndpoint || cfg.email;
  all('[data-no-channel]').forEach(function (el) { el.hidden = !!channel; });
  all('[data-has-channel]').forEach(function (el) { el.hidden = !channel; });
  all('.enquiry-form').forEach(function (form) {
    form.hidden = !channel;
    var status = form.querySelector('.form-status');
    var button = form.querySelector('button[type="submit"]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = { kind: form.dataset.kind };
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      if (!cfg.formEndpoint) {
        var body = Object.keys(data).map(function (k) { return k + ': ' + data[k]; }).join('\n');
        window.location.href = 'mailto:' + cfg.email + '?subject=' +
          encodeURIComponent('Website enquiry: ' + data.kind) + '&body=' + encodeURIComponent(body);
        status.textContent = 'Your email app should open. Nothing is sent until you press send there.';
        return;
      }
      button.disabled = true;
      status.textContent = 'Sending...';
      fetch(cfg.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        form.reset();
        status.textContent = 'Asante. Your message has been received.';
      }).catch(function () {
        status.textContent = 'Sorry, that did not send. Please try again later or visit the church office.';
      }).then(function () { button.disabled = false; });
    });
  });

  all('[data-copyright-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
});
