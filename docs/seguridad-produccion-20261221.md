# Seguridad de diegui.dev — punto 3

Revisión del código de `main` y del despliegue de producción correspondiente
al commit `d37955a`. Los cambios de este documento y del código todavía no
se han desplegado. No se modificaron Neon, DNS ni reglas del firewall.

## Dependencias

El lockfile ya registra las versiones corregidas de los once paquetes del
informe anterior: Next 16.4.5, React Router 7.18.8, DOMPurify 3.5.2,
stream-json 3.9.0, i18next 26.7.2, nanoid 3.3.20, browserslist 4.29.6,
source-map-js 1.3.0, fflate 0.8.4, semver 6.3.2 y Babel core 7.29.21.
Esto acredita las correcciones previas en el lockfile, no la ausencia de
nuevas vulnerabilidades. `pnpm audit --prod` falló por acceso al store y
posteriormente por falta de acceso al registro. Vercel Security Review
respondió 403. Repetir el audit con acceso a Internet antes de publicar.

## Cabeceras y CSP

El código conserva `nosniff`, `DENY`, referrer policy, permisos restringidos,
la CSP de `frame-ancestors`, `object-src` y `base-uri`, y `noindex/no-store`
en las rutas privadas. Se incorpora una segunda política
`Content-Security-Policy-Report-Only` más estricta para builds de producción
(incluye Preview de Vercel). No se emplea en `next dev` ni sustituye la CSP
vigente. El origen de los scripts se limita a `self`; es esperable observar
avisos por los scripts inline de hidratación de Next.js. La política
permite los embeds YouTube y Vimeo de la lista existente, los orígenes
identificados de recursos y estilos inline para componentes dinámicos.
Las imágenes externas del blog y servicios de terceros pueden generar
avisos adicionales; no se ha comprobado cada recurso en el navegador.

No se incorpora endpoint de reportes ni almacenamiento de URLs de usuarios:
revisar las violaciones CSP en la consola de DevTools. No convertir la
política candidata en obligatoria sin resolver antes los scripts de Next,
PDF, videos, imágenes, OAuth y herramientas privadas. Una posible política
con nonces requiere evaluar su efecto en el renderizado y el caché de Next.

La comprobación HTTP desde el entorno de ejecución no logró resolver el
dominio, pero fue posible verificar la respuesta real mediante Chrome
DevTools, sin caché. La portada GET respondió 200 con la CSP básica,
`nosniff`, `DENY`, `Referrer-Policy`, `Permissions-Policy` y HSTS
(`max-age=63072000`), sin `X-Robots-Tag: noindex`. La ruta `/kanban`
también presentó estas protecciones y además `Cache-Control: private,
no-store` y `X-Robots-Tag: noindex, nofollow`. Después del nuevo despliegue
comprobar la incorporación de Report-Only y las páginas legales:

```powershell
curl.exe -I https://www.diegui.dev/
curl.exe -I https://www.diegui.dev/kanban
curl.exe -I https://www.diegui.dev/privacidad
```

Reconfirmar `Strict-Transport-Security` emitida por la plataforma y
que la portada pública no tenga `X-Robots-Tag: noindex`. En Preview, navegar
por portada, CV (PDF), blog (imágenes y videos), login/logout y herramientas
privadas con DevTools abierto. Examinar las violaciones de CSP sin cambiar
la política obligatoria.

## BFF y límites de solicitudes

Las lecturas anónimas solo acceden a publicaciones aprobadas y tienen
una paginación acotada. Las mutaciones, autenticación, comprobación de
origen, límite de cuerpo y cuota de análisis MTG siguen vigentes. Se
reforzó la comprobación del tipo MIME JSON: se rechazan tipos parecidos
como `application/jsonp`, manteniendo soporte de `charset`.

Los límites de tamaño/paginación y las cuotas de usuario no constituyen
un rate limit distribuido de solicitudes anónimas. El firewall de Vercel
respondió 404 de permisos; tampoco hay CLI Vercel instalada en el entorno.
Sin embargo, el dashboard autenticado de Vercel mostró `No Custom Rules Yet`
en el proyecto `diegodev` (plan Pro), sin reglas IP blocking/bypass. Las
mitigaciones de sistema permanecen activas; Attack Mode no está activado.
OWASP aparece como opción de actualización. No existe un rate limit WAF
personalizado actualmente. Recomendación:

