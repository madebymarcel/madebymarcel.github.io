import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ThemeService } from './theme.service';

describe('Theme preference', () => {
  const key = 'madebymarcel-theme';
  afterEach(() => {
    localStorage.removeItem(key);
    vi.unstubAllGlobals();
  });

  function setup(dark: boolean) {
    const media = Object.assign(new EventTarget(), { matches: dark });
    vi.stubGlobal('matchMedia', () => media);
    return { theme: TestBed.inject(ThemeService), media };
  }

  it('uses the system preference when a stored choice is invalid', () => {
    localStorage.setItem(key, 'unknown');
    const { theme, media } = setup(true);
    expect(theme.mode()).toBe('dark');
    media.dispatchEvent(Object.assign(new Event('change'), { matches: false }));
    expect(theme.mode()).toBe('light');
  });

  it('prioritises a saved choice and persists a new manual choice', () => {
    localStorage.setItem(key, 'light');
    const { theme, media } = setup(true);
    expect(theme.mode()).toBe('light');
    theme.toggle();
    media.dispatchEvent(Object.assign(new Event('change'), { matches: false }));
    expect(theme.mode()).toBe('dark');
    expect(localStorage.getItem(key)).toBe('dark');
  });
});
