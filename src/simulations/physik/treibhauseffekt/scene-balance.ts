/** Ansicht „Bilanz“: Sonnenlicht, Faktor 1/4, Albedo und Gleichgewicht ohne Atmosphäre. */
import { withAlpha, type Rect } from '../../../sim-core';
import { absorbedFlux, emissionOf, equilibriumTemperature, meanIrradiance, SURFACES } from './model';
import { arrow, box, chips, deg, heatColor, kel, legend, line, myth, packets, paragraph, sunColor, table, text, title, watt, type View } from './common';
import { drawTile, photos, picture, type Photo } from './tiles';

export interface BalanceState {
  albedo: number;
  solar: number;
  hidden: boolean;
}

export function balanceMessage(v: Pick<View, 'tr' | 'fmt'>, s: BalanceState): string {
  if (s.hidden) return v.tr('bVeiled');
  const t = equilibriumTemperature(s.solar, s.albedo);
  return v.tr('bMsg', { a: v.fmt.num(s.albedo, 2), t: deg(v, t), k: kel(v, t) });
}

/** Sonne links, Strahlen auf die Erde, Wärmestrahlung nach allen Seiten. */
function globe(v: View, r: Rect, s: BalanceState): void {
  const cy = r.y + r.h / 2;
  const R = Math.min(r.h * 0.3, r.w * 0.17);
  const cx = r.x + r.w * 0.66;
  const sunSize = Math.min(r.h * 0.46, r.w * 0.2);
  picture(v, { x: r.x, y: cy - sunSize / 2, w: sunSize, h: sunSize }, 'sonne', sunSize / 2);
  const x0 = r.x + sunSize + 4;
  const x1 = cx - R - 6;
  for (const k of [-0.55, 0, 0.55]) {
    const y = cy + k * R;
    const edge = cx - Math.sqrt(Math.max(0, 1 - k * k)) * R - 3;
    arrow(v, x0, y, edge, y, { color: sunColor(v), width: 5 });
    packets(v, x0, y, edge - 8, y, 2, sunColor(v), k);
  }
  // Reflektiertes Licht: Breite nach Albedo
  if (s.albedo > 0.005) {
    const w = 2 + s.albedo * 9;
    arrow(v, x1 + R * 0.45, cy - R * 0.95, x0 + (x1 - x0) * 0.35, r.y + 8, { color: sunColor(v), width: w, dashed: true });
  }
  picture(v, { x: cx - R, y: cy - R, w: 2 * R, h: 2 * R }, 'erde', R);
  // Wärmestrahlung nach außen
  for (const a of [-60, -20, 20, 60]) {
    const c = Math.cos((a * Math.PI) / 180);
    const d = Math.sin((a * Math.PI) / 180);
    const from = R + 5;
    const to = Math.min(R * 2, r.x + r.w - cx - 4);
    arrow(v, cx + c * from, cy + d * from, cx + c * to, cy + d * to, { color: heatColor(v), width: 3.5, wavy: true });
    packets(v, cx + c * from, cy + d * from, cx + c * (to - 6), cy + d * (to - 6), 1, heatColor(v), a / 90);
  }
}

