/**
 * Ansicht „Schicht“: Die Luft als eine Schicht, die Sonnenlicht durchlässt und den Anteil ε
 * der Wärmestrahlung aufnimmt; dazu zum Vergleich die falsche Spiegel-Vorstellung.
 * Die Zahlen stehen in Marken am Ende der Pfeile und werden darunter erklärt.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { celsius, emissionOf, layerBudget, mirrorTemperature, roundedFlows, SURFACE_MEASURED_K } from './model';
import { airColor, arrow, badge, box, chips, deg, heatColor, kel, landColor, line, measure, myth, mythHeight, packets, sunColor, table, text, title, type View } from './common';
import { drawTile, photos, picture } from './tiles';

export interface LayerState {
  albedo: number;
  eps: number;
  mirror: boolean;
  hidden: boolean;
}

interface Flow {
  n: number;
  key: string;
  value: number;
  color: string;
  wavy: boolean;
  from: 'top' | 'ground' | 'layerTop' | 'layerBottom';
  to: 'top' | 'ground' | 'layerTop' | 'layerBottom';
}

/** Die sechs (bzw. fünf) Energieströme mit den gerundeten, zusammenpassenden Werten. */
export function flows(v: Pick<View, 'th'>, s: LayerState): Flow[] {
  const b = layerBudget(s.albedo, s.eps);
  const n = roundedFlows(b);
  const sun = sunColor(v);
  const heat = heatColor(v);
  const list: Flow[] = [
    { n: 1, key: 'fSun', value: n.incoming, color: sun, wavy: false, from: 'top', to: 'ground' },
    { n: 2, key: 'fRefl', value: n.reflected, color: sun, wavy: false, from: 'ground', to: 'top' },
  ];
  if (s.mirror) {
    // Spiegel: Boden strahlt U = A/(1 − ε); der Anteil ε kommt zurück, der Rest geht hinaus
    const up = s.eps >= 0.999 ? 0 : Math.round(b.absorbed / (1 - s.eps));
    list.push(
      { n: 3, key: 'fGround', value: up, color: heat, wavy: true, from: 'ground', to: 'layerBottom' },
      { n: 4, key: 'fWindow', value: up ? n.absorbed : 0, color: heat, wavy: true, from: 'ground', to: 'top' },
      { n: 5, key: 'fMirror', value: up ? up - n.absorbed : 0, color: airColor(v), wavy: true, from: 'layerBottom', to: 'ground' },
    );
  } else {
    list.push(
      { n: 3, key: 'fAbsorbed', value: n.layer, color: heat, wavy: true, from: 'ground', to: 'layerBottom' },
      { n: 4, key: 'fWindow', value: n.window, color: heat, wavy: true, from: 'ground', to: 'top' },
      { n: 5, key: 'fUp', value: n.each, color: airColor(v), wavy: true, from: 'layerTop', to: 'top' },
      { n: 6, key: 'fDown', value: n.each, color: airColor(v), wavy: true, from: 'layerBottom', to: 'ground' },
    );
  }
  return list;
}

/** Bodentemperatur der gezeigten Vorstellung; `null`, wenn es kein Gleichgewicht gibt. */
export const shownTemperature = (s: LayerState): number | null => (s.mirror ? mirrorTemperature(s.albedo, s.eps) : layerBudget(s.albedo, s.eps).surfaceK);

export function layerMessage(v: Pick<View, 'tr' | 'fmt'>, s: LayerState): string {
  if (s.hidden) return v.tr('lVeiled');
  const t = shownTemperature(s);
  if (t === null) return v.tr('lNoBalance');
  const key = s.mirror ? 'lMsgMirror' : s.eps === 0 ? 'lMsgNone' : 'lMsg';
  return v.tr(key, { e: v.fmt.num(s.eps, 2), t: deg(v, t), k: kel(v, t) });
}

