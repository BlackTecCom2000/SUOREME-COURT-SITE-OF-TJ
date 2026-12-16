/**
 * Counted body scroll lock shared by every modal/overlay.
 *
 * The old per-component pattern (save `body.style.overflow`, set 'hidden',
 * restore the saved value on cleanup) races when two lockers overlap: the
 * second one saves 'hidden' and restores it after the first has released,
 * leaving the page permanently unscrollable. Counting acquisitions and
 * restoring the pre-lock value only when the last locker releases removes
 * that whole class of bug.
 */
let lockCount = 0;
let previousOverflow = '';

export const lockBodyScroll = (): (() => void) => {
  if (typeof document === 'undefined') return () => undefined;
  if (lockCount === 0) {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  lockCount += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    lockCount = Math.max(0, lockCount - 1);
    if (lockCount === 0) {
      document.body.style.overflow = previousOverflow;
    }
  };
};
