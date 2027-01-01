/** Ansicht „Lungenvolumen“: Spirometerkurve mit Atemzugvolumen, Reserven, Vital- und Restvolumen. */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { reserves, spiroAt, spiroDuration, TOTAL, VITAL, VOL } from './model';

export interface SpiroState {
  /** Belastung 0…100 % */
  b: number;
  /** Stelle auf der Kurve 0…1 */
  x: number;
  setB: (b: number) => void;
  setX: (x: number) => void;
}

export const bandColor = (v: PanelView, id: 'azv' | 'irv' | 'erv' | 'rv'): string => ({ azv: v.th.series[2]!, irv: v.th.series[0]!, erv: v.th.series[3]!, rv: v.th.muted })[id];

/** Regler von Ruhe bis sehr hoch */
export function slider(v: PanelView, x0: number, x1: number, y: number, b: number, color: string, setB: (b: number) => void): void {
  const g = v.g;
  roundRect(g, x0, y - 4, x1 - x0, 8, 4);
  g.fillStyle = withAlpha(v.th.text, 0.12);
  g.fill();
  const X = x0 + (b / 100) * (x1 - x0);
  if (b > 0) {
    roundRect(g, x0, y - 4, X - x0, 8, 4);
    g.fillStyle = color;
    g.fill();
  }
  g.beginPath();
  g.arc(X, y, 9, 0, Math.PI * 2);
  g.fillStyle = v.th.dark ? '#f2f5f9' : '#ffffff';
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = 3;
  g.stroke();
  label(v, v.tr('rest'), x0 - 8, y + 21, { size: 12, color: v.th.muted });
  label(v, v.tr('max'), x1 + 8, y + 21, { size: 12, color: v.th.muted, align: 'right' });
  v.grab('last', { x: x0 - 14, y: y - 18, w: x1 - x0 + 28, h: 38 }, (px) => setB(Math.max(0, Math.min(100, ((px - x0) / (x1 - x0)) * 100))));
}

/** Kurve mit Bändern; `marks` beschriftet die Bereiche rechts (Buchstaben oder Namen) */
export function spiroPlot(v: PanelView, a: Rect, b: number, pos: number, marks: ((id: 'azv' | 'irv' | 'erv' | 'rv') => string) | null): { X: (t: number) => number; invX: (px: number) => number } {
  const g = v.g;
  const dur = spiroDuration(b);
  const res = reserves(b);
  const left = a.x;
  const right = a.x + a.w;
  const X = (t: number) => left + (t / dur) * a.w;
  const Y = (l: number) => a.y + a.h - (l / 6) * a.h;
  const bands = [['rv', 0, VOL.rv], ['erv', VOL.rv, res.low], ['azv', res.low, res.high], ['irv', res.high, TOTAL]] as const;
  for (const [id, lo, hi] of bands) {
    g.fillStyle = withAlpha(bandColor(v, id), v.th.dark ? 0.24 : 0.14);
    g.fillRect(left, Y(hi), a.w, Math.max(0, Y(lo) - Y(hi)));
  }
  g.strokeStyle = v.th.grid;
  g.lineWidth = 1;
  for (let l = 0; l <= 6; l++) {
    g.beginPath();
    g.moveTo(left, Y(l));
    g.lineTo(right, Y(l));
    g.stroke();
    label(v, String(l), left - 7, Y(l), { size: 12, align: 'right', color: v.th.muted });
  }
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(left, a.y - 4);
  g.lineTo(left, a.y + a.h);
  g.lineTo(right + 4, a.y + a.h);
  g.stroke();
  for (let t = 0; t <= dur; t += dur > 20 ? 5 : 2) label(v, String(t), X(t), a.y + a.h + 12, { size: 12, align: 'center', color: v.th.muted });
  const line = (to: number, color: string, width: number) => {
    g.beginPath();
    const n = 320;
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * to;
      if (i) g.lineTo(X(t), Y(spiroAt(t, b).v));
      else g.moveTo(X(t), Y(spiroAt(t, b).v));
    }
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineJoin = 'round';
    g.stroke();
  };
  line(dur, withAlpha(v.th.text, 0.28), 1.6);
  // pos < 0: ganze Kurve ohne Stift (Übungsbild)
  const t = pos < 0 ? dur : pos * dur;
  if (t > 0) line(t, v.th.series[1]!, 3);
  g.beginPath();
  if (pos >= 0) g.arc(X(t), Y(spiroAt(t, b).v), 6.5, 0, Math.PI * 2);
  g.fillStyle = v.th.series[1]!;
  g.fill();
  g.strokeStyle = v.th.dark ? '#0f1620' : '#ffffff';
  g.lineWidth = 2;
  g.stroke();
  if (marks) {
    // Klammern rechts neben dem Diagramm
    for (const [id, lo, hi] of bands) {
      const c = bandColor(v, id);
      const y0 = Y(hi) + 1.5;
      const y1 = Y(lo) - 1.5;
      const x = right + 8;
      g.strokeStyle = c;
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(x - 4, y0);
      g.lineTo(x, y0);
      g.lineTo(x, y1);
      g.lineTo(x - 4, y1);
      g.stroke();
      label(v, marks(id), x + 7, (y0 + y1) / 2, { size: 14, weight: 750 });
    }
  }
  return { X, invX: (px) => (px - left) / a.w };
}

