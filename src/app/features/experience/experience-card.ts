import { LanguageService } from '../../core/language.service';
import { DatePipe, registerLocaleData } from '@angular/common';
import nl from '@angular/common/locales/nl';
import { inject, Component, input, output, signal } from '@angular/core';
import { Experience } from './experience-data';
import { technologies, Technology } from './technologies';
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
  readonly technologies = technologies;
  readonly expanded = signal(false);
}
