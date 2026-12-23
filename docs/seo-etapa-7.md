# Etapa 7 — SEO, AEO y GEO de diegui.dev

Auditoría del 23/12/2026. Rama de trabajo `preview`. Producción observada: PR #27, commit `85a9b9210d2a996fb2d6ea37e5040994e12bc65d`, despliegue Vercel `dpl_8DQSVD76bx6QrLWFyMRhq59cjLT8`, READY. No se modificó DNS, Neon, Vercel Firewall ni Search Console; no se solicitó indexación ni se desplegó código.

## 7.1 — SEO técnico e indexación

### Resultados de producción (GET anónimo, sin JavaScript)

- `https://diegui.dev/` y sus rutas de artículo redirigen con HTTP 308 a `https://www.diegui.dev/`, preservando la ruta. Vercel confirma ambos dominios verificados y la redirección configurada. Se conserva `www` como canónico.
- `robots.txt`: HTTP 200, permite rastreo público, excluye `/kanban`, `/places`, `/mtg`, `/design-system` y `/api`, y anuncia `https://www.diegui.dev/sitemap.xml`.
- `sitemap.xml`: HTTP 200, 11 URLs únicas: inicio, bio, CV, portafolio, Blog, cuatro juegos y dos artículos publicados en español. Sin URLs privadas, de Preview ni de otros hosts.
- Las 11 URLs del sitemap respondieron HTTP 200; las 11 contienen título, H1, canonical del mismo destino y meta robots `index, follow`, sin cabecera `X-Robots-Tag: noindex`. En inicio Next serializa el canónico sin la barra final, que equivale a la raíz HTTPS.
- Las tres páginas legales responden HTTP 200 y tienen canonical propio. No están en el sitemap; se mantienen públicas y accesibles para OAuth y usuarios, no se cambia su política de indexación.
- `/kanban`, `/places`, `/mtg`: HTTP 307 a inicio y cabecera `noindex, nofollow` sin sesión. `/design-system`: HTTP 404 con noindex. `/api/health`: HTTP 200 con noindex. La protección real de datos es autenticación/autorización, no robots.txt. Una URL bloqueada por robots puede aparecer como referencia sin contenido; no se debe abrir el acceso privado para remediar ese caso.
- Una ruta desconocida y un slug de Blog inexistente devuelven HTTP 404 con noindex. `/pages/Bio.jsx` responde HTTP 308 a `/bio`.
- El alias estable de Preview devuelve HTTP 302 hacia Vercel Authentication en solicitudes anónimas. El guard de código conserva robots bloqueado, sitemap vacío y noindex en Preview/local. No se usó bypass para simular acceso público.
- Hallazgo: `https://diegodev-phi.vercel.app/` devuelve HTTP 200, index/follow y canonical a www. Aunque ya declara canonical, es una copia accesible. Se preparó en `preview` una redirección HTTP 308 exclusiva de este host y de rutas públicas o descubrimiento (páginas, artículos, legales, robots y sitemap); solo se genera en Vercel producción indexable. No redirige APIs, activos, rutas privadas ni Preview; no altera OAuth ni las reglas existentes de DNS. Tras publicar, verificar inicio, artículo, sitemap, www y autenticación real. Los alias de despliegues individuales no se evaluaron exhaustivamente.
- No se realizó un rastreo exhaustivo de enlaces de terceros ni una prueba de WAF con IP verificadas de proveedores. Se probaron URLs canónicas y una muestra de redirecciones antiguas; un agente simulado no demuestra acceso real desde la infraestructura de un buscador.

Validación local de la corrección: 54/54 pruebas Node aprobadas (22 BFF, incluida la nueva prueba de aislamiento del alias), TypeScript sin diagnósticos y `git diff --check` correcto. Las 15 reglas se comprobaron también con el validador interno de rutas de la versión instalada de Next.js y su matcher de host, sin configurar una conexión Neon de producción. El wrapper pnpm de este entorno volvió a fallar con `unable to open database file`; se ejecutaron los mismos runners locales vía Node, sin instalar dependencias ni cambiar lockfile. Quedan pendientes el build/CI del cambio y las comprobaciones HTTP reales del alias tras desplegar.

