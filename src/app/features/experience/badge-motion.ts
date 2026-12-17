import type { Technology } from './technologies';

// Run categories in parallel, with a bounded wave within each category.
const popDuration = 300;
const slideDuration = 340;
const wrapExit = 260;
const overlap = popDuration / 2;

function stagger(index: number, count: number) {
  return index * Math.min(45, 320 / Math.max(1, count - 1));
}

type Slot = { x: number; y: number; width: number };
type Slide = Slot & {
  to: number;
  start: number;
  end: number;
  easing: 'ease-in' | 'ease-out' | 'ease-in-out';
};

// The three CSS easing curves share y controls (0, 1). Invert their
// distance curve, then use the corresponding x controls to get elapsed time.
function elapsed(progress: number, easing: Slide['easing']) {
  let low = 0;
  let high = 1;
  for (let i = 0; i < 12; i++) {
    const t = (low + high) / 2;
    if (t * t * (3 - 2 * t) < progress) low = t;
    else high = t;
  }
  const x1 = easing === 'ease-out' ? 0 : 0.42;
  const x2 = easing === 'ease-in' ? 1 : 0.58;
  const t = high;
  return 3 * t * (1 - t) * ((1 - t) * x1 + t * x2) + t ** 3;
}

function clearAt(slot: Slot, slide: Slide) {
  if (slot.y !== slide.y) return 0;
  const distance = slide.to - slide.x;
  // Wait for the trailing edge, with a pixel for rounded layout coordinates.
  const edge = distance > 0 ? slot.x + slot.width + 1 : slot.x - slide.width - 1;
  const fraction = (edge - slide.x) / distance;
  if (fraction <= 0 || fraction > 1) return 0;
  return slide.start + (slide.end - slide.start) * elapsed(fraction, slide.easing);
}

// Positions are relative to each flex container, so movement in the toolbar
// or a preceding category doesn't look like a badge changing rows.
function layout(root: HTMLElement) {
  return Array.from(root.querySelectorAll<HTMLElement>('details[open] .badges'), (row) => ({
    row,
    height: row.offsetHeight,
    width: row.offsetWidth,
    buttons: new Map(
      Array.from(
        row.querySelectorAll('button'),
        (button) =>
          [
            button,
            {
              x: button.offsetLeft,
              y: button.offsetTop,
              width: button.getBoundingClientRect().width,
            },
          ] as const,
      ),
    ),
  }));
}

export class BadgeMotion {
  private readonly running = new Set<Animation>();

  cancel(): void {
    for (const animation of this.running) animation.cancel();
    this.running.clear();
  }

  private play(
    element: HTMLElement,
    frames: Keyframe[],
    duration: number,
    options: KeyframeAnimationOptions = {},
  ) {
    const animation = element.animate(frames, {
      duration,
      easing: 'cubic-bezier(.22,.75,.25,1)',
      ...options,
    });
    this.running.add(animation);
    // Completed exits must stay hidden (and cancellable) until the last badge leaves.
    if (options.fill !== 'both') animation.onfinish = () => this.running.delete(animation);
    return animation;
  }

