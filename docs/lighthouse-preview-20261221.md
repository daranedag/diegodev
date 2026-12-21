# Lighthouse de Preview — 21 de diciembre de 2026

Los dos informes del usuario corresponden a la portada del alias estable de
Preview. Son mediciones de laboratorio previas a estos cambios, no datos de
usuarios reales ni resultados del futuro despliegue de producción.

| Métrica | Móvil | Escritorio |
| --- | ---: | ---: |
| Rendimiento | 97 | 100 |
| Accesibilidad | 100 | 100 |
| Buenas prácticas | 100 | 100 |
| SEO | 69 | 69 |
| FCP | 1,8 s | 0,5 s |
| LCP | 2,3 s | 0,6 s |
| TBT | 40 ms | 0 ms |
| CLS | 0,018 | 0,004 |

El fallo de rastreabilidad de SEO es intencional en Preview. Se conserva el
`noindex` y se volverá a comprobar la indexación cuando se autorice producción.

## Cambios de bajo riesgo para volver a medir

- Imágenes: Lighthouse estima un ahorro de 557 KiB en móvil y 894 KiB en
  escritorio. Se generaron variantes WebP estáticas para el retrato, los logos,
  las tarjetas de Bible BFF, Chilcos, ideaGarden y Simbionte. Se usan `srcSet`
  y `sizes` donde existen múltiples resoluciones, sin transformaciones de
  imágenes en Vercel. Se conservan las imágenes originales para los detalles.
- Fuentes: Lighthouse estima 780 ms (móvil) y 230 ms (escritorio) de ahorro por
  recursos que bloquean el render. Next.js aloja Inter y Space Grotesk mediante
  `next/font`, sin solicitudes a Google Fonts desde el navegador. El build de
  Next requiere acceso a Google Fonts; Vite conserva la carga previa.
- JavaScript: el ahorro de JS no utilizado estimado es de 55 KiB. No se justifica
  una refactorización amplia con un TBT tan bajo.
- Se mantienen lazy loading del portafolio, prioridad alta del retrato, diseño,
  temas, protección del despliegue y configuración del backend.

## Verificación pendiente

Ejecutar `pnpm run typecheck:next`, `pnpm run test:design` y
`pnpm run build:next` desde el equipo del usuario. Tras desplegar Preview,
validar portada y Portafolio en ambos temas y repetir Lighthouse con las mismas
condiciones, además de evaluar Blog y CV. No se garantiza una puntuación de
100 después de los cambios; los ahorros de Lighthouse son estimaciones.

## Seguimiento: Blog y CV (21 de diciembre de 2026)

Cuatro informes adicionales del alias estable de Preview. El informe de Blog
ya contiene el logo WebP del despliegue optimizado.

| Página | Dispositivo | Rendimiento | Accesibilidad | Buenas prácticas | SEO | FCP | LCP | TBT | CLS |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Blog | Móvil | 86 | 100 | 77 | 69 | 1,0 s | 4,3 s | 60 ms | 0 |
| Blog | Escritorio | 98 | 100 | 77 | 69 | 0,3 s | 1,1 s | 0 ms | <0,001 |
| CV | Móvil | 100 | 100 | 100 | 69 | 1,0 s | 1,0 s | 60 ms | 0 |
| CV | Escritorio | 100 | 100 | 100 | 69 | 0,3 s | 0,3 s | 0 ms | <0,001 |

El CV no necesita optimizaciones adicionales de rendimiento. Blog tiene dos
oportunidades específicas:

1. La portada del primer artículo es el elemento LCP. Está marcada como eager,
   pero no tiene `fetchPriority="high"` y no aparece en el HTML inicial. La lista
   actual (`BlogList.jsx`) obtiene los artículos en un efecto de cliente. Se
   recomienda evaluar el renderizado inicial desde el servidor mediante el BFF
   público existente, manteniendo idioma, paginación, reintentos y filtrado de
   artículos publicados; medir también el coste de las consultas a Neon.
2. Las dos auditorías de Blog con puntuación baja en buenas prácticas son
   `third-party-cookies` e `inspector-issues`. Chrome reporta una cookie
   `_hjSessionUser_494392` asociada a imágenes de `ik.imagekit.io`. Esto no prueba
   que el sitio haya instalado Hotjar ni que se haya originado en esa navegación.
   Repetir en un perfil limpio; si persiste, comprobar una carga sin credenciales
   compatible con CORS o alojar portadas optimizadas localmente/mediante un CDN
   sin cookies. Evitar un proxy de imágenes arbitrarias o añadir transformaciones
   de Vercel sin evaluar el consumo.

El ahorro estimado de entrega de imágenes del Blog es de 71 KiB en móvil y
94 KiB en escritorio. Se mantiene la indexación de Preview deshabilitada.
Son resultados de laboratorio, no métricas de campo. No se han modificado
el código, las credenciales, el esquema de Neon ni los entornos desplegados
como parte de este seguimiento.

### Implementación posterior en la rama preview

- `/blog` se renderiza bajo demanda con la primera página pública de seis
  artículos en español, usando `executeDataOperation` y la política BFF existente.
  No se añade una caché persistente de artículos ni consultas en tiempo de build.
  La lista reutiliza la instantánea durante la hidratación; cambios de idioma,
  paginación y reintentos siguen usando el cliente BFF. Si el servidor no logra
  leer los artículos, el cliente conserva su comportamiento de carga y reintento.
- Las portadas de ImageKit de la cuenta `daranedag` reciben variantes de 480,
  768 y 1200 px, `sizes` acorde al diseño, carga anónima y prioridad alta para la
  primera portada. Los detalles y artículos relacionados comparten el componente.
  No se usan las transformaciones de Vercel ni se añaden dependencias. Si ImageKit
  rechaza la variante, se intenta el original sin credenciales y finalmente el
  original convencional para conservar la imagen. Ese último recurso puede
  volver a provocar el aviso de cookies; no se transforma una URL firmada o de
  otro proveedor.
- Comprobación de CORS real pendiente: el entorno local del agente no resuelve
  `ik.imagekit.io`. Validar las imágenes y sus cabeceras en Preview, repetir
  Lighthouse en un perfil limpio y comprobar que el LCP móvil mejora sin que la
  respuesta del servidor ni el consumo de Neon aumenten significativamente.
- Validar también cambio ES/EN, paginación, detalle de artículo y fallo de red.
