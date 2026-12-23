# Etapa 8 — Accesibilidad y experiencia de usuario

Alcance: diegui.dev en Next.js, rama preview. Se mantiene el objetivo WCAG 2.2 nivel AA como referencia, no como declaración de conformidad. Las etapas 9 y 10 permanecen postergadas; no se amplían analítica, tráfico ni optimizaciones de rendimiento.

## 8.1 — Auditoría WCAG 2.2 AA

Se revisan los componentes y los estados renderizados con axe-core en Chromium. La primera pasada sobre páginas públicas evidenció:

| Hallazgo | Corrección |
|---|---|
| Nombre accesible del selector de idioma no incluía EN/ES | Añadir el texto visible al nombre, junto con su función. |
| Nombre accesible de enlaces de portafolio no incluía el texto visual | Mantener el nombre derivado del contenido de las tarjetas y localizar el nombre de los enlaces «Visitar sitio». |
| Tecla Entrar/Enter de Wordle no incluía su etiqueta visible | Mantener la etiqueta visible en el nombre accesible. |
| Contraste de texto en Arrow Cube, pistas/números de Cryptogram y selector de Tantrix | Usar tokens de contraste del sistema de diseño y corregir los botones de acción. |
| Imagen decorativa del artículo simulado sin alt | Declararla decorativa en la fixture, preservando la prueba de saneamiento HTML. No inventar descripciones para imágenes editoriales reales. |

Los controles nativos de formularios y los diálogos compartidos ya disponían de etiquetas, gestión de foco y Escape. Se preservan esos mecanismos. Los informes axe adjuntan también los resultados incompletos, que requieren revisión humana. No se desactivan reglas ni se excluyen secciones para conseguir un resultado favorable.

## 8.2 — Teclado y tecnologías de asistencia

- Kanban: un control de arrastre independiente de los botones de tarjeta impide el anidamiento de controles interactivos. El menú «Mover tarjeta» permite subir/bajar o mover al final de otra columna sin arrastrar, mediante select y botón. Reutiliza la misma operación autorizada `kanban_reorder_cards`; anuncia el resultado y vuelve el foco a la tarjeta. El selector de colores se abre como diálogo nativo con nombre, selección anunciada, Escape y retorno del foco. Se etiquetan los campos de renombrado.
- MTG: los acordeones informan el estado expandido; el panel de mercado permite pasar el foco a los enlaces de las tiendas sin que el temporizador de hover lo cierre. Escape devuelve el foco al disparador, y los clics exteriores cierran el panel. Mantener los enlaces externos diferenciados por tienda.
- Tantrix: el modo seleccionar permite elegir la ficha, girarla, seleccionar por coordenadas una casilla vacía y devolverla a la bandeja sin arrastre; los estados de selección se anuncian. El foco se dirige al selector de casillas al seleccionar mediante teclado, y a la ficha después de colocarla.
- Arrow Cube: selector de flechas con número, posición de la cabeza y vector de dirección; permite intentar retirar la pieza usando teclado, con feedback de bloqueo, retirada y pista. Las teclas de flecha del canvas no desplazan la página simultáneamente. Se mantiene el motor del juego.
- Los resultados de Arrow Cube y Tantrix usan el diálogo nativo compartido, con Escape y acciones para continuar sin obligar al usuario a reiniciar. La forma de jugar y el cálculo de resultados permanecen intactos.
- La navegación inicial incluye el enlace de salto al contenido; se comprueba apertura, cierre y devolución de foco del modal de portafolio. Se preserva el soporte de reducción de movimiento.

**Límite:** Arrow Cube y Tantrix siguen teniendo una representación espacial gráfica. Los selectores permiten operar sin ratón, pero sus descripciones no equivalen a una representación táctil/sonora completa de trayectorias tridimensionales o de todas las conexiones de colores. No se afirma que se puedan resolver de manera equivalente con un lector de pantalla. Se debe revisar ese aspecto con usuarios antes de certificar accesibilidad no visual.

## 8.3 — Responsive y reflow

La prueba de escritorio recorre 320, 375, 430, 768, 1024, 1280 y 1920 px de ancho; verifica que el contenido no produzca scroll horizontal de documento en los recorridos principales, incluyendo inglés. La prueba móvil abre la navegación y visita servicios y juegos a 320 px. Los tableros que requieren dos dimensiones pueden usar su propia zona de desplazamiento, sin desplazar todo el documento.