export function drawVolume(v: PanelView, r: Rect, s: SpiroState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const main: Rect = f.narrow ? { x: pad, y: pad, w: full, h: Math.round(H * 0.52) } : { x: pad, y: pad, w: Math.round(full * 0.64), h: H };
  const vals: Rect = f.narrow ? { x: pad, y: main.y + main.h + gap, w: full, h: H - main.h - gap } : { x: main.x + main.w + gap, y: pad, w: full - main.w - gap, h: H };
  const res = reserves(s.b);
  const rows = [
    ['irv', 'vIrv', res.irv],
    ['azv', 'vAzv', res.vt],
    ['erv', 'vErv', res.erv],
    ['rv', 'vRv', VOL.rv],
  ] as const;
  card(v, main, v.th.series[1]);
  clipTo(v, main, () => {
    const y = cardTitle(v, main, v.tr('vTitle'), v.th.series[1]!);
    // Foto eines Spirometers rechts neben der Überschrift
    const device = v.image('spirometer');
    if (device && main.w >= 300) drawImageFit(v.g, device, { x: main.x + main.w - 78, y: main.y + 4, w: 70, h: 52 });
    label(v, v.tr('axL'), main.x + inner, y + 4, { size: 12, color: v.th.muted });
    const bracket = f.narrow ? 0 : 62;
    const plot: Rect = { x: main.x + 34, y: y + 18, w: main.w - 34 - 14 - bracket, h: main.y + main.h - 40 - y - 18 };
    const a = spiroPlot(v, plot, s.b, s.x, null);
    label(v, v.tr('axT'), plot.x + plot.w, main.y + main.h - 10, { size: 12, align: 'right', color: v.th.muted });
    const part = v.tr(`vPart_${spiroAt(s.x * spiroDuration(s.b), s.b).part}`);
    label(v, part, main.x + inner, main.y + main.h - 10, { size: 13, weight: 700, color: v.th.series[1] });
    if (bracket) {
      // Vitalkapazität und Gesamtvolumen als Klammern
      const g = v.g;
      const Y = (l: number) => plot.y + plot.h - (l / 6) * plot.h;
      const brace = (x: number, lo: number, hi: number, text: string) => {
        g.strokeStyle = v.th.text;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x - 5, Y(hi));
        g.lineTo(x, Y(hi));
        g.lineTo(x, Y(lo));
        g.lineTo(x - 5, Y(lo));
        g.stroke();
        g.save();
        g.translate(x + 11, (Y(lo) + Y(hi)) / 2);
        g.rotate(-Math.PI / 2);
        label(v, text, 0, 0, { size: fit(v, text, 12.5, Y(lo) - Y(hi), 700), weight: 700, align: 'center' });
        g.restore();
      };
      brace(plot.x + plot.w + 10, VOL.rv, TOTAL, v.hide ? '?' : `${v.tr('vVk')} ${v.fmt.fixed(VITAL, 1)} L`);
      brace(plot.x + plot.w + 36, 0, TOTAL, v.hide ? '?' : `${v.tr('vTot')} ${v.fmt.fixed(TOTAL, 1)} L`);
    }
    v.grab('kurve', { x: plot.x - 6, y: plot.y, w: plot.w + 12, h: plot.h }, (px) => s.setX(Math.max(0, Math.min(1, a.invX(px)))));
  });
  card(v, vals);
  clipTo(v, vals, () => {
    const x = vals.x + inner;
    const w = vals.w - 2 * inner;
    const ty = vals.y + 16;
    label(v, `${v.tr('vLoad')}`, x, ty, { size: 14, weight: 700 });
    slider(v, x + 8, x + w - 8, ty + 24, s.b, v.th.series[1]!, s.setB);
    const list: [string, string, string | null][] = rows.map(([id, key, val]) => [v.tr(key), v.hide ? '?' : `${v.fmt.fixed(val, 1)} L`, bandColor(v, id)]);
    list.push([v.tr('vVk'), v.hide ? '?' : `${v.fmt.fixed(VITAL, 1)} L`, null], [v.tr('vTot'), v.hide ? '?' : `${v.fmt.fixed(TOTAL, 1)} L`, null]);
    const y0 = ty + 56;
    const noteH = f.narrow ? 30 : 92;
    const rh = Math.min(34, (vals.y + vals.h - y0 - noteH) / list.length);
    list.forEach(([name, val, color], i) => {
      const y = y0 + (i + 0.5) * rh;
      if (color) {
        roundRect(v.g, x, y - 7, 14, 14, 4);
        v.g.fillStyle = withAlpha(color, 0.75);
        v.g.fill();
      }
      label(v, name, x + 22, y, { size: fit(v, name, 14, w - 90, color ? 400 : 700), weight: color ? 400 : 700 });
      label(v, val, x + w, y, { size: 15, weight: 750, align: 'right' });
    });
    const ny = y0 + list.length * rh + 4;
    paragraph(v, v.tr('vNote'), x, ny, w, { size: f.narrow ? 11.5 : 12.5, color: v.th.muted, maxH: vals.y + vals.h - ny - (f.narrow ? 2 : 20) });
    if (!f.narrow) label(v, v.tr('vValues'), x, vals.y + vals.h - 12, { size: fit(v, v.tr('vValues'), 11.5, w), color: v.th.muted });
  });
}
