/** Ansicht „Abfall“: Wie lange strahlen Stoffe aus verbrauchtem Brennstoff? */
import { withAlpha, type Rect } from '../../../sim-core';
import { badColor, card, chips, columns, dot, mainColor, note, okColor, say, segment, table, text, title, warnColor, type View } from './common';
import { remaining, WASTE } from './model';
import { photoGrid } from './tiles';

export interface WasteState {
  /** Zeit seit Ende der Kettenreaktion als Zehnerpotenz in Jahren */
  lt: number;
}

export function timeText(v: Pick<View, 'lang' | 'fmt'>, lt: number): string {
  const y = 10 ** lt;
  if (y < 1) return say(v, `${v.fmt.num(y * 365.25, 0)}\u00a0Tagen`, `${v.fmt.num(y * 365.25, 0)}\u00a0days`);
  return say(v, `${v.fmt.num(y, y < 10 ? 1 : 0)}\u00a0Jahren`, `${v.fmt.num(y, y < 10 ? 1 : 0)}\u00a0years`);
}

export function percentText(v: Pick<View, 'fmt'>, share: number): string {
  const p = share * 100;
  if (p > 0 && p < 0.001) return `< ${v.fmt.num(0.001, 3)}\u00a0%`;
  return `${v.fmt.num(p, p < 1 ? 3 : p < 10 ? 1 : 0)}\u00a0%`;
}

const sup = (n: number): string =>
  String(n)
    .replace('-', '⁻')
    .replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);

const colorsOf = (v: View): string[] => [warnColor(v), badColor(v), okColor(v), mainColor(v)];

/** Halbwertszeit mit Einheit. */
export function halfLifeText(v: Pick<View, 'lang' | 'fmt'>, T: number): string {
  if (T < 1) return say(v, `${v.fmt.num(T * 365.25, 0)}\u00a0Tage`, `${v.fmt.num(T * 365.25, 0)}\u00a0days`);
  return say(v, `${v.fmt.num(T, 0)}\u00a0Jahre`, `${v.fmt.num(T, 0)}\u00a0years`);
}

function plot(v: View, r: Rect, s: WasteState): void {
  const th = v.th;
  card(v, r);
  const x0 = r.x + 46;
  const x1 = r.x + r.w - 14;
  const y0 = r.y + r.h - 34;
  const y1 = r.y + 30;
  const X = (lt: number) => x0 + ((lt + 2) / 7) * (x1 - x0);
  const Y = (p: number) => y0 - p * (y0 - y1);
  for (const p of [0, 0.25, 0.5, 0.75, 1]) {
    segment(v, x0, Y(p), x1, Y(p), withAlpha(th.text, 0.1), 1);
    text(v, `${p * 100}\u00a0%`, x0 - 4, Y(p) + 4, { size: 12, color: th.muted, align: 'right' });
  }
  for (let e = -2; e <= 5; e++) {
    segment(v, X(e), y0, X(e), y0 + 4, th.muted, 1);
    if (r.w > 420 || e % 2 === 0) text(v, `10${sup(e)}`, X(e), y0 + 17, { size: 12, color: th.muted, align: 'center' });
  }
  segment(v, x0, y0, x1, y0, th.muted, 1);
  text(v, say(v, 'noch vorhanden', 'still there'), r.x + 8, r.y + 18, { size: 12, weight: 700 });
  text(v, say(v, 't in Jahren', 't in years'), x1, y0 + 31, { size: 12, color: th.muted, align: 'right' });
  const cols = colorsOf(v);
  WASTE.forEach((w, k) => {
    v.g.save();
    v.g.strokeStyle = cols[k]!;
    v.g.lineWidth = 2.5;
    v.g.setLineDash(k === 2 ? [7, 4] : []);
    v.g.beginPath();
    for (let i = 0; i <= 140; i++) {
      const lt = -2 + i * 0.05;
      const y = Y(remaining(w.T, 10 ** lt));
      if (i) v.g.lineTo(X(lt), y);
      else v.g.moveTo(X(lt), y);
    }
    v.g.stroke();
    v.g.restore();
  });
  segment(v, X(s.lt), y0, X(s.lt), y1, th.text, 1.5, 0, [5, 4]);
  if (!v.hidden) WASTE.forEach((w, k) => dot(v, X(s.lt), Y(remaining(w.T, 10 ** s.lt)), 4.5, cols[k]!));
}

export function drawWaste(v: View, r: Rect, s: WasteState): void {
  title(v, `${say(v, 'Abfall nach', 'Waste after')} ${timeText(v, s.lt)}`, r.w);
  const { left, right, wide } = columns(v, r, 32, 0.56);
  const ph = wide ? left.h * 0.62 : Math.min(left.w * 0.7, 260);
  plot(v, { x: left.x, y: left.y, w: left.w, h: ph }, s);
  let y = left.y + ph + 8;
  y +=
    chips(
      v,
      left.x,
      y,
      left.w,
      (
        [
          ['-1.1', -1.1, say(v, '1 Monat', '1 month')],
          ['1', 1, say(v, '10\u00a0Jahre', '10\u00a0years')],
          ['2', 2, say(v, '100\u00a0Jahre', '100\u00a0years')],
          ['4', 4, say(v, '10\u00a0000\u00a0J.', '10,000 y')],
        ] as const
      ).map(([id, value, label]) => ({ id: `lt-${id}`, label, active: Math.abs(s.lt - value) < 0.05 })),
      4,
      32,
    ) + 8;
  const x = wide ? right.x : left.x;
  const w = wide ? right.w : left.w;
  let ry = wide ? right.y : y;
  const t = 10 ** s.lt;
  const cols = colorsOf(v);
  const rows = WASTE.map((n) => [n.name[v.lang], halfLifeText(v, n.T), v.hidden ? '?' : percentText(v, remaining(n.T, t))]);
  const rowH = 22;
  const th0 = table(v, x, ry, w, [say(v, 'Stoff', 'substance'), say(v, 'Halbwertszeit', 'half-life'), say(v, 'Rest', 'left')], rows, { widths: [1.3, 1.1, 1], rowH });
  // Farbmarken wie in der Kurve
  WASTE.forEach((_, k) => {
    v.g.fillStyle = cols[k]!;
    v.g.fillRect(x + 2, ry + (k + 1) * rowH + 4, 4, rowH - 8);
  });
  ry += th0 + 8;
  ry += note(
    v,
    x,
    ry,
    w,
    say(
      v,
      'Iod, Cäsium und Strontium sind Spaltprodukte. Plutonium entsteht, wenn Uran-238 Neutronen einfängt. Die Kurven zeigen den Rest jedes Stoffs, nicht die gesamte Strahlung.',
      'Iodine, caesium and strontium are fission products. Plutonium forms when uranium-238 captures neutrons. The curves show what is left of each substance, not the total radiation.',
    ),
  ) + 8;
  const bottom = r.y + r.h - 8;
  photoGrid(v, x, ry, w, bottom, ['becken', 'cask', 'stollen', 'salz'], 160);
  if (wide) photoGrid(v, left.x, y, left.w, bottom, ['brennelement', 'zaehlrohr', 'blei'], 140);
}
