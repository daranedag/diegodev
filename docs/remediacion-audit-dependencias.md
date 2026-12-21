# Remediación de dependencias — preview

El resultado de `pnpm audit --prod` compartido el 21 de diciembre de 2026
informó 43 avisos: 3 críticos, 11 altos, 23 moderados y 6 bajos. Los avisos
no demuestran por sí solos explotación de la aplicación; sí requieren actualizar
y comprobar las dependencias antes de desplegar Next.js en Vercel.

## Versiones y alcance

| Paquete | Versión instalada observada | Mínimo corregido según el informe | Avisos |
| --- | --- | --- | ---: |
| next | 16.3.3 | 16.4.5 | 17 |
| react-router (a través de react-router-dom) | 7.18.1 | 7.18.5 | 7 |
| dompurify (incluyendo PDF) | 3.4.12 | 3.5.0 | 7 |
| stream-json | 2.1.0 | 3.7.0 | 4 |
| i18next | 25.10.10 | 26.3.4 | 1 |
| nanoid | 3.3.16 | 3.3.18 | 1 |
| browserslist | 4.28.2 | 4.28.7 | 2 |
| source-map-js | 1.2.1 | 1.2.2 | 1 |
| fflate | 0.8.2 | 0.8.3 | 1 |
| semver (rama 6) | 6.3.1 | 6.3.2 | 1 |
| @babel/core | 7.29.0 | 7.29.6 | 1 |

Las dependencias directas se actualizaron en `package.json`; se conservaron
Next 16 y React Router 7. Los overrides de pnpm se acotaron a las dependencias
transitivas afectadas y a Babel 7, conservando ramas mayores compatibles.
DOMPurify se aplica también a las dependencias del PDF. No se ignoraron avisos.

La migración de stream-json 2 a 3 usa los exports ESM documentados y conserva
el procesamiento por streaming. El nuevo helper y sus pruebas ejercitan la
selección de `data`, caracteres UTF-8 fraccionados y propagación de errores
sin conexiones de red o base de datos. La revisión de la guía de i18next 26
no identificó uso de las opciones eliminadas en la configuración existente.

## Validación obligatoria

El entorno del agente no consiguió completar `pnpm install` (errores de
acceso al store y de symlinks). Los manifests y el código están preparados,
pero el lockfile existente e instalación **no están confirmados como
actualizados**. No editarlo manualmente ni desplegar todavía.

Ejecutar desde la raíz del repositorio con pnpm:

```powershell
pnpm install --no-frozen-lockfile
pnpm audit --prod
pnpm run test:mtg-import
pnpm run test:design
pnpm run test:bff
pnpm run typecheck:next
pnpm run build:next
```

Revisar el audit nuevo, comprobar que el lockfile registra las versiones
resueltas y confirmar en el navegador las traducciones ES/EN, blog con videos,
exportación PDF del CV, inicio de sesión y herramientas privadas. El test del
importador no ejecuta una importación MTG real. No se aplicaron cambios a
Neon, Vercel ni producción.
