/* ==========================================================================
   AURORA — carta, pedido por WhatsApp y reservas
   --------------------------------------------------------------------------
   PARA ADAPTAR A UN CLIENTE edita solo los dos bloques de abajo:
     CONFIG → nombre del negocio y número de WhatsApp
     MENU   → categorías y platos (id único, nombre, descripción, precio, etiquetas)
   Etiquetas disponibles: 'veg' (vegetariano), 'hot' (picante), 'new' (nuevo)
   ========================================================================== */
(function () {
  'use strict';

  var CONFIG = {
    business: 'Brasa Aurora',
    whatsapp: '573000000000',      // indicativo + número, sin signos ni espacios
    storageKey: 'aurora-pedido',
    locale: 'es-CO',
    currencySymbol: '$'
  };

  var MENU = [
    { id: 'entradas', name: 'Entradas', dishes: [
      { id: 'ceviche-mercado', name: 'Ceviche de mercado', desc: 'Pesca del día, leche de tigre de maracuyá, cebolla morada y ají dulce.', price: 32000, tags: ['hot'] },
      { id: 'arepa-chocolo', name: 'Arepa de chócolo y quesillo', desc: 'Asada a la leña, con quesillo fundido y miel de panela.', price: 18000, tags: ['veg'] },
      { id: 'chorizo-casa', name: 'Chorizo de la casa', desc: 'Hecho aquí, ahumado en guayabo, con limón mandarino y arepa tela.', price: 22000, tags: [] },
      { id: 'tartar-atun', name: 'Tartar de atún', desc: 'Atún del Pacífico, cilantro, encurtido de cebolla y gel de lulo.', price: 36000, tags: ['new'] }
    ] },
    { id: 'brasas', name: 'Brasas', dishes: [
      { id: 'asado-tira', name: 'Asado de tira 12 horas', desc: 'Cocción lenta sobre brasas, chimichurri de hierbas y papa criolla.', price: 64000, tags: [] },
      { id: 'lomo-brasa', name: 'Lomo a la brasa', desc: '350 g de lomo viche madurado, brócoli quemado y reducción de vino.', price: 58000, tags: [] },
      { id: 'pollo-campo', name: 'Medio pollo de campo', desc: 'Marinado 24 horas en ají amarillo y naranja agria, con yuca frita.', price: 42000, tags: [] },
      { id: 'costilla-cerdo', name: 'Costilla de cerdo', desc: 'Glaseada con panela y tamarindo, ensalada de repollo y manzana.', price: 48000, tags: [] }
    ] },
    { id: 'mar', name: 'Del mar', dishes: [
      { id: 'pulpo-lena', name: 'Pulpo a la leña', desc: 'Con puré de plátano maduro, aceite de achiote y limón quemado.', price: 62000, tags: [] },
      { id: 'pesca-dia', name: 'Pesca del día', desc: 'Entera o en filete, a las brasas, con arroz de coco y patacón.', price: 54000, tags: [] },
      { id: 'langostinos', name: 'Langostinos al ajillo', desc: 'En cazuela de hierro, mantequilla de ajo asado y pan de masa madre.', price: 49000, tags: ['hot'] }
    ] },
    { id: 'huerta', name: 'De la huerta', dishes: [
      { id: 'coliflor', name: 'Coliflor a la brasa', desc: 'Entera, con tahini de maní, hierbas frescas y aceite de chile.', price: 34000, tags: ['veg', 'hot'] },
      { id: 'ensalada-huerto', name: 'Ensalada del huerto', desc: 'Hojas tiernas, mango biche, queso de cabra y semillas tostadas.', price: 26000, tags: ['veg'] },
      { id: 'mazorca', name: 'Mazorca tatemada', desc: 'Mantequilla de suero costeño, queso costeño y limón.', price: 16000, tags: ['veg'] }
    ] },
    { id: 'postres', name: 'Postres', dishes: [
      { id: 'milhoja-cacao', name: 'Milhoja de cacao', desc: 'Bizcocho de cacao de Tumaco, crema de café y polvo de canela.', price: 19000, tags: ['veg'] },
      { id: 'pina-asada', name: 'Piña asada', desc: 'A la brasa, con helado de coco y crumble de arequipe.', price: 17000, tags: ['veg'] },
      { id: 'flan-queso', name: 'Flan de queso costeño', desc: 'Con caramelo de panela oscura y sal marina.', price: 15000, tags: ['veg'] }
    ] },
    { id: 'bebidas', name: 'Bebidas', dishes: [
      { id: 'old-fashioned', name: 'Old fashioned de panela', desc: 'Ron añejo, panela ahumada, amargo de naranja.', price: 34000, tags: [] },
      { id: 'lulo-aji', name: 'Lulo & ají', desc: 'Ginebra, lulo fresco, hierbabuena y un toque de ají dulce.', price: 32000, tags: ['hot', 'new'] },
      { id: 'limonada-coco', name: 'Limonada de coco', desc: 'La de la costa, bien fría.', price: 12000, tags: ['veg'] },
      { id: 'cafe-origen', name: 'Café de origen', desc: 'Filtrado o espresso, de finca en Jardín, Antioquia.', price: 8000, tags: ['veg'] }
    ] }
  ];

  var TAGS = { veg: ['V', 'tag-veg', 'Vegetariano'], hot: ['Picante', 'tag-hot', 'Picante'], 'new': ['Nuevo', 'tag-new', 'Nuevo'] };

  /* ---------------------------------------------------------------- utilidades */
  var doc = document;
  var root = doc.documentElement;
  root.classList.add('js');
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function money(n) {
    var s;
    try { s = n.toLocaleString(CONFIG.locale); } catch (e) { s = String(n); }
    return CONFIG.currencySymbol + s;
  }
  function el(tag, cls, text) {
    var node = doc.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  var DISHES = {};
  MENU.forEach(function (cat) { cat.dishes.forEach(function (d) { DISHES[d.id] = d; }); });

  /* ---------------------------------------------------------------- pedido (estado) */
  var cart = {};
  try {
    var saved = JSON.parse(window.sessionStorage.getItem(CONFIG.storageKey) || '{}');
    Object.keys(saved).forEach(function (id) {
      var q = parseInt(saved[id], 10);
      if (DISHES[id] && q > 0) cart[id] = Math.min(q, 99);
    });
  } catch (e) { /* sin sessionStorage (modo privado, file://): el pedido vive solo en memoria */ }

  function persist() {
    try { window.sessionStorage.setItem(CONFIG.storageKey, JSON.stringify(cart)); } catch (e) { /* ignorar */ }
  }
  function qty(id) { return cart[id] || 0; }
  function setQty(id, q) {
    if (!DISHES[id]) return;
    q = Math.max(0, Math.min(99, q));
    if (q === 0) delete cart[id]; else cart[id] = q;
    persist();
    renderCart();
    syncDish(id);
  }
  function count() { return Object.keys(cart).reduce(function (n, id) { return n + cart[id]; }, 0); }
  function total() { return Object.keys(cart).reduce(function (n, id) { return n + cart[id] * DISHES[id].price; }, 0); }

  /* ---------------------------------------------------------------- carta */
  var menuEl = $('[data-menu]');
  var tabsEl = $('[data-tabs]');

  function dishAction(id) {
    var wrap = el('div', 'dish-act');
    wrap.setAttribute('data-act', id);
    return wrap;
  }
  function paintAction(wrap) {
    var id = wrap.getAttribute('data-act');
    var q = qty(id);
    var name = DISHES[id].name;
    var hadFocus = wrap.contains(doc.activeElement) ? doc.activeElement.getAttribute('data-step') || 'add' : null;
    wrap.textContent = '';
    if (!q) {
      var add = el('button', 'add-one', '+');
      add.type = 'button';
      add.setAttribute('data-step', '1');
      add.setAttribute('aria-label', 'Agregar ' + name + ' al pedido');
      wrap.appendChild(add);
    } else {
      var st = el('div', 'stepper');
      var minus = el('button', null, '−'); minus.type = 'button'; minus.setAttribute('data-step', '-1'); minus.setAttribute('aria-label', 'Quitar un ' + name);
      var out = el('span', null, String(q)); out.setAttribute('aria-label', q + ' en el pedido');
      var plus = el('button', null, '+'); plus.type = 'button'; plus.setAttribute('data-step', '1'); plus.setAttribute('aria-label', 'Agregar otro ' + name);
      st.appendChild(minus); st.appendChild(out); st.appendChild(plus);
      wrap.appendChild(st);
    }
    if (hadFocus) {
      var target = wrap.querySelector('[data-step="' + (hadFocus === 'add' ? '1' : hadFocus) + '"]') || wrap.querySelector('button');
      if (target) target.focus({ preventScroll: true });
    }
  }
  function syncDish(id) {
    $$('[data-act="' + id + '"]').forEach(paintAction);
    $$('[data-add="' + id + '"]').forEach(function (btn) {
      var q = qty(id);
      btn.textContent = q ? 'Agregado · ' + q : 'Agregar';
      btn.classList.toggle('is-added', q > 0);
    });
  }

  function buildMenu() {
    if (!menuEl || !tabsEl) return;
    var all = el('button', 'tab', 'Todo');
    all.type = 'button'; all.setAttribute('role', 'tab'); all.setAttribute('data-tab', 'all'); all.setAttribute('aria-selected', 'true');
    tabsEl.appendChild(all);

    MENU.forEach(function (cat) {
      var tab = el('button', 'tab', cat.name);
      tab.type = 'button'; tab.setAttribute('role', 'tab'); tab.setAttribute('data-tab', cat.id); tab.setAttribute('aria-selected', 'false');
      var sup = el('sup', null, String(cat.dishes.length)); sup.setAttribute('aria-hidden', 'true');
      tab.appendChild(sup);
      tabsEl.appendChild(tab);

      var group = el('section', 'menu-group');
      group.setAttribute('data-group', cat.id);
      group.setAttribute('aria-label', cat.name);
      group.appendChild(el('h3', 'menu-group-title', cat.name));
      var list = el('div', 'menu-list');
      cat.dishes.forEach(function (d, i) {
        var row = el('article', 'dish');
        row.style.setProperty('--i', i);
        var info = el('div', 'dish-info');
        var name = el('h4', 'dish-name');
        name.style.margin = '0';
        name.style.fontWeight = '400';
        name.appendChild(doc.createTextNode(d.name));
        (d.tags || []).forEach(function (t) {
          if (!TAGS[t]) return;
          var tag = el('span', 'tag ' + TAGS[t][1], TAGS[t][0]);
          tag.setAttribute('title', TAGS[t][2]);
          name.appendChild(tag);
        });
        info.appendChild(name);
        info.appendChild(el('p', 'dish-desc', d.desc));
        info.appendChild(el('p', 'dish-price', money(d.price)));
        row.appendChild(info);
        row.appendChild(dishAction(d.id));
        list.appendChild(row);
      });
      group.appendChild(list);
      menuEl.appendChild(group);
    });

    tabsEl.addEventListener('click', function (e) {
      var tab = e.target.closest('.tab');
      if (!tab) return;
      var id = tab.getAttribute('data-tab');
      $$('.tab', tabsEl).forEach(function (t) { t.setAttribute('aria-selected', t === tab ? 'true' : 'false'); });
      $$('[data-group]', menuEl).forEach(function (g) {
        var show = id === 'all' || g.getAttribute('data-group') === id;
        g.hidden = !show;
        if (show) { /* reinicia la animación de entrada de los platos */
          $$('.dish', g).forEach(function (d) { d.style.animation = 'none'; void d.offsetWidth; d.style.animation = ''; });
        }
      });
      tab.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
      var carta = doc.getElementById('carta');
      var wrapTop = tabsEl.parentNode.getBoundingClientRect().top;
      var navH = parseInt(getComputedStyle(root).getPropertyValue('--nav-h'), 10) || 64;
      if (wrapTop <= navH + 2 && carta) { /* las pestañas están pegadas arriba: vuelve al inicio de la lista */
        var y = menuEl.getBoundingClientRect().top + window.scrollY - navH - tabsEl.parentNode.offsetHeight - 4;
        window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
      }
    });

    menuEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-step]');
      if (!btn) return;
      var id = btn.closest('[data-act]').getAttribute('data-act');
      var step = parseInt(btn.getAttribute('data-step'), 10);
      setQty(id, qty(id) + step);
      if (step > 0) bump();
    });

    Object.keys(DISHES).forEach(syncDish);
  }

  /* Destacados: precio y botón "Agregar" */
  $$('[data-price-of]').forEach(function (node) {
    var d = DISHES[node.getAttribute('data-price-of')];
    if (d) node.textContent = money(d.price);
  });
  doc.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-add]');
    if (!btn) return;
    var id = btn.getAttribute('data-add');
    setQty(id, qty(id) + 1);
    bump();
  });

  /* ---------------------------------------------------------------- panel de pedido */
  var fab = $('.fab');
  var drawer = $('#pedido');
  var scrim = $('.scrim');
  var listEl = $('[data-cart-list]');
  var emptyEl = $('[data-cart-empty]');
  var optsEl = $('[data-cart-opts]');
  var footEl = $('[data-cart-foot]');
  var sendEl = $('[data-cart-send]');
  var nameEl = $('#pNombre');
  var noteEl = $('#pNota');
  var lastFocus = null;

  function bump() {
    if (!fab || reduced) return;
    fab.classList.remove('bump');
    void fab.offsetWidth;
    fab.classList.add('bump');
  }

  function orderMessage() {
    var lines = ['Hola, ' + CONFIG.business + ' 👋 Quiero hacer este pedido:', ''];
    Object.keys(cart).forEach(function (id) {
      var d = DISHES[id];
      lines.push('• ' + cart[id] + ' × ' + d.name + ' — ' + money(cart[id] * d.price));
    });
    lines.push('', 'Total: ' + money(total()));
    var mode = $('input[name="modo"]:checked');
    if (mode) lines.push('Modalidad: ' + mode.value);
    if (nameEl && nameEl.value.trim()) lines.push('Nombre: ' + nameEl.value.trim());
    if (noteEl && noteEl.value.trim()) lines.push('Notas: ' + noteEl.value.trim());
    return lines.join('\n');
  }
  function waUrl(text) { return 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(text); }
  function updateSend() {
    if (!sendEl) return;
    var has = count() > 0;
    sendEl.href = has ? waUrl(orderMessage()) : 'https://wa.me/' + CONFIG.whatsapp;
    sendEl.setAttribute('aria-disabled', has ? 'false' : 'true');
    if (has) sendEl.removeAttribute('tabindex'); else sendEl.setAttribute('tabindex', '-1');
  }

  function renderCart() {
    var n = count();
    var t = total();
    $$('[data-cart-count]').forEach(function (b) { b.textContent = String(n); });
    $$('[data-cart-total]').forEach(function (s) { s.textContent = n ? money(t) : (s.closest('.fab') ? 'Ver carta' : money(0)); });
    if (fab) {
      fab.classList.toggle('is-empty', !n);
      fab.setAttribute('aria-label', n ? 'Abrir tu pedido: ' + n + (n === 1 ? ' producto, ' : ' productos, ') + money(t) : 'Abrir tu pedido (vacío)');
    }
    if (!listEl) return;
    var focusId = null, focusStep = null;
    if (listEl.contains(doc.activeElement)) {
      focusId = doc.activeElement.closest('[data-item]').getAttribute('data-item');
      focusStep = doc.activeElement.getAttribute('data-cart-step');
    }
    listEl.textContent = '';
    Object.keys(cart).forEach(function (id) {
      var d = DISHES[id];
      var li = el('li', 'cart-item');
      li.setAttribute('data-item', id);
      var info = el('div');
      info.appendChild(el('h3', null, d.name));
      info.appendChild(el('p', 'sub', money(d.price) + ' c/u · ' + money(d.price * cart[id])));
      var st = el('div', 'stepper');
      var minus = el('button', null, '−'); minus.type = 'button'; minus.setAttribute('data-cart-step', '-1'); minus.setAttribute('aria-label', 'Quitar un ' + d.name);
      var out = el('span', null, String(cart[id]));
      var plus = el('button', null, '+'); plus.type = 'button'; plus.setAttribute('data-cart-step', '1'); plus.setAttribute('aria-label', 'Agregar otro ' + d.name);
      st.appendChild(minus); st.appendChild(out); st.appendChild(plus);
      li.appendChild(info); li.appendChild(st);
      listEl.appendChild(li);
    });
    if (emptyEl) emptyEl.hidden = n > 0;
    if (optsEl) optsEl.hidden = n === 0;
    if (footEl) footEl.hidden = n === 0;
    if (focusId) {
      var again = $('[data-item="' + focusId + '"] [data-cart-step="' + focusStep + '"]', listEl) || $('[data-cart-close].icon-btn');
      if (again) again.focus({ preventScroll: true });
    }
    updateSend();
  }

  function openDrawer() {
    if (!drawer) return;
    lastFocus = doc.activeElement;
    drawer.hidden = false; scrim.hidden = false;
    void drawer.offsetWidth;
    drawer.classList.add('is-open'); scrim.classList.add('is-open');
    doc.body.classList.add('is-locked');
    if (fab) fab.setAttribute('aria-expanded', 'true');
    var close = $('.icon-btn', drawer);
    if (close) close.focus({ preventScroll: true });
  }
  function closeDrawer() {
    if (!drawer || drawer.hidden) return;
    drawer.classList.remove('is-open'); scrim.classList.remove('is-open');
    doc.body.classList.remove('is-locked');
    if (fab) fab.setAttribute('aria-expanded', 'false');
    var done = function () { drawer.hidden = true; scrim.hidden = true; };
    if (reduced) done(); else window.setTimeout(done, 460);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  if (fab) fab.addEventListener('click', openDrawer);
  $$('[data-cart-close]').forEach(function (b) { b.addEventListener('click', closeDrawer); });
  doc.addEventListener('keydown', function (e) {
    if (!drawer || drawer.hidden) return;
    if (e.key === 'Escape') { closeDrawer(); return; }
    if (e.key !== 'Tab') return; /* mantiene el foco dentro del panel */
    var items = $$('button, a[href], input, textarea, select', drawer).filter(function (n) { return n.offsetParent !== null && n.getAttribute('tabindex') !== '-1'; });
    if (!items.length) return;
    var first = items[0], last = items[items.length - 1];
    if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  if (listEl) listEl.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-cart-step]');
    if (!btn) return;
    var id = btn.closest('[data-item]').getAttribute('data-item');
    setQty(id, qty(id) + parseInt(btn.getAttribute('data-cart-step'), 10));
  });
  var clearBtn = $('[data-cart-clear]');
  if (clearBtn) clearBtn.addEventListener('click', function () {
    Object.keys(cart).forEach(function (id) { delete cart[id]; syncDish(id); });
    persist(); renderCart();
    Object.keys(DISHES).forEach(syncDish);
  });
  if (optsEl) { optsEl.addEventListener('input', updateSend); optsEl.addEventListener('change', updateSend); }
  if (sendEl) sendEl.addEventListener('click', function (e) { if (!count()) e.preventDefault(); });

  /* ---------------------------------------------------------------- reservas */
  var resForm = $('[data-reserva]');
  if (resForm) {
    var dateEl = $('#rFecha');
    var peopleOut = $('[data-people-out]');
    var people = 2;
    var today = new Date();
    var iso = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
    if (dateEl) {
      dateEl.min = iso(today);
      var tomorrow = new Date(today.getTime() + 864e5);
      dateEl.value = iso(tomorrow);
    }
    $$('[data-people]', resForm).forEach(function (b) {
      b.addEventListener('click', function () {
        people = Math.max(1, Math.min(20, people + parseInt(b.getAttribute('data-people'), 10)));
        peopleOut.textContent = String(people);
      });
    });
    resForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('#rNombre').value.trim();
      var err = $('[data-res-error]');
      if (!name || !dateEl.value) {
        err.hidden = false;
        (name ? dateEl : $('#rNombre')).focus();
        return;
      }
      err.hidden = true;
      var parts = dateEl.value.split('-');
      var d = new Date(+parts[0], +parts[1] - 1, +parts[2]);
      var pretty;
      try { pretty = d.toLocaleDateString(CONFIG.locale, { weekday: 'long', day: 'numeric', month: 'long' }); } catch (x) { pretty = dateEl.value; }
      var lines = [
        'Hola, ' + CONFIG.business + ' 👋 Quiero reservar una mesa:', '',
        'Fecha: ' + pretty,
        'Hora: ' + $('#rHora').value,
        'Personas: ' + people,
        'A nombre de: ' + name
      ];
      var note = $('#rNota').value.trim();
      if (note) lines.push('Nota: ' + note);
      var url = waUrl(lines.join('\n'));
      resForm.setAttribute('data-last-url', url);
      window.open(url, '_blank', 'noopener');
    });
  }

  /* ---------------------------------------------------------------- cabecera, parallax, apariciones */
  var nav = $('[data-nav]');
  var media = $('[data-parallax]');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    if (nav) nav.classList.toggle('is-stuck', y > 24);
    if (media && !reduced && y < window.innerHeight * 1.2) {
      media.style.transform = 'translate3d(0,' + (y * 0.16).toFixed(1) + 'px,0) rotate(' + (y * 0.012).toFixed(2) + 'deg)';
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (r) { io.observe(r); });
  } else {
    reveals.forEach(function (r) { r.classList.add('is-in'); });
  }

  var year = $('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());

  buildMenu();
  renderCart();
})();
