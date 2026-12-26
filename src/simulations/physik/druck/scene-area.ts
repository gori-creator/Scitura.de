/** Ansicht „Druck = Kraft / Fläche“: Schuhwerk im Schnee, Vergleich und Elefant. */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { AREAS, elephantForce, ELEPHANT, pressureCm2, type Footwear } from './model';
import { arrow, box, banner, chips, layout, nf, pressureText, say, segment, tag, values, type View } from './common';
import { hbars } from './graph';
import { photos, picture, type ImageKey } from './tiles';

export interface AreaState {
  F: number;
  shoe: Footwear;
}

const SHOES: Record<Footwear, { image: ImageKey; name: readonly [string, string]; chip: readonly [string, string] }> = {
  absatz: { image: 'heel', name: ['Stöckelschuhe (Absätze)', 'high heels (heels)'], chip: ['Absätze', 'heels'] },
  schuh: { image: 'trainer', name: ['Turnschuhe', 'trainers'], chip: ['Turnschuhe', 'trainers'] },
  schneeschuh: { image: 'snowshoe', name: ['Schneeschuhe', 'snowshoes'], chip: ['Schnee\u00adschuhe', 'snow\u00adshoes'] },
  ski: { image: 'ski', name: ['Ski', 'skis'], chip: ['Ski', 'skis'] },
};

/** Balkenlänge logarithmisch von 1 bis 10 000 kPa. */
const logScale = (kPa: number): number => Math.log10(Math.max(1, kPa)) / 4;

function scene(v: View, r: Rect, s: AreaState): void {
  const g = v.g;
  const th = v.th;
  const snow = v.image('snow');
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.clip();
  if (snow) drawImageFit(g, snow, r, 'cover');
  else {
    g.fillStyle = withAlpha(th.series[0]!, 0.1);
    g.fillRect(r.x, r.y, r.w, r.h);
  }
  if (th.dark) {
    g.fillStyle = withAlpha(th.bg, 0.4);
    g.fillRect(r.x, r.y, r.w, r.h);
  }
  g.restore();
  const A = AREAS[s.shoe];
  const p = pressureCm2(s.F, A);
  const ground = r.y + r.h * 0.7;
  // Einsinktiefe nur zur Veranschaulichung (logarithmisch), kein Messwert
  const sink = v.hidden ? r.h * 0.06 : Math.min(r.h * 0.2, r.h * 0.09 * Math.max(0, Math.log10(p / 1000)));
  const cx = r.x + r.w * 0.42;
  const h = Math.min(r.h * 0.62, r.w * 0.4);
  const w = Math.min(r.w * 0.62, h * 1.6);
  picture(v, { x: cx - w / 2, y: ground + sink - h, w, h }, SHOES[s.shoe].image);
  // Schnee vor dem eingesunkenen Teil (weiche Mulde nur unter dem Schuh)
  if (sink > 2) {
    g.save();
    g.fillStyle = withAlpha(th.dark ? '#aab8cc' : '#eef4fb', th.dark ? 0.4 : 0.85);
    g.beginPath();
    g.moveTo(cx - w * 0.6, ground);
    g.quadraticCurveTo(cx - w * 0.52, ground + sink + 6, cx - w * 0.3, ground + sink + 6);
    g.lineTo(cx + w * 0.3, ground + sink + 6);
    g.quadraticCurveTo(cx + w * 0.52, ground + sink + 6, cx + w * 0.6, ground);
    g.closePath();
    g.fill();
    g.restore();
  }
  segment(v, r.x + 4, ground, r.x + r.w - 4, ground, th.muted, 1.5, [5, 4]);
  const fx = r.x + r.w - 46;
  arrow(v, fx, r.y + r.h * 0.3, fx, r.y + r.h * 0.3 + 24 + (s.F / 1000) * r.h * 0.3, th.series[1]!, 4);
  tag(v, `F = ${nf(v, s.F)}\u00a0N`, fx, r.y + r.h * 0.3 - 16, r.x + 6, r.x + r.w - 6, th.series[1]!);
  tag(v, `A = ${nf(v, A)}\u00a0cm²`, r.x + 20, r.y + 18, r.x + 6, r.x + r.w - 6);
}

