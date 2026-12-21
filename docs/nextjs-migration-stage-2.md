# Migración a Next.js — etapa 2: frontend

## Alcance

Rama Git local `preview`. Se reutilizan las pantallas y componentes de Vite, su CSS, las traducciones y los recursos visuales. No se modificó el esquema, los datos, las variables privadas de producción, los dominios ni los despliegues.

## App Router

| Ruta Next.js | Pantalla |
| --- | --- |
| `/` | Inicio |
| `/bio` | Biografía |
| `/cv` | Currículum |
| `/portfolio` | Portafolio |
| `/blog` | Blog |
| `/blog/[slug]` | Artículo |
| `/games/wordle` | Wordle |
| `/games/arrow-cube` | Arrow Cube |
| `/games/cryptogram` | Cryptogram |
| `/games/tantrix` | Tantrix |
| `/kanban` | Kanban (protegido, pendiente BFF) |
| `/places` | Lugares (protegido, pendiente BFF) |
| `/mtg` | Agente MTG (protegido, pendiente BFF) |

Se conservan la pantalla 404, `/api/health` y las páginas legales originales. Las cinco URLs históricas `/pages/Bio.jsx`, `/pages/CV.jsx`, `/pages/Portfolio.jsx`, `/pages/Blog.jsx` y `/pages/blog/:slug` redirigen permanentemente a sus equivalentes nuevos. Las páginas legales se sirven mediante rewrites a sus archivos HTML existentes.

## Cambios de compatibilidad

- `src/navigation.jsx` utiliza `next/link` y `next/navigation`. Vite resuelve el mismo punto de entrada a React Router, y admite las rutas nuevas y antiguas.
- `src/app/providers.tsx` administra el tema, las traducciones español/inglés y el contexto de autenticación temporal. Las claves `theme` e `i18nextLng` se conservan.
- Se normalizan las imágenes importadas para que funcionen tanto en Vite como en Next.js.
- Los juegos renderizan su estructura y descripción en el servidor; `BrowserGame` monta la lógica interactiva solo en el navegador para conservar las partidas locales y evitar accesos a `localStorage` durante SSR.
- La biblioteca de PDF se importa bajo demanda al usar los botones del CV.
- Se conserva la sanitización existente de artículos. La recuperación de datos públicos del blog usa un adaptador temporal de solo lectura sobre Neon Data API de preview. `next.config.ts` selecciona exclusivamente las URLs públicas de `.env.neon-preview.local` (no incluye credenciales ni utiliza un fallback de producción).
- El login está deshabilitado de forma explícita en Next.js, así como las operaciones privadas. Las pantallas privadas originales siguen en el código y estarán disponibles al implementar el BFF y la autenticación de servidor en etapa 3. No se llama al analizador desplegado en producción.
- `robots` permanece en noindex/nofollow hasta la salida a producción.

## Comandos

```powershell
pnpm run typecheck:next
pnpm run build:next
pnpm run dev:next
```

El proyecto conserva los comandos `pnpm run dev` y `pnpm run build` para Vite durante la transición. No fusionar a `main` hasta completar todas las etapas. La versión de pnpm declarada en el manifiesto es 12.30.1; al reemplazar el workflow de GitHub Pages se deberá sincronizar la versión de pnpm usada por GitHub Actions.

## Verificaciones y límites

- TypeScript y build de Next.js ejecutados con pnpm 12.30.1.
- Build de Vite ejecutado con pnpm 12.30.1.
- El manifiesto del build incluye todas las rutas, las 5 redirecciones 308 y 3 rewrites legales.
- Se inspeccionó el HTML generado: las 13 pantallas estáticas (incluidas las cuatro páginas de juegos, las tres pantallas protegidas y la página 404) tienen encabezado, pie de página y título principal. No se encontró el hostname de producción de Neon en los chunks estáticos del cliente.
- El servidor de producción local informó inicio correcto, pero el entorno restringido no logró conectar por loopback para realizar peticiones HTTP. No se verificaron interacciones en navegador, generación del PDF ni consultas reales del blog desde el navegador.
- No se han probado sesiones, CRUD ni análisis MTG en Next.js; son alcance de la etapa 3.

