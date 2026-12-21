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
