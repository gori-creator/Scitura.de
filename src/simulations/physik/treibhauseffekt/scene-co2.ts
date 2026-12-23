/** Ansicht „CO₂“: zusätzlicher Treibhauseffekt, Antrieb und Erwärmung im Endzustand. */
import { withAlpha, type Rect } from '../../../sim-core';
import {
  CO2_MAX, CO2_PRE, co2PerParts, equilibriumTemperature, ALBEDO_EARTH, SOLAR, forcing, gasColumn, SURFACE_MEASURED_K, warming,
} from './model';
import { airColor, box, chips, deg, extraColor, heatColor, legend, line, myth, paragraph, table, text, title, type View } from './common';
import { photos } from './tiles';

export interface Co2State {
  ppm: number;
  sensitivity: number;
  hidden: boolean;
}

export const CO2_STEPS = [280, 420, 560, 1120] as const;
/** Zahl der Punkte im Teilchenbild; jeder steht für 400 Luftteilchen. */
export const DOTS = 2500;
export const PARTS_PER_DOT = 1_000_000 / DOTS;
/** Feste Plätze der CO₂-Punkte, alle weit genug vom Rand. */
const SPOTS = [1237, 812, 1663];

export function co2Message(v: Pick<View, 'tr' | 'fmt'>, s: Co2State): string {
  if (s.hidden) return v.tr('cVeiled');
  return v.tr('cMsg', { c: v.fmt.num(s.ppm, 0), f: v.fmt.num(forcing(s.ppm), 1), d: v.fmt.num(warming(s.ppm, s.sensitivity), 1), s: v.fmt.num(s.sensitivity, 1) });
}

function chart(v: View, r: Rect, s: Co2State): void {
  const g = v.g;
  box(v, r);
  const left = r.x + 34;
  const right = r.x + r.w - 12;
  const top = r.y + 26;
  const bottom = r.y + r.h - 34;
  const hi = 8;
  const px = (c: number) => left + ((right - left) * (c - CO2_PRE)) / (CO2_MAX - CO2_PRE);
  const py = (d: number) => bottom - ((bottom - top) * d) / hi;
  line(v, v.tr('cAxisY'), r.x + 8, r.y + 17, r.w - 16, { size: 12.5, weight: 700 });
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.16);
  g.lineWidth = 1;
  for (let d = 0; d <= hi; d += 2) {
    g.beginPath();
    g.moveTo(left, py(d));
    g.lineTo(right, py(d));
    g.stroke();
  }
  const curve = (sens: number, first: boolean) => {
    for (let i = 0; i <= 60; i++) {
      const c = CO2_PRE + ((CO2_MAX - CO2_PRE) * i) / 60;
      if (i === 0 && first) g.moveTo(px(c), py(warming(c, sens)));
      else g.lineTo(px(c), py(warming(c, sens)));
    }
  };
  if (!s.hidden) {
    g.beginPath();
    curve(4, true);
    for (let i = 60; i >= 0; i--) {
      const c = CO2_PRE + ((CO2_MAX - CO2_PRE) * i) / 60;
      g.lineTo(px(c), py(warming(c, 2.5)));
    }
    g.closePath();
    g.fillStyle = withAlpha(heatColor(v), 0.16);
    g.fill();
    g.beginPath();
    curve(s.sensitivity, true);
    g.strokeStyle = heatColor(v);
    g.lineWidth = 2.8;
    g.stroke();
    // Verdopplungen als gestrichelte Senkrechten
    g.setLineDash([3, 4]);
    g.strokeStyle = withAlpha(v.th.text, 0.45);
    g.lineWidth = 1.2;
    for (const c of [560, 1120]) {
      g.beginPath();
      g.moveTo(px(c), bottom);
      g.lineTo(px(c), py(warming(c, s.sensitivity)));
      g.stroke();
    }
    g.setLineDash([]);
    g.beginPath();
    g.arc(px(s.ppm), py(warming(s.ppm, s.sensitivity)), 6, 0, Math.PI * 2);
    g.fillStyle = heatColor(v);
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = v.th.bg;
    g.stroke();
  }
  g.restore();
  for (let d = 0; d <= hi; d += 2) text(v, v.fmt.num(d, 0), left - 5, py(d) + 4, { size: 12, align: 'right', color: v.th.muted });
  for (const c of [280, 560, 840, 1120]) text(v, v.fmt.num(c, 0), px(c), bottom + 15, { size: 12, align: c === 280 ? 'left' : c === 1120 ? 'right' : 'center', color: v.th.muted });
  text(v, v.tr('cAxisX'), (left + right) / 2, bottom + 29, { size: 12, align: 'center', color: v.th.muted });
  v.hit('co2chart', { x: left, y: top, w: right - left, h: bottom - top });
}

