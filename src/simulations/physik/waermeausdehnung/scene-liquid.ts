/** Ansicht „Flüssigkeiten“: Thermometer und Vergleich der Volumenausdehnung von 1 L Stoff. */
import { scaledSprite, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { chips, fx, layout, legend, nf, say, segment, text, values, type View } from './common';
import { axes, curve, point } from './graph';
import { hbars } from './bars';
import { ALPHA, COMPARE, GAMMA_LIQ, liquidVolume, riseOf, T0, volumeDelta, type CompareId, type LiquidId } from './physics';
import { footer } from './tiles';

export type LiquidView = 'thermo' | 'vergleich';
export const LIQUIDS: readonly LiquidId[] = ['ethanol', 'mercury', 'water'];

export const LIQUID_NAMES: Record<LiquidId, readonly [string, string]> = {
  ethanol: ['Ethanol', 'ethanol'],
  mercury: ['Quecksilber', 'mercury'],
  water: ['Wasser', 'water'],
};

const COMPARE_NAMES: Record<CompareId, readonly [string, string]> = {
  steel: ['Stahl (fest)', 'steel (solid)'],
  mercury: ['Quecksilber', 'mercury'],
  water: ['Wasser', 'water'],
  ethanol: ['Ethanol', 'ethanol'],
  air: ['Luft (Gas)', 'air (gas)'],
};

const color = (v: View, id: CompareId): string => {
  const s = v.th.series;
  return { steel: v.th.muted, mercury: s[3]!, water: s[0]!, ethanol: s[1]!, air: s[2]! }[id];
};
const pick = (v: View, n: readonly [string, string]) => n[v.lang === 'de' ? 0 : 1];
/** Vorzeichen und eine passende Zahl von Nachkommastellen. */
const signed = (v: View, x: number): string => `${x > 0 ? '+' : ''}${fx(v, x, 1)}`;

export function drawLiquid(v: View, r: Rect, s: { view: LiquidView; t: number }): void {
  chips(v, r.x + 8, r.y + 6, r.w - 16, [
    { id: 'fl-thermo', label: say(v, 'Thermometer', 'Thermometers'), active: s.view === 'thermo' },
    { id: 'fl-vergleich', label: say(v, 'Vergleich: 1 L Stoff', 'Compare: 1 L each'), active: s.view === 'vergleich' },
  ], 36);
  if (s.view === 'vergleich') drawCompare(v, r, s.t);
  else drawThermometers(v, r, s.t);
}

function drawThermometers(v: View, r: Rect, t: number): void {
  const L = layout(v, r, 44, { a: 0.34, b: 0.28, t: 0.17 });
  const a = L.a;
  const g = v.g;
  const top = a.y + 26;
  const bulbY = a.y + a.h - 46;
  const mark = bulbY - (bulbY - top) * 0.32;
  const pxPerMm = ((bulbY - top) * 0.62) / riseOf('ethanol', 100);
  text(v, `${nf(v, t)}\u00a0°C`, a.x + a.w / 2, a.y + 15, { size: 15, weight: 700, align: 'center' });
  LIQUIDS.forEach((id, i) => {
    const cx = a.x + (a.w * (i + 0.5)) / 3;
    const col = color(v, id);
    const img = v.image('thermo');
    if (img) {
      // Foto ohne Füllung: Kugelmitte y 724, Radius 24, Rohr x 49 … 77, oben y 17
      const kx = 14 / 24;
      const ky = (bulbY - top) / (724 - 17);
      g.save();
      softShadow(g, v.th.dark, 6, 2);
      g.drawImage(scaledSprite(img, 128 * kx, 768 * ky, v.dpr), cx - 63 * kx, top - 17 * ky, 128 * kx, 768 * ky);
      g.restore();
    } else {
      g.strokeStyle = v.th.text;
      g.lineWidth = 2;
      g.strokeRect(cx - 5, top, 10, bulbY - top - 10);
    }
    g.fillStyle = withAlpha(col, 0.85);
    g.beginPath();
    g.arc(cx, bulbY, 12, 0, Math.PI * 2);
    g.fill();
    const frozen = id === 'water' && t < 0;
    const rise = riseOf(id, t);
    const hy = Math.max(top + 2, Math.min(bulbY - 12, mark - rise * pxPerMm));
    if (!frozen) g.fillRect(cx - 3, hy, 6, bulbY - 12 - hy);
    segment(v, cx - 18, mark, cx + 18, mark, v.th.muted, 1.2, [4, 3]);
    text(v, pick(v, LIQUID_NAMES[id]), cx, bulbY + 27, { size: 12.5, weight: 700, align: 'center' });
    const label = frozen ? say(v, 'gefroren', 'frozen') : v.hidden ? '?' : `${signed(v, rise)}\u00a0mm`;
    text(v, label, cx, bulbY + 43, { size: 12.5, color: v.th.muted, align: 'center' });
  });
  text(v, `${nf(v, T0)}\u00a0°C`, a.x + 4, mark - 6, { size: 12, color: v.th.muted });

  const b = L.b;
  const lh = legend(v, b.x + 4, b.y, b.w - 8, LIQUIDS.map((id) => ({ label: pick(v, LIQUID_NAMES[id]), color: color(v, id) })));
  const ax = axes(v, { x: b.x, y: b.y + lh, w: b.w, h: b.h - lh }, { xMin: -20, xMax: 100, yMin: -50, yMax: 90, xLabel: 'ϑ in °C', yLabel: say(v, 'ΔV/V in ‰ (ab 20 °C)', 'ΔV/V in ‰ (from 20 °C)'), yDigits: 0 });
  for (const id of LIQUIDS) curve(v, ax, (x) => (liquidVolume(id, x) - 1) * 1000, id === 'water' ? 0 : -20, 100, color(v, id));
  for (const id of LIQUIDS) if (id !== 'water' || t >= 0) point(v, ax, t, (liquidVolume(id, t) - 1) * 1000, color(v, id));

  values(v, L.t, [
    { label: say(v, 'Ethanol: γ', 'ethanol: γ'), value: `${fx(v, GAMMA_LIQ.ethanol * 1e3, 2)}\u00a0·\u00a010⁻³\u00a01/K`, color: color(v, 'ethanol') },
    { label: say(v, 'Quecksilber: γ', 'mercury: γ'), value: `${fx(v, GAMMA_LIQ.mercury * 1e3, 2)}\u00a0·\u00a010⁻³\u00a01/K`, color: color(v, 'mercury') },
    { label: say(v, 'Wasser: γ hängt von ϑ ab', 'water: γ depends on ϑ'), value: say(v, 'unter 4\u00a0°C negativ', 'negative below 4\u00a0°C'), color: color(v, 'water') },
  ]);
  footer(
    v,
    L.foot,
    {
      text:
        t >= 0 && t < 4
          ? say(v, 'Unter 4 °C steigt die Wassersäule beim Abkühlen wieder. Ein Wasserthermometer würde also lügen.', 'Below 4 °C the water column rises again on cooling. A water thermometer would mislead.')
          : say(v, 'In der Kugel wird die Flüssigkeit größer und muss in das dünne Rohr. So wird aus wenig Volumen ein langer Weg.', 'In the bulb the liquid gets bigger and has to go into the thin tube. A little volume becomes a long distance.'),
      tone: 'info',
    },
    ['pot', 'dial', 'heating', 'tank'],
  );
}

function drawCompare(v: View, r: Rect, t: number): void {
  const L = layout(v, r, 44, { a: 0.3, b: 0.3, t: 0.14 });
  const max = Math.max(...COMPARE.map((id) => Math.abs(volumeDelta(id, t))), 1);
  text(v, say(v, `1 L Stoff, von 20 °C auf ${nf(v, t)} °C`, `1 L of each, from 20 °C to ${nf(v, t)} °C`), L.a.x + 4, L.a.y + 13, { size: 13, weight: 700 });
  hbars(
    v,
    { x: L.a.x + 4, y: L.a.y + 20, w: L.a.w - 8, h: L.a.h - 22 },
    COMPARE.map((id) => ({
      label: pick(v, COMPARE_NAMES[id]),
      value: Math.abs(volumeDelta(id, t)),
      text: id === 'water' && t < 0 ? say(v, 'gefroren', 'frozen') : `${v.hidden ? '?' : signed(v, volumeDelta(id, t))}\u00a0mL`,
      color: color(v, id),
    })),
    (x) => (v.hidden ? 0 : x / max),
  );
  const b = L.b;
  const lh = legend(v, b.x + 4, b.y, b.w - 8, (['air', 'ethanol', 'steel'] as const).map((id) => ({ label: pick(v, COMPARE_NAMES[id]), color: color(v, id) })));
  const ax = axes(v, { x: b.x, y: b.y + lh, w: b.w, h: b.h - lh }, { xMin: -20, xMax: 100, yMin: -140, yMax: 280, xLabel: 'ϑ in °C', yLabel: say(v, 'ΔV in mL', 'ΔV in mL'), yDigits: 0 });
  for (const id of ['air', 'ethanol', 'steel'] as const) {
    curve(v, ax, (x) => volumeDelta(id, x), -20, 100, color(v, id));
    point(v, ax, t, volumeDelta(id, t), color(v, id));
  }
  values(v, L.t, [
    { label: say(v, 'Stahl: γ ≈ 3·α', 'steel: γ ≈ 3·α'), value: `${fx(v, 3 * ALPHA.steel * 1e3, 3)}\u00a0·\u00a010⁻³\u00a01/K`, color: color(v, 'steel') },
    { label: say(v, 'Gase: γ ≈ 1/293 (bei 20 °C)', 'gases: γ ≈ 1/293 (at 20 °C)'), value: `${fx(v, 1000 / 293.15, 2)}\u00a0·\u00a010⁻³\u00a01/K`, color: color(v, 'air') },
  ]);
  footer(
    v,
    L.foot,
    { text: say(v, 'Gase dehnen sich bei gleichem Druck viel stärker aus als Flüssigkeiten, und diese stärker als feste Stoffe.', 'At constant pressure gases expand much more than liquids, and liquids more than solids.'), tone: 'info' },
    ['rubber', 'pot', 'rods'],
  );
}
