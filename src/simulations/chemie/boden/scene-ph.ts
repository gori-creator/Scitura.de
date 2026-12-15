/**
 * Ansicht „Boden-pH und Kalken“: vier Bodenarten als Kacheln, Becherglas mit
 * Bodenprobe in Calciumchlorid-Lösung und pH-Meter, Zielbereich als Band auf
 * einer pH-Skala, Kalkmenge mit neuem pH und Kalkbedarf, rechts das Diagramm
 * „Verfügbarkeit gegen pH“ (Nährstoffe oben, Aluminium und Schwermetalle
 * abgesetzt darunter). Erst vermuten: Was passiert mit Cadmium beim Kalken?
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawBeaker, drawCable, drawPhProbe, equationText, mixColor, parseEquation } from '../../../sim-core/chem';
import { card, cardTitle, clipTo, darkTone, label, loc, measure, T, tabBar, wrap, type View } from './common';
import { bar, drawSoilIcon, drawTiles, safetyNote, soilColor, waterColor } from './devices';
import { availability, AVAILABILITY, inTarget, LIMING_EQUATION, limeNeed, phAfterLime, SOIL_IDS, SOILS, type Localized, type NutrientId, type SoilId } from './model';
import { drawSide, type SideSpec } from './scene-side';

export interface PhViewState {
  soil: SoilId;
  measured: boolean;
  /** Kalk in t CaCO₃/ha */
  lime: number;
  /** Bodenprobe fällt ins Becherglas 0…1 oder null */
  drop: number | null;
  ask: boolean;
  guess: string;
  simple: boolean;
  warn: boolean;
  /** Reiter auf schmaler Bühne: 0 Versuch, 1 Verfügbarkeit, 2 Vermutung/Ergebnis */
  tab: number;
}

export const CD_GUESS_NAME: Record<'mehr' | 'weniger' | 'gleich', Localized> = {
  mehr: { de: 'wird beweglicher', en: 'becomes more mobile' },
  weniger: { de: 'wird weniger beweglich', en: 'becomes less mobile' },
  gleich: { de: 'bleibt gleich beweglich', en: 'stays equally mobile' },
};

export const LIME_MAX = 10;

/** Kurve je Nährstoff: Farbe (Reihe) und Strichart */
const CURVE: Record<NutrientId, { series: number; dash: number[] }> = {
  n: { series: 0, dash: [] },
  p: { series: 4, dash: [7, 3] },
  k: { series: 2, dash: [] },
  camg: { series: 3, dash: [2, 3] },
  femn: { series: 5, dash: [10, 3, 2, 3] },
  al: { series: 1, dash: [] },
  cd: { series: 3, dash: [3, 3] },
};

const SHORT: Record<NutrientId, Localized> = {
  n: { de: 'Stickstoff', en: 'nitrogen' },
  p: { de: 'Phosphor', en: 'phosphorus' },
  k: { de: 'Kalium', en: 'potassium' },
  camg: { de: 'Calcium, Magnesium', en: 'calcium, magnesium' },
  femn: { de: 'Eisen, Mangan', en: 'iron, manganese' },
  al: { de: 'Aluminium', en: 'aluminium' },
  cd: { de: 'Cadmium, Zink', en: 'cadmium, zinc' },
};

const PH_MIN = 4;
const PH_MAX = 9;

interface PhLayout {
  tiles: Rect;
  exp: Rect;
  chart: Rect;
  side: Rect;
  narrow: boolean;
}

