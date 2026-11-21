# Post Human Technologies

Sitio web del estudio de desarrollo web **Post Human Technologies**.
Diseño moderno oscuro, animaciones CSS-first (patrón DANTI), multi-idioma
ES / EN / IT / PT y doble oferta: plantillas premium o desarrollo a medida.

## Estructura

```
├── index.html          # única página (secciones con anclas)
├── css/
│   └── style.css       # tema + tokens + reveals + marquee + responsive
├── js/
│   ├── i18n.js         # diccionario inline ES/EN/IT/PT (funciona en file://)
│   ├── pricing.js      # precios por ubicación: COP / EUR / USD
│   ├── main.js         # Lenis, reveals, contadores, menú, formulario
│   └── vendor/
│       └── lenis.min.js
└── assets/             # logos editados y favicons
```

## Cómo verlo

Abre `index.html` directamente en el navegador (todo es estático, sin build)
o sirve la carpeta:

```sh
python3 -m http.server 8080
# http://localhost:8080
```

## Docker

```sh
docker compose up -d --build
# http://localhost:8081  (los cambios en los archivos se ven al recargar)
```

## Precios por ubicación

`js/pricing.js` muestra los precios en pesos colombianos (Colombia), euros
(Europa) o dólares (resto del mundo). Detecta el país por IP
(`api.country.is`) y, si no hay respuesta, usa la zona horaria del
dispositivo. Los importes están en la tabla `PRICES` de ese archivo.
Para previsualizar una moneda: `?moneda=cop`, `?moneda=eur` o `?moneda=usd`.

## Plantillas con vista previa

`plantillas/<nombre>/` contiene cada demo (HTML/CSS/JS sin build):
Lumen y Sonora (una página esencial), Pulse, Strobe, Orbit y Prisma (una página premium; las dos últimas usan GSAP),
Vertex (sitio informativo de 4 páginas), y Aurora, Atrio y Perla (catálogo
con pedidos por WhatsApp).
`plantillas/preview-bar.js` pinta la barra inferior de vista previa con el
precio; al entregar un sitio a un cliente se borra esa etiqueta `<script>`.
Las miniaturas de la portada están en `assets/plantillas/`. Las fotos de las
demos son de dominio público (ver `CREDITS.md` de cada plantilla).

## Idiomas

Español por defecto; conmutador ES / EN / IT / PT en la barra de navegación
y en el menú móvil. La elección persiste en `localStorage`.

## Notas

- El logo es el horizontal nuevo (emblema + POST en blanco + HUMAN en verde),
  sobre fondo transparente. Todas las variantes se generan a partir de él:
  `logo-navbar.png` (barra) es el logo recortado (836×241);
  `logo-horizontal.png` (pie, 738×397) es la versión apilada con el
  subtítulo "Technologies"; `logo-icon.png`, `favicon.ico`, `favicon-32.png` y
  `apple-touch-icon.png` son solo el emblema sobre fondo oscuro; `logo-full.png`
  (og:image, 1200×630) es el logo sobre fondo oscuro.
- La barra de navegación es siempre transparente: única línea visible, la
  barra de progreso de scroll. En pantallas de menos de 360px la barra muestra
  solo el emblema (recorte por CSS del mismo PNG).
- El hero muestra un halo suave (lima → violeta) bajo el cursor del ratón,
  con inercia; solo puntero fino, se pausa fuera de pantalla y respeta
  prefers-reduced-motion.
- Animaciones detrás de `prefers-reduced-motion`; sin scroll horizontal a 320px.
