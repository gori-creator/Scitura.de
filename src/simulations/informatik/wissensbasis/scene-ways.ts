/** Ansicht „Vorwärts oder rückwärts“: dieselbe Frage auf beiden Wegen, geprüfte Regeln gezählt. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { accentColor, banner, box, chipGrid, fit, mainColor, paragraph, text, title, type View } from './common';
import { animalKb, animalOf, familyKb, formula, question, sentence, SPECIES, THING } from './kb';
import { backward, forward, lit, type Kb, type Literal } from './model';
import { photos, type ImageKey } from './tiles';

export const WAYS = ['pin', 'welches', 'frosch', 'vor', 'gross'] as const;
export type Way = (typeof WAYS)[number];

export interface WaysState {
  way: Way;
  tier: string;
  hidden: boolean;
}

export interface Compare {
  goals: Literal[];
  kb: Kb;
  /** Tier, dessen Merkmale die Fakten sind (`null` bei der Familie). */
  animal: string | null;
  forward: ReturnType<typeof forward>;
  /** Rückwärts: je Ziel die geprüften Regeln und ob es bewiesen wurde. */
  tries: { goal: Literal; checked: number; ok: boolean }[];
  checkedForward: number;
  checkedBackward: number;
  answer: Literal | null;
}

export function compare(way: Way, tier: string): Compare {
  const animal = way === 'pin' || way === 'frosch' ? 'pinguin' : way === 'welches' ? tier : null;
  const kb = animal ? animalKb(animalOf(animal).features) : familyKb();
  const goals =
    way === 'pin' ? [lit('pinguin', THING)] : way === 'frosch' ? [lit('frosch', THING)] : way === 'welches' ? SPECIES.map((p) => lit(p, THING)) : way === 'vor' ? [lit('vorfahre', 'anna', 'greta')] : [lit('grosselternteil', 'anna', 'felix')];
  const f = forward(kb, goals);
  const tries: Compare['tries'] = [];
  let answer: Literal | null = null;
  for (const goal of goals) {
    const res = backward(kb, goal, { first: true });
    tries.push({ goal, checked: res.checked, ok: res.solutions.length > 0 });
    if (res.solutions.length) {
      answer = goal;
      break;
    }
  }
  return { goals, kb, animal, forward: f, tries, checkedForward: f.checked, checkedBackward: tries.reduce((a, t) => a + t.checked, 0), answer };
}

export function waysMessage(v: Pick<View, 'tr'>, s: WaysState): string {
  if (s.hidden) return v.tr('hiddenTask');
  const c = compare(s.way, s.tier);
  return v.tr('wResult', { f: c.checkedForward, b: c.checkedBackward });
}

function bars(v: View, r: Rect, c: Compare): number {
  const max = Math.max(c.checkedForward, c.checkedBackward, 1);
  const rows: [string, number, string][] = [
    [v.tr('wForward'), c.checkedForward, mainColor(v)],
    [v.tr('wBackward'), c.checkedBackward, accentColor(v)],
  ];
  let y = r.y;
  for (const [label, n, col] of rows) {
    text(v, label, r.x, y + 13, { size: 12.5, weight: 600 });
    const bw = Math.max(3, ((r.w - 52) * n) / max);
    const g = v.g;
    g.save();
    roundRect(g, r.x, y + 18, bw, 18, 5);
    g.fillStyle = withAlpha(col, 0.75);
    g.fill();
    g.restore();
    text(v, v.fmt.num(n), r.x + bw + 8, y + 32, { size: 14, weight: 700 });
    y += 44;
  }
  return y - r.y;
}

export function drawWays(v: View, r: Rect, s: WaysState): void {
  const wide = !v.compact;
  const full = r.w - 16;
  const show = { lang: v.lang };
  title(v, v.tr('wTitle'), r.w);
  let y = 30;
  y += chipGrid(v, 8, y, full, wide ? 5 : 2, 44, WAYS.map((w) => ({ id: `fr-${w}`, label: v.tr(`way_${w}`), active: w === s.way }))) + 8;
  const c = compare(s.way, s.tier);
  const goalText = s.way === 'welches' ? v.tr('wWhich') : question(c.goals[0]!, v.lang);
  y += paragraph(v, goalText, 8, y, full, { size: 14, weight: 700 }) + 2;
  if (c.animal) y += paragraph(v, v.tr('wFacts', { a: c.kb.facts.map((f) => formula(f, show)).join(', ') }), 8, y, full, { size: 12, color: v.th.muted }) + 6;
  else y += paragraph(v, v.tr('wFamily'), 8, y, full, { size: 12, color: v.th.muted }) + 6;
  if (s.hidden) {
    y += banner(v, 8, y, full, { text: v.tr('hiddenTask'), tone: 'info' }) + 6;
    photos(v, 8, y, full, r.h - 8, [{ key: 'puzzle', caption: 'pPuzzle' }], 220);
    return;
  }
  y += bars(v, { x: 8, y, w: full, h: 90 }, c) + 4;
  const half = wide ? (full - 10) / 2 : full;
  const column = (x: number, top: number, head: string, rows: readonly string[], foot: string, col: string): number => {
    let h = 28;
    for (const row of rows) h += paragraphSize(v, row, half - 20);
    h += paragraphSize(v, foot, half - 20) + 8;
    box(v, { x, y: top, w: half, h }, { stroke: withAlpha(col, 0.8), width: 1.6 });
    fit(v, head, x + 10, top + 19, half - 20, { size: 13.5, weight: 700 });
    let cy = top + 26;
    for (const row of rows) cy += paragraph(v, row, x + 10, cy, half - 20, { size: 12.5 });
    paragraph(v, foot, x + 10, cy + 4, half - 20, { size: 12.5, weight: 700 });
    return h;
  };
  const fRows = c.forward.rounds.map((round) =>
    v.tr('wRoundRow', { k: round.n, n: round.checked, a: round.added.length > 4 ? v.tr('wMany', { n: round.added.length }) : round.added.length ? round.added.map((k) => formula(c.forward.known.get(k)!.lit, show)).join(', ') : v.tr('wNothing') }),
  );
  const bRows = c.tries.map((t) => v.tr('wTryRow', { a: formula(t.goal, show), n: t.checked, r: v.tr(t.ok ? 'wProved' : 'wFailed') }));
  const conclusion = c.answer ? sentence(c.answer, v.lang) : v.tr('wNo');
  const h1 = column(8, y, v.tr('wForwardHead'), fRows, v.tr('wSum', { n: c.checkedForward }), mainColor(v));
  const h2 = column(wide ? 18 + half : 8, wide ? y : y + h1 + 8, v.tr('wBackwardHead'), bRows, v.tr('wSum', { n: c.checkedBackward }), accentColor(v));
  y += (wide ? Math.max(h1, h2) : h1 + h2 + 8) + 8;
  y += banner(v, 8, y, full, { text: `${v.tr('answer')} ${conclusion}. ${v.tr(`why_${s.way}`)}`, tone: c.answer ? 'ok' : 'no' }) + 8;
  photos(v, 8, y, full, r.h - 8, [{ key: 'puzzle', caption: 'pPuzzle' }, { key: (c.animal ?? 'karteikasten') as ImageKey }, { key: 'lupe', caption: 'pLens' }], 170);
}

function paragraphSize(v: View, s: string, w: number): number {
  v.g.save();
  v.g.globalAlpha = 0;
  const h = paragraph(v, s, -5000, -5000, w, { size: 12.5 });
  v.g.restore();
  return h;
}
