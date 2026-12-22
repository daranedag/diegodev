# Punto 5.3 — Monitoreo, alertas y recuperación de diegui.dev

## Monitoreo automático

El workflow `Production monitoring` (`.github/workflows/monitoring.yml`) se ejecuta desde `main`; no despliega ni importa datos. Permite ejecución manual para ambos controles.

| Control | Frecuencia | Criterio |
| --- | --- | --- |
| Sitio público y BFF | Cada hora, minuto 23 UTC | `https://www.diegui.dev/` devuelve HTTP 200 y HTML esperado; `/api/health` devuelve HTTP 200 y JSON con `status: ok` y `service: diegodev-bff`. Tres intentos, 15 s por solicitud. |
| Frescura MTG en Neon | Diario, 10:37 UTC (07:37 Chile continental en verano), después de la ventana del importador | Última ingesta de MTGJSON y de MTGTop8 por formato (Standard, Modern, Pauper), completada, con registros y antigüedad máxima de 9 días (7 días de cron + 2 de margen). |

El monitor de disponibilidad no consulta Neon ni necesita secretos. No es un SLA de uptime: GitHub puede demorar o perder una ejecución programada, y un intervalo de una hora no detecta caídas breves entre comprobaciones. El endpoint de salud no verifica Google OAuth ni la conexión de base de datos. El control diario sí prueba conexión a Neon y compara la última ejecución de cada importador; no prueba toda la interfaz de MTG ni la calidad de todos los precios.

El monitor de datos usa en el paso final el secreto ya existente `NEON_DATABASE_URL` (con acceso de escritura para el importador) **solo en main**, verifica el hostname de producción y ejecuta una transacción `READ ONLY` con timeout. No se imprime la conexión, SQL de errores ni datos privados; solo fechas, estados y recuentos. No se crean usuarios ni se modifican permisos. Para endurecimiento futuro, sustituir por una credencial de monitor dedicada con acceso únicamente a columnas necesarias de `mtg_ingestion_runs`.

### Alertas