function layout(r: Rect): PhLayout {
  const pad = 10;
  const narrow = r.w < 560;
  if (!narrow) {
    const th = Math.round(Math.max(64, Math.min(84, r.h * 0.13)));
    const y = pad + th + pad;
    const h = r.h - y - pad;
    const compact = r.h < 540;
    if (compact) {
      // niedrige Fläche: Versuch links über die ganze Höhe, rechts Diagramm und Ergebnis
      const cw = Math.round((r.w - 3 * pad) * 0.47);
      const rw = r.w - 3 * pad - cw;
      const sh = Math.round((h - pad) * 0.4);
      return {
        tiles: { x: pad, y: pad, w: r.w - 2 * pad, h: th },
        exp: { x: pad, y, w: cw, h },
        chart: { x: 2 * pad + cw, y, w: rw, h: h - sh - pad },
        side: { x: 2 * pad + cw, y: y + h - sh, w: rw, h: sh },
        narrow,
      };
    }
    const lw = Math.round((r.w - 3 * pad) * 0.43);
    const eh = Math.round((h - pad) * 0.6);
    return {
      tiles: { x: pad, y: pad, w: r.w - 2 * pad, h: th },
      exp: { x: pad, y, w: lw, h: eh },
      side: { x: pad, y: y + eh + pad, w: lw, h: h - eh - pad },
      chart: { x: 2 * pad + lw, y, w: r.w - 3 * pad - lw, h },
      narrow,
    };
  }
  // schmal: Kacheln oben, darunter Reiter; jeder Reiter zeigt eine Karte in voller Höhe
  const w = r.w - 2 * pad;
  const th = Math.round(Math.max(64, Math.min(84, r.h * 0.13)));
  const y = pad + th + pad + TAB_H + pad;
  const body: Rect = { x: pad, y, w, h: r.h - y - pad };
  return { tiles: { x: pad, y: pad, w, h: th }, exp: body, chart: body, side: body, narrow };
}

const TAB_H = 34;

export function drawPhView(v: View, r: Rect, s: PhViewState): void {
  const lay = layout(r);
  const soil = SOILS[s.soil];
  const accent = v.th.series[3]!;
  const ph = phAfterLime(soil, s.lime);
  const spec = sideSpec(v, s, ph);
  drawTiles(
    v,
    lay.tiles,
    SOIL_IDS.map((id) => ({ id: `so:${id}`, text: loc(v, SOILS[id].name), sel: id === s.soil, image: id === 'wald' ? 'waldboden' : id, icon: (b: Rect) => drawSoilIcon(v, id, b) })),
    accent,
    4,
  );
  if (lay.narrow) {
    const names = [T(v, 'Versuch', 'Experiment'), T(v, 'Verfügbarkeit', 'Availability'), spec.done ? T(v, 'Ergebnis', 'Result') : s.ask ? T(v, '● Vermutung', '● Prediction') : T(v, 'Beobachte', 'Watch')];
    tabBar(v, { x: lay.tiles.x, y: lay.tiles.y + lay.tiles.h + 10, w: lay.tiles.w, h: TAB_H }, names, s.tab);
    if (s.tab === 1) drawChartCard(v, lay.chart, s, ph);
    else if (s.tab === 2) drawSide(v, lay.side, spec);
    else drawExperiment(v, lay.exp, s, ph);
    return;
  }
  drawExperiment(v, lay.exp, s, ph);
  drawChartCard(v, lay.chart, s, ph);
  drawSide(v, lay.side, spec);
}

/* ------------------------------------------------------------------ */
/* Versuch: Becherglas, pH-Meter, Skala, Kalk                          */
/* ------------------------------------------------------------------ */

function drawExperiment(v: View, r: Rect, s: PhViewState, ph: number): void {
  const accent = v.th.series[3]!;
  const soil = SOILS[s.soil];
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'pH-Wert der Bodenprobe', 'pH of the soil sample'), accent, T(v, 'Boden-pH', 'Soil pH'));
  clipTo(v, r, () => {
    const pad = 14;
    const area: Rect = { x: r.x + pad, y: y0, w: r.w - 2 * pad, h: r.y + r.h - y0 - 8 };
    const noteH = 28;
    const scaleH = 54;
    // Höhe des Kalkblocks; reicht die Karte nicht (niedrige Bühne), wird er knapper, nicht der Versuch kleiner als 70
    const wantH = s.simple ? 72 : area.w < 330 ? 108 : 90;
    const limeH = Math.min(wantH, Math.max(64, area.h - noteH - scaleH - 6 - 70));
    const zone: Rect = { x: area.x, y: area.y, w: area.w, h: Math.max(70, area.h - limeH - scaleH - noteH - 6) };
    drawBeakerZone(v, zone, s, ph);
    drawPhScale(v, { x: area.x, y: zone.y + zone.h + 2, w: area.w, h: scaleH }, s, ph);
    drawLimeBlock(v, { x: area.x, y: zone.y + zone.h + scaleH + 4, w: area.w, h: limeH }, s, ph, soil.limePerPh);
    safetyNote(v, area.x, area.y + area.h - 26, area.w, T(v, 'Handschuhe, Schutzbrille, Hände waschen.', 'Gloves, eye protection, wash hands.'));
  });
}

