import type { Technology } from './technologies';

// Run categories in parallel, with a bounded wave within each category.
const popDuration = 300;
const slideDuration = 340;
const overlap = popDuration / 2;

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
      if (previous.height !== height) {
        this.play(
          row,
          [{ height: previous.height + 'px' }, { height: height + 'px' }],
          slideDuration + wave,
          { delay: lead, fill: 'backwards', easing: 'ease-in-out' },
        );
      }
      // Each match follows the latest gap before it in reading order.
      // Keep wrapped neighbours together as they enter the destination row.
      let delay = 0;
      let enterIndex = 0;
      const shifts = new Map<number, { dx: number; delay: number }>();
      for (const [button, { x, y }] of buttons) {
        if (delays.has(button)) {
          delay = delays.get(button)!;
          continue;
        }
        const old = previous.buttons.get(button);
        if (!old) {
          delay = stagger(enterIndex++, entering.length);
          this.play(
            button,
            [
              { opacity: 0, transform: 'scale(.25)' },
              { opacity: 1, transform: 'scale(1.07)', offset: 0.68 },
              { opacity: 1, transform: 'scale(1)' },
            ],
            popDuration,
            { delay: delay + overlap, fill: 'backwards', easing: 'ease-out' },
          );
          continue;
        }
        let dx = old.x - x;
        let start = lead + delay;
        if (old.y !== y) {
          if (!shifts.has(y)) shifts.set(y, { dx: old.y > y ? width - x : -width, delay: start });
          const shift = shifts.get(y)!;
          dx = shift.dx;
          start = shift.delay;
        }
        if (!dx) continue;
        // Hold the original position until this part of the wave reaches us.
        const hold = start / (start + slideDuration);
        const origin = 'translate(' + (old.x - x) + 'px,' + (old.y - y) + 'px)';
        this.play(
          button,
          [
            { transform: origin, offset: 0 },
            { transform: origin, offset: hold },
            { transform: 'translateX(' + dx + 'px)', offset: hold, easing: 'ease-in-out' },
            { transform: 'none' },
          ],
          start + slideDuration,
          { easing: 'linear' },
        );
      }
    }
  }
}
