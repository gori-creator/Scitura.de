/** Ansicht „Lernen lassen“: alle Fragen bewerten, die beste einsetzen, mit den neuen Ästen weitermachen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { mixOf, treeQuestionCount, type MixKind, type QuestionRating } from '../../../sim-core/info';
import { heading, measure, paragraph, text, wrap, type View } from './common';
import type { DataSet } from './datasets';
import { countText, featureRanking, questionText, type LearnPhase } from './model';
import { drawGrowing, drawSplit } from './scene-build';
import { drawTile } from './tiles';
import { banner, legend, mainColor, okColor, titleRow, type Message, type Tv } from './scene-parts';

export interface LearnState {
  phases: readonly LearnPhase[];
  /** Aktueller Halbschritt. */
  at: number;
  mix: MixKind;
  /** Merkmal, dessen Rechnung gezeigt wird; `null` = die beste Frage. */
  feature: number | null;
  /** Weggelassene Klasse. */
  without: number | null;
  hidden: boolean;
  /** „Weiter“ wurde im verdeckten Zustand angetippt. */
  blocked?: boolean;
}

export function learnMessage(v: Tv, ds: DataSet, s: LearnState): Message {
  if (s.hidden && s.blocked) return { text: v.tr('locked'), tone: 'info' };
  const p = phaseShown(s);
  const { step } = p;
  if (p.kind === 'done') return { text: v.tr('lDone', { n: treeQuestionCount(p.tree) }), tone: 'ok' };
  const where = step.path === '' ? v.tr('lAll') : v.tr('lBranch', { way: [...step.path].map((c) => v.tr(c === 'j' ? 'yes' : 'no')).join(' → ') });
  if (p.kind === 'rate') return { text: v.tr('lRate', { where, n: step.ranked.length }), tone: 'info' };
  if (p.kind === 'choose') return { text: v.tr('lChoose', { q: questionText(ds, step.chosen!, v.lang, v.fmt) }), tone: 'info' };
  // Ob der Ast Blatt wird, ist bei verdeckten Aufgaben die Antwort
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  return { text: v.tr(`lStop_${step.reason}`, { where }), tone: step.reason === 'pure' ? 'ok' : 'info' };
}

/** Verdeckt bleibt die Wahl der besten Frage aus: Man sieht nur die Aufteilungen zum Raten. */
function phaseShown(s: LearnState): LearnPhase {
  const p = s.phases[s.at]!;
  return s.hidden && p.kind === 'choose' ? { kind: 'rate', step: p.step, tree: p.step.before } : p;
}

/** Rechnung zu einer Frage in einer Zeile. */
export function ratingText(v: Tv, c: QuestionRating, mix: MixKind): string {
  const size = (n: readonly number[]) => n.reduce((a, b) => a + b, 0);
  const a = size(c.yes);
  const b = size(c.no);
  const f = (x: number) => v.fmt.num(x, 3);
  return v.tr('lCalc', { a, b, n: a + b, p: f(mixOf(c.yes, mix)), q: f(mixOf(c.no, mix)), after: f(c.after), before: f(c.after + c.gain), gain: f(c.gain) });
}

export function drawLearn(v: View, r: Rect, ds: DataSet, s: LearnState): void {
  const p = phaseShown(s);
  titleRow(v, v.tr('lTitle'), r.w, v.tr('lStep', { k: s.at + 1, n: s.phases.length }));
  const m = learnMessage(v, ds, s);
  const node = p.kind === 'done' ? null : p.step.path;
  if (!v.compact) {
    const pw = 312;
    const tx = r.w - pw - 8;
    const bh = banner(v, 8, r.h - 58, r.w - 16, m, 50);
    const h = r.h - bh - 50;
    legend(v, ds, 8, 42);
    drawGrowing(v, { x: 8, y: 56, w: tx - 22, h: h - 24 }, ds, p, { selected: node, hidden: s.hidden && p.kind === 'done', open: p.kind !== 'done' });
    drawRanking(v, { x: tx, y: 34, w: pw, h }, ds, s);
    return;
  }
  legend(v, ds, 8, 36);
  const bh = banner(v, 8, r.h - 66, r.w - 16, m, 58);
  const listH = 306;
  const listY = r.h - bh - 14 - listH;
  drawGrowing(v, { x: 6, y: 48, w: r.w - 12, h: listY - 56 }, ds, p, { selected: node, hidden: s.hidden && p.kind === 'done', open: p.kind !== 'done' });
  drawRanking(v, { x: 8, y: listY, w: r.w - 16, h: listH }, ds, s);
}

