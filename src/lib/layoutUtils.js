/**
 * Shared responsive grid helpers so public cards, stats, and metrics
 * always align cleanly regardless of whether Admin CMS has 1, 2, 3, or more items.
 *
 * All returned strings are static Tailwind class literals so Tailwind v4 JIT
 * always discovers and compiles every utility class.
 */
export function getAdaptiveCardGridClass(count, { maxCols = 3 } = {}) {
  if (count <= 1) {
    return 'grid grid-cols-1 max-w-xl mx-auto';
  }
  if (count === 2) {
    return 'grid grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto';
  }
  if (maxCols >= 4 && count === 4) {
    return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';
  }
  return 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
}

export function getAdaptiveMetricGridClass(count) {
  if (count <= 1) {
    return 'grid grid-cols-1 max-w-xs mx-auto';
  }
  if (count === 2) {
    return 'grid grid-cols-1 sm:grid-cols-2 max-w-xl mx-auto';
  }
  if (count === 3) {
    return 'grid grid-cols-1 sm:grid-cols-3 max-w-4xl mx-auto';
  }
  return 'grid grid-cols-2 lg:grid-cols-4';
}
