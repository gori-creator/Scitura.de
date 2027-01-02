/**
 * Ansicht „Wachstum“: aus einer Zelle werden 2, 4, 8 …; darunter die
 * Teilung von Tier- und Pflanzenzelle im Vergleich.
 */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, label, paragraph, T, type BioView } from '../../../sim-core/bio';
import { drawCell } from './cell';
import { cellsAfter } from './model';

export interface GrowthState {
  g: number;
  hidden: boolean;
}

const superscript = (n: number): string => String(n).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);

/** Zellen als Haufen (Sonnenblumen-Anordnung) */
function heap(v: BioView, cx: number, cy: number, R: number, n: number): void {
  const g = v.g;
  const c = bioColors(v.th);
  const rc = Math.min(R * 0.62, (R * (n <= 16 ? 0.78 : 0.93)) / Math.sqrt(n));
  const fine = rc > 7;
  const fill = mixColor(c.cytoplasm, c.protein, 0.2);
  for (let i = n - 1; i >= 0; i--) {
    const d = n === 1 ? 0 : (R - rc) * Math.sqrt((i + 0.5) / n);
    const a = i * 2.39996;
    const x = cx + Math.cos(a) * d;
    const y = cy + Math.sin(a) * d;
    if (fine) {
      const grad = g.createRadialGradient(x - rc * 0.35, y - rc * 0.4, rc * 0.1, x, y, rc);
      grad.addColorStop(0, mixColor(fill, '#ffffff', v.th.dark ? 0.15 : 0.65));
      grad.addColorStop(1, mixColor(fill, c.protein, 0.2));
      g.fillStyle = grad;
    } else g.fillStyle = fill;
    g.beginPath();
    g.arc(x, y, rc, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = c.membrane;
    g.lineWidth = Math.max(0.6, Math.min(2.5, rc * 0.08));
    g.stroke();
    g.fillStyle = withAlpha(c.nucleus, 0.85);
    g.beginPath();
    g.arc(x, y, rc * 0.42, 0, Math.PI * 2);
    g.fill();
  }
}

function growth(v: BioView, r: Rect, s: GrowthState): void {
  const accent = v.th.series[0]!;
  card(v, r, accent);
  const top = cardTitle(v, r, T(v, `Nach ${s.g} ${s.g === 1 ? 'Teilungsrunde' : 'Teilungsrunden'}`, `After ${s.g} ${s.g === 1 ? 'round' : 'rounds'} of division`), accent);
  const n = cellsAfter(s.g);
  const h = r.y + r.h - top - 10;
  const wide = r.w > r.h * 1.25;
  const R = Math.max(30, wide ? Math.min(h / 2, r.w * 0.27) : Math.min(r.w / 2 - 16, (h - 96) / 2));
  const cx = wide ? r.x + r.w * 0.3 : r.x + r.w / 2;
  const cy = wide ? top + h / 2 : top + R;
  heap(v, cx, cy, R, n);
  const tx = wide ? r.x + r.w * 0.74 : r.x + r.w / 2;
  let y = wide ? top + h * 0.22 : top + 2 * R + 22;
  const big = wide ? 46 : 30;
  label(v, s.hidden ? '?' : String(n), tx, y, { size: big, weight: 800, align: 'center', color: accent });
  y += big * 0.55 + 12;
  label(v, n === 1 ? T(v, 'Zelle', 'cell') : T(v, 'Zellen', 'cells'), tx, y, { size: 14, align: 'center', color: v.th.muted });
  y += 24;
  label(v, s.hidden ? T(v, 'Rechne: 2 hoch ?', 'Work out: 2 to the ?') : `2${superscript(s.g)} = ${n}`, tx, y, { size: 17, weight: 700, align: 'center' });
  if (wide && r.y + r.h - y > 60) paragraph(v, T(v, 'Jede Runde verdoppelt die Zahl. Alle Zellen sind erbgleich.', 'Each round doubles the number. All cells are genetically identical.'), r.x + r.w * 0.56, y + 20, r.w * 0.4, { size: 13, color: v.th.muted, maxH: r.y + r.h - y - 28 });
  // Reihe 1, 2, 4 …
  if (wide) return;
  if (r.y + r.h - y > 34) {
    const k = Math.min(11, s.g + 1);
    const w = (r.w - 24) / 11;
    for (let i = 0; i < k; i++) {
      roundRect(v.g, r.x + 12 + i * w + 1, r.y + r.h - 24, w - 2, 16, 4);
      v.g.fillStyle = withAlpha(accent, i === s.g ? 0.35 : 0.12);
      v.g.fill();
      label(v, s.hidden && i === s.g ? '?' : String(2 ** i), r.x + 12 + (i + 0.5) * w, r.y + r.h - 16, { size: 11, align: 'center' });
    }
  }
}

function compare(v: BioView, r: Rect, plant: boolean): void {
  const accent = plant ? v.th.series[2]! : v.th.series[1]!;
  card(v, r, accent);
  const top = cardTitle(v, r, plant ? T(v, 'Pflanzenzelle', 'Plant cell') : T(v, 'Tierzelle', 'Animal cell'), accent);
  const text = plant ? T(v, 'Zellplatte wächst von innen nach außen. Keine Centriolen.', 'A cell plate grows from the inside out. No centrioles.') : T(v, 'Die Zelle schnürt sich von außen ein. Mit Centriolen.', 'The cell pinches in from outside. With centrioles.');
  const th = paragraph(v, text, r.x + 12, 0, r.w - 24, { size: 12.5, draw: false });
  const textH = Math.min(th, 52);
  drawCell(v, { x: r.x + 6, y: top - 4, w: r.w - 12, h: r.y + r.h - top - textH - 6 }, { t: 82, plant, mini: r.w < 200 });
  paragraph(v, text, r.x + 12, r.y + r.h - textH - 8, r.w - 24, { size: 12.5, color: v.th.muted, maxH: textH + 2 });
}

export function drawGrowthView(v: BioView, r: Rect, s: GrowthState): void {
  const pad = 12;
  const gap = 10;
  const inner: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  if (r.w >= 640) {
    const left = Math.round(inner.w * 0.6);
    const rw = inner.w - left - gap;
    const h = (inner.h - gap) / 2;
    growth(v, { x: inner.x, y: inner.y, w: left, h: inner.h }, s);
    compare(v, { x: inner.x + left + gap, y: inner.y, w: rw, h }, false);
    compare(v, { x: inner.x + left + gap, y: inner.y + h + gap, w: rw, h }, true);
  } else {
    const gh = Math.round(inner.h - Math.min(206, inner.h * 0.36));
    const w = (inner.w - gap) / 2;
    growth(v, { x: inner.x, y: inner.y, w: inner.w, h: gh }, s);
    compare(v, { x: inner.x, y: inner.y + gh + gap, w, h: inner.h - gh - gap }, false);
    compare(v, { x: inner.x + w + gap, y: inner.y + gh + gap, w, h: inner.h - gh - gap }, true);
  }
}