/** Faktor 1/4: auffangende Kreisfläche gegenüber der ganzen Kugeloberfläche. */
function quarter(v: View, r: Rect): void {
  box(v, r);
  const g = v.g;
  const R = Math.min(18, r.h / 2 - 14);
  const cy = r.y + R + 12;
  const draw = (cx: number, sphere: boolean) => {
    g.save();
    g.beginPath();
    g.arc(cx, cy, R, 0, Math.PI * 2);
    g.fillStyle = withAlpha(sphere ? heatColor(v) : sunColor(v), 0.3);
    g.fill();
    g.strokeStyle = sphere ? heatColor(v) : sunColor(v);
    g.lineWidth = 2;
    g.stroke();
    if (sphere) {
      g.beginPath();
      g.ellipse(cx, cy, R, R * 0.35, 0, 0, Math.PI * 2);
      g.ellipse(cx, cy, R * 0.35, R, 0, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
    text(v, sphere ? '4πR²' : 'πR²', cx, cy + R + 15, { size: 12, align: 'center', weight: 600 });
  };
  draw(r.x + 14 + R, false);
  draw(r.x + 36 + 3 * R, true);
  const tx = r.x + 52 + 4 * R;
  paragraph(v, v.tr(v.compact ? 'bQuarterShort' : 'bQuarter'), tx, r.y + (v.compact ? 18 : 6), r.x + r.w - tx - 6, { size: 12.5 });
}

function rows(v: View, s: BalanceState): string[][] {
  const mean = meanIrradiance(s.solar);
  const abs = absorbedFlux(s.solar, s.albedo);
  const t = equilibriumTemperature(s.solar, s.albedo);
  const q = s.hidden;
  // Ganze Zahlen, deren Summe aufgeht: reflektiert = Mittel − aufgenommen
  const shownAbs = Math.round(abs);
  return [
    [v.tr('bS'), watt(v, s.solar)],
    [v.tr('bMean'), watt(v, mean, 1)],
    [v.tr('bRefl'), q ? '?' : watt(v, Math.round(mean) - shownAbs)],
    [v.tr('bAbs'), q ? '?' : watt(v, shownAbs)],
    [v.tr('bEmit'), q ? '?' : watt(v, emissionOf(t))],
    [v.tr('bT'), q ? '?' : kel(v, t)],
    [v.tr('bTc'), q ? '?' : deg(v, t)],
  ];
}

const surfaceChips = (v: View, s: BalanceState) =>
  SURFACES.map((f) => ({
    id: `alb-${f.id}`,
    label: `${v.tr(`sf_${f.id}`)} ${v.fmt.num(f.albedo, 2)}`,
    aria: v.tr('bSetAlb', { s: v.tr(`sf_${f.id}`), a: v.fmt.num(f.albedo, 2) }),
    active: Math.abs(s.albedo - f.albedo) < 0.005,
  }));

const SURFACE_PHOTOS: Photo[] = [
  { key: 'meer', caption: 'cOcean' },
  { key: 'wald', caption: 'cForest' },
  { key: 'wueste', caption: 'cDesert' },
  { key: 'eisberg', caption: 'cIce' },
  { key: 'schneefeld', caption: 'cSnow' },
];

export function drawBalance(v: View, r: Rect, s: BalanceState): void {
  const w = r.w - 20;
  const x = 10;
  title(v, v.tr('bTitle'), r.w);
  const items = [
    { label: v.tr('lSun'), color: sunColor(v) },
    { label: v.tr('lRefl'), color: sunColor(v), dashed: true },
    { label: v.tr('lHeat'), color: heatColor(v) },
  ];
  const bottom = r.h - 6;
  if (!v.compact) {
    const lw = Math.round(w * 0.57);
    const rx = x + lw + 14;
    const rw = w - lw - 14;
    globe(v, { x, y: 34, w: lw, h: 214 }, s);
    legend(v, x, 252, lw, items);
    table(v, rx, 34, rw, [], rows(v, s), { widths: [1.45, 1], rowH: 25, mark: 6 });
    let y = 280;
    quarter(v, { x, y, w: lw, h: 88 });
    myth(v, rx, 219, rw, v.tr(s.hidden ? 'mBilanzOpen' : 'mBilanz'));
    y += 96;
    text(v, v.tr('bSurfaces'), x, y + 12, { size: 13, weight: 700 });
    y += 18;
    y += chips(v, x, y, w, surfaceChips(v, s), 5, 40) + 10;
    photos(v, x, y, w, bottom, SURFACE_PHOTOS, 140);
  } else {
    globe(v, { x, y: 32, w, h: 138 }, s);
    let y = 174;
    y += legend(v, x, y, w, items) + 4;
    y += table(v, x, y, w, [], rows(v, s), { widths: [1.5, 1], rowH: 20, mark: 6 }) + 6;
    y += chips(v, x, y, w, surfaceChips(v, s), 3, 32) + 6;
    y += myth(v, x, y, w, v.tr(s.hidden ? 'mBilanzOpen' : 'mBilanz')) + 6;
    if (bottom - y >= 66) quarter(v, { x, y, w, h: 66 });
    else if (bottom - y > 40) line(v, v.tr('bQuarterShort'), x, y + 16, w, { size: 12 });
    if (bottom - y - 72 > 60) drawTile(v, { x, y: y + 72, w, h: bottom - y - 72 }, 'eisberg');
  }
}
