import type { Technology } from './technologies';

type TaggedProject = { technologies: readonly Technology[] };

export function filterProjects<T extends TaggedProject>(
  projects: readonly T[],
  selected: readonly Technology[],
) {
  return projects.filter((project) => selected.every((id) => project.technologies.includes(id)));
}

export function countTechnologies(projects: readonly TaggedProject[]) {
  const counts = new Map<Technology, number>();
  for (const project of projects) {
    for (const id of new Set(project.technologies)) {
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
  }
  return counts;
}
