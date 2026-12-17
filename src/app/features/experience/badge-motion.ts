import type { Technology } from './technologies';

// Run categories in parallel, with a bounded wave within each category.
const popDuration = 300;
const slideDuration = 280;

function stagger(index: number, count: number) {
  return index * Math.min(45, 320 / Math.max(1, count - 1));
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
        (button) => [button, { x: button.offsetLeft, y: button.offsetTop }] as const,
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

  pop(root: HTMLElement, remaining: ReadonlyMap<Technology, number>, finish: () => void): boolean {
    let last: Animation | undefined;
    let longest = -1;
    for (const row of root.querySelectorAll('details[open] .badges')) {
      const leaving = Array.from(
        row.querySelectorAll<HTMLButtonElement>('button[data-tech]'),
      ).filter((button) => !remaining.has(button.dataset['tech'] as Technology));
      for (const [index, button] of leaving.entries()) {
        const delay = stagger(index, leaving.length);
        const animation = this.play(
          button,
          [
            { transform: 'scale(1)', opacity: 1 },
            { transform: 'scale(1.07)', opacity: 1, offset: 0.32 },
            { transform: 'scale(.25)', opacity: 0 },
          ],
          popDuration,
          { delay, fill: 'both', easing: 'ease-in-out' },
        );
        if (delay >= longest) {
          longest = delay;
          last = animation;
        }
      }
    }
    if (!last) return false;
    last.addEventListener(
      'finish',
      () => {
        this.cancel();
        finish();
      },
      { once: true },
    );
    return true;
  }

  reflow(root: HTMLElement, render: () => void): void {
    const before = layout(root);
    render();
    const after = layout(root);
    for (const { row, buttons, width, height } of after) {
      const previous = before.find((group) => group.row === row);
      if (!previous || !height) continue;
      if (previous.height !== height) {
        this.play(
          row,
          [{ height: previous.height + 'px' }, { height: height + 'px' }],
          slideDuration,
        );
      }
      // Move wrapped neighbours as a block so they enter in reading order.
      const entering = [...buttons.keys()].filter((button) => !previous.buttons.has(button));
      let enterIndex = 0;
      const shifts = new Map<number, number>();
      for (const [button, { x, y }] of buttons) {
        const old = previous.buttons.get(button);
        if (!old) {
          this.play(
            button,
            [
              { opacity: 0, transform: 'scale(.25)' },
              { opacity: 1, transform: 'scale(1.07)', offset: 0.68 },
              { opacity: 1, transform: 'scale(1)' },
            ],
            popDuration,
            {
              delay: stagger(enterIndex++, entering.length),
              fill: 'backwards',
              easing: 'ease-out',
            },
          );
          continue;
        }
        let dx = old.x - x;
        if (old.y !== y) {
          if (!shifts.has(y)) shifts.set(y, old.y > y ? width - x : -width);
          dx = shifts.get(y)!;
        }
        if (dx)
          this.play(
            button,
            [{ transform: 'translateX(' + dx + 'px)' }, { transform: 'none' }],
            slideDuration,
          );
      }
    }
  }
}
