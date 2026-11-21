/* ==========================================================================
   ORBIT — interacción y movimiento
   1) Funciones básicas (menú, preguntas, planes, formulario): sin dependencias.
   2) Movimiento con GSAP + ScrollTrigger (vendor/). Si GSAP no carga o el
      visitante pide menos movimiento, la página queda completa y quieta:
      los estados iniciales "ocultos" se ponen SOLO desde aquí, nunca en CSS.
   ========================================================================== */
(function () {
  'use strict';

  var CONFIG = {
    whatsapp: '573000000000',                       /* número de WhatsApp del cliente */
    saludo: 'Hola Palanca, quiero la auditoría de caja para mi negocio.'
  };

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Año del pie ---------- */
  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Menú móvil ---------- */
  var toggle = $('#navToggle');
  var menu = $('#mobileMenu');
  function setMenu(open) {
    if (!toggle || !menu) return;
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  }
  if (toggle && menu) {
    toggle.addEventListener('click', function () { setMenu(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 980) setMenu(false); });
  }

  /* ---------- Preguntas: una abierta a la vez ---------- */
  var faqs = $$('.faq details');
  faqs.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) faqs.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  /* ---------- Planes: preseleccionan el plan en el formulario ---------- */
  var planSelect = $('#fPlan');
  $$('.plan-cta').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var plan = btn.getAttribute('data-plan');
      if (planSelect && plan) planSelect.value = plan;
      var wa = $('#waMain');
      if (wa && plan) {
        wa.href = 'https://wa.me/' + CONFIG.whatsapp + '?text=' +
          encodeURIComponent('Hola Palanca, me interesa el plan ' + plan + '.');
      }
    });
  });

  /* ---------- Formulario (validación; no envía nada) ---------- */
  var form = $('#form');
  var ok = $('#formOk');
  if (form && ok) {
    var fields = [
      { el: $('#fNombre'), err: $('#eNombre'), test: function (v) { return v.trim().length >= 2; } },
      { el: $('#fNegocio'), err: $('#eNegocio'), test: function (v) { return v.trim().length >= 2; } },
      { el: $('#fCorreo'), err: $('#eCorreo'), test: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); } }
    ];
    var check = function (f) {
      var good = f.test(f.el.value);
      f.err.hidden = good;
      f.el.parentNode.classList.toggle('bad', !good);
      f.el.setAttribute('aria-invalid', good ? 'false' : 'true');
      if (!good) f.el.setAttribute('aria-describedby', f.err.id); else f.el.removeAttribute('aria-describedby');
      return good;
    };
    fields.forEach(function (f) {
      f.el.addEventListener('blur', function () { if (f.el.value) check(f); });
      f.el.addEventListener('input', function () { if (f.el.parentNode.classList.contains('bad')) check(f); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      fields.forEach(function (f) { if (!check(f) && !firstBad) firstBad = f.el; });
      if (firstBad) { firstBad.focus(); return; }
      /* PUNTO DE CONEXIÓN: aquí va el envío real (fetch a tu servicio de formularios). */
      $('#okNombre').textContent = fields[0].el.value.trim().split(' ')[0];
      form.hidden = true;
      ok.hidden = false;
      ok.focus();
    });
    $('#formAgain').addEventListener('click', function () {
      form.reset();
      ok.hidden = true;
      form.hidden = false;
      fields[0].el.focus();
    });
  }

  /* ==========================================================================
     MOVIMIENTO (GSAP)
     ========================================================================== */
  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger) return;          /* sin GSAP: página estática y completa */
  gsap.registerPlugin(ScrollTrigger);

  var fmt = function (n, dec) {
    return n.toLocaleString('es-CO', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  };

  var mm = gsap.matchMedia();
  mm.add({
    motion: '(prefers-reduced-motion: no-preference)',
    desktop: '(min-width: 981px)',
    fine: '(hover: hover) and (pointer: fine)'
  }, function (ctx) {
    var c = ctx.conditions;
    if (!c.motion) return;                       /* menos movimiento: no se anima nada */

    /* ---------- Hero: entrada en una sola línea de tiempo ---------- */
    var tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.from('.hero-title .ln-in', { yPercent: 115, duration: 0.9, stagger: 0.09 })
      .from('.hl-bg', { scaleX: 0, duration: 0.55, ease: 'power3.inOut' }, '-=0.45')
      .from('.strike-line', { scaleX: 0, duration: 0.5, ease: 'power3.inOut' }, '-=0.2')
      .from('.hero .sticker', { scale: 0, rotation: '+=40', duration: 0.6, stagger: 0.1, ease: 'back.out(2.2)' }, '-=0.5')
      .from('.badge', { scale: 0, rotation: -140, duration: 0.9, ease: 'back.out(1.6)' }, '-=0.7')
      .from('.hero-sub, .hero-actions', { y: 24, opacity: 0, duration: 0.7, stagger: 0.1 }, '-=0.7')
      .from('.nav-pill', { y: -80, opacity: 0, duration: 0.7 }, 0.15);

    /* sello: gira siempre y acelera con la velocidad del scroll */
    var spin = gsap.to('.badge-ring', { rotation: 360, duration: 22, ease: 'none', repeat: -1, transformOrigin: '50% 50%' });
    var slow = gsap.quickTo(spin, 'timeScale', { duration: 0.6, ease: 'power2.out' });
    ScrollTrigger.create({
      trigger: '.hero', start: 'top top', end: 'bottom top',
      onUpdate: function (self) { slow(1 + Math.min(Math.abs(self.getVelocity()) / 260, 9)); },
      onLeave: function () { slow(1); }, onLeaveBack: function () { slow(1); }
    });
    gsap.to('.hero .sticker', { yPercent: -60, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '60% top', scrub: 0.6 } });

    /* ---------- Tablero: aparece, se dibuja la curva y crecen las barras ---------- */
    var board = gsap.timeline({ scrollTrigger: { trigger: '#board', start: 'top 82%', once: true } });
    board.from('#board', { y: 70, opacity: 0, duration: 0.8, ease: 'power3.out' })
      .from('.board-chart .curve', { strokeDashoffset: 1, duration: 1.4, ease: 'power2.inOut' }, '-=0.3')
      .from('.board-chart .area, .board-chart .dot', { opacity: 0, duration: 0.5 }, '-=0.4')
      .from('.board-rows .bar i', { scaleX: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out' }, '-=1.2')
      .from('.float', { scale: 0.6, opacity: 0, duration: 0.6, stagger: 0.15, ease: 'back.out(1.8)' }, '-=0.6');
    if (c.desktop) {
      gsap.to('.float-a', { y: -12, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      gsap.to('.float-b', { y: 10, duration: 3.1, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    }
    gsap.from('.stats li', {
      y: 40, opacity: 0, duration: 0.6, stagger: 0.12, ease: 'power3.out',
      scrollTrigger: { trigger: '.stats', start: 'top 88%', once: true }
    });

    /* ---------- Entradas genéricas ([data-rise]) ---------- */
    var rise = $$('[data-rise]');
    gsap.set(rise, { y: 36, opacity: 0 });
    ScrollTrigger.batch(rise, {
      start: 'top 90%', once: true,
      onEnter: function (els) { gsap.to(els, { y: 0, opacity: 1, duration: 0.7, stagger: 0.09, ease: 'power3.out', overwrite: true }); }
    });

    /* ---------- Fugas: las tarjetas se reparten como naipes ---------- */
    gsap.from('.leak', {
      x: function (i) { return 140 + i * 40; }, y: 60, rotation: function (i) { return 10 + i * 4; }, opacity: 0,
      duration: 0.8, stagger: 0.13, ease: 'back.out(1.3)',
      scrollTrigger: { trigger: '.leaks', start: 'top 82%', once: true }
    });

    /* ---------- Modos: números gigantes con paralaje y columnas que crecen ---------- */
    $$('.mode').forEach(function (mode) {
      gsap.fromTo($('.bignum', mode), { yPercent: 35 }, {
        yPercent: -35, ease: 'none', scrollTrigger: { trigger: mode, start: 'top bottom', end: 'bottom top', scrub: 0.5 }
      });
    });
    gsap.from('.mini-cols i', {
      scaleY: 0, duration: 0.7, stagger: 0.07, ease: 'back.out(1.4)',
      scrollTrigger: { trigger: '.mini', start: 'top 80%', once: true }
    });
    gsap.from('.crew li', {
      x: -40, opacity: 0, duration: 0.55, stagger: 0.1, ease: 'power3.out',
      scrollTrigger: { trigger: '.crew', start: 'top 80%', once: true }
    });

    /* ---------- Sectores: las píldoras caen y rebotan ---------- */
    gsap.from('.pile li', {
      y: function () { return -260 - Math.random() * 160; },
      rotation: function () { return gsap.utils.random(-50, 50); },
      opacity: 0, duration: 1.1, ease: 'bounce.out', stagger: { each: 0.07, from: 'random' },
      scrollTrigger: { trigger: '.pile', start: 'top 78%', once: true }
    });

    /* ---------- Método: franja horizontal fijada (solo escritorio) ---------- */
    if (c.desktop) {
      var strip = $('#strip');
      var track = $('#stripTrack');
      var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
      strip.classList.add('is-pinned');
      strip.scrollLeft = 0;
      gsap.to(track, {
        x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: {
          trigger: '.method', start: 'top top', end: function () { return '+=' + dist(); },
          pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1
        }
      });
      return function () { strip.classList.remove('is-pinned'); gsap.set(track, { clearProps: 'transform' }); };
    } else {
      gsap.from('.step', {
        x: 80, opacity: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: '#strip', start: 'top 85%', once: true }
      });
    }
  });

  /* Bloques que no dependen del "return" de la franja: en su propio matchMedia */
  mm.add({ motion: '(prefers-reduced-motion: no-preference)', fine: '(hover: hover) and (pointer: fine)' }, function (ctx) {
    if (!ctx.conditions.motion) return;

    /* ---------- Contadores ---------- */
    $$('[data-count]').forEach(function (el) {
      var end = parseFloat(el.getAttribute('data-count'));
      var dec = parseInt(el.getAttribute('data-dec') || '0', 10);
      var pre = el.getAttribute('data-prefix') || '';
      var suf = el.getAttribute('data-suffix') || '';
      var finalText = el.textContent;
      var o = { v: 0 };
      el.textContent = pre + fmt(0, dec) + suf;
      gsap.to(o, {
        v: end, duration: 1.8, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        onUpdate: function () { el.textContent = pre + fmt(o.v, dec) + suf; },
        onComplete: function () { el.textContent = finalText; }
      });
    });
    gsap.from('.counters', {
      y: 50, opacity: 0, duration: 0.8, ease: 'power3.out',
      scrollTrigger: { trigger: '.counters', start: 'top 90%', once: true }
    });

    /* ---------- Planes: la tarjeta destacada se inclina al entrar ---------- */
    gsap.from('.sticker-plan', {
      scale: 0, rotation: 60, duration: 0.6, ease: 'back.out(2.4)',
      scrollTrigger: { trigger: '.plan-hot', start: 'top 75%', once: true }
    });

    /* ---------- Puntero fino: botones magnéticos y sello que sigue al cursor ---------- */
    if (ctx.conditions.fine) {
      $$('.btn-mag').forEach(function (btn) {
        var xTo = gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power3.out' });
        var yTo = gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power3.out' });
        var move = function (e) {
          var r = btn.getBoundingClientRect();
          xTo((e.clientX - (r.left + r.width / 2)) * 0.25);
          yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
        };
        var leave = function () { xTo(0); yTo(0); };
        btn.addEventListener('mousemove', move);
        btn.addEventListener('mouseleave', leave);
      });
      var hero = $('.hero');
      var icon = $('.badge-icon');
      if (hero && icon) {
        var ix = gsap.quickTo(icon, 'x', { duration: 0.6, ease: 'power3.out' });
        var iy = gsap.quickTo(icon, 'y', { duration: 0.6, ease: 'power3.out' });
        var ir = gsap.quickTo(icon, 'rotation', { duration: 0.6, ease: 'power3.out' });
        hero.addEventListener('mousemove', function (e) {
          var nx = e.clientX / window.innerWidth - 0.5;
          var ny = e.clientY / window.innerHeight - 0.5;
          ix(nx * 22); iy(ny * 22); ir(nx * 24);
        });
      }
    }
  });

  /* Las fuentes cambian medidas: recalcula los disparadores cuando terminan de cargar */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
