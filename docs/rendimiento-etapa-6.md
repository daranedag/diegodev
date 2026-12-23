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

## 6.4 y 6.5 — Validación controlada y prevención de regresiones (23/12/2026)

### 6.4 — Estado de Vercel

El commit local `8f52ede` contiene las optimizaciones de 6.2/6.3. La consulta de despliegues de Vercel del 23/12 todavía devolvió como último despliegue READY de `preview` el commit anterior `b8b2e1d` ([despliegue](https://vercel.com/diego-aranedas-projects/diegodev/8vcioX8ozGmcwLZHMb9yLNqHDdX9)). La consulta de observabilidad filtrada por ese despliegue para 22/12 17:00–23/12 00:00 (Chile continental) devolvió 1 solicitud y 2.474 bytes de transferencia, sin filas de invocaciones/duración. No representa el tráfico completo del proyecto ni permite comparar costes o diagnosticar rendimiento de la nueva versión. No se cambió infraestructura ni se realizó tráfico de prueba en producción.

Después de publicar `preview`, identificar el SHA exacto y comprobar READY. Probar OAuth real, blog ES/EN, detalle y errores, tarjetas/modales de portafolio; observar las métricas filtradas por despliegue durante un período comparable y con volumen suficiente. Repetir el seguimiento de Neon después de la primera ejecución programada de precios (28/12, etapa 4). No afirmar ahorro de Vercel/Neon ni mejora de CWV reales todavía. La medición de referencia de producción (6.1) sigue postergada.

### 6.5 — Implementación

`pnpm run test:performance` ejecuta un conjunto separado de Playwright con el build real de Next.js y el servidor de fixtures de E2E. El navegador bloquea solicitudes externas y solo utiliza datos sintéticos. Se analizan Inicio, Portafolio, Blog, un artículo simulado y CV, en escritorio y móvil emulado: tres navegaciones con contextos nuevos por combinación (30 muestras), un worker, sin retries, CPU 4x para móvil, sin limitación de red. Se observa durante 2,5 segundos después de cargar/verificar la página. Los enlaces especulativos a rutas estáticas pueden afectar el total de transferencia. Las imágenes externas y la latencia real de Neon, CDN y usuarios no se incluyen; el artículo fixture no tiene portada externa. No es Lighthouse ni una certificación de campo.

El informe agrega la mediana de TTFB, FCP, LCP observado, CLS observado durante la ventana, exceso de 50 ms de tareas largas (no es TBT de Lighthouse ni INP), bytes de transferencia de mismo origen, bytes codificados de JS, solicitudes de mismo origen, lecturas de sesión y solicitudes de detalle desde el cliente. Métricas no disponibles y muestras incompletas generan avisos; no se reemplazan por cero.

Presupuestos iniciales (informativos, no bloquear PR por ruido de laboratorio):

| Métrica | Escritorio | Móvil |
| --- | ---: | ---: |
| TTFB | 1000 ms | 1000 ms |
| FCP | 1500 ms | 2500 ms |
| LCP observado | 2500 ms | 3500 ms |
| CLS observado | 0,1 | 0,1 |
| Bloqueo tareas largas | 200 ms | 400 ms |
| Transferencia | 1536 KiB | 1536 KiB |
| JS codificado | 512 KiB | 512 KiB |
| Solicitudes de mismo origen | 100 | 100 |
| Lecturas de sesión | 1 | 1 |
| Lecturas duplicadas de artículo | 0 (detalle) | 0 (detalle) |

Se mantienen todas las validaciones obligatorias previas. CI prueba la lógica de presupuestos y ejecuta el laboratorio como paso informativo (máximo 8 min); publica avisos, resumen en GitHub y artefacto `performance-lab` con `report.json` y `summary.md` durante 14 días. El reporte no guarda URLs de recursos, cuerpos HTTP, cookies, tokens ni datos de usuarios. Se conserva evidencia parcial si el runner no termina. Los archivos locales están excluidos de Git.

```powershell
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm run build:next
pnpm run test:e2e
pnpm run test:performance:unit
pnpm run test:performance
```

Conservar los informes completos de CI como referencia. Para comparar dos ejecuciones bajo la misma metodología, plataforma y versión de Node:

```powershell
pnpm run performance:compare ruta/al/baseline.json ruta/al/candidate.json
```

La comparación avisa aumentos superiores al 20 % que además superan un umbral absoluto por métrica (en código), y métricas/muestras ausentes. No bloquea por regresiones informativas. No comparar resultados de Windows con Ubuntu ni con Lighthouse/PageSpeed. Revisar 3–5 ejecuciones comparables de CI antes de ajustar o convertir los presupuestos en checks obligatorios. La versión del navegador debe ser comparable también.

### Primera ejecución local del laboratorio

Se construyó con Next.js 16.5.3, Neon JS 0.10.3 y Playwright 1.66.1 instalados. El wrapper pnpm del entorno del agente seguía fallando con `unable to open database file`; se ejecutaron los mismos runners locales de Node, sin instalar dependencias ni alterar el lockfile. 53/53 pruebas de Node aprobadas, compilación y TypeScript del build correctos. Las 30 navegaciones de laboratorio se marcaron exitosas en dos ejecuciones, aunque el runner Windows quedó detenido en teardown. La segunda preservó incrementalmente 30/30 mediciones numéricas; el estado del informe es `running`, no se afirma un exit code exitoso. El CI debe confirmar el cierre normal del laboratorio.

| Página | LCP escritorio (ms) | LCP móvil (ms) | JS codificado (KiB, aprox.) | Avisos |
| --- | ---: | ---: | ---: | --- |
| Inicio | 120 | 276 | 197 | Ninguno |
| Portafolio | 80 | 264 | 195 | Ninguno |
| Blog | 92 | 224 | 194 | Ninguno |
| Artículo simulado | 188 | 820 | 208 | CLS escritorio 0,102; móvil 0,177 |
| CV | 84 | 268 | 195 | Ninguno |

Todas las medianas registraron una lectura de sesión y cero lecturas duplicadas de detalle del artículo. El aviso de CLS requiere inspeccionar un artículo real en Preview, en especial el reemplazo del esqueleto por HTML saneado y las dimensiones de imágenes del contenido. Son hipótesis, no causas comprobadas; el fixture contiene una imagen sin dimensiones, no una portada real. No se modificó el render para maquillar el resultado ni se elevó el umbral de CLS. Los tiempos son del servidor local con mocks y sin throttling de red: no se deben comparar directamente con los Lighthouse previos ni atribuirlos a un ahorro de producción.

También se repitieron las 19 pruebas E2E funcionales con ese build: todas se marcaron exitosas. Se volvió a interrumpir el runner durante el cierre en este entorno, por lo que queda por verificar el exit code normal en CI.