### Search Console (propiedad de dominio diegui.dev)

Inspección de reportes con la cuenta que tiene acceso; no se cambió ninguna configuración.

| Indicador | Observado el 23/12 |
| --- | --- |
| Sitemap enviado | 21/12/2026 |
| Última lectura | 22/12/2026 |
| Estado | Success, 11 páginas descubiertas, 0 videos |
| Reporte de cobertura | Procesando datos, no hay conteo consolidado fiable |
| Clics de búsqueda | 0 en vista general |
| HTTPS | 5 HTTPS, 0 no HTTPS en vista general; no equivale a 5 indexadas |
| Core Web Vitals | Sin datos móvil/escritorio |
| Inicio www | No indexada: Duplicate, Google chose different canonical than user. Último rastreo 21/12 19:57:41 (hora mostrada por Search Console), Googlebot smartphone, acceso y fetch correctos, indexación permitida. Google eligió `https://diegui.dev/`; el sitio declaró `https://www.diegui.dev/`. |
| `/blog/como-surgio-todo-esto` | No indexada: URL is unknown to Google; sin datos de rastreo en inspección, aunque está presente en el sitemap HTTP actual. |

No confundir URLs descubiertas con páginas indexadas. La redirección permanente actual y el sitemap/canonical www son señales coherentes; el rastreo histórico aún no refleja necesariamente esta configuración. No cambiar nuevamente de dominio canónico. Esperar recrawl, revisar cobertura y volver a inspeccionar inicio, portafolio y los dos artículos; si es necesario, solicitar indexación de URLs canónicas desde la consola, sin resubir repetidamente un sitemap exitoso. No se comprobó todavía la cobertura individual de todas las URLs.

### GEO / AEO / AI SEO: preparación técnica

SEO clásico y búsqueda generativa comparten una base: URLs accesibles, HTML comprensible, contenido original y verificable. AEO prioriza respuestas claras a preguntas de usuarios; GEO busca mejorar la posibilidad de que fuentes generativas descubran y citen el contenido. No hay garantía de inclusión, citación o ranking.

El HTML inicial (eliminando scripts, plantillas y estilos al auditar) contiene texto profesional relevante en inicio, bio, CV, portafolio, instrucciones en juegos y listado de artículos. Sin embargo, los dos artículos entregan inicialmente solo título, fecha y resumen, y un esqueleto: el cuerpo depende del efecto de DOMPurify en el navegador. Aunque en Etapa 6 se trasladó la consulta al servidor y se evitó duplicarla, **el cuerpo no está renderizado en HTML visible sin JavaScript**. Priorizar SSR con sanitizador compatible con servidor y pruebas XSS, manteniendo embeds permitidos y traducciones, como parte de los cambios posteriores de etapa 7. Nunca insertar HTML sin sanear para satisfacer a un crawler, ni servir versiones distintas por user-agent. Este hallazgo es una prioridad de descubrimiento, no una nueva medición de rendimiento/CLS.

La regla `User-Agent: *` no bloquea explícitamente Googlebot, Bingbot, OAI-SearchBot ni PerplexityBot en rutas públicas. Los rastreadores de búsqueda y los de entrenamiento no tienen el mismo propósito. Actualmente tampoco se excluyen de forma específica GPTBot u otros de entrenamiento. Se conserva el comportamiento existente mientras el propietario decide si desea permitir uso de contenido público para entrenamiento. Si quiere excluir entrenamiento manteniendo búsqueda, separar las reglas por agente y repetir todas las restricciones privadas en los grupos específicos. No usar `Googlebot` para excluir Gemini de forma indiscriminada. No eliminar reglas WAF ni permitir bots por un encabezado fácilmente falsificable. Verificar cualquier bloqueo por IP/agente auténtico y mantener presupuestos de consumo.

