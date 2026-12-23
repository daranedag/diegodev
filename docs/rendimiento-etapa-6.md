# Etapa 6 — Rendimiento y Core Web Vitals

Diagnóstico inicial del 22/12/2026, en `preview`. No se modificaron servicios, dependencias, políticas de caché ni código de producción.

## 6.1 — Línea base

La revisión de `lighthouse-preview-20261221.md` confirma que ya se optimizaron imágenes WebP responsivas, fuentes locales con `next/font`, carga diferida y renderizado inicial del listado de Blog. No repetir estos cambios sin evidencia de regresión.

Últimas mediciones de laboratorio documentadas (21/12, Preview, antes de las optimizaciones correspondientes):

| Página | Lighthouse móvil | Lighthouse escritorio | LCP móvil | CLS móvil |
| --- | ---: | ---: | ---: | ---: |
| Inicio | 97 | 100 | 2,3 s | 0,018 |
| Blog | 86 | 98 | 4,3 s | 0 |
| CV | 100 | 100 | 1,0 s | 0 |

Son mediciones históricas, no resultados del despliegue actual ni datos de campo.

Consulta de observabilidad de Vercel del proyecto `diegodev`, desde 21/12 00:00 hasta 22/12 18:00 (Chile continental, UTC−3). Todos los entornos incluidos, no exclusivamente producción. 4.121 solicitudes, 83,15 MB de transferencia total y p95 de duración de funciones de 1.286 ms. Estos valores no son métricas de facturación ni de experiencia del navegador.

| Ruta | Invocaciones | p95 de duración de función |
| --- | ---: | ---: |
| `/api/auth/[...path]` | 148 | 1.286 ms |
| `/blog` | 140 | 801 ms |
| `/api/data/[resource]` | 87 | 895 ms |
| `/blog/[slug]` | 35 | 1.735 ms |
| `/api/health` | 15 | 99 ms |
| `/sitemap.xml` | 10 | 1.540 ms |
| `/api/mtg/analyze` | 2 | 1.649 ms |
| `/` | 1 | 23 ms |

La muestra de MTG es insuficiente para recomendar un cambio. El blog y autenticación concentran invocaciones. El detalle del blog ya comparte la consulta de resumen por solicitud mediante `react.cache()`; no confundir esto con una caché persistente. Vercel mantiene Fluid Compute y región `gru1`.

La API de Speed Insights rechazó consultar LCP, INP y CLS con HTTP 402 y exige Speed Insights Plus. No se habilitó ninguna función de pago. La alternativa inicial es PageSpeed Insights y Search Console, si existe suficiente tráfico para datos de campo, junto con mediciones de laboratorio repetibles.

## Plan de ejecución

| Punto | Alcance | Criterio de cierre |
| --- | --- | --- |
| 6.1 | Comparar línea base actual de inicio, portafolio, Blog, artículo y CV | Informes móvil/escritorio y datos de campo si están disponibles; distinguir períodos y entornos |
| 6.2 | Investigar Blog y sesiones: TTFB, consultas públicas, carga de contenido y portadas, llamadas de sesión | Reducir llamadas o tiempos solo si se demuestra mejora; conservar datos publicados, idioma, errores y aislamiento |
| 6.3 | Revisar transferencia, JS y recursos externos | Mejoras medidas, sin introducir transformaciones de Vercel o servicios de pago innecesarios |
| 6.4 | Validar comportamiento y coste en Preview | E2E, typecheck, build, comparación controlada; no cachear sesiones ni información privada |
| 6.5 | Prevención de regresiones | Presupuestos de laboratorio repetibles, inicialmente informativos; decidir límites tras recopilar varias mediciones |

Objetivos de campo de Google al percentil 75, separados por dispositivo: LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1. TBT de Lighthouse es un indicador de laboratorio, no una medición de INP. Referencia: https://web.dev/articles/vitals.

Prioridad: validar el LCP móvil del Blog tras su SSR y optimizaciones de ImageKit, revisar el detalle del artículo y el impacto de las solicitudes de sesión. No recomendar caché general, cambio de región o mayor capacidad sin separar producción de Preview y medir el impacto. La revisión de consumo posterior al primer cron programado de precios (28/12) sigue pendiente según la etapa 4.

## Implementación de 6.2 y 6.3 — 22/12/2026

