# Punto 5.2 — Dependabot y auditorías automáticas

## Dependabot

`.github/dependabot.yml` configura actualizaciones semanales de dependencias pnpm (ecosistema `npm`, raíz del repositorio) y GitHub Actions (ecosistema `github-actions`). Ambas revisiones de versiones se programan los martes a las 08:30 UTC (05:30 en Chile continental durante el horario de verano).

- Hasta cuatro PR de actualizaciones ordinarias de dependencias y tres de acciones abiertos por ecosistema. El límite no aplica a los PR de seguridad.
- Actualizaciones normales pnpm: patch y minor de las dependencias directas. React, React DOM y sus tipos se agrupan primero; las restantes dependencias se agrupan separando runtime y desarrollo. Revisar cambios mayores de paquetes explícitamente, sin impedir por esta regla que Dependabot proponga correcciones de seguridad.
- Las actualizaciones de acciones GitHub se proponen individualmente (incluidas mayores), conservando la posibilidad de revisar los cambios de SHA/permisos.
- No se configura auto-merge ni se modifica la versión de pnpm, `package.json` o `pnpm-lock.yaml`. Todo cambio de dependencias requiere revisión y el CI existente.
- GitHub documenta soporte de pnpm 12, pero existe un reporte de lectura incompleta del lockfile YAML con múltiples documentos en Dependabot ([#15904](https://github.com/dependabot/dependabot-core/issues/15904)). El proyecto utiliza pnpm 12.30.1; validar la primera ejecución de Dependabot y que el dependency graph incluya dependencias reales. No alterar manualmente el lockfile ni bajar pnpm para solucionar una incompatibilidad todavía no comprobada en este repo.

## Auditorías de GitHub Actions

| Workflow | Frecuencia | Alcance | Criterio de fallo |
| --- | --- | --- | --- |
| CI (`ci.yml`, check `Validate Next.js`) | Push/PR a main y preview, y manual | `pnpm audit --prod --audit-level high` | Vulnerabilidad alta/crítica en producción, o error de auditoría |
| Dependency audit (`dependency-audit.yml`) | Diario 09:43 UTC (06:43 Chile en verano) y manual | `pnpm audit` sobre el lockfile, producción y desarrollo | Cualquier vulnerabilidad reportada o error de auditoría |

La auditoría diaria no instala el árbol de dependencias, utiliza el lockfile versionado y la versión pnpm declarada en el manifiesto. Los workflows tienen permisos de lectura y no requieren secretos, credenciales de Neon o Vercel ni realizan cambios de datos o despliegues. No se silencian errores de registro o lockfile, ni se utilizan `audit --fix`, excepciones de advisories o tolerancia automática de errores. Un fallo de red no significa por sí mismo que haya vulnerabilidades.

## Activación y verificación

1. Publicar los tres archivos de configuración en `main` y revisar que el CI incluya el nuevo paso de auditoría.
2. En GitHub, Settings → Advanced Security, verificar que Dependency graph, Dependabot alerts y Dependabot security updates estén habilitados (no es necesario contratar GitHub Advanced Security para estas funciones básicas). El archivo habilita las actualizaciones de versiones; no confirma por sí mismo que alertas y security updates estén activados.
3. En el apartado de Dependabot/Dependency graph, revisar los logs de actualización pnpm y GitHub Actions, comprobar que las dependencias aparecen y que los PR propuestos preservan pnpm y el lockfile. Si no hay actualizaciones disponibles, puede no crearse un PR, incluso con el job exitoso.
4. Ejecutar manualmente [Dependency audit](https://github.com/daranedag/diegodev/actions/workflows/dependency-audit.yml), revisar el paso `Audit committed lockfile` y luego verificar la primera ejecución programada.
5. Ante un aviso, revisar severidad, ruta de dependencia y versión parcheada; aplicar la corrección en un PR y validar CI. No ignorar ni forzar versiones sin revisar compatibilidad. GitHub puede notificar los workflows fallidos según las preferencias de notificaciones del propietario.

La protección de `main` continúa siendo una configuración separada: el nuevo paso de CI no bloquea un push directo si no se exige el check previo al merge.

## Validación local

Se parsearon correctamente los tres YAML y se comprobaron disparadores, ecosistemas, permisos, pasos de auditoría y ausencia de secretos o `continue-on-error`. `git diff --check` aprobó. Los dos comandos de auditoría locales (`pnpm audit --prod --audit-level high` y `pnpm audit`) no pudieron iniciarse por `unable to open database file` del ejecutable pnpm, por lo que no se puede afirmar que no existan avisos nuevos. La primera ejecución en GitHub Actions es la validación pendiente; la configuración de Dependabot también debe verificarse tras publicar en `main`.
