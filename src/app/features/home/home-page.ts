import { LanguageService } from '../../core/language.service';
import {
  afterNextRender,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { HomeScroll } from '../../core/navigation/home-scroll.service';
import { wordmarkLetters } from './lettering';
import { AboutPage } from '../about/about-page';
import { ExperiencePage } from '../experience/experience-page';
import { ContactPage } from '../contact/contact-page';

@Component({
  imports: [AboutPage, ExperiencePage, ContactPage],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
})
export class HomePage {
  protected readonly i18n = inject(LanguageService);

  protected readonly letters = wordmarkLetters;
  private readonly wordmark = viewChild.required<ElementRef<HTMLElement>>('wordmark');
  private readonly scroll = inject(HomeScroll);

  constructor() {
    const injector = inject(Injector);
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const element = this.wordmark().nativeElement;
      let animations: Animation[] = [];
      const entering = signal(true);
      const entranceAnimations: Animation[] = [];
      const finishEntrance = (): void => {
        entranceAnimations.splice(0).forEach((animation) => animation.cancel());
        entering.set(false);
      };
      const reveal = [
        { opacity: 0, transform: 'translateY(4px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ];
      const enter = (
        target: Element | null,
        frames: Keyframe[],
        duration: number,
        delay = 0,
        easing = 'ease-out',
      ): void => {
        if (!target) return;
        entranceAnimations.push(target.animate(frames, { duration, delay, easing, fill: 'both' }));
      };
      if (!this.scroll.reducedMotion()) {
        element.querySelectorAll('.wordmark-rule').forEach((rule) => {
          enter(rule, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 600);
        });
        enter(element.querySelector('.wordmark-eyebrow-label'), reveal, 600);
        element.querySelectorAll('.wordmark-drawing path').forEach((letter, index) => {
          enter(
            letter,
            [
              { offset: 0, strokeDashoffset: 1, fillOpacity: 0 },
              { offset: 0.75, strokeDashoffset: 0, fillOpacity: 0 },
              { offset: 1, strokeDashoffset: 0, fillOpacity: 1 },
            ],
            1400,
            200 + index * 90,
            'ease-in-out',
          );
        });
        enter(element.querySelector('.wordmark-caption'), reveal, 500, 1900);
        void Promise.all(entranceAnimations.map((animation) => animation.finished)).then(
          () => entering.set(false),
          () => {}, // Scrolling, reduced motion, or destruction can interrupt the entrance.
        );
      }
      const animate = (
        target: Element | null,
        frames: Keyframe[],
        duration = 1000,
      ): Animation | undefined => {
        if (!target) return;
        const animation = target.animate(frames, { duration, fill: 'both' });
        animation.pause();
        animations.push(animation);
        return animation;
      };
      const fade = (selector: string, end: number, x = '0%'): void => {
        animate(element.querySelector(selector), [
          { offset: 0, opacity: 1, transform: 'translateX(0%)' },
          { offset: end, opacity: 0, transform: `translateX(${x})` },
          { offset: 1, opacity: 0, transform: `translateX(${x})` },
        ]);
      };
      const sync = effect(
        () => {
          const progress = this.scroll.progress();
          const isEntering = entering();
          if (this.scroll.reducedMotion()) {
            finishEntrance();
            animations.forEach((animation) => animation.cancel());
            animations = [];
            return;
          }
          // Let the timed entrance finish at the top; scrolling takes control immediately.
          if (isEntering && progress === 0) return;
          finishEntrance();
          if (animations.length === 0) {
            fade('.wordmark-role', 0.6, '-35%');
            fade('.wordmark-interest', 0.6, '35%');
            fade('.wordmark-diamond', 0.65);
            fade('.wordmark-eyebrow-label', 0.5);
            fade('.wordmark-rule:first-child', 0.6, '-35%');
            fade('.wordmark-rule:last-child', 0.6, '35%');
            element.querySelectorAll('.wordmark-drawing path').forEach((letter, index) => {
              animate(
                letter,
                [
                  {
                    offset: 0,
                    fillOpacity: 1,
                    strokeDashoffset: 0,
                    opacity: 1,
                    transform: 'translateX(0px)',
                  },
                  { offset: 0.12, fillOpacity: 1, strokeDashoffset: 0, opacity: 1 },
                  { offset: 0.42, fillOpacity: 0, strokeDashoffset: 0, opacity: 1 },
                  { offset: 0.5 + index * 0.025, fillOpacity: 0, strokeDashoffset: 0, opacity: 1 },
                  { offset: 0.8 + index * 0.025, fillOpacity: 0, strokeDashoffset: 1, opacity: 0 },
                  {
                    offset: 1,
                    fillOpacity: 0,
                    strokeDashoffset: 1,
                    opacity: 0,
                    transform: `translateX(${(index - 2.5) * 24}px)`,
                  },
                ],
                800,
              );
            });
          }
          // Paused animations use scroll position as their only clock, including on the way back up.
          // Finish the exit halfway through Home, with the letters disappearing even earlier.
          const exitProgress = Math.min(1, progress / 0.5);
          animations.forEach((animation) => {
            animation.currentTime = exitProgress * 1000;
          });
        },
        { injector },
      );
      destroyRef.onDestroy(() => {
        sync.destroy();
        finishEntrance();
        animations.forEach((animation) => animation.cancel());
      });
    });
  }
}
