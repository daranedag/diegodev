# Auditoría de Preview en Vercel — etapa 4

Fecha: 21 de diciembre de 2026. Proyecto Vercel `diegodev`. Despliegue comprobado:
`dpl_EFMmZtu9R21enj86g2Rr3pG8LbYR`, commit `03c66b5`, rama Git `preview`.

Alias estable: https://diegodev-git-preview-diego-aranedas-projects.vercel.app

## Autenticación y aislamiento

- Se añadió únicamente ese origen a la lista de dominios de confianza de
  Neon Auth **preview** (`br-red-fog-b6fjsgms`), y se confirmó mediante lectura.
- La sesión anónima devuelve HTTP 200 y `null` en `/api/auth/get-session`, con
  `Cache-Control: no-store`. Las tres rutas privadas redirigen al inicio sin
  sesión; el conector sigue las redirecciones, por lo que el estado final es 200.
- El login interactivo con Google, persistencia tras recarga, cierre de sesión,
  CRUD, aislamiento entre dos cuentas y análisis MTG requieren prueba real.
- Seguimiento: el despliegue `095c9a4` recibió `403 INVALID_CALLBACKURL` al
  iniciar sesión desde su hostname único, no desde el alias registrado. Se
  añadieron redirecciones temporales de las páginas del hostname único de
  cada build de la rama `preview` hacia el alias estable, preservando rutas y
  sin redirigir endpoints ni recursos estáticos. Se mantiene la comprobación
  de mismo origen de los callbacks. Pendiente comprobar tras un nuevo build;
  el alias estable puede usarse inmediatamente. No se añadieron dominios
  efímeros a Neon ni se cambiaron los permisos de producción.
- En producción Google sigue configurado con claves compartidas de Neon,
  destinadas a desarrollo y preproducción según la documentación oficial.
  Usar credenciales OAuth propias antes de publicar Next.js; no modificar las
  credenciales actuales hasta preparar y aprobar el cambio.

## Comprobaciones HTTP

| Flujo | Resultado observado |
| --- | --- |
| Inicio, Bio, Portafolio, CV y Blog | 200, HTML y título individual |
| Wordle, Arrow Cube, Cryptogram y Tantrix | 200, HTML y título individual |
| `/privacidad` | 200 |
| URL histórica `/pages/CV.jsx` | El conector sigue la redirección y recibe el CV, 200 |
| Ruta inexistente | 404 |
| `/api/health` | 200, `status: ok`, servicio `diegodev-bff` |
| `/api/auth/get-session` | 200, sesión anónima `null` |
| `/kanban`, `/places`, `/mtg` sin sesión | El resultado es la página de inicio |
| `/blog/vida-profesional-y-otras-particularidades` | 200, título real de Neon preview presente en HTML |
| Artículo inexistente | 404 |
| `/robots.txt` | 200, `Disallow: /` |
| `/sitemap.xml` | 200, sin URLs (preview no indexable) |

En las respuestas observadas se mantuvo `X-Robots-Tag: noindex, nofollow`.
El health check incluye HSTS, `nosniff`, `X-Frame-Options: DENY`, Referrer-Policy,
Permissions-Policy y CSP incremental. La lectura del blog confirma el camino
servidor → Data API de Neon preview → contenido HTML. No equivale a una prueba
de operaciones autenticadas ni a un pentest. La API de health por sí sola no
consulta la base de datos.

## SEO

Se detectó el canonical sin `www` en el HTML del despliegue anterior. El dominio
raíz redirige en Vercel a `www.diegui.dev` (308). Se corrigió `SITE_ORIGIN` para
metadata, Open Graph, sitemap y robots, y las tres páginas legales estáticas.
Se añadió una prueba de regresión. La corrección necesita un nuevo build de
preview; la indexación de producción permanece deshabilitada.

## Rendimiento y consumo

- La respuesta del artículo y las funciones observadas ejecutan en `iad1`,
  mientras que Neon está en São Paulo. Evaluar `gru1` para las funciones antes
  de producción y comparar latencia; no se cambió la región en esta auditoría.
- Vercel Observability, ventana 15:40–15:46 UTC del 21 de diciembre: 9 invocaciones,
  2.267 ms CPU activa acumulada y 4.791 ms de duración acumulada de funciones
  del proyecto. Muestra breve, no representa tráfico mensual, facturación o
  Core Web Vitals. La consulta de logs agrupados no devolvió grupos de registros;
  no equivale a ausencia demostrada de errores.
- Neon conserva las dos ramas activas como recursos existentes. La consulta de
  consumo de ramas por período fue rechazada (`INVALID_ARGUMENT`); no se puede
  certificar el uso mensual ni el margen de la cuota con ese resultado.
- El HTML inicial de Inicio mide aproximadamente 52 mil caracteres, sin contar
  JS, CSS, imágenes, compresión ni solicitudes posteriores. No es el peso de la
  página ni una métrica Lighthouse.

## Pendientes de validación interactiva

1. Abrir el alias estable de Preview, iniciar sesión con Google, recargar y salir.
2. Con dos cuentas de prueba, comprobar Kanban, Lugares y MTG, incluidos CRUD,
   historial, aislamiento y errores. No escribir datos de prueba en production.
3. Validar exportación CV de dos páginas, menú móvil, traducciones, temas y juegos.
4. Ejecutar Lighthouse en Chrome DevTools dentro de la sesión Vercel autorizada,
   sin quitar Deployment Protection. Medir Inicio, Blog y CV en móvil y escritorio;
   revisar accesibilidad, LCP, CLS y TBT. INP requiere interacciones/telemetría real.
5. Revisar cuota de Neon en consola y consumo real de Vercel después de tráfico
   representativo; configurar OAuth propio y validar antes del lanzamiento.
6. Subir la corrección SEO solo a preview y comprobar sus canonical efectivos.

Pruebas automatizadas BFF, diseño e importador: **27 aprobadas, 0 fallos** usando
el runtime instalado. TypeScript sin diagnósticos. `pnpm run` bloqueado por
`unable to open database file` en el entorno del agente; repetir con pnpm desde
el equipo del usuario antes del siguiente despliegue.

No se realizaron cambios en producción, no se modificó el esquema ni se
desactivó la protección de Vercel.
