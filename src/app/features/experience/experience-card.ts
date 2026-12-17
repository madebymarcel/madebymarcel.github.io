import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { Experience, technologies, Technology } from './experience-data';
import { TechnologyBadge } from './technology-badge';

@Component({
  selector: 'app-experience-card',
  imports: [DatePipe, TechnologyBadge],
  templateUrl: './experience-card.html',
  styleUrl: './experience-card.scss',
})
export class ExperienceCard {
  readonly project = input.required<Experience>();
  readonly selected = input.required<Technology[]>();
  readonly technologyToggled = output<Technology>();
  readonly technologies = technologies;
}
