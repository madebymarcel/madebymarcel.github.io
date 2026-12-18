import { filterProjects, countTechnologies } from './project-filter';
import { LanguageService } from '../../core/language.service';
import {
  inject,
  Component,
  computed,
  signal,
  ChangeDetectorRef,
  ElementRef,
  DestroyRef,
  viewChild,
} from '@angular/core';
import { BadgeMotion } from './badge-motion';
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

  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');
  private readonly results = viewChild.required<ElementRef<HTMLElement>>('results');
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly motion = new BadgeMotion();
  private readonly outgoing = signal<ReadonlyMap<Technology, number> | null>(null);
  readonly displayedCounts = computed(() => this.outgoing() ?? this.counts());

  constructor() {
    inject(DestroyRef).onDestroy(() => this.motion.cancel());
  }

  readonly selected = signal<Technology[]>([]);

  readonly total = projects.length;
  private readonly ids = [...new Set(projects.flatMap((project) => project.technologies))];
  private readonly catalogue = computed(() => groupTechnologies(this.ids, this.i18n.language()));
  readonly groups = computed(() =>
    this.catalogue().map((group) => ({
      ...group,
      filters: group.filters.filter((filter) => this.displayedCounts().has(filter.id)),
    })),
  );
  readonly activeFilters = computed(() =>
    this.catalogue()
      .flatMap((group) => group.filters)
      .filter((filter) => this.selected().includes(filter.id)),
  );

  readonly visible = computed(() => filterProjects(projects, this.selected()));
  readonly counts = computed(() => countTechnologies(this.visible()));

  toggle(id: Technology): void {
    if (!this.selected().includes(id) && !this.counts().has(id)) return;

    const current = this.selected();
    this.applyFilters(
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    );
  }

  applyFilters(next: Technology[]): void {
    const root = this.panel().nativeElement;
    // A shorter result list can otherwise leave the sticky filters and all matches above the viewport.
    const results = this.results().nativeElement;
    if (getComputedStyle(root).position === 'sticky' && results.getBoundingClientRect().top < 0) {
      results.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
    const before = this.displayedCounts();
    this.motion.cancel();
    this.selected.set(next);
    if (root.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.outgoing.set(null);
      return;
    }
    this.motion.transition(root, this.counts(), (keepExits) => {
      this.outgoing.set(keepExits ? before : null);
      this.changeDetector.detectChanges();
    });
  }
}
