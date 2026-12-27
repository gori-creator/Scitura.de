/** Ansicht „Grenzen“: geschlossene Welt, Ausnahme, Endlosschleife, falsche Regel, Regeln gegen Lernen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { badColor, banner, box, chip, chipGrid, fit, okColor, paragraph, text, title, type View } from './common';
import { animalKb, animalOf, familyKb, formula, orderedRules, ruleLines, sentence, SIMPLE_FLY, ANIMAL_RULES, EXCEPTION_RULE, WRONG_RULE, THING, type Order } from './kb';
import { backward, forward, keyOf, lit, type BackwardResult, type Literal, type Rule } from './model';
import { drawTrace, stepText } from './trace';
import { drawTile, photos, type ImageKey } from './tiles';

export const LIMITS = ['welt', 'ausnahme', 'schleife', 'mehr', 'gelernt'] as const;
export type Limit = (typeof LIMITS)[number];

export interface LimitState {
  gr: Limit;
  gx: number;
  added: boolean;
  exception: boolean;
  order: Order;
  depth: number;
  at: number;
  hidden: boolean;
}

/* ---------------- Geschlossene Welt ---------------- */

export interface WorldCase {
  goal: Literal;
  animal: string | null;
  /** Was in der Wirklichkeit gilt: ja, nein oder unbekannt. */
  reality: 'yes' | 'no' | 'unknown';
  /** Aussage, die man ergänzen kann. */
  extra: Literal | null;
}
export const WORLD: readonly WorldCase[] = [
  { goal: lit('fliegt', THING), animal: 'fledermaus', reality: 'yes', extra: lit('fliegt', THING) },
  { goal: lit('legt_eier', THING), animal: 'hund', reality: 'no', extra: null },
  { goal: lit('elternteil', 'david', 'greta'), animal: null, reality: 'unknown', extra: lit('elternteil', 'david', 'greta') },
];
export const worldCase = (n: number): WorldCase => WORLD[n - 1] ?? WORLD[0]!;

export function provable(c: WorldCase, added: boolean): boolean {
  const base = c.animal ? animalKb(animalOf(c.animal).features) : familyKb();
  const kb = added && c.extra ? { ...base, facts: [...base.facts, c.extra] } : base;
  return backward(kb, c.goal, { first: true }).solutions.length > 0;
}

/* ---------------- Ausnahme und falsche Regel ---------------- */

export function flies(animal: string, exception: boolean): boolean {
  return forward(animalKb(animalOf(animal).features, { exception })).known.has(keyOf(lit('fliegt', THING)));
}

export function frogFacts(wrong: boolean): string[] {
  const res = forward(animalKb(animalOf('frosch').features, { wrong }));
  return [...res.known.values()].filter((d) => d.rule > 0).map((d) => d.lit.p);
}

/* ---------------- Schleife ---------------- */

const loopCache = new Map<string, BackwardResult>();
export const LOOP_GOAL = lit('vorfahre', 'anna', 'X');
export function loopResult(order: Order, depth: number): BackwardResult {
  const key = `${order}-${depth}`;
  let r = loopCache.get(key);
  if (!r) loopCache.set(key, (r = backward(familyKb('', orderedRules(order)), LOOP_GOAL, { maxDepth: depth })));
  return r;
}

export function limitMessage(v: Pick<View, 'tr' | 'lang' | 'fmt'>, s: LimitState): string {
  if (s.gr === 'gelernt') return v.tr('gLearnMsg');
  if (s.hidden) return v.tr('hiddenTask');
  if (s.gr === 'welt') return v.tr(provable(worldCase(s.gx), s.added) ? 'gYes' : 'gNotProvable', { a: formula(worldCase(s.gx).goal, { lang: v.lang }) });
  if (s.gr === 'ausnahme') return v.tr(flies('pinguin', s.exception) ? 'gPenguinFlies' : 'gPenguinNot');
  if (s.gr === 'mehr') return v.tr(frogFacts(s.added).includes('fliegt') ? 'gFrogFlies' : 'gFrogNot');
  const res = loopResult(s.order, s.depth);
  return `${v.tr('stepOf', { k: s.at + 1, n: res.steps.length })} ${stepText(v as View, res, s.at, { lang: v.lang })}`;
}

export function limitResult(v: Pick<View, 'tr' | 'lang'>, s: LimitState): string | null {
  if (s.gr === 'welt') return v.tr(provable(worldCase(s.gx), s.added) ? 'aYes' : 'aNo');
  if (s.gr === 'ausnahme') return v.tr('gFlyBoth', { p: v.tr(flies('pinguin', s.exception) ? 'aYes' : 'aNo'), q: v.tr(flies('papagei', s.exception) ? 'aYes' : 'aNo') });
  if (s.gr === 'mehr') return v.tr('gDerived', { n: frogFacts(s.added).length });
  if (s.gr === 'schleife') return v.tr('gCuts', { n: loopResult(s.order, s.depth).cuts });
  return null;
}

