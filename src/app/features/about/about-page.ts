import { Component } from '@angular/core';

@Component({
  selector: 'app-about-section',
  template: `
    <section
      id="about"
      class="content-page one-page-section"
      data-page-section
      aria-labelledby="about-heading"
    >
      <h2 id="about-heading" class="section-heading" tabindex="-1">About</h2>
    </section>
  `,
})
export class AboutPage {}
