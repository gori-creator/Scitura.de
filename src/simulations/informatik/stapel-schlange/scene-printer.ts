/** Ansicht „Drucker“: Aufträge nach Schlange oder Stapel, Wartezeiten vergleichen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { heading, paragraph, text, type View } from './common';
import { badColor, footer, mainColor, panel, titleRow, warmColor, type Message, type Tv } from './parts';
import { averageWait, longestWait, printPlan, type Job, type Rule } from './queue';
import { drawTile } from './tiles';

export interface PrinterView {
  jobs: Job[];
  rule: Rule;
  /** Schon begonnene Aufträge. */
  step: number;
  /** Zuletzt falsch angetippter Auftrag. */
  wrong: number | null;
  hidden: boolean;
}
const names = (jobs: readonly Job[], list: readonly number[]) => list.map((i) => jobs[i]!.name).join(', ');

export function printerMessage(v: Tv, s: PrinterView): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const plan = printPlan(s.jobs, s.rule);
  if (s.step >= plan.length) {
    const l = longestWait(plan);
    return { text: v.tr('dDone', { x: s.jobs[l.job]!.name, k: l.wait, m: v.fmt.num(averageWait(plan), 1) }), tone: 'ok' };
  }
  const slot = plan[s.step]!;
  const vars = { t: slot.start, list: names(s.jobs, slot.waiting), x: s.wrong === null ? '' : s.jobs[s.wrong]!.name };
  if (s.wrong !== null) return { text: v.tr(slot.waiting.includes(s.wrong) ? `dNo_${s.rule}` : 'dNotHere', vars), tone: 'no' };
  if (slot.waiting.length === 1) return { text: v.tr('dOne', vars), tone: 'info' };
  return { text: v.tr(`dAsk_${s.rule}`, vars), tone: 'info' };
}

function drawPlan(v: View, r: Rect, s: PrinterView): void {
  const g = v.g;
  const plan = printPlan(s.jobs, s.rule);
  const total = Math.max(...plan.map((p) => p.end));
  const left = v.compact ? 82 : 118;
  const rh = r.h / (s.jobs.length + 0.5);
  const unit = (r.w - left - 8) / total;
  const x0 = r.x + left;
  const now = s.step >= plan.length ? total : plan[s.step]!.start;
  // Zeitachse
  const tick = total > 20 ? 5 : 2;
  for (let t = 0; t <= total; t += tick) {
    text(v, String(t), x0 + t * unit, r.y + 11, { size: 11.5, align: 'center', color: v.th.muted });
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.12);
    g.beginPath();
    g.moveTo(x0 + t * unit, r.y + 15);
    g.lineTo(x0 + t * unit, r.y + r.h);
    g.stroke();
    g.restore();
  }
  text(v, v.tr('dMinute'), r.x, r.y + 11, { size: 11.5, color: v.th.muted });
  const over = s.step >= plan.length;
  s.jobs.forEach((j, i) => {
    const y = r.y + rh * (i + 0.5);
    const box: Rect = { x: r.x, y, w: r.w, h: rh };
    const slot = plan.find((p) => p.job === i)!;
    const started = plan.indexOf(slot) < s.step;
    const here = j.at <= now;
    const choice = !over && here && !started;
    g.save();
    roundRect(g, box.x, box.y + 2, box.w, box.h - 4, 7);
    g.fillStyle = choice ? withAlpha(mainColor(v), v.th.dark ? 0.16 : 0.08) : withAlpha(v.th.text, 0.03);
    g.fill();
    if (s.wrong === i) {
      g.strokeStyle = badColor(v);
      g.lineWidth = 2;
      g.stroke();
    }
    g.restore();
    text(v, j.name, r.x + 10, y + rh / 2 + 1, { size: 17, weight: 700, base: 'middle' });
    text(v, v.tr('dPages', { k: j.pages }), r.x + (v.compact ? 26 : 32), y + rh / 2 + 1, { size: v.compact ? 11.5 : 13, base: 'middle', color: v.th.muted });
    const bar = (a: number, b: number, h: number, fill: string, stroke: string) => {
      if (b <= a) return;
      g.save();
      roundRect(g, x0 + a * unit, y + (rh - h) / 2, (b - a) * unit, h, 3);
      g.fillStyle = fill;
      g.fill();
      g.strokeStyle = stroke;
      g.lineWidth = 1.4;
      g.stroke();
      g.restore();
    };
    const until = started ? slot.start : now;
    // Warten: dünner Balken, Drucken: dicker Balken mit Name
    bar(j.at, until, 8, withAlpha(warmColor(v), 0.4), warmColor(v));
    if (started) {
      bar(slot.start, slot.end, rh * 0.56, withAlpha(mainColor(v), 0.4), mainColor(v));
      const cx = x0 + ((slot.start + slot.end) / 2) * unit;
      if ((slot.end - slot.start) * unit > 14) text(v, j.name, cx, y + rh / 2 + 1, { size: 13, weight: 700, align: 'center', base: 'middle' });
    }
    if (here || over) {
      g.save();
      g.fillStyle = v.th.text;
      g.beginPath();
      g.arc(x0 + j.at * unit, y + rh / 2, 3.4, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    if (!over && !started && !s.hidden) v.hit(`d-${i}`, box, v.tr('dTap', { x: j.name }));
  });
  if (!over) {
    g.save();
    g.strokeStyle = badColor(v);
    g.setLineDash([5, 4]);
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x0 + now * unit, r.y + 15);
    g.lineTo(x0 + now * unit, r.y + r.h);
    g.stroke();
    g.restore();
  }
}

