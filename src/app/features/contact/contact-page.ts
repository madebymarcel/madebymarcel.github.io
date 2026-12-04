import { Component } from '@angular/core';

@Component({
  selector: 'app-contact-section',
  template: `
    <section
      id="contact"
      class="content-page one-page-section"
      data-page-section
      aria-labelledby="contact-heading"
    >
      <h2 id="contact-heading" class="section-heading" tabindex="-1">Contact</h2>
    </section>
  `,
})
export class ContactPage {}