function drawBeakerZone(v: View, z: Rect, s: PhViewState, ph: number): void {
  const g = v.g;
  const bh = Math.min(z.h - 34, 150);
  const base = z.y + z.h - 18;
  const bx = z.x + z.w * 0.4;
  const hw = (bh * 0.78) / 2;
  const sc = soilColor(v, s.soil);
  const level = 0.6;
  const liquid = s.measured || (s.drop !== null && s.drop > 0.6) ? mixColor(waterColor(v), sc, s.measured ? 0.5 : 0.5 * ((s.drop! - 0.6) / 0.4)) : waterColor(v);
  drawBeaker(g, { x: bx, y: base, h: bh, theme: v.th, level, liquid, marks: false });
  // Bodensatz
  if (s.measured) {
    g.save();
    let seed = 11;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    g.fillStyle = mixColor(sc, darkTone(v), 0.2);
    for (let i = 0; i < 26; i++) {
      g.beginPath();
      g.arc(bx - hw + 8 + rnd() * (2 * hw - 16), base - 4 - rnd() * 7, 1.6 + rnd() * 1.2, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }
  label(v, T(v, 'CaCl₂-Lösung', 'CaCl₂ solution'), bx, base + 11, { size: 12, align: 'center', color: v.th.muted });
  // Bodenprobe links
  const hx = z.x + Math.max(26, z.w * 0.1);
  const hSize = 34;
  const left = s.measured ? 0 : s.drop === null ? 1 : 1 - s.drop;
  if (left > 0.02) {
    drawSoilIcon(v, s.soil, { x: hx - hSize, y: base - hSize * 0.7 * Math.sqrt(left) - 2, w: hSize * 2 * Math.sqrt(left), h: hSize * 0.7 * Math.sqrt(left) });
    label(v, T(v, 'Bodenprobe', 'soil sample'), hx, base + 11, { size: 12, align: 'center', color: v.th.muted });
  }
  // fallende Körner
  if (s.drop !== null && s.drop < 1) {
    for (let i = 0; i < 9; i++) {
      const t = Math.max(0, Math.min(1, s.drop * 1.5 - i * 0.07));
      if (t <= 0 || t >= 1) continue;
      const x = hx + (bx - hx) * t;
      const y = base - hSize * 0.5 - Math.sin(Math.PI * t) * (bh * 0.55) + t * (bh * 0.35);
      g.fillStyle = soilColor(v, s.soil);
      g.beginPath();
      g.arc(x, y, 3, 0, Math.PI * 2);
      g.fill();
    }
  }
  // Elektrode: eingetaucht erst nach dem Messen
  const probeX = bx + hw * 0.25;
  const probeTop = z.y + 14;
  const probeBottom = s.measured ? base - 12 : base - bh - 14;
  const probe = drawPhProbe(g, { x: probeX, top: probeTop, bottom: Math.max(probeTop + 40, probeBottom), w: Math.max(10, bh * 0.085), theme: v.th });
  // Messgerät rechts
  const img = v.image('phmeter');
  const mw = Math.min(img ? 150 : 130, z.w * 0.36);
  const mh = img ? (mw * img.height) / img.width : Math.min(70, z.h * 0.5);
  const mx = z.x + z.w - mw - 2;
  const my = z.y + Math.max(2, (z.h - mh) * 0.3);
  const value = s.measured ? v.fmt.fixed(ph, 1) : '– –';
  g.save();
  if (img && img.width > 0) {
    g.drawImage(img, mx, my, mw, mh);
    const sx = mx + mw * 0.17;
    const sw = mw * 0.61;
    const sy = my + mh * 0.16;
    const sh = mh * 0.41;
    g.fillStyle = darkTone(v);
    g.font = `700 ${Math.round(sh * 0.62)}px ${v.th.font}`;
    g.textAlign = 'right';
    g.textBaseline = 'middle';
    g.fillText(value, sx + sw - 8, sy + sh * 0.54);
    g.font = `600 ${Math.max(12, Math.round(sh * 0.3))}px ${v.th.font}`;
    g.textAlign = 'left';
    g.fillText('pH', sx + 6, sy + sh * 0.54);
  } else {
    roundRect(g, mx, my, mw, mh, 10);
    g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.16 : 0.1);
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.45);
    g.lineWidth = 1.5;
    g.stroke();
    roundRect(g, mx + 8, my + 8, mw - 16, mh * 0.55, 6);
    g.fillStyle = mixColor(v.th.bg, v.th.series[2]!, v.th.dark ? 0.1 : 0.2);
    g.fill();
    g.fillStyle = mixColor(v.th.series[2]!, v.th.text, v.th.dark ? 0.2 : 0.65);
    g.font = `700 ${Math.round(mh * 0.34)}px ${v.th.font}`;
    g.textAlign = 'right';
    g.textBaseline = 'middle';
    g.fillText(value, mx + mw - 14, my + 8 + mh * 0.275);
    g.font = `600 12px ${v.th.font}`;
    g.textAlign = 'left';
    g.fillText('pH', mx + 12, my + 8 + mh * 0.275);
  }
  g.restore();
  label(v, T(v, 'pH-Meter', 'pH meter'), mx + mw / 2, base + 11, { size: 12, align: 'center', color: v.th.muted });
  drawCable(g, probe.cable.x, probe.cable.y, mx + mw * 0.3, my + mh * 0.9, v.th.text, -24);
}

