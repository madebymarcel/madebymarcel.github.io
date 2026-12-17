import { Component, input } from '@angular/core';

@Component({
  selector: 'button[appTechnologyBadge]',
  host: { type: 'button', '[attr.aria-pressed]': 'active()' },
  template: '<ng-content />',
  styles: `
    :host {
      padding: 0.4rem 0.75rem;
      border: 1px solid var(--border-strong);
      border-radius: 2rem;
      background: transparent;
      font-size: 0.875rem;
      cursor: pointer;
      max-width: 100%;
      overflow-wrap: anywhere;
    }

    :host(:hover) {
      border-color: var(--accent);
      color: var(--accent);
    }

    :host([aria-pressed='true']) {
      background: var(--accent);
      border-color: var(--accent);
      color: var(--on-accent);
    }
  `,
})
export class TechnologyBadge {
  readonly active = input.required<boolean>();
}
