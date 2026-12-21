# Sistema de diseño: etapas 6 y 7

## Etapa 6 — Blog

- Listado editorial con el artículo más reciente destacado en la primera página.
- Tarjetas reutilizadas en artículos relacionados, portadas reales cuando existen,
  fechas y metadatos localizados.
- Paginación, estados de carga, error con reintento y ausencia de contenido.
- Lectura individual con ancho de texto limitado, jerarquía tipográfica, medios
  adaptables y regreso al listado.
- Se mantiene la sanitización de contenido y la lista de proveedores de vídeo permitidos.

## Etapa 7 — Herramientas y juegos

- Wordle, Arrow Cube, Cryptogram y Tantrix: contenedor visual, encabezado,
  instrucciones y estados de carga consistentes con los tokens del sitio.
- Kanban: selección de tableros, columnas, tarjetas, formularios y confirmaciones
  de eliminación. El desplazamiento horizontal queda contenido en el tablero.
- Lugares: cuadrícula, formularios, detalle, estados de espera, error y
  confirmaciones para elementos y lugares.
- Agente MTG: distribución de entrada y resultados adaptable, superficies
  semánticas y estados de carga e historial.
- Etiquetas y estados nuevos en español e inglés. Se conservan las reglas de juegos,
  consultas de datos, lógica de análisis y mecanismos de autenticación.

## Validación local

```powershell
pnpm run test:design
pnpm run test:bff
pnpm run typecheck:next
pnpm run build:next
pnpm run dev:next
```

Comprobar en móvil y escritorio, modo claro y oscuro, español e inglés:

- /blog: contenido, navegación entre páginas y entrada a un artículo.
- /blog/[slug]: regreso, lectura, contenido multimedia y artículos relacionados.
- /games/wordle, /games/arrow-cube, /games/cryptogram y /games/tantrix:
  controles, instrucciones y resultados.
- /kanban: seleccionar tableros, arrastrar tarjetas, editar y cancelar o confirmar borrado.
- /places: crear y editar lugares y sus elementos, abrir enlaces y cancelar borrado.
- /mtg: analizar una lista y seleccionar un resultado del historial.

No se incluyen cambios en dependencias, esquema de Neon ni configuración de Vercel.
