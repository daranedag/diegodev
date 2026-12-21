# Preparación de Vercel y Neon — etapas 1 y 2

Fecha: 21 de diciembre de 2026. Rama Git: `preview`.

## Vercel

Proyecto `diegodev` (`prj_iwabPAo9Mia4abibTokibZkpT6YQ`) asociado al repositorio
`daranedag/diegodev`. Se solicitó y aceptó la configuración Next.js, Node 22.x,
`pnpm install --frozen-lockfile`, `pnpm run build:next`, sin directorio de salida
personalizado y con variables de sistema habilitadas. Corepack permite respetar
el campo `packageManager` (`pnpm@12.30.1` en preview). Se confirmó el framework y
Node en la lectura posterior. La protección SSO existente no se modificó.

El último despliegue de producción sigue siendo el anterior basado en Vite,
del commit `6ea15f0`. No se inició otro despliegue ni se modificaron los dominios.
No hacer push a `main` hasta validar el nuevo sitio: el build de Next.js todavía
no existe en esa rama.

## Neon y variables de entorno

Se confirmó mediante el conector Neon (CLI bloqueada por permisos del archivo
de autenticación) que `production` y `preview` existen en `nameless-star-87169318`,
con Auth y Data API activos e independientes para `neondb`.

Vercel tiene las siguientes variables con ámbitos separados:

| Variable | Preview (solo rama Git preview) | Production |
| --- | --- | --- |
| NEON_BRANCH | preview | production |
| NEON_AUTH_BASE_URL | Auth de preview | Auth de production |
| NEON_AUTH_JWKS_URL | JWKS de preview | JWKS de production |
| NEON_DATA_API_URL | API de preview | API de production |
| NEON_AUTH_COOKIE_SECRET | Secreto aleatorio independiente | Secreto aleatorio independiente |
| SITE_INDEXABLE | false | false |

Los secretos se guardaron como sensibles sin imprimir sus valores. Corepack
está habilitado mediante `ENABLE_EXPERIMENTAL_COREPACK=1` para ambos ambientes.
No se necesitan credenciales PostgreSQL de administración para el BFF.

El validador de entorno comprueba que la rama coincide con el ambiente de
Vercel y que las tres URLs corresponden al endpoint exacto autorizado de Neon.
Fuera de Vercel solo permite preview; si un endpoint cambia, verificarlo con
Neon antes de actualizar el validador y las variables. Los tests incluyen
configuraciones cruzadas y secretos insuficientes.

## Antes de publicar

- Ejecutar `pnpm run test:bff`, `pnpm run test:design`, `pnpm run typecheck:next`
  y `pnpm run build:next`, confirmar y subir solo `preview`.
- Desplegar preview, verificar su alias estable y añadirlo como origen de
  confianza **solo en Neon preview** antes de probar Google OAuth. Ambos dominios
  públicos ya están en el allowlist de production. Se observaron credenciales
  Google compartidas de Neon; revisar la configuración propia para producción.
- Validar login, sesiones, aislamiento, operaciones privadas, blog y análisis.
- Unificar el canonical SEO con la redirección actual a `www.diegui.dev`.
- Mantener `SITE_INDEXABLE=false` hasta la validación y autorización de salida.

No se modificó el esquema, los datos, las cuentas ni las políticas de Neon.
