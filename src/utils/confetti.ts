import confetti from 'canvas-confetti';

const GRADE_FIVE_COLORS = [
  '#10b981', // emerald
  '#0f766e', // teal
  '#f59e0b', // amber
  '#fbbf24', // gold
  '#6366f1', // indigo
  '#ec4899', // rose
];

/**
 * Fires a celebratory multi-burst confetti animation when a student earns Grade 5 (A / A'lo).
 * Returns a cleanup function that cancels scheduled bursts on unmount or session reset.
 */
export function triggerGradeFiveConfetti(): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return () => {};
  }

  const timers: number[] = [];

  const fireSafe = (options: confetti.Options) => {
    try {
      void confetti({
        disableForReducedMotion: true,
        zIndex: 1200,
        colors: GRADE_FIVE_COLORS,
        ...options,
      });
    } catch {
      // Ignore canvas rendering issues in headless or restricted environments
    }
  };

  // Immediate center celebratory burst
  fireSafe({
    particleCount: 85,
    spread: 75,
    startVelocity: 42,
    origin: { x: 0.5, y: 0.6 },
  });

  // Side cannons shortly after
  timers.push(
    window.setTimeout(() => {
      fireSafe({
        particleCount: 45,
        angle: 60,
        spread: 58,
        startVelocity: 48,
        origin: { x: 0.06, y: 0.68 },
      });
      fireSafe({
        particleCount: 45,
        angle: 120,
        spread: 58,
        startVelocity: 48,
        origin: { x: 0.94, y: 0.68 },
      });
    }, 220)
  );

  // Final golden flourish
  timers.push(
    window.setTimeout(() => {
      fireSafe({
        particleCount: 55,
        spread: 95,
        scalar: 1.1,
        ticks: 220,
        origin: { x: 0.5, y: 0.52 },
      });
    }, 520)
  );

  return () => {
    timers.forEach((id) => window.clearTimeout(id));
    try {
      confetti.reset();
    } catch {
      // Ignore cleanup errors
    }
  };
}
