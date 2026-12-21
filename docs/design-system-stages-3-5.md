# DieGui DeV — sistema de diseño global, etapas 3, 4 y 5

Rama de trabajo: preview. Se conserva el sistema de tokens, tipografías y componentes validado en las etapas 1 y 2. No se añaden paquetes ni se modifica el backend.

## Etapa 3: navegación, header y footer

- Logo existente enlazado al inicio, navegación principal Inicio / Portafolio / Sobre mí / CV / Blog y menú de juegos.
- En pantallas amplias, las herramientas privadas quedan agrupadas en un desplegable exclusivamente para usuarios autenticados. En móvil aparecen en un grupo propio. Se preservan Kanban, Places y MTG.
- Navegación adaptativa, ruta activa, objetivos de interacción de 44 px, estados expandidos, cierre al pulsar Escape/fuera del panel y enlace de salto al contenido. Se conserva el inicio/cierre de sesión, selector de tema e idioma.
- Footer con identidad, contacto, navegación interna, redes y enlaces legales originales. Sin servicios nuevos.

## Etapa 4: portafolio

- Se conserva el catálogo de seis proyectos. MenuPro tiene una composición destacada en la lista por su hito ya registrado.
- Filtros Todos / Frontend / Fullstack y contador de resultados. Se conserva la fuente de datos centralizada y el orden de proyectos.
- Imagen común para inicio y portafolio; se usan los recursos locales de Idea Garden, Chilcos, Bible BFF y Simbionte, y las vistas externas ya existentes para los demás. Respaldo visual cuando falla una imagen externa.
- Tarjetas con descripción, tipo, tecnologías documentadas y acciones independientes para ver detalle o visitar el sitio.
- Detalle en el diálogo accesible existente, con cierre mediante Escape, retorno de foco y acceso a sitio/repositorio cuando está registrado. No se inventan tecnologías ni repositorios.

## Etapa 5: biografía y CV

- Ficha profesional con fotografía existente, datos de presentación, años de experiencia calculados, enlaces sociales y accesos a currículum/contacto.
- Biografía con navegación por secciones, lectura alineada a la izquierda y enlace al portafolio.
- CV con resumen, experiencia completa sin scroll anidado, educación, habilidades agrupadas y logros; conserva datos existentes y soporta tanto detalles laborales en string como en array.
- Vista previa/descarga del PDF con carga, bloqueo concurrente y mensaje de error. Se genera desde una copia con estilo A4 claro, sin alterar el tema ni los elementos visibles. Se mantienen los datos de contacto que ya aparecían solo en el PDF.
- Se corrige la gramática del resumen en inglés. Las fechas de universidad actuales difieren entre idiomas (ES 2007–2015, EN 2008–2014); se mantienen hasta confirmar el período real.

## Verificación

```powershell
pnpm run test:design
pnpm run test:bff
pnpm run typecheck:next
pnpm run build:next
pnpm run dev:next
```

Revisar en localhost las rutas /, /portfolio, /bio y /cv, en español e inglés, modo claro y oscuro, con anchos 375, 768, 1280 y 1440 px. Probar navegación por teclado, sesión iniciada/cerrada, juegos, herramientas, filtros y diálogo (Escape y restauración de foco). En el CV probar vista previa, descarga, bloqueo de pestañas y exportación desde móvil y modo oscuro; revisar que el PDF no pierda entradas o corte párrafos y que la página conserve su tema.

Se añadieron casos a test:design para traducciones, filtrado y datos laborales. Revisión estática: 26 claves nuevas por idioma, los seis trabajos y 25 importaciones de iconos verificadas; sin problemas de whitespace en el diff. No se ejecutaron los tests completos ni la compilación: pnpm devolvió unable to open database file al acceder al almacén, por lo que se evitó una reinstalación automática. Tampoco se pudo realizar la inspección visual ni validar el PDF generado sin un servidor disponible. Pendiente de validación local en la terminal del usuario.

## Ajustes tras validación del usuario

- Período universitario confirmado y alineado en ambos idiomas: 2007–2015. Se incorpora una prueba de regresión.
- Menú móvil: logo de mayor tamaño, enlaces de 48 px, tipografía de lectura móvil, panel abierto opaco, estado activo del menú de juegos y acceso de sesión más visible.
- PDF: salto explícito antes de logros, texto de 13 px, espaciado compacto y grupos de formación y habilidades en columnas para evitar que un tag aislado genere una tercera hoja. Se conserva todo el contenido; solo cambia la copia para exportación. El modo claro se establece también en el documento aislado de html2canvas, sin cambiar el modo oscuro del sitio.
- Verificación local pendiente: generar PDF en español e inglés, en modo claro y oscuro, confirmar dos páginas completas con todos los tags y revisar el menú en móvil. Las fechas coinciden; pnpm sigue bloqueado por su almacén en el entorno de ejecución.
