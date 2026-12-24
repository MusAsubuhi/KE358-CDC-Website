/*
  KE358 LIKONI CDC WEBSITE — main.js
  Phase 1 of 3 — Awareness & Information
  Vanilla JS only. Shared across all 7 pages.
*/

document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Navbar: mobile menu drawer + scroll state ---------- */
  var navbar = document.querySelector('.navbar');
  var hamburger = document.querySelector('.hamburger');
  var mobileOverlay = document.querySelector('.mobile-overlay');
  var mobileScrim = document.querySelector('.mobile-scrim');

  function setMobileMenu(isOpen) {
    if (mobileOverlay) mobileOverlay.classList.toggle('is-open', isOpen);
    if (mobileScrim) mobileScrim.classList.toggle('is-open', isOpen);
    if (hamburger) {
      hamburger.classList.toggle('is-open', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    }
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  if (hamburger && mobileOverlay) {
    hamburger.addEventListener('click', function () {
      setMobileMenu(!mobileOverlay.classList.contains('is-open'));
    });

    mobileOverlay.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMobileMenu(false);
      });
    });

    if (mobileScrim) {
      mobileScrim.addEventListener('click', function () {
        setMobileMenu(false);
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileOverlay.classList.contains('is-open')) {
        setMobileMenu(false);
      }
    });
  }

  function handleScrollState() {
    if (!navbar) return;
    if (window.scrollY > 40) {
      navbar.classList.add('is-solid');
    } else {
      navbar.classList.remove('is-solid');
    }
  }
  handleScrollState();
  window.addEventListener('scroll', handleScrollState, { passive: true });

  /* ---------- Smooth scroll for in-page anchor links ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = anchor.getAttribute('href');
      if (targetId.length > 1) {
        var target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  /* ---------- FAQ accordion (sponsor.html) ---------- */
  document.querySelectorAll('.accordion-item').forEach(function (item) {
    var trigger = item.querySelector('.accordion-trigger');
    var panel = item.querySelector('.accordion-panel');
    if (!trigger || !panel) return;

    trigger.addEventListener('click', function () {
      var isOpen = item.classList.contains('is-open');

      document.querySelectorAll('.accordion-item.is-open').forEach(function (openItem) {
        if (openItem !== item) {
          openItem.classList.remove('is-open');
          openItem.querySelector('.accordion-panel').style.maxHeight = null;
          openItem.querySelector('.accordion-trigger').setAttribute('aria-expanded', 'false');
        }
      });

      if (isOpen) {
        item.classList.remove('is-open');
        panel.style.maxHeight = null;
        trigger.setAttribute('aria-expanded', 'false');
      } else {
        item.classList.add('is-open');
        panel.style.maxHeight = panel.scrollHeight + 'px';
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- News category filter (news.html) ---------- */
  var filterBar = document.querySelector('.filter-bar');
  if (filterBar) {
    var pills = filterBar.querySelectorAll('.filter-pill');
    var newsCards = document.querySelectorAll('[data-category]');

    pills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        pills.forEach(function (p) { p.classList.remove('is-active'); });
        pill.classList.add('is-active');
        var category = pill.getAttribute('data-filter');

        newsCards.forEach(function (card) {
          if (category === 'all' || card.getAttribute('data-category') === category) {
            card.style.display = '';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  /* ---------- Form submission handling (Formspree) ----------
     Forms POST to Formspree in the background; we intercept the
     response to show a warm Swahili confirmation without a page reload. */
  function wireForm(formId, messageOverride) {
    var form = document.getElementById(formId);
    if (!form) return;
    var panel = form.closest('.form-panel');
    var successBox = panel ? panel.querySelector('.form-success') : null;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = new FormData(form);

      fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { 'Accept': 'application/json' }
      }).then(function (response) {
        if (response.ok) {
          if (panel) panel.classList.add('is-submitted');
          if (successBox) {
            successBox.classList.add('is-visible');
            successBox.textContent = messageOverride;
            successBox.focus();
          }
        } else {
          alert('Samahani, something went wrong. Please email info@ke358likoni.org directly.');
        }
      }).catch(function () {
        alert('Samahani, something went wrong. Please email info@ke358likoni.org directly.');
      });
    });
  }

  wireForm('contact-form', 'Asante sana! Your message has been received. We will respond within 2 business days.');
  wireForm('volunteer-form', 'Asante sana! Your application has been received. The KE358 Likoni CDC team will be in touch soon.');

  /* ---------- Newsletter forms (Mailchimp embed, Phase 1) ----------
     PHASE 2: Replace this intercept with Mailchimp's automated welcome
     sequence + audience segmentation (local community vs international). */
  document.querySelectorAll('.newsletter-form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var wrapper = form.parentElement;
      var msg = document.createElement('p');
      msg.className = 'swahili form-note';
      msg.style.marginTop = '0.75rem';
      msg.textContent = 'Asante! Thank you for subscribing. We will be in touch soon.';
      form.style.display = 'none';
      wrapper.appendChild(msg);
    });
  });

  /* ---------- Donate page: "Give This Gift" scroll + amount callout ---------- */
  var mpesaCallout = document.getElementById('mpesa-amount-callout');
  document.querySelectorAll('[data-gift-amount]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      var targetSelector = btn.getAttribute('data-scroll-target');
      if (!targetSelector) return;
      var target = document.querySelector(targetSelector);
      if (!target) return;

      if (mpesaCallout) {
        var amountKes = btn.getAttribute('data-gift-amount');
        var giftName = btn.getAttribute('data-gift-name');
        mpesaCallout.textContent = 'Giving ' + giftName + ' — ' + amountKes + ' via M-Pesa Paybill below.';
        mpesaCallout.classList.add('is-visible');
      }
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* ---------- Scroll-triggered fade-in reveal ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

});

/* =========================================================
   PHASE 2 (documented, not implemented):
   - Donation amount selector + Give Once/Monthly toggle logic
   - Payment method tab switching (M-Pesa / Card / PayPal)
   - Live payment gateway calls (Pesapal/Flutterwave/Stripe SDK)
   ========================================================= */

/* =========================================================
   PHASE 3 (documented, not implemented):
   - Authentication state management (login/logout, session check)
   - Dashboard routing and route guarding for sponsors/admins
   - Personalized content loading (sponsored child data, giving history)
   ========================================================= */

/* Footer copyright year: always show the current year */
(function () {
  var years = document.querySelectorAll('[data-copyright-year]');
  for (var i = 0; i < years.length; i++) years[i].textContent = new Date().getFullYear();
})();
