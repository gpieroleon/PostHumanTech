/* ==========================================================================
   PERLA — plantilla de tienda pequeña (accesorios y ropa)
   Catálogo + bolsa de compras que cierra el pedido por WhatsApp. Sin pagos en línea.

   PARA ADAPTAR A UN CLIENTE, edita solo estos tres bloques:
     1. CONFIG   → WhatsApp, nombre de la marca, envío.
     2. PRODUCTS → el catálogo (un objeto por producto).
     3. LOOKS    → los conjuntos del lookbook.
   Las imágenes de esta demo son fotografías de dominio público (ver CREDITS.md).
   Fotos: cada producto lleva  images: ['img/archivo.webp', ...]  al producto
   y la plantilla usará las fotos en lugar de la ilustración.
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     1. CONFIGURACIÓN
     ------------------------------------------------------------------ */
  var CONFIG = {
    brand: 'Nácar',
    whatsapp: '573000000000',      /* número con indicativo, sin + ni espacios */
    freeShippingFrom: 250000,      /* envío gratis desde este subtotal */
    shippingCost: 12000,           /* costo de envío nacional por debajo del mínimo */
    pickupPlace: 'punto de entrega en Laureles, Medellín'
  };

  /* Colores reutilizables (nombre visible + tono) */
  var C = {
    dorado:   { n: 'Dorado',      h: '#c9a45c' },
    plateado: { n: 'Plateado',    h: '#c4c4cc' },
    oroRosa:  { n: 'Oro rosa',    h: '#dba392' },
    vino:     { n: 'Vino',        h: '#6b1e33' },
    rosa:     { n: 'Rosa palo',   h: '#e0a9ae' },
    marfil:   { n: 'Marfil',      h: '#f1e7d8' },
    champana: { n: 'Champaña',    h: '#dcc7a3' },
    malva:    { n: 'Malva',       h: '#c7a6b8' },
    lino:     { n: 'Lino',        h: '#e0d0b8' },
    perla:    { n: 'Perla natural', h: '#fbf3e9' },
    perlaRosa:{ n: 'Perla rosa',  h: '#f2d3d5' }
  };
  var TALLAS_ROPA = ['XS', 'S', 'M', 'L'];
  var TALLAS_ANILLO = ['6', '7', '8'];

  var CATEGORIES = [
    { id: 'todo',       name: 'Todo' },
    { id: 'aretes',     name: 'Aretes' },
    { id: 'collares',   name: 'Collares' },
    { id: 'anillos',    name: 'Anillos y pulseras' },
    { id: 'bolsos',     name: 'Bolsos' },
    { id: 'accesorios', name: 'Accesorios' },
    { id: 'ropa',       name: 'Ropa' }
  ];

  /* ------------------------------------------------------------------
     2. CATÁLOGO
     tags: 'nuevo' | 'ultimas'   ·   compareAt: precio anterior (muestra % de descuento)
     images: fotos del producto (carpeta img/, .webp, proporción 4:5, 800 px de ancho)
     colors: tonos disponibles (el primero es el de la foto)
     ------------------------------------------------------------------ */
  function col(n, h) { return { n: n, h: h }; }
  var PRODUCTS = [
    { id: 'argollas-luna', name: 'Argollas Luna', category: 'aretes', price: 58000, tags: ['nuevo'],
      colors: [C.plateado, C.dorado], images: ['img/argollas-luna.webp'], tint: 'blush',
      desc: 'Argollas livianas con cierre de presión. No pesan ni después de todo el día y van con todo.' },
    { id: 'aretes-ambar', name: 'Aretes Ámbar', category: 'aretes', price: 64000,
      colors: [col('Ámbar', '#d99a1c')], images: ['img/aretes-ambar.webp'], tint: 'champagne',
      desc: 'Cristal color miel engastado en bronce envejecido, con gancho fino. Atrapan la luz de la tarde.' },

    { id: 'collar-brisa', name: 'Collar Brisa', category: 'collares', price: 89000, tags: ['nuevo'],
      colors: [col('Dorado y turquesa', '#2fa7a3')], images: ['img/collar-brisa.webp'], tint: 'ivory',
      desc: 'Dos cadenas en capas con cuentas turquesa y monedas doradas. Largo ajustable de 38 a 44 cm.' },
    { id: 'collar-corazon', name: 'Collar Corazón', category: 'collares', price: 72000,
      colors: [C.plateado], images: ['img/collar-corazon.webp'], tint: 'ivory',
      desc: 'Dije de corazón abierto que se desliza por la cadena. Un regalo que casi nunca falla.' },
    { id: 'collar-rio', name: 'Collar Río', category: 'collares', price: 96000, tags: ['ultimas'],
      colors: [col('Nácar y coral', '#f0e3d2')], images: ['img/collar-rio.webp'], tint: 'ivory',
      desc: 'Tres hilos de nácar con chispas de coral y turquesa. Cada collar se arma a mano, ninguno se repite.' },
    { id: 'collar-rubi', name: 'Collar Rubí', category: 'collares', price: 78000, compareAt: 95000,
      colors: [col('Rojo rubí', '#b3122f')], images: ['img/collar-rubi.webp'], tint: 'rose',
      desc: 'Corazón esmaltado en rojo profundo sobre cadena fina. Se asoma justo en el escote.' },

    { id: 'anillo-rocio', name: 'Anillo Rocío', category: 'anillos', price: 84000, tags: ['nuevo'],
      colors: [C.oroRosa], sizes: TALLAS_ANILLO, images: ['img/anillo-rocio.webp'], tint: 'blush',
      desc: 'Cristal rosa tallado con halo de circonias en baño de oro rosa. Si dudas entre dos tallas, elige la más grande.' },
    { id: 'anillos-aurora', name: 'Set de anillos Aurora', category: 'anillos', price: 78000, compareAt: 98000,
      colors: [C.dorado, C.plateado], sizes: TALLAS_ANILLO, images: ['img/anillos-aurora.webp'], tint: 'champagne',
      desc: 'Cinco anillos delgados para repartir entre las dos manos y combinar a tu manera.' },
    { id: 'brazalete-iris', name: 'Brazalete Iris', category: 'anillos', price: 46000,
      colors: [col('Multicolor', '#c75a7a')], images: ['img/brazalete-iris.webp'], tint: 'ivory',
      desc: 'Aro rígido con hilos de colores tejidos a mano por dentro y por fuera. Diámetro de 6,5 cm.' },

    { id: 'mini-jazmin', name: 'Mini bolso Jazmín', category: 'bolsos', price: 149000, tags: ['nuevo'],
      colors: [C.rosa, C.marfil], images: ['img/mini-jazmin.webp'], tint: 'ivory',
      desc: 'Bolso acolchado con cadena dorada desmontable. De día al hombro, de noche en la mano.' },
    { id: 'bolso-palma', name: 'Bolso Palma', category: 'bolsos', price: 129000,
      colors: [col('Fibra natural', '#e3cfa0')], images: ['img/bolso-palma.webp'], tint: 'champagne',
      desc: 'Redondo, tejido a mano en fibra natural con asas de cuero. Mercado, playa y domingo.' },
    { id: 'morral-nube', name: 'Morral Nube', category: 'bolsos', price: 169000,
      colors: [C.marfil, C.rosa], images: ['img/morral-nube.webp'], tint: 'mauve',
      desc: 'Morral pequeño en cuero vegano con cierre de cordón y solapa. Caben la agenda, la botella y más.' },
    { id: 'cartera-noche', name: 'Cartera Noche', category: 'bolsos', price: 139000, compareAt: 165000,
      colors: [col('Negro', '#1d1b1e')], images: ['img/cartera-noche.webp'], tint: 'ivory',
      desc: 'Cartera acolchada con correa larga y herrajes dorados. Entra todo lo de una salida, sin estorbar.' },
    { id: 'neceser-confeti', name: 'Neceser Confeti', category: 'bolsos', price: 54000,
      colors: [col('Lona con rosa', '#e8527f')], images: ['img/neceser-confeti.webp'], tint: 'blush',
      desc: 'Neceser de lona con forro estampado y cierre rosa. Para el maquillaje o para ordenar el bolso.' },

    { id: 'panoleta-rosal', name: 'Pañoleta Rosal', category: 'accesorios', price: 49000,
      colors: [col('Frambuesa', '#b01e4f')], images: ['img/panoleta-rosal.webp'], tint: 'rose',
      desc: 'Pañoleta de algodón estampada a mano, 70 × 70 cm. Al cuello, en el pelo o amarrada al bolso.' },
    { id: 'panoleta-brisa', name: 'Pañoleta Brisa', category: 'accesorios', price: 52000, tags: ['ultimas'],
      colors: [col('Azul añil', '#3f63d6')], images: ['img/panoleta-brisa.webp'], tint: 'blush',
      desc: 'Degradado de blanco a añil con flores estampadas en bloque. Ligera y seca en minutos.' },
    { id: 'sombrero-marea', name: 'Sombrero Marea', category: 'accesorios', price: 98000, tags: ['nuevo'],
      colors: [col('Paja natural', '#c9a36b')], images: ['img/sombrero-marea.webp'], tint: 'champagne',
      desc: 'Sombrero de paja tejida con cinta marfil. Ala corta que cubre sin taparte la vista.' },

    { id: 'vestido-brisa', name: 'Vestido Brisa', category: 'ropa', price: 239000, tags: ['nuevo'],
      colors: [C.rosa], sizes: TALLAS_ROPA, images: ['img/vestido-brisa.webp'], tint: 'rose',
      desc: 'Vestido midi de gasa estampada con manga larga y mucho vuelo. Hecho para girar.' },
    { id: 'vestido-camelia', name: 'Vestido Camelia', category: 'ropa', price: 219000, compareAt: 259000,
      colors: [col('Azul noche', '#1f2452')], sizes: TALLAS_ROPA, images: ['img/vestido-camelia.webp'], tint: 'mauve',
      desc: 'Vestido de flores pequeñas con manga corta y cintura marcada. Tela fresca con forro.' },
    { id: 'vestido-alba', name: 'Vestido Alba', category: 'ropa', price: 189000,
      colors: [C.marfil], sizes: TALLAS_ROPA, images: ['img/vestido-alba.webp'], tint: 'ivory',
      desc: 'Vestido corto de encaje y algodón con tirantes. Liviano, forrado y fácil de llevar.' },
    { id: 'vestido-lavanda', name: 'Vestido Lavanda', category: 'ropa', price: 199000,
      colors: [C.malva], sizes: TALLAS_ROPA, images: ['img/vestido-lavanda.webp'], tint: 'mauve',
      desc: 'Corte recto con pinzas y manga corta en un lila suave. Cierre invisible en la espalda.' },
    { id: 'falda-peonia', name: 'Falda Peonía', category: 'ropa', price: 139000,
      colors: [C.vino], sizes: TALLAS_ROPA, images: ['img/falda-peonia.webp'], tint: 'rose',
      desc: 'Falda corta plisada color vino con pretina alta. Combina con tenis, chaqueta de jean y poco más.' },
    { id: 'sueter-miel', name: 'Suéter Miel', category: 'ropa', price: 159000, tags: ['nuevo'],
      colors: [col('Mostaza', '#d9a02b')], sizes: TALLAS_ROPA, images: ['img/sueter-miel.webp'], tint: 'champagne',
      desc: 'Tejido grueso de punto inglés, horma amplia. El abrigo para las tardes frías.' },
    { id: 'sueter-nube', name: 'Suéter Nube', category: 'ropa', price: 149000,
      colors: [col('Gris', '#8d8d92')], sizes: TALLAS_ROPA, images: ['img/sueter-nube.webp'], tint: 'ivory',
      desc: 'Suéter de punto suave con puño ancho. Por dentro del jean o suelto, siempre queda bien.' }
  ];

  /* ------------------------------------------------------------------
     3. LOOKBOOK (foto del conjunto + ids de PRODUCTS)
     ------------------------------------------------------------------ */
  var LOOKS = [
    { title: 'Maleta de playa', note: 'Look 01', image: 'img/look-1.webp', items: ['sombrero-marea', 'bolso-palma', 'panoleta-brisa'] },
    { title: 'Cita al atardecer', note: 'Look 02', image: 'img/look-2.webp', items: ['vestido-brisa', 'collar-brisa', 'mini-jazmin'] },
    { title: 'Paseo por la ciudad', note: 'Look 03', image: 'img/look-3.webp', items: ['falda-peonia', 'brazalete-iris', 'morral-nube'] }
  ];

  /* ==================================================================
     ILUSTRACIONES DE PRODUCTO (SVG)
     ================================================================== */
  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16);
    var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    var t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    r = Math.round(r + (t - r) * p); g = Math.round(g + (t - g) * p); b = Math.round(b + (t - b) * p);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  var GOLD = '#c9a45c';
  var PEARL = '#fbf3e9';

  function art(type, color) {
    var m = color || GOLD;
    var hi = shade(m, 0.45);   /* brillo */
    var lo = shade(m, -0.22);  /* sombra / contorno */
    var lo2 = shade(m, -0.38);
    var gHi = shade(GOLD, 0.45), gLo = shade(GOLD, -0.25);
    var s = '';
    var i, x, y, t;

    switch (type) {
      case 'hoops':
        s = '<circle cx="110" cy="158" r="52" fill="none" stroke="' + m + '" stroke-width="11"/>' +
            '<path d="M70 136a46 46 0 0 1 44-28" fill="none" stroke="' + hi + '" stroke-width="3.5" stroke-linecap="round"/>' +
            '<circle cx="194" cy="192" r="52" fill="none" stroke="' + m + '" stroke-width="11"/>' +
            '<path d="M154 170a46 46 0 0 1 44-28" fill="none" stroke="' + hi + '" stroke-width="3.5" stroke-linecap="round"/>' +
            '<circle cx="110" cy="106" r="5" fill="' + lo + '"/><circle cx="194" cy="140" r="5" fill="' + lo + '"/>';
        break;
      case 'drops':
        [104, 180].forEach(function (cx, k) {
          var dy = k * 22;
          s += '<path d="M' + (cx - 12) + ' ' + (92 + dy) + 'a12 12 0 1 1 12 12v30" fill="none" stroke="' + m + '" stroke-width="3.5" stroke-linecap="round"/>' +
               '<circle cx="' + cx + '" cy="' + (142 + dy) + '" r="6" fill="' + m + '"/>' +
               '<path d="M' + cx + ' ' + (150 + dy) + 'c-22 26-26 46-26 54a26 26 0 0 0 52 0c0-8-4-28-26-54z" fill="' + PEARL + '" stroke="#e2cfc0" stroke-width="1.5"/>' +
               '<ellipse cx="' + (cx - 9) + '" cy="' + (198 + dy) + '" rx="5" ry="9" fill="#fff" opacity=".9"/>';
        });
        break;
      case 'studs':
        [[108, 150, 1], [196, 196, 0.86]].forEach(function (f) {
          var r = 24 * f[2];
          for (i = 0; i < 6; i++) {
            x = f[0] + Math.cos(i * Math.PI / 3) * r; y = f[1] + Math.sin(i * Math.PI / 3) * r;
            s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (20 * f[2]).toFixed(1) + '" fill="' + m + '" stroke="' + lo + '" stroke-width="1.5"/>';
          }
          s += '<circle cx="' + f[0] + '" cy="' + f[1] + '" r="' + (13 * f[2]).toFixed(1) + '" fill="' + GOLD + '"/>' +
               '<circle cx="' + (f[0] - 4) + '" cy="' + (f[1] - 4) + '" r="' + (4 * f[2]).toFixed(1) + '" fill="' + gHi + '"/>';
        });
        break;
      case 'pendant':
        s = '<path d="M52 56Q150 262 248 56" fill="none" stroke="' + m + '" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 6.5"/>' +
            '<circle cx="150" cy="168" r="6" fill="none" stroke="' + m + '" stroke-width="3"/>' +
            '<circle cx="150" cy="202" r="27" fill="' + m + '"/>' +
            '<circle cx="150" cy="202" r="21" fill="none" stroke="' + hi + '" stroke-width="1.5"/>' +
            '<path d="M150 188l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="' + hi + '"/>';
        break;
      case 'pearls':
        for (i = 0; i <= 18; i++) {
          t = i / 18;
          x = (1 - t) * (1 - t) * 48 + 2 * (1 - t) * t * 150 + t * t * 252;
          y = (1 - t) * (1 - t) * 78 + 2 * (1 - t) * t * 330 + t * t * 78;
          s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="10.5" fill="' + m + '" stroke="' + shade(m, -0.14) + '" stroke-width="1.2"/>' +
               '<circle cx="' + (x - 3.4).toFixed(1) + '" cy="' + (y - 3.6).toFixed(1) + '" r="3" fill="#fff" opacity=".9"/>';
        }
        s += '<circle cx="48" cy="66" r="6" fill="' + GOLD + '"/><circle cx="252" cy="66" r="6" fill="' + GOLD + '"/>';
        break;
      case 'ring':
        s = '<ellipse cx="150" cy="214" rx="62" ry="66" fill="none" stroke="' + m + '" stroke-width="11"/>' +
            '<path d="M100 192a54 58 0 0 1 30-40" fill="none" stroke="' + hi + '" stroke-width="3.5" stroke-linecap="round"/>' +
            '<path d="M150 96l30 24-30 34-30-34z" fill="#eab4bd" stroke="#c98794" stroke-width="1.5" stroke-linejoin="round"/>' +
            '<path d="M120 120h60M150 96l-10 24 10 34 10-34z" fill="none" stroke="#fff" stroke-width="1.5" opacity=".8" stroke-linejoin="round"/>' +
            '<path d="M124 140q26 14 52 0" fill="none" stroke="' + lo + '" stroke-width="5" stroke-linecap="round"/>';
        break;
      case 'trio':
        s = '<ellipse cx="150" cy="118" rx="74" ry="26" fill="none" stroke="' + m + '" stroke-width="8"/>' +
            '<ellipse cx="150" cy="178" rx="74" ry="26" fill="none" stroke="' + m + '" stroke-width="8" stroke-dasharray="10 4"/>' +
            '<ellipse cx="150" cy="238" rx="74" ry="26" fill="none" stroke="' + m + '" stroke-width="5"/>';
        for (i = 0; i < 7; i++) {
          x = 150 + Math.cos(Math.PI * (0.2 + i * 0.1)) * 74; y = 238 + Math.sin(Math.PI * (0.2 + i * 0.1)) * 26;
          s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="6.5" fill="' + PEARL + '" stroke="#e2cfc0"/>';
        }
        s += '<path d="M88 106q20-12 44-13" fill="none" stroke="' + hi + '" stroke-width="3" stroke-linecap="round"/>';
        break;
      case 'bag':
        s = '<path d="M96 150C96 44 204 44 204 150" fill="none" stroke="' + lo2 + '" stroke-width="9" stroke-linecap="round"/>' +
            '<path d="M66 146h168l16 122a16 16 0 0 1-16 18H66a16 16 0 0 1-16-18z" fill="' + m + '" stroke="' + lo + '" stroke-width="1.5"/>' +
            '<path d="M66 146h168l7 54q-91 44-182 0z" fill="' + lo + '"/>' +
            '<path d="M70 210q80 34 160 0" fill="none" stroke="' + hi + '" stroke-width="1.5" stroke-dasharray="3 5" opacity=".7"/>' +
            '<circle cx="150" cy="216" r="13" fill="' + GOLD + '"/><circle cx="150" cy="216" r="6" fill="' + gLo + '"/>' +
            '<circle cx="96" cy="150" r="6" fill="' + GOLD + '"/><circle cx="204" cy="150" r="6" fill="' + GOLD + '"/>';
        break;
      case 'mini':
        s = '<path d="M72 190C60 70 240 70 228 190" fill="none" stroke="' + GOLD + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 8"/>' +
            '<rect x="52" y="176" width="196" height="106" rx="40" fill="' + m + '" stroke="' + lo + '" stroke-width="1.5"/>' +
            '<path d="M52 216a40 40 0 0 1 40-40h116a40 40 0 0 1 40 40q-98 30-196 0z" fill="' + lo + '"/>' +
            '<rect x="136" y="214" width="28" height="18" rx="5" fill="' + GOLD + '"/>' +
            '<path d="M74 252q76 20 152 0" fill="none" stroke="' + hi + '" stroke-width="1.5" stroke-dasharray="3 5" opacity=".7"/>' +
            '<circle cx="72" cy="190" r="6" fill="' + GOLD + '"/><circle cx="228" cy="190" r="6" fill="' + GOLD + '"/>';
        break;
      case 'tote':
        s = '<path d="M104 132C104 40 150 40 150 132M150 132C150 40 196 40 196 132" fill="none" stroke="' + lo2 + '" stroke-width="8" stroke-linecap="round"/>' +
            '<path d="M62 128h176l12 162H50z" fill="' + m + '" stroke="' + lo + '" stroke-width="1.5" stroke-linejoin="round"/>' +
            '<path d="M62 128h176l2 22H60z" fill="' + lo + '"/>' +
            '<path d="M70 168h160M68 200h164M66 232h168M64 264h172" stroke="' + hi + '" stroke-width="1.2" opacity=".55"/>' +
            '<rect x="124" y="196" width="52" height="34" rx="4" fill="#fbf6f0" stroke="' + lo + '"/>' +
            '<path d="M134 208h32M134 218h20" stroke="' + lo2 + '" stroke-width="2" stroke-linecap="round"/>';
        break;
      case 'scarf':
        s = '<g transform="rotate(45 150 176)">' +
            '<rect x="68" y="94" width="164" height="164" rx="6" fill="' + m + '" stroke="' + lo + '" stroke-width="1.5"/>' +
            '<rect x="82" y="108" width="136" height="136" fill="none" stroke="#fbf6f0" stroke-width="3"/>' +
            '<rect x="92" y="118" width="116" height="116" fill="none" stroke="' + lo + '" stroke-width="1.2" stroke-dasharray="2 5"/>';
        for (i = 0; i < 5; i++) {
          x = 150 + Math.cos(i * 2 * Math.PI / 5) * 20; y = 176 + Math.sin(i * 2 * Math.PI / 5) * 20;
          s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="15" fill="#fbf6f0" opacity=".92"/>';
        }
        s += '<circle cx="150" cy="176" r="9" fill="' + GOLD + '"/>' +
             '<circle cx="104" cy="130" r="5" fill="#fbf6f0"/><circle cx="196" cy="130" r="5" fill="#fbf6f0"/>' +
             '<circle cx="104" cy="222" r="5" fill="#fbf6f0"/><circle cx="196" cy="222" r="5" fill="#fbf6f0"/></g>';
        break;
      case 'scarf2':
        s = '<path d="M44 104h212l-106 176z" fill="' + m + '" stroke="' + lo + '" stroke-width="1.5" stroke-linejoin="round"/>' +
            '<path d="M62 122h176M80 150h140M97 178h106M114 206h72M131 234h38" stroke="#fbf6f0" stroke-width="3" opacity=".85"/>' +
            '<path d="M71 136h158M88 164h124M105 192h90M122 220h56" stroke="' + lo + '" stroke-width="1.2" opacity=".7"/>' +
            '<path d="M44 104q-14-22 6-34M256 104q14-22-6-34" fill="none" stroke="' + lo + '" stroke-width="5" stroke-linecap="round"/>';
        break;
      case 'blouse':
        s = '<path d="M112 66q38 30 76 0l30 12c26 8 42 36 46 70l-36 16-16-30v152H88V134l-16 30-36-16c4-34 20-62 46-70z" fill="' + m + '" stroke="' + lo + '" stroke-width="1.8" stroke-linejoin="round"/>' +
            '<path d="M112 66q38 44 76 0" fill="none" stroke="' + lo + '" stroke-width="1.8"/>' +
            '<path d="M150 98v186" stroke="' + lo + '" stroke-width="1.2"/>' +
            '<circle cx="150" cy="124" r="4" fill="' + GOLD + '"/><circle cx="150" cy="160" r="4" fill="' + GOLD + '"/><circle cx="150" cy="196" r="4" fill="' + GOLD + '"/><circle cx="150" cy="232" r="4" fill="' + GOLD + '"/>' +
            '<path d="M88 134q-4-26 8-44M212 134q4-26-8-44" fill="none" stroke="' + lo + '" stroke-width="1.2"/>' +
            '<path d="M48 142l28 12M252 142l-28 12" stroke="' + lo + '" stroke-width="1.2"/>';
        break;
      case 'dress':
        s = '<path d="M122 34v34M178 34v34" stroke="' + lo + '" stroke-width="5" stroke-linecap="round"/>' +
            '<path d="M112 66q38 26 76 0l10 62q-2 16-8 24l58 132q-98 30-196 0l58-132q-6-8-8-24z" fill="' + m + '" stroke="' + lo + '" stroke-width="1.8" stroke-linejoin="round"/>' +
            '<path d="M110 152q40 12 80 0" fill="none" stroke="' + hi + '" stroke-width="4" stroke-linecap="round"/>' +
            '<path d="M130 160l-28 132M150 162v136M170 160l28 132" stroke="' + lo + '" stroke-width="1.1" opacity=".75"/>' +
            '<path d="M150 150l-9 12h18z" fill="' + GOLD + '"/>';
        break;
      case 'skirt':
        s = '<path d="M96 96h108l50 182q-104 30-208 0z" fill="' + m + '" stroke="' + lo + '" stroke-width="1.8" stroke-linejoin="round"/>' +
            '<rect x="92" y="78" width="116" height="24" rx="8" fill="' + lo + '"/>' +
            '<path d="M122 102l-30 180M150 102v188M178 102l30 180" stroke="' + lo + '" stroke-width="1.1" opacity=".75"/>' +
            '<path d="M106 120q-16 70-38 132" fill="none" stroke="' + hi + '" stroke-width="4" stroke-linecap="round" opacity=".8"/>' +
            '<circle cx="150" cy="90" r="5" fill="' + GOLD + '"/>';
        break;
      case 'top':
        s = '<path d="M104 60h26q0 34 20 34t20-34h26v54q22 12 30 34l-10 138H84L74 148q8-22 30-34z" fill="' + m + '" stroke="' + lo + '" stroke-width="1.8" stroke-linejoin="round"/>' +
            '<path d="M86 250h128" stroke="' + lo + '" stroke-width="1.2" opacity=".7"/>' +
            '<path d="M150 168c-20-18-40-14-40 0s20 18 40 0zm0 0c20-18 40-14 40 0s-20 18-40 0z" fill="' + hi + '" stroke="' + lo + '" stroke-width="1.5"/>' +
            '<path d="M146 170l-10 34M154 170l10 34" stroke="' + lo + '" stroke-width="3" stroke-linecap="round"/>' +
            '<circle cx="150" cy="168" r="6" fill="' + lo + '"/>';
        break;
    }
    return '<svg viewBox="0 0 300 340" aria-hidden="true" focusable="false">' +
      '<ellipse cx="150" cy="314" rx="78" ry="8" fill="#5b1a2c" opacity=".09"/>' + s + '</svg>';
  }

  /* ==================================================================
     UTILIDADES
     ================================================================== */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function money(n) {
    try { return '$' + n.toLocaleString('es-CO'); } catch (e) { return '$' + n; }
  }
  function norm(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function byId(id) {
    for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i];
    return null;
  }
  function catName(id) {
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i].name;
    return id;
  }
  function discount(p) {
    return p.compareAt ? Math.round((1 - p.price / p.compareAt) * 100) : 0;
  }
  function load(store, key, fallback) {
    try {
      var raw = window[store].getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function save(store, key, value) {
    try { window[store].setItem(key, JSON.stringify(value)); } catch (e) { /* sin almacenamiento */ }
  }

  /* Imagen de producto: foto real si existe, ilustración si no */
  function media(p, colorHex, view) {
    if (p.images && p.images.length) {
      var src = p.images[Math.min(view || 0, p.images.length - 1)];
      return '<img src="' + esc(src) + '" alt="" width="800" height="1000" loading="lazy" decoding="async">';
    }
    return art(p.art, colorHex || p.colors[0].h);
  }

  var HEART = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';

  /* ==================================================================
     ESTADO
     ================================================================== */
  var bag = load('sessionStorage', 'perla-bag', []);
  if (!Array.isArray(bag)) bag = [];
  bag = bag.filter(function (l) { return l && byId(l.id) && l.qty > 0; });
  var wish = load('localStorage', 'perla-wish', []);
  if (!Array.isArray(wish)) wish = [];
  var filter = { cat: 'todo', q: '', sort: 'destacados' };

  /* ==================================================================
     CATÁLOGO: chips, búsqueda, orden y rejilla
     ================================================================== */
  var grid = $('#grid');
  var chipsBox = $('#chips');
  var statusEl = $('#shopStatus');
  var emptyEl = $('#shopEmpty');

  function renderChips() {
    chipsBox.innerHTML = CATEGORIES.map(function (c) {
      var count = c.id === 'todo' ? PRODUCTS.length : PRODUCTS.filter(function (p) { return p.category === c.id; }).length;
      return '<button type="button" class="chip" data-cat="' + c.id + '" aria-pressed="' + (filter.cat === c.id) + '">' +
        esc(c.name) + ' <span class="chip-n">' + count + '</span></button>';
    }).join('');
  }

  function visibleProducts() {
    var q = norm(filter.q.trim());
    var list = PRODUCTS.filter(function (p) {
      if (filter.cat !== 'todo' && p.category !== filter.cat) return false;
      if (!q) return true;
      return norm(p.name + ' ' + catName(p.category) + ' ' + p.desc).indexOf(q) !== -1;
    });
    if (filter.sort === 'precio-asc') list.sort(function (a, b) { return a.price - b.price; });
    else if (filter.sort === 'precio-desc') list.sort(function (a, b) { return b.price - a.price; });
    else if (filter.sort === 'novedades') {
      list.sort(function (a, b) {
        return ((b.tags || []).indexOf('nuevo') !== -1) - ((a.tags || []).indexOf('nuevo') !== -1);
      });
    } else if (filter.sort === 'ofertas') {
      list.sort(function (a, b) { return discount(b) - discount(a); });
    }
    return list;
  }

  function badges(p) {
    var out = '';
    if (discount(p)) out += '<span class="badge badge-sale">−' + discount(p) + '%</span>';
    if ((p.tags || []).indexOf('nuevo') !== -1) out += '<span class="badge badge-new">Nuevo</span>';
    if ((p.tags || []).indexOf('ultimas') !== -1) out += '<span class="badge badge-last">Últimas<span class="badge-more"> unidades</span></span>';
    return out;
  }

  function priceHtml(p) {
    return '<span class="price">' + money(p.price) + '</span>' +
      (p.compareAt ? ' <s class="price-old"><span class="sr-only">Antes </span>' + money(p.compareAt) + '</s>' : '');
  }

  function hasOptions(p) {
    return (p.colors && p.colors.length > 1) || (p.sizes && p.sizes.length);
  }

  function renderGrid() {
    var list = visibleProducts();
    grid.innerHTML = list.map(function (p, i) {
      var wished = wish.indexOf(p.id) !== -1;
      return '<li class="card" style="--i:' + (i % 8) + '">' +
        '<div class="card-media">' +
          '<button type="button" class="p-art tint-' + p.tint + '" data-open="' + p.id + '" aria-label="Ver ' + esc(p.name) + '">' + media(p) + '</button>' +
          '<div class="badges">' + badges(p) + '</div>' +
          '<button type="button" class="heart" data-wish="' + p.id + '" aria-pressed="' + wished + '" aria-label="' + (wished ? 'Quitar de favoritos: ' : 'Guardar en favoritos: ') + esc(p.name) + '">' + HEART + '</button>' +
        '</div>' +
        '<div class="card-body">' +
          '<p class="card-cat">' + esc(catName(p.category)) + '</p>' +
          '<h3 class="card-name">' + esc(p.name) + '</h3>' +
          '<p class="card-price">' + priceHtml(p) + '</p>' +
          '<div class="card-foot">' +
            '<span class="dots" aria-label="Colores: ' + esc(p.colors.map(function (c) { return c.n; }).join(', ')) + '">' +
              p.colors.map(function (c) { return '<i style="background:' + c.h + '"></i>'; }).join('') + '</span>' +
            (hasOptions(p)
              ? '<button type="button" class="btn btn-line btn-sm" data-open="' + p.id + '" aria-label="Elegir opciones de ' + esc(p.name) + '">Elegir</button>'
              : '<button type="button" class="btn btn-line btn-sm" data-add="' + p.id + '" aria-label="Agregar ' + esc(p.name) + ' a la bolsa">Agregar</button>') +
          '</div>' +
        '</div></li>';
    }).join('');
    emptyEl.hidden = list.length > 0;
    statusEl.textContent = list.length === 1 ? '1 pieza' : list.length + ' piezas';
    $$('.chip', chipsBox).forEach(function (c) {
      c.setAttribute('aria-pressed', String(c.getAttribute('data-cat') === filter.cat));
    });
  }

  chipsBox.addEventListener('click', function (e) {
    var b = e.target.closest('.chip');
    if (!b) return;
    filter.cat = b.getAttribute('data-cat');
    renderGrid();
  });
  $('#search').addEventListener('input', function (e) { filter.q = e.target.value; renderGrid(); });
  $('#sort').addEventListener('change', function (e) { filter.sort = e.target.value; renderGrid(); });
  $('#shopReset').addEventListener('click', function () {
    filter.cat = 'todo'; filter.q = ''; $('#search').value = ''; renderGrid();
  });

  /* Enlaces "ver categoría" fuera de la tienda (hero, pie) */
  document.addEventListener('click', function (e) {
    var link = e.target.closest('[data-goto-cat]');
    if (!link) return;
    filter.cat = link.getAttribute('data-goto-cat');
    filter.q = ''; $('#search').value = '';
    renderGrid();
  });

  /* ==================================================================
     FAVORITOS
     ================================================================== */
  var wishCount = $('#wishCount');
  function renderWish() {
    wishCount.textContent = wish.length;
    wishCount.hidden = wish.length === 0;
    $('#wishBtn').setAttribute('aria-label', 'Favoritos: ' + wish.length);
  }
  function toggleWish(id) {
    var i = wish.indexOf(id);
    if (i === -1) wish.push(id); else wish.splice(i, 1);
    save('localStorage', 'perla-wish', wish);
    renderWish();
    $$('[data-wish="' + id + '"]').forEach(function (b) {
      var on = wish.indexOf(id) !== -1;
      var p = byId(id);
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', (on ? 'Quitar de favoritos: ' : 'Guardar en favoritos: ') + p.name);
    });
    toast(i === -1 ? 'Guardado en tus favoritos' : 'Quitado de favoritos');
  }
  /* El corazón del encabezado filtra la tienda a los favoritos */
  $('#wishBtn').addEventListener('click', function () {
    if (!wish.length) { toast('Aún no tienes favoritos: toca el corazón de una pieza'); return; }
    filter.cat = 'todo'; filter.q = ''; $('#search').value = '';
    renderGrid();
    $$('.card', grid).forEach(function (card) {
      var id = $('[data-wish]', card).getAttribute('data-wish');
      card.hidden = wish.indexOf(id) === -1;
    });
    statusEl.textContent = wish.length === 1 ? '1 favorito' : wish.length + ' favoritos';
    $('#tienda').scrollIntoView({ block: 'start' });
  });

  /* ==================================================================
     VISTA RÁPIDA
     ================================================================== */
  var qv = $('#qv');
  var qvBody = $('#qvBody');
  var qvState = null; /* { p, color, size, qty, view } */
  var lastFocus = null;

  function openDialog(d) {
    lastFocus = document.activeElement;
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    document.documentElement.classList.add('is-locked');
  }
  function closeDialog(d) {
    if (typeof d.close === 'function' && d.open) d.close(); else d.removeAttribute('open');
  }
  [qv, $('#bag')].forEach(function (d) {
    d.addEventListener('close', function () {
      if (!qv.open && !$('#bag').open) document.documentElement.classList.remove('is-locked');
      if (lastFocus && document.contains(lastFocus) && !qv.open && !$('#bag').open) lastFocus.focus();
    });
    d.addEventListener('click', function (e) { if (e.target === d) closeDialog(d); });
    /* El foco no sale del diálogo: Tab da la vuelta entre el primer y el último control */
    d.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var items = $$('a[href], button:not([disabled]), input:not([disabled]), select, summary, [tabindex="0"]', d)
        .filter(function (el) { return el.getClientRects().length > 0; });
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  });
  document.addEventListener('click', function (e) {
    var c = e.target.closest('[data-close]');
    if (c) closeDialog(c.closest('dialog'));
  });

  function openQuickView(id) {
    var p = byId(id);
    if (!p) return;
    qvState = {
      p: p,
      color: p.colors.length === 1 ? p.colors[0] : null,
      size: null, qty: 1, view: 0
    };
    renderQuickView();
    openDialog(qv);
  }

  var VIEWS = [
    { id: 'frente', label: 'Vista general' },
    { id: 'detalle', label: 'Detalle' }
  ];

  function stageHtml(p, color, view) {
    var hex = (color || p.colors[0]).h;
    var cls = 'p-art qv-stage tint-' + (view === 2 ? 'wine' : p.tint) + (view === 1 ? ' is-zoom' : '');
    return '<div class="' + cls + '" role="img" aria-label="' + esc(p.name + ', ' + (color || p.colors[0]).n + ' — ' + VIEWS[view].label) + '">' + media(p, hex, view) + '</div>';
  }

  function renderQuickView() {
    var s = qvState, p = s.p;
    var wished = wish.indexOf(p.id) !== -1;
    var html =
      '<div class="qv-media">' +
        '<div id="qvStage">' + stageHtml(p, s.color, s.view) + '</div>' +
        '<div class="qv-thumbs" role="group" aria-label="Imágenes del producto">' +
          VIEWS.map(function (v, i) {
            return '<button type="button" class="qv-thumb p-art tint-' + (i === 2 ? 'wine' : p.tint) + (i === 1 ? ' is-zoom' : '') + '" data-view="' + i + '" aria-pressed="' + (s.view === i) + '" aria-label="' + v.label + '">' + media(p, (s.color || p.colors[0]).h, i) + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<div class="qv-info">' +
        '<div class="badges badges-inline">' + badges(p) + '</div>' +
        '<p class="card-cat">' + esc(catName(p.category)) + '</p>' +
        '<h2 id="qvName" class="qv-name">' + esc(p.name) + '</h2>' +
        '<p class="qv-price">' + priceHtml(p) + '</p>' +
        '<p class="qv-desc">' + esc(p.desc) + '</p>' +
        '<fieldset class="opt"><legend>Color: <span id="qvColorName">' + (s.color ? esc(s.color.n) : 'elige uno') + '</span></legend><div class="opt-row">' +
          p.colors.map(function (c, i) {
            return '<label class="swatch"><input type="radio" name="qvColor" value="' + i + '"' + (s.color === c ? ' checked' : '') + '>' +
              '<span style="background:' + c.h + '"></span><span class="sr-only">' + esc(c.n) + '</span></label>';
          }).join('') +
        '</div></fieldset>' +
        (p.sizes ? '<fieldset class="opt"><legend>Talla: <span id="qvSizeName">' + (s.size || 'elige una') + '</span></legend><div class="opt-row">' +
          p.sizes.map(function (z) {
            return '<label class="size"><input type="radio" name="qvSize" value="' + z + '"' + (s.size === z ? ' checked' : '') + '><span>' + z + '</span></label>';
          }).join('') +
        '</div></fieldset>' : '') +
        '<p class="opt-error" id="qvError" role="alert"></p>' +
        '<div class="qv-buy">' +
          '<div class="stepper" role="group" aria-label="Cantidad">' +
            '<button type="button" data-qv-qty="-1" aria-label="Restar una unidad">−</button>' +
            '<output id="qvQty" aria-live="polite">' + s.qty + '</output>' +
            '<button type="button" data-qv-qty="1" aria-label="Sumar una unidad">+</button>' +
          '</div>' +
          '<button type="button" class="btn btn-wine qv-add" id="qvAdd">Agregar a la bolsa</button>' +
          '<button type="button" class="heart heart-static" data-wish="' + p.id + '" aria-pressed="' + wished + '" aria-label="' + (wished ? 'Quitar de favoritos: ' : 'Guardar en favoritos: ') + esc(p.name) + '">' + HEART + '</button>' +
        '</div>' +
        '<ul class="qv-notes">' +
          '<li>Envío gratis desde ' + money(CONFIG.freeShippingFrom) + '</li>' +
          '<li>Cambios fáciles hasta 15 días</li>' +
          '<li>Pagas por transferencia, Nequi o contraentrega</li>' +
        '</ul>' +
      '</div>';
    qvBody.innerHTML = html;
  }

  function refreshQvMedia() {
    var s = qvState;
    $('#qvStage').innerHTML = stageHtml(s.p, s.color, s.view);
    $$('.qv-thumb', qvBody).forEach(function (b, i) {
      b.setAttribute('aria-pressed', String(i === s.view));
      b.innerHTML = media(s.p, (s.color || s.p.colors[0]).h, i);
    });
  }

  qvBody.addEventListener('change', function (e) {
    var s = qvState;
    if (e.target.name === 'qvColor') {
      s.color = s.p.colors[+e.target.value];
      $('#qvColorName').textContent = s.color.n;
      refreshQvMedia();
    } else if (e.target.name === 'qvSize') {
      s.size = e.target.value;
      $('#qvSizeName').textContent = s.size;
    }
    $('#qvError').textContent = '';
  });
  qvBody.addEventListener('click', function (e) {
    var s = qvState, b;
    if ((b = e.target.closest('[data-view]'))) { s.view = +b.getAttribute('data-view'); refreshQvMedia(); return; }
    if ((b = e.target.closest('[data-qv-qty]'))) {
      s.qty = Math.max(1, Math.min(9, s.qty + (+b.getAttribute('data-qv-qty'))));
      $('#qvQty').textContent = s.qty;
      return;
    }
    if (e.target.closest('#qvAdd')) {
      var missing = [];
      if (!s.color) missing.push('un color');
      if (s.p.sizes && !s.size) missing.push('una talla');
      if (missing.length) {
        $('#qvError').textContent = 'Elige ' + missing.join(' y ') + ' para agregar esta pieza.';
        var first = $(!s.color ? 'input[name="qvColor"]' : 'input[name="qvSize"]', qvBody);
        if (first) first.focus();
        return;
      }
      addToBag(s.p.id, s.color.n, s.size, s.qty);
      closeDialog(qv);
    }
  });

  /* ==================================================================
     BOLSA
     ================================================================== */
  var bagDlg = $('#bag');
  var bagList = $('#bagList');
  var bagForm = $('#bagForm');
  var checkout = $('#bagCheckout');

  function lineKey(l) { return l.id + '|' + (l.color || '') + '|' + (l.size || ''); }
  function colorOf(p, name) {
    for (var i = 0; i < p.colors.length; i++) if (p.colors[i].n === name) return p.colors[i];
    return p.colors[0];
  }
  function subtotal() {
    return bag.reduce(function (t, l) { return t + byId(l.id).price * l.qty; }, 0);
  }
  function units() { return bag.reduce(function (t, l) { return t + l.qty; }, 0); }
  function delivery() {
    var r = $('input[name="entrega"]:checked', bagForm);
    return r ? r.value : 'envio';
  }
  function shipping() {
    if (delivery() === 'recoger') return 0;
    return subtotal() >= CONFIG.freeShippingFrom ? 0 : CONFIG.shippingCost;
  }

  function addToBag(id, color, size, qty) {
    var line = { id: id, color: color || null, size: size || null, qty: qty || 1 };
    var found = null;
    bag.forEach(function (l) { if (lineKey(l) === lineKey(line)) found = l; });
    if (found) found.qty = Math.min(9, found.qty + line.qty); else bag.push(line);
    commitBag();
    toast(byId(id).name + ' en tu bolsa', true);
  }

  function commitBag() {
    save('sessionStorage', 'perla-bag', bag);
    renderBag();
  }

  function variantText(l) {
    var parts = [];
    if (l.color) parts.push(l.color);
    if (l.size) parts.push('talla ' + l.size);
    return parts.join(', ');
  }

  function buildMessage() {
    var name = $('#bagName').value.trim();
    var city = $('#bagCity').value.trim();
    var ship = shipping();
    var lines = ['Hola ' + CONFIG.brand + ', quiero hacer este pedido:', ''];
    bag.forEach(function (l) {
      var p = byId(l.id), v = variantText(l);
      lines.push('• ' + l.qty + ' × ' + p.name + (v ? ' (' + v + ')' : '') + ' — ' + money(p.price * l.qty));
    });
    lines.push('');
    lines.push('Subtotal: ' + money(subtotal()));
    if (delivery() === 'recoger') lines.push('Entrega: recojo en ' + CONFIG.pickupPlace + ' (sin costo)');
    else lines.push('Entrega: envío nacional (' + (ship ? money(ship) : 'gratis') + ')');
    lines.push('Total: ' + money(subtotal() + ship));
    lines.push('');
    lines.push('Nombre: ' + (name || '—'));
    lines.push('Ciudad: ' + (city || '—'));
    lines.push('');
    lines.push('¿Me confirmas disponibilidad y medios de pago?');
    return lines.join('\n');
  }

  function renderBag() {
    var n = units(), sub = subtotal(), ship = shipping();
    /* contador flotante y del encabezado */
    $$('[data-bag-count]').forEach(function (el) { el.textContent = n; el.hidden = n === 0 && el.hasAttribute('data-hide-empty'); });
    $('#fabTotal').textContent = n ? money(sub) : 'Tu bolsa';
    $('#fabBag').setAttribute('data-empty', String(n === 0));
    $('#fabBag').setAttribute('aria-label', n ? 'Abrir tu bolsa: ' + n + (n === 1 ? ' pieza, ' : ' piezas, ') + money(sub) : 'Abrir tu bolsa (vacía)');
    $('#bagBtn').setAttribute('aria-label', 'Bolsa: ' + n + (n === 1 ? ' pieza' : ' piezas'));
    $('#bagCountTitle').textContent = n ? '(' + n + ')' : '';

    $('#bagEmpty').hidden = n > 0;
    $('#bagFilled').hidden = n === 0;

    bagList.innerHTML = bag.map(function (l) {
      var p = byId(l.id), v = variantText(l), k = esc(lineKey(l));
      return '<li class="line">' +
        '<div class="p-art line-art tint-' + p.tint + '">' + media(p, colorOf(p, l.color).h) + '</div>' +
        '<div class="line-info">' +
          '<p class="line-name">' + esc(p.name) + '</p>' +
          (v ? '<p class="line-var">' + esc(v) + '</p>' : '') +
          '<div class="line-row">' +
            '<div class="stepper stepper-sm" role="group" aria-label="Cantidad de ' + esc(p.name) + '">' +
              '<button type="button" data-line="' + k + '" data-step="-1" aria-label="Restar una unidad de ' + esc(p.name) + '">−</button>' +
              '<output>' + l.qty + '</output>' +
              '<button type="button" data-line="' + k + '" data-step="1" aria-label="Sumar una unidad de ' + esc(p.name) + '">+</button>' +
            '</div>' +
            '<span class="line-price">' + money(p.price * l.qty) + '</span>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="line-remove" data-line="' + k + '" data-remove aria-label="Quitar ' + esc(p.name) + ' de la bolsa">' +
          '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>' +
      '</li>';
    }).join('');

    /* progreso hacia el envío gratis */
    var left = Math.max(0, CONFIG.freeShippingFrom - sub);
    var pct = Math.min(100, Math.round(sub / CONFIG.freeShippingFrom * 100));
    $('#shipText').innerHTML = left
      ? 'Te faltan <strong>' + money(left) + '</strong> para envío gratis'
      : '<strong>¡Tienes envío gratis!</strong>';
    $('#shipBar').style.transform = 'scaleX(' + (pct / 100) + ')';
    $('#shipMeter').setAttribute('aria-valuenow', pct);

    $('#sumSub').textContent = money(sub);
    $('#sumShip').textContent = delivery() === 'recoger' ? 'Sin costo' : (ship ? money(ship) : 'Gratis');
    $('#sumTotal').textContent = money(sub + ship);
    checkout.href = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(buildMessage());
  }

  bagList.addEventListener('click', function (e) {
    var b = e.target.closest('[data-line]');
    if (!b) return;
    var key = b.getAttribute('data-line');
    var idx = -1;
    bag.forEach(function (l, i) { if (lineKey(l) === key) idx = i; });
    if (idx === -1) return;
    if (b.hasAttribute('data-remove')) bag.splice(idx, 1);
    else {
      bag[idx].qty += +b.getAttribute('data-step');
      if (bag[idx].qty < 1) bag.splice(idx, 1);
      else if (bag[idx].qty > 9) bag[idx].qty = 9;
    }
    commitBag();
    /* devuelve el foco a un control equivalente tras repintar */
    var again = $('[data-line="' + key.replace(/"/g, '\\"') + '"]' + (b.hasAttribute('data-step') ? '[data-step="' + b.getAttribute('data-step') + '"]' : ''), bagList);
    (again || $('#bagClose')).focus();
  });
  bagForm.addEventListener('input', function (e) {
    /* al escribir se borra el aviso de ese campo */
    var err = e.target.id ? $('#' + e.target.id + 'Err') : null;
    if (err && e.target.value.trim()) { err.textContent = ''; e.target.setAttribute('aria-invalid', 'false'); }
    renderBag();
  });
  bagForm.addEventListener('change', renderBag);
  bagForm.addEventListener('submit', function (e) { e.preventDefault(); });

  checkout.addEventListener('click', function (e) {
    var ok = true;
    ['bagName', 'bagCity'].forEach(function (id) {
      var input = $('#' + id);
      var bad = !input.value.trim();
      input.setAttribute('aria-invalid', String(bad));
      $('#' + id + 'Err').textContent = bad ? (id === 'bagName' ? 'Escribe tu nombre.' : 'Escribe tu ciudad.') : '';
      if (bad && ok) { ok = false; input.focus(); }
    });
    if (!ok || !bag.length) { e.preventDefault(); return; }
    renderBag(); /* asegura el enlace con los últimos datos */
  });

  function openBag() { renderBag(); openDialog(bagDlg); }
  $('#fabBag').addEventListener('click', openBag);
  $('#bagBtn').addEventListener('click', openBag);

  /* ==================================================================
     DELEGACIÓN GLOBAL: abrir vista rápida, agregar directo, favoritos
     ================================================================== */
  document.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-wish]'))) { toggleWish(b.getAttribute('data-wish')); return; }
    if ((b = e.target.closest('[data-open]'))) { openQuickView(b.getAttribute('data-open')); return; }
    if ((b = e.target.closest('[data-add]'))) {
      var p = byId(b.getAttribute('data-add'));
      addToBag(p.id, p.colors[0].n, null, 1);
    }
  });

  /* ==================================================================
     AVISO (toast)
     ================================================================== */
  var toastEl = $('#toast'), toastTimer;
  function toast(text, withLink) {
    toastEl.innerHTML = '<span>' + esc(text) + '</span>' + (withLink ? '<button type="button" id="toastBag">Ver bolsa</button>' : '');
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 3200);
  }
  toastEl.addEventListener('click', function (e) {
    if (e.target.id === 'toastBag') { toastEl.classList.remove('is-on'); openBag(); }
  });

  /* ==================================================================
     ILUSTRACIONES ESTÁTICAS (hero, lookbook, tira de Instagram)
     <span data-art="bag" data-color="#6b1e33"></span>
     ================================================================== */
  $$('[data-art]').forEach(function (el) {
    el.innerHTML = art(el.getAttribute('data-art'), el.getAttribute('data-color'));
  });

  /* Lookbook */
  var looksBox = $('#looks');
  if (looksBox) {
    looksBox.innerHTML = LOOKS.map(function (look, i) {
      var items = look.items.map(byId).filter(Boolean);
      var total = items.reduce(function (t, p) { return t + p.price; }, 0);
      return '<article class="look reveal" style="--d:' + i + '">' +
        '<div class="look-frame">' +
          (look.image ? '<img src="' + esc(look.image) + '" alt="" width="900" height="1125" loading="lazy" decoding="async">' : '') +
          '<span class="look-note">' + esc(look.note) + '</span>' +
        '</div>' +
        '<h3>' + esc(look.title) + '</h3>' +
        '<ul class="look-list">' +
          items.map(function (p) {
            return '<li><button type="button" data-open="' + p.id + '">' + esc(p.name) + '<span>' + money(p.price) + '</span></button></li>';
          }).join('') +
        '</ul>' +
        '<p class="look-total">Look completo <strong>' + money(total) + '</strong></p>' +
      '</article>';
    }).join('');
  }

  /* ==================================================================
     MENÚ MÓVIL
     ================================================================== */
  var menuBtn = $('#menuBtn'), nav = $('#nav');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  }
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); }
  });

  /* ==================================================================
     BOLETÍN (sin servidor: valida y muestra confirmación)
     ================================================================== */
  var news = $('#news');
  news.addEventListener('submit', function (e) {
    e.preventDefault();
    var input = $('#newsEmail'), err = $('#newsErr');
    var value = input.value.trim();
    var ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
    input.setAttribute('aria-invalid', String(!ok));
    err.textContent = ok ? '' : (value ? 'Revisa tu correo: parece incompleto.' : 'Escribe tu correo para suscribirte.');
    if (!ok) { input.focus(); return; }
    /* Aquí se conecta el servicio de correo del cliente (Mailchimp, Brevo, etc.) */
    news.hidden = true;
    var done = $('#newsDone');
    done.hidden = false;
    done.focus();
  });

  /* ==================================================================
     PREGUNTAS: solo una abierta a la vez
     ================================================================== */
  var faqs = $$('.faq details');
  faqs.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) faqs.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  /* ==================================================================
     APARICIONES AL HACER SCROLL
     ================================================================== */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var reveals = $$('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Primer pintado ---------- */
  renderChips();
  renderGrid();
  renderWish();
  renderBag();
})();
