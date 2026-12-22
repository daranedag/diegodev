# Punto 5.4 — Pruebas funcionales End-to-End (Playwright)

Implementación en `preview`. Se mantiene el job obligatorio `Validate Next.js` para respetar la protección de `main`. El CI instala Chromium y dependencias del sistema después del build y ejecuta las pruebas contra el build real de Next.js, sin desplegar ni usar secretos. El timeout del job aumenta a 30 minutos. Si las pruebas fallan se publica un artefacto de diagnóstico durante siete días, únicamente con datos sintéticos.

## Cobertura

| Área | Escenarios |
| --- | --- |
| Escritorio y móvil (Chromium, 1440×900 y Pixel 7 emulado) | Portada, ausencia de desbordamiento horizontal en portada, páginas públicas, juegos, cambio y persistencia de idioma/tema, 404, páginas legales, robots y health |
| Navegación | Menú móvil, cierre al navegar, menú de juegos, enlace activo y Escape/foco en escritorio |
| Blog | SSR con datos sintéticos, enlace a un artículo, traducción, cuerpo HTML saneado, artículo inexistente |
| Seguridad | Redirección de rutas privadas sin sesión, rechazo BFF de origen ajeno y de análisis anónimo, contrato de inicio de sesión Google simulado |
| MTG | Sesión ficticia admitida por middleware real, envío de mazo, resultado y error simulados, reintento disponible y cierre de sesión |

19 casos distribuidos en los dos proyectos. No se prueba el intercambio real de OAuth, la legalidad de cartas con datos actuales ni persistencia/aislamiento de usuarios en Neon: son responsabilidades de pruebas integradas independientes. Las pruebas MTG comprueban el contrato y comportamiento de la interfaz, no la exactitud del motor con datos reales.

## Aislamiento

- `playwright.config.mjs` inicia su propio `next start` en loopback, puerto 4317, y no reutiliza servidores existentes.
- El módulo `tests/e2e/mock-upstream.mjs` se carga solo al arrancar ese proceso con `node --import`. No hay importación desde el sitio ni mecanismo de bypass añadido a la aplicación. Rechaza ejecución fuera de Playwright o con `VERCEL_ENV=production`, sobrescribe la configuración de autenticación con un secreto desechable y simula las únicas respuestas de Neon requeridas (blog SSR y sesión). Bloquea solicitudes `fetch` salientes no reconocidas, incluidas escrituras; no maneja ni registra credenciales reales. El navegador también bloquea solicitudes fuera del origen local y simula las respuestas BFF necesarias. La protección middleware y el rechazo de origen se prueban directamente con el servidor real.
- El build requiere las dependencias y fuentes de Google de siempre; las pruebas posteriores al build no necesitan servicios externos. Los informes locales (`playwright-report/`, `test-results/`) se excluyen de Git.

## Activación local y publicación

El manifiesto fija `@playwright/test` en 1.66.1. Regenerar el lockfile con **pnpm 12.30.1** (contiene varios documentos YAML; no editarlo a mano):

```powershell
pnpm install --no-frozen-lockfile
pnpm exec playwright install chromium
pnpm run build:next
pnpm run test:e2e
```

Opcional: `pnpm run test:e2e:ui` para inspeccionar pruebas interactivamente; `pnpm exec playwright show-report` para el informe HTML. El puerto 4317 debe estar libre. Ejecutar desde la raíz del proyecto y no apuntar a un despliegue real.

Publicar en `preview` **solo después** de comprobar que `pnpm-lock.yaml` incluye la dependencia y que la instalación y las pruebas funcionan. Abrir PR hacia `main`, revisar `Validate Next.js` y hacer merge cuando el check esté verde. No cambiar el nombre del check ni el workflow de importación MTG.

## Verificación inicial (22/12/2026)

- 48/48 pruebas existentes de Node aprobadas y sintaxis de los archivos nuevos validada. Se comprobó localmente el arranque del servidor Node con el build existente, salud 200, blog SSR con fixture, 404 de artículo inexistente, redirección anónima, acceso con sesión ficticia y rechazo BFF de origen incorrecto/sesión anónima.
- El agente no pudo completar la instalación de Playwright ni generar el lockfile: pnpm encontró restricciones de SQLite/symlinks y falta de acceso al registro; el ejecutable exacto 12.30.1 tampoco pudo resolver la metadata sin conexión. El lockfile existente se conserva, y el CI congelado no aprobará hasta regenerarlo. No se ha ejecutado todavía la suite de navegador; debe verificarse en local y en el primer CI de `preview`/PR antes de cerrar el punto.

### Correcciones tras la primera ejecución local

- El desarrollador completó la instalación y regeneró el lockfile. La primera ejecución obtuvo 17/19 casos aprobados.
- Se corrigió la cookie de sesión sintética de Chromium (dominio y ruta explícitos para conservar Secure en localhost) y el selector accesible del formato MTG.
- Los dos escenarios MTG corregidos fueron ejecutados nuevamente y ambos aprobaron. Falta repetir la suite completa y validar el CI del PR.