/** Skala von −25 bis 25 °C: ohne Luft, natürlicher und zusätzlicher Treibhauseffekt. */
function scale(v: View, r: Rect, s: Co2State): void {
  const g = v.g;
  const bare = equilibriumTemperature(SOLAR, ALBEDO_EARTH) - 273.15;
  const pre = SURFACE_MEASURED_K - 273.15;
  const extra = warming(s.ppm, s.sensitivity);
  const px = (t: number) => r.x + (r.w * (Math.min(25, Math.max(-25, t)) + 25)) / 50;
  const y = r.y + 22;
  box(v, { x: r.x, y, w: r.w, h: 18 }, { radius: 5 });
  g.save();
  const bar = (from: number, to: number, color: string) => {
    g.fillStyle = color;
    g.fillRect(px(from), y + 2, Math.max(0, px(to) - px(from)), 14);
  };
  bar(bare, pre, withAlpha(airColor(v), 0.8));
  if (!s.hidden) bar(pre, pre + extra, heatColor(v));
  g.restore();
  line(v, v.tr('cSplit'), r.x, r.y + 14, r.w, { size: 13, weight: 700 });
  for (const t of [-20, -10, 0, 10, 20]) text(v, `${v.fmt.num(t, 0)} °C`, px(t), y + 33, { size: 12, align: 'center', color: v.th.muted });
  legend(v, r.x, y + 40, r.w, [
    { label: v.tr('cNatural', { d: v.fmt.num(pre - bare, 0) }), color: airColor(v) },
    { label: s.hidden ? v.tr('cExtraHidden') : v.tr('cExtra', { d: v.fmt.num(extra, 1) }), color: heatColor(v) },
  ]);
}

/** 2500 Punkte = 1 Million Luftteilchen; die CO₂-Punkte sind hervorgehoben. */
function dots(v: View, r: Rect, s: Co2State): void {
  const g = v.g;
  const n = Math.round(co2PerParts(s.ppm, DOTS));
  const side = 50;
  const step = Math.min(r.w, r.h) / side;
  g.save();
  g.fillStyle = withAlpha(v.th.text, 0.3);
  for (let i = 0; i < DOTS; i++) g.fillRect(r.x + (i % side) * step, r.y + Math.floor(i / side) * step, Math.max(1, step - 1.2), Math.max(1, step - 1.2));
  // Die CO₂-Punkte liegen verstreut, mit Ring, damit sie auffallen
  for (let k = 0; k < n; k++) {
    const i = SPOTS[k % SPOTS.length]!;
    const x = r.x + ((i % side) + 0.5) * step;
    const y = r.y + (Math.floor((i % DOTS) / side) + 0.5) * step;
    g.beginPath();
    g.arc(x, y, 3.5, 0, Math.PI * 2);
    g.fillStyle = extraColor(v);
    g.fill();
    g.beginPath();
    g.arc(x, y, 7.5, 0, Math.PI * 2);
    g.strokeStyle = extraColor(v);
    g.lineWidth = 1.6;
    g.stroke();
  }
  g.restore();
}

function dotsText(v: View, x: number, y: number, w: number, s: Co2State): number {
  const n = Math.round(co2PerParts(s.ppm, DOTS));
  const a = paragraph(v, v.tr('cDots', { n: v.fmt.num(n, 0), p: v.fmt.num(PARTS_PER_DOT, 0), c: v.fmt.num(s.ppm, 0) }), x, y, w, { size: 12.5 });
  return a + paragraph(v, v.tr('cColumn', { m: v.fmt.num(gasColumn(s.ppm, 44.01), 1) }), x, y + a + 2, w, { size: 12.5, color: v.th.muted }) + 2;
}

