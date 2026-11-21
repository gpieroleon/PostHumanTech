/* ==========================================================================
   PRISMA — interacciones
   1. Básico (funciona sin GSAP): menú móvil, formulario, lienzo del reel.
   2. Movimiento con GSAP + ScrollTrigger (solo si cargaron y el visitante
      no pidió movimiento reducido). Los estados ocultos se ponen SIEMPRE
      desde aquí, nunca en el CSS: si algo falla, la página se ve completa.
   ========================================================================== */
(function () {
  'use strict';

  var CONFIG = {
    particles: 1500,          // puntos del lienzo (se reduce en móvil)
    reelWords: ['forma', 'ritmo', 'claridad', 'marca']
  };

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------------------------------------------------------------------
     Menú móvil
     --------------------------------------------------------------------- */
  var menu = $('#menu');
  var menuBtn = $('.menu-btn');

  function setMenu(open) {
    if (!menu || !menuBtn) return;
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.textContent = open ? 'Cerrar' : 'Menú';
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) {
      var first = $('a', menu);
      if (first) first.focus();
      if (window.gsap && !reduce.matches) {
        gsap.fromTo($$('nav a', menu), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'power3.out', stagger: 0.05 });
      }
    }
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); }
      if (e.key === 'Tab' && !menu.hidden) {
        var f = [menuBtn].concat($$('a', menu));
        var i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    window.matchMedia('(min-width: 900px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });
  }

  /* ---------------------------------------------------------------------
     Formulario (sin backend: valida y muestra el estado de éxito)
     Para conectarlo de verdad, envía los datos con fetch() donde dice ENVIAR.
     --------------------------------------------------------------------- */
  var form = $('#contactForm');
  var ok = $('#formOk');

  function check(input) {
    var field = input.closest('.field');
    var err = $('.err', field);
    var v = input.value.trim();
    var msg = '';
    if (!v) msg = 'Este campo es obligatorio.';
    else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = 'Escribe un correo válido, como nombre@empresa.com.';
    else if (input.name === 'message' && v.length < 10) msg = 'Cuéntanos un poco más (mínimo 10 caracteres).';
    field.classList.toggle('bad', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    err.textContent = msg;
    return !msg;
  }

  if (form && ok) {
    var inputs = $$('input, select, textarea', form);
    inputs.forEach(function (i) {
      i.addEventListener('blur', function () { if (i.value || i.closest('.field').classList.contains('bad')) check(i); });
      i.addEventListener('input', function () { if (i.closest('.field').classList.contains('bad')) check(i); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = inputs.filter(function (i) { return !check(i); });
      if (bad.length) { bad[0].focus(); return; }
      /* ENVIAR: aquí va el fetch() al servicio de formularios del cliente */
      var name = $('#fName').value.trim().split(' ')[0];
      $('#okName').textContent = name;
      form.hidden = true;
      ok.hidden = false;
      ok.focus();
    });
    $('#formAgain').addEventListener('click', function () {
      form.reset();
      inputs.forEach(function (i) { i.removeAttribute('aria-invalid'); });
      ok.hidden = true;
      form.hidden = false;
      $('#fName').focus();
    });
  }

  /* ---------------------------------------------------------------------
     Lienzo del reel: nube de puntos 3D que cambia de forma
     (esfera → toro → cubo → onda). Canvas 2D, sin WebGL.
     Se pausa fuera de pantalla o con la pestaña oculta.
     Con movimiento reducido dibuja un solo cuadro estático.
     --------------------------------------------------------------------- */
  var canvas = $('.reel-canvas');
  var reelWord = $('.reel-word');

  function initCanvas() {
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var frame = canvas.parentElement;
    var N = window.innerWidth < 700 ? Math.round(CONFIG.particles * 0.5) : CONFIG.particles;
    var W = 0, H = 0, dpr = 1;
    var shapes = [], pos = new Float32Array(N * 3), seed = new Float32Array(N);
    var shape = 0, morph = 1, rotY = 0.6, rotX = -0.25, tx = 0, ty = 0, tilt = { x: 0, y: 0 };
    var running = false, visible = false, raf = 0, last = 0, shapeClock = 0;

    function build() {
      var s, i, a, b, u, v;
      // esfera (espiral de Fibonacci)
      s = new Float32Array(N * 3);
      for (i = 0; i < N; i++) { a = Math.acos(1 - 2 * (i + 0.5) / N); b = Math.PI * (1 + Math.sqrt(5)) * i; s[i * 3] = Math.sin(a) * Math.cos(b); s[i * 3 + 1] = Math.cos(a); s[i * 3 + 2] = Math.sin(a) * Math.sin(b); }
      shapes.push(s);
      // toro
      s = new Float32Array(N * 3);
      for (i = 0; i < N; i++) { u = (i / N) * Math.PI * 2 * 34; v = (i / N) * Math.PI * 2; var R = 0.78, r = 0.36; s[i * 3] = (R + r * Math.cos(u)) * Math.cos(v); s[i * 3 + 1] = r * Math.sin(u); s[i * 3 + 2] = (R + r * Math.cos(u)) * Math.sin(v); }
      shapes.push(s);
      // cubo (el "cuadrado" de la marca, en 3D)
      s = new Float32Array(N * 3);
      for (i = 0; i < N; i++) { var f = i % 6, p = seed[i] * 2 - 1, q = ((i * 0.6180339) % 1) * 2 - 1, k = 0.72; var c = [[k, p * k, q * k], [-k, p * k, q * k], [p * k, k, q * k], [p * k, -k, q * k], [p * k, q * k, k], [p * k, q * k, -k]][f]; s[i * 3] = c[0]; s[i * 3 + 1] = c[1]; s[i * 3 + 2] = c[2]; }
      shapes.push(s);
      // onda
      s = new Float32Array(N * 3);
      var side = Math.ceil(Math.sqrt(N));
      for (i = 0; i < N; i++) { var gx = (i % side) / side * 2 - 1, gz = Math.floor(i / side) / side * 2 - 1; s[i * 3] = gx * 1.25; s[i * 3 + 1] = Math.sin(gx * 4) * Math.cos(gz * 4) * 0.26; s[i * 3 + 2] = gz * 1.25; }
      shapes.push(s);
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = frame.clientWidth; H = frame.clientHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(dt) {
      var from = shapes[(shape + shapes.length - 1) % shapes.length], to = shapes[shape];
      morph = Math.min(1, morph + dt * 0.55);
      var e = morph < 0.5 ? 4 * morph * morph * morph : 1 - Math.pow(-2 * morph + 2, 3) / 2;
      rotY += dt * 0.22; // giro base
      tx = tilt.x; ty = tilt.y;
      var ry = rotY + tx * 0.9, rx = rotX + ty * 0.6;
      var cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
      var scale = Math.min(W, H) * (W < 700 ? 0.42 : 0.36);
      var ox = W * (W < 900 ? 0.5 : 0.62), oy = H * 0.47;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < N; i++) {
        var j = i * 3;
        var x = from[j] + (to[j] - from[j]) * e, y = from[j + 1] + (to[j + 1] - from[j + 1]) * e, z = from[j + 2] + (to[j + 2] - from[j + 2]) * e;
        var wob = (1 - Math.abs(2 * e - 1)) * 0.35;        // se desordena a mitad del cambio
        x += (seed[i] - 0.5) * wob; y += (seed[(i * 7) % N] - 0.5) * wob; z += (seed[(i * 13) % N] - 0.5) * wob;
        var x1 = x * cy - z * sy, z1 = x * sy + z * cy;
        var y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
        var p = 2.6 / (2.6 + z2);
        var px = ox + x1 * scale * p, py = oy + y1 * scale * p;
        var size = Math.max(0.6, (1.9 - z2) * 0.95 * p);
        var alpha = Math.max(0.12, Math.min(1, 0.72 - z2 * 0.5));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = (i % 5 === 0) ? '#ffb800' : '#f4f4f0';
        ctx.fillRect(px - size / 2, py - size / 2, size, size);   // puntos cuadrados, como la marca
      }
      ctx.globalAlpha = 1;
    }

    function nextShape() {
      shape = (shape + 1) % shapes.length;
      morph = 0;
      if (reelWord) {
        var word = CONFIG.reelWords[shape % CONFIG.reelWords.length];
        if (window.gsap && !reduce.matches) {
          gsap.to(reelWord, { yPercent: -30, opacity: 0, duration: 0.3, ease: 'power2.in', onComplete: function () { reelWord.textContent = word; gsap.fromTo(reelWord, { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'power3.out' }); } });
        } else { reelWord.textContent = word; }
      }
    }

    function loop(now) {
      if (!running) return;
      var dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      shapeClock += dt;
      if (shapeClock > 4.2) { shapeClock = 0; nextShape(); }
      draw(dt);
      raf = requestAnimationFrame(loop);
    }
    function start() { if (running || reduce.matches || !visible || document.hidden) return; running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
    function stop() { running = false; cancelAnimationFrame(raf); }

    for (var i = 0; i < N; i++) seed[i] = (Math.sin(i * 12.9898) * 43758.5453) % 1, seed[i] = seed[i] < 0 ? seed[i] + 1 : seed[i];
    build(); resize(); draw(0);

    window.addEventListener('resize', function () { resize(); if (!running) draw(0); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) start(); else stop(); }, { threshold: 0.05 }).observe(frame);
    } else { visible = true; start(); }
    reduce.addEventListener('change', function () { if (reduce.matches) { stop(); morph = 1; draw(0); } else start(); });

    // el cursor inclina la figura (solo punteros finos)
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      frame.addEventListener('pointermove', function (e) {
        var r = frame.getBoundingClientRect();
        var nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
        if (window.gsap) gsap.to(tilt, { x: nx, y: ny, duration: 0.8, ease: 'power2.out', overwrite: true });
        else { tilt.x = nx; tilt.y = ny; }
      });
    }
  }
  initCanvas();

  /* ---------------------------------------------------------------------
     Movimiento con GSAP
     --------------------------------------------------------------------- */
  if (!window.gsap || !window.ScrollTrigger) return;   // sin GSAP: página estática y completa
  gsap.registerPlugin(ScrollTrigger);

  /* Divide un titular en palabras con máscara (conserva los nodos internos) */
  function split(el) {
    if (el.dataset.splitDone) return $$('.sw > span', el);
    el.dataset.splitDone = '1';
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    var out = [];
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'sw'; w.setAttribute('aria-hidden', 'true');
            var i = document.createElement('span'); i.textContent = part;
            w.appendChild(i); frag.appendChild(w); out.push(i);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && !n.classList.contains('sq') && !n.classList.contains('pill')) {
          walk(n);
        } else if (n.nodeType === 1) {
          out.push(n);   // el cuadrado y la píldora entran como una "palabra" más
        }
      });
    })(el);
    return out;
  }

  var mm = gsap.matchMedia();

  mm.add({
    motion: '(prefers-reduced-motion: no-preference)',
    desktop: '(min-width: 1000px)',
    fine: '(hover: hover) and (pointer: fine)'
  }, function (ctx) {
    var c = ctx.conditions;
    if (!c.motion) return;      // movimiento reducido: no se anima nada
    var cleanup = [];

    /* --- Entrada del hero --- */
    var heroWords = split($('#hero-title'));
    gsap.timeline({ defaults: { ease: 'power4.out' } })
      .from('.site-header > *', { y: -24, opacity: 0, duration: 0.8, stagger: 0.06 }, 0)
      .from(heroWords, { yPercent: 115, duration: 1.1, stagger: 0.07 }, 0.1)
      .from('[data-hero="fade"]', { y: 24, opacity: 0, duration: 0.9, stagger: 0.1 }, 0.55);

    /* --- El reel se abre: de ventana con esquinas a pantalla completa --- */
    gsap.fromTo('.reel-frame',
      { clipPath: 'inset(6% 9% 6% 9% round 28px)' },
      { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
        scrollTrigger: { trigger: '.reel', start: 'top 92%', end: 'top 12%', scrub: true } });
    gsap.from('.reel-word', { xPercent: -12, ease: 'none', scrollTrigger: { trigger: '.reel', start: 'top bottom', end: 'bottom top', scrub: true } });

    /* --- Titulares por palabras --- */
    $$('[data-split]').forEach(function (h) {
      if (h.id === 'hero-title') return;
      gsap.from(split(h), { yPercent: 115, duration: 1, ease: 'power4.out', stagger: 0.06,
        scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
    });

    /* --- Apariciones sencillas --- */
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 90%', once: true,
      onEnter: function (els) { gsap.to(els, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.08, overwrite: true }); }
    });
    gsap.set('[data-reveal]', { y: 36, opacity: 0 });

    /* --- Contadores --- */
    $$('[data-count]').forEach(function (el) {
      var end = parseFloat(el.dataset.count), suf = el.dataset.suffix || '', o = { v: 0 };
      el.textContent = '0' + suf;
      gsap.to(o, { v: end, duration: 1.6, ease: 'power2.out', snap: { v: 1 },
        onUpdate: function () { el.textContent = o.v + suf; },
        scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
    });

    /* --- Tarjetas de trabajo: entran con máscara y el póster hace parallax --- */
    $$('.card').forEach(function (card) {
      var media = $('.card-media', card), poster = $('.poster', card);
      gsap.from(media, { clipPath: 'inset(100% 0% 0% 0% round 14px)', duration: 1.2, ease: 'power4.inOut',
        scrollTrigger: { trigger: card, start: 'top 88%', once: true } });
      gsap.from($$('h3, p', card), { y: 24, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, delay: 0.35,
        scrollTrigger: { trigger: card, start: 'top 88%', once: true } });
      gsap.fromTo(poster, { yPercent: -6, scale: 1.14 }, { yPercent: 6, scale: 1.14, ease: 'none',
        scrollTrigger: { trigger: media, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    /* --- Manifiesto: las palabras se encienden con el scroll --- */
    var man = $('[data-words]');
    if (man) {
      var text = man.textContent.replace(/\s+/g, ' ').trim();
      man.setAttribute('aria-label', text);
      man.innerHTML = text.split(' ').map(function (w) { return '<span class="w" aria-hidden="true">' + w + '</span>'; }).join(' ');
      gsap.fromTo($$('.w', man), { opacity: 0.16 }, { opacity: 1, ease: 'none', stagger: 0.1,
        scrollTrigger: { trigger: man, start: 'top 78%', end: 'bottom 45%', scrub: true } });
    }

    /* --- Método: tira horizontal anclada (solo escritorio) --- */
    if (c.desktop) {
      var method = $('.method'), track = $('.method-track');
      method.classList.add('is-h');
      var dist = function () { return Math.max(0, track.scrollWidth - (window.innerWidth - parseFloat(getComputedStyle($('.method-pin')).paddingLeft) * 2)); };
      gsap.to(track, { x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: { trigger: method, pin: '.method-pin', start: 'top top', end: function () { return '+=' + dist(); }, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 } });
    } else {
      gsap.from('.step', { y: 40, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1,
        scrollTrigger: { trigger: '.method-track', start: 'top 85%', once: true } });
    }

    /* --- Logo gigante del pie --- */
    gsap.from('.logo-xl', { yPercent: 40, opacity: 0, duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: '.footer', start: 'top 92%', once: true } });

    /* --- Cursor y botones magnéticos (ratón) --- */
    if (c.fine) {
      var cursor = $('.cursor'), label = $('span', cursor);
      cursor.classList.add('on');
      var cx = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3' });
      var cy = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3' });
      var move = function (e) { cx(e.clientX); cy(e.clientY); };
      window.addEventListener('pointermove', move);
      $$('[data-cursor]').forEach(function (el) {
        el.addEventListener('pointerenter', function () { label.textContent = el.dataset.cursor; gsap.to(cursor, { scale: 1, duration: 0.35, ease: 'back.out(1.6)' }); });
        el.addEventListener('pointerleave', function () { gsap.to(cursor, { scale: 0, duration: 0.25, ease: 'power2.in' }); });
      });
      $$('.magnetic').forEach(function (el) {
        var mx = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3' });
        var my = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3' });
        el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * 0.3); my((e.clientY - r.top - r.height / 2) * 0.4); });
        el.addEventListener('pointerleave', function () { mx(0); my(0); });
      });
      cleanup.push(function () { window.removeEventListener('pointermove', move); cursor.classList.remove('on'); });
    }

    cleanup.push(function () { var m = $('.method'); if (m) m.classList.remove('is-h'); });
    return function () { cleanup.forEach(function (fn) { fn(); }); };
  });

  /* Las fuentes cambian medidas: recalcular cuando terminen de cargar */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
