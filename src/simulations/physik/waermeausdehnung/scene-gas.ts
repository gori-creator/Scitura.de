/** Ansicht „Gas“: Kolben bei gleichem Druck, V-ϑ-Diagramm mit dem absoluten Nullpunkt, Tabelle. */
import { scaledSprite, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { fx, layout, nf, say, segment, text, values, type Row, type View } from './common';
import { axes, curve, point } from './graph';
import { gasVolume, T0 } from './physics';
import { footer } from './tiles';

/** Größtes im Kolbenraum darstellbares Volumen (L). */
const V_MAX = 1.35;

/**
 * Glaszylinder mit Kolben als Foto (384 × 640), in Teilen: Glas (Rand y 170 … 200, Rohr y 400 … 585
 * gestreckt, Boden bis 624; x 85 … 297), Kolbenscheibe y 318 … 382 und Stange x 174 … 208.
 * Die Stange wird oben an `top` abgeschnitten.
 */
function pistonPhoto(v: View, img: HTMLImageElement, cx: number, cw: number, bottom: number, maxH: number, h: number, top: number, tint: string): void {
  const g = v.g;
  const kg = cw / 212;
  const gx0 = cx - 106 * kg;
  const part = (sx: number, sy: number, sw: number, sh: number, dx: number, dy: number, dw: number, dh: number) => {
    if (dh <= 0) return;
    g.drawImage(scaledSprite(img, dw, dh, v.dpr, { crop: { x: sx, y: sy, w: sw, h: sh } }), dx, dy, dw, dh);
  };
  const rim = bottom - maxH;
  g.save();
  softShadow(g, v.th.dark, 10, 3);
  part(85, 400, 212, 185, gx0, rim + 25 * kg, 212 * kg, bottom - rim - 25 * kg);
  g.restore();
  part(85, 170, 212, 30, gx0, rim - 5 * kg, 212 * kg, 30 * kg);
  part(85, 585, 212, 39, gx0, bottom, 212 * kg, 39 * kg);
  g.fillStyle = tint;
  g.fillRect(gx0 + 13 * kg, bottom - h, 186 * kg, h);
  const discTop = bottom - h - 64 * kg;
  const rod = Math.min(303 * kg, discTop - top);
  if (rod > 0) part(174, 318 - rod / kg, 34, rod / kg, cx - 17 * kg, discTop - rod, 34 * kg, rod);
  part(95, 318, 194, 64, cx - 97 * kg, discTop, 194 * kg, 64 * kg);
}

export function drawGas(v: View, r: Rect, s: { t: number }): void {
  const L = layout(v, r, 0, { a: 0.32, b: 0.3, t: 0.16 });
  const a = L.a;
  const g = v.g;
  const cw = Math.min(a.w * 0.34, 130, (a.h - 20) * 0.7);
  const cx = a.x + a.w / 2;
  const bottom = a.y + a.h - 14;
  const maxH = a.h - 62;
  const V = gasVolume(1, T0, s.t);
  const h = (maxH * V) / V_MAX;
  const warm = s.t >= T0;
  const tint = withAlpha(warm ? v.th.series[1]! : v.th.series[0]!, 0.3);
  const img = v.image('piston');
  if (img) pistonPhoto(v, img, cx, cw, bottom, maxH, h, a.y + 4, tint);
  else {
    g.fillStyle = tint;
    g.fillRect(cx - cw / 2, bottom - h, cw, h);
    segment(v, cx - cw / 2, bottom - maxH, cx - cw / 2, bottom, v.th.text, 3);
    segment(v, cx - cw / 2, bottom, cx + cw / 2, bottom, v.th.text, 3);
    segment(v, cx + cw / 2, bottom, cx + cw / 2, bottom - maxH, v.th.text, 3);
    g.fillStyle = v.th.muted;
    g.fillRect(cx - cw / 2 + 2, bottom - h - 12, cw - 4, 12);
    segment(v, cx, bottom - h - 12, cx, a.y + 6, v.th.muted, 7);
  }
  const h0 = maxH / V_MAX;
  segment(v, cx - cw / 2 - 10, bottom - h0, cx + cw / 2 + 10, bottom - h0, v.th.muted, 1.5, [5, 4]);
  text(v, `20\u00a0°C: 1\u00a0L`, cx + cw / 2 + 14, bottom - h0 + 4, { size: 12, color: v.th.muted });
  text(v, `${v.hidden ? '?' : fx(v, V, 2)}\u00a0L`, cx, bottom - h / 2 + 5, { size: 15, weight: 700, align: 'center' });
  text(v, `${nf(v, s.t)}\u00a0°C`, cx - cw / 2 - 14, bottom - h / 2 + 5, { size: 15, weight: 700, align: 'right', color: warm ? v.th.series[1]! : v.th.series[0]! });

  const ax = axes(v, L.b, { xMin: -300, xMax: 100, yMin: 0, yMax: 1.4, xLabel: 'ϑ in °C', yLabel: say(v, 'V in L', 'V in L'), yDigits: 1 });
  curve(v, ax, (x) => gasVolume(1, T0, x), -273.15, -20, withAlpha(v.th.series[1]!, 0.6), 2, [6, 5]);
  curve(v, ax, (x) => gasVolume(1, T0, x), -20, 100, v.th.series[1]!, 3.5);
  segment(v, ax.X(-273.15), ax.Y(0) - 8, ax.X(-273.15), ax.Y(0) + 4, v.th.text, 2);
  text(v, say(v, '−273 °C: absoluter Nullpunkt', '−273 °C: absolute zero'), ax.X(-290), ax.plot.y + 14, { size: 12, color: v.th.muted });
  point(v, ax, s.t, V, v.th.series[1]!);

  const list = [...new Set([-20, 20, 40, s.t])].sort((x, y) => x - y);
  values(
    v,
    L.t,
    list.map((t): Row => ({
      label: `ϑ = ${nf(v, t)}\u00a0°C, T = ${fx(v, t + 273.15, 0)}\u00a0K`,
      value: `${v.hidden ? '?' : fx(v, gasVolume(1, T0, t), 3)}\u00a0L`,
      strong: t === s.t,
    })),
  );
  footer(
    v,
    L.foot,
    { text: say(v, 'V ist proportional zur Temperatur in Kelvin, nicht in °C: Von 20 °C auf 40 °C wächst V nur um rund 7 %, nicht auf das Doppelte.', 'V is proportional to the temperature in kelvin, not in °C: from 20 °C to 40 °C V grows by only about 7 %, it does not double.'), tone: 'info' },
    ['rubber', 'balloon'],
  );
}
