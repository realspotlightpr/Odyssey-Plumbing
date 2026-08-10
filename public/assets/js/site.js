/* Odyssey Plumbing — navigation, reveals, and the Book Now flow.
   Demo build: the booking form validates and summarises but does not submit. */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- nav */
  var burger = document.querySelector('.nav-burger');
  var nav = document.querySelector('.main-nav');

  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
  }

  // Services submenu: hover on desktop, tap-to-toggle on touch layouts.
  var svcToggle = document.querySelector('.nav-toggle-svc');
  if (svcToggle) {
    svcToggle.addEventListener('click', function (e) {
      e.preventDefault();
      var drop = svcToggle.parentElement.querySelector('.drop');
      var open = drop.classList.toggle('open');
      svcToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Close the mobile nav after tapping a link.
  document.querySelectorAll('.main-nav a').forEach(function (a) {
    a.addEventListener('click', function () {
      if (nav && nav.classList.contains('open')) {
        nav.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  });

  /* ------------------------------------------------------------ reveals */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  // Duplicate the marquee content so the loop is seamless.
  var band = document.querySelector('.chrome-band ul');
  if (band) { band.innerHTML += band.innerHTML; }

  /* ------------------------------------------------------ booking modal */
  var modal = document.getElementById('book-modal');
  if (!modal) return;

  var form = modal.querySelector('#book-form');
  var panels = Array.prototype.slice.call(modal.querySelectorAll('.step-panel'));
  var tabs = Array.prototype.slice.call(modal.querySelectorAll('.step-tab'));
  var nextBtn = modal.querySelector('#book-next');
  var backBtn = modal.querySelector('#book-back');
  var bar = modal.querySelector('.progress span');
  var current = 0;
  var lastFocus = null;

  /* Service area: King & Snohomish county ZIPs, downtown Seattle up to Everett,
     plus the Eastside routes the crew runs. */
  var SERVICE_ZIPS = [
    // Seattle
    '98101','98102','98103','98104','98105','98106','98107','98108','98109','98112',
    '98115','98116','98117','98118','98119','98121','98122','98125','98126','98133',
    '98134','98136','98144','98146','98154','98164','98177','98178','98195','98199',
    // North King County
    '98011','98012','98020','98021','98026','98028','98033','98034','98036','98037',
    '98043','98072','98077','98087','98155','98166','98168','98188','98198',
    // Eastside
    '98004','98005','98006','98007','98008','98027','98029','98039','98040','98052',
    '98053','98056','98057','98059','98074','98075',
    // South Snohomish / Everett
    '98201','98203','98204','98208','98270','98275','98290','98296',
    // South End route
    '98055','98058','98146','98148','98158','98166','98168','98178','98188','98198'
  ];
  window.ODYSSEY_ZIPS = SERVICE_ZIPS;

  function openModal(e) {
    if (e) e.preventDefault();
    lastFocus = document.activeElement;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    goTo(0);
    setTimeout(function () {
      var f = panels[0].querySelector('input,select,textarea,button');
      if (f) f.focus();
    }, 60);
  }

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  document.querySelectorAll('[data-book]').forEach(function (b) {
    b.addEventListener('click', openModal);
  });
  modal.querySelectorAll('[data-close]').forEach(function (b) {
    b.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', function (e) {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') { closeModal(); return; }
    if (e.key !== 'Tab') return;
    // Keep focus inside the dialog.
    var f = modal.querySelectorAll(
      'a[href],button:not([disabled]),input:not([type="hidden"]),select,textarea,[tabindex]:not([tabindex="-1"])'
    );
    var vis = Array.prototype.filter.call(f, function (el) { return el.offsetParent !== null; });
    if (!vis.length) return;
    var first = vis[0], last = vis[vis.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  function goTo(i) {
    current = i;
    panels.forEach(function (p, n) { p.classList.toggle('active', n === i); });
    tabs.forEach(function (t, n) {
      t.dataset.state = n === i ? 'active' : (n < i ? 'done' : 'todo');
    });
    bar.style.width = ((i + 1) / panels.length * 100) + '%';
    backBtn.style.visibility = i === 0 ? 'hidden' : 'visible';
    nextBtn.textContent = i === panels.length - 1 ? 'Request this visit' : 'Continue';
    modal.querySelector('.modal-body').scrollTop = 0;
    if (i === panels.length - 1) buildReview();
  }

  // Completed steps are clickable — people revise their answers.
  tabs.forEach(function (t, n) {
    t.addEventListener('click', function () { if (n < current) goTo(n); });
  });

  backBtn.addEventListener('click', function () { if (current > 0) goTo(current - 1); });

  // Keep a .is-checked class in sync for engines without :has().
  form.querySelectorAll('input[type="radio"]').forEach(function (r) {
    r.addEventListener('change', function () {
      var name = r.name;
      form.querySelectorAll('input[name="' + name + '"]').forEach(function (o) {
        var wrap = o.closest('.tile,.urg');
        if (wrap) wrap.classList.toggle('is-checked', o.checked);
      });
    });
  });
  form.querySelectorAll('input[type="radio"]:checked').forEach(function (r) {
    var w = r.closest('.tile,.urg'); if (w) w.classList.add('is-checked');
  });

  /* ------------------------------------------------------- validation */
  function setError(field, msg) {
    var wrap = field.closest('.field');
    if (!wrap) return;
    wrap.classList.add('invalid');
    var e = wrap.querySelector('.field-error');
    if (e && msg) e.textContent = msg;
  }
  function clearError(field) {
    var wrap = field.closest('.field');
    if (wrap) wrap.classList.remove('invalid');
  }
  form.querySelectorAll('input,select,textarea').forEach(function (el) {
    el.addEventListener('input', function () { clearError(el); });
    el.addEventListener('change', function () { clearError(el); });
  });

  var zipInput = form.querySelector('#zip');
  var zipResult = modal.querySelector('#zip-result');

  zipInput.addEventListener('input', function () {
    var v = zipInput.value.replace(/\D/g, '').slice(0, 5);
    zipInput.value = v;
    zipResult.className = 'zip-result';
    if (v.length === 5) {
      var served = SERVICE_ZIPS.indexOf(v) !== -1;
      zipResult.className = 'zip-result show ' + (served ? 'yes' : 'no');
      zipResult.innerHTML = served
        ? '<span aria-hidden="true">✓</span><span><strong>We cover ' + v + '.</strong>' +
          'That’s inside our Seattle-to-Everett service area.</span>'
        : '<span aria-hidden="true">!</span><span><strong>' + v + ' is outside our usual routes.</strong>' +
          'Keep going and we’ll take a look, or call 206.212.1247 and we’ll tell you straight away.</span>';
    }
  });

  function validateStep(i) {
    var ok = true;
    var panel = panels[i];
    panel.querySelectorAll('[data-required]').forEach(function (el) {
      var val = (el.value || '').trim();
      if (!val) { setError(el, el.dataset.msg || 'This one is required.'); ok = false; }
      else if (el.id === 'zip' && val.length !== 5) { setError(el, 'Enter all five digits.'); ok = false; }
      else if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) {
        setError(el, 'Check the email address.'); ok = false;
      } else if (el.id === 'phone' && val.replace(/\D/g, '').length < 10) {
        setError(el, 'Enter a 10-digit phone number.'); ok = false;
      }
    });
    // Radio groups (service type, urgency)
    panel.querySelectorAll('[data-radio-group]').forEach(function (group) {
      var name = group.dataset.radioGroup;
      if (!form.querySelector('input[name="' + name + '"]:checked')) {
        var e = group.querySelector('.field-error');
        if (e) { e.style.display = 'block'; }
        ok = false;
      } else {
        var e2 = group.querySelector('.field-error');
        if (e2) e2.style.display = '';
      }
    });
    if (!ok) {
      var bad = panel.querySelector('.invalid input,.invalid select,.invalid textarea');
      if (bad) bad.focus();
    }
    return ok;
  }

  /* ---------------------------------------------------- urgency + dates */
  var emergencyNote = modal.querySelector('#emergency-note');
  form.querySelectorAll('input[name="urgency"]').forEach(function (r) {
    r.addEventListener('change', function () {
      var em = r.value === 'Emergency' && r.checked;
      emergencyNote.classList.toggle('show', em);
      modal.querySelector('#schedule-fields').style.display = em ? 'none' : '';
      modal.querySelector('#pref-date').toggleAttribute('data-required', !em);
    });
  });

  // Weekdays only, starting tomorrow — the office runs Mon–Fri, 7:00–3:00.
  var dateInput = modal.querySelector('#pref-date');
  var d = new Date(); d.setDate(d.getDate() + 1);
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
  var max = new Date(); max.setDate(max.getDate() + 60);
  var iso = function (x) { return x.toISOString().slice(0, 10); };
  dateInput.min = iso(d);
  dateInput.max = iso(max);
  dateInput.addEventListener('change', function () {
    var picked = new Date(dateInput.value + 'T12:00:00');
    if (picked.getDay() === 0 || picked.getDay() === 6) {
      setError(dateInput, 'The office runs Monday to Friday. Pick a weekday.');
      dateInput.value = '';
    }
  });

  // Light phone formatting as people type.
  var phone = modal.querySelector('#phone');
  phone.addEventListener('input', function () {
    var v = phone.value.replace(/\D/g, '').slice(0, 10);
    phone.value = v.length > 6 ? v.slice(0, 3) + '.' + v.slice(3, 6) + '.' + v.slice(6)
      : v.length > 3 ? v.slice(0, 3) + '.' + v.slice(3) : v;
  });

  /* -------------------------------------------------------- review step */
  function val(sel) { var e = form.querySelector(sel); return e ? e.value.trim() : ''; }
  function radio(name) {
    var e = form.querySelector('input[name="' + name + '"]:checked');
    return e ? e.value : '';
  }

  function buildReview() {
    var em = radio('urgency') === 'Emergency';
    var when = em ? 'As soon as possible'
      : (val('#pref-date') ? new Date(val('#pref-date') + 'T12:00:00')
        .toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : '—')
        + (val('#pref-time') ? ' · ' + val('#pref-time') : '');
    var rows = [
      ['Property', radio('property')],
      ['Service', radio('service')],
      ['Timing', when],
      ['Address', [val('#address'), val('#city'), val('#zip')].filter(Boolean).join(', ')],
      ['Name', val('#name')],
      ['Phone', val('#phone')],
      ['Email', val('#email')]
    ];
    if (val('#notes')) rows.push(['Notes', val('#notes')]);
    modal.querySelector('#review-dl').innerHTML = rows.map(function (r) {
      return '<dt>' + r[0] + '</dt><dd>' + (r[1] ? escapeHtml(r[1]) : '—') + '</dd>';
    }).join('');
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* -------------------------------------------------------------- submit */
  nextBtn.addEventListener('click', function () {
    if (!validateStep(current)) return;
    if (current < panels.length - 1) { goTo(current + 1); return; }

    // Demo build: no request is sent. Wire the endpoint here when you go live.
    var name = val('#name').split(' ')[0] || 'there';
    modal.querySelector('.modal-body').innerHTML =
      '<div class="success">' +
      '<div class="tick" aria-hidden="true">✓</div>' +
      '<h3>Thanks, ' + escapeHtml(name) + '</h3>' +
      '<p class="step-hint">In a live site this request would land with the office and you’d get a ' +
      'confirmation by text and email. The office confirms times Monday to Friday, 7:00am to 3:00pm.</p>' +
      '<p><a class="btn btn-red" href="tel:+12062121247">Call 206.212.1247</a></p>' +
      '</div>';
    modal.querySelector('.modal-foot').innerHTML =
      '<button type="button" class="btn btn-dark btn-wide" data-close>Close</button>';
    modal.querySelector('.modal-foot [data-close]').addEventListener('click', closeModal);
    modal.querySelector('.stepper').style.display = 'none';
    bar.style.width = '100%';
  });

  form.addEventListener('submit', function (e) { e.preventDefault(); nextBtn.click(); });
})();

/* ==========================================================================
   Before / after comparison sliders
   Drag, click, or use the arrow keys. Keyboard-operable by design — the
   whole point of the component is comparing, so it can't be mouse-only.
   ========================================================================== */
(function () {
  'use strict';

  document.querySelectorAll('.compare').forEach(function (el) {
    var pos = 50;
    var dragging = false;

    function set(p) {
      pos = Math.max(0, Math.min(100, p));
      el.style.setProperty('--pos', pos + '%');
      el.setAttribute('aria-valuenow', Math.round(pos));
    }

    function fromEvent(e) {
      var r = el.getBoundingClientRect();
      var x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
      set(x / r.width * 100);
    }

    el.addEventListener('pointerdown', function (e) {
      dragging = true;
      el.setPointerCapture(e.pointerId);
      fromEvent(e);
    });
    el.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
    el.addEventListener('pointerup', function () { dragging = false; });
    el.addEventListener('pointercancel', function () { dragging = false; });

    el.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 10 : 4;
      if (e.key === 'ArrowLeft') { set(pos - step); e.preventDefault(); }
      else if (e.key === 'ArrowRight') { set(pos + step); e.preventDefault(); }
      else if (e.key === 'Home') { set(0); e.preventDefault(); }
      else if (e.key === 'End') { set(100); e.preventDefault(); }
    });

    set(50);
  });
})();

/* ==========================================================================
   Gallery: category filter + lightbox
   ========================================================================== */
(function () {
  'use strict';

  var grid = document.getElementById('gallery-grid');
  if (!grid) return;

  var shots = Array.prototype.slice.call(grid.querySelectorAll('.shot'));
  var empty = document.getElementById('gallery-empty');
  var visible = shots.slice();

  document.querySelectorAll('.filter').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var tag = btn.dataset.filter;
      document.querySelectorAll('.filter').forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      visible = [];
      shots.forEach(function (s) {
        var show = tag === 'all' || (s.dataset.tags || '').split('|').indexOf(tag) !== -1;
        s.hidden = !show;
        if (show) visible.push(s);
      });
      if (empty) empty.style.display = visible.length ? 'none' : 'block';
    });
  });

  /* -------------------------------------------------------------- lightbox */
  var lb = document.getElementById('lightbox');
  if (!lb) return;
  var lbImg = lb.querySelector('img');
  var lbCap = lb.querySelector('figcaption');
  var idx = 0;
  var lastFocus = null;

  function show(i) {
    if (!visible.length) return;
    idx = (i + visible.length) % visible.length;
    var s = visible[idx];
    var img = s.querySelector('img');
    lbImg.src = img.dataset.full || img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = s.dataset.caption || img.alt;
  }

  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lb.querySelector('.lb-close').focus();
  }

  function close() {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  shots.forEach(function (s) {
    s.addEventListener('click', function () { open(visible.indexOf(s)); });
  });

  lb.querySelector('.lb-close').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
  lb.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });

  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(idx - 1);
    else if (e.key === 'ArrowRight') show(idx + 1);
  });
})();

