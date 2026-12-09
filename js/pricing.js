/* ==========================================================================
   Post Human Technologies — precios por ubicación
   Colombia → pesos (COP) · Europa → euros (EUR) · resto del mundo → dólares (USD)

   Cómo se decide la moneda (en este orden):
     1. ?moneda=cop|eur|usd en la URL (solo para previsualizar/probar).
     2. País detectado por IP en esta sesión (guardado en sessionStorage).
     3. Zona horaria del dispositivo (instantáneo, sin red, funciona en file://).
     4. Consulta del país por IP (api.country.is); si responde, corrige el paso 3.
   Si todo falla, se muestran dólares.

   Para cambiar un precio, edita solo la tabla PRICES.
   ========================================================================== */
(function () {
  'use strict';

  /* Tarifas por tipo de plantilla (pago único):
       onepage  → una página, diseño esencial (portafolio, artista, profesional)
       premium  → una página, diseño premium (animaciones fuertes, video, efectos)
       site     → sitio informativo de varias secciones o páginas
       catalog  → catálogo con pedidos por WhatsApp
       custom   → tienda con pagos en línea o proyecto a medida
     domain = dominio por año, lo paga el cliente aparte del precio de la web. */
  var PRICES = {
    USD: { onepage: 169,    premium: 239,    site: 399,     catalog: 490,     custom: 890,     maintenance: 49,     domain: 15,    budgetLow: 400,     budgetHigh: 1200 },
    COP: { onepage: 690000, premium: 990000, site: 1590000, catalog: 1990000, custom: 2900000, maintenance: 160000, domain: 50000, budgetLow: 1500000, budgetHigh: 4000000 },
    /* Tarifas del 08-dic-2026, según el mercado de cada zona: COP Colombia, EUR Europa (Italia), USD resto (referencia Venezuela/Latam) */
    EUR: { onepage: 390,    premium: 590,    site: 890,     catalog: 1190,    custom: 1900,    maintenance: 45,     domain: 14,    budgetLow: 800,     budgetHigh: 2000 }
  };

  /* Países que ven euros: toda Europa (UE, EEE, Reino Unido, Suiza, Balcanes, microestados) */
  var EUROPE = ('AD AL AT AX BA BE BG BY CH CY CZ DE DK EE ES FI FO FR GB GG GI GR HR HU IE IM IS IT JE ' +
                'LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS SE SI SJ SK SM UA VA XK').split(' ');

  var STORAGE_KEY = 'posthuman-country';
  var GEO_URL = 'https://api.country.is/';

  function currencyForCountry(code) {
    code = String(code || '').toUpperCase();
    if (code === 'CO') return 'COP';
    if (EUROPE.indexOf(code) !== -1) return 'EUR';
    return 'USD';
  }

  function currencyFromTimezone() {
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* sin Intl */ }
    if (tz === 'America/Bogota') return 'COP';
    if (/^Europe\//.test(tz) && !/(Moscow|Istanbul|Kaliningrad|Samara|Volgograd|Saratov|Ulyanovsk|Astrakhan|Kirov|Simferopol)$/.test(tz)) return 'EUR';
    if (/^Atlantic\/(Canary|Madeira|Azores|Reykjavik|Faroe)$/.test(tz)) return 'EUR';
    if (tz === 'Arctic/Longyearbyen') return 'EUR';
    return 'USD';
  }

  function currencyFromUrl() {
    var m = /[?&](?:moneda|currency)=([a-z]{3})\b/i.exec(window.location.search);
    var c = m ? m[1].toUpperCase() : '';
    return PRICES[c] ? c : '';
  }

  function lang() {
    return (window.PostHumanI18n && window.PostHumanI18n.getLang()) || 'es';
  }

  function number(n) {
    /* en → 1,000 · resto → 1.000 (de-DE agrupa también los números de 4 cifras) */
    try { return n.toLocaleString(lang() === 'en' ? 'en-US' : 'de-DE'); }
    catch (e) { return String(n); }
  }

  function amount(n, currency) {
    return (currency === 'EUR' ? '€' : '$') + number(n);
  }

  var current = 'USD';

  /* WhatsApp del estudio: Colombia (precios en COP) → número colombiano; resto del mundo → número italiano */
  var WHATSAPP = {
    CO: { num: '573234517198', label: '+57 323 451 7198' },
    INT: { num: '393514548616', label: '+39 351 454 8616' }
  };
  function whatsapp() { return current === 'COP' ? WHATSAPP.CO : WHATSAPP.INT; }
  function waLink(text) { return 'https://wa.me/' + whatsapp().num + (text ? '?text=' + encodeURIComponent(text) : ''); }
  window.PostHumanWhatsApp = { link: waLink, number: function () { return whatsapp().label; } };

  function render() {
    var table = PRICES[current];
    document.documentElement.setAttribute('data-currency', current);

    document.querySelectorAll('[data-price]').forEach(function (el) {
      var value = table[el.getAttribute('data-price')];
      if (value != null) el.textContent = amount(value, current);
    });
    document.querySelectorAll('[data-price-code]').forEach(function (el) {
      el.textContent = current;
    });

    /* Rangos de presupuesto del formulario: el texto traducido trae {lo} y {hi} */
    var I18n = window.PostHumanI18n;
    document.querySelectorAll('[data-budget]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var text = I18n && key ? I18n.t(key) : el.textContent;
      el.textContent = text
        .replace('{lo}', amount(table.budgetLow, current))
        .replace('{hi}', amount(table.budgetHigh, current));
    });

    document.querySelectorAll('[data-wa]').forEach(function (el) {
      el.setAttribute('href', waLink(I18n ? I18n.t('wa.hello') : ''));
    });
    document.querySelectorAll('[data-wa-num]').forEach(function (el) {
      el.textContent = whatsapp().label;
    });

    var hidden = document.getElementById('fCurrency');
    if (hidden) hidden.value = current;
  }

  function set(currency) {
    if (!PRICES[currency]) return;
    current = currency;
    render();
  }

  /* El cambio de idioma reescribe los textos: volvemos a pintar los precios */
  document.addEventListener('posthuman:langchange', render);

  window.PostHumanPricing = {
    set: set,
    getCurrency: function () { return current; }
  };

  var forced = currencyFromUrl();
  if (forced) { set(forced); return; }

  var savedCountry = '';
  try { savedCountry = window.sessionStorage.getItem(STORAGE_KEY) || ''; } catch (e) { /* sin storage */ }
  if (savedCountry) { set(currencyForCountry(savedCountry)); return; }

  set(currencyFromTimezone());

  if (!window.fetch || window.location.protocol === 'file:') return;
  var controller = window.AbortController ? new AbortController() : null;
  var timer = controller ? setTimeout(function () { controller.abort(); }, 3000) : null;
  fetch(GEO_URL, controller ? { signal: controller.signal } : undefined)
    .then(function (res) { return res.ok ? res.json() : null; })
    .then(function (data) {
      if (timer) clearTimeout(timer);
      if (!data || !data.country) return;
      try { window.sessionStorage.setItem(STORAGE_KEY, data.country); } catch (e) { /* sin storage */ }
      set(currencyForCountry(data.country));
    })
    .catch(function () { /* sin red o bloqueado: se queda la moneda por zona horaria */ });
})();
