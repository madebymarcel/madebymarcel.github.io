import { clearAt, stagger, type Slide } from './badge-timing';

describe('Badge timing', () => {
  it('starts the first badge immediately and preserves reading order for short and long rows', () => {
    for (const count of [1, 4, 100]) {
      expect(stagger(0, count)).toBe(0);
      for (let i = 1; i < count; i++)
        expect(stagger(i, count)).toBeGreaterThan(stagger(i - 1, count));
    }
  });

  const slide: Slide = {
    x: 0,
    y: 0,
    width: 18,
    to: 100,
    start: 10,
    end: 210,
    easing: 'ease-in-out',
  };
  const slot = { x: 31, y: 0, width: 18 };
  it('waits for the trailing edge in either direction', () => {
    const midpoint = (slide.start + slide.end) / 2;
    expect(clearAt(slot, slide)).toBeCloseTo(midpoint, 0);
    expect(clearAt({ ...slot, x: 69 }, { ...slide, x: 100, to: 0 })).toBeCloseTo(midpoint, 0);
  });
  it('accounts for acceleration when a badge wraps', () => {
    const normal = clearAt(slot, slide);
    expect(clearAt(slot, { ...slide, easing: 'ease-in' })).toBeGreaterThan(normal);
    expect(clearAt(slot, { ...slide, easing: 'ease-out' })).toBeLessThan(normal);
  });
  it('ignores other rows and slots outside the slide path', () => {
    expect(clearAt({ ...slot, y: 40 }, slide)).toBe(0);
    expect(clearAt({ ...slot, x: 130 }, slide)).toBe(0);
    expect(clearAt({ ...slot, x: -60 }, slide)).toBe(0);
  });
});
