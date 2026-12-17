import { LanguageService } from '../../core/language.service';
import { DOCUMENT } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ThemeService } from '../../core/theme/theme.service';
import { HomeScroll } from '../../core/navigation/home-scroll.service';

@Component({
  selector: 'app-bookmark-navigation',
  imports: [RouterLink],
  templateUrl: './bookmark-navigation.html',
  styleUrl: './bookmark-navigation.scss',
  host: {
    '[style.--bookmark-reveal]': 'revealProgress()',
    '[class.is-visible]': 'revealProgress() > 0',
  },
})
export class BookmarkNavigation {
  protected readonly i18n = inject(LanguageService);

  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  protected readonly theme = inject(ThemeService);
  private readonly scroll = inject(HomeScroll);
  protected readonly activeSection = this.scroll.activeSection;
  protected readonly revealProgress = computed(() => {
    if (!this.scroll.hasHome() || this.scroll.reducedMotion()) return 1;
    const progress = Math.min(1, Math.max(0, (this.scroll.progress() - 0.015) / 0.14));
    return progress * progress * (3 - 2 * progress);
  });
  protected readonly bookmarks = [
    { id: 'about' },
    { id: 'experience' },
    { id: 'contact' },
  ] as const;

  protected revisitSection(event: MouseEvent, id: string): void {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return;
    if (this.router.url !== `/#${id}`) return;
    // Re-selecting a bookmark should still scroll after the user has moved elsewhere.
    const section = this.document.getElementById(id);
    section?.scrollIntoView();
    section?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  }
}