function scene(v: View, r: Rect, s: LayerState, list: Flow[]): void {
  const g = v.g;
  const th = v.th;
  const gutter = v.compact ? 62 : 84;
  const pill = 20;
  // Am Handy stehen die oberen Marken in zwei versetzten Zeilen
  const top = r.y + (v.compact ? 2 * pill + 6 : pill + 8);
  const groundY = r.y + r.h - pill - 14;
  const layerTop = r.y + r.h * 0.4;
  const layerBottom = layerTop + Math.max(26, r.h * 0.12);
  const at = { top, ground: groundY, layerTop, layerBottom };
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.clip();
  g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.07 : 0.05);
  g.fillRect(r.x, r.y, r.w, r.h);
  g.fillStyle = withAlpha(airColor(v), 0.1 + 0.3 * s.eps);
  g.fillRect(r.x, layerTop, r.w, layerBottom - layerTop);
  if (s.mirror) {
    g.strokeStyle = withAlpha(th.text, 0.55);
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(r.x + gutter, layerBottom);
    g.lineTo(r.x + r.w, layerBottom);
    g.stroke();
  }
  g.fillStyle = withAlpha(landColor(v), 0.35);
  g.fillRect(r.x, groundY, r.w, r.y + r.h - groundY);
  g.restore();
  text(v, v.tr('zSpace'), r.x + 6, r.y + (v.compact ? 38 : 18), { size: 12, color: th.muted, weight: 700 });
  text(v, v.tr(s.mirror ? 'zMirror' : 'zLayer'), r.x + 6, (layerTop + layerBottom) / 2 + 4, { size: 12, weight: 700 });
  text(v, v.tr('zGround'), r.x + 6, groundY + 20, { size: 12, weight: 700 });
  const count = s.mirror ? 5 : 6;
  const cw = (r.w - gutter) / count;
  const maxFlow = Math.max(400, ...list.map((f) => f.value));
  for (const f of list) {
    const x = r.x + gutter + (f.n - 0.5) * cw;
    const y0 = at[f.from];
    const y1 = at[f.to];
    if (f.value > 0 && !s.hidden) {
      const width = 2 + (14 * f.value) / maxFlow;
      arrow(v, x, y0, x, y1, { color: f.color, width, wavy: f.wavy });
      packets(v, x, y0, x, y1 - Math.sign(y1 - y0) * 8, Math.max(1, Math.round(f.value / 110)), f.color, f.n * 0.13);
    }
    // Marke mit Nummer und Zahl: oben für Ströme ins All oder von der Sonne, sonst im Boden
    const atTop = f.from === 'top' || f.to === 'top';
    const second = v.compact && atTop && (f.n === 2 || f.n === 5);
    const py = atTop ? r.y + (second ? 24 : 3) : groundY + 8;
    const label = s.hidden ? '?' : v.fmt.num(f.value, 0);
    const lw = measure(v, label, 13, 700);
    const bx = Math.min(r.x + r.w - lw - 25, x - (lw + 22) / 2);
    badge(v, bx + 9, py + 10, f.n, f.color);
    text(v, label, bx + 22, py + 15, { size: 13, weight: 700 });
  }
}

function legendRows(v: View, x: number, y: number, w: number, list: Flow[], rowH: number): number {
  const half = w / 2;
  list.forEach((f, i) => {
    const cx = x + (i % 2) * half;
    const cy = y + Math.floor(i / 2) * rowH;
    badge(v, cx + 9, cy + rowH / 2, f.n, f.color);
    line(v, v.tr(f.key), cx + 23, cy + rowH / 2 + 4.5, half - 27, { size: 12.5 });
  });
  return Math.ceil(list.length / 2) * rowH;
}

