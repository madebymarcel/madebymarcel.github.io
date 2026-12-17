import type { Technology } from './technologies';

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

  private play(element: HTMLElement, frames: Keyframe[], duration: number) {
    const animation = element.animate(frames, { duration, easing: 'cubic-bezier(.22,.75,.25,1)' });
    this.running.add(animation);
    animation.onfinish = () => this.running.delete(animation);
    return animation;
  }

  pop(root: HTMLElement, remaining: ReadonlyMap<Technology, number>, finish: () => void): boolean {
    const buttons = root.querySelectorAll<HTMLButtonElement>('details[open] button[data-tech]');
    let last: Animation | undefined;
    for (const button of buttons) {
      if (remaining.has(button.dataset['tech'] as Technology)) continue;
      last = this.play(
        button,
        [
          { transform: 'scale(1)', opacity: 1 },
          { transform: 'scale(1.06)', opacity: 1, offset: 0.35 },
          { transform: 'scale(.25)', opacity: 0 },
        ],
        130,
      );
    }
    if (!last) return false;
    last.addEventListener('finish', finish, { once: true });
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
        this.play(row, [{ height: previous.height + 'px' }, { height: height + 'px' }], 230);
      }
      // Move wrapped neighbours as a block so they enter in reading order.
      const shifts = new Map<number, number>();
      for (const [button, { x, y }] of buttons) {
        const old = previous.buttons.get(button);
        if (!old) {
          this.play(
            button,
            [
              { opacity: 0, transform: 'scale(.8)' },
              { opacity: 1, transform: 'none' },
            ],
            230,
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
            230,
          );
      }
    }
  }
}
