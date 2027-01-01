/**
 * Ansicht „Versuch Wasserpest“: Lampe auf einer Schiene, Wasserpest im Becherglas,
 * eine Minute lang Gasbläschen zählen und die Messwerte ins Diagramm eintragen.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, clipTo, curve, fit, frame, label, measure, paragraph, type PanelView } from '../../../sim-core/bio';
import { drawBeaker, drawLabBench, drawLabLamp, drawLightCone, labLampGeometry, mixColor } from '../../../sim-core/chem';
import { bubbles, lampLight, type LightColor } from './model';
import { drawWeed, hash, LAMP_COLOR, tag } from './shapes';

export const D_MIN = 10;
export const D_MAX = 80;
/** Dauer der gezählten Minute im Bild (s) */
export const RUN = 6;

export interface Measure {
  d: number;
  color: LightColor;
  n: number;
  /** Beispielwert vom Start, nicht selbst gemessen */
  example?: boolean;
}

export interface TestState {
  d: number;
  color: LightColor;
  /** laufende Messung: Anteil der Minute 0…1, sonst null */
  run: number | null;
  log: readonly Measure[];
  setD: (d: number) => void;
}

export const chartColor = (v: PanelView, c: LightColor): string => (c === 'weiss' ? v.th.series[3]! : c === 'rot' ? v.th.series[1]! : c === 'gruen' ? v.th.series[2]! : v.th.series[0]!);

export function drawExperiment(v: PanelView, r: Rect, s: TestState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const lab: Rect = f.narrow ? { x: pad, y: pad, w: full, h: Math.round((H - 2 * gap) * 0.38) } : { x: pad, y: pad, w: Math.round((full - gap) * 0.56), h: Math.round((H - gap) * 0.8) };
  const plot: Rect = f.narrow ? { x: pad, y: lab.y + lab.h + gap, w: full, h: Math.round((H - 2 * gap) * 0.38) } : { x: lab.x + lab.w + gap, y: pad, w: full - gap - lab.w, h: lab.h };
  const info: Rect = { x: pad, y: plot.y + plot.h + gap, w: full, h: r.h - pad - plot.y - plot.h - gap };
  const rate = bubbles(s.d, s.color);
  bench(v, lab, s, rate);

  // Diagramm der Messwerte
  const rows = v.hide ? s.log.filter((m) => !m.example) : s.log;
  const a = chart(v, plot, {
    title: v.tr('vChart'),
    short: v.tr('vChartShort'),
    accent: v.th.series[2]!,
    x1: D_MAX,
    y1: 60,
    xTicks: [0, 20, 40, 60, 80],
    yTicks: [0, 10, 20, 30, 40, 50, 60],
    xLabel: v.tr('axD'),
    yLabel: v.tr('axB'),
  });
  const g = v.g;
  for (const color of ['weiss', 'rot', 'gruen', 'blau'] as const) {
    const mine = rows.filter((m) => m.color === color).sort((p, q) => p.d - q.d);
    if (!mine.length) continue;
    const c = chartColor(v, color);
    // ab vier Messwerten die Modellkurve als Ausgleichskurve dazu
    if (mine.length >= 4 && !v.hide) curve(v, a, D_MAX, (x) => bubbles(x, color), withAlpha(c, 0.55), { x0: D_MIN, width: 2, dash: [6, 5] });
    for (const m of mine) {
      g.beginPath();
      g.arc(a.X(m.d), a.Y(m.n), 6, 0, Math.PI * 2);
      g.fillStyle = m.example ? (v.th.dark ? '#141b26' : '#ffffff') : c;
      g.fill();
      g.strokeStyle = m.example ? c : v.th.dark ? '#0f1620' : '#ffffff';
      g.lineWidth = m.example ? 2.4 : 1.6;
      g.stroke();
    }
  }
  if (!rows.length) paragraph(v, v.tr('vEmpty'), a.left + 14, a.top + 12, a.right - a.left - 28, { size: 13, color: v.th.muted });
  // aktueller Abstand
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.setLineDash([3, 4]);
  g.beginPath();
  g.moveTo(a.X(s.d), a.top);
  g.lineTo(a.X(s.d), a.bottom);
  g.stroke();
  g.restore();

  // Zähler und Erklärung
  card(v, info, v.th.series[2]!);
  clipTo(v, info, () => {
    const last = [...rows].reverse().find((m) => m.d === s.d && m.color === s.color);
    const head = s.run !== null ? v.tr('vHeadRun') : last ? v.tr('vHeadDone', { n: last.n, d: v.fmt.num(s.d, 0) }) : v.tr('vHeadStart', { d: v.fmt.num(s.d, 0) });
    const y = cardTitle(v, info, head, v.th.series[2]!);
    const lightNow = v.tr('vLight', { p: v.fmt.num((100 * lampLight(s.d)) / lampLight(20), s.d > 60 ? 1 : 0) });
    const text = v.hide ? v.tr('vHidden') : `${last && s.run === null ? (rows.filter((m) => !m.example).length >= 3 || s.color !== 'weiss' ? v.tr(s.color === 'weiss' ? 'vFar' : `vCol_${s.color}`) : v.tr('vNext')) : v.tr('vHow')} ${s.color === 'weiss' ? lightNow : ''}`.trim();
    paragraph(v, text, info.x + inner, y, info.w - 2 * inner, { size: 13.5, maxH: info.y + info.h - y - 6 });
  });
}