function chart(v: View, r: Rect, s: AreaState): void {
  const th = v.th;
  box(v, r);
  const keys = Object.keys(AREAS) as Footwear[];
  const bars = keys.map((k) => {
    const p = pressureCm2(s.F, AREAS[k]);
    return {
      label: SHOES[k].name[v.lang === 'de' ? 0 : 1],
      value: v.hidden ? 0 : p / 1000,
      text: v.hidden ? '?' : `${nf(v, p / 1000, p < 100000 ? 1 : 0)}\u00a0kPa`,
      color: k === s.shoe ? th.series[1]! : withAlpha(th.muted, 0.55),
    };
  });
  const elephant = pressureCm2(elephantForce(), ELEPHANT.area);
  bars.push({ label: say(v, 'zum Vergleich: Elefant', 'for comparison: elephant'), value: elephant / 1000, text: `≈\u00a0${nf(v, elephant / 1000)}\u00a0kPa`, color: th.series[2]! });
  const inner: Rect = { x: r.x + 10, y: r.y + 34, w: r.w - 20, h: r.h - 46 };
  tag(v, say(v, 'Druck (Balken logarithmisch)', 'pressure (bars logarithmic)'), r.x + r.w / 2, r.y + 13, r.x + 4, r.x + r.w - 4, th.muted);
  hbars(v, inner, bars, logScale, 52);
}

export function drawArea(v: View, rect: Rect, s: AreaState): void {
  const keys = Object.keys(AREAS) as Footwear[];
  chips(v, rect.x + 8, rect.y + 6, rect.w - 16, keys.map((k) => ({ id: `flaeche-${k}`, label: SHOES[k].chip[v.lang === 'de' ? 0 : 1], active: k === s.shoe })));
  const l = layout(v, rect, 38, { a: 0.24, b: 0.33, t: 0.18 });
  scene(v, l.a, s);
  chart(v, l.b, s);
  const th = v.th;
  const p = pressureCm2(s.F, AREAS[s.shoe]);
  const Fe = elephantForce();
  values(v, l.t, [
    { label: say(v, 'Kraft F', 'force F'), value: `${nf(v, s.F)}\u00a0N`, color: th.series[1] },
    { label: say(v, 'Fläche A', 'area A'), value: `${nf(v, AREAS[s.shoe] / 1e4, 4)}\u00a0m²` },
    { label: say(v, 'Druck p = F : A', 'pressure p = F / A'), value: pressureText(v, p), strong: true },
    { label: say(v, 'Elefant: Kraft', 'elephant: force'), value: `≈\u00a0${nf(v, Fe / 1000)}\u00a0kN`, color: th.series[2] },
    { label: say(v, 'Elefant: Fläche, Druck', 'elephant: area, pressure'), value: `${nf(v, ELEPHANT.area / 1e4, 2)}\u00a0m², ≈\u00a0${nf(v, pressureCm2(Fe, ELEPHANT.area) / 1000)}\u00a0kPa` },
  ]);
  const times = Fe / s.F;
  const h = banner(v, l.foot.x, l.foot.y, l.foot.w, {
    tone: 'info',
    text:
      !v.hidden && s.shoe === 'absatz'
        ? say(
            v,
            `Druck ist nicht Kraft: Der Elefant drückt mit etwa ${nf(v, times)}-mal so großer Kraft, der Druck unter den Absätzen ist trotzdem viel größer.`,
            `Pressure is not force: the elephant pushes with about ${nf(v, times)} times the force, yet the pressure under the heels is far larger.`,
          )
        : say(v, 'Die Kraft bleibt beim Wechseln der Schuhe gleich. Nur die Fläche ändert sich, und damit der Druck.', 'Changing shoes leaves the force the same. Only the area changes, and with it the pressure.'),
  });
  photos(v, { x: l.foot.x, y: l.foot.y + h + 5, w: l.foot.w, h: l.foot.h - h - 5 }, ['elephant', 'knife', 'pin']);
}
