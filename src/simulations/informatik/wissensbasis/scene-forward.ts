/** Ansicht „Vorwärtsverkettung“: Tierbestimmung, Runde für Runde, mit Begründung. */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, chip, chipGrid, fit, lineHeight, mainColor, okColor, paragraph, text, title, wrap, type View } from './common';
import { ANIMAL_RULES, animalKb, ANIMALS, animalOf, FEATURE_TEXT, FEATURES, formula, ruleLines, sentence, SPECIES, type Feature } from './kb';
import { explain, forward, keyOf, type Derived, type ForwardResult } from './model';
import { drawTile, photos, type ImageKey } from './tiles';

export interface ForwardState {
  tier: string;
  features: readonly Feature[];
  /** Bis zu dieser Runde wird gezeigt (0 = nur Fakten). */
  round: number;
  /** Gewählte Aussage (Schlüssel des Prädikats). */
  why: string;
  blind: boolean;
  hidden: boolean;
}

export const run = (features: readonly string[]): ForwardResult => forward(animalKb(features));

export const derivedOf = (res: ForwardResult): Derived[] => [...res.known.values()].filter((d) => d.rule > 0);

/** Anzahl der Runden, die etwas Neues bringen, plus die letzte ohne Neues. */
export const roundCount = (res: ForwardResult): number => res.rounds.length;

export function speciesFound(res: ForwardResult, upto = res.rounds.length): string[] {
  return derivedOf(res)
    .filter((d) => d.round <= upto && (SPECIES as readonly string[]).includes(d.lit.p))
    .map((d) => d.lit.p);
}

export function forwardMessage(v: Pick<View, 'tr' | 'lang'>, s: ForwardState): string {
  if (s.hidden) return v.tr('hiddenTask');
  const res = run(s.features);
  const at = Math.min(s.round, res.rounds.length);
  if (at === 0) return v.tr('vStart', { n: s.features.length });
  const round = res.rounds[at - 1]!;
  if (!round.added.length) return v.tr('vNothing', { k: at });
  return v.tr('vRound', { k: at, a: round.added.map((k) => formula(res.known.get(k)!.lit, { lang: v.lang, blind: s.blind })).join(', ') });
}

export function verdictText(v: Pick<View, 'tr' | 'lang'>, res: ForwardResult): string {
  const found = speciesFound(res);
  if (!found.length) return v.tr('vUnknown');
  return found.map((p) => sentence({ p, a: ['tier'] }, v.lang)).join('; ');
}

const chosen = (res: ForwardResult, why: string, upto: number): Derived | null => {
  const list = derivedOf(res).filter((d) => d.round <= upto);
  return list.find((d) => d.lit.p === why) ?? list.find((d) => (SPECIES as readonly string[]).includes(d.lit.p)) ?? list[list.length - 1] ?? null;
};