function bench(v: PanelView, r: Rect, s: TestState, rate: number): void {
  const g = v.g;
  card(v, r);
  g.save();
  roundRect(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 11);
  g.clip();
  const edge = r.y + r.h * 0.72;
  drawLabBench(g, { x: r.x, y: r.y, w: r.w, h: r.h, top: edge, theme: v.th, image: v.image('bench') });
  // etwas abdunkeln, damit das Licht der Lampe zu sehen ist
  g.fillStyle = withAlpha('#0b1424', v.th.dark ? 0.35 : 0.2);
  g.fillRect(r.x, r.y, r.w, r.h);
  const floor = edge + (r.y + r.h - edge) * 0.4;
  const hb = Math.min((floor - r.y) * 0.72, r.w * 0.44);
  const hw = hb * 0.39;
  const bx = r.x + r.w - hw - 16;
  // Schiene mit Zentimetern
  const lampH = hb * (r.h < 230 ? 0.76 : 0.92);
  const geo = labLampGeometry({ x: 0, y: floor, h: lampH, angle: 0 });
  const zero = bx - hw;
  const lamp = v.image('lamp');
  const photo = !!lamp && lamp.width > 0;
  // Foto: Fuß und Schirm reichen von der Öffnung 0,67 Lampenhöhen nach links
  const first = photo ? r.x + 10 + lampH * 0.67 : r.x + 14 + lampH * 0.21 + geo.mouthX;
  const perCm = (zero - first) / D_MAX;
  const mouth = zero - s.d * perCm;
  // Höhe der Lampenöffnung
  const lightY = floor - lampH * (photo ? 0.786 : 0.835);
  const ry = floor + 7;
  g.fillStyle = v.th.dark ? '#c9b98f' : '#f0dca4';
  roundRect(g, zero - D_MAX * perCm - 12, ry, D_MAX * perCm + 16, 20, 3);
  g.fill();
  g.strokeStyle = 'rgba(60,45,20,0.6)';
  g.lineWidth = 1;
  g.stroke();
  for (let d = 0; d <= D_MAX; d += 5) {
    const x = zero - d * perCm;
    g.beginPath();
    g.moveTo(x, ry);
    g.lineTo(x, ry + (d % 10 ? 4 : 7));
    g.stroke();
    if (d % 20 === 0 && d > 0) label(v, String(d), x, ry + 13.5, { size: 11, align: 'center', color: '#3a2c12', weight: 650 });
  }
  const tint = LAMP_COLOR[s.color];
  const strength = Math.min(1, 0.35 + 0.65 * Math.sqrt(lampLight(s.d) / 1600));
  drawLightCone(g, { x: mouth, y: lightY, angle: 0, length: zero - mouth + hw * 1.9, spread: Math.min(0.5, Math.atan((hb * 0.42) / Math.max(20, zero - mouth))), width: lampH * 0.24, intensity: 1, theme: v.th, color: tint });
  if (photo) photoLamp(v, lamp!, mouth, floor, lampH);
  else drawLabLamp(g, { x: mouth - geo.mouthX, y: floor, h: lampH, theme: v.th, angle: 0, on: 1 });
  // Farbfilter vor der Lampe
  if (s.color !== 'weiss') {
    g.fillStyle = withAlpha(tint, 0.85);
    roundRect(g, mouth + 3, lightY - lampH * (photo ? 0.21 : 0.15), 4, lampH * (photo ? 0.42 : 0.3), 2);
    g.fill();
  }
  // Becherglas
  const water = mixColor(mixColor(v.th.series[0]!, v.th.dark ? '#0d1520' : '#ffffff', v.th.dark ? 0.55 : 0.75), tint, 0.22 * strength);
  const surface = floor - 0.8 * 0.95 * hb;
  drawBeaker(g, { x: bx, y: floor, h: hb, theme: v.th, level: 0.95, liquid: water, marks: false });
  const weedH = hb * 0.5;
  drawWeed(v, bx, floor - 5, weedH);
  // Bläschen steigen von den Spitzen auf
  const speed = s.run !== null ? 1 : 0.55;
  const n = Math.min(26, Math.ceil(rate * 0.42));
  g.strokeStyle = withAlpha('#ffffff', 0.95);
  g.lineWidth = 1.2;
  for (let i = 0; i < n; i++) {
    const p = (hash(i + 31) + (v.still ? 0 : v.time * speed * (0.85 + 0.3 * hash(i)))) % 1;
    const lane = i % 3;
    const sx = bx + [0, -0.17, 0.17][lane]! * weedH;
    const sy = floor - 5 - weedH * [1, 0.8, 0.84][lane]!;
    const y = sy - p * (sy - surface);
    g.beginPath();
    g.arc(sx + Math.sin(p * 14 + i) * 2.5, y, 2.2 + p * 1.2, 0, Math.PI * 2);
    g.fillStyle = withAlpha('#ffffff', 0.55);
    g.fill();
    g.stroke();
  }
  // Stoppuhr mit Zähler
  const R = Math.min(34, r.h * 0.12, r.w * 0.1);
  const ux = r.x + R + 14;
  const uy = r.y + R + 14;
  watch(v, ux, uy, R, s.run ?? 0);
  const count = s.run !== null ? Math.floor(rate * s.run + 1e-9) : null;
  const text = count !== null ? v.tr('vCount', { n: count }) : v.tr('vReady');
  const size = fit(v, text, 14, r.w - 2 * R - 50, 650);
  tag(v, text, ux + R + 10, uy, size, { width: measure(v, text, size, 650) });
  const dist = `${v.fmt.num(s.d, 0)} cm`;
  tag(v, dist, Math.max(r.x + 30, Math.min(zero - 30, (mouth + zero) / 2)), floor - 16, 13, { align: 'center', width: measure(v, dist, 13, 650) });
  g.restore();
  v.grab('lampe', { x: r.x, y: floor - lampH - 8, w: zero - r.x + 6, h: lampH + 40 }, (px) => s.setD((zero - px - (photo ? lampH * 0.4 : geo.mouthX)) / perCm));
}

