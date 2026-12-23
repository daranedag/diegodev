export const CASE_SLUGS = {
    "project6": "menupro",
    "project1": "idea-garden",
    "project2": "chilcos",
    "project3": "bible-bff",
    "project4": "simbionte-joyas",
    "project5": "posada-del-hechicero"
};
export const projectPath = id => Object.hasOwn(CASE_SLUGS, id) ? `/portfolio/${CASE_SLUGS[id]}` : null;
export const CASE_PAGE_METADATA = {
    "es": {
        "/portfolio/menupro": [
            "MenuPro — Detalle del proyecto",
            "Mi primer producto SaaS lanzado profesionalmente: un nuevo hito en mi camino como desarrollador."
        ],
        "/portfolio/idea-garden": [
            "Idea Garden — Detalle del proyecto",
            "Sitio web corporativo para un estudio estadounidense de aplicaciones móviles."
        ],
        "/portfolio/chilcos": [
            "Chilcos - Colegio Waldorf — Detalle del proyecto",
            "Sitio web para Colegio Waldorf en Valdivia, Chile."
        ],
        "/portfolio/bible-bff": [
            "Bible BFF — Detalle del proyecto",
            "App que acompaña la lectura bíblica con una experiencia cercana, guiada y conversacional."
        ],
        "/portfolio/simbionte-joyas": [
            "Simbionte Joyas — Detalle del proyecto",
            "Sitio editorial para una marca de joyería de autor inspirada en los líquenes y paisajes del bosque valdiviano."
        ],
        "/portfolio/posada-del-hechicero": [
            "Posada del Hechicero — Detalle del proyecto",
            "Sitio web para una tienda y comunidad de juegos de mesa y TCG en Valdivia."
        ]
    },
    "en": {
        "/portfolio/menupro": [
            "MenuPro — Project details",
            "My first professionally launched SaaS product: a new milestone in my journey as a developer."
        ],
        "/portfolio/idea-garden": [
            "Idea Garden — Project details",
            "Corporate website for a US-based mobile app studio."
        ],
        "/portfolio/chilcos": [
            "Chilcos - Waldorf School — Project details",
            "Website for Waldorf School in Valdivia, Chile."
        ],
        "/portfolio/bible-bff": [
            "Bible BFF — Project details",
            "A Bible reading companion app with a warm, guided, conversational experience."
        ],
        "/portfolio/simbionte-joyas": [
            "Simbionte Joyas — Project details",
            "Editorial website for an author jewelry brand inspired by lichens and the landscapes of the Valdivian forest."
        ],
        "/portfolio/posada-del-hechicero": [
            "Posada del Hechicero — Project details",
            "Website for a board game and TCG store and community in Valdivia."
        ]
    }
};
