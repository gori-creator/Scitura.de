/**
 * Ansicht „Wasserpflanze“: Wasserpest im Becherglas unter einer Lampe. Die
 * Gasbläschen steigen (im Zeitraffer) zum Reagenzglas auf und sammeln sich
 * dort; Kurve „Bläschen pro Minute gegen Abstand“, Glimmspanprobe am
 * gesammelten Gas, Kontrollversuch ohne Pflanze.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawBeaker, drawLabLamp, drawLightCone, drawTestTube, glassColors, labLampGeometry, mixColor } from '../../../sim-core/chem';
import { card, cardTitle, label, paragraph, T, type View } from './common';
import { bubbleRate, bubblesInWindow, gasVolume, RATE_HALF, RATE_MAX, REF_DISTANCE, splintResult, TIME_LAPSE, TUBE_ML } from './model';
import { drawFlame, drawWaterweed } from './shapes';

export interface PlantState {
  power: number;
  dist: number;
  minutes: number;
  control: boolean;
  test: boolean;
  deep: boolean;
}

/** Wie lange ein Bläschen bis zum Reagenzglas braucht (Modellsekunden) */
const RISE = 9;
/** Beginn der Modellzeit: Bild zeigt gleich Bläschen und einen vollen Zähler */
const T0 = 46;

export const modelTime = (time: number): number => T0 + time * TIME_LAPSE;

function regions(r: Rect): { scene: Rect; chart: Rect; result: Rect } {
  const pad = 12;
  const inner: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  if (r.w >= 600) {
    const sw = Math.round(inner.w * 0.58);
    const ch = Math.round((inner.h - pad) * 0.5);
    return {
      scene: { x: inner.x, y: inner.y, w: sw, h: inner.h },
      chart: { x: inner.x + sw + pad, y: inner.y, w: inner.w - sw - pad, h: ch },
      result: { x: inner.x + sw + pad, y: inner.y + ch + pad, w: inner.w - sw - pad, h: inner.h - ch - pad },
    };
  }
  const sh = Math.round(inner.h * 0.45);
  const ch = Math.round(inner.h * 0.27);
  return {
    scene: { x: inner.x, y: inner.y, w: inner.w, h: sh },
    chart: { x: inner.x, y: inner.y + sh + pad, w: inner.w, h: ch },
    result: { x: inner.x, y: inner.y + sh + ch + 2 * pad, w: inner.w, h: inner.h - sh - ch - 2 * pad },
  };
}

/* ------------------------------------------------------------------ */
/* Versuchsaufbau                                                      */
/* ------------------------------------------------------------------ */

