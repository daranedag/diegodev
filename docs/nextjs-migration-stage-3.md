# Migracion Next.js - Etapa 3: BFF y autenticacion

## Alcance

- Rama Git local: preview; Neon preview existente. No se hizo push, deploy ni cambios en el esquema o en produccion.
- Next.js utiliza la Data API de Neon exclusivamente en el servidor para conservar las politicas RLS, el mapeo historico de identidades verificadas y las funciones SQL existentes. No usa una conexion de administrador para atender solicitudes.
- El SDK oficial de Neon Auth gestiona las cookies y Google OAuth. El servidor valida la firma y el emisor del JWT antes de pasarlo a Neon, y comprueba que su sujeto coincida con el usuario de la sesion.
- El endpoint de autenticacion solo admite recuperar sesion, iniciar Google OAuth y cerrar sesion; no expone el endpoint de token ni las operaciones administrativas. El proxy protege /kanban, /places y /mtg.
- POST /api/data/:resource: blog, Kanban, lugares y datos propios de MTG. Se validan las operaciones, columnas, filtros, paginacion, RPC y origen; el servidor asigna el UUID de propietario en inserciones. El blog solo consulta publicaciones publicadas con idioma.
- POST /api/mtg/analyze: ejecuta el analizador existente dentro de Next.js. Mantiene la validacion, cuota, cache y calculos existentes; no invoca la funcion de produccion. El enriquecimiento LLM opcional queda deshabilitado en preview.
- Vite conserva su cliente y su proceso de build como respaldo temporal, no utilizarlo para probar la integracion de preview.

## Configuracion

El archivo local ignorado .env.neon-preview.local contiene NEON_BRANCH=preview, NEON_AUTH_BASE_URL, NEON_DATA_API_URL, NEON_AUTH_JWKS_URL y NEON_AUTH_COOKIE_SECRET (secreto aleatorio). No se exportan como NEXT_PUBLIC ni VITE. Next carga estos valores al iniciar; en Vercel deberan configurarse como variables de entorno de Preview. La configuracion local privada queda excluida del rastreo de archivos del build.

## Verificacion

```powershell
pnpm run test:bff
pnpm run typecheck:next
pnpm run build:next
pnpm run dev:next
```

- Seis pruebas unitarias de la politica BFF pasaron.
- TypeScript, build Next.js y build Vite pasaron con pnpm 12.30.1.
- Se verificaron las rutas del BFF y que la configuracion privada no esta en los archivos de trazado del servidor.
- La reinstalacion offline del lockfile no pudo completar la comprobacion de metadatos por falta de cache local; se movio la entrada de jose existente de devDependencies a dependencies sin cambiar su version.
- Pendiente prueba funcional real: iniciar sesion con Google en http://localhost:3000, confirmar identidad historica, CRUD Kanban y Places, analisis e historial MTG, verificar aislamiento entre dos usuarios y cierre de sesion. El entorno restringido no permite validar las solicitudes HTTP por loopback.
- Revisar que la URL de desarrollo sea un origen de confianza en Neon Auth preview si Google OAuth indica un error de origen.
- No desplegar a produccion hasta completar las pruebas y configurar los ambientes en Vercel.