/** Wartezeiten beider Regeln; die der anderen Regel erst nach dem Ablauf. */
function drawWaits(v: View, r: Rect, s: PrinterView): void {
  panel(v, r);
  const over = s.step >= s.jobs.length && !s.hidden;
  const cols = [r.x + r.w * 0.6, r.x + r.w * 0.85];
  const rules: readonly Rule[] = ['schlange', 'stapel'];
  heading(v, v.tr('dWaits'), r.x + 10, r.y + 17);
  rules.forEach((rule, k) => text(v, v.tr(`dRule_${rule}`), cols[k]!, r.y + 17, { size: 12.5, weight: 700, align: 'center', color: rule === s.rule ? mainColor(v) : v.th.muted }));
  const rows: [string, (rule: Rule) => string][] = [
    ['dMean', (rule) => v.fmt.num(averageWait(printPlan(s.jobs, rule)), 1)],
    ['dMax', (rule) => String(longestWait(printPlan(s.jobs, rule)).wait)],
    ['dFirst', (rule) => String(printPlan(s.jobs, rule).find((p) => p.job === 1)!.wait)],
  ];
  const rh = (r.h - 26) / rows.length;
  rows.forEach(([key, f], i) => {
    const y = r.y + 26 + (i + 0.5) * rh;
    text(v, v.tr(key), r.x + 10, y, { size: 13, base: 'middle' });
    rules.forEach((rule, k) => text(v, over ? f(rule) : '?', cols[k]!, y, { size: 15, weight: 700, mono: true, align: 'center', base: 'middle' }));
  });
}

export function drawPrinter(v: View, r: Rect, s: PrinterView): void {
  const wide = !v.compact;
  titleRow(v, v.tr(`dTitle_${s.rule}`), r.w);
  const bottom = footer(v, r, printerMessage(v, s));
  if (wide) {
    const lw = 500;
    drawPlan(v, { x: 8, y: 32, w: lw, h: 270 }, s);
    drawWaits(v, { x: 8, y: 312, w: lw, h: bottom - 312 }, s);
    const x = lw + 24;
    const w = r.w - x - 8;
    drawTile(v, { x, y: 32, w, h: 170 }, 'drucker');
    paragraph(v, v.tr(`dStory_${s.rule}`), x, 212, w, { size: 13.5, maxLines: Math.floor((bottom - 212) / 19) });
    return;
  }
  drawPlan(v, { x: 8, y: 30, w: r.w - 16, h: 5.5 * 51 }, s);
  const y = 30 + 5.5 * 51 + 8;
  drawWaits(v, { x: 8, y, w: r.w - 16, h: Math.min(108, bottom - y) }, s);
  if (bottom - y - 116 > 60) drawTile(v, { x: 8, y: y + 116, w: r.w - 16, h: bottom - y - 116 }, 'drucker');
}
