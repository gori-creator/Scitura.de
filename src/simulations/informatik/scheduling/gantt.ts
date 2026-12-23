/**
 * Zeitstrahl (Gantt-Diagramm). Lange Abläufe werden in mehrere Zeilen
 * umbrochen, damit jede Zeiteinheit breit genug bleibt. Die Zahlen stehen unter
 * den Balken und nur dort, wo sie sich nicht berühren.
 */
import { roundRect, withAlpha } from '../../../sim-core';
import { measure, procColor, text, type View } from './common';
import type { Run, Segment } from './model';

/** Kleinste Breite einer Zeiteinheit in Pixeln. */
const MIN_UNIT = 17;
const MAX_UNIT = 56;

export interface GanttLayout {
  /** Zeiteinheiten je Zeile. */
  per: number;
  unit: number;
  rows: number;
}

export function ganttLayout(w: number, end: number): GanttLayout {
  const span = Math.max(1, end);
  const per = span * MIN_UNIT <= w ? span : Math.max(1, Math.floor(w / MIN_UNIT));
  return { per, unit: Math.min(MAX_UNIT, w / per), rows: Math.ceil(span / per) };
}

export const ganttHeight = (w: number, end: number, barH: number): number => ganttLayout(w, end).rows * (barH + 18);

/** Abschnitte, auf die Zeile `row` zugeschnitten. */
export function rowPieces(segments: readonly Segment[], per: number, row: number, upto: number): Segment[] {
  const lo = row * per;
  const hi = Math.min(lo + per, upto);
  return segments.filter((s) => s.from < hi && s.to > lo).map((s) => ({ ...s, from: Math.max(s.from, lo), to: Math.min(s.to, hi) }));
}

export interface GanttOptions {
  /** Ende der Zeitachse (gemeinsam, wenn mehrere Zeitstrahlen verglichen werden). */
  end: number;
  /** Nur bis zu dieser Zeit zeichnen. */
  upto?: number;
  barH?: number;
  /** Diese Zeiteinheit umrahmen. */
  now?: number;
  /** Inhalt verdeckt (Aufgabenlink). */
  veil?: boolean;
  /** Zeiten dieses Prozesses hervorheben, andere blass. */
  focus?: number;
}

export function drawGantt(v: View, x: number, y: number, w: number, run: Pick<Run, 'segments' | 'procs'>, o: GanttOptions): number {
  const barH = o.barH ?? 26;
  const { per, unit, rows } = ganttLayout(w, o.end);
  const g = v.g;
  const th = v.th;
  // Verdeckt: eine leere Zeile ohne Zahlen, denn auch die Länge wäre die Lösung
  if (o.veil) {
    g.save();
    g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
    g.fillRect(x, y, w, barH);
    g.restore();
    text(v, '?', x + w / 2, y + barH / 2 + 1, { size: 16, weight: 700, align: 'center', base: 'middle' });
    return barH + 18;
  }
  const upto = o.upto ?? o.end;
  for (let row = 0; row < rows; row++) {
    const top = y + row * (barH + 18);
    const lo = row * per;
    const len = Math.min(per, Math.max(1, o.end) - lo);
    const X = (t: number) => x + (t - lo) * unit;
    g.save();
    g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
    g.fillRect(x, top, len * unit, barH);
    g.strokeStyle = withAlpha(th.text, 0.18);
    g.lineWidth = 1;
    g.beginPath();
    for (let t = lo; t <= lo + len; t++) {
      g.moveTo(X(t), top + barH);
      g.lineTo(X(t), top + barH + 3);
    }
    g.stroke();
    g.restore();
    const pieces = rowPieces(run.segments, per, row, upto);
    for (const s of pieces) {
      const sx = X(s.from) + 0.5;
      const sw = (s.to - s.from) * unit - 1;
      g.save();
      roundRect(g, sx, top + 1, sw, barH - 2, 4);
      if (s.kind === 'run') {
        const faded = o.focus !== undefined && o.focus !== s.p;
        g.fillStyle = withAlpha(procColor(v, s.p), faded ? 0.1 : th.dark ? 0.5 : 0.36);
        g.fill();
        g.strokeStyle = withAlpha(procColor(v, s.p), faded ? 0.4 : 1);
        g.lineWidth = o.focus === s.p ? 2.4 : 1.4;
        g.stroke();
      } else if (s.kind === 'switch') {
        g.fillStyle = withAlpha(th.text, 0.1);
        g.fill();
        g.clip();
        g.strokeStyle = withAlpha(th.text, 0.55);
        g.lineWidth = 1.2;
        g.beginPath();
        for (let d = -barH; d < sw; d += 6) {
          g.moveTo(sx + d, top + barH);
          g.lineTo(sx + d + barH, top);
        }
        g.stroke();
      } else {
        g.strokeStyle = withAlpha(th.text, 0.45);
        g.setLineDash([3, 3]);
        g.stroke();
      }
      g.restore();
      const label = s.kind === 'run' ? run.procs[s.p]!.name : s.kind === 'idle' ? '–' : '';
      if (label && measure(v, label, 13, 700) <= sw - 3) text(v, label, sx + sw / 2, top + barH / 2 + 0.5, { size: 13, weight: 700, align: 'center', base: 'middle' });
    }
    // Zahlen: zuerst Anfang und Ende der Zeile, dann die Wechsel, wenn Platz ist
    const marks = [lo, lo + len, ...pieces.flatMap((s) => [s.from, s.to])];
    const used: [number, number][] = [];
    for (const t of new Set(marks)) {
      const s = String(t);
      const tw = measure(v, s, 12);
      const cx = Math.max(x + tw / 2, Math.min(x + w - tw / 2, X(t)));
      const range: [number, number] = [cx - tw / 2 - 3, cx + tw / 2 + 3];
      if (used.some(([a, b]) => range[0] < b && range[1] > a)) continue;
      used.push(range);
      text(v, s, cx, top + barH + 15, { size: 12, align: 'center', color: th.muted });
    }
    if (o.now !== undefined && o.now >= lo && o.now < lo + len) {
      g.save();
      g.strokeStyle = th.text;
      g.lineWidth = 2;
      g.strokeRect(X(o.now) + 1, top - 1, unit - 2, barH + 2);
      g.restore();
    }
  }
  return rows * (barH + 18);
}
