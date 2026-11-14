import { useEffect, useLayoutEffect, useRef } from 'react';

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

let openCount = 0;

/**
 * Accessible dialog behaviour: focuses the first [data-autofocus] (or first
 * focusable) element, traps Tab inside, closes on Escape, locks body scroll,
 * and restores focus to whatever was focused before when it closes.
 */
export function useDialog(open, onClose) {
  const ref = useRef(null);
  const onCloseRef = useRef(onClose);

  useLayoutEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    const node = ref.current;

    const target = node?.querySelector('[data-autofocus]') || node?.querySelector(FOCUSABLE) || node;
    target?.focus({ preventScroll: true });

    openCount += 1;
    document.body.classList.add('no-scroll');

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCloseRef.current?.();
        return;
      }
      if (e.key !== 'Tab' || !node) return;
      const items = Array.from(node.querySelectorAll(FOCUSABLE));
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || !node.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);

    return () => {
      document.removeEventListener('keydown', onKey);
      openCount = Math.max(0, openCount - 1);
      if (openCount === 0) document.body.classList.remove('no-scroll');
      if (previous && typeof previous.focus === 'function' && document.contains(previous) && !previous.disabled) {
        previous.focus({ preventScroll: true });
      }
    };
  }, [open]);

  return ref;
}
