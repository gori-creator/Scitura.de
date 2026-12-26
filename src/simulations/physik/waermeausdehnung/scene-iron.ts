/** Ansicht „Thermostat“: Bügeleisen, Bimetallschalter, Temperaturverlauf und Bügelstufen. */
import { drawImageFit, withAlpha, type Rect } from '../../../sim-core';
import { dot, layout, nf, say, segment, text, values, type View } from './common';
import { axes, point } from './graph';
import { IRON, IRON_LEVELS } from './physics';
import { footer, picture } from './tiles';

export interface IronState {
  set: number;
  hy: number;
  T: number;
  on: boolean;
  /** Zeit seit dem Einschalten (s). */
  tt: number;
  hist: [number, number, boolean][];
  /** Vorschau des ganzen Verlaufs, solange noch nicht eingeschaltet. */
  preview: [number, number][];
}

export function drawIron(v: View, r: Rect, s: IronState): void {
  const L = layout(v, r, 0, { a: 0.3, b: 0.3, t: 0.17 });
  drawScene(v, L.a, s);
  drawCurve(v, L.b, s);
  const lo = s.set - s.hy / 2;
  const hi = s.set + s.hy / 2;
  values(v, L.t, [
    { label: say(v, 'Temperatur der Sohle', 'temperature of the soleplate'), value: `${nf(v, s.T)}\u00a0°C`, strong: true },
    { label: say(v, 'schaltet aus bei', 'switches off at'), value: v.hidden ? '?' : `${nf(v, hi)}\u00a0°C` },
    { label: say(v, 'schaltet ein bei', 'switches on at'), value: v.hidden ? '?' : `${nf(v, lo)}\u00a0°C` },
    { label: say(v, 'Bügeln ● / ●● / ●●● bis', 'iron ● / ●● / ●●● up to'), value: `${IRON_LEVELS.join(' / ')}\u00a0°C` },
  ]);
  footer(
    v,
    L.foot,
    {
      text: say(v, 'Heiß: Der Streifen biegt sich vom Metall mit dem größeren α weg nach oben und öffnet den Kontakt. Kalt: Er wird wieder gerade. Heizwerte sind Modellwerte.', 'Hot: the strip bends upwards, away from the metal with the larger α, and opens the contact. Cold: it becomes straight again. Heating values are model values.'),
      tone: 'info',
    },
    ['kettle', 'dial', 'bimetal'],
  );
}

function drawScene(v: View, r: Rect, s: IronState): void {
  const g = v.g;
  const th = v.th;
  const iron: Rect = { x: r.x + 4, y: r.y + 2, w: r.w * 0.55, h: r.h * 0.52 };
  if (v.image('iron')) drawImageFit(g, v.image('iron')!, iron);
  else picture(v, iron, 'iron');
  // Anzeige rechts
  const lx = r.x + r.w * 0.8;
  dot(v, lx, r.y + 18, s.on ? th.series[1]! : withAlpha(th.muted, 0.35), 12);
  text(v, say(v, `Heizung ${s.on ? 'an' : 'aus'}`, `heating ${s.on ? 'on' : 'off'}`), lx, r.y + 48, { size: 13, weight: 700, align: 'center' });
  text(v, `${nf(v, s.T)}\u00a0°C`, lx, r.y + 72, { size: 19, weight: 700, align: 'center' });
  text(v, say(v, `Regler ${nf(v, s.set)} °C`, `dial ${nf(v, s.set)} °C`), lx, r.y + 90, { size: 12, color: th.muted, align: 'center' });
  // Bimetallschalter: oben das Metall mit kleinem α, unten das mit großem α
  const bx = r.x + 16;
  const by = r.y + r.h - 36;
  const bl = r.w * 0.5;
  const bend = Math.max(0, Math.min(1, (s.T - IRON.env) / (s.set + s.hy / 2 - IRON.env))) * 6 + (s.on ? 0 : 14);
  g.save();
  g.lineWidth = 6;
  for (const [off, col] of [
    [-3, th.muted],
    [3, th.series[1]!],
  ] as const) {
    g.strokeStyle = col;
    g.beginPath();
    for (let k = 0; k <= 20; k++) {
      const u = k / 20;
      const x = bx + bl * u;
      const y = by + off - bend * u * u;
      if (k) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.stroke();
  }
  g.restore();
  g.fillStyle = th.muted;
  g.fillRect(bx - 10, by - 16, 10, 32);
  // fester Kontaktstift: Der gerade Streifen liegt darauf
  const cx = bx + bl;
  g.fillStyle = th.text;
  g.fillRect(cx - 4, by + 7, 8, 10);
  text(v, say(v, `Kontakt ${s.on ? 'geschlossen' : 'offen'}`, `contact ${s.on ? 'closed' : 'open'}`), cx + 12, by + 14, { size: 13, weight: 700 });
  text(v, say(v, 'oben: kleines α', 'top: small α'), bx + 4, by - 26, { size: 12, color: th.muted });
  text(v, say(v, 'unten: großes α', 'bottom: large α'), bx + 4, by + 24, { size: 12, color: th.series[1]!, weight: 700 });
}

function drawCurve(v: View, r: Rect, s: IronState): void {
  const th = v.th;
  const ax = axes(v, r, { xMin: 0, xMax: IRON.dur, yMin: 0, yMax: 250, xLabel: 't in s', yLabel: 'ϑ in °C', yDigits: 0 });
  segment(v, ax.plot.x, ax.Y(s.set), ax.plot.x + ax.plot.w, ax.Y(s.set), withAlpha(th.muted, 0.8), 1.5, [6, 5]);
  const line = (pts: readonly (readonly [number, number])[], col: string, width: number, dash: number[] = []) => {
    for (let i = 1; i < pts.length; i++) segment(v, ax.X(pts[i - 1]![0]), ax.Y(pts[i - 1]![1]), ax.X(pts[i]![0]), ax.Y(pts[i]![1]), col, width, dash);
  };
  if (s.tt === 0) {
    if (!v.hidden) line(s.preview, withAlpha(th.series[1]!, 0.4), 2);
    return;
  }
  // Heizphasen hinterlegen
  const g = v.g;
  g.fillStyle = withAlpha(th.series[1]!, 0.1);
  for (let i = 1; i < s.hist.length; i++) if (s.hist[i - 1]![2]) g.fillRect(ax.X(s.hist[i - 1]![0]), ax.plot.y, ax.X(s.hist[i]![0]) - ax.X(s.hist[i - 1]![0]) + 0.3, ax.plot.h);
  line(
    s.hist.map(([t, T]) => [t, T] as const),
    th.series[1]!,
    3,
  );
  point(v, ax, Math.min(IRON.dur, s.tt), s.T, th.series[1]!);
}
