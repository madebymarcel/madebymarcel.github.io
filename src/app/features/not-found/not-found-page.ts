import { LanguageService } from '../../core/language.service';
import { inject, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  template: `
    <section class="content-page">
      <h1>{{ i18n.text().missing }}</h1>
      <a routerLink="/">{{ i18n.text().home }}</a>
    </section>
  `,
})
export class NotFoundPage {
  protected readonly i18n = inject(LanguageService);
}