function values(v: View, s: Co2State): string[][] {
  const q = s.hidden;
  const f = v.fmt;
  return [
    [v.tr('cRatio'), `${f.num(s.ppm / CO2_PRE, 2)} · ${f.num(CO2_PRE, 0)} ppm`],
    [v.tr('cForcing'), q ? '?' : `${f.num(forcing(s.ppm), 2)} W/m²`],
    [v.tr('cSens'), `${f.num(s.sensitivity, 1)} °C`],
    [v.tr('cWarm'), q ? '?' : `${f.num(warming(s.ppm, s.sensitivity), 2)} °C`],
    [v.tr('cMean'), q ? '?' : deg(v, SURFACE_MEASURED_K + warming(s.ppm, s.sensitivity))],
  ];
}

const stepChips = (v: View, s: Co2State) => CO2_STEPS.map((c) => ({ id: `ppm-${c}`, label: `${v.fmt.num(c, 0)} ppm`, active: s.ppm === c }));
const sensChips = (v: View, s: Co2State) =>
  [2.5, 3, 4].map((x) => ({ id: `ecs-${x}`, label: `${v.fmt.num(x, 1)} °C`, aria: v.tr('cSensPick', { s: v.fmt.num(x, 1) }), active: s.sensitivity === x }));

export function drawCo2(v: View, r: Rect, s: Co2State): void {
  const x = 10;
  const w = r.w - 20;
  const bottom = r.h - 6;
  title(v, v.tr('cTitle'), r.w);
  if (!v.compact) {
    const lw = Math.round(w * 0.57);
    const rx = x + lw + 14;
    const rw = w - lw - 14;
    chart(v, { x, y: 32, w: lw, h: 250 }, s);
    let y = 290;
    y += chips(v, x, y, lw, stepChips(v, s), 4) + 10;
    scale(v, { x, y, w: lw, h: 96 }, s);
    y += 108;
    y += paragraph(v, v.tr('cLimit'), x, y, lw, { size: 12.5, color: v.th.muted }) + 8;
    if (bottom - y > 60) photos(v, x, y, lw, bottom, [{ key: 'messstation', caption: 'cStation' }, { key: 'fossil', caption: 'cFossil' }, { key: 'kraftwerk', caption: 'cPlant' }], 100);
    let ry = 32;
    ry += table(v, rx, ry, rw, [], values(v, s), { widths: [1.25, 1], rowH: 23, mark: 3 }) + 6;
    line(v, v.tr('cSensHead'), rx, ry + 13, rw, { size: 12.5, color: v.th.muted });
    ry += 18;
    ry += chips(v, rx, ry, rw, sensChips(v, s), 3, 30) + 10;
    const side = Math.min(rw, 150);
    dots(v, { x: rx + (rw - side) / 2, y: ry, w: side, h: side }, s);
    ry += side + 8;
    ry += dotsText(v, rx, ry, rw, s) + 6;
    myth(v, rx, ry, rw, v.tr('mCo2'));
  } else {
    chart(v, { x, y: 30, w, h: 170 }, s);
    let y = 204;
    y += chips(v, x, y, w, stepChips(v, s), 4, 30) + 6;
    y += table(v, x, y, w, [], values(v, s).slice(1), { widths: [1.4, 1], rowH: 19, mark: 2 }) + 6;
    y += chips(v, x, y, w, sensChips(v, s), 3, 28) + 6;
    scale(v, { x, y, w, h: 96 }, s);
    y += 104;
    y += myth(v, x, y, w, v.tr('mCo2Short')) + 6;
    const side = Math.min(96, bottom - y);
    if (side >= 66) {
      dots(v, { x, y, w: side, h: side }, s);
      const tx = x + side + 8;
      paragraph(v, v.tr('cDots', { n: v.fmt.num(Math.round(co2PerParts(s.ppm, DOTS)), 0), p: v.fmt.num(PARTS_PER_DOT, 0), c: v.fmt.num(s.ppm, 0) }), tx, y, w - side - 8, { size: 12 });
    }
  }
}

