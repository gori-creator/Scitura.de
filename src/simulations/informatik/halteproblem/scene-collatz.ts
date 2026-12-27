/**
 * Ansicht „Collatz“: Startzahl wählen, Folge als Diagramm und Liste,
 * Schrittzahl und größter Wert.
 */
import { groupThousands, withAlpha, type Rect } from '../../../sim-core';
import { banner, box, buttonRow, heading, paragraph, text, wrap, type Button, type View } from './common';
import { QUICK_STARTS, type Collatz } from './model';
import { tileIfRoom } from './tiles';

export interface CollatzView {
  c: Collatz;
  /** Gezeigte Schritte (0 bis c.steps). */
  k: number;
  log: boolean;
  hidden: boolean;
  /** Weitergehen war gesperrt, weil die Lösung verdeckt ist. */
  blocked?: boolean;
}

/** Große ganze Zahl mit Dreiergruppen wie überall auf der Seite. */
export const big = (n: bigint | number): string => groupThousands(String(n));

/** Text der gezeigten Glieder, z. B. „7 → 22 → 11“. */
export function sequenceLines(v: View, s: CollatzView, width: number, maxLines: number): string[] {
  const shown = s.c.seq.slice(0, (s.hidden ? 0 : s.k) + 1).map(big);
  const lines = wrap(v, shown.join(' → '), width, 12.5, 400, true);
  if (lines.length <= maxLines) return lines;
  // Anfang und Ende zeigen
  const head = lines.slice(0, Math.max(1, maxLines - 3));
  return [...head, '…', ...lines.slice(lines.length - 2)].slice(0, maxLines);
}

function chart(v: View, r: Rect, s: CollatzView): void {
  box(v, r);
  const g = v.g;
  if (s.hidden) {
    paragraph(v, v.tr(s.blocked ? 'locked' : 'hidCollatz'), r.x + 12, r.y + 12, r.w - 24, { size: 13.5, maxLines: 4 });
    tileIfRoom(v, { x: r.x + 12, y: r.y + 90, w: r.w - 24, h: r.h - 100 }, 'lupe', '', 260);
    return;
  }
  const values = s.c.seq.map(Number);
  const top = Number(s.c.peak);
  const scale = (n: number) => (s.log ? Math.log10(Math.max(1, n)) : n);
  const max = Math.max(1e-9, scale(top));
  const px = r.x + 10;
  const py = r.y + 26;
  const pw = r.w - 20;
  const ph = r.h - 54;
  const span = Math.max(1, values.length - 1);
  const at = (i: number) => [px + (pw * i) / span, py + ph - (ph * scale(values[i]!)) / max] as const;
  text(v, v.tr(s.log ? 'chartLog' : 'chartLin'), r.x + 10, r.y + 17, { size: 12, color: v.th.muted });
  text(v, v.tr('peakLine', { p: big(s.c.peak) }), r.x + r.w - 10, r.y + 17, { size: 12, color: v.th.muted, align: 'right' });
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  g.setLineDash([4, 4]);
  g.lineWidth = 1;
  const start = py + ph - (ph * scale(values[0]!)) / max;
  g.beginPath();
  g.moveTo(px, start);
  g.lineTo(px + pw, start);
  g.stroke();
  g.setLineDash([]);
  g.strokeStyle = v.th.series[0]!;
  g.lineWidth = 2;
  g.beginPath();
  for (let i = 0; i <= s.k; i++) {
    const [x, y] = at(i);
    if (i) g.lineTo(x, y);
    else g.moveTo(x, y);
  }
  g.stroke();
  if (values.length <= 140) {
    g.fillStyle = v.th.series[0]!;
    for (let i = 0; i <= s.k; i++) {
      const [x, y] = at(i);
      g.beginPath();
      g.arc(x, y, 2.4, 0, Math.PI * 2);
      g.fill();
    }
  }
  const [cx, cy] = at(s.k);
  g.fillStyle = v.th.series[3]!;
  g.beginPath();
  g.arc(cx, cy, 5.5, 0, Math.PI * 2);
  g.fill();
  g.restore();
  text(v, v.tr('chartSteps', { k: s.k, n: s.c.steps }), r.x + r.w - 10, r.y + r.h - 6, { size: 11.5, color: v.th.muted, align: 'right' });
}

