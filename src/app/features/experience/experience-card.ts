import { LanguageService } from '../../core/language.service';
import { DatePipe, registerLocaleData } from '@angular/common';
import nl from '@angular/common/locales/nl';
import { inject, Component, computed, input, output, signal } from '@angular/core';
import { Experience } from './experience-data';
import { groupTechnologies, Technology } from './technologies';
import { TechnologyBadge } from './technology-badge';

registerLocaleData(nl);
@Component({
  selector: 'app-experience-card',
  imports: [DatePipe, TechnologyBadge],
  templateUrl: './experience-card.html',
  styleUrl: './experience-card.scss',
})
export class ExperienceCard {
  protected readonly i18n = inject(LanguageService);

  readonly project = input.required<Experience>();
  readonly selected = input.required<Technology[]>();
  readonly technologyToggled = output<Technology>();

  readonly expanded = signal(false);

  readonly groups = computed(() => {
    const ids = this.project().technologies;
    // Keep the project's six featured badges and any active filters in the compact view.
    const visible = this.expanded()
      ? ids
      : ids.filter((id, index) => index < 6 || this.selected().includes(id));
    return groupTechnologies(visible, this.i18n.language());
  });
}
