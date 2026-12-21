# Auditoría final previa al despliegue — diegui.dev

Fecha: 21 de diciembre de 2026. Rama Git: `preview`.
Alcance: revisión del código y configuración local, con correcciones de los
hallazgos identificados. No se desplegó, no se modificaron credenciales ni se
consultó o modificó la base de producción.

## 1. Accesibilidad

| Hallazgo | Acción |
| --- | --- |
| Contraste de la paleta global | Comprobación estática: texto mínimo 6,07:1 en claro y 5,39:1 en oscuro; foco/bordes de control 3,28:1 y 4,27:1. No equivale a una certificación WCAG de todas las pantallas. |
| Wordle: blanco sobre amarillo 2,38:1 y verde 3,30:1 | Se elevaron los contrastes a 6,85:1 y 7,13:1 respectivamente; gris 7,56:1. Se añadieron símbolos visibles y nombres accesibles de estados. |
| Enter y otras teclas capturadas mientras se navega fuera de los juegos | Wordle y Cryptogram respetan enlaces, botones, campos editables, composición de texto y modificadores. |
| Tooltips exclusivamente al pasar el ratón | Controles de información MTG enfocados por teclado y activables mediante toque; cierre con Escape. |
| Estado de carga privado | Skeleton semántico y anuncio localizado. El enlace para omitir navegación cierra el menú móvil. |

Pendiente: Axe/Lighthouse, lector de pantalla y navegación completa por teclado.
El cubo 3D tiene rotación por teclado, pero la selección de flechas y la
experiencia completa sin puntero requieren una evaluación específica.

## 2. Responsive

- Los diálogos reducen padding en 480 px o menos y sus acciones se adaptan.
- Los tooltips de MTG quedan dentro del viewport en 640 px o menos.
- Se revisó la estructura del menú, cuadrículas, contenedores de juego y
  desplazamiento horizontal del Kanban; no se ha certificado su renderizado.
- Pendiente: comprobación visual a 320, 375, 768, 1024, 1280 y 1440 px;
  claro/oscuro, español/inglés, zoom 200%, sesión iniciada y sin sesión.

## 3. Rendimiento

Cuatro recursos locales se recodificaron a JPEG de alta calidad (92–94),
manteniendo los PNG originales en el repositorio. Bible BFF conserva hasta
1600 px de ancho; el resto mantiene sus dimensiones originales.

| Recurso | Original (KB aprox.) | Web (KB aprox.) |
| --- | ---: | ---: |
| Bible BFF | 1368 | 235 |
| Chilcos | 566 | 126 |
| Idea Garden | 115 | 30 |
| Retrato | 197 | 98 |

Total exacto: 2.299.572 → 499.979 bytes (−78,3 %). No es una medición del
peso de una página, sino la suma de los cuatro recursos.

- Carga diferida del SDK de Neon Auth; mantiene el SDK oficial y los métodos
  existentes. Su importación sigue siendo necesaria al restaurar la sesión.
- Preconexión a servidores de fuentes y eliminación de la fuente de iconos
  Material Symbols, utilizada únicamente por el icono de inicio del 404.
- El build previo disponible reportaba ~1,17 MB de JavaScript sin comprimir
  asociado a la primera carga de la ruta de inicio. No se ha medido el bundle
  nuevo ni se afirma una reducción concreta del JS o de Core Web Vitals.
- Ya existían división de pantallas, carga diferida de PDF y de imágenes no
  prioritarias. Los previews de sitios externos siguen dependiendo de un tercero.

Pendiente: comparar Lighthouse en build de producción (móvil/escritorio),
LCP, CLS, INP y transferencia real; revisar previews remotos y fuentes alojadas
localmente si el resultado lo justifica.

## 4. SEO

- Metadata individual para las nueve rutas públicas, canonical bajo
  `https://diegui.dev`, Open Graph y Twitter.
- Artículos: título, descripción y portada desde datos publicados en español;
  título y resumen disponibles en el HTML inicial, con cuerpo saneado en el
  cliente. Se invoca `notFound()` solo si no existe en español ni inglés; un fallo
  del BFF no se trata como artículo inexistente. Verificar el código HTTP real
  en el build de Next.js.
