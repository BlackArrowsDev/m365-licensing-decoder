/**
 * Copy horizontal scroll between paired overflow containers without looping.
 * Setting `scrollLeft` fires `scroll` synchronously in most browsers.
 */
export function createScrollLeftSynchronizer(): (
  source: HTMLElement,
  targets: readonly HTMLElement[],
) => void {
  let locked = false;

  return function sync(
    source: HTMLElement,
    targets: readonly HTMLElement[],
  ): void {
    if (locked) return;
    locked = true;
    try {
      for (const target of targets) {
        if (target.scrollLeft !== source.scrollLeft) {
          target.scrollLeft = source.scrollLeft;
        }
      }
    } finally {
      locked = false;
    }
  };
}
