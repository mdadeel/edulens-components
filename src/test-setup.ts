import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// Shared by every test file (see `test.setupFiles` in vite.config.ts).

// jsdom has no layout, so it does not provide scrolling.
Element.prototype.scrollIntoView = vi.fn();

// jsdom has no screen size, so act like a laptop: no media query matches.
window.matchMedia = vi.fn((query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  addListener: vi.fn(),
  removeListener: vi.fn(),
  dispatchEvent: vi.fn(() => false),
}));

// Vitest globals are off, so Testing Library cannot register this by itself.
afterEach(cleanup);
