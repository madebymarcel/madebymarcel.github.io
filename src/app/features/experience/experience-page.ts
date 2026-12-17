import { Component, computed, signal } from '@angular/core';
import { ExperienceCard } from './experience-card';
import { projects, technologies, Technology } from './experience-data';
import { TechnologyBadge } from './technology-badge';

@Component({
  selector: 'app-experience-section',
  imports: [ExperienceCard, TechnologyBadge],
  templateUrl: './experience-page.html',
  styleUrl: './experience-page.scss',
})
export class ExperiencePage {
  readonly selected = signal<Technology[]>([]);
  readonly total = projects.length;
  readonly filters = (Object.keys(technologies) as Technology[])
    .map((id) => ({
      id,
      name: technologies[id],
      count: projects.filter((project) => project.technologies.includes(id)).length,
    }))
    .filter((filter) => filter.count > 0);

  readonly visible = computed(() =>
    projects.filter((project) => this.selected().every((id) => project.technologies.includes(id))),
  );

  toggle(id: Technology): void {
    this.selected.update((ids) =>
      ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id],
    );
  }
}
