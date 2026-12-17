import { LanguageService } from '../../core/language.service';
import { inject, Component, computed, signal } from '@angular/core';
import { ExperienceCard } from './experience-card';
import { projects } from './experience-data';
import { categories, categoryColours, technologies, Technology } from './technologies';
import { TechnologyBadge } from './technology-badge';

@Component({
  selector: 'app-experience-section',
  imports: [ExperienceCard, TechnologyBadge],
  templateUrl: './experience-page.html',
  styleUrl: './experience-page.scss',
})
export class ExperiencePage {
  protected readonly i18n = inject(LanguageService);

  readonly selected = signal<Technology[]>([]);

  readonly total = projects.length;
  readonly filters = (Object.keys(technologies) as Technology[])
    .map((id) => ({
      id,
      ...technologies[id],
      count: projects.filter((project) => project.technologies.includes(id)).length,
    }))
    .filter((filter) => filter.count > 0)
    .sort((a, b) => b.count - a.count);

  readonly groups = categories.map((category) => ({
    ...category,
    colour: categoryColours[category.en],
    filters: this.filters.filter((filter) => filter.category === category.en),
  }));
  readonly activeFilters = computed(() =>
    this.filters.filter((filter) => this.selected().includes(filter.id)),
  );

  readonly visible = computed(() =>
    projects.filter((project) => this.selected().every((id) => project.technologies.includes(id))),
  );

  toggle(id: Technology): void {
    this.selected.update((ids) =>
      ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id],
    );
  }
}
