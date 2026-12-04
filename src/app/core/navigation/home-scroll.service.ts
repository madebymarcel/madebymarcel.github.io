import { DOCUMENT } from '@angular/common';
import { afterNextRender, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class HomeScroll {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly progressState = signal(0);
  private readonly heightState = signal(0);
  private readonly activeSectionState = signal('home');
  private readonly hasHomeState = signal(true);
  private readonly reducedMotionState = signal(false);

  readonly progress = this.progressState.asReadonly();
  readonly height = this.heightState.asReadonly();
  readonly activeSection = this.activeSectionState.asReadonly();
  readonly hasHome = this.hasHomeState.asReadonly();
  readonly reducedMotion = this.reducedMotionState.asReadonly();

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const window = this.document.defaultView;
      if (!window) return;
      const media = window.matchMedia('(prefers-reduced-motion: reduce)');
      const updateMotion = (): void => this.reducedMotionState.set(media.matches);
      updateMotion();
      let frame = 0;
      const update = (): void => {
        frame = 0;
        const home = this.document.getElementById('home');
        const bounds = home?.getBoundingClientRect();
        this.hasHomeState.set(!!home);
        this.heightState.set(bounds?.height ?? 0);
        this.progressState.set(
          bounds ? Math.min(1, Math.max(0, -bounds.top / Math.max(1, bounds.height))) : 1,
        );
        let current = 'home';
        for (const section of this.document.querySelectorAll<HTMLElement>('[data-page-section]')) {
          if (section.getBoundingClientRect().top <= window.innerHeight * 0.35) {
            current = section.id;
          }
        }
        this.activeSectionState.set(current);
      };
      const scheduleUpdate = (): void => {
        if (!frame) frame = window.requestAnimationFrame(update);
      };
      window.addEventListener('scroll', scheduleUpdate, { passive: true });
      window.addEventListener('resize', scheduleUpdate);
      media.addEventListener('change', updateMotion);
      const subscription = this.router.events.subscribe(scheduleUpdate);
      scheduleUpdate();
      destroyRef.onDestroy(() => {
        window.removeEventListener('scroll', scheduleUpdate);
        window.removeEventListener('resize', scheduleUpdate);
        media.removeEventListener('change', updateMotion);
        window.cancelAnimationFrame(frame);
        subscription.unsubscribe();
      });
    });
  }
}
