import { Component } from '@angular/core';

@Component({
  selector: 'app-site-footer',
  template: `
    <footer class="site-footer">
      <p>Made by Marcel ({{ year }})</p>
    </footer>
  `,
  styles: [
    `
      .site-footer {
        border-top: 1px solid var(--border);
        color: var(--muted);
        font-size: 0.875rem;
        margin-top: clamp(2.125rem, 0.979167rem + 5.729167vw, 5.5625rem);
        padding: 2.125rem clamp(1.3125rem, 1.041667rem + 1.354167vw, 2.125rem);
        text-align: center;
      }
    `,
  ],
})
export class SiteFooter {
  protected readonly year = new Date().getFullYear();
}
