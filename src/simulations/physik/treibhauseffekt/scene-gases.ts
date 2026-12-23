/**
 * Ansicht „Gase“: Spektren von Sonne und Erde, darunter das vereinfachte Absorptionsschema,
 * ein Wellenlängen-Zeiger und ein schwingendes oder ruhendes Molekül.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import {
  absorption, BANDS, GASES, LAMBDA_MAX, LAMBDA_MIN, lambdaToUnit, planckNormalized, rangeOf, SUN_TEMPERATURE, unitToLambda, wienPeak, WINDOW,
  type Gas,
} from './model';
import { airColor, arrow, box, chips, heatColor, legend, line, myth, paragraph, sunColor, text, title, type View } from './common';
import { drawTile, photos } from './tiles';

export type GasChoice = Gas | 'all';

export interface GasState {
  gas: GasChoice;
  lambda: number;
  earthK: number;
  hidden: boolean;
}

export const GAS_NAMES: Record<Gas, string> = { h2o: 'H₂O', co2: 'CO₂', ch4: 'CH₄', o3: 'O₃', n2: 'N₂, O₂' };
/** Wellenlänge, die beim Antippen eines Gases angesteuert wird. */
export const GAS_LAMBDA: Record<Gas, number> = { h2o: 6.3, co2: 15, ch4: 7.7, o3: 9.6, n2: 10 };
export const TICKS = [0.2, 0.5, 1, 2, 5, 10, 20, 50];

/** Gase, die bei λ aufnehmen, als Text: „CO₂ (stark), H₂O (schwach)“. */
export function absorbersText(v: Pick<View, 'tr'>, lambda: number): string {
  const hits = GASES.filter((g) => absorption(g, lambda) > 0).sort((a, b) => absorption(b, lambda) - absorption(a, lambda));
  if (!hits.length) return v.tr('gNobody');
  return hits.map((g) => `${GAS_NAMES[g]} (${v.tr(absorption(g, lambda) === 2 ? 'gStrong' : 'gWeak')})`).join(', ');
}

/** Gas, dessen Molekül gezeigt wird: das gewählte, sonst das am stärksten aufnehmende. */
export function shownGas(s: Pick<GasState, 'gas' | 'lambda'>): Gas {
  if (s.gas !== 'all') return s.gas;
  return [...GASES].sort((a, b) => absorption(b, s.lambda) - absorption(a, s.lambda))[0]!;
}

export function gasMessage(v: Pick<View, 'tr' | 'fmt'>, s: GasState): string {
  if (s.hidden) return v.tr('gVeiled');
  return v.tr('gMsg', { l: v.fmt.num(s.lambda, 2), r: v.tr(`rg_${rangeOf(s.lambda)}`), a: absorbersText(v, s.lambda) });
}

interface Axis {
  left: number;
  right: number;
}
const xOf = (a: Axis, lambda: number): number => a.left + (a.right - a.left) * lambdaToUnit(lambda);

function spectrum(v: View, r: Rect, a: Axis, s: GasState): void {
  const g = v.g;
  box(v, { x: a.left - 6, y: r.y, w: a.right - a.left + 12, h: r.h });
  const top = r.y + 10;
  const bottom = r.y + r.h - 4;
  // Atmosphärisches Fenster als helle Fläche
  g.save();
  g.fillStyle = withAlpha(v.th.text, 0.07);
  g.fillRect(xOf(a, WINDOW.from), r.y + 2, xOf(a, WINDOW.to) - xOf(a, WINDOW.from), r.h - 4);
  g.restore();
  for (const [kelvin, color] of [[SUN_TEMPERATURE, sunColor(v)], [s.earthK, heatColor(v)]] as const) {
    g.save();
    g.beginPath();
    g.moveTo(a.left, bottom);
    for (let i = 0; i <= 200; i++) {
      const l = unitToLambda(i / 200);
      const y = bottom - planckNormalized(l, kelvin) * (bottom - top);
      g.lineTo(a.left + ((a.right - a.left) * i) / 200, y);
    }
    g.lineTo(a.right, bottom);
    g.fillStyle = withAlpha(color, 0.22);
    g.fill();
    g.strokeStyle = color;
    g.lineWidth = 2.4;
    g.stroke();
    g.restore();
  }
}