/* ==========================================================================
   Hero video
   Autoplay is a request, not a guarantee. If the file is missing or the
   browser refuses, hide the element and let the poster photo do the work.
   ========================================================================== */
(function () {
  'use strict';
  var v = document.getElementById('hero-video');
  if (!v) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || window.matchMedia('(max-width: 700px)').matches) {
    v.remove();
    return;
  }

  v.addEventListener('error', function () { v.setAttribute('data-failed', ''); }, true);
  var p = v.play();
  if (p && p.catch) { p.catch(function () { v.setAttribute('data-failed', ''); }); }
})();

/* ==========================================================================
   Hero ZIP checker
   Same service-area list the booking form uses, so the two can never disagree.
   ========================================================================== */
(function () {
  'use strict';
  var form = document.getElementById('zipbar');
  if (!form) return;

  var input = form.querySelector('input');
  var out = document.getElementById('zipbar-out');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = (input.value || '').replace(/\D/g, '').slice(0, 5);
    input.value = v;

    if (v.length !== 5) {
      out.className = 'zipbar-out show no';
      out.innerHTML = '<strong>That is not a full ZIP yet.</strong> Enter all five digits.';
      input.focus();
      return;
    }

    var zips = window.ODYSSEY_ZIPS || [];
    if (zips.indexOf(v) !== -1) {
      out.className = 'zipbar-out show yes';
      out.innerHTML = '<strong>Yes &mdash; we cover ' + v + '.</strong> ' +
        'Book a visit and we will confirm a time, or call ' +
        '<a href="tel:+12062121247">206.212.1247</a>.';
      // hand the ZIP to the booking form so nobody types it twice
      var zipField = document.getElementById('zip');
      if (zipField) {
        zipField.value = v;
        zipField.dispatchEvent(new Event('input', { bubbles: true }));
      }
    } else {
      out.className = 'zipbar-out show no';
      out.innerHTML = '<strong>' + v + ' is outside our usual routes.</strong> ' +
        'We run Seattle up to Everett plus the Eastside. Call ' +
        '<a href="tel:+12062121247">206.212.1247</a> and we will tell you straight away.';
    }
  });
})();