/** Bilanz an jeder Grenze; die Zahlen sind genau die aus den Marken. */
export function budgetRows(v: Pick<View, 'tr' | 'fmt' | 'th'>, s: LayerState): string[][] {
  const list = flows(v, s);
  const by = (key: string) => list.find((f) => f.key === key)?.value ?? 0;
  const n = (x: number) => (s.hidden ? '?' : v.fmt.num(x, 0));
  const plus = (a: number, b: number) => (s.hidden ? '?' : `${v.fmt.num(a, 0)} + ${v.fmt.num(b, 0)} = ${v.fmt.num(a + b, 0)}`);
  const absorbed = by('fSun') - by('fRefl');
  if (s.mirror) {
    return [
      [v.tr('atTop'), n(absorbed), n(by('fWindow'))],
      [v.tr('atGround'), plus(absorbed, by('fMirror')), plus(by('fGround') - by('fWindow'), by('fWindow'))],
    ];
  }
  return [
    [v.tr('atTop'), n(absorbed), plus(by('fWindow'), by('fUp'))],
    [v.tr('atLayer'), n(by('fAbsorbed')), plus(by('fUp'), by('fDown'))],
    [v.tr('atGround'), plus(absorbed, by('fDown')), plus(by('fAbsorbed'), by('fWindow'))],
  ];
}

function temperatureCard(v: View, r: Rect, s: LayerState): void {
  const t = shownTemperature(s);
  const col = s.mirror ? extra(v) : heatColor(v);
  box(v, r, { fill: withAlpha(col, v.th.dark ? 0.18 : 0.08), stroke: withAlpha(col, 0.6) });
  const th = r.h - 8;
  picture(v, { x: r.x + 4, y: r.y + 4, w: 26, h: th }, 'thermometer');
  const x = r.x + 36;
  const w = r.w - 40;
  line(v, v.tr(s.mirror ? 'tMirror' : 'tGround'), x, r.y + 16, w, { size: 12.5, color: v.th.muted });
  const value = s.hidden ? '?' : t === null ? '∞' : `${deg(v, t)} · ${kel(v, t)}`;
  line(v, value, x, r.y + 36, w, { size: 17, weight: 800 });
  const layer = layerBudget(s.albedo, s.eps).layerK;
  const sub = s.mirror
    ? v.tr('tMeasured', { t: deg(v, SURFACE_MEASURED_K, 0) })
    : layer > 0
      ? v.tr('tLayer', { t: s.hidden ? '?' : deg(v, layer) })
      : v.tr('tNoLayer');
  if (r.h >= 54) line(v, sub, x, r.y + 52, w, { size: 12.5, color: v.th.muted });
}

const extra = (v: Pick<View, 'th'>): string => v.th.series[4]!;

/** Kleine Kurve: Bodentemperatur über ε (Schicht oder Spiegel-Idee), mit Punkt für die aktuelle Einstellung. */
function curve(v: View, r: Rect, s: LayerState): void {
  const g = v.g;
  box(v, r);
  const left = r.x + 40;
  const right = r.x + r.w - 10;
  const top = r.y + 26;
  const bottom = r.y + r.h - 30;
  // Bereich aus den Daten, damit auch sehr helle oder dunkle Planeten ins Bild passen
  // Bei der Spiegel-Idee steigt die Temperatur ohne Grenze: Die Achse endet bei 120 °C
  const at = (e: number) => celsius(shownTemperature({ ...s, eps: e }) ?? Infinity);
  const lo = Math.floor(celsius(layerBudget(s.albedo, 0).surfaceK) / 20 - 0.25) * 20;
  const hi = s.mirror ? 120 : Math.ceil(celsius(layerBudget(s.albedo, 1).surfaceK) / 20 + 0.25) * 20;
  const stepT = hi - lo > 100 ? 40 : 20;
  const px = (e: number) => left + (right - left) * e;
  const py = (t: number) => bottom - ((bottom - top) * (Math.min(hi, Math.max(lo, t)) - lo)) / (hi - lo);
  line(v, v.tr('curveTitle'), r.x + 8, r.y + 17, r.w - 16, { size: 12.5, weight: 700 });
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.18);
  g.lineWidth = 1;
  for (let t = lo; t <= hi; t += stepT) {
    g.beginPath();
    g.moveTo(left, py(t));
    g.lineTo(right, py(t));
    g.stroke();
  }
  g.strokeStyle = s.mirror ? extra(v) : heatColor(v);
  g.lineWidth = 2.6;
  g.beginPath();
  // Verdeckte Aufgabe: Die Kurve würde die Lösung zeigen
  for (let i = 0; i <= (s.hidden ? -1 : 50); i++) {
    const t = at(i / 50);
    if (t > hi) break;
    if (i) g.lineTo(px(i / 50), py(t));
    else g.moveTo(px(0), py(t));
  }
  g.stroke();
  if (!s.hidden && at(s.eps) <= hi) {
    g.beginPath();
    g.arc(px(s.eps), py(at(s.eps)), 5.5, 0, Math.PI * 2);
    g.fillStyle = s.mirror ? extra(v) : heatColor(v);
    g.fill();
  }
  g.restore();
  for (let t = lo; t <= hi; t += stepT) text(v, v.fmt.num(t, 0), left - 5, py(t) + 4, { size: 12, align: 'right', color: v.th.muted });
  for (const e of [0, 0.5, 1]) text(v, v.fmt.num(e, 1), px(e), bottom + 15, { size: 12, align: e === 1 ? 'right' : 'center', color: v.th.muted });
  text(v, v.tr('curveAxis'), (left + right) / 2, bottom + 27, { size: 12, align: 'center', color: v.th.muted });
}

