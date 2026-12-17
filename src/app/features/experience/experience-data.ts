export const technologies = {
  'actionscript-3': 'ActionScript 3',
  'adobe-creative-suite': 'Adobe Creative Suite',
  'adobe-flash': 'Adobe Flash',
  'ant-design': 'Ant Design',
  atlas: 'Atlas',
  blender: 'Blender',
  bootstrap: 'Bootstrap',
  browserstack: 'BrowserStack',
  canvas: 'Canvas',
  css: 'CSS',
  digitalocean: 'DigitalOcean',
  django: 'Django',
  docker: 'Docker',
  drupal: 'Drupal',
  figma: 'Figma',
  'framer-motion': 'Framer Motion',
  git: 'Git',
  graphql: 'GraphQL',
  gsap: 'GSAP',
  html: 'HTML',
  javascript: 'JavaScript',
  jest: 'Jest',
  jquery: 'jQuery',
  json: 'JSON',
  keycloak: 'Keycloak',
  laravel: 'Laravel',
  'microsoft-365': 'Microsoft 365',
  'microsoft-hololens': 'Microsoft HoloLens',
  miro: 'Miro',
  moondream: 'Moondream',
  mui: 'Material UI',
  openapi: 'OpenAPI',
  orval: 'Orval',
  php: 'PHP',
  playwright: 'Playwright',
  python: 'Python',
  react: 'React',
  'react-native': 'React Native',
  redux: 'Redux',
  rest: 'REST',
  sam: 'SAM',
  samgeo: 'SamGeo',
  scss: 'SCSS',
  storybook: 'Storybook',
  swagger: 'Swagger',
  typescript: 'TypeScript',
  vue: 'Vue',
  wordpress: 'WordPress',
  zustand: 'Zustand',
};
export type Technology = keyof typeof technologies;
interface ProjectCopy {
  project: string;
  role: string;
  periodNote?: string;
  description: string;
  responsibilities: string[];
  result?: string;
}
export interface Experience {
  company: string;
  startDate: string;
  endDate: string | null;
  technologies: Technology[];
  en: ProjectCopy;
  nl: ProjectCopy;
}
export const projects: Experience[] = [
  {
    company: 'Gryptic',
    startDate: '2025-10',
    endDate: '2026-06',
    technologies: [
      'react',
      'typescript',
      'vue',
      'python',
      'docker',
      'digitalocean',
      'atlas',
      'samgeo',
      'sam',
      'moondream',
    ],
    en: {
      project: 'Mapping assets with drone imagery',
      role: 'Technical consultant / software developer',
      description:
        'As Gryptic’s sole developer, I worked with mapping and land management specialists to see how drone imagery could help them spot maintenance needs.',
      responsibilities: [
        'Adapted Atlas, hosted it on DigitalOcean and added sign-in, aerial photographs and interactive map layers.',
        'Built an alternative architecture with React, Python and Docker.',
        'Used SAM and SamGeo to let users select objects in images, isolate their outlines and classify them.',
        'Tested Moondream for maintenance assessments and compared model settings and limitations.',
      ],
      result:
        'I built a working platform that we demonstrated at Attractiepark Slagharen. Two prototypes showed where the AI still struggled to identify objects and interpret their surroundings.',
    },
    nl: {
      project: 'Terreinbeheer met dronebeelden',
      role: 'Technisch consultant / softwareontwikkelaar',
      description:
        'Als enige ontwikkelaar bij Gryptic onderzocht ik met specialisten in Geo-ICT en terreinbeheer hoe je met dronebeelden kunt bepalen waar onderhoud nodig is.',
      responsibilities: [
        'Paste Atlas aan, regelde de hosting op DigitalOcean en voegde authenticatie, luchtfoto’s en interactieve kaartlagen toe.',
        'Bouwde een alternatieve architectuur met React, Python en Docker.',
        'Maakte het met SAM en SamGeo mogelijk om objecten in beelden te selecteren, af te bakenen en te classificeren.',
        'Testte Moondream voor onderhoudsbeoordelingen en vergeleek modelinstellingen en technische beperkingen.',
      ],
      result:
        'Ik bouwde een platform dat we demonstreerden bij Attractiepark Slagharen. Twee prototypes lieten zien waar de AI nog moeite had met objectherkenning en het interpreteren van de omgeving.',
    },
  },
  {
    company: 'Slimmer AI',
    startDate: '2024-06',
    endDate: '2025-05',
    technologies: [
      'react',
      'typescript',
      'zustand',
      'mui',
      'orval',
      'openapi',
      'swagger',
      'rest',
      'figma',
      'miro',
    ],
    en: {
      project: 'Mika, an AI financial assistant',
      role: 'Front-end developer / UX designer',
      description:
        'Mika helped German business owners understand their correspondence. I joined at the concept stage and became the team’s sole front-end developer.',
      responsibilities: [
        'Set up the React front end with shared components, theming, error handling and role-based access.',
        'Built document management, dashboards, user administration and a chat where people could ask questions about a specific letter.',
        'Introduced Orval to generate a typed client and React hooks from OpenAPI.',
        'Made Figma wireframes and interactive prototypes and refined them with the founder, CTO and UX specialist using customer feedback.',
      ],
      result:
        'We brought Mika to its first users. Generating our API client cut the manual work needed when the back end changed.',
    },
    nl: {
      project: 'Mika, een financiële AI-assistent',
      role: 'Front-endontwikkelaar / UX-ontwerper',
      description:
        'Mika hielp Duitse ondernemers hun zakelijke post te begrijpen. Ik was er vanaf de conceptfase bij en werd de enige front-endontwikkelaar in het team.',
      responsibilities: [
        'Zette de React-front-end op met gedeelde componenten, thema’s, foutafhandeling en toegangsrechten per rol.',
        'Bouwde documentbeheer, dashboards, gebruikersbeheer en een chat waarin gebruikers vragen konden stellen over een specifieke brief.',
        'Introduceerde Orval om vanuit OpenAPI een getypeerde client en React-hooks te genereren.',
        'Maakte wireframes in Figma en interactieve prototypes. Met de oprichter, CTO en UX-specialist verwerkte ik feedback van klanten.',
      ],
      result:
        'We brachten Mika naar de eerste gebruikers. Door de API-client te genereren hoefde ik bij wijzigingen aan de back-end minder code met de hand aan te passen.',
    },
  },
  {
    company: 'Embrace',
    startDate: '2023-07',
    endDate: '2024-05',
    technologies: [
      'react',
      'typescript',
      'react-native',
      'graphql',
      'storybook',
      'microsoft-365',
      'git',
    ],
    en: {
      project: 'Community and intranet platforms',
      role: 'Front-end developer',
      description:
        'I worked across two international teams to keep the web and mobile apps in sync for customers including municipalities and housing associations.',
      responsibilities: [
        'Extended the social feed and messaging features, including labels and attachments.',
        'Shared TypeScript logic, hooks and GraphQL queries while building separate interfaces for web and mobile.',
        'Updated Microsoft 365 sign-in, including two-factor authentication.',
        'Migrated queries and integrations, fixed bugs and reviewed code with teammates.',
      ],
      result:
        'We completed the back-end migration and rolled out the updated Microsoft 365 sign-in flow.',
    },
    nl: {
      project: 'Community- en intranetplatformen',
      role: 'Front-endontwikkelaar',
      description:
        'In twee internationale teams hield ik de webapp en mobiele app functioneel op één lijn voor onder meer gemeenten en woningcorporaties.',
      responsibilities: [
        'Breidde de sociale tijdlijn en berichten uit met onder meer labels en bijlagen.',
        'Hergebruikte TypeScript-logica, hooks en GraphQL-query’s en bouwde aparte interfaces voor web en mobiel.',
        'Paste de aanmelding via Microsoft 365 aan, inclusief tweefactorauthenticatie.',
        'Migreerde query’s en koppelingen, verhielp bugs en beoordeelde samen met collega’s de code.',
      ],
      result:
        'We rondden de migratie naar de nieuwe back-end af en namen de vernieuwde Microsoft 365-aanmelding in gebruik.',
    },
  },
  {
    company: 'Simplicate',
    startDate: '2022-09',
    endDate: '2023-04',
    technologies: [
      'react',
      'react-native',
      'typescript',
      'javascript',
      'html',
      'css',
      'bootstrap',
      'php',
      'jest',
      'playwright',
      'git',
    ],
    en: {
      project: 'Time tracking for business software',
      role: 'Front-end developer',
      description:
        'Simplicate was gradually replacing PHP and Bootstrap screens with React and TypeScript. I worked on both the web and mobile teams.',
      responsibilities: [
        'Rebuilt forms for time entries, including time increments, recurring entries, days off and leave.',
        'Fixed bugs across the old and new interfaces and added animated interactions in React Native.',
        'Wrote Jest unit tests and helped a test engineer build end-to-end tests in Playwright.',
      ],
      result:
        'We delivered a redesigned time tracking module that kept the existing business rules intact.',
    },
    nl: {
      project: 'Urenregistratie voor bedrijfssoftware',
      role: 'Front-endontwikkelaar',
      description:
        'Simplicate verving schermen in PHP en Bootstrap stap voor stap door React en TypeScript. Ik werkte in het webteam en het mobiele team.',
      responsibilities: [
        'Herbouwde de formulieren voor urenregistratie, met regels voor tijdseenheden, herhalingen, vrije dagen en verlof.',
        'Verhielp bugs in de oude en nieuwe interfaces en bouwde geanimeerde interacties in React Native.',
        'Schreef unittests met Jest en hielp een testautomatiseerder met end-to-endtests in Playwright.',
      ],
      result:
        'We leverden een vernieuwde urenregistratiemodule op met behoud van de bestaande bedrijfsregels.',
    },
  },
  {
    company: 'Slimmer AI / Sentinels',
    startDate: '2019-06',
    endDate: '2022-08',
    technologies: [
      'react',
      'typescript',
      'redux',
      'mui',
      'rest',
      'keycloak',
      'framer-motion',
      'graphql',
      'ant-design',
      'django',
      'html',
      'css',
      'bootstrap',
      'git',
    ],
    en: {
      project: 'Transaction monitoring and financial crime prevention',
      role: 'Front-end developer',
      description:
        'I joined the original six-person product team at Sentinels. Together with Mollie we built a platform for investigating suspicious activity in batches of hundreds of thousands of transactions.',
      responsibilities: [
        'Replaced the Django interface with React, TypeScript, Material UI and Redux.',
        'Built case and alert management, forms, data visualisations and multi-stage reviews.',
        'Integrated REST APIs and Keycloak, with permissions, feature flags, translations and layouts tailored to each customer.',
        'Added keyboard navigation, focus management and animations with Framer Motion.',
        'Explored GraphQL, Ant Design and a dedicated back end for the front end.',
        'Maintained the production app, reviewed pull requests, mentored developers and took part in interviews, technical decisions and demos with Mollie.',
      ],
      result:
        'The application grew to serve around eight financial institutions, each with its own environment. I became a technical point of contact for the production front end.',
    },
    nl: {
      project: 'Transactiemonitoring en bestrijding van financiële criminaliteit',
      role: 'Front-endontwikkelaar',
      description:
        'Ik zat in het oorspronkelijke zeskoppige productteam van Sentinels. Samen met Mollie bouwden we een platform om verdachte activiteit te onderzoeken in batches van honderdduizenden transacties.',
      responsibilities: [
        'Verving de Django-interface door React, TypeScript, Material UI en Redux.',
        'Bouwde dossier- en meldingenbeheer, formulieren, datavisualisaties en beoordelingen in meerdere stappen.',
        'Integreerde REST-API’s en Keycloak en maakte rechten, functies, vertalingen en schermen per klant instelbaar.',
        'Voegde toetsenbordnavigatie, focusbeheer en animaties met Framer Motion toe.',
        'Experimenteerde met GraphQL, Ant Design en een aparte back-end voor de front-end.',
        'Onderhield de productieapp, beoordeelde pull requests, begeleidde ontwikkelaars en droeg bij aan sollicitatiegesprekken, technische keuzes en demo’s met Mollie.',
      ],
      result:
        'De applicatie groeide uit tot een platform voor zo’n acht financiële instellingen, elk met een eigen omgeving. Ik werd een technisch aanspreekpunt voor de front-end in productie.',
    },
  },
  {
    company: 'Target Holding',
    startDate: '2019',
    endDate: null,
    technologies: ['react', 'typescript', 'javascript', 'gsap', 'css'],
    en: {
      project: 'IkDus electronic patient record',
      role: 'Front-end developer',
      periodNote: 'About three months',
      description:
        'I worked on custom interactions for an existing electronic patient record system.',
      responsibilities: [
        'Combined geometric calculations with GSAP to animate the navigation menu.',
        'Translated specific interface requests into components and fixed bugs in the existing application.',
      ],
      result: 'The finished menu kept animations in step with the user’s input.',
    },
    nl: {
      project: 'Elektronisch patiëntendossier IkDus',
      role: 'Front-endontwikkelaar',
      periodNote: 'Ongeveer drie maanden',
      description:
        'Ik werkte aan maatwerkinteracties voor een bestaand elektronisch patiëntendossier.',
      responsibilities: [
        'Combineerde meetkundige berekeningen met GSAP om het navigatiemenu te animeren.',
        'Vertaalde wensen van de opdrachtgever naar componenten en verhielp bugs in de bestaande applicatie.',
      ],
      result: 'In het nieuwe menu sloten de animaties nauw aan op de handelingen van de gebruiker.',
    },
  },
  {
    company: 'Target Holding',
    startDate: '2019',
    endDate: null,
    technologies: ['react', 'typescript', 'html', 'css', 'graphql', 'swagger'],
    en: {
      project: 'Songa music recommendations',
      role: 'Front-end developer',
      periodNote: 'About one month',
      description:
        'Songa used AI to recommend music to individual listeners. I was responsible for rewriting the front end.',
      responsibilities: [
        'Taught myself the tools I needed to rebuild the application in React and TypeScript.',
        'Worked with a UX designer on the layout and integrated the available back-end features.',
      ],
      result: 'I delivered a responsive application connected to the existing back end.',
    },
    nl: {
      project: 'Muziekaanbevelingen met Songa',
      role: 'Front-endontwikkelaar',
      periodNote: 'Ongeveer een maand',
      description:
        'Songa gebruikte AI om luisteraars persoonlijke muziekaanbevelingen te geven. Ik was verantwoordelijk voor het herschrijven van de front-end.',
      responsibilities: [
        'Maakte me zelfstandig de technieken eigen om de applicatie opnieuw te bouwen met React en TypeScript.',
        'Werkte met een UX-ontwerper aan de lay-out en koppelde de beschikbare back-endfuncties.',
      ],
      result: 'Ik leverde een responsive applicatie op die aansloot op de bestaande back-end.',
    },
  },
  {
    company: 'ByYourSite',
    startDate: '2015-10',
    endDate: '2019-05',
    technologies: [
      'javascript',
      'jquery',
      'html',
      'css',
      'scss',
      'php',
      'drupal',
      'wordpress',
      'laravel',
      'bootstrap',
      'browserstack',
      'git',
      'adobe-creative-suite',
      'adobe-flash',
    ],
    en: {
      project: 'Custom websites and recruitment platforms',
      role: 'Front-end developer',
      description:
        'As the agency’s only dedicated front-end developer, I worked with designers, back-end developers and account managers to build and maintain client websites.',
      responsibilities: [
        'Built search, filters and application forms for recruitment sites including Continu, Experis and ZorgpleinNoord.',
        'Implemented new designs with semantic HTML, keyboard navigation and focus management and handled Drupal and Bootstrap upgrades.',
        'Built WordPress sites with custom PHP templates, post types and fields, plus interfaces for Laravel, BysMoo and standalone websites.',
        'Created interactive campaigns for PLUS, ads for NH Hotels and HTML newsletters.',
        'Introduced SCSS, Atomic Design, responsive development and a technical wiki. Tested in BrowserStack and maintained sites under service agreements.',
      ],
      result:
        'I contributed to around 50 to 60 projects, including roughly 30 WordPress sites and four Drupal projects. The team reused my SCSS architecture on later sites.',
    },
    nl: {
      project: 'Maatwerkwebsites en vacatureplatformen',
      role: 'Front-endontwikkelaar',
      description:
        'Als enige gespecialiseerde front-endontwikkelaar van het bureau bouwde en onderhield ik klantwebsites met ontwerpers, back-endontwikkelaars en accountmanagers.',
      responsibilities: [
        'Bouwde zoekfuncties, filters en sollicitatieformulieren voor vacaturesites van onder meer Continu, Experis en ZorgpleinNoord.',
        'Realiseerde nieuwe ontwerpen met semantische HTML, toetsenbordnavigatie en focusbeheer en voerde Drupal- en Bootstrap-migraties uit.',
        'Bouwde WordPress-sites met eigen PHP-templates, berichttypen en velden en ontwikkelde interfaces voor Laravel, BysMoo en websites zonder CMS.',
        'Maakte interactieve campagnes voor PLUS, advertenties voor NH Hotels en HTML-nieuwsbrieven.',
        'Introduceerde SCSS, Atomic Design, responsive werken en een technische wiki. Testte met BrowserStack en onderhield websites volgens serviceafspraken.',
      ],
      result:
        'Ik werkte aan zo’n 50 tot 60 projecten, waaronder circa 30 WordPress-sites en vier Drupal-projecten. Het team gebruikte mijn SCSS-architectuur ook voor latere websites.',
    },
  },
  {
    company: 'Idle Hands / ByYourSite',
    startDate: '2015-10',
    endDate: '2019-05',
    technologies: ['blender', 'microsoft-hololens'],
    en: {
      project: 'Holy Flock, an augmented reality game',
      role: 'Game concept designer / 3D artist',
      periodNote: 'During my time at ByYourSite',
      description:
        'I came up with Holy Flock, a game for Microsoft HoloLens featuring a virtual sheepdog and a flock of sheep.',
      responsibilities: [
        'Designed the game mechanics and the look of the characters.',
        'Modelled, textured, rigged and animated the dog and sheep in Blender.',
      ],
      result: 'A game developer and I turned the concept into a playable HoloLens prototype.',
    },
    nl: {
      project: 'Holy Flock, een AR-game',
      role: 'Gameconceptontwerper / 3D-artiest',
      periodNote: 'Tijdens mijn dienstverband bij ByYourSite',
      description:
        'Ik bedacht Holy Flock, een spel voor Microsoft HoloLens met een virtuele herdershond en een kudde schapen.',
      responsibilities: [
        'Ontwierp de spelmechanieken en het uiterlijk van de personages.',
        'Modelleerde de hond en schapen in Blender, gaf ze texturen en een skelet en animeerde ze.',
      ],
      result:
        'Samen met een gameontwikkelaar maakte ik van het concept een speelbaar HoloLens-prototype.',
    },
  },
  {
    company: 'Dé Praktijkgroep',
    startDate: '2011-06',
    endDate: '2015-10',
    technologies: [
      'actionscript-3',
      'adobe-flash',
      'javascript',
      'html',
      'css',
      'bootstrap',
      'canvas',
      'json',
      'adobe-creative-suite',
    ],
    en: {
      project: 'SmartBoxx learning games',
      role: 'Front-end developer / game developer / designer',
      description:
        'My graduation research explored how games could get students more involved in SmartBoxx. After graduation I joined the company to develop interactive lessons.',
      responsibilities: [
        'Designed and programmed games around learning goals, using Flash, ActionScript 3, HTML5, JavaScript and Canvas.',
        'Built a crossword generator that searched for efficient layouts using curriculum data in JSON.',
        'Separated game logic from rendering in an object-oriented architecture.',
        'Documented requirements, made wireframes and prototypes and defined a first release for the SmartBoxx rebuild.',
        'Created client-specific websites, graphics and animations.',
      ],
      result:
        'The games became part of the course material. We could generate new crossword exercises from existing lesson data.',
    },
    nl: {
      project: 'Educatieve games voor SmartBoxx',
      role: 'Front-endontwikkelaar / gameontwikkelaar / vormgever',
      description:
        'Voor mijn afstuderen onderzocht ik hoe spelelementen leerlingen meer bij SmartBoxx konden betrekken. Na mijn afstuderen kwam ik in dienst om interactieve lessen te ontwikkelen.',
      responsibilities: [
        'Ontwierp en programmeerde spellen rond leerdoelen met Flash, ActionScript 3, HTML5, JavaScript en Canvas.',
        'Bouwde een kruiswoordpuzzelgenerator die met een zoek- en optimalisatiealgoritme lesstof uit JSON in een speelveld plaatste.',
        'Scheidde spellogica en weergave in een objectgeoriënteerde architectuur.',
        'Bracht bestaande functies en eisen in kaart, maakte wireframes en prototypes en bakende de eerste versie van de nieuwe SmartBoxx af.',
        'Maakte websites, illustraties en animaties op maat voor klanten.',
      ],
      result:
        'De spellen werden onderdeel van het lesmateriaal. Met de puzzelgenerator konden we op basis van bestaande lesstof nieuwe oefeningen maken.',
    },
  },
  {
    company: 'MAD Multimedia',
    startDate: '2009',
    endDate: '2010',
    technologies: ['adobe-flash', 'actionscript-3', 'adobe-creative-suite'],
    en: {
      project: 'Game development and graphic design',
      role: 'Game development and design intern',
      description: 'During my internship at a game studio, I worked on games for several clients.',
      responsibilities: [
        'Adapted the artwork of existing games to suit individual clients.',
        'Designed and produced a printed portfolio book for client presentations.',
      ],
    },
    nl: {
      project: 'Gameontwikkeling en grafische vormgeving',
      role: 'Stagiair gameontwikkeling en vormgeving',
      description:
        'Tijdens mijn stage bij een gamestudio werkte ik aan spellen voor verschillende opdrachtgevers.',
      responsibilities: [
        'Paste het beeldmateriaal van bestaande spellen aan de wensen van klanten aan.',
        'Ontwierp en maakte een gedrukt portfolioboek voor klantpresentaties.',
      ],
    },
  },
];
