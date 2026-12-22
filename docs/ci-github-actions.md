# Punto 5.1 — Integración continua (CI)

## Workflow

`.github/workflows/ci.yml` valida el proyecto principal Next.js en GitHub Actions; el workflow de importación MTG permanece independiente.

- Eventos: pushes a `main`/`preview`, pull requests dirigidos a cualquiera de esas ramas, y ejecución manual (`workflow_dispatch`).
- Runner: Ubuntu, Node.js 22, pnpm según `packageManager` de `package.json`, con caché del store de pnpm.
- Permisos: solo lectura del repositorio; checkout sin credenciales persistentes. Las acciones se fijan a los mismos SHA utilizados en el importador.
- Se cancelan ejecuciones obsoletas del CI de la misma referencia, sin afectar el cron de MTG. Límite de 20 minutos por job.
- Se instala el lockfile congelado con todas las dependencias, incluidas las de desarrollo, y sin scripts de instalación de terceros. No se modifica el lockfile ni se despliega a Vercel desde CI.
- Tests BFF, diseño y MTG; generación de tipos de rutas de Next.js (`next typegen`); comprobación TypeScript; y build de producción Next.js. Cada paso es obligatorio: un error produce un check fallido.
- No se inyectan secretos de Neon, Vercel u otros proveedores, ni se ejecutan importaciones o pruebas que escriban en producción. Las rutas de datos son dinámicas y el build no necesita una sesión de usuario. `SITE_INDEXABLE=false` y telemetría de Next.js desactivada. El build descarga fuentes Google con `next/font` (requiere Internet del runner).

## Validar el CI y proteger main

1. Publicar el workflow y abrir la pestaña [Actions → CI](https://github.com/daranedag/diegodev/actions/workflows/ci.yml).
2. Verificar una ejecución exitosa, incluidos los siete pasos de instalación y validación. Puede ejecutarse manualmente seleccionando `main` o `preview`.
3. Si se quiere impedir integración de PRs con errores, revisar **Settings → Rules → Rulesets** (o **Branches → Branch protection rules**) y aplicar a `main` una regla que exija el status check `Validate Next.js` (seleccionar el nombre que aparezca en GitHub tras la primera ejecución). Requerir pull request si también se quiere evitar pushes directos. Hacerlo tras confirmar el primer CI verde y revisar los permisos/bypass del repositorio.
4. Vercel sigue siendo responsable del despliegue. Un workflow que se ejecute después de un push directo a `main` no impide por sí mismo ese despliegue. Para prevenirlo, integrar cambios mediante PR y exigir el check antes del merge.

La auditoría programada de dependencias, Dependabot, lint global y monitorización son trabajos separados. No se modificó ninguna regla de GitHub o Vercel.

## Verificación local inicial

- YAML y estructura del workflow: válidos.
- Tests BFF, diseño y MTG: 40 de 40 aprobados.
- `next typegen`, TypeScript y `next build`: completados correctamente; el build generó las 15 páginas estáticas y mantuvo las rutas de datos dinámicas.
- El wrapper local de pnpm devolvió `unable to open database file`. Se ejecutaron los mismos runners instalados directamente con Node, sin reinstalar ni modificar dependencias. El build local detectó `.env.local`; la primera ejecución en un checkout limpio y sin credenciales sigue pendiente en Actions.