/** pH-Skala 4 … 9 mit Zielband und Marke */
function drawPhScale(v: View, r: Rect, s: PhViewState, ph: number): void {
  const g = v.g;
  const soil = SOILS[s.soil];
  const x0 = r.x + 6;
  const x1 = r.x + r.w - 6;
  const X = (p: number) => x0 + ((p - PH_MIN) / (PH_MAX - PH_MIN)) * (x1 - x0);
  const by = r.y + 24;
  const bh = 12;
  g.save();
  roundRect(g, x0, by, x1 - x0, bh, 5);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.1 : 0.07);
  g.fill();
  // Zielband
  const t0 = Math.max(PH_MIN, soil.target[0]);
  const t1 = Math.min(PH_MAX, soil.target[1]);
  roundRect(g, X(t0), by - 3, Math.max(4, X(t1) - X(t0)), bh + 6, 4);
  g.fillStyle = withAlpha(v.th.series[2]!, v.th.dark ? 0.5 : 0.4);
  g.fill();
  g.strokeStyle = v.th.series[2]!;
  g.lineWidth = 1.6;
  g.stroke();
  g.restore();
  for (let p = PH_MIN; p <= PH_MAX; p++) label(v, String(p), X(p), by + bh + 11, { size: 12, align: 'center', color: v.th.muted });
  label(v, T(v, `Ziel ${v.fmt.fixed(soil.target[0], 1)} bis ${v.fmt.fixed(soil.target[1], 1)}`, `target ${v.fmt.fixed(soil.target[0], 1)} to ${v.fmt.fixed(soil.target[1], 1)}`), Math.min(Math.max(X((t0 + t1) / 2), x0 + 50), x1 - 50), r.y + 7, { size: 12, align: 'center', color: v.th.series[2], weight: 650 });
  if (s.measured) {
    // ursprünglicher Wert (hohl), neuer Wert (voll)
    if (s.lime > 0) marker(v, X(soil.ph), by + bh / 2, false);
    marker(v, X(ph), by + bh / 2, true);
  }
}

function marker(v: View, x: number, y: number, solid: boolean): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.moveTo(x, y + 4);
  g.lineTo(x - 7, y - 13);
  g.lineTo(x + 7, y - 13);
  g.closePath();
  if (solid) {
    g.fillStyle = v.th.text;
    g.fill();
  } else {
    g.strokeStyle = v.th.text;
    g.lineWidth = 1.6;
    g.stroke();
  }
  g.restore();
}

