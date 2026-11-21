/* ==========================================================================
   Post Human Technologies — barra de "Vista previa" de las plantillas
   Se incluye al final de cada demo:

     <script src="../preview-bar.js" data-template="Aurora" data-tier="catalog" defer></script>

   data-template → nombre de la plantilla (se pasa al formulario de contacto)
   data-tier     → clave de precio en js/pricing.js (onepage | premium | site | catalog)

   Pinta una barra fija abajo con el nombre, el precio en la moneda del
   visitante y los botones "Volver" / "Quiero esta plantilla".
   Publica su altura en la variable CSS --ph-preview-bar para que la demo pueda
   subir sus elementos flotantes:  bottom: calc(var(--ph-preview-bar, 0px) + 16px)
   Al entregar el sitio a un cliente, basta con borrar la etiqueta <script>.
   ========================================================================== */
(function () {
  'use strict';

  var script = document.currentScript;
  if (!script) return;
  var template = script.getAttribute('data-template') || '';
  var tier = script.getAttribute('data-tier') || 'onepage';
  var root = new URL('../', script.src).href; /* raíz del sitio de Post Human */

  var TEXT = {
    es: { label: 'Vista previa', from: 'desde', back: 'Volver', choose: 'Quiero esta plantilla', aria: 'Vista previa de plantilla de Post Human' },
    en: { label: 'Preview', from: 'from', back: 'Back', choose: 'I want this template', aria: 'Post Human template preview' },
    it: { label: 'Anteprima', from: 'da', back: 'Indietro', choose: 'Voglio questo template', aria: 'Anteprima del template Post Human' },
    pt: { label: 'Pré-visualização', from: 'desde', back: 'Voltar', choose: 'Quero este template', aria: 'Pré-visualização do template Post Human' }
  };
  var lang = 'es';
  try {
    var saved = window.localStorage.getItem('posthuman-lang');
    if (saved && TEXT[saved]) lang = saved;
  } catch (e) { /* sin storage: español */ }
  var t = TEXT[lang];

  var css =
    '.phb{all:initial;position:fixed;left:0;right:0;bottom:0;z-index:2147483000;display:flex;align-items:center;gap:14px;' +
    'box-sizing:border-box;padding:10px 16px;padding-bottom:calc(10px + env(safe-area-inset-bottom,0px));' +
    'background:rgba(12,13,15,.94);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);' +
    'border-top:1px solid rgba(255,255,255,.14);color:#f4f5f6;' +
    'font:500 14px/1.3 Inter,system-ui,-apple-system,"Segoe UI",sans-serif}' +
    '.phb *{box-sizing:border-box;font:inherit;color:inherit}' +
    '.phb-logo{display:block;height:26px;width:auto;flex:none}' +
    '.phb-info{display:flex;flex-direction:column;min-width:0;margin-right:auto}' +
    '.phb-label{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#9aa0a8}' +
    '.phb-name{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.phb-price{color:#9aa0a8;font-weight:500}' +
    '.phb-price strong{color:#c9f24b;font-weight:600}' +
    '.phb-btn{display:inline-flex;align-items:center;justify-content:center;flex:none;min-height:40px;padding:0 16px;' +
    'border-radius:999px;text-decoration:none;font-weight:600;white-space:nowrap;cursor:pointer;transition:transform .2s,background .2s}' +
    '.phb-btn:focus-visible{outline:2px solid #c9f24b;outline-offset:2px}' +
    '.phb-back{border:1px solid rgba(255,255,255,.18);background:transparent}' +
    '.phb-back:hover{background:rgba(255,255,255,.08)}' +
    '.phb-choose{background:#c9f24b;color:#151a04}' +
    '.phb-choose:hover{transform:translateY(-1px)}' +
    '@media (max-width:640px){.phb{gap:8px;padding-left:10px;padding-right:10px}.phb-logo{display:none}' +
    '.phb-btn{padding:0 12px;font-size:13px}.phb-back{width:40px;padding:0}.phb-back span{display:none}' +
    '.phb-label,.phb-dot{display:none}.phb-name{display:flex;flex-direction:column;white-space:normal;line-height:1.25}' +
    '.phb-price{font-size:12px;white-space:nowrap}}' +
    '@media (max-width:360px){.phb{gap:6px;padding-left:8px;padding-right:8px}.phb-btn{padding:0 9px;font-size:12px}.phb-back{width:34px}.phb-btn{letter-spacing:-.01em}.phb-price{font-size:10.5px;letter-spacing:-.01em}}' +
    '@media print{.phb{display:none}}';

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var bar = document.createElement('aside');
  bar.className = 'phb';
  bar.setAttribute('aria-label', t.aria);
  bar.innerHTML =
    '<img class="phb-logo" src="' + root + 'assets/logo-icon.png" alt="" width="26" height="26">' +
    '<div class="phb-info">' +
      '<span class="phb-label">' + t.label + '</span>' +
      '<span class="phb-name"><span class="phb-tpl"></span> ' +
        '<span class="phb-price"><span class="phb-dot">· </span>' + t.from + ' <strong data-price="' + tier + '"></strong> <span data-price-code></span></span>' +
      '</span>' +
    '</div>' +
    '<a class="phb-btn phb-back" href="' + root + '#plantillas" aria-label="' + t.back + '">' +
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>' +
      '<span>&nbsp;' + t.back + '</span></a>' +
    '<a class="phb-btn phb-choose" href="' + root + '?plantilla=' + encodeURIComponent(template) + '#contacto">' + t.choose + '</a>';
  bar.querySelector('.phb-tpl').textContent = template;
  document.body.appendChild(bar);

  function publishHeight() {
    var h = bar.offsetHeight;
    document.documentElement.style.setProperty('--ph-preview-bar', h + 'px');
    document.body.style.paddingBottom = h + 'px';
  }
  publishHeight();
  window.addEventListener('resize', publishHeight);
  if (window.ResizeObserver) new ResizeObserver(publishHeight).observe(bar);

  /* Precio en la moneda del visitante: reutiliza la lógica del sitio principal */
  var pricing = document.createElement('script');
  pricing.src = root + 'js/pricing.js';
  document.head.appendChild(pricing);
})();
