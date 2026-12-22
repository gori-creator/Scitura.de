/** Sätze zu den Schritten (auch für Bildschirmleser). */
import { actionOf, eps, ruleText, stateName, sym, type Lang, type Config, type Pda, type Run, findRule } from './model';

type Tr = (key: string, vars?: Record<string, string | number>) => string;

export function stepText(tr: Tr, c: Config, lang: Lang): string {
  const r = c.used;
  if (!r) return tr('sStart', { q: stateName(c.q) });
  const t = { r: ruleText(r, lang), x: r.X, y: eps(r.push) };
  switch (actionOf(r)) {
    case 'push':
      return tr('sPush', { ...t, x: r.push.slice(0, -1) });
    case 'pop':
      return tr('sPop', t);
    case 'keep':
      return tr('sKeep', t);
    default:
      return tr('sReplace', t);
  }
}

/** Satz zum Ergebnis am Ende eines Laufs. */
export function resultText(tr: Tr, m: Pda, word: string, run: Run, lang: Lang): { text: string; ok: boolean } {
  const c = run.steps[run.steps.length - 1]!;
  if (run.status === 'accept') return { text: tr('rAccept'), ok: true };
  if (run.status === 'limit') return { text: tr('rLimit', { n: run.steps.length - 1 }), ok: false };
  if (run.status === 'reject') return { text: tr('rReject', { q: stateName(c.q) }), ok: false };
  const a = word[c.pos] ?? '';
  return { text: tr('rStuck', { q: stateName(c.q), a: sym(a, lang), x: c.stack[0] ?? '–' }), ok: false };
}

/** Regel, die als Nächstes gilt, oder `null`. */
export const nextRule = (m: Pda, word: string, c: Config) => findRule(m, c.q, word[c.pos] ?? '', c.stack[0] ?? '');