const modeChips = (v: View, s: LayerState) => [
  { id: 'mir-0', label: v.tr('cAbsorb'), active: !s.mirror },
  { id: 'mir-1', label: v.tr('cMirror'), active: s.mirror },
];

export function drawLayer(v: View, r: Rect, s: LayerState): void {
  const x = 10;
  const w = r.w - 20;
  const bottom = r.h - 6;
  title(v, v.tr('lTitle'), r.w);
  const list = flows(v, s);
  const mythText = v.tr(s.hidden ? 'mSchichtOpen' : s.mirror ? 'mMirror' : s.eps < 0.05 ? 'mNone' : 'mSchicht');
  const head = [v.tr('atHead'), v.tr('atIn'), v.tr('atOut')];
  if (!v.compact) {
    const lw = Math.round(w * 0.6);
    const rx = x + lw + 12;
    const rw = w - lw - 12;
    scene(v, { x, y: 32, w: lw, h: 318 }, s, list);
    let y = 358;
    y += legendRows(v, x, y, lw, list, 22) + 8;
    y += chips(v, x, y, lw, modeChips(v, s), 2) + 10;
    photos(v, x, y, lw, bottom, [{ key: 'waermebild', caption: 'cThermal' }, { key: 'wolken', caption: 'cAir' }, { key: 'winter', caption: 'cCold' }], 130);
    let ry = 32;
    line(v, v.tr('budget'), rx, ry + 14, rw, { size: 13, weight: 700 });
    ry += 20;
    ry += table(v, rx, ry, rw, head, budgetRows(v, s), { widths: [0.55, 1.25, 1.25], rowH: 24 }) + 8;
    temperatureCard(v, { x: rx, y: ry, w: rw, h: 60 }, s);
    ry += 68;
    const mh = mythHeight(v, mythText, rw);
    const ch = Math.min(190, bottom - ry - mh - 8);
    if (ch >= 110) {
      curve(v, { x: rx, y: ry, w: rw, h: ch }, s);
      ry += ch + 8;
    }
    myth(v, rx, ry, rw, mythText);
  } else {
    scene(v, { x, y: 30, w, h: 232 }, s, list);
    let y = 266;
    y += legendRows(v, x, y, w, list, 19) + 4;
    y += table(v, x, y, w, head, budgetRows(v, s), { widths: [0.6, 1.2, 1.2], rowH: 20 }) + 5;
    temperatureCard(v, { x, y, w, h: 56 }, s);
    y += 61;
    y += chips(v, x, y, w, modeChips(v, s), 2, 32) + 6;
    y += myth(v, x, y, w, mythText) + 6;
    if (bottom - y > 70) drawTile(v, { x, y, w, h: bottom - y }, 'waermebild');
  }
}

/** Gesamte Abstrahlung des Bodens (für das Ergebnisfeld). */
export const groundEmission = (s: LayerState): number => emissionOf(layerBudget(s.albedo, s.eps).surfaceK);