No hay JSON-LD en las 11 páginas inspeccionadas. Se abordará en 7.3 con datos fieles al contenido visible. No se implementa por ahora `llms.txt`: es un formato opcional para sistemas que lo consuman, no requisito de Google ni garantía de citación. Tampoco se agregan metaetiquetas inventadas para IA, páginas duplicadas destinadas a bots o contenido masivo generado para ranking.

## Alcance actualizado de las siguientes fases

| Punto | Trabajo SEO + GEO/AEO |
| --- | --- |
| 7.2 | Títulos/descripciones/OG; identidad profesional consistente; HTML semántico visible de artículos y de contenido relevante sin JS, conservando seguridad y experiencia. |
| 7.3 | JSON-LD con identificadores estables de Person, WebSite, ProfilePage y BlogPosting, breadcrumbs donde existan; Service/SoftwareApplication solo si el contenido público los respalda. Validar fechas, autor, URLs, fuentes, imagen y esquema. |
| 7.4 | SEO bilingüe con URL estable por idioma, canónicos autocontenidos, hreflang recíproco y sitemap coherente; no inventar traducciones ni migrar URLs ES actuales. |
| 7.5 | Preguntas reales de clientes y reclutadores, páginas de servicios y casos de estudio con problemas, soluciones, resultados demostrables, fuentes y autoría; enlaces internos y referencias externas genuinas. Evaluar Bing Webmaster Tools e IndexNow si aportan valor, sin crear servicios de pago. |
| Seguimiento (etapa 9 pospuesta) | Cuando haya tráfico: impresiones, clics, cobertura, consultas y citas si están disponibles en consolas; una muestra reproducible de preguntas de marca y servicios en buscadores IA, diferenciando cita con enlace, mención sin enlace y ausencia. No interpretar pruebas de prompts como datos de tráfico o cuota de mercado. |

La etapa 8 accesibilidad conserva su alcance. Las etapas 6.1/6.4 pendientes, 9 y 10 siguen postergadas por decisión del usuario.

### Referencias oficiales consultadas

- Google Search: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- Canonicalización: https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
- Noindex: https://developers.google.com/search/docs/crawling-indexing/block-indexing
- OpenAI: https://developers.openai.com/api/docs/bots
- Perplexity: https://docs.perplexity.ai/docs/resources/perplexity-crawlers
- Bing AI Performance: https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/

## 7.2 — Metadatos y HTML inicial de artículos (implementación en preview)

- Se mejoran los títulos y descripciones de las nueve rutas públicas del catálogo con términos respaldados por lo que ya muestra el sitio (Diego Araneda, desarrollador fullstack, Valdivia, experiencia, portafolio, artículos y mecánicas de juegos). No se añaden afirmaciones de resultados de clientes ni servicios inexistentes.
- Se conserva `www.diegui.dev`, canonical independiente por URL y la política de indexación existente. Los artículos usan su título/descripcion/portada original, Open Graph `article`, fecha de publicación válida y referencia al perfil del autor. El layout declara autoría. No se introducen aún JSON-LD ni URLs multilingües; corresponden a 7.3 y 7.4.
- Nuevo recurso social estático `/social-card.png` (1200 × 630) generado con `ImageResponse` durante el build, sin fuentes externas, llamadas a Neon ni contenido dinámico. Se utiliza como fallback de Open Graph y Twitter/X de imagen grande, manteniendo la portada si el artículo la tiene. No se afirma que redes externas hayan actualizado su caché.
- El detalle del Blog reutiliza su consulta publicada ES compartida con metadata. Antes de serializar la semilla RSC, DOMPurify la sanea en un DOM inerte de JSDOM, sin habilitar ejecución de scripts ni recursos remotos. La semilla contiene solo el cuerpo ya saneado y se renderiza directamente en el HTML inicial. Los cambios de idioma y reintentos siguen usando el BFF y pasan por DOMPurify en el navegador antes de insertar HTML. No se convierte la consulta en una caché persistente ni se envían datos de usuarios a rastreadores.
- Una única política compartida mantiene texto, encabezados, listas, enlaces, imágenes, código y embeds HTTPS de los tres hosts aprobados, con atributos de sandbox, referrer y carga diferida fijos. Rechaza `srcdoc`, formularios, SVG/MathML y otros elementos activos no necesarios para artículos. Los enlaces que abren nueva pestaña quedan protegidos; las imágenes posteriores a la primera se mantienen lazy. Si falla el saneamiento no se inserta el HTML original. Si un artículo real utilizaba SVG/MathML inline, formularios o estilos en bloques, esas partes ya no se renderizarán; revisar las dos publicaciones reales en Preview, incluidos videos y traducciones.
- Se añade JSDOM 31.3.0 solo al servidor y se eleva el mínimo declarado DOMPurify a 3.5.2; el lockfile generado con pnpm 12.30.1 incluye parse5 8.1.1. JSDOM requiere Node `^22.22.2 || ^24.15.0 || >=26.0.0`; se alinea el `engines.node` del proyecto. La copia de pruebas usa Node 22.23.2. El proyecto sigue en los majors soportados por Vercel y CI utiliza Node 22 actualizado. El DOM agrega peso y coste potencial a la función del Blog, no al bundle cliente; no se afirma ahorro ni reducción de CLS real. No se cambia la política de rastreo/entrenamiento ni se agrega `llms.txt`.
- Se amplían pruebas de seguridad con HTML activo, protocolos, hosts falsos, credenciales, puertos, embeds permitidos y semántica preservada; se añade escenario E2E sin JavaScript y comprobación de metadata y dimensiones de la tarjeta. La traducción de fixture usa cuerpo distinto y se verifica que continúa saneado.

