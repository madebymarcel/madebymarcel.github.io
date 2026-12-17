import { Component, computed, input } from '@angular/core';
import { categoryColours, Technology, technologies } from './technologies';

@Component({
  selector: 'button[appTechnologyBadge]',
  host: { type: 'button', '[attr.aria-pressed]': 'active()', '[style.--badge]': 'colour()' },
  template: '<ng-content />',
  styles: `
    :host {
      padding: 0.4rem 0.75rem;
      border: 1px solid color-mix(in srgb, var(--badge) 80%, var(--surface));
      border-radius: 2rem;
      color: var(--badge);
      background: color-mix(in srgb, var(--badge) 18%, var(--surface));
      font-size: 0.875rem;
      font-variant-numeric: tabular-nums;
      cursor: pointer;
      max-width: 100%;
      overflow-wrap: anywhere;
    }

    :host(:disabled) {
      background: transparent;
      color: var(--muted);
      border-color: var(--border);
      cursor: not-allowed;
      opacity: 1;
    }

    :host(:enabled:hover) {
      border-color: currentColor;
      text-decoration: underline;
      text-underline-offset: 0.2em;
    }

    :host([aria-pressed='true']) {
      background: var(--badge);
      border-color: var(--badge);
      color: var(--surface);
      box-shadow: inset 0 0 0 2px var(--surface);
    }

    @media (forced-colors: active) {
      :host([aria-pressed='true']) {
        outline: 2px solid Highlight;
      }
    }
  `,
})
export class TechnologyBadge {
  readonly active = input.required<boolean>();
  readonly technology = input<Technology>();
  readonly colour = computed(() => {
    const id = this.technology();
    return id ? categoryColours[technologies[id].category] : 'var(--accent)';
  });
}
