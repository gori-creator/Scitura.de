/** Abhängigkeiten bestimmen: vier Antworten je Spalte und die Begründung dazu. */
import { depOf, isBoth, others, type Example } from './data';
import { closure, counterexample } from './rel';

/** `g` ganzer Schlüssel, `a`/`b` nur der erste/zweite Teil, `v` die andere Spalte (`via`). */
export type Pick = 'g' | 'a' | 'b' | 'v';
export const PICKS: readonly Pick[] = ['g', 'a', 'b', 'v'];
/** Bestimmende Spalten zu einer Antwort. Fragt man nach `via` selbst, ist die davon abhängige Spalte gemeint. */
export function sourceOf(e: Example, col: string, p: Pick): string[] {
  if (p === 'g') return [...e.pk];
  if (p === 'a') return [e.pk[0]];
  if (p === 'b') return [e.pk[1]];
  return [col === e.via ? e.deps.find((d) => d.from[0] === e.via && !isBoth(d))!.to : e.via];
}
export function rightPick(e: Example, col: string): Pick {
  const d = depOf(e, col);
  return isBoth(d) ? 'g' : d.from[0] === e.pk[0] ? 'a' : d.from[0] === e.pk[1] ? 'b' : 'v';
}
export type Judge =
  | { k: 'ok' }
  /** Zwei Zeilen widersprechen. */
  | { k: 'data'; rows: [number, number] }
  /** Stimmt, aber ein Teil davon genügt. */
  | { k: 'less' }
  /** Stimmt, aber nur über `via`. */
  | { k: 'via' }
  /** Die Daten widersprechen nicht, die Regel schon. */
  | { k: 'rule' };
export function judge(e: Example, col: string, p: Pick): Judge {
  if (p === rightPick(e, col)) return { k: 'ok' };
  const from = sourceOf(e, col, p);
  const rows = counterexample(e.cols, e.rows, from, col);
  if (rows) return { k: 'data', rows };
  if (!closure(from, e.deps).has(col)) return { k: 'rule' };
  return { k: p === 'g' ? 'less' : 'via' };
}
/** Antworten aus dem Link, `-` heißt offen. */
export const readPicks = (e: Example, raw: string): (Pick | null)[] => others(e).map((_, i) => PICKS.find((p) => p === raw[i]) ?? null);
export const writePicks = (p: readonly (Pick | null)[]): string =>
  p
    .map((x) => x ?? '-')
    .join('')
    .replace(/-+$/, '');
export const allPicked = (e: Example, picks: readonly (Pick | null)[]): boolean => others(e).every((c, i) => picks[i] === rightPick(e, c));