Referencias: [DOMPurify, uso servidor y JSDOM actualizado](https://github.com/cure53/DOMPurify#running-dompurify-on-the-server), [metadata Next.js](https://nextjs.org/docs/app/api-reference/functions/generate-metadata), [versiones Node de Vercel](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions).

Validación 7.2: instalación limpia reproducible desde el lockfile con pnpm 12.30.1 y Node 22.23.2, auditoría de producción sin vulnerabilidades conocidas, 55/55 pruebas Node, generación de tipos Next.js y TypeScript sin errores. PNG generado directamente: 1200 × 630. Con Next.js en desarrollo (Webpack) y datos simulados, HTTP 200 del artículo y análisis DOM sin ejecución de JS confirmaron el cuerpo, canonical, fecha de publicación y ausencia de elementos activos de la fixture. Las tres pruebas Playwright del Blog pasaron contra ese servidor de desarrollo (traducción, SSR sin JS, metadata, imagen y 404). El build Turbopack no concluyó debido a una restricción del sandbox de Windows al crear un enlace interno hacia JSDOM; el intento de build Webpack tampoco concluyó (diagnóstico genérico). Pendientes: build de producción y suite E2E completa contra next start en CI, revisión de artículos reales y verificación HTTP del despliegue. No se realizaron cambios en producción.

## 7.3 - Datos estructurados JSON-LD (implementación en preview)

El 7.2 fue validado localmente por Diego con Node 22.23.2 (build y E2E correctos). La causa del fallo anterior con Node 22.14.0 era la falta de `createZstdDecompress`, usada por undici/JSDOM.

- Se añade un generador compartido de Schema.org y un único componente de servidor por página pública. `@id` estables: `https://www.diegui.dev/bio#person`, `https://www.diegui.dev/#website`, y fragmentos `#webpage`, `#article`, `#breadcrumb` y `#game` de la URL canónica. Preview emite el mismo marcado para pruebas, pero conserva `noindex` y las reglas existentes de robots. No hay marcado en rutas privadas, legales, APIs, errores 404 ni artículos sin semilla válida.
- Inicio: `Person`, `WebSite`, `WebPage`; biografía: `ProfilePage` asociado a la misma persona, con retrato real, ubicación profesional pública (Valdivia, Chile) y cuatro perfiles sociales ya enlazados públicamente; CV: `WebPage` sobre la persona. No se añaden fecha de nacimiento, correo, teléfono, domicilio, datos de sesión ni credenciales.
- Portafolio: `CollectionPage` con `ItemList` de los seis proyectos que se muestran, reutilizando su orden, nombres y descripciones ES. MenuPro se describe como `SoftwareApplication` propia; los trabajos para terceros como `CreativeWork`, sin atribuir propiedad, autoría exclusiva ni valoración comercial. Los cuatro juegos públicos se describen como `WebApplication`, categoría `GameApplication`, sin declarar titularidad de las marcas. No se agregan precios, ofertas, reseñas, rankings ni datos inventados para conseguir resultados enriquecidos. Google puede señalar estas aplicaciones como no elegibles para resultados enriquecidos por faltar oferta y valoración; se usan para claridad semántica, no para activar dicho formato.
- Blog: `CollectionPage` y lista de enlaces/títulos de la primera página SSR, sin una segunda consulta a Neon. Cada artículo publicado con semilla ES válida emite `BlogPosting` con título, resumen visible, autor, enlace canónico, fecha válida y portada solo cuando existe. No se usa la tarjeta social genérica como imagen del artículo ni se inventa fecha de modificación. Se añade una firma visible y enlazada a la biografía en cada artículo. `BreadcrumbList` describe la navegación Inicio → Blog → artículo, siguiendo la navegación realmente disponible; no se inventa un índice de juegos.
- Los valores dinámicos se serializan escapando caracteres HTML y separadores Unicode. Se reutiliza la consulta publicada y saneada de 7.2; no hay llamadas externas nuevas ni cambios de base de datos, dependencias o lockfile. Los esquemas describen el HTML canónico inicial ES, no el cambio de idioma local hasta 7.4.
- `Service`, `FAQPage`, páginas de servicios, resultados de clientes y otras afirmaciones comerciales se posponen hasta contar con contenido visible que las respalde (7.5). No se incorpora `Organization` fingiendo que DieGui DeV es una empresa independiente, ni `SearchAction` sin un buscador real.
- El nuevo comando `pnpm run test:seo` se ejecuta en CI antes del build. Pruebas unitarias: IDs y URLs, rutas privadas, datos de proyectos, fechas e imágenes opcionales, ausencia de artículos inválidos, escape contra inyección de scripts. E2E: presencia en inicio, biografía y rutas públicas, concordancia de título/autor del artículo sin JS y ausencia de marcado en MTG y 404.

Validar localmente con Node 22.23.2: `pnpm run test:seo`, `pnpm run typecheck:next`, `pnpm run build:next`, `pnpm run test:e2e`. Tras desplegar, usar https://validator.schema.org/ para sintaxis y vocabulario Schema.org y https://search.google.com/test/rich-results para elegibilidad específica de Google; en Preview protegido/noindex, utilizar el HTML/código obtenido del navegador en lugar de abrir el acceso. Verificar las URLs canónicas en producción después del PR y revisar Search Console cuando vuelva a rastrearlas. No se garantiza una cita, resultado enriquecido ni mejora de ranking.

Referencias oficiales: https://nextjs.org/docs/app/guides/json-ld ; https://developers.google.com/search/docs/appearance/structured-data/profile-page ; https://developers.google.com/search/docs/appearance/structured-data/article ; https://developers.google.com/search/docs/appearance/structured-data/software-app ; https://developers.google.com/search/docs/appearance/structured-data/sd-policies .

Validación 7.3: 59/59 pruebas Node (incluyendo las cuatro nuevas; estas también pasaron vía `pnpm run test:seo`), TypeScript sin errores y 20/20 E2E (14 escritorio, 6 móvil) en una copia aislada con Next.js de desarrollo/webpack y upstream simulado; sin acceso a Neon real. Una primera ejecución fría no cambió el idioma a tiempo, y otra ejecución más amplia encontró dependencias incompletas en `backend/node_modules` de la copia aislada; al apartar esa copia incompleta y repetir, toda la suite pasó. No se modificaron las dependencias del proyecto. Pendiente el build Turbopack de producción, E2E contra `next start` y los validadores externos tras desplegar. No se hizo commit, push ni despliegue.
