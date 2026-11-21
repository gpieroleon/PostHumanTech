/* ==========================================================================
   SONORA — interacciones (sin dependencias)
   1 Cabecera · 2 Menú móvil · 3 Apariciones · 4 Reproductor visual · 5 Formulario
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1 · Cabecera: fondo al hacer scroll · botón de WhatsApp ---------- */
  var header = document.querySelector('[data-header]');
  var fab = document.querySelector('.fab');
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
    if (fab) fab.classList.toggle('is-on', window.scrollY > window.innerHeight * 0.55);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 2 · Menú móvil ---------- */
  var burger = document.querySelector('[data-burger]');
  var menu = document.querySelector('[data-menu]');

  function setMenu(open) {
    if (!burger || !menu) return;
    menu.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.querySelector('.sr-only').textContent = open ? 'Cerrar menú' : 'Abrir menú';
    if (header) header.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(menu.hidden); });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 900 && !menu.hidden) setMenu(false);
    });
  }

  /* ---------- 3 · Apariciones al hacer scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 4 · Reproductor visual (demostración, sin audio) ----------
     Para conectar audio real: crea un <audio>, llama a audio.play()/pause()
     dentro de setPlaying() y usa su evento "timeupdate" en lugar del reloj. */
  var player = document.querySelector('[data-player]');
  if (player) {
    var cover = document.querySelector('[data-cover]');
    var tracks = Array.prototype.slice.call(player.querySelectorAll('[data-track]'));
    var playBtn = player.querySelector('[data-play]');
    var playLabel = player.querySelector('[data-play-label]');
    var stateEl = player.querySelector('[data-state]');
    var nowEl = player.querySelector('[data-now]');
    var fill = player.querySelector('[data-fill]');
    var elapsedEl = player.querySelector('[data-elapsed]');
    var totalEl = player.querySelector('[data-total]');

    var current = 0;
    var elapsed = 0;
    var playing = false;
    var clock = null;

    var fmt = function (s) {
      var m = Math.floor(s / 60);
      var r = Math.floor(s % 60);
      return m + ':' + (r < 10 ? '0' : '') + r;
    };
    var len = function (i) { return parseInt(tracks[i].getAttribute('data-len'), 10) || 180; };

    function paint() {
      elapsedEl.textContent = fmt(elapsed);
      fill.style.transform = 'scaleX(' + Math.min(elapsed / len(current), 1) + ')';
    }

    function select(i) {
      current = (i + tracks.length) % tracks.length;
      elapsed = 0;
      tracks.forEach(function (t, n) {
        t.classList.toggle('is-current', n === current);
        if (n === current) t.setAttribute('aria-current', 'true');
        else t.removeAttribute('aria-current');
      });
      nowEl.textContent = tracks[current].getAttribute('data-title');
      totalEl.textContent = fmt(len(current));
      fill.style.transition = 'none';
      paint();
      void fill.offsetWidth; /* reinicia la barra sin animar hacia atrás */
      fill.style.transition = '';
    }

    function tick() {
      elapsed += 1;
      if (elapsed >= len(current)) { select(current + 1); return; }
      paint();
    }

    function setPlaying(on) {
      playing = on;
      playBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      playLabel.textContent = on ? 'Pausar' : 'Reproducir';
      stateEl.textContent = on ? 'Sonando' : 'En pausa';
      player.classList.toggle('is-playing', on);
      if (cover) cover.classList.toggle('is-playing', on);
      clearInterval(clock);
      if (on) clock = setInterval(tick, 1000);
    }

    playBtn.addEventListener('click', function () { setPlaying(!playing); });
    tracks.forEach(function (t, i) {
      t.addEventListener('click', function () {
        if (i === current && playing) { setPlaying(false); return; }
        select(i);
        setPlaying(true);
      });
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && playing) setPlaying(false);
    });
    select(0);
  }

  /* ---------- 5 · Formulario de contacto (validación en el navegador) ----------
     No envía datos: aquí se conecta el servicio de formularios del cliente. */
  var form = document.querySelector('[data-form]');
  var ok = document.querySelector('[data-ok]');
  if (form && ok) {
    var fields = Array.prototype.slice.call(form.querySelectorAll('input, select, textarea'));
    var MESSAGES = {
      name: 'Escribe tu nombre.',
      email: 'Escribe tu correo electrónico.',
      emailBad: 'Revisa el correo: parece incompleto.',
      type: 'Elige el motivo del mensaje.',
      message: 'Cuéntanos un poco más (mínimo 10 caracteres).'
    };

    function check(field) {
      var value = field.value.trim();
      var msg = '';
      if (!value) msg = MESSAGES[field.name];
      else if (field.name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) msg = MESSAGES.emailBad;
      else if (field.name === 'message' && value.length < 10) msg = MESSAGES.message;

      var box = field.closest('.field');
      var err = box.querySelector('.field__error');
      box.classList.toggle('has-error', !!msg);
      field.setAttribute('aria-invalid', msg ? 'true' : 'false');
      err.textContent = msg;
      err.hidden = !msg;
      return !msg;
    }

    fields.forEach(function (field) {
      field.addEventListener('blur', function () { if (field.value || field.closest('.field').classList.contains('has-error')) check(field); });
      field.addEventListener('input', function () { if (field.closest('.field').classList.contains('has-error')) check(field); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      fields.forEach(function (field) { if (!check(field) && !firstBad) firstBad = field; });
      if (firstBad) { firstBad.focus(); return; }

      var first = form.elements.name.value.trim().split(/\s+/)[0];
      ok.querySelector('[data-ok-name]').textContent = first ? ', ' + first : '';
      form.hidden = true;
      ok.hidden = false;
      ok.focus();
    });

    ok.querySelector('[data-again]').addEventListener('click', function () {
      form.reset();
      fields.forEach(function (field) {
        field.closest('.field').classList.remove('has-error');
        field.removeAttribute('aria-invalid');
        var err = field.closest('.field').querySelector('.field__error');
        err.hidden = true;
        err.textContent = '';
      });
      ok.hidden = true;
      form.hidden = false;
      form.elements.name.focus();
    });
  }

  /* Año del pie */
  var year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();
