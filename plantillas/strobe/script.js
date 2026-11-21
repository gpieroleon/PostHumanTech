/* ==========================================================================
   STROBE — plantilla para DJ / productor
   Todo es visual: no hay archivos de audio. El "visualizador" y las ondas
   se generan con matemáticas para que parezcan reaccionar a la música.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- CONFIGURACIÓN: lo que cambia por cliente ---------- */
  var CONFIG = {
    whatsapp: '573000000000',   // número con indicativo, sin "+"
    bpm: 126,                   // marca el pulso del visualizador
    barsDesktop: 72,            // barras del visualizador
    barsMobile: 36
  };

  var root = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  /* ---------- Enlaces de WhatsApp ---------- */
  function waUrl(msg) { return 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(msg); }
  $$('[data-wa]').forEach(function (a) { a.href = waUrl(a.getAttribute('data-msg') || 'Hola'); });

  /* Press kit: en la demo no hay archivo */
  var presskit = $('[data-presskit]');
  if (presskit) presskit.addEventListener('click', function (e) {
    e.preventDefault();
    presskit.textContent = 'Press kit: se añade con tu material';
  });

  var year = $('[data-year]');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Cabecera y menú móvil ---------- */
  var header = $('[data-header]');
  var menu = $('[data-menu]');
  var menuBtn = $('[data-menu-btn]');
  function onScrollHeader() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 24); }
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  function setMenu(open) {
    if (!menu || !menuBtn) return;
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.querySelector('.sr-only').textContent = open ? 'Cerrar menú' : 'Abrir menú';
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
  if (menu) menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu && !menu.hidden) { setMenu(false); menuBtn.focus(); } });
  window.addEventListener('resize', function () { if (window.innerWidth >= 960) setMenu(false); });

  /* ---------- Entradas al hacer scroll ---------- */
  var revealEls = $$('[data-reveal]');
  if (reduced || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) {
      /* pequeño escalonado entre hermanos */
      var sibs = el.parentElement ? $$(':scope > [data-reveal]', el.parentElement) : [el];
      el.style.setProperty('--d', (Math.min(sibs.indexOf(el), 5) * 70) + 'ms');
      io.observe(el);
    });
    /* red de seguridad: nada se queda oculto si el observador falla */
    window.addEventListener('load', function () {
      setTimeout(function () {
        revealEls.forEach(function (el) {
          if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-in');
        });
      }, 1200);
    });
  }

  /* ---------- Contadores ---------- */
  function formatCount(v, decimals) {
    return decimals ? v.toFixed(decimals).replace('.', ',') : String(Math.round(v));
  }
  $$('[data-count]').forEach(function (el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    if (reduced || !('IntersectionObserver' in window)) return; /* queda el valor final del HTML */
    var done = false;
    var obs = new IntersectionObserver(function (entries) {
      if (done || !entries[0].isIntersecting) return;
      done = true; obs.disconnect();
      var t0 = performance.now(), dur = 1500;
      (function tick(now) {
        var p = clamp((now - t0) / dur, 0, 1);
        var eased = 1 - Math.pow(1 - p, 4);
        el.textContent = formatCount(target * eased, decimals);
        if (p < 1) requestAnimationFrame(tick); else el.textContent = formatCount(target, decimals);
      })(t0);
    }, { threshold: 0.6 });
    obs.observe(el);
  });

  /* ---------- "Audio" simulado: energía por banda en el instante t ---------- */
  function energy(t, i, n) {
    var beat = Math.pow(1 - ((t * CONFIG.bpm / 60) % 1), 3);          /* golpe de bombo */
    var pos = i / n;
    var low = Math.max(0, 1 - pos * 3.2);                             /* graves a la izquierda */
    var wobble = 0.5 + 0.5 * Math.sin(t * 2.3 + i * 0.42) * Math.sin(t * 0.83 + i * 0.17);
    var shimmer = 0.5 + 0.5 * Math.sin(t * 7.1 + i * 1.9);
    var v = 0.1 + low * (0.35 + 0.55 * beat) + (1 - low) * (0.22 + 0.42 * wobble) + 0.1 * shimmer * (0.4 + 0.6 * beat);
    return clamp(v, 0.04, 1);
  }

  /* ---------- Visualizador del hero + letras del nombre ---------- */
  var canvas = $('[data-visualizer]');
  var hero = $('[data-hero]');
  var letters = $$('[data-name] span');
  var vis = { ctx: null, w: 0, h: 0, n: 0, running: false, visible: true };

  function sizeCanvas() {
    if (!canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var r = canvas.getBoundingClientRect();
    vis.w = Math.max(1, Math.round(r.width)); vis.h = Math.max(1, Math.round(r.height));
    canvas.width = vis.w * dpr; canvas.height = vis.h * dpr;
    vis.ctx = canvas.getContext('2d');
    vis.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    vis.n = vis.w < 700 ? CONFIG.barsMobile : CONFIG.barsDesktop;
  }
  function drawVisualizer(t) {
    var c = vis.ctx; if (!c) return;
    var w = vis.w, h = vis.h, n = vis.n, gap = w < 700 ? 3 : 4;
    var bw = (w - gap * (n - 1)) / n;
    c.clearRect(0, 0, w, h);
    var grad = c.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, '#2a6bff'); grad.addColorStop(1, '#00e5ff');
    c.fillStyle = grad;
    for (var i = 0; i < n; i++) {
      var e = energy(t, i, n);
      var bh = Math.max(2, e * h * 0.92);
      var x = i * (bw + gap);
      c.globalAlpha = 0.28 + e * 0.6;
      c.fillRect(x, h - bh, bw, bh);
      c.globalAlpha = 0.95;                 /* "pico" que flota sobre cada barra */
      c.fillRect(x, h - bh - 6, bw, 2);
    }
    c.globalAlpha = 1;
  }
  function frame(now) {
    if (!vis.running) return;
    var t = now / 1000;
    drawVisualizer(t);
    for (var i = 0; i < letters.length; i++) {
      var e = energy(t, i * 3, 18);
      letters[i].style.transform = 'scale3d(1,' + (0.9 + e * 0.2).toFixed(3) + ',1)';
    }
    requestAnimationFrame(frame);
  }
  function setRunning(on) {
    if (on === vis.running) return;
    vis.running = on;
    if (on) requestAnimationFrame(frame);
  }
  if (canvas) {
    sizeCanvas();
    drawVisualizer(0.31);                   /* fotograma fijo: es lo que ve quien pide menos movimiento */
    var resizeT;
    window.addEventListener('resize', function () {
      clearTimeout(resizeT);
      resizeT = setTimeout(function () { sizeCanvas(); drawVisualizer(0.31); }, 150);
    });
    if (!reduced) {
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          vis.visible = entries[0].isIntersecting;
          setRunning(vis.visible && !document.hidden);
        }, { threshold: 0 }).observe(hero || canvas);
      } else { setRunning(true); }
      document.addEventListener('visibilitychange', function () { setRunning(vis.visible && !document.hidden); });
    }
  }

  /* ---------- Detalles que siguen al cursor (solo escritorio con ratón) ---------- */
  if (finePointer && !reduced) {
    var cursor = $('[data-cursor]');
    var heroName = $('[data-name]');
    var px = 0, py = 0, cx = -100, cy = -100, moved = false, raf = 0;
    root.classList.add('has-cursor');

    function pointerLoop() {
      raf = 0;
      if (cursor) cursor.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
      if (hero && heroName) {
        var r = hero.getBoundingClientRect();
        if (r.bottom > 0) {
          var nx = clamp((cx - r.left) / r.width, 0, 1), ny = clamp((cy - r.top) / r.height, 0, 1);
          hero.style.setProperty('--mx', (nx * 100).toFixed(1) + '%');
          hero.style.setProperty('--my', (ny * 100).toFixed(1) + '%');
          px += ((nx - 0.5) * -26 - px) * 0.12; py += ((ny - 0.5) * -16 - py) * 0.12;
          heroName.style.setProperty('--px', px.toFixed(1) + 'px');
          heroName.style.setProperty('--py', py.toFixed(1) + 'px');
          if (Math.abs((nx - 0.5) * -26 - px) > 0.3) raf = requestAnimationFrame(pointerLoop);
        }
      }
    }
    window.addEventListener('pointermove', function (e) {
      cx = e.clientX; cy = e.clientY;
      if (!moved) { moved = true; }
      if (!raf) raf = requestAnimationFrame(pointerLoop);
    }, { passive: true });
    document.addEventListener('pointerover', function (e) {
      if (cursor) cursor.classList.toggle('is-active', !!e.target.closest('a, button, .venue, [data-play]'));
    });

    /* botones "magnéticos" */
    $$('[data-magnetic]').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        btn.style.transform = 'translate3d(' + ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + 'px,' +
          ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + 'px,0)';
      });
      btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
    });
  }

  /* ---------- Sets: onda y reproducción visual ---------- */
  function seeded(seed) {                    /* números pseudoaleatorios repetibles */
    var s = seed % 2147483647; if (s <= 0) s += 2147483646;
    return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; };
  }
  function fmt(sec) {
    sec = Math.floor(sec);
    var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
    return (h ? h + ':' + (m < 10 ? '0' : '') : '') + (h ? m : (m < 10 ? '0' + m : m)) + ':' + (s < 10 ? '0' : '') + s;
  }
  var sets = $$('[data-set]').map(function (el) {
    var wave = $('[data-wave]', el);
    var rnd = seeded(parseInt(wave.getAttribute('data-seed'), 10) || 1);
    var count = 64, html = '';
    for (var i = 0; i < count; i++) {
      var env = 0.35 + 0.65 * Math.sin(Math.PI * (i + 0.5) / count);
      var h = Math.round(clamp((0.25 + rnd() * 0.75) * env, 0.12, 1) * 100);
      html += '<span style="--h:' + h + ';--i:' + i + '"></span>';
    }
    wave.innerHTML = '<div class="wave-bars">' + html + '</div><div class="wave-bars wave-fill">' + html + '</div>';
    wave.classList.add('is-built');
    var set = {
      el: el, wave: wave, btn: $('[data-play]', el), time: $('[data-elapsed]', el),
      duration: parseFloat(el.getAttribute('data-duration')),
      pos: parseFloat(el.getAttribute('data-start')) * parseFloat(el.getAttribute('data-duration')),
      label: $('.sr-only', el).textContent.replace(/^Reproducir /, ''), playing: false
    };
    paint(set);
    return set;
  });
  function paint(set) {
    set.wave.style.setProperty('--p', (set.pos / set.duration * 100).toFixed(2) + '%');
    set.time.textContent = fmt(set.pos);
  }
  var clock = 0;
  function tickSets() {
    var any = false;
    sets.forEach(function (s) {
      if (!s.playing) return;
      any = true;
      s.pos += 1; if (s.pos >= s.duration) s.pos = 0;
      paint(s);
    });
    if (!any) { clearInterval(clock); clock = 0; }
  }
  function setPlaying(set, on) {
    set.playing = on;
    set.el.classList.toggle('is-playing', on);
    set.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    $('.sr-only', set.btn).textContent = (on ? 'Pausar ' : 'Reproducir ') + set.label;
  }
  sets.forEach(function (set) {
    set.btn.addEventListener('click', function () {
      var on = !set.playing;
      sets.forEach(function (s) { if (s !== set && s.playing) setPlaying(s, false); });   /* solo suena uno */
      setPlaying(set, on);
      if (on && !clock) clock = setInterval(tickSets, 1000);
    });
  });

  /* ---------- Escenarios: tira horizontal fija (escritorio) ---------- */
  var stage = $('[data-stage]');
  if (stage) {
    var track = $('[data-stage-track]', stage);
    var scroller = $('[data-stage-scroller]', stage);
    var bar = $('[data-stage-bar]', stage);
    var pinned = false, travel = 0, ticking = false;

    function layoutStage() {
      var want = !reduced && window.innerWidth >= 960 && window.innerHeight >= 560;
      if (want) {
        stage.classList.add('is-pinned');
        var pad = parseFloat(getComputedStyle(scroller).paddingLeft) || 0;
        travel = Math.max(0, track.scrollWidth - (window.innerWidth - pad * 2));
        stage.style.setProperty('--pin-h', (window.innerHeight + travel) + 'px');
        pinned = travel > 0;
        scroller.removeAttribute('tabindex');
      } else {
        stage.classList.remove('is-pinned');
        stage.style.removeProperty('--pin-h');
        track.style.transform = '';
        scroller.setAttribute('tabindex', '0');
        pinned = false;
      }
      updateStage();
    }
    function updateStage() {
      ticking = false;
      if (!pinned) return;
      var r = stage.getBoundingClientRect();
      var p = clamp(-r.top / (r.height - window.innerHeight), 0, 1);
      track.style.transform = 'translate3d(' + (-p * travel).toFixed(1) + 'px,0,0)';
      if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    }
    window.addEventListener('scroll', function () {
      if (pinned && !ticking) { ticking = true; requestAnimationFrame(updateStage); }
    }, { passive: true });
    var stageT;
    window.addEventListener('resize', function () { clearTimeout(stageT); stageT = setTimeout(layoutStage, 150); });
    layoutStage();
    window.addEventListener('load', layoutStage);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutStage);
  }

  /* ---------- Bio: las palabras se encienden al avanzar el scroll ---------- */
  var statement = $('[data-words]');
  if (statement && !reduced) {
    var words = statement.textContent.trim().split(/\s+/);
    statement.setAttribute('aria-label', words.join(' '));
    statement.innerHTML = words.map(function (w) { return '<span class="w" aria-hidden="true">' + w + '</span>'; }).join(' ');
    statement.classList.add('is-split');
    var spans = $$('.w', statement), wTick = false;
    function updateWords() {
      wTick = false;
      var r = statement.getBoundingClientRect();
      var start = window.innerHeight * 0.88, end = window.innerHeight * 0.38;
      var p = clamp((start - r.top) / (start - end + r.height * 0.6), 0, 1);
      var lit = Math.round(p * spans.length);
      for (var i = 0; i < spans.length; i++) spans[i].classList.toggle('on', i < lit);
    }
    window.addEventListener('scroll', function () { if (!wTick) { wTick = true; requestAnimationFrame(updateWords); } }, { passive: true });
    window.addEventListener('resize', updateWords);
    updateWords();
  }

  /* ---------- Formulario de booking (demo: valida y muestra confirmación) ---------- */
  var form = $('[data-form]');
  var ok = $('[data-form-ok]');
  if (form && ok) {
    var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    function fieldError(input) {
      var v = input.value.trim();
      if (input.required && !v) return true;
      if (input.type === 'email' && v && !EMAIL.test(v)) return true;
      return false;
    }
    function showError(input, bad) {
      var msg = $('[data-error-for="' + input.id + '"]', form);
      input.closest('.field').classList.toggle('has-error', bad);
      if (bad) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
      if (msg) {
        msg.hidden = !bad;
        if (bad) { msg.id = input.id + '-error'; input.setAttribute('aria-describedby', msg.id); }
        else input.removeAttribute('aria-describedby');
      }
    }
    var inputs = $$('input, select, textarea', form);
    inputs.forEach(function (input) {
      input.addEventListener('blur', function () { if (input.value || input.closest('.field').classList.contains('has-error')) showError(input, fieldError(input)); });
      input.addEventListener('input', function () { if (input.closest('.field').classList.contains('has-error')) showError(input, fieldError(input)); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = null;
      inputs.forEach(function (input) {
        var bad = fieldError(input);
        showError(input, bad);
        if (bad && !first) first = input;
      });
      if (first) { first.focus(); return; }
      /* AQUÍ se conecta el envío real (correo, CRM o WhatsApp) al entregar el sitio */
      $('[data-ok-name]', ok).textContent = form.elements.name.value.trim().split(/\s+/)[0];
      form.hidden = true; ok.hidden = false; ok.focus();
    });
    $('[data-form-reset]', ok).addEventListener('click', function () {
      form.reset(); ok.hidden = true; form.hidden = false; form.elements.name.focus();
    });
  }
})();
