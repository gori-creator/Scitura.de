/** Ansicht „Entscheidungsgrenze“: Punkte hinzufügen, verschieben, umbeschriften, löschen. */
import type { Rect } from '../../../sim-core';
import { banner, bannerHeight, chip, paragraph, titleRow, type Message, type Tv, type View } from './common';
import { pointName, value, type DataSet } from './data';
import { drawPlot, legend, marker, type Frame } from './parts';
import type { Metric, Point, Query } from './model';

export const TOOLS = ['mv', 'a0', 'a1', 'a2', 'cl', 'del'] as const;
export type Tool = (typeof TOOLS)[number];

export interface BorderState {
  set: DataSet;
  points: readonly Point[];
  k: number;
  metric: Metric;
  tool: Tool;
  /** Stelle für „Hinzufügen an der Stelle“. */
  at: Query;
  /** Zuletzt angefasster Punkt. */
  selected: number | null;
  edited: boolean;
  hidden: boolean;
}
/** Zahl mit Einheit; ohne Einheit (Seiten) mit dem Namen des Merkmals. */
function withUnit(n: string, unit: string, name: string): string {
  return `${n}\u00a0${unit || name}`;
}

export function borderMessage(v: Tv, s: BorderState): Message {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const i = s.selected;
  const p = i === null ? null : s.points[i];
  if (p && i !== null) {
    const [fx, fy] = s.set.features;
    return { text: v.tr('bSelected', { n: pointName(i), c: s.set.classes[p.c][v.lang], x: withUnit(v.fmt.num(value(fx, p.x), fx.digits), fx.unit[v.lang], fx.name[v.lang]), y: withUnit(v.fmt.num(value(fy, p.y), fy.digits), fy.unit[v.lang], fy.name[v.lang]) }), tone: 'info' };
  }
  return { text: v.tr(s.edited ? 'bEdited' : 'bStart', { k: Math.min(s.k, s.points.length) }), tone: 'info' };
}

export function toolLabel(v: Tv, set: DataSet, t: Tool): string {
  if (t === 'mv') return v.tr('tMove');
  if (t === 'cl') return v.tr('tRelabel');
  if (t === 'del') return v.tr('tDelete');
  return `+ ${set.classes[Number(t[1]) as 0]![v.lang]}`;
}

export function drawBorder(v: View, r: Rect, s: BorderState): Frame {
  const k = Math.min(s.k, s.points.length);
  titleRow(v, v.tr(v.compact ? 'bTitleShort' : 'bTitle'), r.w, `k = ${k}`);
  const m = borderMessage(v, s);
  const bh = bannerHeight(v, r.w - 16, m);
  const top = 30;
  const bottom = r.h - bh - 14;
  const cols = v.compact ? 3 : 1;
  const chipH = v.compact ? 44 : 40;
  const toolsH = Math.ceil(TOOLS.length / cols) * (chipH + 6);
  const plotW = v.compact ? r.w - 16 : Math.min(r.w - 230, bottom - top);
  const adding = s.tool.startsWith('a');
  const lh = legend(v, s.set, 10, top, plotW - 4, adding ? v.tr('newPoint') : '');
  const plotH = v.compact ? Math.min(plotW + 30, bottom - top - lh - toolsH - 4) : bottom - top - lh;
  const frame = drawPlot(v, { x: 8, y: top + lh + 2, w: plotW, h: plotH - 2 }, {
    set: s.set,
    points: s.points,
    region: s.hidden ? null : { k, metric: s.metric },
    selected: s.selected,
    query: adding ? s.at : null,
    tap: true,
  });
  const side: Rect = v.compact ? { x: 8, y: top + lh + plotH + 6, w: r.w - 16, h: toolsH } : { x: plotW + 24, y: top, w: r.w - plotW - 32, h: bottom - top };
  const cw = (side.w - (cols - 1) * 6) / cols;
  TOOLS.forEach((t, i) => {
    const box: Rect = { x: side.x + (i % cols) * (cw + 6), y: side.y + Math.floor(i / cols) * (chipH + 6), w: cw, h: chipH };
    const cls = t.startsWith('a') ? (Number(t[1]) as 0) : null;
    const label = toolLabel(v, s.set, t);
    // Auf dem Handy nur der Klassenname neben dem Zeichen
    chip(v, box, cls !== null && v.compact ? s.set.classes[cls]![v.lang].replace(/^\w/, (c) => c.toUpperCase()) : label, {
      active: s.tool === t,
      size: v.compact ? 12 : 13,
      icon: cls === null ? undefined : (x, y) => marker(v, cls, x, y, 5),
    });
    v.hit(`tool-${t}`, box, label);
  });
  if (!v.compact) {
    const y = side.y + TOOLS.length * (chipH + 6) + 8;
    const counts = s.set.classes.map((c, i) => `${c[v.lang]}: ${s.points.filter((p) => p.c === i).length}`).join('\n');
    const used = paragraph(v, `${v.tr('bCounts')}\n${counts}`, side.x, y, side.w, { size: 13 });
    paragraph(v, v.tr('bHow'), side.x, y + used + 8, side.w, { size: 12.5, color: v.th.muted, maxLines: 8 });
  }
  banner(v, 8, r.h - bh - 8, r.w - 16, m);
  return frame;
}