/* ---------------- Zeichnen ---------------- */

function ruleBox(v: View, x: number, y: number, w: number, rule: Rule, mark: 'none' | 'bad' | 'good' = 'none'): number {
  const lines = ruleLines(rule, { lang: v.lang });
  const h = lines.length * 17 + 12;
  box(v, { x, y, w, h }, mark === 'none' ? {} : { stroke: mark === 'bad' ? badColor(v) : okColor(v), width: 2.2 });
  if (rule.id <= 4) text(v, String(rule.id), x + w - 10, y + 19, { size: 13, weight: 700, color: v.th.muted, align: 'right' });
  lines.forEach((l, i) => fit(v, l.trim(), x + (l.startsWith('  ') ? 26 : 10), y + 19 + i * 17, w - 36, { size: 12.5, mono: true }));
  return h;
}

/** Frage, Antwort der Wissensbasis und Wirklichkeit als drei Karten. */
function answerCards(v: View, x: number, y: number, w: number, list: readonly [string, string, 'ok' | 'no' | 'info'][]): number {
  const wide = w > 520;
  const cw = wide ? (w - 16) / 3 : w;
  let h = 0;
  list.forEach(([head, body, tone], i) => {
    const col = tone === 'ok' ? okColor(v) : tone === 'no' ? badColor(v) : v.th.series[0]!;
    const rect: Rect = { x: wide ? x + i * (cw + 8) : x, y: wide ? y : y + h, w: cw, h: wide ? 86 : 66 };
    box(v, rect, { fill: withAlpha(col, v.th.dark ? 0.2 : 0.1), stroke: col, width: 1.6 });
    text(v, head, rect.x + 10, rect.y + 17, { size: 12, color: v.th.muted, weight: 700 });
    paragraph(v, body, rect.x + 10, rect.y + 23, cw - 20, { size: 13.5, weight: 700 });
    if (!wide) h += rect.h + 6;
  });
  return wide ? 94 : h;
}

function animalCard(v: View, r: Rect, animal: string, flying: boolean, real: boolean): void {
  const right = flying === real;
  const col = right ? okColor(v) : badColor(v);
  box(v, r, { stroke: col, width: 2 });
  drawTile(v, { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 66 }, animal as ImageKey);
  fit(v, animalOf(animal).label[v.lang], r.x + r.w / 2, r.y + r.h - 42, r.w - 8, { size: 14, weight: 700, align: 'center' });
  fit(v, v.tr(flying ? 'gKbYes' : 'gKbNo'), r.x + r.w / 2, r.y + r.h - 25, r.w - 8, { size: 12.5, align: 'center' });
  fit(v, `${right ? '✓' : '✗'} ${v.tr(right ? 'gRight' : 'gWrong')}`, r.x + r.w / 2, r.y + r.h - 8, r.w - 8, { size: 12.5, weight: 700, color: col, align: 'center' });
}