Se valida con viewport y media queries; no es una prueba de zoom real de navegador al 200%, ni de todas las combinaciones ancho/idioma/tema/estado. Pendientes de revisión manual: zoom 200% y 400%, orientación horizontal, resize de texto, etiquetas largas personalizadas, controles no ocultos por header sticky y sistema operativo de alto contraste.

## 8.4 — Recorridos UX

| Perfil | Recorrido | Criterio |
|---|---|---|
| Cliente | Inicio → Servicios → ficha de proyecto → correo | Descubrir áreas de trabajo, ejemplos y contacto. |
| Reclutador | Inicio → CV / biografía / portafolio | Consultar información profesional y proyectos, sin iniciar sesión. Revisar manualmente el PDF exportado. |
| Lector | Blog → artículo → traducción | Leer contenido y navegar entre versiones; revisar cada artículo real, en particular alt, títulos de embeds y jerarquía editorial. |
| Jugador | Menú de juegos → instrucciones → acción | Controles de entrada, tablero, pistas y feedback utilizables desde teclado. |
| Usuario de herramientas | Inicio con sesión → Kanban / Mis Lugares / MTG | Mover tarjeta sin arrastre, formularios nativos y análisis con estados. Los datos de prueba son simulados y no se conectan a Neon. |

No se crean cuentas reales, ni se realizan operaciones de contenido contra producción en la auditoría.

## 8.5 — Pruebas automatizadas

- Dependencia exclusivamente de desarrollo: `@axe-core/playwright` (lockfile generado con pnpm 12.30.1). Las reglas de WCAG 2.0, 2.1 y 2.2 A/AA disponibles se ejecutan sobre páginas representativas en ES claro y EN oscuro, los estados con sesión, formularios y páginas legales. La prueba móvil revisa el menú abierto y reflow.
- Los archivos `tests/e2e/accessibility.desktop.spec.mjs` y `tests/e2e/accessibility.mobile.spec.mjs` entran automáticamente en los proyectos Playwright existentes. CI ya ejecuta `pnpm run test:e2e` y archiva informes de fallo; se añade `pnpm run test:accessibility` para ejecutar únicamente estos escenarios.
- Los resultados de axe, incluidos elementos incompletos para juicio humano, se adjuntan al informe Playwright. Las violaciones detectadas fallan el test; ninguna regla se deshabilita.

### Resultados de la validación de implementación (23 de diciembre de 2026)

- 7/7 nuevas pruebas de accesibilidad y navegación en Chromium, con servidor Next.js de desarrollo y upstream simulado: sin violaciones de axe en los estados auditados.
- 26/26 pruebas E2E preexistentes superadas con el mismo servidor y upstream; 33 escenarios E2E superados en total, en dos ejecuciones.
- 63/63 pruebas unitarias y comprobación TypeScript superadas con Node 22.23.2; también se regeneraron correctamente los tipos de rutas en el proyecto principal.
- La compilación de producción con Turbopack no pudo completarse en el entorno restringido de Windows: acceso denegado al crear la junction de jsdom. La compilación alternativa con Webpack, con upstream simulado, terminó correctamente (39 páginas generadas). Debe repetirse la compilación habitual en la terminal del desarrollador o en CI; no se cambió la configuración de compilación.
- No hay cambios en la base de datos ni en las dependencias de producción. La revisión con lectores de pantalla, zoom real y contenido editorial sigue pendiente; los recorridos automatizados tampoco sustituyen a pruebas de usabilidad con participantes reales.

### Validación local antes de promover a main

```powershell
pnpm install --frozen-lockfile
pnpm exec next typegen
pnpm run typecheck:next
pnpm run test:design
pnpm run build:next
pnpm run test:accessibility
pnpm run test:e2e
```

Abrir `pnpm exec playwright show-report` para leer los resultados y adjuntos de axe. Antes de declarar conformidad, completar revisión manual con NVDA/Firefox o Narrador/Edge en Windows, VoiceOver/TalkBack si se dispone de dispositivos, ampliación real y una revisión del contenido publicado. No confundir ausencia de violaciones automatizadas con certificación WCAG.

Referencias: [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements), [Playwright accessibility testing](https://playwright.dev/docs/accessibility-testing).
