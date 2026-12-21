# Optimización de infraestructura — punto 4 (21 de diciembre de 2026)

## Línea base observada

Neon `nameless-star-87169318`, plan `free_v3`, período 1–21 de diciembre de 2026:

- Compute reportado por la API: 5.617 segundos de CPU (production 3.840; preview 1.777), aproximadamente 1,56 horas de CPU. Tiempo activo acumulado: 21.360 segundos. La métrica de facturación específica `compute_unit_seconds` no se obtuvo; no se presenta como CU-h facturadas.
- Transferencia: 11.766.294 bytes (~11,8 MB).
- Tamaño lógico: production ~139,4 MB; preview ~138,3 MB; rama de respaldo ~122,9 MB. No sumar como almacenamiento facturable: las ramas comparten datos. La cuota de almacenamiento real no se verificó.
- Los computes existentes conservan autoscaling 0,25–2 CU y suspensión predeterminada; preview y la rama archivada estaban inactivos en el momento de la revisión.
- No se observaron consultas de más de cinco minutos. `pg_stat_statements` no estaba disponible, por lo que no se puede identificar el costo acumulado por consulta. No se instalaron extensiones ni modificaron índices.
- Tablas mayores: `mtg_meta_deck_cards` (24 MB), `mtg_cards` (19 MB), `mtg_card_market_data` (16 MB).
- La CLI autenticada no pudo renovar su sesión por restricciones locales de permisos; se utilizó el conector de Neon para diagnóstico de solo lectura.

Vercel, proyecto Next.js `diegodev`, despliegue de producción READY, región `gru1` (São Paulo), misma región geográfica que Neon `aws-sa-east-1`:

| Métrica | Ventana de seis horas, 21/12/2026 17:30–23:30 UTC |
| --- | ---: |
| Solicitudes | 1.341 |
| Transferencia | 27,6 MB |
| Invocaciones de funciones | 109 |
| CPU activa | 5,98 s |
| Duración total de funciones | 33,57 s |
| Memoria aprovisionada | 0,0191 GB-h |

La muestra de métricas es del proyecto, no exclusivamente de producción, y no equivale a la facturación del mes. El máximo p95 entre intervalos de cinco minutos fue 7,73 s; no representa el p95 global ni una solicitud individual. La consulta de logs de producción para warnings/errors/fatal en 24 h no devolvió filas; esto no descarta errores fuera del intervalo/retención. La métrica de transformación de imágenes no devolvió datos.

No hay evidencia suficiente para reducir capacidad, introducir un caché general ni cambiar de región. Se recomienda observar de nuevo después del primer refresco de precios.

## Automatización MTG

- MTGTop8: ejecuciones completas el 21 de diciembre, 100 mazos en cada una de tres ingestas (300 en total). También hay registros completos los días 7 y 14 de diciembre.
- MTGJSON: última ingesta registrada el 27 de julio de 2026, con 37.236 cartas. El cron no ejecutaba el importador de mercado.
- El workflow `.github/workflows/deploy.yml` conserva el cron semanal del lunes a las 08:17 UTC, añade el refresco de precios al cron y conserva los dos interruptores manuales. Ambos procesos corren secuencialmente, sin otra importación concurrente, con una sola instalación de dependencias. Cada import tiene un límite de 30 minutos y el job 65 minutos; el mercado puede correr si falla MTGTop8 pero únicamente si la instalación fue exitosa.
- El importador de precios ahora rechaza cero cartas y conjuntos completamente sin precios válidos antes de escribir. No garantiza la calidad de un feed parcialmente incompleto.
- El cron solo queda activo cuando el workflow se publique en la rama predeterminada. Antes de publicar, ejecutar el importador con `DATABASE_URL` de la rama Neon preview (no production); revisar recuento, precios válidos, fecha y duración. Después de publicar se puede disparar manualmente solo el importador de mercado o esperar al próximo lunes (28/12/2026, 05:17 de Chile continental). La programación de GitHub Actions puede sufrir retrasos.
- Validaciones locales: 3 pruebas del importador exitosas mediante el runner de Node que utiliza `test:mtg-import`, validación YAML y `git diff --check`. El wrapper de pnpm falló localmente (`unable to open database file`); no se instaló ni cambió ninguna dependencia. No se lanzó ninguna importación real ni se modificó el esquema.

## Pendientes de seguimiento

1. Workflow publicado en `main`; prueba manual de producción completada (ver resultados abajo). Confirmar la primera ejecución programada y su cobertura.
2. Revisar métricas Vercel y Neon después de siete días, incluyendo el cron. Identificar rutas lentas antes de aplicar caché o cambiar capacidad.
3. Confirmar la publicación de la regla de rate limiting en modo Log y revisar resultados antes de cualquier bloqueo (punto 3).
4. El usuario confirmó el retiro del proyecto independiente de análisis en Vercel. El cliente solo utiliza el BFF de Next.js; se retiraron el fallback, la URL de ejemplo y los archivos de despliegue independiente, conservando el motor de análisis compartido. La publicación de esta limpieza y la prueba autenticada del analizador quedan pendientes.

No se cambiaron configuraciones de Vercel o Neon, ni se eliminaron ramas, ni se desplegaron cambios.

## Verificación de la primera importación manual (21/12/2026)

- GitHub Actions [ejecución #79](https://github.com/daranedag/diegodev/actions/runs/50927359427): `success`; MTGJSON completado y MTGTop8 omitido intencionalmente.
- Neon production: ingesta `completed` a las 23:42:55 UTC; 37.020 cartas actualizadas de 37.236 registros existentes (99,42%). Todas las filas refrescadas tienen `price_date` del 21/12/2026.
- Cobertura total: 33.297 cartas con al menos un precio (89,42%), frente a 33.333 (89,52%) antes de la actualización. Card Kingdom: 32.082 (antes 32.219); TCGplayer: 32.946 (antes 32.725). No se detectaron precios negativos.
- Las 216 filas que no se refrescaron conservan fechas anteriores; ninguna contiene precios no nulos. No se eliminaron registros. La causa exacta de la falta de coincidencia necesita revisión del proveedor si se requiere cobertura total.
- Primera ejecución automática prevista: lunes 28 de diciembre, 08:17 UTC (05:17 hora de Chile). Revisar métricas tras esa ejecución.