function bandRows(v: View, y: number, a: Axis, s: GasState, rowH: number): number {
  const g = v.g;
  GASES.forEach((gas, i) => {
    const cy = y + i * rowH;
    const dim = s.gas !== 'all' && s.gas !== gas;
    const col = dim ? withAlpha(v.th.text, 0.22) : airColor(v);
    text(v, GAS_NAMES[gas], a.left - 12, cy + rowH / 2 + 4, { size: 12.5, weight: dim ? 400 : 700, align: 'right' });
    g.save();
    g.fillStyle = withAlpha(v.th.text, 0.06);
    g.fillRect(a.left, cy + 3, a.right - a.left, rowH - 6);
    for (const b of BANDS[gas]) {
      const x0 = xOf(a, b.from);
      const x1 = xOf(a, b.to);
      g.fillStyle = col;
      g.globalAlpha = b.strong ? 1 : 0.42;
      g.fillRect(x0, cy + 3, Math.max(2, x1 - x0), rowH - 6);
    }
    g.restore();
    v.hit(`gas-${gas}`, { x: 0, y: cy, w: a.left - 4, h: rowH }, v.tr('gPick', { g: GAS_NAMES[gas] }));
  });
  return GASES.length * rowH;
}

function axisLabels(v: View, y: number, a: Axis): void {
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.4);
  for (const t of TICKS) {
    g.beginPath();
    g.moveTo(xOf(a, t), y);
    g.lineTo(xOf(a, t), y + 4);
    g.stroke();
  }
  g.restore();
  for (const t of TICKS) text(v, v.fmt.num(t, 1), xOf(a, t), y + 16, { size: 12, align: t === LAMBDA_MIN ? 'left' : t === LAMBDA_MAX ? 'right' : 'center', color: v.th.muted });
  text(v, v.tr(v.compact ? 'gAxisShort' : 'gAxis'), (a.left + a.right) / 2, y + 31, { size: 12, align: 'center', color: v.th.muted });
}

const ATOM_R: Record<string, number> = { H: 7, C: 11, O: 12, N: 12 };

interface Atom {
  el: 'H' | 'C' | 'O' | 'N';
  x: number;
  y: number;
}

/** Atome eines Moleküls; `t` = Auslenkung der Schwingung von −1 bis 1. */
export function atoms(gas: Gas, t: number): Atom[] {
  const d = 7 * t;
  if (gas === 'co2') return [{ el: 'O', x: -30, y: d * 0.6 }, { el: 'C', x: 0, y: -d }, { el: 'O', x: 30, y: d * 0.6 }];
  if (gas === 'h2o') return [{ el: 'H', x: -20 - d * 0.6, y: 16 - d * 0.5 }, { el: 'O', x: 0, y: d * 0.25 }, { el: 'H', x: 20 + d * 0.6, y: 16 - d * 0.5 }];
  if (gas === 'o3') return [{ el: 'O', x: -26 - d * 0.5, y: 12 }, { el: 'O', x: d * 0.6, y: -4 - d * 0.3 }, { el: 'O', x: 26 - d * 0.5, y: 12 }];
  if (gas === 'ch4')
    return [
      { el: 'H', x: -24 - d * 0.5, y: -18 },
      { el: 'H', x: 24 - d * 0.5, y: -18 },
      { el: 'C', x: d * 0.6, y: 0 },
      { el: 'H', x: -22 - d * 0.5, y: 20 },
      { el: 'H', x: 22 - d * 0.5, y: 20 },
    ];
  return [{ el: 'N', x: -13 - d * 0.6, y: 0 }, { el: 'N', x: 13 + d * 0.6, y: 0 }];
}

function molecule(v: View, r: Rect, s: GasState): void {
  const gas = shownGas(s);
  const hit = s.hidden ? 0 : absorption(gas, s.lambda);
  box(v, r);
  const g = v.g;
  const moving = hit > 0;
  const t = moving ? Math.sin(v.time * 9) * (hit === 2 ? 1 : 0.55) : 0;
  const k = Math.min(1.25, (r.h - 44) / 62);
  const cx = r.x + r.w / 2;
  const cy = r.y + (r.h - 24) / 2 + 2;
  const list = atoms(gas, t);
  const centre = list[Math.floor(list.length / 2)]!;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.6);
  g.lineWidth = 4;
  for (const a of list) {
    if (a === centre) continue;
    g.beginPath();
    g.moveTo(cx + centre.x * k, cy + centre.y * k);
    g.lineTo(cx + a.x * k, cy + a.y * k);
    g.stroke();
  }
  const fills = { H: v.th.series[2]!, C: v.th.muted, O: v.th.series[1]!, N: v.th.series[0]! };
  for (const a of list) {
    g.beginPath();
    g.arc(cx + a.x * k, cy + a.y * k, ATOM_R[a.el]! * k, 0, Math.PI * 2);
    g.fillStyle = fills[a.el];
    g.fill();
    g.lineWidth = 1.5;
    g.strokeStyle = v.th.text;
    g.stroke();
  }
  g.restore();
  // Einfallende Welle links, nur wenn das Molekül sie aufnimmt
  if (moving && r.w >= 190) arrow(v, r.x + 6, cy, cx - 48 * k, cy, { color: heatColor(v), width: 2.5, wavy: true });
  const label = s.hidden ? '?' : v.tr(hit === 2 ? 'gShakes' : hit === 1 ? 'gShakesWeak' : 'gRests', { g: gas === 'n2' ? 'N₂' : GAS_NAMES[gas] });
  line(v, label, cx, r.y + r.h - 8, r.w - 10, { size: 12.5, weight: 600, align: 'center' });
}