/** Kalkmenge, neuer pH und Kalkbedarf */
function drawLimeBlock(v: View, r: Rect, s: PhViewState, ph: number, perPh: number): void {
  const soil = SOILS[s.soil];
  if (!s.measured) {
    wrap(v, T(v, 'Zuerst „pH messen“ antippen, dann Kalk einstellen.', 'First tap “Measure pH”, then set the lime.'), r.w - 4, 13)
      .slice(0, 2)
      .forEach((ln, i) => label(v, ln, r.x + 2, r.y + 12 + i * 16, { size: 13, color: v.th.muted }));
    return;
  }
  const need = limeNeed(soil, soil.ph);
  const state = inTarget(soil, ph);
  const stateText = state === 'ok' ? T(v, 'im Zielbereich', 'in the target range') : state === 'low' ? T(v, 'noch zu sauer', 'still too acidic') : T(v, 'zu viel gekalkt', 'too much lime');
  const col = state === 'ok' ? v.th.series[2]! : state === 'low' ? v.th.series[1]! : v.th.series[3]!;
  // Kalkdünger-Foto (etwa 40 × 40) links vom Balken; ohne Foto wird nichts gezeichnet (Zierbild)
  const sack = v.image('kalksack');
  let bx = r.x;
  if (sack && sack.width > 0) {
    const k = Math.min(40 / sack.width, 40 / sack.height);
    v.g.drawImage(sack, r.x, r.y - 2, sack.width * k, sack.height * k);
    bx += 46;
  }
  label(v, T(v, `Kalk ${v.fmt.fixed(s.lime, 1)} t/ha → pH ${v.fmt.fixed(ph, 1)}, ${stateText}`, `lime ${v.fmt.fixed(s.lime, 1)} t/ha → pH ${v.fmt.fixed(ph, 1)}, ${stateText}`), bx, r.y + 8, { size: 13, weight: 700, color: col });
  bar(v, { x: bx, y: r.y + 20, w: r.w - (bx - r.x), h: 14 }, s.lime / LIME_MAX, col, '', need > 0 ? need / LIME_MAX : undefined);
  const eq = s.simple ? null : equationText(parseEquation(LIMING_EQUATION));
  // mit Aggregatzuständen lang: passt sie nicht in eine Zeile, in zwei Zeilen umbrechen
  const eqLines = !eq ? [] : measure(v, eq, 13, 600) <= r.w - 4 ? [eq] : eq.split('→ ').map((part, i, all) => (i < all.length - 1 ? `${part}→` : part));
  const lines = wrap(
    v,
    need > 0 ? T(v, `Strich: Kalkbedarf ${v.fmt.fixed(need, 1)} t CaCO₃/ha (${v.fmt.fixed(perPh, 1)} t je pH-Einheit)`, `Mark: lime needed ${v.fmt.fixed(need, 1)} t CaCO₃/ha (${v.fmt.fixed(perPh, 1)} t per pH unit)`) : T(v, 'Strich: schon im Zielbereich, kein Kalk nötig', 'Mark: already in the target range, no lime needed'),
    r.w - 4,
    12.5,
  ).slice(0, eqLines.length > 1 && r.h < 100 ? 1 : 2);
  lines.forEach((ln, i) => label(v, ln, r.x + 2, r.y + 46 + i * 15, { size: 12.5, color: v.th.muted }));
  eqLines.forEach((ln, i) => label(v, ln, r.x + 2, r.y + r.h - 6 - (eqLines.length - 1 - i) * 15, { size: eqLines.length > 1 ? 12.5 : 13, weight: 600, color: v.th.series[4] }));
}

/* ------------------------------------------------------------------ */
/* Diagramm Verfügbarkeit gegen pH                                     */
/* ------------------------------------------------------------------ */

