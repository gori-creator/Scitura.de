/**
 * Ansicht „Gabriels Horn“: y = 1/x (x ≥ 1) um die x-Achse gedreht. Das Volumen
 * bleibt unter π, die Mantelfläche wächst über alle Grenzen. Gezeichnet ist der
 * Körper selbst, darunter beide Größen über b. Längeneinheit: 1 dm.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, column, footer, legend, panel, text, titleRow, veilCard, type Key, type Message, type View } from './common';
import { drawChart, sampleLog } from './chart';
import { HORN_B, hornBound, hornSurface, hornVolume } from './model';
import { drawTable, tableHeight } from './table';
import { drawTiles } from './tiles';

export interface HornState {
  k: number;
  /** Innenfläche einfärben */
  paint: boolean;
}

export const hornBoundOf = (s: HornState): number => HORN_B[Math.max(0, Math.min(HORN_B.length - 1, s.k))]!;

export function hornMessage(v: Pick<View, 'fmt' | 'say' | 'veiled'>, s: HornState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Rechne $V = π\\i{1}{∞} y^2 \\t{d}x$ und vergleiche mit der Mantelfläche. Wohin laufen beide für b → ∞?', 'Compute $V = π\\i{1}{∞} y^2 \\t{d}x$ and compare with the lateral surface. Where do both go for b → ∞?') };
  if (s.paint) return { tone: 'info', text: v.say('π Liter Farbe füllen das ganze Horn und berühren dabei jede Stelle der Fläche. Das geht nur, weil die Farbschicht immer dünner werden darf – echte Farbe aus Molekülen kann das nicht.', 'π litres of paint fill the whole horn and touch every spot of the surface. That only works because the paint layer may become arbitrarily thin – real paint made of molecules cannot.') };
  const b = hornBoundOf(s);
  return { tone: 'ok', text: v.say(`Bis b = ${v.fmt.num(b, 0)}: Volumen bleibt unter π, Mantelfläche ist größer als 2π · ln b und wächst ohne Ende.`, `Up to b = ${v.fmt.num(b, 0)}: the volume stays below π, the lateral surface exceeds 2π · ln b and grows without end.`) };
}

export function hornResult(v: Pick<View, 'fmt' | 'say'>, s: HornState): string {
  const b = hornBoundOf(s);
  return v.say(`V = ${v.fmt.num(hornVolume(b), 4)} dm³ (b → ∞: π), Mantel ≈ ${v.fmt.num(hornSurface(b), 2)} dm² (b → ∞: ∞)`, `V = ${v.fmt.num(hornVolume(b), 4)} dm³ (b → ∞: π), surface ≈ ${v.fmt.num(hornSurface(b), 2)} dm² (b → ∞: ∞)`);
}

