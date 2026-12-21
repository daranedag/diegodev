# DieGui DeV — sistema de diseño global, etapa 1

## Dirección de diseño

Estudio de desarrollo independiente: portafolio profesional, productos y herramientas personales bajo una marca común. Se mantiene el violeta de DieGui DeV, con una composición sobria y sin agregar otro framework de componentes. Las rutas y funcionalidades existentes se mantienen. Los rediseños de navegación, contenido y herramientas son etapas posteriores.

## Fuente de verdad

- `src/styles/design-system.css`: tokens semánticos, estados visuales y componentes CSS. Los valores RGB se adaptan a los modos claro y oscuro.
- `tailwind.config.js`: utilidades `bg-canvas`, `bg-panel`, `bg-subtle`, `text-ink`, `text-muted`, `text-brand`, `bg-brand-solid`, `border-line`, `text-danger`, `ring-focus`, etc., con compatibilidad para clases históricas.
- `src/components/ui/index.tsx`: Button, ButtonLink, IconButton, Card, Badge, TextField, SelectField, TextareaField, Notice, Toast, Skeleton, LoadingState, Dialog y ConfirmDialog.
- `public/theme-init.js` y `src/hooks/useTheme.js`: preferencia persistida, tema del sistema, cambio entre pestañas y aplicación inicial.
- `/design-system`: catálogo interactivo de referencia sin escritura de datos, accesible en desarrollo y con NEON_BRANCH=preview. No se enlaza desde navegación pública y es noindex.

| Rol | Claro | Oscuro |
| --- | --- | --- |
| Fondo | #F7F8FA | #15191F |
| Superficie | #FFFFFF | #222832 |
| Texto | #20242C | #F4F6FA |
| Texto secundario | #535B66 | #B8C2CF |
| Marca en texto | #6335C4 | #A99AFF |
| Acción primaria | #6335C4 | #6335C4 |

Tipografía: Space Grotesk para títulos e Inter para texto/controles. Se usan fallbacks del sistema. Las fuentes aprovechan el mecanismo externo existente de Google Fonts, no se descarga ninguna dependencia adicional para el build; el CSP del Vite antiguo puede bloquearlas y utilizará fallbacks. El autoalojamiento de fuentes queda pendiente. Espaciado de 4/8px, radios 6/10/16/22px, controles de 44px mínimo como objetivo de usabilidad, foco visible, contraste de texto de 4.5:1 y reducción de movimiento. Se utilizan Heroicons para iconografía.

## Uso

Importar componentes desde `@/components/ui` en Next.js y mediante ruta relativa en código compartido con Vite. No codificar nuevos colores manualmente en las páginas salvo representaciones de datos/identidades externas. Usar una sola acción primaria por área, texto explícito en botones, nombres accesibles en iconos, estados de error y carga cerca de la acción. Mantener contraste independentemente del tema.

- Button para acciones y ButtonLink o Link para navegación.
- TextField / SelectField / TextareaField enlazan etiquetas, ayuda y errores a la entrada.
- Notice para mensajes en contexto, Toast para avisos transitorios descartables.
- Dialog utiliza el elemento nativo dialog y devuelve el foco cuando se cierra; ConfirmDialog permite confirmar acciones destructivas.
- LoadingState anuncia la espera y Skeleton representa su estructura visual.

## Aplicación inicial

Se actualizan los fondos de las pantallas, header/footer, CTA y contraste del inicio, botones de sesión, notificaciones de sesión, tarjetas y modal de portafolio, estados de carga/error del blog, acciones visibles de lugares y formulario MTG. Se agrega enlace de salto al contenido y se mejora el acceso por teclado al menú de juegos. La confirmación de borrado está disponible como componente y se prueba en el catálogo, pero no se ha migrado aún toda acción destructiva ni todos los modales/formularios privados.

## Verificación

```powershell
pnpm install --frozen-lockfile
pnpm run test:design
pnpm run typecheck:next
pnpm run build:next
pnpm run build
pnpm run dev:next
```

Visitar http://localhost:3000/design-system y alternar el tema; comprobar los componentes, tamaños de pantalla (375, 768, 1280 px), zoom, teclado (Tab/Escape), diálogo, foco, estados de error y carga. Las pruebas automatizadas de contraste y objetivos de controles/movimiento pasaron (5/5). La validación completa de tipos/build queda pendiente por la falta de dependencias y acceso a DNS en el entorno; durante la prueba pnpm intentó reconstruir node_modules por una ubicación de almacén incompatible. El lockfile conserva las versiones, reinstalar desde la terminal del usuario. No se modificó producción, Neon ni Vercel.