function drawChartCard(v: View, r: Rect, s: PhViewState, ph: number): void {
  const accent = v.th.series[0]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'Verfügbarkeit gegen pH', 'Availability against pH'), accent, T(v, 'Verfügbarkeit', 'Availability'));
  clipTo(v, r, () => {
    const pad = 12;
    const a: Rect = { x: r.x + pad, y: y0 - 2, w: r.w - 2 * pad, h: r.y + r.h - y0 - 8 };
    const nutrients = AVAILABILITY.filter((n) => !n.harmful).map((n) => n.id);
    const harmful = AVAILABILITY.filter((n) => n.harmful).map((n) => n.id);
    const legendNut = legendRows(v, nutrients, a.w);
    const legendHarm = legendRows(v, harmful, a.w - 12);
    const lh = 17;
    const titleH = 20;
    const axisH = 16;
    const chart2H = Math.max(44, Math.min(84, a.h * 0.18));
    const blockH = titleH + chart2H + axisH + legendHarm.length * lh + 6;
    const chart1H = Math.max(56, a.h - blockH - legendNut.length * lh - 14);
    const left = 50;
    const c1: Rect = { x: a.x + left, y: a.y + 4, w: a.w - left - 6, h: chart1H };
    plotCurves(v, c1, nutrients, s, ph, false);
    label(v, T(v, 'viel', 'high'), c1.x - 6, c1.y + 8, { size: 12, align: 'right', color: v.th.muted });
    label(v, T(v, 'wenig', 'low'), c1.x - 6, c1.y + c1.h - 7, { size: 12, align: 'right', color: v.th.muted });
    let y = c1.y + c1.h + 8;
    legendNut.forEach((row, i) => drawLegendRow(v, a.x + 2, y + i * lh + 7, row));
    y += legendNut.length * lh + 4;
    // abgesetzter Block: schädlich, wenn beweglich
    drawBlock(v, { x: a.x - 2, y, w: a.w + 4, h: Math.min(blockH, r.y + r.h - y - 4) });
    label(v, T(v, 'schädlich, wenn beweglich', 'harmful when mobile'), a.x + 8, y + titleH / 2 + 1, { size: 12.5, weight: 700, color: v.th.series[1] });
    const c2: Rect = { x: c1.x, y: y + titleH, w: c1.w, h: chart2H };
    if (s.ask && s.guess === 'offen') {
      // Vermutung zuerst: Kurven verdeckt
      const g = v.g;
      const hide: Rect = { x: a.x + 8, y: y + titleH, w: a.w - 12, h: chart2H + axisH };
      g.save();
      roundRect(g, hide.x, hide.y, hide.w, hide.h, 6);
      g.setLineDash([5, 4]);
      g.strokeStyle = withAlpha(v.th.text, 0.4);
      g.lineWidth = 1.2;
      g.stroke();
      g.restore();
      label(v, T(v, '? erst vermuten', '? predict first'), hide.x + hide.w / 2, hide.y + hide.h / 2, { size: 13, weight: 700, color: v.th.muted, align: 'center' });
      return;
    }
    plotCurves(v, c2, harmful, s, ph, true);
    label(v, T(v, 'mobil', 'mobile'), c2.x - 6, c2.y + 8, { size: 12, align: 'right', color: v.th.muted });
    label(v, T(v, 'fest', 'bound'), c2.x - 6, c2.y + c2.h - 7, { size: 12, align: 'right', color: v.th.muted });
    for (let p = PH_MIN; p <= PH_MAX; p++) {
      const x = c2.x + ((p - PH_MIN) / (PH_MAX - PH_MIN)) * c2.w;
      label(v, String(p), x, c2.y + c2.h + 9, { size: 12, align: 'center', color: v.th.muted });
    }
    label(v, 'pH', c2.x - 6, c2.y + c2.h + 9, { size: 12, align: 'right', color: v.th.muted, weight: 700 });
    legendHarm.forEach((row, i) => drawLegendRow(v, a.x + 8, c2.y + c2.h + axisH + i * lh + 9, row));
  });
}

/** Hintergrund des abgesetzten Blocks */
function drawBlock(v: View, r: Rect): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = withAlpha(v.th.series[1]!, v.th.dark ? 0.12 : 0.07);
  g.fill();
  g.strokeStyle = withAlpha(v.th.series[1]!, 0.5);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
}

interface LegendEntry {
  id: NutrientId;
  w: number;
}

function legendRows(v: View, ids: NutrientId[], width: number): LegendEntry[][] {
  const rows: LegendEntry[][] = [[]];
  let x = 0;
  for (const id of ids) {
    const w = 34 + measure(v, loc(v, SHORT[id]), 12) + 10;
    if (x + w > width && rows[rows.length - 1]!.length) {
      rows.push([]);
      x = 0;
    }
    rows[rows.length - 1]!.push({ id, w });
    x += w;
  }
  return rows;
}

function drawLegendRow(v: View, x: number, y: number, row: LegendEntry[]): void {
  const g = v.g;
  let cx = x;
  for (const e of row) {
    const c = CURVE[e.id];
    g.save();
    g.strokeStyle = v.th.series[c.series]!;
    g.lineWidth = 2.4;
    g.setLineDash(c.dash);
    g.beginPath();
    g.moveTo(cx, y);
    g.lineTo(cx + 24, y);
    g.stroke();
    g.restore();
    label(v, loc(v, SHORT[e.id]), cx + 29, y, { size: 12, color: v.th.text });
    cx += e.w;
  }
}