export function drawLimits(v: View, r: Rect, s: LimitState): void {
  const wide = !v.compact;
  const full = r.w - 16;
  const bottom = r.h - 8;
  title(v, v.tr('gTitle'), r.w);
  let y = 30;
  y += chipGrid(v, 8, y, full, wide ? 5 : 2, 44, LIMITS.map((g) => ({ id: `gr-${g}`, label: v.tr(`gr_${g}`), active: g === s.gr }))) + 8;

  if (s.gr === 'welt') {
    const c = worldCase(s.gx);
    y += chipGrid(v, 8, y, full, 3, 44, WORLD.map((_, i) => ({ id: `gx-${i + 1}`, label: v.tr(`gx${i + 1}`), active: s.gx === i + 1 }))) + 8;
    y += paragraph(v, v.tr(`gStory${s.gx}`), 8, y, full, { size: 13.5 }) + 8;
    if (s.hidden) {
      y += banner(v, 8, y, full, { text: v.tr('hiddenTask'), tone: 'info' }) + 8;
      photos(v, 8, y, full, bottom, [{ key: (c.animal ?? 'karteikasten') as ImageKey }, { key: 'regal' }], 240);
      return;
    }
    const yes = provable(c, s.added);
    y += answerCards(v, 8, y, full, [
      [v.tr('gAsk'), `?-\u00a0${formula(c.goal, { lang: v.lang })}.`, 'info'],
      [v.tr('gKb'), v.tr(yes ? 'gYesShort' : 'gNoShort'), yes ? 'ok' : 'no'],
      [v.tr('gReal'), v.tr(`real_${c.reality}`), c.reality === 'yes' ? 'ok' : c.reality === 'no' ? 'no' : 'info'],
    ]);
    if (c.extra) {
      chip(v, { x: 8, y, w: full, h: 44 }, v.tr('gAdd', { a: formula(c.extra, { lang: v.lang }) }), s.added, `add-${s.added ? 0 : 1}`, { mark: s.added ? '✓' : '+' });
      y += 52;
    }
    y += banner(v, 8, y, full, { text: v.tr(s.added && c.extra ? 'gTruthAdded' : `gTruth${s.gx}`), tone: 'info' }) + 8;
    photos(v, 8, y, full, bottom, [{ key: (c.animal ?? 'karteikasten') as ImageKey }, { key: 'regal', caption: 'pShelfClosed' }], 220);
  } else if (s.gr === 'ausnahme') {
    y += paragraph(v, v.tr(s.hidden ? 'gExAsk' : 'gExIntro'), 8, y, full, { size: 13.5 }) + 8;
    chip(v, { x: 8, y, w: full, h: 44 }, v.tr('gExToggle'), s.exception, `ex-${s.exception ? 0 : 1}`, { mark: s.exception ? '✓' : '✗' });
    y += 52;
    const rule = s.exception ? ANIMAL_RULES.find((x) => x.id === EXCEPTION_RULE)! : SIMPLE_FLY;
    y += ruleBox(v, 8, y, full, rule, s.hidden ? 'none' : s.exception ? 'good' : 'bad') + 8;
    if (s.hidden) {
      y += banner(v, 8, y, full, { text: v.tr('hiddenTask'), tone: 'info' }) + 8;
      photos(v, 8, y, full, bottom, [{ key: 'pinguin' }, { key: 'papagei' }], 240);
      return;
    }
    const half = (full - 8) / 2;
    const h = Math.min(wide ? 210 : 220, bottom - y - 70);
    animalCard(v, { x: 8, y, w: half, h }, 'pinguin', flies('pinguin', s.exception), false);
    animalCard(v, { x: 16 + half, y, w: half, h }, 'papagei', flies('papagei', s.exception), true);
    y += h + 8;
    y += banner(v, 8, y, full, { text: v.tr(s.exception ? 'gExOn' : 'gExOff'), tone: s.exception ? 'ok' : 'no' }) + 8;
    photos(v, 8, y, full, bottom, [{ key: 'lupe', caption: 'pLens' }, { key: 'karteikasten', caption: 'pCards' }], 150);
  } else if (s.gr === 'mehr') {
    y += paragraph(v, v.tr('gMoreIntro'), 8, y, full, { size: 13.5 }) + 8;
    chip(v, { x: 8, y, w: full, h: 44 }, v.tr('gMoreToggle'), s.added, `add-${s.added ? 0 : 1}`, { mark: s.added ? '✓' : '+' });
    y += 52;
    y += ruleBox(v, 8, y, full, WRONG_RULE, s.added && !s.hidden ? 'bad' : 'none') + 8;
    y += paragraph(v, v.tr('gRuleCount', { n: ANIMAL_RULES.length + (s.added ? 1 : 0) }), 8, y, full, { size: 12.5, color: v.th.muted }) + 6;
    if (s.hidden) {
      y += banner(v, 8, y, full, { text: v.tr('hiddenTask'), tone: 'info' }) + 8;
      photos(v, 8, y, full, bottom, [{ key: 'frosch' }], 240);
      return;
    }
    const list = frogFacts(s.added).map((p) => sentence({ p, a: [THING] }, v.lang));
    const lw = wide ? full * 0.55 : full;
    const top = y;
    text(v, v.tr('gFrogConcl'), 8, y + 13, { size: 13, weight: 700 });
    y += 19;
    for (const l of list) y += paragraph(v, `• ${l}`, 8, y, lw, { size: 13 });
    y += 6;
    y += banner(v, 8, y, lw, { text: v.tr(s.added ? 'gMoreOn' : 'gMoreOff'), tone: s.added ? 'no' : 'ok' }) + 8;
    if (wide) photos(v, 16 + lw, top, full - lw - 8, bottom, [{ key: 'frosch' }], 260);
    else photos(v, 8, y, full, bottom, [{ key: 'frosch' }], 180);
  } else if (s.gr === 'schleife') {
    const low = wide && r.h < 560;
    y += chipGrid(v, 8, y, full, 3, low ? 34 : 44, (['gut', 'rek', 'links'] as const).map((o) => ({ id: `ro-${o}`, label: v.tr(`ro_${o}`), active: s.order === o }))) + 8;
    const lw = wide ? Math.min(300, full * 0.4) : full;
    const top = y;
    const rules = orderedRules(s.order);
    for (const rule of rules) y += ruleBox(v, 8, y, lw, rule, !s.hidden && s.order === 'links' && rule === rules[0] ? 'bad' : 'none') + 5;
    // Die Anfrage steht auch als Wurzel im Suchbaum
    if (!low) y += paragraph(v, `?-\u00a0${formula(LOOP_GOAL, { lang: v.lang })}.`, 8, y, lw, { size: 13, mono: true, weight: 700 }) + 4;
    const res = loopResult(s.order, s.depth);
    const bw = 48;
    chip(v, { x: 8, y, w: bw, h: low ? 36 : 44 }, '−', false, `tg-${Math.max(3, s.depth - 1)}`, { aria: v.tr('gLess') });
    fit(v, v.tr('gDepth', { n: s.depth }), 8 + lw / 2, y + (low ? 23 : 27), lw - 2 * bw - 12, { size: 13, weight: 700, align: 'center' });
    chip(v, { x: 8 + lw - bw, y, w: bw, h: low ? 36 : 44 }, '+', false, `tg-${Math.min(12, s.depth + 1)}`, { aria: v.tr('gMore') });
    y += low ? 43 : 52;
    if (s.hidden) {
      y += banner(v, 8, y, lw, { text: v.tr('hiddenTask'), tone: 'info' }) + 8;
      if (wide) photos(v, 16 + lw, top, full - lw - 8, bottom, [{ key: 'puzzle' }], 260);
      else photos(v, 8, y, full, bottom, [{ key: 'puzzle' }], 180);
      return;
    }
    const step = res.steps[s.at]!;
    y += banner(v, 8, y, lw, { text: `${v.tr('stepOf', { k: s.at + 1, n: res.steps.length })} ${stepText(v, res, s.at, { lang: v.lang })}`, tone: step.type === 'cut' || step.type === 'fail' ? 'no' : 'info' }) + 6;
    const order = res.solutions.map((x) => formula({ p: '', a: [x.a[1]!] }, { lang: v.lang }).replace(/^\((.*)\)$/, '$1')).join(', ');
    y += paragraph(v, v.tr('gOrderList', { a: order }), 8, y, lw, { size: 12.5, weight: 600 }) + 4;
    y += banner(v, 8, y, lw, { text: v.tr(res.cuts ? 'gCutText' : 'gNoCut', { n: res.cuts, d: s.depth, k: res.checked }), tone: res.cuts ? 'no' : 'ok' }) + 6;
    if (wide) {
      photos(v, 8, y, lw, bottom, [{ key: 'puzzle' }], 130);
      drawTrace(v, { x: 16 + lw, y: top, w: full - lw - 8, h: bottom - top }, res, s.at, { lang: v.lang });
    } else drawTrace(v, { x: 8, y, w: full, h: Math.max(150, bottom - y) }, res, s.at, { lang: v.lang });
  } else {
    const rows = ['src', 'why', 'new', 'err', 'care'];
    const headW = wide ? 130 : 0;
    const colW = (full - headW - (wide ? 16 : 8)) / 2;
    const x1 = 8 + headW + (wide ? 8 : 0);
    const x2 = x1 + colW + 8;
    text(v, v.tr('gRules'), x1 + 8, y + 14, { size: 13.5, weight: 700 });
    text(v, v.tr('gLearned'), x2 + 8, y + 14, { size: 13.5, weight: 700 });
    y += 20;
    for (const k of rows) {
      if (!wide) {
        text(v, v.tr(`cmp_${k}`), 8, y + 12, { size: 12, weight: 700, color: v.th.muted });
        y += 17;
      }
      const h = Math.max(size(v, v.tr(`cmp_${k}_r`), colW - 16), size(v, v.tr(`cmp_${k}_l`), colW - 16), wide ? size(v, v.tr(`cmp_${k}`), headW - 8) : 0) + 10;
      if (wide) paragraph(v, v.tr(`cmp_${k}`), 8, y + 5, headW - 8, { size: 12.5, weight: 700 });
      box(v, { x: x1, y, w: colW, h });
      box(v, { x: x2, y, w: colW, h });
      paragraph(v, v.tr(`cmp_${k}_r`), x1 + 8, y + 5, colW - 16, { size: 12.5 });
      paragraph(v, v.tr(`cmp_${k}_l`), x2 + 8, y + 5, colW - 16, { size: 12.5 });
      y += h + 5;
    }
    y += 4;
    y += banner(v, 8, y, full, { text: v.tr('gLearnMsg'), tone: 'info' }) + 8;
    photos(v, 8, y, full, bottom, [{ key: 'arztkoffer', caption: 'pDoctor' }, { key: 'laptop', caption: 'pLaptop' }, { key: 'karteikasten', caption: 'pCards' }], 160);
  }
}

function size(v: View, s: string, w: number): number {
  v.g.save();
  v.g.globalAlpha = 0;
  const h = paragraph(v, s, -5000, -5000, w, { size: 12.5 });
  v.g.restore();
  return h;
}