function gasChips(v: View, s: GasState) {
  return [
    { id: 'gas-all', label: v.tr('gAll'), active: s.gas === 'all' },
    ...GASES.map((g) => ({ id: `gas-${g}`, label: GAS_NAMES[g], active: s.gas === g })),
  ];
}

export function drawGases(v: View, r: Rect, s: GasState): void {
  const x = 10;
  const w = r.w - 20;
  const bottom = r.h - 6;
  title(v, v.tr('gTitle'), r.w);
  const a: Axis = { left: v.compact ? 52 : 70, right: r.w - 16 };
  const l = v.fmt;
  let y = 30;
  y += legend(v, x, y, w, [
    { label: v.tr('gSun', { l: l.num(wienPeak(SUN_TEMPERATURE), 2) }), color: sunColor(v) },
    { label: v.tr('gEarth', { t: l.num(s.earthK, 0), l: l.num(wienPeak(s.earthK), 1) }), color: heatColor(v) },
  ]) + 2;
  const chartH = v.compact ? 108 : 170;
  const chartY = y;
  spectrum(v, { x, y, w, h: chartH }, a, s);
  y += chartH + 4;
  const rowH = v.compact ? 18 : 23;
  y += bandRows(v, y, a, s, rowH);
  const rowsEnd = y;
  // Zeiger bei λ über Diagramm und Zeilen; ohne Beschriftung auf der Linie
  const g = v.g;
  const cx = xOf(a, s.lambda);
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.setLineDash([5, 3]);
  g.beginPath();
  g.moveTo(cx, chartY);
  g.lineTo(cx, rowsEnd);
  g.stroke();
  g.restore();
  v.hit('spec', { x: a.left, y: chartY, w: a.right - a.left, h: chartH });
  axisLabels(v, rowsEnd + 2, a);
  y = rowsEnd + 38;
  y += chips(v, x, y, w, gasChips(v, s), v.compact ? 3 : 6, v.compact ? 30 : 34) + 8;
  const info = gasMessage(v, s);
  if (!v.compact) {
    const lw = Math.round(w * 0.62);
    let ly = y;
    ly += paragraph(v, info, x, ly, lw, { size: 13.5, weight: 600 }) + 4;
    ly += paragraph(v, v.tr('gNote'), x, ly, lw, { size: 12.5, color: v.th.muted }) + 6;
    ly += myth(v, x, ly, lw, v.tr(s.gas === 'o3' || s.lambda < 0.32 ? 'mOzone' : 'mGase'));
    molecule(v, { x: x + lw + 10, y, w: w - lw - 10, h: Math.min(118, bottom - y) }, s);
    photos(v, x + lw + 10, y + 126, w - lw - 10, bottom, [{ key: 'kuh', caption: 'cCow' }, { key: 'sprudel', caption: 'cSoda' }], 90);
    if (bottom - ly > 70) photos(v, x, ly + 8, lw, bottom, [{ key: 'trockeneis', caption: 'cDryIce' }, { key: 'reisfeld', caption: 'cRice' }, { key: 'wolken', caption: 'cVapour' }], 100);
  } else {
    y += paragraph(v, info, x, y, w, { size: 12.5, weight: 600 }) + 4;
    y += myth(v, x, y, w, v.tr(s.gas === 'o3' || s.lambda < 0.32 ? 'mOzoneShort' : 'mGaseShort')) + 6;
    const mh = Math.min(100, bottom - y);
    if (mh >= 66) {
      molecule(v, { x, y, w: w * 0.62, h: mh }, s);
      drawTile(v, { x: x + w * 0.62 + 8, y, w: w * 0.38 - 8, h: mh }, shownGas(s) === 'ch4' ? 'kuh' : shownGas(s) === 'co2' ? 'sprudel' : 'wolken');
    }
  }
}
