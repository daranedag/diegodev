# Migración a Next.js — etapa 1

> **Actualización al cierre:** el usuario instaló las dependencias con pnpm, regeneró el lockfile y ejecutó los comandos de verificación. Durante la etapa 2 se comprobó nuevamente la compilación, usando pnpm 12.30.1. Las notas de bloqueo de instalación de este documento describen el estado inicial, no un pendiente actual.

## Alcance

- Rama Git: `preview` (local).
- Proyecto Neon existente: `diegodev` (`nameless-star-87169318`).
- Base de datos: `neondb`.
- Rama Neon de pruebas: `preview` (`br-red-fog-b6fjsgms`), creada desde `production` (`br-late-fog-b6jw6uwb`).
- La rama está lista, contiene las 24 tablas de aplicación y tiene Neon Auth y Data API activos.
- No se modificaron datos, esquema, credenciales de producción, DNS ni despliegues.

## Estructura temporal

- `src/app/`: nuevo App Router; incluye layout, página inicial de preparación y `/api/health` (comprobación del proceso, no de la base de datos).
- `src/legacy-pages/`: páginas de Vite, movidas sin modificar sus componentes para que Next.js no las interprete como Pages Router. `src/routes/AppRouter.jsx` conserva las mismas rutas públicas.
- `next.config.ts` y `tsconfig.json`: configuración inicial.
- Se mantiene Tailwind CSS 3 y la hoja de estilos existente.
- La página de Next.js está marcada como no indexable mientras está en preparación.
- El flujo GitHub Pages conserva su comando de compilación de Vite. No fusionar `preview` todavía.

## Dependencias y ejecución (exclusivamente pnpm)

El manifiesto declara Next.js 16.3.3, React 19.2.8 y TypeScript 5.9.3. Durante la preparación, el entorno restringido no permitió resolver el registro npm ni abrir/escribir la caché de pnpm, y bloqueó la creación de enlaces simbólicos. El lockfile todavía no está actualizado; es obligatorio regenerarlo con pnpm antes de publicar la rama o utilizar una instalación congelada en CI.

Desde una terminal local con acceso a Internet y permisos normales:

```powershell
pnpm install --no-frozen-lockfile
pnpm run typecheck:next
pnpm run build:next
pnpm run dev:next
```

La página inicial estará en `http://localhost:3000` y la comprobación del BFF en `http://localhost:3000/api/health`. La respuesta esperada de este último es `{"status":"ok","service":"diegodev-bff"}`. Para iniciar el build de producción localmente: `pnpm run start:next`.

Vite conserva `pnpm run dev` y `pnpm run build` hasta la transición completa. **No utilizar Vite para realizar operaciones privadas de prueba con la configuración de producción**: `.env.local` permanece intacto.

## Neon y variables de entorno

El archivo local ignorado `.env.neon-preview.local` guarda el identificador y las URLs de Auth y Data API de la rama preview, sin contraseñas. No lo carga Next.js automáticamente; la conexión BFF se implementará en la etapa 3. No copiar las conexiones de `.env.neon.local` al ambiente preview.

La CLI de Neon no pudo renovar su sesión porque el entorno restringido bloqueó la creación de su archivo de bloqueo. Para las comprobaciones y la creación de la rama se utilizó el conector oficial de Neon. El compute preview indica que el pooler aún no está habilitado; verificarlo y preparar una conexión agrupada de permisos mínimos antes de integrar el BFF. Las migraciones usarán conexiones directas y únicamente la rama de pruebas hasta contar con autorización de producción.

## Verificación y pendientes

- [x] Git local en `preview`.
- [x] Rama Neon independiente lista; inventario de 24 tablas y servicios Auth/Data API confirmados.
- [x] Estructura inicial de Next.js y endpoint de salud.
- [x] Compilación de Vite existente satisfactoria (avisos de tamaño de bundle y Browserslist).
- [x] Instalación efectiva de las nuevas dependencias con pnpm y regeneración del lockfile.
- [x] Typecheck, compilación y ejecución de Next.js.
- [ ] Conexión agrupada y autenticada de preview (etapa 3).
- [ ] Configuración y despliegue Vercel (etapa 5).

