/** Ansicht „Anfrage“: Frage stellen, Suchbaum mit Rückverfolgung Schritt für Schritt. */
import type { Rect } from '../../../sim-core';
import { banner, chip, chipGrid, fit, paragraph, text, title, type View } from './common';
import { familyKb, FAMILY_RULES, formula, question, QUERIES, ruleText } from './kb';
import { backward, isVar, type BackwardResult } from './model';
import { drawTrace, stepText } from './trace';
import { photos } from './tiles';

export interface QueryState {
  off: string;
  q: number;
  at: number;
  blind: boolean;
  hidden: boolean;
}

const cache = new Map<string, BackwardResult>();
export function queryResult(off: string, q: number): BackwardResult {
  const key = `${off}-${q}`;
  let r = cache.get(key);
  if (!r) {
    if (cache.size > 100) cache.clear();
    cache.set(key, (r = backward(familyKb(off), QUERIES[q - 1] ?? QUERIES[0]!)));
  }
  return r;
}

/** Antwort als Text: ja/nein oder die Liste der Werte. */
export function answerText(v: Pick<View, 'tr' | 'lang'>, q: number, res: BackwardResult, upto = res.solutions.length, blind = false): string {
  const goal = QUERIES[q - 1] ?? QUERIES[0]!;
  const i = goal.a.findIndex(isVar);
  const done = upto >= res.solutions.length;
  if (i < 0) return v.tr(upto > 0 ? 'aYes' : done ? 'aNo' : 'aOpen');
  const values = res.solutions.slice(0, upto).map((s) => formula({ p: 'x', a: [s.a[i]!] }, { lang: v.lang, blind }).replace(/^.*\((.*)\)$/, '$1'));
  if (!values.length) return v.tr(done ? 'aNone' : 'aOpen');
  return `${goal.a[i]} = ${values.join(', ')}${done ? '' : ' …'}`;
}

export function queryMessage(v: View | (Pick<View, 'tr' | 'lang' | 'fmt'> & Partial<View>), s: QueryState): string {
  const res = queryResult(s.off, s.q);
  return s.hidden ? v.tr('hiddenTask') : `${v.tr('stepOf', { k: s.at + 1, n: res.steps.length })} ${stepText(v as View, res, s.at, { lang: v.lang, blind: s.blind })}`;
}

export function drawQuery(v: View, r: Rect, s: QueryState): void {
  const show = { lang: v.lang, blind: s.blind };
  const goal = QUERIES[s.q - 1] ?? QUERIES[0]!;
  const res = queryResult(s.off, s.q);
  const found = res.steps[s.at]?.found ?? 0;
  const full = r.w - 16;
  const wide = !v.compact;
  title(v, v.tr('qrTitle'), r.w);
  let y = 30;
  if (wide) y += chipGrid(v, 8, y, full, 4, 30, QUERIES.map((g, i) => ({ id: `q-${i + 1}`, label: formula(g, show), active: i + 1 === s.q, o: { mono: true, aria: question(g, v.lang) } }))) + 8;
  else {
    const n = QUERIES.length;
    chip(v, { x: 8, y, w: 48, h: 44 }, '◀', false, `q-${((s.q + n - 2) % n) + 1}`, { aria: v.tr('prevQuery') });
    chip(v, { x: r.w - 56, y, w: 48, h: 44 }, '▶', false, `q-${(s.q % n) + 1}`, { aria: v.tr('nextQuery') });
    fit(v, v.tr('qrNo', { k: s.q, n }), r.w / 2, y + 18, full - 116, { size: 12, align: 'center', color: v.th.muted });
    fit(v, `?-\u00a0${formula(goal, show)}.`, r.w / 2, y + 36, full - 112, { size: 13.5, weight: 700, mono: true, align: 'center' });
    y += 50;
  }
  const lw = wide ? Math.min(300, full * 0.38) : full;
  const tx = wide ? 16 + lw : 8;
  const tw = r.w - tx - 8;
  const bottom = r.h - 8;
  let ly = y;
  ly += paragraph(v, s.blind ? formula(goal, show) : question(goal, v.lang), 8, ly, lw, { size: wide ? 15 : 13.5, weight: 700 }) + 2;
  if (wide) ly += paragraph(v, `?-\u00a0${formula(goal, show)}.`, 8, ly, lw, { size: 13, mono: true }) + 6;
  if (s.hidden) {
    banner(v, 8, ly, lw, { text: v.tr('hiddenTask'), tone: 'info' });
    photos(v, tx, y, tw, bottom, [{ key: 'lupe', caption: 'pLens' }], 220);
    return;
  }
  const done = s.at >= res.steps.length - 1;
  const stepMsg = { text: stepText(v, res, s.at, show), tone: res.steps[s.at]?.type === 'fail' || res.steps[s.at]?.type === 'cut' ? ('no' as const) : res.steps[s.at]?.type === 'solution' || res.steps[s.at]?.type === 'exit' ? ('ok' as const) : ('info' as const) };
  ly += text2(v, v.tr('stepOf', { k: s.at + 1, n: res.steps.length }), 8, ly);
  ly += banner(v, 8, ly, lw, stepMsg) + 6;
  const counter = `${v.tr('checkedRules', { n: res.steps[s.at]?.checked ?? 0 })} · ${v.tr('solutionsSoFar', { n: found })}`;
  ly += paragraph(v, counter, 8, ly, lw, { size: 12.5, color: v.th.muted }) + 4;
  const ans = `${v.tr('answer')} ${answerText(v, s.q, res, done ? res.solutions.length : found, s.blind)}`;
  ly += banner(v, 8, ly, lw, { text: ans, tone: done ? (res.solutions.length ? 'ok' : 'no') : 'info' }) + 6;
  if (wide) {
    const current = res.rows[res.steps[s.at]!.row]!;
    // Auf flachen Bühnen nur die gerade benutzte Regel
    const all = bottom - ly > 190;
    const rules = all ? FAMILY_RULES : FAMILY_RULES.filter((x) => current.kind === 'rule' && current.rule === x.id);
    if (rules.length) {
      text(v, v.tr('rulesHead'), 8, ly + 12, { size: 12.5, weight: 700, color: v.th.muted });
      ly += 18;
    }
    for (const rule of rules) {
      const on = current.kind === 'rule' && current.rule === rule.id;
      ly += paragraph(v, `${on ? '▶ ' : ''}${rule.id}: ${ruleText(rule, show)}`, 8, ly, lw, { size: 12, mono: true, weight: on ? 700 : 400 }) + 3;
    }
    photos(v, 8, ly + 4, lw, bottom, [{ key: 'lupe', caption: 'pLens' }], 130);
    drawTrace(v, { x: tx, y, w: tw, h: bottom - y }, res, s.at, show);
  } else {
    const room = bottom - ly;
    const need = res.rows.length * 21 + 30;
    const h = Math.max(150, Math.min(room, need));
    drawTrace(v, { x: 8, y: ly, w: full, h }, res, s.at, show);
    photos(v, 8, ly + h + 6, full, bottom, [{ key: 'lupe', caption: 'pLens' }], 150);
  }
}

function text2(v: View, s: string, x: number, y: number): number {
  text(v, s, x, y + 12, { size: 12, color: v.th.muted });
  return 17;
}
