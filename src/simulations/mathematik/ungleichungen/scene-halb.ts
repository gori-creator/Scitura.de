/** Ansicht „Zwei Variablen“: Halbebene mit Probepunkt, Ursprungsprobe und Punktetabelle. */
import { type Plot, type Rect } from '../../../sim-core';
import { cardRows, num, sym, term, type Row, type View } from './common';
import { holds, inHalfPlane, type Rel } from './model';

export const H_RANGE: [number, number] = [-6, 6];

export const halbRegion = (W: number, H: number): Rect => (W < 560 ? { x: 0, y: 0, w: W, h: Math.round(H * 0.56) } : { x: 0, y: 0, w: Math.round(W * 0.62), h: H });

export function drawHalb(v: View, plot: Plot, scanning: boolean, frac: number): void {
  const { th, p, W, H } = v;
  const r = p.rel as Rel;
  const hf = (x: number) => p.m * x + p.n;
  const below = r === 'lt' || r === 'le';
  const strict = r === 'lt' || r === 'gt';
  plot.begin();
  if (!v.veiled) plot.fillBetween(hf, () => (below ? -1e4 : 1e4), H_RANGE[0] - 1, H_RANGE[1] + 1, { fill: th.series[2]!, alpha: 0.16 });
  plot.grid({ minor: false });
  plot.axes();
  if (!v.veiled) {
    if (scanning) {
      // alle Gitterpunkte Zeile für Zeile prüfen
      const shown = Math.floor(frac * 13 * 13);
      for (let i = 0; i < shown; i++) {
        const gx = -6 + (i % 13);
        const gy = 6 - Math.floor(i / 13);
        const ok = inHalfPlane(p.m, p.n, r, gx, gy);
        plot.point(gx, gy, { color: ok ? th.series[2]! : th.series[3]!, radius: 3.5, hollow: !ok });
      }
    } else
      for (let gx = -5; gx <= 5; gx += 2)
        for (let gy = -5; gy <= 5; gy += 2) {
          const ok = inHalfPlane(p.m, p.n, r, gx, gy);
          plot.point(gx, gy, { color: ok ? th.series[2]! : th.muted, radius: 2.8, hollow: !ok });
        }
  }
  plot.fn(hf, { color: th.series[0]!, width: 2.5, dash: strict ? [8, 6] : undefined });
  const ok = inHalfPlane(p.m, p.n, r, p.px, p.py);
  if (!v.veiled) {
    plot.segment([p.px, p.py], [p.px, hf(p.px)], { color: ok ? th.series[2]! : th.muted, width: 1.5, dash: [3, 3] });
    plot.point(p.px, hf(p.px), { color: th.series[0]!, radius: 3.5 });
  }
  plot.point(p.px, p.py, { color: v.veiled ? th.series[0]! : ok ? th.series[2]! : th.series[3]!, radius: 6 });
  plot.end();

  const reg = halbRegion(W, H);
  const box: Rect = v.narrow ? { x: 8, y: reg.h + 6, w: W - 16, h: H - reg.h - 12 } : { x: reg.w + 8, y: 8, w: W - reg.w - 16, h: H - 16 };
  const test = (x: number, y: number) => {
    const good = inHalfPlane(p.m, p.n, r, x, y);
    return `(${num(v, x)} | ${num(v, y)}):  ${num(v, y)} ${sym(r)} ${num(v, hf(x))}  ${good ? '✓' : `✗ ${v.tr('wFalseShort')}`}`;
  };
  const rows: Row[] = [
    { text: `y ${sym(r)} ${term(v, p.m, p.n)}`, color: th.series[0]!, weight: 800, scale: 1.35 },
    { text: v.tr(strict ? 'hBoundStrict' : 'hBoundClosed'), color: th.muted, weight: 500 },
  ];
  if (v.veiled) rows.push({ text: v.tr('veil'), color: th.muted });
  else {
    rows.push({ text: `${v.tr('hPointHead')} P${test(p.px, p.py)}`, weight: 800, color: ok ? th.series[2]! : th.series[3]! });
    // Ursprungsprobe nur, wenn die Gerade nicht durch den Ursprung geht
    const q: [number, number] = holds(p.n, 0, 'le') && holds(p.n, 0, 'ge') ? [0, 3] : [0, 0];
    const originOk = inHalfPlane(p.m, p.n, r, ...q);
    rows.push({ text: `${v.tr('hOrigin')} ${test(...q)}` }, { text: v.tr(originOk ? 'hSideOrigin' : 'hSideOther', { q: `(${q[0]} | ${q[1]})` }), color: th.muted, weight: 500 });
    if (!v.narrow || box.h > 230) rows.push({ text: v.tr('hMany'), weight: 500, color: th.muted });
  }
  cardRows(v, box, rows, th.series[0]);
}
