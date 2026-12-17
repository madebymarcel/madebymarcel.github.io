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

    const current = this.selected();
    this.applyFilters(
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    );
  }

  applyFilters(next: Technology[]): void {
    const root = this.panel().nativeElement;
    const before = this.displayedCounts();
    this.motion.cancel();
    this.selected.set(next);
    if (root.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.outgoing.set(null);
      return;
    }
    const settle = () => {
      if (this.selected() !== next) return;
      this.motion.reflow(root, () => {
        this.outgoing.set(null);
        this.changeDetector.detectChanges();
      });
    };
    if (this.motion.pop(root, this.counts(), settle)) {
      this.outgoing.set(before);
    } else {
      settle();
    }
  }
}