Después de publicar, ejecutar [Production monitoring](https://github.com/daranedag/diegodev/actions/workflows/monitoring.yml) manualmente en `main`. Verificar ambos jobs; en las ejecuciones programadas es normal que el job correspondiente a la otra frecuencia aparezca como `skipped`.

En [GitHub → Notifications](https://github.com/settings/notifications), configurar Actions → Email / On GitHub → Only notify for failed workflows. Las notificaciones de cron dependen del usuario que configuró la programación y de sus preferencias. El usuario confirmó la recepción de notificaciones por correo el 22/12/2026. No se ha configurado un servicio adicional de alertas.

Ante una alerta:

1. Disponibilidad: comprobar URL, DNS, Deployment Status y logs de Vercel; no redeploy ni rollback automático. Verificar manualmente si el problema persiste.
2. MTG/desactualización: revisar workflow `Import MTG data` y `mtg_ingestion_runs`. Si el importador falló, investigar antes de volver a ejecutarlo. No lanzar reintentos automáticos que puedan modificar datos.
3. Cuotas: revisar Usage de Neon y Vercel semanalmente. El consumo del monitor de disponibilidad no activa Neon; una conexión diaria supone un despertar adicional cuando está suspendido. No se cambian límites ni planes.

## Recuperación y respaldos externos

Estado observado 21–22 de diciembre de 2026: proyecto Neon Free (`free_v3`), `history_retention_seconds=21600` (6 horas), sin snapshots manuales ni schedules. Los respaldos programados nativos requieren plan de pago; el plan Free permite un snapshot manual sujeto a sus límites y condiciones. Se mantiene Free por decisión del usuario. No se contrató un servicio ni se creó un snapshot.

El PITR es útil ante problemas recientes, pero no sustituye una copia independiente. Para pérdida de datos, identificar el instante anterior y crear una rama de recuperación aislada dentro de la retención; comprobar datos antes de cualquier cambio autorizado en producción. Restaurar directamente producción sobrescribe el historial y también afecta al Neon Auth administrado. No hacerlo como prueba.

### Respaldo lógico cifrado (equipo local)

El script `scripts/neon-backup.mjs` crea un `pg_dump` de toda la base `neondb` en formato custom, transmitido directamente a `age`. No deja SQL ni dump sin cifrar en disco. Se utiliza la conexión directa `DATABASE_URL_UNPOOLED` de `.env.neon.local` o del entorno, con hostname fijo de producción, TLS verificado y sin credenciales en argumentos. Exige un directorio existente fuera del repositorio y un destinatario público age. El archivo se publica con un nombre único solo cuando ambos procesos finalizan correctamente; no elimina copias anteriores.

Requisitos (instalar desde sitios oficiales):

En Windows, el script prepara temporalmente un archivo PEM con las autoridades certificadoras públicas incluidas en Node.js, para evitar depender del almacén de certificados predeterminado de OpenSSL de PostgreSQL. Mantiene `sslmode=verify-full` y `channel_binding=require`; fuera de Windows, utiliza `sslrootcert=system`. El archivo temporal no contiene datos ni claves del respaldo.

- PostgreSQL 18 o posterior (`pg_dump`, `pg_restore`, opcionalmente `psql` y servidor local para el ejercicio). El servidor de Neon usa PostgreSQL 18. https://www.postgresql.org/download/windows/
- `age` y `age-keygen` disponibles en PATH. https://github.com/FiloSottile/age/releases
- Directorio privado fuera del repo (p. ej. unidad externa o carpeta local privada sincronizada a un almacenamiento ya disponible). No usar una carpeta pública o GitHub Actions artifacts, ni guardar la clave privada junto a las copias.

Ejemplo en PowerShell, usando rutas de ejemplo que debes adaptar y crear previamente:

```powershell
# Generar una identidad una sola vez. Guardar una copia separada de la clave privada.
age-keygen -o 'D:\ClavesPrivadas\diegodev-age.txt'
# Copiar la clave PUBLICA age1... mostrada, nunca la AGE-SECRET-KEY.
pnpm run backup:neon backup 'D:\Respaldos\diegodev' 'age1PUBLIC_KEY_AQUI'

# Verificar la autenticidad de toda la copia cifrada y el encabezado PGDMP.
pnpm run backup:neon verify 'D:\Respaldos\diegodev\ARCHIVO.dump.age' 'D:\ClavesPrivadas\diegodev-age.txt'
```

La clave `age` no se debe enviar por chat ni subir a Git. Si se pierde, no se puede descifrar la copia. El archivo puede contener información personal y autenticación: mantenerlo cifrado y bajo control de acceso. El dump no reemplaza la configuración de roles globales, secretos, OAuth, políticas Vercel o servicios administrados de Neon. Conservar migraciones y documentar configuraciones por separado; no publicar contraseñas. La capacidad de reaprovechar datos del esquema administrado `neon_auth` en otro servicio requiere un procedimiento específico de Neon; un dump no garantiza reactivar sesiones o el servicio Auth.

### Prueba de restauración (solo PostgreSQL local aislado)

Crear en una instalación PostgreSQL local de prueba una base vacía de nombre `diegodev_restore_test` (o sufijo `_...`). No utilizar una instancia de producción ni un túnel a ella. Preparar únicamente los roles locales `anonymous` y `authenticated` sin login si las políticas del dump los requieren. La restauración omite propietarios y ACL para propósitos de prueba; no es una configuración segura de producción ni prueba RLS/Google OAuth.

Configurar `NEON_RESTORE_TEST_DATABASE_URL` en el entorno del proceso local con sus credenciales locales (no guardar en Git ni imprimirlas). Luego:

```powershell
pnpm run backup:neon restore-test 'D:\Respaldos\diegodev\ARCHIVO.dump.age' 'D:\ClavesPrivadas\diegodev-age.txt'
Remove-Item Env:NEON_RESTORE_TEST_DATABASE_URL
```

El script rechaza hosts remotos y cualquier base con nombre diferente o tablas preexistentes. Verifica primero íntegramente la copia, y restaura por streaming con una sola transacción y `--exit-on-error`, sin `--clean`. Después comprueba la existencia y recuentos agregados de blog, kanban, lugares, cartas MTG y precios, y exige datos en las dos tablas de mercado/cartas. Si PostgreSQL rechaza algún objeto gestionado por Neon, se debe revisar el error en una instancia aislada; no forzar restauración parcial de producción. Comparar los recuentos con la referencia del momento de la copia y verificar consultas representativas antes de considerar recuperable la aplicación. No abrir la base de prueba a la red; destruirla después de verificarla con autorización.

### Automatización local (Windows)

Implementada en el repositorio. El usuario confirmó el registro y la primera ejecución exitosa de la tarea de Windows el 22/12/2026. Usa la identidad Age que ya existe y la URL de producción que ya utiliza el script; no configura nuevas credenciales ni un servicio pagado.

Desde PowerShell, en la raíz del proyecto y con `node`, `pg_dump`, `age` y `age-keygen` disponibles:

```powershell
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\scripts\install-neon-backup-task.ps1
```

Los valores predeterminados son `D:\Respaldos\diegodev`, `$env:LOCALAPPDATA\DieguiBackupKeys\diegodev-age.txt` y las 10:00 hora local de Windows. Para otras rutas u horario, usar los parámetros `-BackupDir`, `-IdentityPath` y `-At '10:00'`. Si se necesita cambiar una tarea existente, añadir `-Update`. La tarea `DieguiDev - Neon Backup` funciona con el usuario conectado, sin elevación ni contraseña almacenada; no garantiza ejecución si el equipo está apagado, suspendido, sin red o el usuario cerró sesión. Intenta iniciar después de una ejecución perdida y reintenta dos veces con 15 minutos de intervalo si falla; no permite que se superpongan instancias de la tarea.

Para comprobar la primera ejecución sin esperar al horario:

```powershell
Start-ScheduledTask -TaskName 'DieguiDev - Neon Backup'
# Esperar a que termine:
Get-ScheduledTaskInfo -TaskName 'DieguiDev - Neon Backup' |
    Select-Object LastRunTime, LastTaskResult, NextRunTime
Get-ChildItem "$env:LOCALAPPDATA\DieguiBackupLogs" -Filter '*.log' |
    Sort-Object LastWriteTime -Descending | Select-Object -First 1 |
    Get-Content
```

El resultado debe ser `LastTaskResult = 0`, con un archivo `.dump.age` nuevo, su marcador `.verified.json` y el mensaje `Scheduled backup verified`. El comando manual equivalente es `pnpm run backup:neon scheduled $backupDir $keyFile`. El marcador se escribe solo después de autenticar el respaldo recién generado con Age; si el backup o la verificación falla, no se aplica retención. La política conserva la copia más reciente de siete fechas UTC distintas con respaldo exitoso y cuatro semanas anteriores distintas no representadas por las diarias. Solo elimina archivos gestionados por esta automatización que tengan un marcador válido; respeta respaldos manuales (incluido el primero ya probado), archivos no reconocidos y enlaces. Si el proceso se interrumpe abruptamente, puede quedar `.diegodev-scheduled-backup.lock`; comprobar primero que no hay procesos de respaldo activos antes de retirar manualmente el directorio de bloqueo vacío. No eliminar archivos `.partial` automáticamente.

Los logs se guardan en una ubicación privada del perfil local, sin imprimir credenciales y sin enviar correos automáticos por fallos locales (las alertas de GitHub corresponden al monitor de producción). La clave privada debe permanecer protegida y accesible al usuario que ejecuta la tarea. Conservar una copia independiente del respaldo cifrado y otra copia protegida de la identidad Age por separado; la automatización no sincroniza archivos externos. Revisar semanalmente los logs, la fecha del último respaldo y el consumo de Neon; repetir la restauración local manualmente cada mes sin almacenar la contraseña de PostgreSQL en la tarea.

## Verificación inicial

- Neon: últimas cuatro ingestas completas, MTGJSON 37.020 cartas y MTGTop8 100 mazos por formato el 21/12/2026.
- Pruebas de monitor y seguridad de backup: 6 exitosas en local tras incorporar diagnósticos sin datos sensibles y la compatibilidad de certificados TLS en Windows. Los tests no leen ni escriben datos reales.
- GitHub Actions: primera ejecución de `Production monitoring` exitosa, con ambos controles aprobados. El usuario confirmó la recepción de las notificaciones por correo.
- 22/12/2026, 09:50 hora de Chile: primer respaldo cifrado generado exitosamente en Windows (`20.609.197` bytes), según la salida comunicada por el usuario. Se mantuvieron la verificación TLS completa y el cifrado Age.
- 22/12/2026: el usuario confirmó la restauración exitosa en PostgreSQL local y la comparación satisfactoria de los datos restaurados. El ejercicio valida el respaldo lógico; no acredita la recuperación integral de Neon Auth, OAuth, secretos ni configuración de infraestructura. No se registraron recuentos concretos ni se verificó independientemente la comparación.
- 22/12/2026: el usuario confirmó la validación de la tarea automática de Windows y su primera ejecución. Las 8 pruebas automatizadas de monitoreo y respaldos pasaron localmente; la ejecución programada fue confirmada por el usuario, no inspeccionada de forma independiente.
- Pendientes operativos: confirmar una segunda copia cifrada fuera del equipo y una copia protegida separada de la clave privada, revisar periódicamente respaldos y consumo, repetir la restauración local mensualmente y decidir cuándo eliminar la base local de prueba que contiene datos restaurados.
