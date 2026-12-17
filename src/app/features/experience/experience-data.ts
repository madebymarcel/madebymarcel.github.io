export const technologies = {
  react: 'React',
  typescript: 'TypeScript',
  docker: 'Docker',
  figma: 'Figma',
  graphql: 'GraphQL',
  mui: 'Material UI',
  orval: 'Orval',
  python: 'Python',
  'react-native': 'React Native',
  vue: 'Vue',
  zustand: 'Zustand',
};

export type Technology = keyof typeof technologies;

export interface Experience {
  project: string;
  company: string;
  role: string;
  startDate: string;
  endDate: string | null;
  description: string;
  responsibilities: string[];
  technologies: Technology[];
}

export const projects: Experience[] = [
  {
    project: 'Mapping assets with drone imagery',
    company: 'Gryptic',
    role: 'Technical Consultant / Software Developer',
    startDate: '2025-10',
    endDate: '2026-06',
    description:
      'As the sole developer, I worked with mapping and land management specialists to explore how drone images could help them spot maintenance needs.',
    responsibilities: [
      'Adapted the Atlas mapping platform to show aerial photographs alongside interactive map layers.',
      'Built two prototypes to test how well AI could identify objects and assess their condition.',
    ],
    technologies: ['react', 'typescript', 'vue', 'python', 'docker'],
  },
  {
    project: 'Mika, an AI financial assistant',
    company: 'Slimmer AI',
    role: 'Front-end Developer / UX Designer',
    startDate: '2024-06',
    endDate: '2025-05',
    description:
      'Mika helped German business owners make sense of their correspondence. I worked on the product from the first prototypes through to its first users.',
    responsibilities: [
      'Built document management and chat features so users could ask questions about a specific letter.',
      'Introduced Orval to generate typed React hooks from our OpenAPI specification.',
    ],
    technologies: ['react', 'typescript', 'zustand', 'mui', 'orval', 'figma'],
  },
  {
    project: 'Community and intranet platforms',
    company: 'Embrace',
    role: 'Front-end Developer',
    startDate: '2023-07',
    endDate: '2024-05',
    description:
      'I worked across two teams to keep the web and mobile apps in sync for customers including municipalities and housing associations.',
    responsibilities: [
      'Extended the social feed and messaging features, including labels and attachments.',
      'Shared TypeScript hooks and GraphQL queries between the web and mobile apps during a back-end migration.',
    ],
    technologies: ['react', 'typescript', 'react-native', 'graphql'],
  },
];