/** Zeichnet den Drehkörper von x = 1 bis `end` (in Vielfachen von 1 dm). */
function drawBody(v: View, r: Rect, b: number, paint: boolean): void {
  const g = v.g;
  const end = Math.min(b, 8);
  const pad = 14;
  const x0 = r.x + pad + 18;
  const x1 = r.x + r.w - pad - 4;
  const cy = r.y + r.h / 2;
  const R = Math.max(4, Math.min(r.h / 2 - 22, r.w * 0.16));
  const X = (x: number) => x0 + ((x - 1) / (end - 1)) * (x1 - x0);
  const Y = (x: number) => R / x;
  const col = paint ? v.th.series[1]! : v.th.series[0]!;
  const n = 120;
  const pts = Array.from({ length: n + 1 }, (_, i) => 1 + ((end - 1) * i) / n);
  g.save();
  // Achse
  g.strokeStyle = v.th.axis;
  g.setLineDash([6, 4]);
  g.beginPath();
  g.moveTo(r.x + pad, cy);
  g.lineTo(r.x + r.w - pad, cy);
  g.stroke();
  g.setLineDash([]);
  // Körper
  const grad = g.createLinearGradient(0, cy - R, 0, cy + R);
  grad.addColorStop(0, withAlpha(col, 0.62));
  grad.addColorStop(0.35, withAlpha(col, 0.2));
  grad.addColorStop(1, withAlpha(col, 0.55));
  g.fillStyle = grad;
  g.beginPath();
  pts.forEach((x, i) => (i ? g.lineTo(X(x), cy - Y(x)) : g.moveTo(X(x), cy - Y(x))));
  for (let i = n; i >= 0; i--) g.lineTo(X(pts[i]!), cy + Y(pts[i]!));
  g.closePath();
  g.fill();
  g.strokeStyle = col;
  g.lineWidth = 2;
  for (const sign of [-1, 1]) {
    g.beginPath();
    pts.forEach((x, i) => (i ? g.lineTo(X(x), cy + sign * Y(x)) : g.moveTo(X(x), cy + sign * Y(x))));
    g.stroke();
  }
  // Querschnitte als Ellipsen
  g.lineWidth = 1;
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  for (let x = 2; x < end; x++) {
    g.beginPath();
    g.ellipse(X(x), cy, Y(x) * 0.22, Y(x), 0, 0, Math.PI * 2);
    g.stroke();
  }
  // Öffnung
  g.fillStyle = paint ? withAlpha(v.th.series[1]!, 0.75) : withAlpha(v.th.text, 0.12);
  g.beginPath();
  g.ellipse(x0, cy, R * 0.22, R, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = col;
  g.lineWidth = 2;
  g.stroke();
  g.restore();
  text(v, 'x = 1', x0, cy + R + 15, { size: 12, align: 'center', color: v.th.muted });
  const endText = b > end ? v.say(`weiter bis x = ${v.fmt.num(b, 0)} →`, `continues to x = ${v.fmt.num(b, 0)} →`) : `x = ${v.fmt.num(b, 0)}`;
  text(v, endText, x1, cy + R + 15, { size: 12, align: 'right', color: v.th.muted });
  text(v, v.say('Radius 1 dm', 'radius 1 dm'), x0 - 12, cy - R - 7, { size: 12, color: v.th.muted });
}

export function drawHorn(v: View, r: Rect, s: HornState): void {
  const b = hornBoundOf(s);
  titleRow(v, v.say('Gabriels Horn: $y = \\f{1}{x}$', 'Gabriel’s horn: $y = \\f{1}{x}$'), r.w, v.say('1 Einheit = 1 dm', '1 unit = 1 dm'));
  const bottom = footer(v, r, hornMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, s.paint ? ['farbeimer', 'pinsel'] : ['trompete', 'waldhorn']);
  const c1 = v.th.series[0]!;
  const c2 = v.th.series[1]!;
  const c3 = v.th.series[2]!;

  const bodyH = Math.round(main.h * (v.compact ? 0.28 : 0.38));
  const body: Rect = { x: main.x, y: main.y, w: main.w, h: bodyH };
  panel(v, body);
  drawBody(v, body, b, s.paint);

  const restY = main.y + bodyH + 8;
  const restH = main.h - bodyH - 8;
  if (v.veiled) return veilCard(v, { x: main.x, y: restY, w: main.w, h: restH });
  const side = v.compact ? main.w : Math.min(236, main.w * 0.44);
  const list = [2, 10, 100, 10000];
  const vol = column(v, [...list.map(hornVolume), 'π'], 3);
  const surf = column(v, [...list.map(hornSurface), '∞'], 1);
  const rows: string[][] = [...list.map((x) => v.fmt.num(x, 0)), 'b → ∞'].map((name, i) => [name, vol[i]!, surf[i]!]);
  const tableH = tableHeight(rows.length);
  const chartBox: Rect = v.compact ? { x: main.x, y: restY, w: main.w, h: restH - tableH - 8 } : { x: main.x, y: restY, w: main.w - side - 10, h: restH };
  const tableBox: Rect = v.compact ? { x: main.x, y: restY + restH - tableH, w: main.w, h: tableH } : { x: main.x + main.w - side, y: restY, w: side, h: restH };
  const keys: Key[] = [
    { label: v.say('Volumen (dm³)', 'volume (dm³)'), color: c1 },
    { label: v.say('Mantelfläche (dm²)', 'lateral surface (dm²)'), color: c2 },
    { label: '2π · ln b', color: c2, dash: true },
  ];
  keys.push({ label: v.say('Schranke π', 'bound π'), color: c3, dash: true });
  const lh = legend(v, chartBox.x, chartBox.y, chartBox.w, keys);
  drawChart(v, { x: chartBox.x, y: chartBox.y + lh, w: chartBox.w, h: chartBox.h - lh }, {
    x: [1, 10000],
    y: [0, 70],
    logX: true,
    xLabel: v.say('b (logarithmisch)', 'b (logarithmic)'),
    yLabel: v.say('Maßzahl', 'value'),
    series: [
      { pts: sampleLog(hornVolume, 1, 10000), color: c1, width: 2.6 },
      { pts: sampleLog(hornSurface, 1, 10000), color: c2, width: 2.6 },
      { pts: sampleLog(hornBound, 1, 10000), color: c2, width: 1.6, dash: [6, 4] },
      { pts: [[b, hornVolume(b)]], color: c1, dots: 5, noLine: true },
      { pts: [[b, hornSurface(b)]], color: c2, dots: 5, noLine: true },
    ],
    hlines: [{ y: Math.PI, color: c3 }],
  });
  drawTable(v, { x: tableBox.x, y: tableBox.y, w: tableBox.w, h: tableBox.h }, {
    head: ['b', v.say('V in dm³', 'V in dm³'), v.say('Mantel in dm²', 'surface in dm²')],
    rows,
    widths: [0.8, 1, 1.3],
    active: list.indexOf(b),
  });
}
