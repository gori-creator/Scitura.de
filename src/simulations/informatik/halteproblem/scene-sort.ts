/**
 * Ansicht „Einordnen“: zwölf Fälle den vier Klassen zuordnen, dazu der Bezug
 * zur Turingmaschine und zur Church-Turing-These.
 */
import type { Rect } from '../../../sim-core';
import { banner, box, buttonRow, heading, paragraph, text, wrap, type Button, type Tone, type View } from './common';
import { CASES, countRight, KIND_HELP, KIND_NAMES, KINDS, type Kind } from './model';
import { tileIfRoom } from './tiles';

export interface SortView {
  list: readonly (Kind | null)[];
  current: number;
  checked: boolean;
  hidden: boolean;
}

const letter = (k: Kind): string => k.toUpperCase();

export function sortMessage(v: Pick<View, 'tr' | 'lang'>, s: SortView): { text: string; tone: Tone } {
  const c = CASES[s.current]!;
  const chosen = s.list[s.current];
  if (s.hidden) return { text: v.tr('hidSort'), tone: 'plain' };
  if (s.checked) {
    if (!chosen) return { text: v.tr('sortSkipped'), tone: 'warn' };
    return chosen === c.kind
      ? { text: `${KIND_NAMES[c.kind][v.lang]}. ${c.why[v.lang]}`, tone: 'ok' }
      : { text: v.tr('sortNo', { k: letter(chosen) }), tone: 'no' };
  }
  return { text: chosen ? KIND_HELP[chosen][v.lang] : v.tr('sortAsk'), tone: 'plain' };
}

export function drawSort(v: View, r: Rect, s: SortView): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const done = s.list.filter(Boolean).length;
  const status = s.checked && !s.hidden ? v.tr('sortScore', { k: countRight(s.list), n: CASES.length }) : v.tr('sortDone', { k: done, n: CASES.length });
  const cards = (cx: number, cy: number, cw: number, cols: number, h: number): number => {
    const gap = 5;
    const bw = (cw - gap * (cols - 1)) / cols;
    CASES.forEach((c, i) => {
      const rr: Rect = { x: cx + (i % cols) * (bw + gap), y: cy + Math.floor(i / cols) * (h + gap), w: bw, h };
      const chosen = s.list[i];
      const tone = s.checked && !s.hidden && chosen ? (chosen === c.kind ? v.th.series[2]! : v.th.series[1]!) : undefined;
      box(v, rr, { color: tone ?? (s.current === i ? v.th.series[0]! : undefined), fill: tone ? 0.14 : s.current === i ? 0.16 : undefined, line: s.current === i ? 2.5 : 1, dash: !!tone && chosen !== c.kind });
      let size = v.compact ? 12 : 12.5;
      const room = rr.w - 30;
      let lines = wrap(v, c.short[v.lang], room, size, 600);
      while (lines.length > 2 && size > 11) lines = wrap(v, c.short[v.lang], room, (size -= 0.5), 600);
      lines.slice(0, 2).forEach((ln, k) => text(v, ln, rr.x + 7, rr.y + rr.h / 2 + (k - (Math.min(2, lines.length) - 1) / 2) * 15, { size, weight: 600, base: 'middle' }));
      const mark = chosen ? letter(chosen) + (tone ? (chosen === c.kind ? '✓' : '✗') : '') : '·';
      text(v, mark, rr.x + rr.w - 6, rr.y + rr.h / 2, { size: 13.5, weight: 700, align: 'right', base: 'middle', color: chosen ? v.th.text : v.th.muted });
      v.hit(`case${i}`, rr, v.tr('ariaCase', { t: c.text[v.lang] }));
    });
    return Math.ceil(CASES.length / cols) * (h + gap) - gap;
  };
  const bins = (): Button[] => KINDS.map((k) => ({ id: `bin${k}`, label: `${letter(k)}: ${KIND_NAMES[k][v.lang]}`, aria: v.tr('ariaBin', { k: KIND_NAMES[k][v.lang] }), active: s.list[s.current] === k }));
  const c = CASES[s.current]!;
  const msg = sortMessage(v, s);

  if (v.compact) {
    let y = r.y + 4;
    y += cards(x, y, w, 2, 36) + 6;
    y += paragraph(v, c.text[v.lang], x, y, w, { size: 13.5, weight: 700, maxLines: 3 }) + 5;
    y += buttonRow(v, x, y, w, bins(), 1, 36) + 6;
    y += banner(v, x, y, w, msg.text, msg.tone, 86) + 4;
    text(v, status, x, y + 14, { size: 12.5, color: v.th.muted });
    y += 22;
    if (r.y + r.h - y >= 62) y += paragraph(v, v.tr('church'), x, y, w, { size: 12, color: v.th.muted, maxLines: 5 }) + 6;
    tileIfRoom(v, { x, y, w, h: r.y + r.h - 4 - y }, 'kartei', '', 120);
    return;
  }

  const lw = Math.round(w * 0.58);
  let y = r.y + pad;
  text(v, v.tr('sortHead'), x, y + 15, { size: 15.5, weight: 700 });
  text(v, status, x + lw, y + 15, { size: 12.5, color: v.th.muted, align: 'right' });
  y += 24;
  y += cards(x, y, lw, 2, 44) + 8;
  let free = r.y + r.h - pad - y;
  y += paragraph(v, v.tr('church'), x, y, lw, { size: 12.5, color: v.th.muted, maxLines: 4 }) + 6;
  free = r.y + r.h - pad - y;
  tileIfRoom(v, { x, y, w: lw, h: free }, 'kartei', '', 110);

  const sx = x + lw + 12;
  const sw = w - lw - 12;
  let sy = r.y + pad;
  heading(v, v.tr('sortPicked'), sx, sy);
  sy += 17;
  sy += paragraph(v, c.text[v.lang], sx, sy, sw, { size: 14.5, weight: 700, maxLines: 4 }) + 8;
  sy += buttonRow(v, sx, sy, sw, bins(), 1) + 8;
  sy += banner(v, sx, sy, sw, msg.text, msg.tone, 110) + 8;
  tileIfRoom(v, { x: sx, y: sy, w: sw, h: r.y + r.h - pad - sy }, c.kind === 'b' && s.checked && !s.hidden ? 'stoppuhr' : 'laptop', '', 150);
}