function scene(v: View, r: Rect, s: PlantState, rate: number, gas: number): void {
  const g = v.g;
  const accent = v.th.series[2]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'Versuch: Wasserpest unter der Lampe', 'Experiment: waterweed under a lamp'), accent, T(v, 'Versuch Wasserpest', 'Waterweed'));
  const base = r.y + r.h - 34;
  const hb = Math.max(110, Math.min(280, (base - y0) * 0.86, r.w * 0.5));
  const hw = hb * 0.39;
  const bx = r.x + r.w - hw - 22;
  const bLeft = bx - hw;
  // Tisch
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(r.x + 14, base);
  g.lineTo(r.x + r.w - 14, base);
  g.stroke();
  g.restore();
  // Lampe: Abstand 10 bis 80 cm auf die freie Strecke abgebildet
  const lampH = Math.min(120, hb * 0.62);
  const geo = labLampGeometry({ x: 0, y: base, h: lampH, angle: 0 });
  const farX = r.x + 26;
  const nearX = bLeft - 10 - geo.mouthX;
  const lampX = nearX - ((s.dist - 10) / 70) * (nearX - farX);
  const lamp = drawLabLamp(g, { x: lampX, y: base, h: lampH, theme: v.th, angle: 0, on: s.power / 100 });
  drawLightCone(g, { x: lamp.mouthX, y: lamp.mouthY, angle: 0, length: bx - lamp.mouthX, spread: 0.2, width: lamp.size * 0.7, intensity: (s.power / 100) * 0.9, theme: v.th });
  // Abstandsmaß unter dem Tisch
  g.save();
  const my = base + 15;
  g.strokeStyle = v.th.muted;
  g.fillStyle = v.th.muted;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(lamp.mouthX, my);
  g.lineTo(bLeft, my);
  g.moveTo(lamp.mouthX, my - 4);
  g.lineTo(lamp.mouthX, my + 4);
  g.moveTo(bLeft, my - 4);
  g.lineTo(bLeft, my + 4);
  g.stroke();
  g.restore();
  label(v, `${v.fmt.num(s.dist, 0)} cm`, (lamp.mouthX + bLeft) / 2, my + 10, { size: 12, weight: 650, align: 'center', color: v.th.muted });

  // Becherglas mit Wasser
  const water = mixColor(v.th.series[0]!, v.th.dark ? '#0d1520' : '#ffffff', v.th.dark ? 0.55 : 0.78);
  drawBeaker(g, { x: bx, y: base, h: hb, theme: v.th, level: 0.92, liquid: water, marks: false });
  const gl = glassColors(v.th);
  const surfaceY = base - 0.92 * 0.8 * hb;
  // Trichter und Reagenzglas (mit Wasser gefüllt, Öffnung unten)
  const fy = base - 0.4 * hb;
  const ny = base - 0.62 * hb;
  const topY = Math.max(surfaceY - hb * 0.1, base - 0.93 * hb);
  const tw = hb * 0.12;
  g.save();
  g.fillStyle = withAlpha(gl.fill, 0.55);
  g.strokeStyle = gl.edge;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(bx - hw * 0.62, fy);
  g.lineTo(bx - tw / 2, ny);
  g.lineTo(bx + tw / 2, ny);
  g.lineTo(bx + hw * 0.62, fy);
  g.stroke();
  g.fillStyle = withAlpha(water, 0.5);
  g.beginPath();
  g.moveTo(bx - tw / 2, ny + 1);
  g.lineTo(bx - tw / 2, topY + tw / 2);
  g.arc(bx, topY + tw / 2, tw / 2, Math.PI, 0);
  g.lineTo(bx + tw / 2, ny + 1);
  g.closePath();
  g.fill();
  const gasTop = topY + (gas / TUBE_ML) * (ny - topY);
  if (gas > 0.001) {
    g.fillStyle = withAlpha('#ffffff', v.th.dark ? 0.4 : 0.78);
    g.beginPath();
    g.moveTo(bx - tw / 2, gasTop);
    g.lineTo(bx - tw / 2, topY + tw / 2);
    g.arc(bx, topY + tw / 2, tw / 2, Math.PI, 0);
    g.lineTo(bx + tw / 2, gasTop);
    g.closePath();
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.4);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(bx - tw / 2, gasTop);
    g.lineTo(bx + tw / 2, gasTop);
    g.stroke();
  }
  g.strokeStyle = gl.edge;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(bx - tw / 2, ny + 1);
  g.lineTo(bx - tw / 2, topY + tw / 2);
  g.arc(bx, topY + tw / 2, tw / 2, Math.PI, 0);
  g.lineTo(bx + tw / 2, ny + 1);
  g.stroke();
  g.restore();
  // Pflanze
  const ph = hb * 0.34;
  const spread = hw * 0.32;
  if (!s.control) drawWaterweed(v, bx, base - 5, ph, spread, v.time);
  // Bläschen
  const tips = [
    { x: bx - spread, y: base - 5 - ph * 0.78 },
    { x: bx, y: base - 5 - ph },
    { x: bx + spread, y: base - 5 - ph * 0.86 },
  ];
  if (rate > 0 && !s.control) {
    const period = 60 / rate;
    const mt = modelTime(v.time);
    const jmin = Math.max(0, Math.ceil((mt - RISE) / period));
    const jmax = Math.floor(mt / period);
    g.save();
    g.fillStyle = withAlpha('#ffffff', 0.85);
    g.strokeStyle = withAlpha(v.th.text, 0.5);
    g.lineWidth = 1;
    for (let j = jmin; j <= jmax; j++) {
      const f = (mt - j * period) / RISE;
      if (f < 0 || f > 1) continue;
      const tip = tips[j % 3]!;
      const pts = [
        [tip.x, tip.y],
        [tip.x * 0.4 + bx * 0.6, fy - hb * 0.04],
        [bx, ny],
        [bx, gasTop],
      ] as const;
      const lens = [Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1]), Math.abs(pts[3][1] - pts[2][1])];
      let d = f * (lens[0]! + lens[1]! + lens[2]!);
      let k = 0;
      while (k < 2 && d > lens[k]!) d -= lens[k++]!;
      const t = lens[k]! > 0 ? d / lens[k]! : 0;
      const bxp = pts[k]![0] + (pts[k + 1]![0] - pts[k]![0]) * t + (k === 0 ? Math.sin(f * 20 + j) * 1.5 : 0);
      const byp = pts[k]![1] + (pts[k + 1]![1] - pts[k]![1]) * t;
      g.beginPath();
      g.arc(bxp, byp, 2.6, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
    g.restore();
  }
  // Maß für das Gas
  label(v, gas > 0.001 ? `${T(v, 'Gas', 'gas')}: ${v.fmt.num(gas, 1)} mL` : T(v, 'Gas: 0 mL', 'gas: 0 mL'), bx + tw / 2 + 6, topY + 8, { size: 12, weight: 700, halo: true });
  // Zähler
  const inWin = bubblesInWindow(rate, modelTime(v.time) % 60);
  const cx = r.x + 16;
  const cy = y0 + 4;
  label(v, String(inWin), cx, cy + 18, { size: 30, weight: 750, color: rate > 0 ? v.th.series[2] : v.th.muted });
  const cap = s.control
    ? T(v, 'Kontrolle ohne Pflanze: keine Bläschen', 'Control without plant: no bubbles')
    : s.power <= 0
      ? T(v, 'Lampe aus: keine Bläschen', 'Lamp off: no bubbles')
      : T(v, 'Bläschen in dieser Minute (Zeitraffer ×6)', 'bubbles in this minute (time-lapse ×6)');
  paragraph(v, cap, cx, cy + 40, Math.min(190, r.w * 0.46), { size: 12, color: v.th.muted, maxH: 36, lineHeight: 15 });
  // Fortschritt der Minute
  g.save();
  roundRect(g, cx, cy + 82, 120, 5, 2.5);
  g.fillStyle = withAlpha(v.th.text, 0.12);
  g.fill();
  roundRect(g, cx, cy + 82, Math.max(5, 120 * ((modelTime(v.time) % 60) / 60)), 5, 2.5);
  g.fillStyle = withAlpha(v.th.series[2]!, 0.8);
  g.fill();
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Kurve                                                               */
/* ------------------------------------------------------------------ */