/** Lampenfoto gespiegelt, damit die Öffnung nach rechts zeigt; (mouth, floor) = Öffnung und Tisch */
function photoLamp(v: PanelView, img: CanvasImageSource & { width: number }, mouth: number, floor: number, h: number): void {
  const g = v.g;
  // im Foto 512 × 384: Öffnung bei x = 140…162 (Mitte y = 92), Unterkante des Fußes bei y = 367, Höhe 350
  const s = h / 350;
  const k = img.width / 512;
  g.save();
  g.translate(mouth, floor);
  g.scale(-s, s);
  g.drawImage(img, -140, -367, img.width / k, (img.width * 0.75) / k);
  // leuchtende Öffnung
  g.fillStyle = 'rgba(255,226,138,0.85)';
  g.beginPath();
  g.ellipse(11, -275, 9, 68, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** Stoppuhr: Foto oder gezeichnet, Zeiger gezeichnet */
function watch(v: PanelView, x: number, y: number, R: number, share: number): void {
  const g = v.g;
  g.save();
  g.fillStyle = v.th.dark ? '#aeb8c5' : '#8f9aa8';
  g.fillRect(x - R * 0.12, y - R * 1.22, R * 0.24, R * 0.3);
  const rim = g.createLinearGradient(x - R, y - R, x + R, y + R);
  rim.addColorStop(0, '#f4f7fa');
  rim.addColorStop(1, '#7d8794');
  g.fillStyle = rim;
  g.beginPath();
  g.arc(x, y, R, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.arc(x, y, R * 0.86, 0, Math.PI * 2);
  g.fill();
  if (share > 0) {
    g.fillStyle = withAlpha(v.th.series[2]!, 0.4);
    g.beginPath();
    g.moveTo(x, y);
    g.arc(x, y, R * 0.82, -Math.PI / 2, -Math.PI / 2 + share * Math.PI * 2);
    g.closePath();
    g.fill();
  }
  g.strokeStyle = '#3b4552';
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    g.lineWidth = i % 3 ? 1 : 2;
    g.beginPath();
    g.moveTo(x + Math.cos(a) * R * 0.7, y + Math.sin(a) * R * 0.7);
    g.lineTo(x + Math.cos(a) * R * 0.82, y + Math.sin(a) * R * 0.82);
    g.stroke();
  }
  const h = -Math.PI / 2 + share * Math.PI * 2;
  g.strokeStyle = '#c62f28';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x - Math.cos(h) * R * 0.15, y - Math.sin(h) * R * 0.15);
  g.lineTo(x + Math.cos(h) * R * 0.72, y + Math.sin(h) * R * 0.72);
  g.stroke();
  g.fillStyle = '#c62f28';
  g.beginPath();
  g.arc(x, y, 2.6, 0, Math.PI * 2);
  g.fill();
  g.restore();
}
