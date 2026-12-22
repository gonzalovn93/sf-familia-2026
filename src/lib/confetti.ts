/** Fire a confetti burst from a screen point (handled by <Confetti/>). */
export function fireConfetti(x?: number, y?: number, amount = 90): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('sfv-confetti', {
      detail: { x: x ?? window.innerWidth / 2, y: y ?? window.innerHeight / 2, amount },
    }),
  );
}

export function confettiFromElement(el: Element | null, amount?: number): void {
  if (!el) return fireConfetti(undefined, undefined, amount);
  const r = el.getBoundingClientRect();
  fireConfetti(r.left + r.width / 2, r.top + r.height / 2, amount);
}