function chart(v: View, r: Rect, s: PlantState, rate: number): void {
  const g = v.g;
  const accent = v.th.series[2]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'Bläschen pro Minute und Abstand', 'Bubbles per minute and distance'), accent, T(v, 'Bläschen pro Minute', 'Bubbles per minute'));
  const px0 = r.x + 44;
  const px1 = r.x + r.w - 18;
  const py0 = y0 + 4;
  const py1 = r.y + r.h - (s.deep ? 44 : 34);
  const xs = (d: number) => px0 + ((d - 10) / 70) * (px1 - px0);
  const ys = (n: number) => py1 - (n / RATE_MAX) * (py1 - py0);
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.12);
  g.lineWidth = 1;
  g.fillStyle = v.th.muted;
  for (const n of [0, 20, 40, 60]) {
    g.beginPath();
    g.moveTo(px0, ys(n));
    g.lineTo(px1, ys(n));
    g.stroke();
    label(v, String(n), px0 - 6, ys(n), { size: 11.5, align: 'right', color: v.th.muted });
  }
  for (const d of [10, 20, 40, 60, 80]) label(v, String(d), xs(d), py1 + 12, { size: 11.5, align: 'center', color: v.th.muted });
  label(v, T(v, 'Abstand der Lampe in cm', 'distance of the lamp in cm'), (px0 + px1) / 2, py1 + 26, { size: 11.5, align: 'center', color: v.th.muted });
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(px0, py0);
  g.lineTo(px0, py1);
  g.lineTo(px1, py1);
  g.stroke();
  // Kurve
  g.strokeStyle = v.th.series[2]!;
  g.lineWidth = 2.6;
  g.beginPath();
  for (let d = 10; d <= 80; d += 1) {
    const n = bubbleRate(s.power, d, s.control);
    if (d === 10) g.moveTo(xs(d), ys(n));
    else g.lineTo(xs(d), ys(n));
  }
  g.stroke();
  // Messpunkte alle 10 cm
  g.fillStyle = withAlpha(v.th.series[2]!, 0.45);
  for (let d = 10; d <= 80; d += 10) {
    g.beginPath();
    g.arc(xs(d), ys(bubbleRate(s.power, d, s.control)), 3, 0, Math.PI * 2);
    g.fill();
  }
  // aktueller Punkt
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.setLineDash([4, 4]);
  g.beginPath();
  g.moveTo(xs(s.dist), py1);
  g.lineTo(xs(s.dist), ys(rate));
  g.stroke();
  g.restore();
  g.save();
  g.fillStyle = v.th.series[3]!;
  g.strokeStyle = v.th.bg;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(xs(s.dist), ys(rate), 6, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.restore();
  const lx = xs(s.dist) > (px0 + px1) / 2 ? xs(s.dist) - 10 : xs(s.dist) + 10;
  label(v, v.fmt.num(rate, 0), lx, Math.max(py0 + 8, ys(rate) - 14), { size: 14, weight: 750, align: xs(s.dist) > (px0 + px1) / 2 ? 'right' : 'left', halo: true });
  if (s.deep) label(v, `R = ${RATE_MAX} · I / (I + ${v.fmt.num(RATE_HALF, 1)}),  I = ${v.fmt.num(s.power / 100, 1)} · (${REF_DISTANCE} cm / ${T(v, 'Abstand', 'distance')})²`, r.x + 14, r.y + r.h - 12, { size: 11.5, color: v.th.muted });
}

