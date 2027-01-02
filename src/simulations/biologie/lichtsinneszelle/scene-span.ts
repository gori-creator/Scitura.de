/** Ansicht „Membranspannung“: Spannungsspur nach einem Blitz und Kennlinie gegen die Lichtstärke. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chart, chip, curve, fit, frame, handle, label, T, veil, type PanelView } from '../../../sim-core/bio';
import { ball, palette, ray } from './draw';
import { I_MAX, recorded, T_FLASH, T_SPAN, trace, voltage } from './model';

export interface SpanState {
  i: number;
  dauer: number;
  pk: string;
  /** Anteil der Spur, der schon geschrieben ist (0 bis 1) */
  shown: number;
}

const FLASHES = [1, 10, 30, 100, 300, 1000] as const;
const lx = (i: number): number => Math.log10(i + 1);

export function drawVoltage(v: PanelView, r: Rect, s: SpanState, set: (i: number) => void, flash: () => void): void {
  const f = frame(r);
  const p = palette(v);
  const W = r.w - 2 * f.pad;
  const H = r.h - 2 * f.pad;
  const bar = f.narrow ? 114 : 52;
  const ch = H - bar - f.gap;
  const a: Rect = f.narrow ? { x: r.x + f.pad, y: r.y + f.pad, w: W, h: (ch - f.gap) / 2 } : { x: r.x + f.pad, y: r.y + f.pad, w: (W - f.gap) * 0.52, h: ch };
  const b: Rect = f.narrow ? { x: a.x, y: a.y + a.h + f.gap, w: W, h: a.h } : { x: a.x + a.w + f.gap, y: a.y, w: W - a.w - f.gap, h: ch };
  const blue = v.th.series[0]!;

  const t = chart(v, a, {
    title: T(v, 'Spannungsspur nach einem Blitz', 'Voltage trace after a flash'),
    short: T(v, 'Spannungsspur', 'Voltage trace'),
    accent: blue,
    x1: T_SPAN,
    y0: -70,
    y1: -30,
    xTicks: [0, 400, 800, 1200, 1600],
    yTicks: [-70, -60, -50, -40, -30],
    xLabel: T(v, 'Zeit in ms (Modell)', 'time in ms (model)'),
    yLabel: T(v, 'U in mV', 'U in mV'),
  });
  // Blitz als gelber Streifen
  const g = v.g;
  g.fillStyle = withAlpha(p.light, 0.24);
  g.fillRect(t.X(T_FLASH), t.top, Math.max(3, t.X(T_FLASH + s.dauer) - t.X(T_FLASH)), t.bottom - t.top);
  ray(v, t.X(T_FLASH) + 42, t.top - 20, t.X(T_FLASH) + 14, t.top + 8, s.i > 0 ? 1 : 0.35);
  label(v, T(v, 'Blitz', 'flash'), t.X(T_FLASH) + 50, t.top - 10, { size: 11.5, color: v.th.muted });
  if (v.hide) veil(v, { x: t.left + 2, y: t.top + 14, w: t.right - t.left - 4, h: t.bottom - t.top - 18 }, T(v, 'erst vorhersagen', 'predict first'));
  else {
    const end = T_SPAN * s.shown;
    curve(v, t, Math.max(1, end), (x) => trace(x, s.i, s.dauer), blue, { width: 3 });
    ball(v, t.X(end), t.Y(trace(end, s.i, s.dauer)), s.shown < 1 ? 5 : 0, blue);
    const peak = voltage(s.i);
    label(v, T(v, `tiefster Wert ${v.fmt.num(peak, 1)} mV`, `lowest value ${v.fmt.num(peak, 1)} mV`), t.right - 2, t.bottom - 12, { size: 12.5, align: 'right', weight: 650, halo: true });
  }

  const c = chart(v, b, {
    title: T(v, 'Antwort gegen Lichtstärke', 'Response against light intensity'),
    short: T(v, 'Kennlinie', 'Response curve'),
    accent: p.channel,
    x1: lx(I_MAX),
    y0: -70,
    y1: -30,
    xTicks: [0, lx(1), lx(10), lx(100), lx(1000)],
    xText: (x) => String(Math.round(10 ** x - 1)),
    yTicks: [-70, -60, -50, -40, -30],
    xLabel: T(v, 'Lichtteilchen je Blitz', 'photons per flash'),
    yLabel: T(v, 'tiefster Wert in mV', 'lowest value in mV'),
  });
  const pts = recorded(s.pk);
  if (v.hide) veil(v, { x: c.left + 2, y: c.top + 2, w: c.right - c.left - 4, h: c.bottom - c.top - 4 }, T(v, 'erst vorhersagen', 'predict first'));
  else {
    if (pts.length >= 3) curve(v, c, lx(I_MAX), (x) => voltage(10 ** x - 1), withAlpha(p.channel, 0.75), { width: 2.4, dash: [6, 5] });
    for (const i of pts) ball(v, c.X(lx(i)), c.Y(voltage(i)), 6, p.channel);
    const msg =
      pts.length === 0
        ? T(v, 'Löse Blitze aus, um Punkte zu sammeln.', 'Fire flashes to collect points.')
        : pts.length < 3
          ? T(v, `${pts.length} ${pts.length === 1 ? 'Punkt' : 'Punkte'}: ab 3 erscheint die Kurve.`, `${pts.length} ${pts.length === 1 ? 'point' : 'points'}: the curve appears from 3.`)
          : T(v, `${pts.length} Punkte, gestrichelt: Modellkurve`, `${pts.length} points, dashed: model curve`);
    // oben rechts ist frei: die Kurve läuft dort schon unten
    label(v, msg, c.right - 4, c.top + 10, { size: fit(v, msg, 12, c.right - c.left - 10), align: 'right', color: v.th.muted, halo: true });
  }
  handle(v, c, lx(s.i), v.hide ? null : voltage(s.i), blue);
  v.grab('kennlinie', { x: c.left - 10, y: c.top - 8, w: c.right - c.left + 20, h: c.bottom - c.top + 18 }, (x) => set(Math.round(Math.max(0, Math.min(I_MAX, 10 ** c.invX(x) - 1)))));

  // Blitzstärken und Auslöser
  const y = r.y + f.pad + ch + f.gap;
  const bw = f.narrow ? (W - 2 * 6) / 3 : Math.min(78, (W - 104 - 150 - 6 * 6) / 6);
  FLASHES.forEach((i, k) => {
    const q = f.narrow ? { x: r.x + f.pad + (k % 3) * (bw + 6), y: y + Math.floor(k / 3) * 38, w: bw, h: 32 } : { x: r.x + f.pad + 104 + k * (bw + 6), y: y + 10, w: bw, h: 32 };
    chip(v, q, String(i), s.i === i, p.light, 14);
    v.hit(`i-${i}`, q, T(v, `${i} Lichtteilchen`, `${i} photons`));
  });
  if (!f.narrow) label(v, T(v, 'Blitzstärke', 'flash strength'), r.x + f.pad + 6, y + 26, { size: 14, weight: 700 });
  const btn: Rect = f.narrow ? { x: r.x + f.pad, y: y + 78, w: W, h: 34 } : { x: r.x + f.pad + 104 + 6 * (bw + 6) + 2, y: y + 8, w: W - 104 - 6 * (bw + 6) - 2, h: 36 };
  roundRect(g, btn.x, btn.y, btn.w, btn.h, 12);
  g.fillStyle = withAlpha(p.light, v.th.dark ? 0.34 : 0.28);
  g.fill();
  g.strokeStyle = p.light;
  g.lineWidth = 1.8;
  g.stroke();
  const text = T(v, `Blitz: ${s.i}`, `Flash: ${s.i}`);
  label(v, text, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, { size: fit(v, text, 14.5, btn.w - 8, 700), weight: 700, align: 'center' });
  v.hit('blitz', btn, T(v, 'Blitz auslösen', 'fire flash'));
  void flash;
}
