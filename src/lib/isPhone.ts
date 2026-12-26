/** True below 768px, the same width where the CSS switches to the phone layout. */
export function isPhone(): boolean {
  return window.matchMedia('(width < 48rem)').matches;
}
