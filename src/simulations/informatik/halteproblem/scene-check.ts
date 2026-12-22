/**
 * Ansicht „Prüfer austricksen“: vier einfache Halte-Prüfer gegen die
 * Programmliste; „weiß nicht“ ist nie falsch, aber unvollständig.
 */
import type { Rect } from '../../../sim-core';
import { drawCodePanel } from '../../../sim-core/info';
import { banner, box, buttonRow, heading, paragraph, text, type Button, type Tone, type View } from './common';
import { CHECKERS, checkerById, testAll, type CheckerId, type Rating } from './model';
import { PROGRAMS, type ProgramDef } from './programs';
import { tileIfRoom } from './tiles';

export interface CheckView {
  checker: CheckerId;
  k: number;
  /** Je Programm: schon getestet? */
  tested: readonly boolean[];
  /** Zuletzt angetipptes Programm oder -1. */
  current: number;
  hidden: boolean;
}

export type Results = ReturnType<typeof testAll>;

export function summary(v: Pick<View, 'tr' | 'lang'>, s: CheckView, res: Results): { text: string; tone: Tone } {
  const done = res.filter((_, i) => s.tested[i]);
  if (s.hidden) return { text: v.tr('hidCheck'), tone: 'plain' };
  if (!done.length) return { text: v.tr('chkStart'), tone: 'plain' };
  const cur = s.current >= 0 && s.tested[s.current] ? res[s.current]! : null;
  const wrong = cur?.rating === 'wrong' ? cur : done.find((d) => d.rating === 'wrong');
  if (wrong) return { text: v.tr(wrong.answer === 'halts' ? 'chkCounterH' : 'chkCounterF', { p: wrong.program.title[v.lang] }), tone: 'no' };
  const open = done.filter((d) => d.rating === 'open').length;
  const right = done.filter((d) => d.rating === 'right').length;
  if (s.checker === 'careful') return { text: v.tr('chkCareful', { r: right, o: open }), tone: 'ok' };
  return { text: v.tr('chkNone', { n: done.length }), tone: 'plain' };
}

const MARK: Record<Rating, string> = { right: '✓', wrong: '✗', open: '…', nobody: '?' };

const checkerButtons = (v: View, s: CheckView): Button[] => CHECKERS.map((c) => ({ id: `pc${c.id}`, label: c.name[v.lang], active: s.checker === c.id }));

function table(v: View, x: number, y: number, w: number, rowH: number, s: CheckView, res: Results): number {
  const c2 = x + w * (v.compact ? 0.47 : 0.45);
  const c3 = x + w * (v.compact ? 0.73 : 0.72);
  heading(v, v.tr('colProgram'), x + 6, y);
  heading(v, v.tr('colSays'), c2, y);
  heading(v, v.tr('colTruth'), c3, y);
  y += 17;
  PROGRAMS.forEach((p: ProgramDef, i) => {
    const rr: Rect = { x, y: y + i * rowH, w, h: rowH - 3 };
    const res1 = res[i]!;
    const done = !!s.tested[i];
    const color = done && !s.hidden ? (res1.rating === 'wrong' ? v.th.series[1]! : res1.rating === 'right' ? v.th.series[2]! : v.th.series[3]!) : undefined;
    box(v, rr, { color, fill: color ? 0.12 : undefined, line: s.current === i ? 2.5 : 1, dash: done && !s.hidden && res1.rating === 'wrong', radius: 6 });
    if (s.current === i) box(v, { x: rr.x, y: rr.y, w: 5, h: rr.h }, { color: v.th.series[0]!, fill: 1, radius: 2 });
    const mid = rr.y + rr.h / 2;
    const size = v.compact ? 11.5 : 13;
    text(v, p.short[v.lang], x + 9, mid, { size, weight: 600, base: 'middle' });
    text(v, done ? v.tr(`ans_${res1.answer}`) : v.tr('tapTest'), c2, mid, { size, base: 'middle', color: done ? v.th.text : v.th.muted });
    if (done) {
      text(v, s.hidden ? '?' : v.tr(`truth_${p.truth}`), c3, mid, { size, base: 'middle' });
      if (!s.hidden) text(v, MARK[res1.rating], x + w - 9, mid, { size: 14, weight: 700, align: 'right', base: 'middle' });
    }
    v.hit(`run${i}`, rr, v.tr('ariaTest', { p: p.title[v.lang] }));
  });
  return 17 + PROGRAMS.length * rowH;
}

export function drawCheck(v: View, r: Rect, s: CheckView, res: Results): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const checker = checkerById(s.checker);
  const rule = checker.rule[v.lang] + (checker.usesK ? ' ' + v.tr('kIs', { k: s.k }) : '');
  const msg = summary(v, s, res);
  const cur = s.current >= 0 ? PROGRAMS[s.current]! : null;
  // Nur zeigen, wenn das ganze Programm hineinpasst
  const code = (cx: number, cy: number, cw: number, ch: number) => {
    if (!cur) return 0;
    const h = cur.lines.length * 17 + 34;
    if (h > ch) return 0;
    drawCodePanel(v.g, v.th, { x: cx, y: cy, w: cw, h, lines: cur.lines, active: 0, title: cur.title[v.lang], size: 12, numbers: false });
    return h;
  };

  if (v.compact) {
    let y = r.y + 4;
    y += buttonRow(v, x, y, w, checkerButtons(v, s), 2) + 6;
    y += paragraph(v, rule, x, y, w, { size: 12.5, maxLines: 4 }) + 6;
    const rowH = Math.max(25, Math.min(31, (r.h - (y - r.y) - 100) / PROGRAMS.length));
    y += table(v, x, y, w, rowH, s, res) + 4;
    y += banner(v, x, y, w, msg.text, msg.tone, 80) + 6;
    const used = code(x, y, w, r.y + r.h - 4 - y);
    if (!used) tileIfRoom(v, { x, y, w, h: r.y + r.h - 4 - y }, 'klemmbrett', '', 130);
    return;
  }

  let y = r.y + pad;
  y += buttonRow(v, x, y, w, checkerButtons(v, s), 4) + 8;
  y += paragraph(v, rule, x, y, w, { size: 13, maxLines: 2 }) + 8;
  const lw = Math.round(w * 0.6);
  const rowH = Math.max(24, Math.min(32, (r.y + r.h - pad - y - 18) / PROGRAMS.length));
  table(v, x, y, lw, rowH, s, res);
  const sx = x + lw + 12;
  const sw = w - lw - 12;
  let sy = y;
  sy += banner(v, sx, sy, sw, msg.text, msg.tone, 110) + 8;
  const used = code(sx, sy, sw, r.y + r.h - pad - sy);
  sy += used ? used + 8 : 0;
  tileIfRoom(v, { x: sx, y: sy, w: sw, h: r.y + r.h - pad - sy }, used ? 'stoppuhr' : 'klemmbrett', '', 180);
}
