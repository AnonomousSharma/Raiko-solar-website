/* =========================================================
   RAIKO Renewable Energy Systems - Main Script
   ========================================================= */
document.addEventListener('DOMContentLoaded', function () {

  /* ---- Year in footer ---- */
  document.querySelectorAll('.year').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---- Sticky header shadow + progress bar + back to top ---- */
  var header = document.querySelector('.header');
  var bar = document.querySelector('.scroll-bar');
  var toTop = document.querySelector('.to-top');
  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle('scrolled', y > 20);
    if (bar) bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    if (toTop) toTop.classList.toggle('show', y > 500);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* ---- Mobile menu ---- */
  var burger = document.querySelector('.hamburger');
  var menu = document.querySelector('.nav-links');
  function closeMenu() {
    if (!burger || !menu) return;
    burger.classList.remove('open');
    menu.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeMenu); });
    window.addEventListener('resize', function () { if (window.innerWidth > 820) closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }

  /* ---- Scroll reveal ---- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- Animated counters ---- */
  var counters = document.querySelectorAll('[data-count]');
  function runCounter(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var dec = (el.getAttribute('data-count').split('.')[1] || '').length;
    var dur = 1800, start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCounter(en.target); co.unobserve(en.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (c) { co.observe(c); });
  } else {
    counters.forEach(function (c) { c.textContent = c.getAttribute('data-count'); });
  }

  /* ---- Project filter tabs ---- */
  var tabBtns = document.querySelectorAll('.tab-btn');
  var cards = document.querySelectorAll('.proj-card[data-cat]');
  tabBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      tabBtns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var f = btn.getAttribute('data-filter');
      cards.forEach(function (c) {
        var show = f === 'all' || c.getAttribute('data-cat') === f;
        c.classList.toggle('hide', !show);
      });
      // show/hide whole groups on projects page
      document.querySelectorAll('.proj-group').forEach(function (g) {
        g.style.display = (f === 'all' || g.getAttribute('data-group') === f) ? '' : 'none';
      });
    });
  });
  // open a specific category from URL hash, e.g. projects.html#residential
  if (tabBtns.length && location.hash) {
    var h = location.hash.replace('#', '');
    var target = document.querySelector('.tab-btn[data-filter="' + h + '"]');
    if (target) target.click();
  }

  /* ---- Testimonial slider ---- */
  var testis = document.querySelectorAll('.testi');
  var dotsWrap = document.querySelector('.dots');
  if (testis.length && dotsWrap) {
    var idx = 0, timer;
    testis.forEach(function (_, i) {
      var d = document.createElement('button');
      d.setAttribute('aria-label', 'Show testimonial ' + (i + 1));
      d.addEventListener('click', function () { show(i); restart(); });
      dotsWrap.appendChild(d);
    });
    var dots = dotsWrap.querySelectorAll('button');
    function show(i) {
      idx = i;
      testis.forEach(function (t, k) { t.classList.toggle('active', k === i); });
      dots.forEach(function (d, k) { d.classList.toggle('active', k === i); });
    }
    function restart() { clearInterval(timer); timer = setInterval(function () { show((idx + 1) % testis.length); }, 6000); }
    show(0); restart();
  }

  /* ---- FAQ accordion ---- */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var q = item.querySelector('.faq-q');
    var a = item.querySelector('.faq-a');
    q.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(function (o) {
        o.classList.remove('open'); o.querySelector('.faq-a').style.maxHeight = null;
      });
      if (!isOpen) { item.classList.add('open'); a.style.maxHeight = a.scrollHeight + 'px'; }
    });
  });

  /* ---- Solar calculator ---- */
  var calc = document.getElementById('calc');
  if (calc) {
    var billIn = document.getElementById('bill');
    var typeIn = document.getElementById('ctype');
    var roofIn = document.getElementById('roof');
    var billOut = document.getElementById('billOut');
    var roofOut = document.getElementById('roofOut');
    var rate = 8;            // assumed Rs per unit
    var genPerKw = 1440;     // kWh per kW per year (approx. 4 units/day)
    var costPerKw = { residential: 60000, commercial: 50000, industrial: 45000 };
    function inr(n) { return '₹ ' + Math.round(n).toLocaleString('en-IN'); }
    function subsidy(kw) {
      // PM Surya Ghar: Rs 30,000/kW up to 2 kW, Rs 18,000 for 3rd kW, max Rs 78,000
      if (kw <= 0) return 0;
      if (kw <= 2) return kw * 30000;
      return Math.min(60000 + 18000, 78000);
    }
    function fill(el) { var p = (el.value - el.min) / (el.max - el.min) * 100; el.style.setProperty('--p', p + '%'); }
    function update() {
      fill(billIn); fill(roofIn);
      var bill = +billIn.value, type = typeIn.value, roof = +roofIn.value;
      billOut.textContent = inr(bill);
      roofOut.textContent = roof + ' sq. ft';
      var units = bill / rate;                                  // monthly units
      var kwNeed = Math.max(1, Math.ceil(units / 120));         // 120 units / kW / month
      var kwRoof = Math.max(1, Math.floor(roof / 100));         // ~100 sq ft per kW
      var kw = Math.min(kwNeed, kwRoof);
      var gross = kw * costPerKw[type];
      var sub = type === 'residential' ? subsidy(kw) : 0;
      var net = gross - sub;
      var saving = Math.min(kw * genPerKw, units * 12) * rate;  // yearly
      var payback = saving > 0 ? net / saving : 0;
      document.getElementById('rKw').textContent = kw + ' kW';
      document.getElementById('rCost').textContent = inr(gross);
      document.getElementById('rSub').textContent = type === 'residential' ? inr(sub) : 'Not applicable';
      document.getElementById('rNet').textContent = inr(net);
      document.getElementById('rSave').textContent = inr(saving) + ' / yr';
      document.getElementById('rPay').textContent = payback.toFixed(1) + ' years';
    }
    [billIn, typeIn, roofIn].forEach(function (el) { el.addEventListener('input', update); });
    update();
  }

  /* ---- Blog modal ---- */
  var modal = document.getElementById('blogModal');
  if (modal) {
    var mTitle = modal.querySelector('.m-title');
    var mMeta = modal.querySelector('.m-meta');
    var mBody = modal.querySelector('.m-body');
    document.querySelectorAll('[data-post]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var tpl = document.getElementById(btn.getAttribute('data-post'));
        if (!tpl) return;
        mTitle.textContent = tpl.getAttribute('data-title');
        mMeta.textContent = tpl.getAttribute('data-meta');
        mBody.innerHTML = tpl.innerHTML;
        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
      });
    });
    function closeModal() { modal.classList.remove('open'); document.body.style.overflow = ''; }
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
    modal.querySelector('.modal-close').addEventListener('click', closeModal);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
  }

  /* ---- Contact / enquiry forms -> WhatsApp (works on any static hosting) ---- */
  var WHATSAPP_NUMBER = '919876543210'; // <-- apna WhatsApp number yahan likhein (country code ke saath, bina + ke)
  document.querySelectorAll('form[data-enquiry]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var msg = 'Hello RAIKO Renewable Energy Systems,%0A%0A' +
        'Name: ' + encodeURIComponent(d.get('name') || '') + '%0A' +
        'Phone: ' + encodeURIComponent(d.get('phone') || '') + '%0A' +
        'Email: ' + encodeURIComponent(d.get('email') || '') + '%0A' +
        'Interested in: ' + encodeURIComponent(d.get('service') || '') + '%0A' +
        'Message: ' + encodeURIComponent(d.get('message') || '');
      var note = form.querySelector('.form-msg');
      if (note) { note.textContent = 'Thank you! Opening WhatsApp so you can send your enquiry to our team…'; note.classList.add('show'); }
      window.open('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + msg, '_blank');
      form.reset();
    });
  });
});
