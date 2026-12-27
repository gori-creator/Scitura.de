/**
 * Ansicht „Schlüssel zählen“: Wie viele Schlüssel braucht eine Gruppe, wenn
 * alle mit allen geheim schreiben wollen? Links symmetrisch, rechts asymmetrisch.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { heading, paragraph, text, type View } from './common';
import { asymmetricKeys, symmetricKeys } from './model';
import { banner, drawKey, drawLock, symColor } from './scene-parts';
import { drawTile } from './tiles';

export interface CountState {
  n: number;
  /** Angetippte Person 0 … n − 1. */
  person: number | null;
  hidden: boolean;
}

/** Platz von Person i auf dem Kreis. */
export function seat(cx: number, cy: number, rad: number, n: number, i: number): { x: number; y: number } {
  const a = (2 * Math.PI * i) / n - Math.PI / 2;
  return { x: cx + rad * Math.cos(a), y: cy + rad * Math.sin(a) };
}

export function countMessage(v: Pick<View, 'tr'>, s: CountState): string {
  if (s.hidden) return v.tr('guess');
  const [a, b] = [symmetricKeys(s.n), asymmetricKeys(s.n)];
  if (s.person !== null) return v.tr('cPerson', { i: s.person + 1, m: s.n - 1 });
  return v.tr(a < b ? 'cLess' : a === b ? 'cSame' : 'cMore', { n: s.n, a, b, m: s.n - 1 });
}

export function drawCount(v: View, r: Rect, s: CountState): void {
  const x = 8;
  const w = r.w - 16;
  let y = 6;
  y += paragraph(v, v.tr('cTitle', { n: s.n }), x, y, w, { size: v.compact ? 14 : 16, weight: 700, maxLines: 2 }) + 6;
  const gap = v.compact ? 10 : 24;
  const cw = (w - gap) / 2;
  const h = v.compact ? cw + 6 : 268;
  const show = s.person ?? 0;
  (['sym', 'asym'] as const).forEach((kind, k) => {
    const cx = x + k * (cw + gap) + cw / 2;
    heading(v, v.tr(kind === 'sym' ? 'cSym' : 'cAsym'), x + k * (cw + gap), y + 12);
    const rad = Math.min(cw / 2 - 18, h / 2 - 20);
    const cy = y + 20 + h / 2;
    const g = v.g;
    if (kind === 'sym') {
      for (let i = 0; i < s.n; i++) {
        for (let j = i + 1; j < s.n; j++) {
          const own = i === show || j === show;
          const [a, b] = [seat(cx, cy, rad, s.n, i), seat(cx, cy, rad, s.n, j)];
          g.save();
          g.strokeStyle = own ? symColor(v) : withAlpha(v.th.text, s.n > 12 ? 0.14 : 0.24);
          g.lineWidth = own ? 2.4 : 1.2;
          g.beginPath();
          g.moveTo(a.x, a.y);
          g.lineTo(b.x, b.y);
          g.stroke();
          g.restore();
        }
      }
    }
    const pr = Math.max(9, Math.min(17, (Math.PI * rad) / s.n - 2));
    for (let i = 0; i < s.n; i++) {
      const q = seat(cx, cy, rad, s.n, i);
      const own = i === show;
      g.save();
      g.beginPath();
      g.arc(q.x, q.y, pr, 0, Math.PI * 2);
      g.fillStyle = v.th.bg;
      g.fill();
      g.fillStyle = withAlpha(v.th.series[own ? 0 : 3]!, own ? 0.4 : 0.18);
      g.fill();
      g.strokeStyle = v.th.series[own ? 0 : 3]!;
      g.lineWidth = own ? 2.5 : 1.2;
      g.stroke();
      g.restore();
      text(v, String(i + 1), q.x, q.y + 0.5, { size: pr > 12 ? 12.5 : 11, weight: 700, align: 'center', base: 'middle' });
      if (kind === 'asym' && (rad > 90 || s.n <= 8)) {
        // Schlüsselpaar nach innen versetzt
        const gap = rad > 90 ? 17 + 8 * (Math.abs(q.x - cx) / rad) : 13 + 6 * (Math.abs(q.x - cx) / rad);
        const inner = seat(cx, cy, rad - pr - gap, s.n, i);
        const size = s.n > 12 ? 11 : rad > 90 ? 17 : 12;
        drawLock(v, inner.x - size * 0.5, inner.y, size, v.th.series[own ? 0 : 3]!, true);
        drawKey(v, inner.x + size * 0.6, inner.y, size, v.th.series[own ? 0 : 3]!);
      }
      const t = Math.max(pr, Math.min(22, (Math.PI * rad) / s.n));
      v.hit(`seat${kind === 'sym' ? '' : 'b'}${i}`, { x: q.x - t, y: q.y - t, w: 2 * t, h: 2 * t }, kind === 'sym' ? v.tr('cSeat', { i: i + 1 }) : undefined);
    }
  });
  y += h + 30;
  // Zahlen und Balken
  const [a, b] = [symmetricKeys(s.n), asymmetricKeys(s.n)];
  const max = Math.max(a, b);
  const g = v.g;
  const rows: [string, string, number, string][] = [
    [v.tr('cSym'), v.tr('cFormSym', { n: s.n, m: s.n - 1, r: s.hidden ? '?' : a }), a, symColor(v)],
    [v.tr('cAsym'), v.tr('cFormAsym', { n: s.n, r: s.hidden ? '?' : b }), b, v.th.series[3]!],
  ];
  const tw = v.compact ? 0 : 190;
  const bw = w - (tw ? tw + 16 : 0);
  for (const [label, form, value, col] of rows) {
    text(v, label, x, y + 13, { size: 13, weight: 700 });
    text(v, form, x + bw, y + 13, { size: 13.5, weight: 600, align: 'right', mono: true });
    g.save();
    roundRect(g, x, y + 19, bw, 11, 4);
    g.fillStyle = withAlpha(v.th.text, 0.07);
    g.fill();
    if (!s.hidden) {
      roundRect(g, x, y + 19, Math.max(5, (bw * value) / max), 11, 4);
      g.fillStyle = withAlpha(col, 0.8);
      g.fill();
    }
    g.restore();
    y += 38;
  }
  const by = y;
  y += banner(v, x, y + 2, bw, countMessage(v, s), 'info') + 10;
  if (tw) drawTile(v, { x: x + w - tw, y: by - 76, w: tw, h: r.h - by + 70 }, 'bund', v.tr('tileRing'));
  else if (r.h - y > 80) drawTile(v, { x, y, w, h: r.h - y - 4 }, 'bund', v.tr('tileRing'));
}