Por indicación del usuario, 6.1 queda pendiente. Se implementaron cambios puntuales en `preview`, sin desplegar ni tocar Neon/Vercel.

### 6.2 — Blog, autenticación y consultas

- El detalle del Blog comparte la consulta de artículo completo entre metadata y SSR, dentro de la misma solicitud con `react.cache()`. La hidratación en español reutiliza el resultado y evita repetir el GET upstream a través del BFF desde el navegador. Cambiar idioma o reintentar obtiene datos nuevos; los relacionados se solicitan independientemente. La nueva proyección con contenido y tags exige slug exacto y `single`, conserva `status=published` y la consulta siempre usa el token público. No hay caché persistente de artículos ni datos privados.
- La proyección de artículos relacionados ahora coincide con la allowlist de BFF. Se conservan paginación, distinción 404/error y sanitización de HTML. El contenido sin sanear se transporta como datos de React, no se inserta en el DOM hasta pasar por DOMPurify en el navegador; se conserva el filtro de iframes permitidos.
- La restauración de sesión consulta `/api/auth/get-session` con `credentials: same-origin` y `cache: no-store`; el servidor mantiene el SDK oficial. Se agrupan solicitudes simultáneas y se evita repetir una restauración por foco durante los 15 segundos posteriores a la anterior. Las verificaciones BFF, JWT, RLS, middleware y cookies se mantienen; la interfaz podría tardar hasta otro foco válido en reflejar un cierre en otra pestaña. El cierre local espera el resultado pendiente para que una respuesta antigua no restaure la sesión.
- Se agrupa en una sola promesa la obtención concurrente del token **anónimo** en cada instancia de servidor. No cambia su TTL ni se comparten tokens de usuarios.

### 6.3 — JavaScript y transferencia

- El SDK interactivo de autenticación se carga solo al iniciar/cerrar sesión; la lectura de sesión utiliza el endpoint existente. No se añadió dependencia ni se cambió el flujo de OAuth de Google. No se ha cuantificado aún la reducción de JavaScript en el navegador.
- Desactivación explícita de prefetch especulativo para enlaces del Blog y herramientas privadas; en páginas estáticas se mantiene el comportamiento por defecto. Esto puede trasladar la espera de la ruta dinámica al clic y debe evaluarse en Preview.
- Se generaron WebP de detalle desde los originales PNG, conservando las dimensiones de los JPEG de detalle anteriores. Bible BFF utiliza además `srcSet` para el modal, sin transformaciones de Vercel. Los PNG y JPEG anteriores se mantienen en el repositorio.

| Imagen | JPEG anterior (bytes) | WebP detalle (bytes) |
| --- | ---: | ---: |
| Bible BFF (1600 × 997) | 240.202 | 115.070 |
| Chilcos (972 × 285) | 128.747 | 84.068 |
| Idea Garden (335 × 268) | 30.445 | 18.936 |
| Total | 399.394 | 218.074 |

Reducción de 181.320 bytes (45,4 %) para estos tres archivos, no una medición de transferencia de toda la página. Las imágenes posteriores a la primera dentro del cuerpo de un artículo cargan de forma diferida, con decodificación asíncrona. El sanitizador trabaja sobre un fragmento DOM y conserva las restricciones de los embeds.

### Validación

- 50/50 pruebas de Node aprobadas; TypeScript y build local exitosos. Los 19 escenarios E2E originales se marcaron exitosos (incluyendo una aserción nueva de ausencia de petición duplicada de artículo). Se añadió además una comprobación de ráfagas de foco a la prueba de OAuth, y los tres escenarios de seguridad se marcaron exitosos al repetirlos. El proceso Playwright no terminó normalmente en el entorno del agente y se interrumpió tras los resultados en ambas ejecuciones.
- El ejecutable de pnpm en el entorno del agente sigue fallando con `unable to open database file`. Se usaron los runners locales equivalentes y no se cambió el lockfile. Las dependencias locales (Next 16.4.5 y Neon JS 0.10.2) son anteriores a las declaradas actualmente; repetir con instalación congelada y CI antes de desplegar es obligatorio.
- Pendiente: validar OAuth real (incluido cierre y cambio entre pestañas), artículos reales (ES/EN, imágenes y embeds), detalles del portafolio y contraste de consumo/rendimiento en Preview. No afirmar mejora de Core Web Vitals hasta completar 6.1 y 6.4.
