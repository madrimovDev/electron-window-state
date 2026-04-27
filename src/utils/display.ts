import type { WindowBounds } from '../types';

/**
 * Rectangle used for display intersection checking
 */
interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Check if two rectangles overlap by at least `minOverlap` pixels in each axis.
 */
function overlaps(a: Rect, b: Rect, minOverlap = 50): boolean {
  const overlapX = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
  const overlapY = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
  return overlapX >= minOverlap && overlapY >= minOverlap;
}

/**
 * Check if saved bounds are visible on any of the current displays.
 * Returns false if the window would appear off-screen (e.g. after disconnecting a monitor).
 */
export function isVisibleOnDisplays(bounds: WindowBounds): boolean {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { screen } = require('electron') as typeof import('electron');
    const displays = screen.getAllDisplays();
    return displays.some((display) => overlaps(bounds, display.bounds));
  } catch {
    return true; // in non-Electron env (tests), assume visible
  }
}