const quick = (s: CollatzView): Button[] => QUICK_STARTS.map((n) => ({ id: `cn${n}`, label: big(n), aria: `Start ${n}`, active: s.c.start === n }));

function stats(v: View, r: Rect, s: CollatzView, cols: number): number {
  const items: [string, string][] = [
    [v.tr('cStart'), big(s.c.start)],
    [v.tr('cSteps'), s.hidden ? '?' : big(s.c.steps)],
    [v.tr('cPeak'), s.hidden ? '?' : big(s.c.peak)],
    [v.tr('cNow'), s.hidden ? '?' : big(s.c.seq[s.k]!)],
  ];
  const gap = 5;
  const w = (r.w - gap * (cols - 1)) / cols;
  const h = 46;
  items.forEach(([label, value], i) => {
    const x = r.x + (i % cols) * (w + gap);
    const y = r.y + Math.floor(i / cols) * (h + gap);
    box(v, { x, y, w, h });
    text(v, label, x + 7, y + 16, { size: 11.5, color: v.th.muted });
    text(v, value, x + 7, y + 37, { size: value.length > 11 ? 12.5 : 16, weight: 700, mono: true });
  });
  return Math.ceil(items.length / cols) * (h + gap) - gap;
}

export function drawCollatz(v: View, r: Rect, s: CollatzView): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const done = !s.hidden && s.k >= s.c.steps;
  const msg = s.hidden ? v.tr(s.blocked ? 'locked' : 'hidCollatz') : done ? v.tr('cDone', { s: big(s.c.start), n: s.c.steps }) : v.tr('cRunning', { k: s.k });
  const seq = (sx: number, sy: number, sw: number, max: number): number => {
    heading(v, v.tr('cSeq'), sx, sy);
    const lines = sequenceLines(v, s, sw, max);
    lines.forEach((ln, i) => text(v, ln, sx, sy + 30 + i * 17, { size: 12.5, mono: true }));
    return 22 + lines.length * 17;
  };

  if (v.compact) {
    let y = r.y + 4;
    y += buttonRow(v, x, y, w, quick(s), 4) + 6;
    y += stats(v, { x, y, w, h: 0 }, s, 2) + 6;
    const ch = Math.max(150, Math.min(210, r.h * 0.27));
    chart(v, { x, y, w, h: ch }, s);
    y += ch + 6;
    // Verdeckt steht der Hinweis schon im Diagramm
    if (!s.hidden) y += banner(v, x, y, w, msg, done ? 'ok' : 'plain', 60) + 4;
    y += seq(x, y, w, 4) + 6;
    y += banner(v, x, y, w, v.tr('cOpen'), 'warn', 86) + 6;
    tileIfRoom(v, { x, y, w, h: r.y + r.h - 4 - y }, 'hagel', v.tr('cHail'), 170);
    return;
  }

  const lw = w - 232;
  let y = r.y + pad;
  y += buttonRow(v, x, y, lw, quick(s), 8) + 8;
  const ch = Math.max(180, r.h * 0.5);
  chart(v, { x, y, w: lw, h: ch }, s);
  y += ch + 8;
  const room = r.y + r.h - pad - y;
  seq(x, y, lw, Math.max(2, Math.floor((room - 24) / 17)));
  const sx = x + lw + 12;
  const sw = 220;
  let sy = r.y + pad;
  sy += stats(v, { x: sx, y: sy, w: sw, h: 0 }, s, 1) + 8;
  sy += banner(v, sx, sy, sw, v.tr('cOpen'), 'warn', 130) + 8;
  tileIfRoom(v, { x: sx, y: sy, w: sw, h: r.y + r.h - pad - sy }, 'hagel', v.tr('cHail'), 150);
}
