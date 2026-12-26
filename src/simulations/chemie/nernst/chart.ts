/**
 * Kleines Liniendiagramm auf einer Karte: Geraden E(lg c), ΔE(lg Q), E(pH)
 * und Verläufe U(t). Achsen mit „schönen“ Schritten, Linien, Messpunkte,
 * senkrechte und waagerechte Marken mit Beschriftung, Legende.
 */
import { drawCard, subText, withAlpha } from '../../../sim-core';
import type { ChemTheme } from '../../../sim-core/chem';
import type { Box } from './util';

export interface ChartSeries {
  points: readonly (readonly [number, number])[];
  color: string;
  width?: number;
  dash?: number[];
  /** Name in der Legende. */
  label?: string;
  /** Beschriftung am rechten Ende der Linie. */
  endLabel?: string;
}

export interface ChartPoint {
  x: number;
  y: number;
  color: string;
  r?: number;
  /** Ring um den Punkt (aktueller Zustand). */
  ring?: boolean;
  label?: string;
}

export interface ChartMark {
  value: number;
  color: string;
  label?: string;
  dash?: number[];
}

export interface ChartOptions {
  theme: ChemTheme;
  title: string;
  xLabel: string;
  yLabel: string;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  fmtX: (v: number) => string;
  fmtY: (v: number) => string;
  series: readonly ChartSeries[];
  points?: readonly ChartPoint[];
  vMarks?: readonly ChartMark[];
  hMarks?: readonly ChartMark[];
  /** Feste Schrittweiten (sonst automatisch). */
  xStep?: number;
  yStep?: number;
  /** Bereich hinterlegen (z. B. „Umpolung“), x-Grenzen und Farbe. */
  band?: { from: number; to: number; color: string; label?: string };
}

/** Abbildung von Werten auf die Fläche (für Antippen und Zusatzgrafik). */
export interface ChartFrame {
  left: number;
  right: number;
  top: number;
  bottom: number;
  X: (x: number) => number;
  Y: (y: number) => number;
  /** Umkehrung von X (für Antippen). */
  invX: (px: number) => number;
}

/** Kleinste „schöne“ Schrittweite (1, 2, 5 · 10ⁿ) ≥ raw. */
export function niceStep(raw: number): number {
  if (!Number.isFinite(raw) || raw <= 0) return 1;
  const e = Math.floor(Math.log10(raw));
  const b = 10 ** e;
  const m = raw / b;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * b;
}

/** Vielfache von `step` im Bereich, ohne Rundungsreste. */
export function ticks(min: number, max: number, step: number): number[] {
  const out: number[] = [];
  const first = Math.ceil(min / step - 1e-9);
  const last = Math.floor(max / step + 1e-9);
  for (let k = first; k <= last && out.length < 200; k++) out.push(Number((k * step).toPrecision(12)));
  return out;
}