/* ------------------------------------------------------------------ */
/* Ergebnis und Glimmspanprobe                                         */
/* ------------------------------------------------------------------ */

function result(v: View, r: Rect, s: PlantState, rate: number, gas: number): void {
  const g = v.g;
  const accent = v.th.series[3]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'Gas im Reagenzglas', 'Gas in the test tube'), accent);
  const res = splintResult(gas);
  const wide = r.w >= 330;
  const tubeW = wide ? 110 : 96;
  const textW = r.w - 32 - (s.test ? tubeW : 0);
  const lines: string[] = [];
  lines.push(
    T(
      v,
      `Nach ${v.fmt.num(s.minutes, 0)} min: ${v.fmt.num(gas, 1)} mL Gas gesammelt (${v.fmt.num(rate, 0)} Bläschen pro Minute).`,
      `After ${v.fmt.num(s.minutes, 0)} min: ${v.fmt.num(gas, 1)} mL of gas collected (${v.fmt.num(rate, 0)} bubbles per minute).`,
    ),
  );
  if (!s.test) lines.push(T(v, 'Tippe auf „Glimmspanprobe“: Was ist im Gas?', 'Tap “Glowing-splint test”: what is in the gas?'));
  else if (res === 'flare') lines.push(T(v, 'Der Span flammt hell auf: Im Gas ist Sauerstoff. Er stammt aus der Fotosynthese.', 'The splint bursts into flame: the gas contains oxygen. It comes from photosynthesis.'));
  else if (res === 'nothing') lines.push(T(v, 'Zu wenig Gas: Der Span glimmt nur. Lass mehr Zeit vergehen.', 'Too little gas: the splint only glows. Let more time pass.'));
  else lines.push(s.control ? T(v, 'Kein Gas: ohne Pflanze entsteht kein Sauerstoff.', 'No gas: without a plant no oxygen forms.') : T(v, 'Kein Gas: ohne Licht keine Fotosynthese, der Span glimmt nur.', 'No gas: without light no photosynthesis, the splint only glows.'));
  let y = y0 + 4;
  for (const ln of lines) y += paragraph(v, ln, r.x + 16, y, textW, { size: 13.5, maxH: Math.max(32, r.y + r.h - y - 30), lineHeight: 18 }) + 6;
  if (s.deep && res === 'flare' && s.test) label(v, '6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂', r.x + 16, r.y + r.h - 16, { size: 12.5, weight: 650, color: v.th.muted });
  if (!s.deep) label(v, T(v, 'Modell mit Richtwerten, kein Messwert.', 'Model with typical values, not a measurement.'), r.x + 16, r.y + r.h - 16, { size: 11.5, color: v.th.muted });
  if (!s.test) return;
  // Reagenzglas mit Span
  const tx = r.x + r.w - tubeW / 2 - 8;
  const th = Math.min(r.h - y0 - 24, 96);
  const ty = r.y + r.h - 14;
  drawTestTube(g, { x: tx, y: ty, h: th, theme: v.th, level: 0 });
  const tipX = tx + 1;
  const tipY = ty - th * 0.38;
  g.save();
  g.strokeStyle = v.th.dark ? '#c9a66f' : '#b5874d';
  g.lineWidth = 4;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(tx + 26, ty - th - 16);
  g.lineTo(tipX, tipY);
  g.stroke();
  g.fillStyle = '#e2462a';
  g.beginPath();
  g.arc(tipX, tipY, 3.4, 0, Math.PI * 2);
  g.fill();
  g.restore();
  if (res === 'flare') {
    drawFlame(v, tipX, tipY + 4, 22, 44, v.time);
    g.save();
    g.strokeStyle = withAlpha(v.th.series[3]!, 0.8);
    g.lineWidth = 2;
    g.lineCap = 'round';
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI * 0.9 + (k * Math.PI * 0.8) / 4;
      g.beginPath();
      g.moveTo(tipX + Math.cos(a) * 26, tipY - 16 + Math.sin(a) * 26);
      g.lineTo(tipX + Math.cos(a) * 36, tipY - 16 + Math.sin(a) * 36);
      g.stroke();
    }
    g.restore();
  }
}

export function drawPlantView(v: View, r: Rect, s: PlantState): void {
  const rate = bubbleRate(s.power, s.dist, s.control);
  const gas = gasVolume(rate, s.minutes);
  const R = regions(r);
  scene(v, R.scene, s, rate, gas);
  chart(v, R.chart, s, rate);
  result(v, R.result, s, rate, gas);
}