function drawRanking(v: View, r: Rect, ds: DataSet, s: LearnState): void {
  const g = v.g;
  const th = v.th;
  const p = phaseShown(s);
  const { step } = p;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.05 : 0.025);
  g.fill();
  g.restore();
  const x = r.x + 10;
  const w = r.w - 20;
  if (p.kind === 'stop' || p.kind === 'done') {
    let y = r.y + 12;
    if (p.kind === 'stop') {
      const { counts } = pathNode(p);
      heading(v, v.tr('lHere'), x, y + 6);
      y += 14 + paragraph(v, countText(ds, counts, v.lang), x, y + 12, w, { size: 14, weight: 600 }) + 8;
    }
    if (s.without !== null && p.kind === 'done') y += paragraph(v, v.tr('lWithout', { c: ds.classes[s.without]!.many[v.lang] }), x, y, w, { size: 13.5, weight: 600 }) + 8;
    y += paragraph(v, v.tr(s.hidden ? 'guess' : p.kind === 'done' ? 'lDoneNote' : `lNote_${step.reason}`), x, y, w, { size: 13.5, color: th.muted, maxLines: 9 }) + 12;
    const free = r.y + r.h - y - 10;
    if (free > 80) drawTile(v, { x, y, w, h: Math.min(190, free) }, 'weggabelung');
    return;
  }
  const guess = p.kind === 'rate';
  // Zum Raten stehen die Fragen in der Reihenfolge der Merkmale, erst danach nach Gewinn
  const list = guess ? featureRanking(step).sort((a, b) => a.question.feature - b.question.feature) : featureRanking(step);
  const top = Math.max(...list.map((c) => c.gain), 1e-9);
  heading(v, v.tr(guess ? 'hAskWhich' : 'lGain'), x, r.y + 17);
  const rowH = v.compact ? 46 : Math.min(48, (r.h - 130) / Math.max(1, list.length));
  let y = r.y + 24;
  const shown = list.find((c) => c.question.feature === s.feature) ?? list[0]!;
  list.forEach((c, i) => {
    const best = i === 0 && p.kind === 'choose' && !s.hidden;
    const b: Rect = { x, y, w, h: rowH - 4 };
    const col = best ? okColor(v) : mainColor(v);
    g.save();
    roundRect(g, b.x, b.y, b.w, b.h, 7);
    g.fillStyle = withAlpha(col, th.dark ? 0.12 : 0.05);
    g.fill();
    g.strokeStyle = c === shown && !s.hidden && !guess ? col : withAlpha(th.text, 0.18);
    g.lineWidth = c === shown && !s.hidden && !guess ? 2.2 : 1;
    g.stroke();
    g.restore();
    const q = (best ? '✓ ' : '') + questionText(ds, c.question, v.lang, v.fmt);
    const size = measure(v, q, 13, 600) < b.w - 62 ? 13 : 12;
    const mid = b.y + b.h * 0.34;
    text(v, wrap(v, q, b.w - 60, size, 600)[0]!, b.x + 8, mid + 0.5, { size, weight: 600, base: 'middle' });
    if (guess) {
      drawSplit(v, { x: b.x + 8, y: b.y + b.h * 0.56, w: b.w - 16, h: Math.min(15, b.h * 0.35) }, c.yes, c.no);
      y += rowH;
      return;
    }
    text(v, s.hidden ? '?' : v.fmt.num(c.gain, 3), b.x + b.w - 8, mid + 0.5, { size: 13, weight: 700, align: 'right', base: 'middle' });
    const by = b.y + b.h * 0.68;
    const bh = Math.max(5, b.h * 0.17);
    g.save();
    g.fillStyle = withAlpha(th.text, 0.1);
    g.fillRect(b.x + 8, by, b.w - 16, bh);
    if (!s.hidden) {
      g.fillStyle = withAlpha(col, 0.8);
      g.fillRect(b.x + 8, by, ((b.w - 16) * c.gain) / top, bh);
    }
    g.restore();
    if (!s.hidden) v.hit(`rank-${c.question.feature}`, { ...b, h: Math.max(b.h, v.compact ? 46 : 0) }, `${q} ${v.fmt.num(c.gain, 3)}`);
    y += rowH;
  });
  y += 4;
  if (guess) paragraph(v, v.tr('lGuess'), x, y, w, { size: 13, color: th.muted, maxLines: 3 });
  else if (s.hidden) paragraph(v, v.tr('guess'), x, y, w, { size: 13, color: th.muted, maxLines: 3 });
  else paragraph(v, ratingText(v, shown, s.mix), x, y, w, { size: 12.5, color: th.muted, maxLines: Math.max(1, Math.floor((r.y + r.h - y) / 17)) });
}

function pathNode(p: LearnPhase) {
  let n = p.tree;
  for (const c of p.step.path) n = c === 'j' ? n.yes! : n.no!;
  return n;
}
