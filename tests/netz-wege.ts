/** Hilfe für Tests: Wege im Netz durch Ausprobieren finden. */
import type { NetGraph } from '../src/sim-core/info';

/** Kleinste Summe über alle Wege ohne Wiederholung (unabhängig vom Verfahren im Kern). */
export function bruteRoute(g: NetGraph, from: string, to: string, off: ReadonlySet<string>): number | null {
  let best: number | null = null;
  const walk = (at: string, seen: string[], sum: number) => {
    if (at === to) {
      if (best === null || sum < best) best = sum;
      return;
    }
    for (const e of g.edges) {
      const next = e.a === at ? e.b : e.b === at ? e.a : null;
      if (next && !seen.includes(next) && !off.has(next)) walk(next, [...seen, next], sum + e.ms);
    }
  };
  if (!off.has(from) && !off.has(to)) walk(from, [from], 0);
  return best;
}