- `robots.txt` y `sitemap.xml` dinámico de rutas públicas y artículos
  publicados en español (paginación acotada a 10.000 registros).
- Rutas de herramientas, API y sistema de diseño nunca indexables.
- Preview/local mantienen noindex tanto en la metadata como en cabeceras y
  robots. La indexación exige simultáneamente `SITE_INDEXABLE=true`,
  `VERCEL_ENV=production` y `NEON_BRANCH=production`.
- La navegación mantiene la arquitectura actual de idioma en navegador;
  no se inventan URLs de idiomas ni etiquetas hreflang. La indexación es
  canónica en español; una estrategia de SEO bilingüe con URLs independientes
  y el cuerpo completo del blog renderizado en servidor quedan como mejoras
  de alcance posterior.

## 5. Seguridad

Hallazgos revisados: autenticación mediante SDK Neon, validación de firma y
emisor JWT, correspondencia con sujeto de sesión, allowlist de operaciones,
columnas y filtros, identidad asignada por servidor, comprobación de origen,
límites de cuerpo, cuotas MTG y RLS como capa de aislamiento. Se revisó el
código; esta auditoría no constituye pentest ni verificación de políticas
activas en la base de datos.

Correcciones:
- Google OAuth únicamente, sin callback externo ni idToken suministrado por
  el cliente, con límite de cuerpo de 16 KB.
- Vínculos de Lugares solo HTTP(S), sin credenciales en URL; se validan al
  guardar y al presentar registros existentes.
- El proxy de Data API no sigue redirecciones upstream con credenciales.
- Blog público sin paginación explícita limitado a 100 registros.
- Cabeceras de protección: nosniff, política de referrer, DENY de frames,
  permisos restringidos, CSP incremental (frame-ancestors, object-src y base-uri),
  noindex y no-store para rutas privadas.
- Secretos de servidor siguen fuera de NEXT_PUBLIC/VITE, y el BFF continúa
  rechazando ramas distintas de preview. No se habilitó producción.

Pendientes de alta prioridad antes de producción:

1. Ejecutar auditoría de dependencias con el registro accesible; evaluar las
   alertas concretas sin actualizar dependencias a ciegas.
2. Probar Google OAuth, cierre de sesión, sesión expirada, solicitudes BFF de
   origen ajeno, y aislamiento CRUD/RPC entre dos cuentas de prueba de Neon
   preview. No utilizar cuentas ni tablas de producción para las pruebas.
3. Verificar cabeceras efectivas, protección de preview en Vercel, límites
   distribuidos para tráfico anónimo del blog y una CSP completa primero
   en modo de reporte (validar OAuth, fuentes, CV PDF y videos).
4. En etapa de despliegue, configurar y verificar exclusivamente los endpoints
   de producción autorizados. El guard actual de `neonConfig()` es un bloqueo
   deliberado; no activar `SITE_INDEXABLE` antes de finalizar ese proceso.

## Verificación

Se efectuó inspección estática de sintaxis, traducciones, contrastes y el
compilador TypeScript instalado en modo de solo lectura, sin diagnósticos.
Los comandos de pnpm no pudieron ejecutarse por
`unable to open database file` en el entorno del agente. La solicitud HTTP
a localhost no respondió. No se ejecutaron pruebas integradas ni Lighthouse.

En el equipo local:

```powershell
pnpm run test:design
pnpm run test:bff
pnpm run typecheck:next
pnpm run build:next
pnpm audit --prod
pnpm run start:next
```

Con el servidor activo, probar /robots.txt, /sitemap.xml, /blog, un artículo
real y una URL inexistente; verificar los metadatos desde el HTML inicial.
Para medición usar DevTools/Lighthouse sobre el build, no el servidor dev.

Referencias técnicas:
- https://nextjs.org/docs/app/getting-started/metadata-and-og-images
- https://nextjs.org/docs/app/api-reference/file-conventions/metadata/robots
- https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html
