/** Diagramm mit Achsen, Zahlen, optional Spektralband unter der Wellenlängenachse. */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, lightCss, line, measure, nf, segment, text, type View } from './common';

export interface ChartSpec {
  title: string;
  x: readonly [number, number];
  y: readonly [number, number];
  xTicks: readonly number[];
  yTicks: readonly number[];
  xLabel: string;
  /** Einheit an der letzten Zahl auf schmalen Bühnen. */
  xShort?: string;
  xDigits?: number;
  yDigits?: number;
  yUnit?: string;
  /** Farbband der Wellenlängen (x in nm). */
  spectrum?: boolean;
}

export interface Chart {
  px: (x: number) => number;
  py: (y: number) => number;
  /** Zeichenfläche innerhalb der Achsen. */
  inner: Rect;
  /** Kurve aus `fn` in Stufen zeichnen. */
  curve: (fn: (x: number) => number, color: string, width?: number, dash?: number[]) => void;
}

export function chart(v: View, r: Rect, s: ChartSpec): Chart {
  box(v, r);
  const g = v.g;
  const ySize = Math.max(...s.yTicks.map((t) => measure(v, nf(v, t, s.yDigits ?? 0) + (s.yUnit ?? ''), 12)));
  const left = r.x + ySize + 14;
  const right = r.x + r.w - 14;
  const top = r.y + 30;
  // Am Handy entfällt die Zeile für den Achsentitel; die Einheit steht an der letzten Zahl
  const bottom = r.y + r.h - (s.spectrum ? 44 : 36) + (v.compact ? 15 : 0);
  const inner: Rect = { x: left, y: top, w: right - left, h: bottom - top };
  const px = (x: number) => left + ((x - s.x[0]) / (s.x[1] - s.x[0])) * inner.w;
  const py = (y: number) => bottom - ((y - s.y[0]) / (s.y[1] - s.y[0])) * inner.h;
  line(v, s.title, r.x + 10, r.y + 18, r.w - 20, { size: 13, weight: 700 });
  const few = inner.h < 80;
  const yTicks = few ? [s.yTicks[0]!, s.yTicks[s.yTicks.length - 1]!] : s.yTicks;
  yTicks.forEach((t) => {
    segment(v, left, py(t), right, py(t), withAlpha(v.th.text, 0.1), 1);
    text(v, nf(v, t, s.yDigits ?? 0) + (s.yUnit ?? ''), left - 5, py(t) + 4, { size: 12, color: v.th.muted, align: 'right' });
  });
  segment(v, left, bottom, right, bottom, v.th.muted, 1.2);
  segment(v, left, top, left, bottom, v.th.muted, 1.2);
  let labelY = bottom + 15;
  if (s.spectrum) {
    for (let x = 0; x < inner.w; x += 2) {
      g.fillStyle = lightCss(s.x[0] + ((x + 1) / inner.w) * (s.x[1] - s.x[0]));
      g.fillRect(left + x, bottom + 2, Math.min(2, inner.w - x), 7);
    }
    labelY = bottom + 23;
  }
  // Zahlen an der x-Achse ohne Überlappung
  let lastEnd = -Infinity;
  s.xTicks.forEach((t) => {
    const label = nf(v, t, s.xDigits ?? 0) + (v.compact && t === s.xTicks[s.xTicks.length - 1] ? (s.xShort ?? '') : '');
    const w = measure(v, label, 12);
    const x = Math.max(left + w / 2 - 6, Math.min(right - w / 2 + 6, px(t)));
    if (x - w / 2 < lastEnd + 5) return;
    lastEnd = x + w / 2;
    text(v, label, x, labelY, { size: 12, color: v.th.muted, align: 'center' });
  });
  if (!v.compact) line(v, s.xLabel, right, labelY + 15, r.w - 20, { size: 12, color: v.th.muted, align: 'right' });
  const curve = (fn: (x: number) => number, color: string, width = 2.4, dash: number[] = []) => {
    g.save();
    g.beginPath();
    g.rect(left - 1, top - 3, inner.w + 2, inner.h + 4);
    g.clip();
    g.strokeStyle = color;
    g.lineWidth = width;
    g.setLineDash(dash);
    g.lineJoin = 'round';
    g.beginPath();
    let pen = false;
    for (let i = 0; i <= inner.w; i += 1.5) {
      const x = s.x[0] + (i / inner.w) * (s.x[1] - s.x[0]);
      const y = fn(x);
      if (!Number.isFinite(y)) {
        pen = false;
        continue;
      }
      if (pen) g.lineTo(px(x), py(y));
      else g.moveTo(px(x), py(y));
      pen = true;
    }
    g.stroke();
    g.restore();
  };
  return { px, py, inner, curve };
}