/** Diagramm zeichnen; gibt die Abbildung zurück. */
export function drawChart(g: CanvasRenderingContext2D, r: Box, o: ChartOptions): ChartFrame {
  const t = o.theme;
  drawCard(g, r, t);
  const narrow = r.w < 360;
  const left = r.x + (narrow ? 44 : 52);
  const right = r.x + r.w - 14;
  const top = r.y + 46;
  const bottom = r.y + r.h - 34;
  const X = (x: number) => left + ((right - left) * (x - o.xMin)) / Math.max(1e-12, o.xMax - o.xMin);
  const Y = (y: number) => bottom - ((bottom - top) * (y - o.yMin)) / Math.max(1e-12, o.yMax - o.yMin);
  const invX = (px: number) => o.xMin + ((px - left) / Math.max(1, right - left)) * (o.xMax - o.xMin);
  const frame: ChartFrame = { left, right, top, bottom, X, Y, invX };
  subText(g, o.title, r.x + 14, r.y + 18, { size: 13, family: t.font, weight: 700, color: t.text, align: 'left', baseline: 'middle' });
  if (right - left < 40 || bottom - top < 30) return frame;

  // Hinterlegter Bereich
  if (o.band) {
    const a = Math.max(o.xMin, Math.min(o.band.from, o.band.to));
    const b = Math.min(o.xMax, Math.max(o.band.from, o.band.to));
    if (b > a) {
      g.save();
      g.fillStyle = withAlpha(o.band.color, t.dark ? 0.16 : 0.1);
      g.fillRect(X(a), top, X(b) - X(a), bottom - top);
      g.restore();
      if (o.band.label) subText(g, o.band.label, (X(a) + X(b)) / 2, top + 12, { size: 11, family: t.font, weight: 700, color: o.band.color, halo: t.bg, haloWidth: 3, baseline: 'middle' });
    }
  }

  // Gitter und Zahlen
  const ys = o.yStep ?? niceStep((o.yMax - o.yMin) / 5);
  const xs = o.xStep ?? niceStep((o.xMax - o.xMin) / (narrow ? 4 : 6));
  g.save();
  g.strokeStyle = withAlpha(t.grid, 0.9);
  g.lineWidth = 1;
  g.font = `500 11px ${t.font}`;
  g.fillStyle = t.muted;
  g.textAlign = 'right';
  g.textBaseline = 'middle';
  for (const v of ticks(o.yMin, o.yMax, ys)) {
    const yy = Y(v);
    g.beginPath();
    g.moveTo(left, yy);
    g.lineTo(right, yy);
    g.stroke();
    g.fillText(o.fmtY(v), left - 5, yy);
  }
  g.textAlign = 'center';
  g.textBaseline = 'top';
  for (const v of ticks(o.xMin, o.xMax, xs)) {
    const xx = X(v);
    g.beginPath();
    g.moveTo(xx, top);
    g.lineTo(xx, bottom);
    g.stroke();
    g.fillText(o.fmtX(v), xx, bottom + 4);
  }
  // Achsen (Nulllinie kräftiger, falls im Bereich)
  g.strokeStyle = t.axis;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(left, top);
  g.lineTo(left, bottom);
  g.lineTo(right, bottom);
  g.stroke();
  if (o.yMin < 0 && o.yMax > 0) {
    g.strokeStyle = withAlpha(t.axis, 0.7);
    g.beginPath();
    g.moveTo(left, Y(0));
    g.lineTo(right, Y(0));
    g.stroke();
  }
  g.restore();
  subText(g, o.xLabel, right, bottom + 22, { size: 11, family: t.font, weight: 600, color: t.muted, align: 'right', baseline: 'middle' });
  subText(g, o.yLabel, left + 4, top - 10, { size: 11, family: t.font, weight: 600, color: t.muted, align: 'left', baseline: 'middle' });

  // Marken
  g.save();
  for (const m of o.vMarks ?? []) {
    if (m.value < o.xMin || m.value > o.xMax) continue;
    g.strokeStyle = withAlpha(m.color, 0.75);
    g.lineWidth = 1.4;
    g.setLineDash(m.dash ?? [4, 4]);
    g.beginPath();
    g.moveTo(X(m.value), top);
    g.lineTo(X(m.value), bottom);
    g.stroke();
  }
  for (const m of o.hMarks ?? []) {
    if (m.value < o.yMin || m.value > o.yMax) continue;
    g.strokeStyle = withAlpha(m.color, 0.75);
    g.lineWidth = 1.4;
    g.setLineDash(m.dash ?? [4, 4]);
    g.beginPath();
    g.moveTo(left, Y(m.value));
    g.lineTo(right, Y(m.value));
    g.stroke();
  }
  g.restore();

  // Linien
  g.save();
  g.beginPath();
  g.rect(left, top - 2, right - left, bottom - top + 4);
  g.clip();
  for (const s of o.series) {
    if (s.points.length < 2) continue;
    g.strokeStyle = s.color;
    g.lineWidth = s.width ?? 2.4;
    g.lineJoin = 'round';
    g.setLineDash(s.dash ?? []);
    g.beginPath();
    s.points.forEach(([x, y], i) => (i === 0 ? g.moveTo(X(x), Y(y)) : g.lineTo(X(x), Y(y))));
    g.stroke();
  }
  g.restore();

  // Beschriftung der Marken und Linienenden (mit Abstand untereinander)
  const taken: number[] = [];
  const freeY = (y: number) => {
    let yy = y;
    for (let k = 0; k < 8; k++) {
      if (!taken.some((v) => Math.abs(v - yy) < 13)) break;
      yy += 13;
    }
    taken.push(yy);
    return yy;
  };
  for (const s of o.series) {
    if (!s.endLabel || s.points.length < 1) continue;
    // letzter Punkt im sichtbaren Bereich
    const vis = s.points.filter(([x, y]) => x >= o.xMin && x <= o.xMax && y >= o.yMin && y <= o.yMax);
    const last = vis[vis.length - 1];
    if (!last) continue;
    // Bei fallenden Linien liegt die Linie links vom Ende höher: Beschriftung darüber setzen
    g.save();
    g.font = `700 11px ${t.font}`;
    const lw = g.measureText(s.endLabel).width;
    g.restore();
    const end = Math.min(right - 2, X(last[0]));
    const prev = vis[vis.length - 2];
    const rise = prev && X(last[0]) !== X(prev[0]) ? (Y(last[1]) - Y(prev[1])) / (X(last[0]) - X(prev[0])) : 0;
    const yy = freeY(Y(last[1]) - 9 - Math.max(0, rise * lw));
    subText(g, s.endLabel, end, yy, { size: 11, family: t.font, weight: 700, color: s.color, align: 'right', halo: t.bg, haloWidth: 3, baseline: 'middle' });
  }
  for (const m of o.hMarks ?? []) {
    if (!m.label || m.value < o.yMin || m.value > o.yMax) continue;
    // ganz oben läge die Beschriftung auf der Achsenbezeichnung: dann unter die Linie
    const yy = freeY(Y(m.value) - 9 < top + 6 ? Y(m.value) + 10 : Y(m.value) - 9);
    subText(g, m.label, left + 6, yy, { size: 11, family: t.font, weight: 700, color: m.color, align: 'left', halo: t.bg, haloWidth: 3, baseline: 'middle' });
  }
  for (const m of o.vMarks ?? []) {
    if (!m.label || m.value < o.xMin || m.value > o.xMax) continue;
    const xx = X(m.value);
    const alignRight = xx > (left + right) / 2;
    // Höhe wählen, an der keine Kurve durch die Beschriftung läuft
    const crossing = o.series.flatMap((s) => {
      for (let i = 1; i < s.points.length; i++) {
        const [x0, y0] = s.points[i - 1]!;
        const [x1, y1] = s.points[i]!;
        if (m.value >= x0 && m.value <= x1 && x1 > x0) return [Y(y0 + ((y1 - y0) * (m.value - x0)) / (x1 - x0))];
      }
      return [];
    });
    const ly = [bottom - 12, bottom - 30, top + 28, (top + bottom) / 2].find((y) => crossing.every((c) => Math.abs(c - y) > 16)) ?? bottom - 12;
    subText(g, m.label, xx + (alignRight ? -5 : 5), ly, { size: 11, family: t.font, weight: 700, color: m.color, align: alignRight ? 'right' : 'left', halo: t.bg, haloWidth: 3, baseline: 'middle' });
  }

  // Punkte; Beschriftungen weichen einander aus (erst oben, sonst unten)
  const placed: { x: number; y: number; w: number }[] = [];
  for (const p of o.points ?? []) {
    if (p.x < o.xMin - 1e-9 || p.x > o.xMax + 1e-9) continue;
    const px = X(p.x);
    const py = Y(Math.max(o.yMin, Math.min(o.yMax, p.y)));
    g.save();
    if (p.ring) {
      g.strokeStyle = withAlpha(p.color, 0.45);
      g.lineWidth = 5;
      g.beginPath();
      g.arc(px, py, Math.max(0, (p.r ?? 5) + 4), 0, Math.PI * 2);
      g.stroke();
    }
    g.fillStyle = p.color;
    g.strokeStyle = t.bg;
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(px, py, Math.max(0, p.r ?? 5), 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.restore();
    if (p.label) {
      const alignR = px > right - 60;
      const lx = px + (alignR ? -8 : 8);
      g.save();
      g.font = `700 11.5px ${t.font}`;
      const lw = g.measureText(p.label).width;
      g.restore();
      const x0 = alignR ? lx - lw : lx;
      const hits = (yy: number) => placed.some((q) => Math.abs(q.y - yy) < 14 && x0 < q.x + q.w + 4 && q.x < x0 + lw + 4);
      // steigende Gerade durch den Punkt: rechts davon läuft sie oben, die Beschriftung gehört darunter
      const rising = o.series.some((s) => s.points.length > 1 && s.points[s.points.length - 1]![1] > s.points[0]![1]);
      let above = py > top + 24 && !(rising && !alignR && py + 22 < bottom);
      if (hits(py + (above ? -14 : 14)) && !hits(py + (above ? 14 : -14))) above = !above;
      // ganz oben rechts: links neben den Punkt (unter ihm läuft die steigende Gerade)
      const ly = !above && alignR && py <= top + 24 ? py - 2 : py + (above ? -14 : 14);
      placed.push({ x: x0, y: ly, w: lw });
      // Plakette: Geraden und Marken laufen nicht durch den Text
      g.save();
      g.fillStyle = withAlpha(t.bg, 0.92);
      g.fillRect(x0 - 3, ly - 8, lw + 6, 16);
      g.restore();
      subText(g, p.label, lx, ly, {
        size: 11.5,
        family: t.font,
        weight: 700,
        color: p.color,
        align: alignR ? 'right' : 'left',
        halo: t.bg,
        haloWidth: 3,
        baseline: 'middle',
      });
    }
  }

  // Legende rechts neben dem Titel (entfällt, wenn sie nicht daneben passt)
  g.save();
  g.font = `700 13px ${t.font}`;
  const titleEnd = r.x + 14 + g.measureText(o.title).width + 16;
  g.restore();
  let lx = r.x + r.w - 14;
  for (const s of [...o.series].reverse()) {
    if (!s.label) continue;
    g.save();
    g.font = `600 11px ${t.font}`;
    const w = g.measureText(s.label).width;
    g.restore();
    if (lx - w - 20 < titleEnd) break;
    subText(g, s.label, lx, r.y + 18, { size: 11, family: t.font, weight: 600, color: s.color, align: 'right', baseline: 'middle' });
    g.save();
    g.strokeStyle = s.color;
    g.lineWidth = 2.4;
    g.setLineDash(s.dash ?? []);
    g.beginPath();
    g.moveTo(lx - w - 18, r.y + 18);
    g.lineTo(lx - w - 5, r.y + 18);
    g.stroke();
    g.restore();
    lx -= w + 30;
  }
  return frame;
}
