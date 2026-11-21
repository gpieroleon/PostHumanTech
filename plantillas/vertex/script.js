/* ==========================================================================
   VERTEX — interacciones (sin dependencias)
   Menú móvil · cabecera · apariciones al hacer scroll · contadores ·
   brillo del tablero · formulario de contacto (validación en el navegador)
   ========================================================================== */
(function () {
  'use strict';

  var doc = document.documentElement;
  doc.classList.add('js');
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Cabecera: línea inferior al bajar ---------- */
  var header = document.querySelector('[data-header]');
  function onScroll() {
    if (header) header.classList.toggle('is-stuck', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menú móvil ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  function setMenu(open) {
    if (!toggle || !nav) return;
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) setMenu(false);
    });
  }

  /* ---------- Contadores ---------- */
  function runCounter(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var decimals = (el.getAttribute('data-count').split('.')[1] || '').length;
    function paint(v) {
      el.textContent = v.toFixed(decimals).replace('.', ',');
    }
    if (reduced) { paint(target); return; }
    var start = null;
    var duration = 1600;
    function frame(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      paint(target * eased);
      if (p < 1) window.requestAnimationFrame(frame);
      else paint(target);
    }
    window.requestAnimationFrame(frame);
  }

  /* ---------- Apariciones al hacer scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });

    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        co.unobserve(entry.target);
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { co.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
    counters.forEach(runCounter);
  }

  /* ---------- Brillo del tablero que sigue al cursor ---------- */
  var board = document.querySelector('[data-board]');
  if (board && !reduced && window.matchMedia('(pointer: fine)').matches) {
    board.addEventListener('pointermove', function (e) {
      var r = board.getBoundingClientRect();
      board.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      board.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  }

  /* ---------- Año del pie ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Formulario de contacto ----------
     No envía a ningún servidor: valida y muestra el mensaje de éxito.
     Para un cliente real, conecta aquí su servicio de formularios. */
  var form = document.getElementById('contactForm');
  var success = document.getElementById('formSuccess');
  if (form && success) {
    var MSG = {
      required: 'Este campo es obligatorio.',
      email: 'Escribe un correo válido, por ejemplo nombre@empresa.com.',
      consent: 'Necesitamos tu autorización para responderte.'
    };
    var fields = form.querySelectorAll('input, select, textarea');

    function validate(input) {
      var wrap = input.closest('.field, .check');
      if (!wrap) return true;
      var error = '';
      var value = input.type === 'checkbox' ? input.checked : input.value.trim();
      if (input.required && !value) error = input.type === 'checkbox' ? MSG.consent : MSG.required;
      else if (input.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) error = MSG.email;
      wrap.classList.toggle('has-error', !!error);
      input.setAttribute('aria-invalid', error ? 'true' : 'false');
      var out = wrap.querySelector('.error');
      if (out) out.textContent = error;
      return !error;
    }

    fields.forEach(function (input) {
      input.addEventListener('blur', function () { validate(input); });
      input.addEventListener('input', function () {
        var wrap = input.closest('.field, .check');
        if (wrap && wrap.classList.contains('has-error')) validate(input);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      fields.forEach(function (input) { if (!validate(input)) ok = false; });
      if (!ok) {
        var first = form.querySelector('[aria-invalid="true"]');
        if (first) first.focus();
        return;
      }
      var name = (form.querySelector('#fName').value.trim().split(' ')[0]) || '';
      var who = success.querySelector('[data-name]');
      if (who) who.textContent = name ? ', ' + name : '';
      form.hidden = true;
      success.hidden = false;
      success.focus();
    });

    var again = document.getElementById('formAgain');
    if (again) {
      again.addEventListener('click', function () {
        form.reset();
        form.querySelectorAll('.has-error').forEach(function (el) { el.classList.remove('has-error'); });
        success.hidden = true;
        form.hidden = false;
        form.querySelector('#fName').focus();
      });
    }
  }
})();
