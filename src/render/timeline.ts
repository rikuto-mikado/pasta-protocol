import type { Recipe, Step } from '../types.ts';

export interface TimelineStep extends Step {
  /** Generated from the recipe's `cook` time rather than authored. */
  auto?: true;
}

/** Minutes before draining at which the pasta goes in: drained 1 min before the package time. */
export const dropAt = (r: Recipe): number => r.cook - 1;

/**
 * The timeline as printed: authored steps plus — unless the recipe places the pasta itself —
 * a "pasta in" step at T-(cook-1)m, so every countdown lines up with the shape's cooking time.
 */
export function fullTimeline(r: Recipe): TimelineStep[] {
  const steps: TimelineStep[] = [...r.timeline];
  if (steps.some((s) => s.pasta)) return steps;
  const t = dropAt(r);
  const drop: TimelineStep = {
    t,
    pasta: true,
    auto: true,
    do: {
      ja: `パスタを投入（表示${r.cook}分）`,
      en: `Pasta into the boil (${r.cook}-min pack)`,
    },
  };
  const at = steps.findIndex((s) => typeof s.t === 'number' && s.t <= t);
  steps.splice(at === -1 ? steps.length : at, 0, drop);
  return steps;
}
