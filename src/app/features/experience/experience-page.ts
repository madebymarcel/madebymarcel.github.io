import { LanguageService } from '../../core/language.service';
import { inject, Component, computed, signal } from '@angular/core';
import { ExperienceCard } from './experience-card';
import { projects } from './experience-data';
import { groupTechnologies, Technology } from './technologies';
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
  private readonly ids = [...new Set(projects.flatMap((project) => project.technologies))];
  readonly groups = computed(() => groupTechnologies(this.ids, this.i18n.language()));
  readonly activeFilters = computed(() =>
    this.groups()
      .flatMap((group) => group.filters)
      .filter((filter) => this.selected().includes(filter.id)),
  );

  readonly visible = computed(() =>
    projects.filter((project) => this.selected().every((id) => project.technologies.includes(id))),
  );

  // Keep the original badge order while counts follow the current intersection.
  readonly counts = computed(() => {
    const counts = new Map<Technology, number>();
    for (const project of this.visible()) {
      for (const id of project.technologies) {
        counts.set(id, (counts.get(id) ?? 0) + 1);
      }
    }
    return counts;
  });

  toggle(id: Technology): void {
    if (!this.selected().includes(id) && !this.counts().has(id)) return;

    this.selected.update((ids) =>
      ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id],
    );
  }
}
