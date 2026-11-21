/* ==========================================================================
   ATRIO — plantilla para inmobiliarias (demo: Lindero Inmobiliaria)

   PARA ADAPTARLA A UN CLIENTE, edita solo estos tres bloques:
     1. CONFIG      → nombre, WhatsApp y ciudad.
     2. ZONES       → zonas donde trabaja la inmobiliaria.
     3. PROPERTIES  → los inmuebles (uno por bloque; copiar y pegar para añadir).
   Las fotos van en img/ en dos tamaños: nombre.webp (1600 px) y nombre-800.webp.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- 1. CONFIGURACIÓN ---------- */
  var CONFIG = {
    brand: 'Lindero',
    whatsapp: '573000000000',     // número con indicativo, sin + ni espacios
    city: 'Medellín',
    codePrefix: 'LN'
  };

  /* ---------- 2. ZONAS ---------- */
  var ZONES = [
    { id: 'el-poblado',  name: 'El Poblado',  desc: 'Vista al valle, restaurantes y vida a pie' },
    { id: 'laureles',    name: 'Laureles',    desc: 'Calles arboladas y barrio de siempre' },
    { id: 'envigado',    name: 'Envigado',    desc: 'Tranquilo, familiar y bien conectado' },
    { id: 'sabaneta',    name: 'Sabaneta',    desc: 'Proyectos nuevos a buen precio' },
    { id: 'belen',       name: 'Belén',       desc: 'Casas amplias y comercio de barrio' },
    { id: 'llanogrande', name: 'Llanogrande', desc: 'Casas campestres a 40 minutos' }
  ];

  var TYPES = [
    { id: 'apartamento',    name: 'Apartamento' },
    { id: 'casa',           name: 'Casa' },
    { id: 'apartaestudio',  name: 'Apartaestudio' },
    { id: 'casa-campestre', name: 'Casa campestre' }
  ];

  /* Topes de precio del buscador (en pesos). Cambian según la operación. */
  var MAX_OPTIONS = {
    venta:    [400e6, 600e6, 900e6, 1300e6, 2500e6],
    arriendo: [2.5e6, 4e6, 6e6, 10e6]
  };

  /* Texto alternativo de cada foto (nombre de archivo sin extensión) */
  var PHOTO_ALT = {
    'sala-azul': 'Sala con piso de madera, sofá azul y ventanal',
    'sala-blanca': 'Sala blanca con sofá en L y cojines de colores',
    'sala-ladrillo': 'Sala con muro de ladrillo a la vista y sofá gris',
    'sala-sofa': 'Sala sencilla con sofá claro y lámpara de pie',
    'sala-vista': 'Zona social con sillones y ventanal sobre la ciudad',
    'salon-madera': 'Salón revestido en madera con ventanal al fondo',
    'hall': 'Pasillo luminoso con piso de madera',
    'duplex': 'Interior de dos niveles con escalera de caracol',
    'cocina-isla': 'Cocina con isla central y lámparas colgantes',
    'cocina-blanca': 'Cocina blanca con barra y butacos',
    'comedor': 'Mesa de comedor de madera junto a la cocina',
    'alcoba-clara': 'Alcoba luminosa con cortinas blancas',
    'alcoba-escritorio': 'Alcoba con escritorio y ventanas amplias',
    'estudio': 'Habitación con planta, mesa y cómoda blanca',
    'bano': 'Lavamanos de baño con enchape gris oscuro',
    'balcon': 'Balcón con plantas, mesa redonda y sillas',
    'villa-piscina': 'Casa blanca de dos pisos con piscina y palmeras',
    'villa-fachada': 'Fachada de casa blanca con terraza y piscina',
    'casa-bosque': 'Casa de piedra y madera rodeada de bosque',
    'edificio-moderno': 'Edificio de apartamentos moderno con balcones',
    'edificio-blanco': 'Edificio blanco escalonado con terrazas',
    'balcones': 'Fachada blanca con balcones repetidos',
    'fachada': 'Detalle de fachada de torre de apartamentos',
    'edificio-curvo': 'Torre de apartamentos con balcones curvos'
  };

  /* ---------- 3. INMUEBLES ----------
     op: 'venta' | 'arriendo' · price en pesos (arriendo = canon mensual)
     added: fecha de publicación (AAAA-MM-DD), se usa para "Más recientes" */
  var PROPERTIES = [
    { code: 'LN-112', title: 'Ático dúplex con terraza privada', op: 'venta', type: 'apartamento', zone: 'laureles',
      price: 890e6, area: 156, beds: 3, baths: 3, parking: 2, added: '2026-11-18', featured: true,
      desc: 'Dos niveles en el último piso de un edificio de solo ocho apartamentos. Abajo, zona social abierta con cocina integrada; arriba, alcoba principal y una terraza de 28 m² con vista a los cerros.',
      features: ['Terraza privada de 28 m²', 'Escalera interior de diseño', 'Cocina integrada', 'Dos parqueaderos en línea', 'Cuarto útil', 'Edificio con ascensor'],
      photos: ['duplex', 'sala-ladrillo', 'cocina-isla', 'balcon', 'alcoba-clara'] },

    { code: 'LN-101', title: 'Apartamento con vista al valle', op: 'venta', type: 'apartamento', zone: 'el-poblado',
      price: 980e6, area: 142, beds: 3, baths: 3, parking: 2, added: '2026-11-12', featured: true,
      desc: 'Piso 17 con ventanales de piso a techo sobre el valle. Zona social amplia, tres alcobas con baño y una unidad con piscina, gimnasio y portería 24 horas.',
      features: ['Vista despejada al valle', 'Ventanales de piso a techo', 'Piscina y gimnasio', 'Portería 24 horas', 'Dos parqueaderos', 'Cuarto útil'],
      photos: ['sala-vista', 'edificio-moderno', 'cocina-blanca', 'alcoba-escritorio', 'bano'] },

    { code: 'LN-105', title: 'Casa campestre entre árboles', op: 'venta', type: 'casa-campestre', zone: 'llanogrande',
      price: 2400e6, area: 380, beds: 4, baths: 5, parking: 4, added: '2026-11-05', featured: true,
      desc: 'Casa en piedra y madera sobre un lote de 2.500 m² en parcelación cerrada. Salón con chimenea, cuatro alcobas con baño y corredores que miran al bosque.',
      features: ['Lote de 2.500 m²', 'Chimenea en el salón', 'Parcelación con vigilancia', 'Casa de mayordomo', 'Jardín y huerta', 'A 10 minutos del aeropuerto'],
      photos: ['casa-bosque', 'salon-madera', 'cocina-isla', 'alcoba-clara', 'comedor'] },

    { code: 'LN-106', title: 'Apartamento amoblado para estrenar', op: 'arriendo', type: 'apartamento', zone: 'el-poblado',
      price: 5.8e6, area: 88, beds: 2, baths: 2, parking: 1, added: '2026-11-15', featured: true,
      desc: 'Entregado con muebles, electrodomésticos y menaje. Dos alcobas, balcón y una sala con muy buena luz de la mañana. Listo para llegar con la maleta.',
      features: ['Amoblado y equipado', 'Balcón', 'Internet instalado', 'Parqueadero cubierto', 'Coworking en el edificio', 'Contrato desde 6 meses'],
      photos: ['sala-azul', 'cocina-blanca', 'alcoba-escritorio', 'balcon', 'balcones'] },

    { code: 'LN-103', title: 'Casa de dos niveles con patio interior', op: 'venta', type: 'casa', zone: 'laureles',
      price: 1250e6, area: 210, beds: 4, baths: 3, parking: 2, added: '2026-10-28',
      desc: 'Casa remodelada a una cuadra del segundo parque. Patio interior que ilumina toda la planta baja, cocina con isla y cuatro alcobas en el segundo nivel.',
      features: ['Patio interior', 'Cocina con isla', 'Remodelada en 2025', 'Garaje para dos carros', 'Estudio independiente', 'Calle arbolada'],
      photos: ['sala-blanca', 'cocina-isla', 'hall', 'alcoba-clara', 'comedor'] },

    { code: 'LN-104', title: 'Apartamento familiar en unidad cerrada', op: 'venta', type: 'apartamento', zone: 'envigado',
      price: 620e6, area: 96, beds: 3, baths: 2, parking: 1, added: '2026-11-01',
      desc: 'Tres alcobas, balcón y una distribución sin metros perdidos. La unidad tiene zonas verdes, juegos infantiles y salón social. Colegios y supermercado a pie.',
      features: ['Unidad cerrada', 'Juegos infantiles', 'Balcón', 'Parqueadero cubierto', 'Cuarto útil', 'Administración económica'],
      photos: ['sala-sofa', 'edificio-blanco', 'cocina-blanca', 'alcoba-escritorio'] },

    { code: 'LN-107', title: 'Apartamento con balcón y zonas comunes', op: 'venta', type: 'apartamento', zone: 'sabaneta',
      price: 410e6, area: 68, beds: 2, baths: 2, parking: 1, added: '2026-10-20',
      desc: 'Dos alcobas en torre de cinco años, con balcón al oriente y acabados en perfecto estado. Piscina, turco y gimnasio en la unidad.',
      features: ['Balcón al oriente', 'Piscina y turco', 'Gimnasio', 'Parqueadero cubierto', 'Cerca del metro', 'Apto para crédito'],
      photos: ['balcones', 'sala-sofa', 'comedor', 'estudio'] },

    { code: 'LN-109', title: 'Apartaestudio tipo loft', op: 'venta', type: 'apartaestudio', zone: 'el-poblado',
      price: 365e6, area: 42, beds: 1, baths: 1, parking: 1, added: '2026-11-09',
      desc: 'Loft de doble altura con muro en ladrillo a la vista. Ideal para vivir o para renta corta: el edificio lo permite y tiene recepción.',
      features: ['Doble altura', 'Ladrillo a la vista', 'Permite renta corta', 'Recepción', 'Parqueadero', 'A dos cuadras del parque'],
      photos: ['sala-ladrillo', 'fachada', 'bano', 'estudio'] },

    { code: 'LN-108', title: 'Casa esquinera para remodelar', op: 'venta', type: 'casa', zone: 'belen',
      price: 540e6, area: 160, beds: 4, baths: 2, parking: 1, added: '2026-09-30',
      desc: 'Casa de una planta en esquina, con buena estructura y techos altos. Una oportunidad para quien quiera remodelar a su gusto o dividir en dos unidades.',
      features: ['Lote esquinero', 'Techos altos', 'Una sola planta', 'Garaje', 'Patio trasero', 'Uso mixto permitido'],
      photos: ['hall', 'comedor', 'alcoba-clara'] },

    { code: 'LN-102', title: 'Apartaestudio luminoso cerca del parque', op: 'arriendo', type: 'apartaestudio', zone: 'laureles',
      price: 2.4e6, area: 48, beds: 1, baths: 1, parking: 0, added: '2026-11-16',
      desc: 'Un ambiente bien resuelto: zona de trabajo, cocina abierta y una ventana grande a la calle arbolada. Administración incluida en el canon.',
      features: ['Administración incluida', 'Cocina abierta', 'Zona de trabajo', 'Lavandería comunal', 'Acepta mascota pequeña', 'Sin parqueadero'],
      photos: ['estudio', 'sala-sofa', 'bano'] },

    { code: 'LN-110', title: 'Apartamento de tres alcobas con estudio', op: 'arriendo', type: 'apartamento', zone: 'envigado',
      price: 3.6e6, area: 104, beds: 3, baths: 2, parking: 1, added: '2026-10-25',
      desc: 'Tres alcobas más estudio, cocina con barra y balcón. En una torre con ascensor, a cinco minutos de la estación y con parque infantil.',
      features: ['Estudio adicional', 'Cocina con barra', 'Balcón', 'Parqueadero cubierto', 'Parque infantil', 'Cerca del metro'],
      photos: ['cocina-blanca', 'sala-blanca', 'alcoba-escritorio', 'edificio-curvo'] },

    { code: 'LN-111', title: 'Casa campestre con piscina', op: 'arriendo', type: 'casa-campestre', zone: 'llanogrande',
      price: 9.5e6, area: 320, beds: 4, baths: 4, parking: 3, added: '2026-11-03',
      desc: 'Casa blanca de dos pisos con piscina, terraza cubierta y jardín plano. Se arrienda sin muebles, con mantenimiento de piscina y jardín incluido.',
      features: ['Piscina privada', 'Terraza cubierta', 'Jardinería incluida', 'Tres parqueaderos', 'Parcelación cerrada', 'Acepta mascotas'],
      photos: ['villa-piscina', 'villa-fachada', 'salon-madera', 'cocina-isla'] }
  ];

  /* ==========================================================================
     A partir de aquí es la lógica: no hace falta tocarla para cambiar contenido.
     ========================================================================== */
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FAV_KEY = 'atrio-favoritos';

  function zoneName(id) { var z = ZONES.filter(function (x) { return x.id === id; })[0]; return z ? z.name : id; }
  function typeName(id) { var t = TYPES.filter(function (x) { return x.id === id; })[0]; return t ? t.name : id; }
  function dots(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function priceFull(p) { return '$' + dots(p.price) + (p.op === 'arriendo' ? ' / mes' : ''); }
  /* Precio corto para tarjetas: $890 millones · $2,4 millones / mes */
  function priceShort(p) {
    var m = p.price / 1e6;
    var txt = (m % 1 === 0 ? String(m) : m.toFixed(1).replace('.', ','));
    if (m >= 1000) txt = dots(m);
    return '$' + txt + ' <small>' + (m === 1 ? 'millón' : 'millones') + (p.op === 'arriendo' ? ' / mes' : '') + '</small>';
  }
  function priceShortText(p) { return priceShort(p).replace(/<[^>]+>/g, ''); }
  function maxLabel(v, op) {
    var m = v / 1e6;
    return 'Hasta $' + (m % 1 === 0 ? dots(m) : String(m).replace('.', ',')) + ' millones' + (op === 'arriendo' ? ' / mes' : '');
  }
  function waLink(text) { return 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(text); }
  function icon(id) { return '<svg class="ico" aria-hidden="true"><use href="#' + id + '"/></svg>'; }

  /* ---------- Favoritos (localStorage) ---------- */
  var favs = [];
  try { favs = JSON.parse(window.localStorage.getItem(FAV_KEY) || '[]') || []; } catch (e) { favs = []; }
  if (!Array.isArray(favs)) favs = [];
  function isFav(code) { return favs.indexOf(code) !== -1; }
  function toggleFav(code) {
    var i = favs.indexOf(code);
    if (i === -1) favs.push(code); else favs.splice(i, 1);
    try { window.localStorage.setItem(FAV_KEY, JSON.stringify(favs)); } catch (e) { /* sin storage */ }
    syncFavUi();
    if (state.fav) render();
  }
  function syncFavUi() {
    var n = favs.length;
    var count = $('#favCount');
    count.textContent = n;
    count.setAttribute('data-n', n);
    $('#favLink').setAttribute('aria-label', 'Ver mis favoritos (' + n + ')');
    $$('.heart[data-code]').forEach(function (b) {
      var on = isFav(b.getAttribute('data-code'));
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', on ? 'Quitar de favoritos' : 'Guardar en favoritos');
    });
  }

  /* ---------- Estado de búsqueda + URL ---------- */
  var DEFAULTS = { op: 'venta', tipo: '', zona: '', max: '', hab: '', orden: 'recientes', fav: false };
  var state = {};
  Object.keys(DEFAULTS).forEach(function (k) { state[k] = DEFAULTS[k]; });

  function readUrl() {
    var q = new URLSearchParams(window.location.search);
    if (q.get('op') === 'arriendo' || q.get('op') === 'venta') state.op = q.get('op');
    if (TYPES.some(function (t) { return t.id === q.get('tipo'); })) state.tipo = q.get('tipo');
    if (ZONES.some(function (z) { return z.id === q.get('zona'); })) state.zona = q.get('zona');
    var max = Number(q.get('max'));
    if (max && MAX_OPTIONS[state.op].indexOf(max) !== -1) state.max = String(max);
    if (/^[1-4]$/.test(q.get('hab') || '')) state.hab = q.get('hab');
    if (['recientes', 'precio-asc', 'precio-desc', 'area-desc'].indexOf(q.get('orden')) !== -1) state.orden = q.get('orden');
    state.fav = q.get('fav') === '1';
  }
  function writeUrl() {
    var q = new URLSearchParams(window.location.search); /* conserva otros parámetros (p. ej. ?moneda=) */
    Object.keys(DEFAULTS).forEach(function (k) {
      var v = state[k];
      if (k === 'fav') { if (v) q.set('fav', '1'); else q.delete('fav'); return; }
      if (v && v !== DEFAULTS[k]) q.set(k, v); else q.delete(k);
    });
    var s = q.toString();
    try { window.history.replaceState(null, '', window.location.pathname + (s ? '?' + s : '') + window.location.hash); } catch (e) { /* file:// */ }
  }
  function activeFilters() {
    return ['tipo', 'zona', 'max', 'hab'].filter(function (k) { return state[k]; }).length;
  }
  function isDefault() {
    return !state.fav && state.op === DEFAULTS.op && activeFilters() === 0;
  }

  /* ---------- Rellenar selects ---------- */
  function fillSelects() {
    $$('select[data-fill="tipo"]').forEach(function (s) {
      s.innerHTML = '<option value="">Todos</option>' + TYPES.map(function (t) { return '<option value="' + t.id + '">' + t.name + '</option>'; }).join('');
    });
    $$('select[data-fill="zona"]').forEach(function (s) {
      s.innerHTML = '<option value="">Todas</option>' + ZONES.map(function (z) { return '<option value="' + z.id + '">' + z.name + '</option>'; }).join('');
    });
    fillMax();
  }
  function fillMax() {
    $$('select[data-fill="max"]').forEach(function (s) {
      s.innerHTML = '<option value="">Sin tope</option>' + MAX_OPTIONS[state.op].map(function (v) { return '<option value="' + v + '">' + maxLabel(v, state.op) + '</option>'; }).join('');
    });
  }
  /* Lleva el estado a los dos formularios (buscador del hero y filtros) */
  function syncForms() {
    [$('#heroSearch'), $('#filterForm')].forEach(function (form) {
      $$('input[name="op"]', form).forEach(function (r) { r.checked = r.value === state.op; });
      ['tipo', 'zona', 'max', 'hab'].forEach(function (k) { if (form.elements[k]) form.elements[k].value = state[k]; });
    });
    $('#sort').value = state.orden;
    $('#favToggle').setAttribute('aria-pressed', state.fav ? 'true' : 'false');
  }
  function setOp(op) {
    if (op === state.op) return;
    state.op = op;
    state.max = '';
    fillMax();
  }

  /* ---------- Filtrar y ordenar ---------- */
  function results() {
    var list = PROPERTIES.filter(function (p) {
      if (state.fav) return isFav(p.code); /* "Mis favoritos" muestra todos los guardados */
      if (p.op !== state.op) return false;
      if (state.tipo && p.type !== state.tipo) return false;
      if (state.zona && p.zone !== state.zona) return false;
      if (state.max && p.price > Number(state.max)) return false;
      if (state.hab && p.beds < Number(state.hab)) return false;
      return true;
    });
    var by = {
      'recientes': function (a, b) { return a.added < b.added ? 1 : -1; },
      'precio-asc': function (a, b) { return a.price - b.price; },
      'precio-desc': function (a, b) { return b.price - a.price; },
      'area-desc': function (a, b) { return b.area - a.area; }
    }[state.orden];
    return list.sort(by);
  }

  /* ---------- Tarjeta ---------- */
  function specsHtml(p) {
    return '<li>' + icon('i-area') + '<strong>' + p.area + '</strong> m²</li>' +
      '<li>' + icon('i-bed') + '<strong>' + p.beds + '</strong> <abbr title="habitaciones">hab.</abbr></li>' +
      '<li>' + icon('i-bath') + '<strong>' + p.baths + '</strong> ' + (p.baths === 1 ? 'baño' : 'baños') + '</li>' +
      (p.parking ? '<li>' + icon('i-car') + '<strong>' + p.parking + '</strong> <abbr title="parqueaderos">parq.</abbr></li>' : '');
  }
  function cardHtml(p, eager) {
    var photo = p.photos[0];
    return '<article class="card is-new" data-code="' + p.code + '">' +
      '<div class="card-media">' +
        '<img src="img/' + photo + '-800.webp" alt="' + PHOTO_ALT[photo] + '" width="800" height="533"' + (eager ? '' : ' loading="lazy"') + ' decoding="async">' +
        '<span class="badge' + (p.op === 'arriendo' ? ' badge-rent' : '') + '">' + (p.op === 'arriendo' ? 'Arriendo' : 'Venta') + '</span>' +
        '<span class="card-code">' + p.code + '</span>' +
      '</div>' +
      '<button type="button" class="icon-btn heart" data-code="' + p.code + '" aria-pressed="false" aria-label="Guardar en favoritos">' + icon('i-heart') + '</button>' +
      '<div class="card-body">' +
        '<p class="card-price">' + priceShort(p) + '</p>' +
        '<h3 class="card-title"><button type="button" class="card-open" data-open="' + p.code + '">' + p.title + '</button></h3>' +
        '<p class="card-zone">' + icon('i-pin') + typeName(p.type) + ' · ' + zoneName(p.zone) + '</p>' +
        '<ul class="specs">' + specsHtml(p) + '</ul>' +
      '</div>' +
    '</article>';
  }

  /* ---------- Pintar catálogo ---------- */
  var grid = $('#grid');
  function render() {
    var list = results();
    grid.innerHTML = list.map(function (p) { return cardHtml(p, false); }).join('');
    grid.hidden = list.length === 0;
    $('#empty').hidden = list.length !== 0;

    var count = $('#resultsCount');
    if (state.fav) {
      count.innerHTML = '<strong>' + list.length + '</strong> ' + (list.length === 1 ? 'favorito guardado' : 'favoritos guardados');
      $('#emptyTitle').textContent = 'Aún no tienes favoritos';
      $('#emptyText').textContent = 'Toca el corazón de un inmueble para guardarlo aquí y compararlo después.';
    } else {
      count.innerHTML = '<strong>' + list.length + '</strong> ' + (list.length === 1 ? 'inmueble' : 'inmuebles') + ' en ' + (state.op === 'arriendo' ? 'arriendo' : 'venta') +
        (state.zona ? ' en ' + zoneName(state.zona) : '');
      $('#emptyTitle').textContent = 'No hay inmuebles con esos filtros';
      $('#emptyText').textContent = 'Prueba ampliando el precio o la zona, o cuéntanos qué buscas y lo conseguimos por ti.';
    }
    $('#clearInline').hidden = isDefault();
    $('#filtersApplyN').textContent = list.length;
    var n = activeFilters();
    var badge = $('#filtersN');
    badge.hidden = n === 0;
    badge.textContent = n;

    syncForms();
    syncFavUi();
    writeUrl();
  }
  function clearAll() {
    Object.keys(DEFAULTS).forEach(function (k) { if (k !== 'orden') state[k] = DEFAULTS[k]; });
    fillMax();
    render();
  }
  function goToCatalog() {
    var el = $('#inmuebles');
    el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }

  /* ---------- Destacados y zonas ---------- */
  function renderFeatured() {
    $('#featuredStrip').innerHTML = PROPERTIES.filter(function (p) { return p.featured; }).map(function (p) { return cardHtml(p, false); }).join('');
  }
  function renderZones() {
    $('#zoneGrid').innerHTML = ZONES.map(function (z) {
      var n = PROPERTIES.filter(function (p) { return p.zone === z.id; }).length;
      return '<button type="button" class="zone reveal" data-zone="' + z.id + '">' +
        '<span><span class="zone-name">' + z.name + '</span><span class="zone-desc">' + z.desc + '</span></span>' +
        '<span class="zone-n">' + n + (n === 1 ? ' inmueble ' : ' inmuebles ') + icon('i-arrow') + '</span></button>';
    }).join('');
  }

  /* ---------- Detalle (diálogo) ---------- */
  var detail = $('#detail');
  var current = null;
  var photoIndex = 0;
  var lastFocus = null;

  function showPhoto(i) {
    var n = current.photos.length;
    photoIndex = (i + n) % n;
    var name = current.photos[photoIndex];
    var img = $('#galleryImg');
    img.src = 'img/' + name + '.webp';
    img.alt = PHOTO_ALT[name];
    $('#galleryCount').textContent = (photoIndex + 1) + ' / ' + n;
    $$('#galleryThumbs button').forEach(function (b, k) { b.setAttribute('aria-current', k === photoIndex ? 'true' : 'false'); });
  }
  function consultText(p) {
    return 'Hola ' + CONFIG.brand + ', me interesa el inmueble ' + p.code + ' · ' + p.title + ' en ' + zoneName(p.zone) + ' (' + priceFull(p) + '). ¿Podemos hablar?';
  }
  function openDetail(code, opener) {
    var p = PROPERTIES.filter(function (x) { return x.code === code; })[0];
    if (!p) return;
    current = p;
    lastFocus = opener || document.activeElement;
    $('#detailCode').textContent = 'Código ' + p.code;
    $('#detailOp').textContent = typeName(p.type) + ' en ' + (p.op === 'arriendo' ? 'arriendo' : 'venta');
    $('#detailTitle').textContent = p.title;
    $('#detailZone').textContent = zoneName(p.zone) + ', ' + CONFIG.city;
    $('#detailMap').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(zoneName(p.zone) + ', ' + CONFIG.city + ', Colombia');
    $('#detailPrice').innerHTML = priceShort(p);
    $('#detailSpecs').innerHTML = specsHtml(p);
    $('#detailDesc').textContent = p.desc;
    $('#detailFeatures').innerHTML = p.features.map(function (f) { return '<li>' + icon('i-check') + f + '</li>'; }).join('');
    $('#detailBarCode').textContent = p.code;
    $('#detailBarPrice').textContent = priceShortText(p);
    $('#detailWa').href = waLink(consultText(p));
    var fav = $('#detailFav');
    fav.setAttribute('data-code', p.code);
    $('#galleryThumbs').innerHTML = p.photos.map(function (name, k) {
      return '<button type="button" data-photo="' + k + '" aria-label="Foto ' + (k + 1) + ': ' + PHOTO_ALT[name] + '"><img src="img/' + name + '-800.webp" alt="" width="800" height="533" loading="lazy"></button>';
    }).join('');
    var multi = p.photos.length > 1;
    $('#galleryPrev').hidden = !multi;
    $('#galleryNext').hidden = !multi;
    showPhoto(0);
    $('#visitError').hidden = true;
    $('#visitForm').reset();
    var today = new Date();
    var iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    $('#visitForm').elements.dia.min = iso;
    syncFavUi();
    if (typeof detail.showModal === 'function') detail.showModal(); else detail.setAttribute('open', '');
    $('.detail-body').scrollTop = 0;
    $('#detailClose').focus();
  }
  function closeDetail() {
    if (detail.open && typeof detail.close === 'function') detail.close(); else detail.removeAttribute('open');
  }
  detail.addEventListener('close', function () {
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
    current = null;
  });
  detail.addEventListener('click', function (e) { if (e.target === detail) closeDetail(); }); /* clic en el fondo */
  detail.addEventListener('keydown', function (e) {
    if (!current || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight') showPhoto(photoIndex + 1);
    if (e.key === 'ArrowLeft') showPhoto(photoIndex - 1);
  });
  $('#detailClose').addEventListener('click', closeDetail);
  $('#galleryPrev').addEventListener('click', function () { showPhoto(photoIndex - 1); });
  $('#galleryNext').addEventListener('click', function () { showPhoto(photoIndex + 1); });
  $('#galleryThumbs').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-photo]');
    if (b) showPhoto(Number(b.getAttribute('data-photo')));
  });
  /* deslizar en la foto (táctil) */
  (function () {
    var x0 = null;
    var main = $('.gallery-main');
    main.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
    main.addEventListener('pointerup', function (e) {
      if (x0 === null || !current) return;
      var dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 45) showPhoto(photoIndex + (dx < 0 ? 1 : -1));
    });
  })();

  /* Agendar visita → WhatsApp */
  $('#visitForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!current) return;
    var f = e.target;
    var dia = f.elements.dia.value;
    if (!dia) { $('#visitError').hidden = false; f.elements.dia.focus(); return; }
    $('#visitError').hidden = true;
    var parts = dia.split('-');
    var nice = parts[2] + '/' + parts[1] + '/' + parts[0];
    var text = 'Hola ' + CONFIG.brand + ', quiero agendar una visita al inmueble ' + current.code + ' · ' + current.title + ' (' + priceFull(current) + ') el ' + nice + ' a las ' + f.elements.hora.value.replace(/\.$/, '') + '.';
    window.open(waLink(text), '_blank', 'noopener');
  });

  /* ---------- Eventos de tarjetas (catálogo, destacados) ---------- */
  document.addEventListener('click', function (e) {
    var heart = e.target.closest('.heart[data-code]');
    if (heart) { toggleFav(heart.getAttribute('data-code')); return; }
    var open = e.target.closest('[data-open]');
    if (open) { openDetail(open.getAttribute('data-open'), open); return; }
    var clear = e.target.closest('[data-clear]');
    if (clear) { clearAll(); return; }
    var zone = e.target.closest('[data-zone]');
    if (zone) {
      /* una zona muestra todo lo que hay allí: elegimos la operación con más inmuebles */
      var id = zone.getAttribute('data-zone');
      var inZone = PROPERTIES.filter(function (p) { return p.zone === id; });
      var ventas = inZone.filter(function (p) { return p.op === 'venta'; }).length;
      clearAll();
      setOp(ventas >= inZone.length - ventas ? 'venta' : 'arriendo');
      state.zona = id;
      render();
      goToCatalog();
    }
  });

  /* ---------- Buscador del hero ---------- */
  var hero = $('#heroSearch');
  hero.addEventListener('change', function (e) {
    if (e.target.name === 'op') { setOp(e.target.value); syncForms(); }
  });
  hero.addEventListener('submit', function (e) {
    e.preventDefault();
    state.fav = false;
    ['tipo', 'zona', 'max'].forEach(function (k) { state[k] = hero.elements[k].value; });
    render();
    goToCatalog();
  });

  /* ---------- Filtros del catálogo ---------- */
  var filterForm = $('#filterForm');
  filterForm.addEventListener('change', function (e) {
    state.fav = false;
    if (e.target.name === 'op') setOp(e.target.value);
    else state[e.target.name] = e.target.value;
    render();
  });
  filterForm.addEventListener('submit', function (e) { e.preventDefault(); });
  $('#sort').addEventListener('change', function (e) { state.orden = e.target.value; render(); });
  $('#favToggle').addEventListener('click', function () { state.fav = !state.fav; render(); });
  $('#favLink').addEventListener('click', function () { state.fav = true; render(); goToCatalog(); });

  /* Hoja inferior de filtros (móvil) */
  var sheet = $('#filters');
  var backdrop = $('#filtersBackdrop');
  var openBtn = $('#filtersOpen');
  var desktop = window.matchMedia('(min-width: 960px)');
  function sheetFocusables() {
    return $$('button, select, input, a[href]', sheet).filter(function (el) { return !el.disabled && el.offsetParent !== null; });
  }
  function openSheet() {
    sheet.classList.add('is-open');
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    backdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    $('#filtersClose').focus();
  }
  function closeSheet(focusBack) {
    if (!sheet.classList.contains('is-open')) return;
    sheet.classList.remove('is-open');
    sheet.removeAttribute('role');
    sheet.removeAttribute('aria-modal');
    backdrop.hidden = true;
    document.body.style.overflow = '';
    if (focusBack !== false) openBtn.focus();
  }
  openBtn.addEventListener('click', openSheet);
  $('#filtersClose').addEventListener('click', closeSheet);
  backdrop.addEventListener('click', closeSheet);
  $('#filtersApply').addEventListener('click', function () { closeSheet(false); goToCatalog(); });
  sheet.addEventListener('keydown', function (e) {
    if (!sheet.classList.contains('is-open')) return;
    if (e.key === 'Escape') { e.preventDefault(); closeSheet(); return; }
    if (e.key !== 'Tab') return;
    var f = sheetFocusables();
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });
  var onDesktopChange = function () { if (desktop.matches) closeSheet(false); };
  if (desktop.addEventListener) desktop.addEventListener('change', onDesktopChange); else if (desktop.addListener) desktop.addListener(onDesktopChange);

  /* ---------- Enlaces de WhatsApp genéricos ---------- */
  $$('[data-wa]').forEach(function (a) {
    a.href = waLink(a.getAttribute('data-wa'));
    a.target = '_blank';
    a.rel = 'noopener';
  });

  /* ---------- Menú móvil ---------- */
  var menuBtn = $('#menuBtn');
  var menu = $('#mobileMenu');
  function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  }
  menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });

  /* ---------- Cabecera con borde al bajar ---------- */
  var header = $('#header');
  var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Formulario "Publica tu inmueble" ---------- */
  var pub = $('#publishForm');
  var pubOk = $('#publishSuccess');
  function fieldError(el, msg) {
    var field = el.closest('.field');
    var small = $('.error', field);
    field.classList.toggle('has-error', !!msg);
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (small) { small.textContent = msg || ''; small.hidden = !msg; }
    return !msg;
  }
  function validate(el) {
    var v = el.value.trim();
    if (el.required && !v) return fieldError(el, 'Este dato es necesario.');
    if (el.name === 'telefono' && v.replace(/\D/g, '').length < 7) return fieldError(el, 'Escribe un número válido.');
    return fieldError(el, '');
  }
  $$('input, select', pub).forEach(function (el) {
    el.addEventListener('blur', function () { if (el.required) validate(el); });
    el.addEventListener('input', function () { if (el.closest('.field').classList.contains('has-error')) validate(el); });
  });
  pub.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = $$('input[required], select[required]', pub).filter(function (el) { return !validate(el); });
    if (bad.length) { bad[0].focus(); return; }
    /* Aquí se conecta el envío real (correo, CRM o WhatsApp del cliente). */
    $('#publishName').textContent = pub.elements.nombre.value.trim().split(' ')[0];
    pub.hidden = true;
    pubOk.hidden = false;
    pubOk.focus();
  });
  $('#publishReset').addEventListener('click', function () {
    pub.reset();
    $$('.field', pub).forEach(function (f) { f.classList.remove('has-error'); });
    $$('.error', pub).forEach(function (s) { s.hidden = true; });
    pubOk.hidden = true;
    pub.hidden = false;
    pub.elements.nombre.focus();
  });

  /* ---------- Aparición al hacer scroll + contadores ---------- */
  function countUp(el) {
    var target = Number(el.getAttribute('data-count'));
    if (reduceMotion || !target) return;
    var t0 = null;
    var step = function (t) {
      if (t0 === null) t0 = t;
      var k = Math.min((t - t0) / 1100, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1) window.requestAnimationFrame(step);
    };
    el.textContent = '0';
    window.requestAnimationFrame(step);
  }
  function observeReveals() {
    var items = $$('.reveal:not(.is-in)');
    if (!('IntersectionObserver' in window)) { items.forEach(function (el) { el.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        $$('[data-count]', en.target).forEach(countUp);
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Arranque ---------- */
  $('#year').textContent = new Date().getFullYear();
  readUrl();
  fillSelects();
  renderFeatured();
  renderZones();
  render();
  observeReveals();
})();