export function drawForward(v: View, r: Rect, s: ForwardState): void {
  const show = { lang: v.lang, blind: s.blind };
  const res = run(s.features);
  const at = s.hidden ? 0 : Math.min(s.round, res.rounds.length);
  const wide = !v.compact;
  const full = r.w - 16;
  title(v, v.tr('vTitle'), r.w, wide ? v.tr('vBlindHint') : '');
  let y = 30;
  // Tiere als Fotokacheln
  const cols = wide ? 6 : 3;
  const cw = (full - (cols - 1) * 6) / cols;
  const low = wide && r.h < 560;
  const ch = wide ? (low ? 66 : 76) : 70;
  ANIMALS.forEach((a, i) => {
    const cell: Rect = { x: 8 + (i % cols) * (cw + 6), y: y + Math.floor(i / cols) * (ch + 6), w: cw, h: ch };
    const on = a.id === s.tier;
    box(v, cell, on ? { fill: withAlpha(mainColor(v), 0.16), stroke: mainColor(v), width: 2.6 } : {});
    drawTile(v, { x: cell.x + 3, y: cell.y + 3, w: cell.w - 6, h: cell.h - 21 }, a.id as ImageKey);
    fit(v, `${on ? '✓ ' : ''}${a.label[v.lang]}`, cell.x + cell.w / 2, cell.y + cell.h - 6, cell.w - 4, { size: 12.5, weight: on ? 700 : 500, align: 'center' });
    v.hit(`tier-${a.id}`, cell, a.label[v.lang]);
  });
  y += Math.ceil(ANIMALS.length / cols) * (ch + 6) + 2;

  const lw = wide ? Math.min(310, full * 0.4) : full;
  let ly = y;
  text(v, v.tr('vFeatures'), 8, ly + 12, { size: 12.5, weight: 700, color: v.th.muted });
  ly += 17;
  ly +=
    chipGrid(
      v,
      8,
      ly,
      lw,
      wide ? 2 : 3,
      low ? 37 : 44,
      FEATURES.map((f) => {
        const on = s.features.includes(f);
        const label = s.blind ? formula({ p: f, a: [] }, show).replace('()', '') : FEATURE_TEXT[f][v.lang];
        return { id: `m-${f}`, label, active: on, o: { mark: on ? '✓' : '', mono: s.blind, aria: v.tr(on ? 'fOn' : 'fOff', { a: FEATURE_TEXT[f][v.lang] }) } };
      }),
      5,
    ) + 8;
  const half = (lw - 6) / 2;
  chip(v, { x: 8, y: ly, w: half, h: low ? 37 : 44 }, v.tr('vBlind'), s.blind, 'blind-1', { mark: s.blind ? '✓' : '' });
  chip(v, { x: 14 + half, y: ly, w: half, h: low ? 37 : 44 }, v.tr('vReset'), false, 'mreset-1');
  ly += 52;

  const rx = wide ? 16 + lw : 8;
  const rw = r.w - rx - 8;
  let ry = wide ? y : ly;
  if (s.hidden) {
    ry += banner(v, rx, ry, rw, { text: v.tr('hiddenTask'), tone: 'info' }) + 6;
    photos(v, rx, ry, rw, r.h - 8, [{ key: s.tier as ImageKey }, { key: 'lupe', caption: 'pLens' }], 200);
    return;
  }
  ry += banner(v, rx, ry, rw, { text: forwardMessage(v, s), tone: at > 0 && res.rounds[at - 1]!.added.length === 0 ? 'ok' : 'info' }) + 6;
  // Runden mit den neuen Aussagen
  let n = 0;
  for (const round of res.rounds) {
    if (round.n > at) continue;
    if (!round.added.length) {
      const later = round.n < res.rounds.length;
      text(v, v.tr('vRoundHead', { k: round.n }), rx, ry + 15, { size: 12.5, weight: 700 });
      fit(v, v.tr(later ? 'vRoundNot' : 'vRoundNone'), rx + (wide ? 76 : 68), ry + 15, rw - (wide ? 76 : 68), { size: 12.5, color: v.th.muted });
      ry += 22;
      continue;
    }
    n++;
    text(v, v.tr('vRoundHead', { k: round.n }), rx, ry + 17, { size: 12.5, weight: 700 });
    let x = rx + (wide ? 76 : 68);
    for (const key of round.added) {
      const d = res.known.get(key)!;
      const label = `${formula(d.lit, show)} ← ${d.rule}`;
      const w = Math.min(rx + rw - (rx + 68), label.length * 7.3 + 14);
      if (x + w > rx + rw) {
        x = rx + (wide ? 76 : 68);
        ry += 27;
      }
      const cell = { x, y: ry, w, h: 24 };
      const on = chosen(res, s.why, at)?.lit.p === d.lit.p;
      box(v, cell, on ? { fill: withAlpha(okColor(v), 0.2), stroke: okColor(v), width: 2.2 } : {});
      fit(v, label, x + 6, ry + 17, w - 8, { size: 12, mono: true });
      v.hit(`w-${d.lit.p}`, cell, v.tr('vWhyAria', { a: sentence(d.lit, v.lang) }));
      x += w + 5;
    }
    ry += 29;
  }
  if (!n && at === 0) ry += paragraph(v, v.tr('vNoRound'), rx, ry, rw, { size: 12.5, color: v.th.muted }) + 4;
  if (at >= res.rounds.length) ry += banner(v, rx, ry, rw, { text: `${v.tr('vResult')} ${s.blind ? speciesFound(res).map((p) => formula({ p, a: ['tier'] }, show)).join(', ') || v.tr('vUnknown') : verdictText(v, res)}`, tone: speciesFound(res).length ? 'ok' : 'no' }) + 6;

  const target = chosen(res, s.why, at);
  if (target) {
    const chain = explain(res.known, keyOf(target.lit)).filter((d) => d.rule > 0);
    text(v, v.tr('vWhy', { a: formula(target.lit, show) }), rx, ry + 13, { size: 13, weight: 700 });
    ry += 19;
    for (const d of chain) {
      const prem = d.from.map((f) => formula(f, show)).join(v.tr('and'));
      ry += paragraph(v, v.tr('vStep', { a: formula(d.lit, show), n: d.rule, b: prem }), rx, ry, rw, { size: 12.5 }) + 2;
    }
    ry += 4;
  }
  // Rechts unten bzw. ganz unten: alle Regeln, die gefeuert haben, hervorgehoben
  const fired = new Set(res.rounds.filter((x) => x.n <= at).flatMap((x) => x.fired));
  const rules = ANIMAL_RULES.map((rule) => ({ rule, s: `${rule.id}: ${ruleLines(rule, show).map((l) => l.trim()).join(' ')}` }));
  const height = rules.reduce((a, x) => a + wrap(v, x.s, rw, { size: 12, mono: true }).length * lineHeight(12), 18);
  const room = r.h - 8 - ry;
  if (room >= height) {
    text(v, v.tr('rulesHead'), rx, ry + 13, { size: 12.5, weight: 700, color: v.th.muted });
    ry += 18;
    for (const x of rules) ry += paragraph(v, x.s, rx, ry, rw, { size: 12, mono: true, weight: fired.has(x.rule.id) ? 700 : 400, color: fired.has(x.rule.id) ? undefined : v.th.muted });
  } else if (wide) photos(v, rx, ry, rw, r.h - 8, [{ key: 'lupe', caption: 'pLens' }, { key: animalOf(s.tier).id as ImageKey }], 160);
  if (wide) photos(v, 8, ly, lw, r.h - 8, [{ key: 'karteikasten', caption: 'pCards' }], 140);
}
