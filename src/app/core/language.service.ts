import { afterNextRender, computed, DOCUMENT, inject, Injectable, signal } from '@angular/core';

const translations = {
  en: {
    about: 'About',
    experience: 'Experience',
    contact: 'Contact',
    primary: 'Primary',
    skip: 'Skip to content',
    dark: 'Dark mode',
    lightSwitch: 'Switch to light mode',
    darkSwitch: 'Switch to dark mode',
    role: 'Front-end developer',
    interest: 'Design enthusiast',
    missing: 'Page not found',
    home: 'Return home',
    filter: 'Filter projects by technology',
    badge: 'Filter by technology',
    all: 'All',
    category: 'Category',
    empty: 'No projects use all these technologies. Remove a filter or select All.',
    tasks: 'What I did',
    result: 'Result',
    less: 'Show fewer',
    more: 'More technologies',
    count: (shown: number, total: number) => `Showing ${shown} of ${total} projects`,
  },
  nl: {
    about: 'Over mij',
    experience: 'Ervaring',
    contact: 'Contact',
    primary: 'Hoofdnavigatie',
    skip: 'Ga naar de inhoud',
    dark: 'Donkere modus',
    lightSwitch: 'Lichte modus inschakelen',
    darkSwitch: 'Donkere modus inschakelen',
    role: 'Front-endontwikkelaar',
    interest: 'Liefhebber van design',
    missing: 'Pagina niet gevonden',
    home: 'Terug naar de startpagina',
    filter: 'Projecten filteren op technologie',
    badge: 'Filteren op technologie',
    all: 'Alle',
    category: 'Categorie',
    empty: 'Geen enkel project gebruikt al deze technologieën. Verwijder een filter of kies Alle.',
    tasks: 'Mijn werkzaamheden',
    result: 'Resultaat',
    less: 'Minder tonen',
    more: 'Meer technologieën',
    count: (shown: number, total: number) => `${shown} van de ${total} projecten`,
  },
};

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly document = inject(DOCUMENT);
  private readonly current = signal<keyof typeof translations>('en');
  readonly language = this.current.asReadonly();
  readonly text = computed(() => translations[this.language()]);

  constructor() {
    afterNextRender(() => {
      try {
        if (this.document.defaultView?.localStorage.getItem('portfolio-language') === 'nl')
          this.set('nl');
      } catch {
        /* Storage is optional. */
      }
    });
  }

  toggle(): void {
    this.set(this.language() === 'en' ? 'nl' : 'en');
    try {
      this.document.defaultView?.localStorage.setItem('portfolio-language', this.language());
    } catch {
      /* Keep the choice in memory when storage is disabled. */
    }
  }

  private set(language: keyof typeof translations): void {
    this.current.set(language);
    this.document.documentElement.lang = language;
  }
}
