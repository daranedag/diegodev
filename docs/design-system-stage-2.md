# DieGui DeV — sistema de diseño global, etapa 2: inicio

## Dirección visual

Se mantiene la paleta violeta y los tokens semánticos de la etapa 1, con Space Grotesk para títulos e Inter para el texto. La portada prioriza la identidad profesional y el trabajo real, sin cambiar el header, el footer ni el BFF.

- Hero asimétrico en escritorio y apilado en móvil: nombre, profesión, lema, proyectos, contacto y acceso al CV. Se reutiliza la foto existente y se destaca la experiencia de más de diez años.
- Proyectos: MenuPro ocupa una composición editorial de mayor tamaño por su hito de primer SaaS; los otros cinco se mantienen visibles, con tecnologías cuando están documentadas y enlace al sitio. Se reutilizan tres imágenes locales existentes y las vistas previas de los demás proyectos. Las imágenes externas tienen respaldo visual si fallan.
- Sobre mí: texto biográfico existente y enlace a /bio, después de los proyectos. Se retira la frase informal de descargo de la portada.
- Contacto: email como acción principal; LinkedIn, GitHub, X e Instagram como enlaces secundarios.
- Se conservan los anclajes #work, #about y #ConnectSection, y el cambio de idioma y tema.

## Accesibilidad y responsive

Encabezados semánticos, enlaces con nombre accesible, indicación de pestaña externa para proyectos y redes, foco heredado del sistema global, objetivos de interacción de 44 px, respeto a la reducción de movimiento, proporciones reservadas para imágenes y tarjetas que se apilan en una columna en móvil, dos en tablet y tres en escritorio.

## Verificación

Desde la rama preview, ejecutar:

```powershell
pnpm run test:design
pnpm run test:bff
pnpm run typecheck:next
pnpm run build:next
pnpm run dev:next
```

Revisar http://localhost:3000 a 375, 768 y 1440 px, con ambos idiomas y temas. Comprobar anclajes, acceso a CV/bio/portafolio, navegación por teclado, email, redes y sitios externos.

Se agregaron dos casos de prueba para validar la cobertura de las traducciones y la integridad del catálogo de proyectos. La revisión estática de JSON y las seis URLs HTTPS fue exitosa. Las pruebas completas y la inspección visual quedan pendientes: pnpm no pudo acceder al almacén desde este entorno y no se forzó una nueva instalación. Las cuatro exportaciones de better-auth que habían faltado en la etapa anterior siguen presentes.

No se modificaron dependencias intencionalmente ni servicios de Neon o Vercel.