1. Abrir el proyecto `diegodev` → Firewall → Configure y revisar reglas
   y consumo del plan antes de añadir o duplicar reglas.
2. Para el endpoint anónimo `POST /api/data/blog_posts`, considerar una
   regla por IP, ventana fija, 60 solicitudes por 60 segundos como
   umbral inicial. Comenzar con la acción Log y revisar tráfico real.
3. Tras observar una muestra representativa, ajustar el umbral y, si
   corresponde, activar la acción de limitación. Tener en cuenta IP
   compartidas, regiones y el costo/entitlement del plan. No ejecutar
   pruebas de carga contra producción sin autorización.
4. Evaluar por separado el acceso SSR a `/blog` y `/blog/:slug` (no
   atraviesa este endpoint desde el navegador) y el sitemap, así como
   el flujo de login y logout. No bloquear indiscriminadamente crawlers
   ni callbacks OAuth. Revisar el cuerpo de logout y la lectura por
   `Request.clone()` de login en una prueba integrada de Neon Auth, antes
   de modificar el contrato del SDK.

No se agregó un contador local en memoria porque no garantizaría un
límite entre instancias serverless. La regla propuesta no está aplicada.

## Validación

35/35 pruebas locales de BFF, diseño e importador MTG pasaron con el
runner de Node instalado; el compilador TypeScript local finalizó sin
diagnósticos. Se inspeccionaron las cabeceras HTTP reales del despliegue
vigente; `pnpm audit --prod`, build completo y smoke test del nuevo cambio
en navegador quedan pendientes de confirmar. No hubo cambios
de dependencias ni del lockfile en esta etapa.

```powershell
pnpm audit --prod
pnpm run test:bff
pnpm run test:design
pnpm run test:mtg-import
pnpm run typecheck:next
pnpm run build:next
```

Referencias:
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy-Report-Only
- https://nextjs.org/docs/app/guides/content-security-policy
- https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting
- https://vercel.com/docs/vercel-firewall/firewall-concepts

## Actualización: último aviso del audit

El usuario ejecutó `pnpm audit --prod` y obtuvo un único aviso alto:
`parse5` 7.3.0 (GHSA-wp8c-jm64-5g84), procedente de `rehype-raw`.
La búsqueda en el código no encontró usos de `rehype-raw`; el blog emplea
DOMPurify. Se eliminó la dependencia directa y el subgrafo de 35 paquetes
exclusivamente asociados a ella, incluyendo `parse5`. Debido al error de
acceso al store de pnpm, el recorte del lockfile se efectuó por análisis
del grafo YAML, comprobando que el boot document y las 437 resoluciones
restantes son idénticos y que no existen referencias faltantes.
Confirmar con `pnpm install --frozen-lockfile` y `pnpm audit --prod` en el
equipo local; la ausencia de avisos no está confirmada hasta repetir ese
comando. No se cambió ninguna otra versión ni se ignoró el aviso.

## Despliegue gradual del rate limiting

El usuario confirmó que las validaciones locales posteriores fueron
satisfactorias. Con su aprobación se preparó en el dashboard de Vercel
una regla de firewall **en borrador**, todavía no publicada:

- Nombre: `Blog API - rate limit monitor`.
- ID: `rule_blog_api_rate_limit_monitor_CA5F9t`.
- Condiciones AND: Request Path Equals `/api/data/blog_posts` y Method Equals `POST`.
- Fixed Window: 60 segundos, 60 solicitudes, clave IP Address.
- Acción al superar el umbral: Log (sin bloqueo ni registro adicional de headers).
- Vercel mostró un único cambio pendiente de publicación y una tarifa de
  USD 0,50 por millón de solicitudes permitidas.

El usuario debe publicar el cambio revisado. Observar el tráfico durante
aproximadamente siete días desde la publicación y evaluar falsos positivos,
consumo y umbrales antes de probar una acción de bloqueo en Preview.
No se habilitó el bloqueo de producción ni se modificó la base de datos.
