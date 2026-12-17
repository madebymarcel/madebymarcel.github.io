export function stagger(index: number, count: number) {
  return index * Math.min(45, 320 / Math.max(1, count - 1));
}

type Slot = { x: number; y: number; width: number };
export type Slide = Slot & {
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

export function clearAt(slot: Slot, slide: Slide) {
  if (slot.y !== slide.y) return 0;
  const distance = slide.to - slide.x;
  // Wait for the trailing edge, with a pixel for rounded layout coordinates.
  const edge = distance > 0 ? slot.x + slot.width + 1 : slot.x - slide.width - 1;
  const fraction = (edge - slide.x) / distance;
  if (fraction <= 0 || fraction > 1) return 0;
  return slide.start + (slide.end - slide.start) * elapsed(fraction, slide.easing);
}
