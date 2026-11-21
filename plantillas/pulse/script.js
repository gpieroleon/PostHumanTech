/* ==========================================================================
   PULSE — interacciones
   Todo es mejora progresiva: sin este archivo la página se lee completa.
   Con "reducir movimiento" activado en el sistema, no se anima nada.
   ========================================================================== */
(function () {
  'use strict';
  window.__pulse = true;

  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* ---------- Año del pie ---------- */
  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Menú móvil ---------- */
  var toggle = $('#navToggle');
  var navLinks = $('#navLinks');
  function setMenu(open) {
    doc.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (toggle && navLinks) {
    toggle.addEventListener('click', function () { setMenu(!doc.classList.contains('nav-open')); });
    navLinks.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.matchMedia('(min-width: 901px)').addEventListener('change', function () { setMenu(false); });
  }

  /* ---------- Texto que sube palabra por palabra ([data-split]) ---------- */
  if (!reduce) {
    $$('[data-split]').forEach(function (el) {
      var words = el.textContent.trim().split(/\s+/);
      el.setAttribute('aria-label', words.join(' '));
      el.textContent = '';
      words.forEach(function (word, i) {
        var outer = document.createElement('span');
        outer.className = 'w';
        outer.setAttribute('aria-hidden', 'true');
        var inner = document.createElement('span');
        inner.style.setProperty('--i', i);
        inner.textContent = word;
        outer.appendChild(inner);
        el.appendChild(outer);
        if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
      });
    });
  }

  /* ---------- Aparición al entrar en pantalla ---------- */
  var revealables = $$('[data-reveal], [data-split], .final-title');
  if (reduce || !('IntersectionObserver' in window)) {
    revealables.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealables.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Contadores ---------- */
  var counters = $$('[data-count]');
  var fmt = function (n) { return n.toLocaleString('de-DE'); }; /* 1.240 */
  if (!reduce && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        cio.unobserve(entry.target);
        var el = entry.target;
        var target = parseInt(el.getAttribute('data-count'), 10);
        var start = null;
        var dur = 1600;
        (function step(ts) {
          if (start === null) start = ts;
          var p = clamp((ts - start) / dur, 0, 1);
          var eased = 1 - Math.pow(1 - p, 4);
          el.textContent = fmt(Math.round(target * eased));
          if (p < 1) requestAnimationFrame(step);
        })(performance.now());
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { el.textContent = '0'; cio.observe(el); });
  }

  /* ---------- Horario: pestañas por día ---------- */
  var tabs = $$('.tab');
  var panels = $$('.panel');
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach(function (p) {
      var on = p.id === tab.getAttribute('aria-controls');
      p.hidden = !on;
      p.classList.remove('is-entering');
      if (on) { void p.offsetWidth; p.classList.add('is-entering'); }
    });
    if (focus) tab.focus();
  }
  if (tabs.length) {
    /* Abre el día de hoy (domingo → lunes) */
    var today = new Date().getDay();
    var initial = tabs[today === 0 ? 0 : today - 1] || tabs[0];
    selectTab(initial, false);
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { selectTab(tab, false); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') next = tabs[0];
        if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); selectTab(next, true); }
      });
    });
  }

  /* ---------- Preguntas: solo una abierta ---------- */
  var faqs = $$('.faq-item');
  faqs.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (!item.open) return;
      faqs.forEach(function (other) { if (other !== item) other.open = false; });
    });
  });

  /* ---------- Efectos ligados al scroll ---------- */
  var nav = $('#nav');
  var bar = $('.progress span');
  var hero = $('.hero');
  var programs = $('.programs');
  var sticky = $('.programs-sticky');
  var track = $('.programs-track');
  var slideWords = $$('[data-scrollx]');
  var pinDistance = 0;
  var pinned = false;

  function layoutPin() {
    if (!programs || !track) return;
    var want = !reduce && window.matchMedia('(min-width: 900px) and (min-height: 620px)').matches;
    programs.classList.toggle('is-pinned', want);
    pinned = want;
    track.style.transform = '';
    if (!want) { programs.style.height = ''; return; }
    pinDistance = Math.max(0, track.scrollWidth - window.innerWidth);
    programs.style.height = 'calc(100vh + ' + pinDistance + 'px)';
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }
  function update() {
    ticking = false;
    var y = window.scrollY;
    var vh = window.innerHeight;

    if (nav) nav.classList.toggle('scrolled', y > 24);
    if (bar) {
      var max = doc.scrollHeight - vh;
      bar.style.transform = 'scaleX(' + (max > 0 ? clamp(y / max, 0, 1) : 0) + ')';
    }
    if (reduce) return;

    if (hero && y < vh * 1.2) hero.style.setProperty('--s', clamp(y / vh, 0, 1).toFixed(4));

    if (pinned) {
      var top = programs.getBoundingClientRect().top;
      var p = pinDistance > 0 ? clamp(-top / pinDistance, 0, 1) : 0;
      track.style.transform = 'translate3d(' + (-p * pinDistance).toFixed(1) + 'px,0,0)';
    }

    slideWords.forEach(function (el) {
      var r = el.parentNode.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var prog = (vh - r.top) / (vh + r.height); /* 0 al entrar, 1 al salir */
      var dir = parseFloat(el.getAttribute('data-scrollx')) || 1;
      el.style.transform = 'translate3d(' + (dir * prog * 32).toFixed(2) + 'vw,0,0)';
    });
  }

  layoutPin();
  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { layoutPin(); update(); });
  window.addEventListener('load', function () { layoutPin(); update(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { layoutPin(); update(); });

  /* ---------- Detalles que reaccionan al cursor (solo escritorio) ---------- */
  if (!reduce && finePointer) {
    /* Capas del hero con profundidad */
    var layers = $$('[data-depth]');
    var mx = 0, my = 0, cx = 0, cy = 0;
    var cursor = $('.cursor');
    var px = -100, py = -100, qx = -100, qy = -100;
    var raf = null;

    function loop() {
      cx += (mx - cx) * 0.08;
      cy += (my - cy) * 0.08;
      layers.forEach(function (el) {
        var d = parseFloat(el.getAttribute('data-depth'));
        el.style.transform = 'translate3d(' + (cx * d * -220).toFixed(1) + 'px,' + (cy * d * -220).toFixed(1) + 'px,0)';
      });
      qx += (px - qx) * 0.22;
      qy += (py - qy) * 0.22;
      if (cursor) cursor.style.transform = 'translate3d(' + qx.toFixed(1) + 'px,' + qy.toFixed(1) + 'px,0)';
      var settled = Math.abs(mx - cx) < 0.001 && Math.abs(my - cy) < 0.001 && Math.abs(px - qx) < 0.1 && Math.abs(py - qy) < 0.1;
      raf = settled ? null : requestAnimationFrame(loop);
    }
    window.addEventListener('mousemove', function (e) {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
      px = e.clientX; py = e.clientY;
      doc.classList.add('has-cursor');
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    document.addEventListener('mouseleave', function () { doc.classList.remove('has-cursor'); });

    /* El punto crece sobre lo interactivo */
    document.addEventListener('mouseover', function (e) {
      if (cursor) cursor.classList.toggle('is-big', !!e.target.closest('a, button, summary, .program'));
    });

    /* Botones magnéticos */
    $$('.magnetic').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2);
        var dy = e.clientY - (r.top + r.height / 2);
        btn.style.transform = 'translate3d(' + (dx * 0.22).toFixed(1) + 'px,' + (dy * 0.3).toFixed(1) + 'px,0)';
      });
      btn.addEventListener('mouseleave', function () { btn.style.transform = ''; });
    });

    /* Tarjetas que se inclinan */
    $$('.tilt').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var rx = ((e.clientY - r.top) / r.height - 0.5) * -9;
        var ry = ((e.clientX - r.left) / r.width - 0.5) * 11;
        card.style.setProperty('--rx', rx.toFixed(2) + 'deg');
        card.style.setProperty('--ry', ry.toFixed(2) + 'deg');
      });
      card.addEventListener('mouseleave', function () {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }
})();
