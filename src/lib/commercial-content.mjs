import es from '../locales/es.json' with { type: 'json' };
import en from '../locales/en.json' with { type: 'json' };
import { getProjects } from '../data/projects.js';

// Editorial content grounded in the existing public CV and portfolio.
// Keep labels, copy, links, and schemas in one source; no commercial promises.
import { CASE_SLUGS, projectPath } from "./commercial-routes.mjs";
export { CASE_SLUGS, projectPath };

const copy = {
    es: {
        title: 'Desarrollo de software a medida',
        intro: 'Soy Diego Araneda, Ingeniero Civil en Informática en Valdivia, Chile. Ayudo a transformar ideas y procesos de negocio en sitios web, aplicaciones y soluciones de software mediante desarrollo frontend, backend y fullstack.',
        evidence: 'Más de 10 años de experiencia en desarrollo de software. Revisa los proyectos y mi trayectoria para conocer el tipo de trabajo que puedo aportar.',
        contact: 'Conversemos sobre tu proyecto', contactSubject: 'Consulta de desarrollo de software',
        portfolio: 'Ver portafolio', cv: 'Revisar experiencia profesional', services: 'Servicios',
        areasTitle: '¿En qué puedo ayudarte?', related: 'Proyectos relacionados',
        processTitle: 'Cómo abordar un proyecto', process: [
            ['Entender la necesidad', 'Identificar el problema, las personas que usarán la solución y el objetivo de negocio.'],
            ['Definir el alcance', 'Priorizar funcionalidades y acordar qué se debe entregar, las dependencias y los criterios de aceptación.'],
            ['Desarrollar y validar', 'Implementar por etapas, revisar el funcionamiento y preparar la entrega según el alcance acordado.'],
        ],
        faqTitle: 'Preguntas frecuentes', questions: [
            ['¿Qué tipo de proyectos puedo consultar?', 'Sitios institucionales y comerciales, aplicaciones web, herramientas internas, APIs, integraciones y mejoras de sistemas existentes. La solución depende de la necesidad y del contexto técnico.'],
            ['¿Cuánto cuesta desarrollar una página o aplicación?', 'No hay una tarifa única: el costo depende de las funcionalidades, contenido, integraciones, infraestructura y trabajo necesario. El presupuesto se define una vez revisado el alcance.'],
            ['¿Cuánto tiempo toma un proyecto?', 'El plazo depende de la complejidad, disponibilidad de contenidos, validaciones e integraciones. Se acuerda al definir el alcance; no existe un plazo fijo para todos los proyectos.'],
            ['¿Puedes trabajar sobre un sistema que ya existe?', 'Sí, mi trayectoria incluye mantenimiento y evolución de aplicaciones existentes. Para evaluar una mejora necesito entender el código, las dependencias y el problema que se quiere resolver.'],
            ['¿Qué información debo enviar para comenzar?', 'Describe el objetivo, quién utilizará el sistema, las funcionalidades que necesitas, si ya existe una solución y cualquier restricción de plazo o presupuesto. No envíes contraseñas ni credenciales por correo.'],
            ['¿Dónde estás ubicado y cómo puedo contactarte?', 'Estoy en Valdivia, Chile. Puedes escribirme por correo o contactarme mediante LinkedIn para conversar sobre el proyecto y acordar una forma de colaboración.'],
        ],
        caseLink: 'Ver proyecto en detalle', caseBack: 'Portafolio', caseContext: 'Contexto del proyecto', caseScope: 'Solución y alcance', caseEvidence: 'Proyecto publicado', caseEvidenceText: 'Puedes conocer el proyecto directamente en su sitio web. La experiencia puede haber evolucionado desde la publicación de esta ficha.', caseVisit: 'Visitar sitio del proyecto', caseTech: 'Tecnologías del portafolio', caseOther: 'Otros proyectos', caseRelated: 'Servicios relacionados', caseAuthor: 'Sobre Diego Araneda',
        areas: [
            { id: 'website', name: 'Sitios web y frontend', description: 'Desarrollo de sitios institucionales, comerciales y experiencias web responsive, con interfaces claras y contenido fácil de explorar.', examples: ['Sitios de presentación y portafolios', 'Interfaces React y Next.js', 'Experiencias adaptadas a dispositivos móviles'], projects: ['project1', 'project2', 'project4'] },
            { id: 'fullstack', name: 'Aplicaciones web y herramientas internas', description: 'Desarrollo fullstack para conectar interfaces, lógica de negocio y datos en una aplicación que responda a las necesidades de quienes la utilizan.', examples: ['Flujos y paneles de gestión', 'Aplicaciones con bases de datos', 'Productos digitales y software como servicio (SaaS)'], projects: ['project5', 'project6'] },
            { id: 'backend', name: 'Backend, APIs e integraciones', description: 'Desarrollo de servicios backend, modelado de datos e integración de soluciones existentes, respaldado por mi experiencia en Node.js, Python y PostgreSQL.', examples: ['APIs para aplicaciones web y móviles', 'Integración de sistemas y servicios', 'Lógica de negocio y persistencia de datos'], projects: [] },
            { id: 'maintenance', name: 'Evolución y mejora de software', description: 'Revisión de aplicaciones existentes para incorporar funcionalidades, resolver problemas técnicos y mejorar su mantenibilidad, accesibilidad técnica y preparación para buscadores según el alcance.', examples: ['Actualización de sistemas y dependencias', 'Mejoras de arquitectura y rendimiento', 'SEO técnico y contenido accesible desde el HTML'], projects: ['project2'] },
        ],
        cases: {
            project6: { context: 'MenuPro representa el paso desde desarrollar soluciones para otros hacia lanzar un producto SaaS propio de forma profesional.', scope: ['Producto de software como servicio', 'Publicación de un producto propio', 'Sitio oficial disponible para conocer su propuesta'], areas: ['fullstack'] },
            project1: { context: 'Idea Garden LLC necesitaba una presencia web que comunicara el trabajo de su estudio de aplicaciones móviles y su propuesta de valor.', scope: ['Presentación de la identidad y los productos del estudio', 'Interfaz adaptable a distintos tamaños de pantalla', 'Desarrollo frontend con React y Vite'], areas: ['website'] },
            project2: { context: 'El colegio Waldorf en Valdivia necesitaba un sitio institucional que acercara su propuesta educativa y actividades a las familias.', scope: ['Información sobre la metodología educativa', 'Gestión de noticias y eventos, y galería de fotos', 'Formulario de contacto, diseño responsive y SEO'], areas: ['website', 'maintenance'] },
            project3: { context: 'Bible BFF propone una experiencia digital guiada y conversacional para acompañar a las personas en la lectura bíblica.', scope: ['Interfaz web clara y adaptable', 'Presentación de una experiencia de lectura guiada', 'Uso de React y Tailwind CSS en la experiencia web'], areas: ['website'] },
            project4: { context: 'Simbionte Joyas necesitaba comunicar la relación entre su joyería artesanal, la naturaleza y el territorio valdiviano.', scope: ['Narrativa visual y editorial de la marca', 'Presentación de colecciones y proceso creativo', 'Accesos a canales de contacto y redes sociales'], areas: ['website'] },
            project5: { context: 'La Posada del Hechicero reúne una tienda de juegos y una comunidad de jugadores de mesa y TCG en Valdivia.', scope: ['Información de novedades, eventos, horarios y ubicación', 'Búsqueda de juegos y canales de contacto', 'Flujo de inscripción de mazos y decklists para torneos de Magic: The Gathering'], areas: ['website', 'fullstack'] },
        },
    },
    en: {
        title: 'Custom software development',
        intro: 'I’m Diego Araneda, a computer science engineer based in Valdivia, Chile. I help turn ideas and business processes into websites, applications and software solutions through frontend, backend and fullstack development.',
        evidence: 'Over 10 years of software development experience. Explore my projects and professional background to see the kind of work I can contribute.',
        contact: 'Let’s discuss your project', contactSubject: 'Software development inquiry',
        portfolio: 'View portfolio', cv: 'View professional experience', services: 'Services',
        areasTitle: 'How can I help?', related: 'Related projects',
        processTitle: 'How to approach a project', process: [
            ['Understand the need', 'Identify the problem, the people who will use the solution and the business goal.'],
            ['Define the scope', 'Prioritize functionality and agree on deliverables, dependencies and acceptance criteria.'],
            ['Develop and validate', 'Implement in stages, review functionality and prepare delivery according to the agreed scope.'],
        ],
        faqTitle: 'Frequently asked questions', questions: [
            ['What types of projects can I ask about?', 'Institutional and commercial websites, web applications, internal tools, APIs, integrations and improvements to existing systems. The solution depends on the need and technical context.'],
            ['How much does a website or application cost?', 'There is no single price: cost depends on features, content, integrations, infrastructure and the work required. A budget is defined after reviewing the scope.'],
            ['How long does a project take?', 'Timing depends on complexity, content availability, validation and integrations. It is agreed when defining the scope; there is no fixed timeline for every project.'],
            ['Can you work on an existing system?', 'Yes, my background includes maintaining and evolving existing applications. To assess an improvement, I need to understand the code, dependencies and problem to solve.'],
            ['What information should I send to get started?', 'Describe the goal, users, required features, existing solutions and any budget or timing constraints. Do not send passwords or credentials by email.'],
            ['Where are you based, and how can I contact you?', 'I am based in Valdivia, Chile. You can email me or contact me through LinkedIn to discuss the project and agree on how to collaborate.'],
        ],
        caseLink: 'View project details', caseBack: 'Portfolio', caseContext: 'Project context', caseScope: 'Solution and scope', caseEvidence: 'Published project', caseEvidenceText: 'Explore the project directly on its website. The experience may have evolved since this portfolio entry was published.', caseVisit: 'Visit project website', caseTech: 'Portfolio technologies', caseOther: 'Other projects', caseRelated: 'Related services', caseAuthor: 'About Diego Araneda',
        areas: [
            { id: 'website', name: 'Websites and frontend', description: 'Development of institutional and commercial websites, and responsive web experiences with clear interfaces and easy-to-explore content.', examples: ['Presentation websites and portfolios', 'React and Next.js interfaces', 'Mobile-friendly experiences'], projects: ['project1', 'project2', 'project4'] },
            { id: 'fullstack', name: 'Web applications and internal tools', description: 'Fullstack development connecting interfaces, business logic and data in an application designed around the needs of its users.', examples: ['Management workflows and dashboards', 'Database-backed applications', 'Digital products and software as a service (SaaS)'], projects: ['project5', 'project6'] },
            { id: 'backend', name: 'Backend, APIs and integrations', description: 'Backend services, data modeling and integration with existing solutions, drawing on my experience with Node.js, Python and PostgreSQL.', examples: ['APIs for web and mobile applications', 'System and service integrations', 'Business logic and data persistence'], projects: [] },
            { id: 'maintenance', name: 'Software evolution and improvement', description: 'Review of existing applications to add functionality, solve technical problems and improve maintainability, technical accessibility and search readiness according to scope.', examples: ['System and dependency updates', 'Architecture and performance improvements', 'Technical SEO and HTML-accessible content'], projects: ['project2'] },
        ],
        cases: {
            project6: { context: 'MenuPro represents the transition from developing solutions for others to professionally launching a SaaS product of my own.', scope: ['Software-as-a-service product', 'Launch of an owned product', 'Official website available to explore its offering'], areas: ['fullstack'] },
            project1: { context: 'Idea Garden LLC needed a web presence that communicated its mobile app studio’s work and value proposition.', scope: ['Presentation of the studio’s identity and products', 'An interface adapted to different screen sizes', 'Frontend development with React and Vite'], areas: ['website'] },
            project2: { context: 'The Waldorf school in Valdivia needed an institutional website that introduced its educational approach and activities to families.', scope: ['Information about its educational methodology', 'News and event management, and a photo gallery', 'Contact form, responsive design and SEO'], areas: ['website', 'maintenance'] },
            project3: { context: 'Bible BFF offers a guided, conversational digital experience to accompany people as they explore the Bible.', scope: ['A clear and responsive web interface', 'Presentation of a guided reading experience', 'React and Tailwind CSS in the web experience'], areas: ['website'] },
            project4: { context: 'Simbionte Joyas needed to communicate the relationship between handmade jewelry, nature and the Valdivian landscape.', scope: ['Visual and editorial brand narrative', 'Presentation of collections and creative process', 'Links to contact channels and social profiles'], areas: ['website'] },
            project5: { context: 'Posada del Hechicero brings together a game store and a board game and trading card game community in Valdivia.', scope: ['News, events, store hours and location information', 'Game search and contact channels', 'Deck and decklist registration workflow for Magic: The Gathering tournaments'], areas: ['website', 'fullstack'] },
        },
    },
};

export function commercialCopy(language = 'es') { return language === 'en' ? copy.en : copy.es; }

export function commercialProjects(language = 'es') {
    const locale = language === 'en' ? en : es;
    const labels = commercialCopy(language);
    return getProjects(key => key.split('.').reduce((value, part) => value?.[part], locale)).map(project => ({ ...project, slug: CASE_SLUGS[project.id], path: projectPath(project.id), ...labels.cases[project.id] }));
}

export function caseStudy(slug, language = 'es') {
    return commercialProjects(language).find(project => project.slug === slug) ?? null;
}