function plotCurves(v: View, c: Rect, ids: NutrientId[], s: PhViewState, ph: number, harmful: boolean): void {
  const g = v.g;
  const soil = SOILS[s.soil];
  const X = (p: number) => c.x + ((p - PH_MIN) / (PH_MAX - PH_MIN)) * c.w;
  const Y = (a: number) => c.y + c.h - 3 - a * (c.h - 8);
  g.save();
  roundRect(g, c.x, c.y, c.w, c.h, 4);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
  g.fill();
  g.clip();
  // Zielbereich der gewählten Bodenart
  g.fillStyle = withAlpha(v.th.series[2]!, v.th.dark ? 0.2 : 0.14);
  g.fillRect(X(Math.max(PH_MIN, soil.target[0])), c.y, Math.max(2, X(Math.min(PH_MAX, soil.target[1])) - X(Math.max(PH_MIN, soil.target[0]))), c.h);
  // Gitter
  g.strokeStyle = withAlpha(v.th.text, 0.1);
  g.lineWidth = 1;
  for (let p = PH_MIN + 1; p < PH_MAX; p++) {
    g.beginPath();
    g.moveTo(X(p), c.y);
    g.lineTo(X(p), c.y + c.h);
    g.stroke();
  }
  for (const id of ids) {
    const cv = CURVE[id];
    g.beginPath();
    for (let i = 0; i <= 90; i++) {
      const p = PH_MIN + (i / 90) * (PH_MAX - PH_MIN);
      const x = X(p);
      const y = Y(availability(id, p));
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    if (harmful) {
      g.save();
      g.lineTo(X(PH_MAX), c.y + c.h);
      g.lineTo(X(PH_MIN), c.y + c.h);
      g.closePath();
      g.fillStyle = withAlpha(v.th.series[cv.series]!, 0.1);
      g.fill();
      g.restore();
      g.beginPath();
      for (let i = 0; i <= 90; i++) {
        const p = PH_MIN + (i / 90) * (PH_MAX - PH_MIN);
        if (i === 0) g.moveTo(X(p), Y(availability(id, p)));
        else g.lineTo(X(p), Y(availability(id, p)));
      }
    }
    g.strokeStyle = v.th.series[cv.series]!;
    g.lineWidth = harmful ? 2.8 : 2.2;
    g.setLineDash(cv.dash);
    g.stroke();
    g.setLineDash([]);
  }
  g.restore();
  // senkrechte Linie beim aktuellen pH und Punkte auf den Kurven
  if (s.measured) {
    const x = X(Math.max(PH_MIN, Math.min(PH_MAX, ph)));
    g.save();
    g.strokeStyle = v.th.text;
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(x, c.y - 2);
    g.lineTo(x, c.y + c.h);
    g.stroke();
    for (const id of ids) {
      g.beginPath();
      g.arc(x, Y(availability(id, ph)), 3.6, 0, Math.PI * 2);
      g.fillStyle = v.th.series[CURVE[id].series]!;
      g.fill();
      g.strokeStyle = v.th.bg;
      g.lineWidth = 1.3;
      g.stroke();
    }
    g.restore();
    if (!harmful) {
      const text = `pH ${v.fmt.fixed(ph, 1)}`;
      const tw = measure(v, text, 12, 700);
      label(v, text, Math.min(Math.max(x, c.x + tw / 2 + 2), c.x + c.w - tw / 2 - 2), c.y + 9, { size: 12, align: 'center', weight: 700, halo: true });
    }
  }
}

/* ------------------------------------------------------------------ */
/* Vermutung und Ergebnis                                              */
/* ------------------------------------------------------------------ */

const mobility = (v: View, x: number): string => (x > 0.66 ? T(v, 'beweglich', 'mobile') : x > 0.33 ? T(v, 'teils beweglich', 'partly mobile') : T(v, 'fest gebunden', 'bound'));

function sideSpec(v: View, s: PhViewState, ph: number): SideSpec {
  const soil = SOILS[s.soil];
  const accent = v.th.series[3]!;
  const state = inTarget(soil, ph);
  const al = availability('al', ph);
  const cd = availability('cd', ph);
  const nutOk = Math.min(availability('p', ph), availability('n', ph), availability('camg', ph)) > 0.7;
  const phText = v.fmt.fixed(ph, 1);
  const head = state === 'ok' ? T(v, `pH ${phText}: im Zielbereich`, `pH ${phText}: in the target range`) : state === 'low' ? T(v, `pH ${phText}: zu sauer`, `pH ${phText}: too acidic`) : T(v, `pH ${phText}: zu viel gekalkt`, `pH ${phText}: too much lime`);
  const sandOk = s.soil === 'sand' && state === 'ok';
  let text = '';
  if (al > 0.5) text += T(v, 'Aluminium-Ionen sind gelöst und schädigen die Wurzeln. ', 'Aluminium ions are dissolved and damage the roots. ');
  else if (cd > 0.5 && state === 'ok') text += T(v, 'Aluminium ist jetzt fest gebunden. ', 'Aluminium is now bound. ');
  if (cd > 0.5) text += T(v, 'Schwermetalle wie Cadmium sind noch teilweise beweglich und können in Pflanzen und Grundwasser gelangen. ', 'Heavy metals such as cadmium are still partly mobile and can get into plants and groundwater. ');
  else if (state === 'high') text += T(v, 'Zu viel Kalk: Phosphor sowie Eisen und Mangan werden schlechter verfügbar. ', 'Too much lime: phosphorus, iron and manganese become less available. ');
  else text += T(v, 'Bei diesem pH sind Aluminium und die Schwermetalle fest gebunden und die meisten Nährstoffe gut verfügbar. ', 'At this pH aluminium and the heavy metals are bound and most nutrients are readily available. ');
  text += T(v, 'Kalk wirkt vor allem über den pH: Er macht vorhandene Nährstoffe verfügbar, ersetzt aber keinen Stickstoff-, Phosphor- oder Kaliumdünger. Schwermetalle verschwinden nicht, sie sind nur weniger beweglich.', 'Lime works mainly through the pH: it makes existing nutrients available but does not replace nitrogen, phosphorus or potassium fertiliser. Heavy metals do not disappear, they are just less mobile.');
  return {
    accent,
    question: T(v, `Du kalkst den ${loc(v, soil.name)}. Was passiert mit Cadmium im Boden?`, `You lime the ${loc(v, soil.name)}. What happens to cadmium in the soil?`),
    options: (['mehr', 'weniger', 'gleich'] as const).map((id) => ({ id, text: loc(v, CD_GUESS_NAME[id]) })),
    guess: s.guess,
    ask: s.ask,
    done: s.measured && (s.lime > 0 || !s.ask),
    started: s.lime > 0,
    hintIdle: s.measured ? T(v, 'Jetzt den Regler „Kalk“ erhöhen.', 'Now raise the “Lime” slider.') : T(v, 'Dann „pH messen“ antippen und Kalk einstellen.', 'Then tap “Measure pH” and set the lime.'),
    warn: s.warn,
    result: { head, right: 'weniger', text },
    table: {
      head: ['', T(v, 'jetzt', 'now'), T(v, 'bedeutet', 'means')],
      rows: [
        [T(v, 'Aluminium', 'Aluminium'), mobility(v, al), al > 0.5 ? T(v, 'giftig für Wurzeln', 'toxic to roots') : T(v, 'ungefährlich', 'harmless'), al > 0.5],
        [T(v, 'Schwermetalle', 'Heavy metals'), mobility(v, cd), cd > 0.5 ? T(v, 'werden aufgenommen', 'are taken up') : T(v, 'bleiben im Boden', 'stay in the soil'), cd > 0.5],
        [T(v, 'Nährstoffe', 'Nutrients'), nutOk ? T(v, 'gut verfügbar', 'well available') : sandOk ? T(v, 'für Sandboden passend', 'suitable for sandy soil') : T(v, 'eingeschränkt', 'limited'), nutOk ? T(v, 'gute Ernte möglich', 'good harvest possible') : sandOk ? T(v, 'wenig Puffer, Kalk wird schnell ausgewaschen', 'little buffering, lime is washed out quickly') : T(v, 'Mangel möglich', 'deficiency possible'), !nutOk && !sandOk],
      ],
    },
  };
}
