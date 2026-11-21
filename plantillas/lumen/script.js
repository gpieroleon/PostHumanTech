/* ==========================================================================
   LUMEN — interacciones (sin dependencias)
   1. Entrada del hero y aparición de secciones al hacer scroll
   2. Menú móvil
   3. Filtro de la galería
   4. Visor de imágenes (teclado, foco atrapado, gesto de deslizar)
   5. Cursor "Ver" y parallax suave del hero (solo ratón / con movimiento)
   6. Formulario de contacto (validación en el navegador, sin servidor)
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- 1. Entradas ---------- */
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { document.body.classList.add('is-ready'); });
  });

  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      /* escalonado: los elementos que entran a la vez aparecen uno tras otro */
      var shown = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.style.setProperty('--d', (shown * 0.08) + 's');
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
        shown += 1;
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- 2. Menú móvil ---------- */
  var menuBtn = $('.top-menu');
  var menu = $('#menu');
  var menuLabel = $('.top-menu-label');

  function setMenu(open) {
    if (!menu || !menuBtn) return;
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuLabel.textContent = open ? 'Cerrar' : 'Menú';
    document.documentElement.style.overflow = open ? 'hidden' : '';
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); }
    });
    window.matchMedia('(min-width: 960px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });
  }

  /* cabecera: se esconde al bajar y vuelve al subir */
  var top = $('.top');
  var lastY = window.scrollY;
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    if (!menu || menu.hidden) top.classList.toggle('is-hidden', y > 160 && y > lastY);
    lastY = y;
  }, { passive: true });
  top.addEventListener('focusin', function () { top.classList.remove('is-hidden'); });

  /* ---------- 3. Filtro de la galería ---------- */
  var grid = $('#grid');
  var shots = $$('.shot', grid);
  var filters = $$('.filter');
  var status = $('#filterStatus');

  function applyFilter(cat) {
    var visible = 0;
    shots.forEach(function (shot) {
      var show = cat === 'todo' || shot.getAttribute('data-cat') === cat;
      shot.hidden = !show;
      if (show) { visible += 1; shot.classList.add('is-in'); }
    });
    if (status) status.textContent = visible + (visible === 1 ? ' imagen' : ' imágenes');
  }

  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (btn.classList.contains('is-active')) return;
      filters.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      var cat = btn.getAttribute('data-filter');
      if (reduceMotion) { applyFilter(cat); return; }
      grid.classList.add('is-switching');
      setTimeout(function () {
        applyFilter(cat);
        grid.classList.remove('is-switching');
      }, 300);
    });
  });

  /* ---------- 4. Visor de imágenes ---------- */
  var lb = $('#lightbox');
  var lbImg = $('#lbImg');
  var lbTitle = $('#lbTitle');
  var lbMeta = $('#lbMeta');
  var lbCount = $('#lbCount');
  var lbStage = $('#lbStage');
  var current = 0;
  var opener = null;

  function visibleShots() { return shots.filter(function (s) { return !s.hidden; }); }

  function showShot(index) {
    var list = visibleShots();
    if (!list.length) return;
    current = (index + list.length) % list.length;
    var shot = list[current];
    var btn = $('.shot-btn', shot);
    var thumb = $('img', shot);

    lbImg.classList.add('is-loading');
    var full = new Image();
    full.onload = full.onerror = function () {
      lbImg.src = full.src;
      lbImg.width = parseInt(btn.getAttribute('data-w'), 10);
      lbImg.height = parseInt(btn.getAttribute('data-h'), 10);
      lbImg.alt = thumb.alt;
      requestAnimationFrame(function () { lbImg.classList.remove('is-loading'); });
    };
    full.src = btn.getAttribute('data-full');

    lbTitle.textContent = $('.shot-t', shot).textContent;
    lbMeta.textContent = $('.shot-m', shot).textContent;
    lbCount.textContent = (current + 1) + ' / ' + list.length;

    /* precarga la siguiente para que el cambio sea inmediato */
    var next = list[(current + 1) % list.length];
    new Image().src = $('.shot-btn', next).getAttribute('data-full');
  }

  function openLightbox(shot, trigger) {
    if (!lb) return;
    opener = trigger;
    if (typeof lb.showModal === 'function') lb.showModal(); else lb.setAttribute('open', '');
    document.documentElement.style.overflow = 'hidden';
    showShot(visibleShots().indexOf(shot));
  }

  function closeLightbox() {
    if (lb.open && typeof lb.close === 'function') lb.close(); else lb.removeAttribute('open');
  }

  if (lb) {
    shots.forEach(function (shot) {
      var btn = $('.shot-btn', shot);
      btn.setAttribute('aria-label', 'Ampliar: ' + $('.shot-t', shot).textContent);
      btn.addEventListener('click', function () { openLightbox(shot, btn); });
    });

    $('#lbClose').addEventListener('click', closeLightbox);
    $('#lbPrev').addEventListener('click', function () { showShot(current - 1); });
    $('#lbNext').addEventListener('click', function () { showShot(current + 1); });

    lb.addEventListener('close', function () {
      document.documentElement.style.overflow = '';
      if (opener) opener.focus({ preventScroll: true });
    });

    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); showShot(current + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); showShot(current - 1); }
      /* foco atrapado: Tab recorre solo los botones del visor */
      if (e.key === 'Tab') {
        var stops = $$('button', lb);
        var first = stops[0], last = stops[stops.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    /* clic en el fondo (fuera de la imagen) cierra */
    lbStage.addEventListener('click', function (e) { if (e.target === lbStage) closeLightbox(); });

    /* deslizar con el dedo */
    var startX = null, startY = null;
    lbStage.addEventListener('pointerdown', function (e) { startX = e.clientX; startY = e.clientY; });
    lbStage.addEventListener('pointerup', function (e) {
      if (startX === null) return;
      var dx = e.clientX - startX, dy = e.clientY - startY;
      startX = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) showShot(current + (dx < 0 ? 1 : -1));
    });
    lbStage.addEventListener('pointercancel', function () { startX = null; });
  }

  /* ---------- 5. Cursor "Ver" y parallax ---------- */
  var cursor = $('#cursor');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (cursor && finePointer && !reduceMotion) {
    document.addEventListener('pointermove', function (e) {
      cursor.style.setProperty('--x', e.clientX + 'px');
      cursor.style.setProperty('--y', e.clientY + 'px');
    }, { passive: true });
    grid.addEventListener('pointerover', function (e) {
      if (e.target.closest('.shot-btn')) cursor.style.setProperty('--s', '1');
    });
    grid.addEventListener('pointerout', function (e) {
      var to = e.relatedTarget;
      if (!to || !to.closest || !to.closest('.shot-btn')) cursor.style.setProperty('--s', '0');
    });
    document.addEventListener('scroll', function () { cursor.style.setProperty('--s', '0'); }, { passive: true });
  }

  var parallaxImg = $('[data-parallax]');
  if (parallaxImg && !reduceMotion) {
    var ticking = false;
    var update = function () {
      ticking = false;
      var y = window.scrollY;
      if (y > window.innerHeight * 1.2) return;
      parallaxImg.style.translate = '0 ' + (y * 0.08).toFixed(1) + 'px';
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
  }

  /* ---------- 6. Formulario de contacto ---------- */
  var form = $('#contactForm');
  var formOk = $('#formOk');
  var MESSAGES = {
    required: 'Este campo es obligatorio.',
    email: 'Escribe un correo válido, por ejemplo nombre@correo.com.'
  };

  function validate(input) {
    var field = input.closest('.field');
    var error = $('.field-error', field);
    if (!error) return true;
    var value = input.value.trim();
    var message = '';
    if (input.required && !value) message = MESSAGES.required;
    else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) message = MESSAGES.email;
    error.textContent = message;
    field.classList.toggle('has-error', !!message);
    if (message) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', error.id); }
    else { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); }
    return !message;
  }

  if (form && formOk) {
    var inputs = $$('input, textarea', form);
    inputs.forEach(function (input) {
      input.addEventListener('blur', function () { if (input.value.trim() || input.closest('.field').classList.contains('has-error')) validate(input); });
      input.addEventListener('input', function () { if (input.closest('.field').classList.contains('has-error')) validate(input); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      inputs.forEach(function (input) { if (!validate(input) && !firstBad) firstBad = input; });
      if (firstBad) { firstBad.focus(); return; }
      /* AQUÍ se conecta el envío real (correo, WhatsApp o un servicio de formularios). */
      form.hidden = true;
      formOk.hidden = false;
      formOk.focus();
    });

    $('#formAgain').addEventListener('click', function () {
      form.reset();
      formOk.hidden = true;
      form.hidden = false;
      $('#fName').focus();
    });
  }
})();