  transition(
    root: HTMLElement,
    remaining: ReadonlyMap<Technology, number>,
    render: (keepExits: boolean) => void,
  ): void {
    const before = layout(root);
    const delays = new Map<HTMLButtonElement, number>();
    const exits: Animation[] = [];
    let last: Animation | undefined;
    let longest = -1;
    for (const { buttons, height } of before) {
      if (!height) continue;
      const leaving = [...buttons.keys()].filter(
        (button) => !remaining.has(button.dataset['tech'] as Technology),
      );
      for (const [index, button] of leaving.entries()) {
        const delay = stagger(index, leaving.length);
        delays.set(button, delay);
        // Keep the exit visible at its old position while flex lays out the matches.
        const { x, y, width } = buttons.get(button)!;
        const pin = { position: 'absolute', left: x + 'px', top: y + 'px', width: width + 'px' };
        const animation = this.play(
          button,
          [
            { ...pin, transform: 'scale(1)', opacity: 1 },
            { ...pin, transform: 'scale(1.07)', opacity: 1, offset: 0.32 },
            { ...pin, transform: 'scale(.25)', opacity: 0 },
          ],
          popDuration,
          { delay, fill: 'both', easing: 'ease-in-out' },
        );
        exits.push(animation);
        if (delay >= longest) {
          longest = delay;
          last = animation;
        }
      }
    }
    render(!!last);
    last?.addEventListener(
      'finish',
      () => {
        if (!this.running.has(last)) return;
        render(false);
        for (const exit of exits) {
          exit.cancel();
          this.running.delete(exit);
        }
      },
      { once: true },
    );

    for (const { row, buttons, width, height } of layout(root)) {
      const previous = before.find((group) => group.row === row);
      if (!previous || !height) continue;
      const entering = [...buttons.keys()].filter((button) => !previous.buttons.has(button));
      const shrinking = !entering.length;
      const changes = shrinking ? [...buttons.keys()].filter((b) => delays.has(b)) : entering;
      const wave = stagger(Math.max(0, changes.length - 1), changes.length);
      const lead = shrinking ? overlap : 0;
      // Move neighbours as a block on each side of the wrap. Use the
      // outermost edge so even the widest button clears the clip margin.
      const exitsByLine = new Map<number, number>();
      const entriesByLine = new Map<number, number>();
      const edge = (parseFloat(getComputedStyle(row).overflowClipMargin) || 0) + 1;
      for (const [button, next] of buttons) {
        const old = previous.buttons.get(button);
        if (!old || delays.has(button) || old.y === next.y) continue;
        const up = old.y > next.y;
        const out = up ? old.x + next.width : width - old.x;
        const into = up ? width - next.x : next.x + next.width;
        exitsByLine.set(old.y, Math.max(exitsByLine.get(old.y) ?? 0, out + edge));
        entriesByLine.set(next.y, Math.max(entriesByLine.get(next.y) ?? 0, into + edge));
      }
      const handoff = lead + wrapExit + wave / 2;
      if (previous.height !== height) {
        // Keep the bottom line visible until its badges slide clear.
        const resizeAt = shrinking && exitsByLine.size ? handoff : lead;
        this.play(
          row,
          [{ height: previous.height + 'px' }, { height: height + 'px' }],
          slideDuration + (resizeAt === lead ? wave : 0),
          { delay: resizeAt, fill: 'backwards', easing: 'ease-in-out' },
        );
      }
      const slides: Slide[] = [];
      const starts = new Map<number, number>();
      let delay = 0;
      let enterIndex = 0;
      for (const [button, { x, y, width: badgeWidth }] of buttons) {
        if (delays.has(button)) {
          delay = delays.get(button)!;
          continue;
        }
        const old = previous.buttons.get(button);
        if (!old) {
          delay = stagger(enterIndex++, entering.length);
          continue;
        }
        const dx = old.x - x;
        const dy = old.y - y;
        const start = lead + delay;
        if (!dy) {
          if (dx) {
            slides.push({
              x: old.x,
              y,
              width: badgeWidth,
              to: x,
              start,
              end: start + slideDuration,
              easing: 'ease-in-out',
            });
            this.play(
              button,
              [{ transform: 'translateX(' + dx + 'px)' }, { transform: 'none' }],
              slideDuration,
              { delay: start, fill: 'backwards', easing: 'ease-in-out' },
            );
          }
          continue;
        }

        // Two keyframes at the same instant switch lines entirely outside
        // the mask. No clone, diagonal interpolation or second focus target.
        if (!starts.has(old.y)) starts.set(old.y, lead + delay / 2);
        const direction = dy > 0 ? -1 : 1;
        const out = dx + direction * exitsByLine.get(old.y)!;
        const into = -direction * entriesByLine.get(y)!;
        const duration = handoff + slideDuration;
        const exitStart = starts.get(old.y)!;
        slides.push(
          {
            x: old.x,
            y: old.y,
            width: badgeWidth,
            to: x + out,
            start: exitStart,
            end: handoff,
            easing: 'ease-in',
          },
          {
            x: x + into,
            y,
            width: badgeWidth,
            to: x,
            start: handoff,
            end: duration,
            easing: 'ease-out',
          },
        );
        const origin = 'translate(' + dx + 'px,' + dy + 'px)';
        this.play(
          button,
          [
            { transform: origin, offset: 0 },
            { transform: origin, offset: exitStart / duration, easing: 'ease-in' },
            { transform: 'translate(' + out + 'px,' + dy + 'px)', offset: handoff / duration },
            {
              transform: 'translateX(' + into + 'px)',
              offset: handoff / duration,
              easing: 'ease-out',
            },
            { transform: 'none' },
          ],
          duration,
          { easing: 'linear' },
        );
      }

      // Keep reading order when several slots clear at almost the same time.
      let reveal = 0;
      for (const [index, button] of entering.entries()) {
        const slot = buttons.get(button)!;
        reveal = Math.max(
          overlap + stagger(index, entering.length),
          reveal + Math.min(20, stagger(1, entering.length)),
          ...slides.map((slide) => clearAt(slot, slide)),
        );
        this.play(
          button,
          [
            { opacity: 0, transform: 'scale(.25)' },
            { opacity: 1, transform: 'scale(1.07)', offset: 0.68 },
            { opacity: 1, transform: 'scale(1)' },
          ],
          popDuration,
          { delay: reveal, fill: 'backwards', easing: 'ease-out' },
        );
      }
    }
  }
}
