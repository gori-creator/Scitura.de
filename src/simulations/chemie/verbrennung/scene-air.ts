/**
 * Ansicht „Luft“: zwei Kolbenprober mit Quarzrohr über glühendem Kupfer,
 * Glimmspanprobe im Restgas (Stoff), Luftteilchen mit abnehmendem
 * Sauerstoff (Teilchen), Kreisdiagramm der Luft, Volumen-Hub-Kurve und
 * Rechnung (Symbol).
 */
import { benchBox, drawBench } from './bench';
import { drawSplintPhoto } from './splint-photo';
import { drawSyringePhoto } from './syringe-photo';
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawGasBurner, mixColor } from '../../../sim-core/chem';
import { axes, card, cardTitle, clipTo, dot, label, loc, measure, paragraph, plaque, polyline, statusLine, table, wrap, type View } from './common';
import { AIR, boundO2, copperFor, CU_MASS, cuoFrom, hash, MAX_HUBS, o2Left, o2Share, O2_AIR, splint, syringeVolume } from './model';
import { drawMol, zoomCircle, type MolKind } from './particles';

export interface AirView {
  /** Anfangsvolumen (mL) */
  V0: number;
  /** Zahl der Hübe (im Zeitraffer auch Bruchteile) */
  n: number;
  /** Glimmspanprobe zeigen */
  splint: boolean;
  numbers: boolean;
  simple: boolean;
}

const COPPER = '#c8794a';
const CUO = '#2a2522';

export function drawAir(v: View, r: Rect, s: AirView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const leftW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.55);
  const left: Rect = { x: pad, y: pad, w: leftW, h: narrow ? Math.round(r.h * 0.47) : r.h - 2 * pad };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad } : { x: left.x + left.w + pad, y: pad, w: r.w - leftW - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, left, () => drawSyringes(v, left, s));
  clipTo(v, right, () => drawAirSymbols(v, right, s));
}

/** Ein Kolbenprober waagrecht; gibt die Lage der Spitze zurück */
function syringe(v: View, x: number, y: number, len: number, dir: 1 | -1, fill: number, cap: number): void {
  const g = v.g;
  const img = v.image('syringe');
  // Mit Foto bestimmt dessen Seitenverhältnis die Höhe des Glaskörpers
  const h = img ? drawSyringePhoto(g, img, x, y, len, dir) : 26;
  // Zylinder von der Spitze (x) nach außen
  const x1 = x + dir * len;
  const left = Math.min(x, x1);
  g.save();
  if (!img) {
    g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.08 : 0.05);
    g.strokeStyle = withAlpha(v.th.text, 0.55);
    g.lineWidth = 1.6;
    roundRect(g, left, y - h / 2, len, h, 4);
    g.fill();
    g.stroke();
  }
  // Skala (alle 10 mL)
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.lineWidth = 1;
  for (let k = 0; k <= cap; k += 10) {
    const xx = x + (dir * len * k) / cap;
    g.beginPath();
    g.moveTo(xx, y - h / 2);
    g.lineTo(xx, y - h / 2 + (k % 50 === 0 ? 8 : 5));
    g.stroke();
  }
  // Gasfüllung und Kolben
  const px = x + (dir * len * fill) / cap;
  g.fillStyle = withAlpha(v.th.series[0]!, 0.14);
  g.fillRect(Math.min(x, px), y - h / 2 + 2, Math.abs(px - x), h - 4);
  g.fillStyle = withAlpha(v.th.text, 0.35);
  g.fillRect(px - 3, y - h / 2 + 1, 6, h - 2);
  // Kolbenstange
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(px, y);
  g.lineTo(px + dir * (len * 0.3 + 8), y);
  g.stroke();
  g.fillRect(px + dir * (len * 0.3 + 8) - 2, y - 9, 4, 18);
  g.restore();
}

function drawSyringes(v: View, r: Rect, s: AirView): void {
  const g = v.g;
  card(v, r, v.th.series[1]);
  const y0 = cardTitle(v, r, v.tr('airTitle'), v.th.series[1]);
  const V = syringeVolume(s.V0, s.n);
  const cap = 100;
  const cx = r.x + r.w / 2;
  const tubeW = Math.min(110, r.w * 0.24);
  // Zylinder plus herausgezogene Kolbenstange (0,3 · Länge + 8) müssen in die Karte passen
  const sylen = Math.min(150, ((r.w - tubeW) / 2 - 22) / 1.32);
  const done = s.n >= 8;
  const status = v.tr(s.n === 0 ? 'airStart' : done ? 'airDone' : 'airRun');
  const statusColor = done ? v.th.series[2] : v.th.muted;
  // Standlinie: darunter Platz für die Bildunterschriften und die Statuszeile
  const base = r.y + r.h - 50 - (statusLine(v, r, status, statusColor, false) - 1) * 16;
  // Der Brenner steht auf dem Tisch und bestimmt die Höhe des Quarzrohrs
  const bh = Math.min(150, (base - y0 - 50) / 1.85);
  const sy = base - 14 - bh * 1.75;
  drawBench(v, benchBox(r, y0), base);
  // Stative, die die Kolbenprober halten
  g.save();
  g.fillStyle = withAlpha(v.th.text, 0.45);
  for (const dir of [-1, 1]) {
    const x = cx + dir * (tubeW / 2 + Math.min(34, sylen * 0.25));
    g.fillRect(x - 2.5, sy + 8, 5, base - sy - 8);
    g.fillRect(x - 6, sy + 8, 12, 7);
    roundRect(g, x - 20, base - 5, 40, 7, 3);
    g.fill();
  }
  g.restore();
  // Gas pendelt zwischen den Kolbenprobern; ganze Hübe enden links
  const phase = s.n % 1;
  const share = phase < 0.5 ? 1 - phase * 2 : (phase - 0.5) * 2;
  const leftFill = V * share;
  const rightFill = V - leftFill;
  syringe(v, cx - tubeW / 2, sy, sylen, -1, leftFill, cap);
  syringe(v, cx + tubeW / 2, sy, sylen, 1, rightFill, cap);
  // Quarzrohr mit Kupfer
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.fillStyle = withAlpha(v.th.series[0]!, 0.05);
  g.lineWidth = 1.4;
  roundRect(g, cx - tubeW / 2, sy - 8, tubeW, 16, 6);
  g.fill();
  g.stroke();
  const used = copperFor(boundO2(s.V0, s.n)) / CU_MASS;
  for (let i = 0; i < 16; i++) {
    const black = hash(i * 7) < Math.min(1, used * 4) || i / 16 < Math.min(1, used * 2);
    g.fillStyle = black ? CUO : COPPER;
    g.fillRect(cx - tubeW / 2 + 10 + i * ((tubeW - 20) / 16), sy - 4 + (i % 2) * 2, (tubeW - 20) / 16 - 1, 6);
  }
  g.restore();
  // Brenner unter dem Rohr
  if (bh > 30) drawGasBurner(g, { x: cx, y: base, h: bh, theme: v.th, air: 1, flame: bh * 0.7, time: v.time, hose: -1, image: v.image('bunsenbrenner') });
  plaque(v, v.tr('volNow', { v: v.fmt.num(V, 1) }), cx, sy - 28, { size: 12.5, align: 'center', weight: 650 });
  // Teilchen und Glimmspan
  const zr = Math.min(74, r.w * 0.17, (base - sy - 26) / 2);
  if (r.w > 270 && zr > 24) {
    const zx = r.x + zr + 14;
    const zy = base - zr - 2;
    zoomCircle(v, zx, zy, zr, (box) => drawAirParticles(v, box, s.n));
    const zt = v.tr('zoomGas');
    plaque(v, zt, Math.max(zx, r.x + 14 + measure(v, zt, 11) / 2), base + 14, { align: 'center', color: v.th.muted });
  }
  if (s.splint && r.w > 270) drawSplint(v, r, r.x + r.w - Math.min(70, r.w * 0.16), base, sy + 16, o2Left(s.n));
  statusLine(v, r, status, statusColor);
}

/** 50 Luftteilchen: 39 N₂, 10 O₂, 1 Ar; gebundener Sauerstoff fehlt */
function drawAirParticles(v: View, b: Rect, n: number): void {
  const nO2 = Math.round(10 * Math.pow(0.5, n));
  const kinds: MolKind[] = [];
  for (let i = 0; i < 39; i++) kinds.push('n2');
  for (let i = 0; i < nO2; i++) kinds.push('o2');
  kinds.push('ar');
  const rr = Math.max(2.4, b.w / 34);
  kinds.forEach((k, i) => {
    const sp = v.still ? 0 : 10;
    const x = b.x + 6 + (((hash(i * 3.3) * (b.w - 12) + v.time * sp * (hash(i) - 0.5)) % (b.w - 12)) + (b.w - 12)) % (b.w - 12);
    const y = b.y + 6 + (((hash(i * 5.7) * (b.h - 12) + v.time * sp * (hash(i * 2) - 0.5)) % (b.h - 12)) + (b.h - 12)) % (b.h - 12);
    drawMol(v, x, y, k, rr, hash(i * 13) * Math.PI);
  });
}

/** Reagenzglas mit Glimmspan */
function drawSplint(v: View, r: Rect, x: number, y: number, top: number, o2: number): void {
  const g = v.g;
  const res = splint(o2);
  // Glas samt Span verkleinern, wenn sie sonst in den Kolbenprober ragen
  const k = Math.min(1.6, (y - top) / 124);
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.translate(-x, -y);
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1.5;
  roundRect(g, x - 12, y - 80, 24, 80, 10);
  g.stroke();
  // Holzspan
  const img = v.image('splint');
  if (img) drawSplintPhoto(g, img, x, y - 40, 20, -80, 83);
  else {
    g.strokeStyle = '#b07a42';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x + 20, y - 120);
    g.lineTo(x, y - 40);
    g.stroke();
  }
  // Glut
  g.fillStyle = res === 'aus' ? '#3a3a3a' : res === 'auf' ? '#ffd23f' : '#ff5a1f';
  g.beginPath();
  g.arc(x, y - 40, res === 'auf' ? 6 : 3.5, 0, Math.PI * 2);
  g.fill();
  g.restore();
  // Beschriftung unter dem Glas; nicht an den Kartenrand stoßen lassen
  const text = v.tr(`splint_${res}`);
  const lx = Math.min(x, r.x + r.w - 14 - measure(v, text, 11) / 2);
  plaque(v, text, lx, y + 14, { align: 'center', color: v.th.muted });
}

function drawAirSymbols(v: View, r: Rect, s: AirView): void {
  const g = v.g;
  card(v, r, v.th.series[4]);
  let y = cardTitle(v, r, v.tr('airSymTitle'), v.th.series[4]);
  const x0 = r.x + 16;
  const w = r.w - 32;
  // Kreisdiagramm der Luft
  const pr = Math.min(48, r.h * 0.09, w * 0.16);
  const pcx = x0 + pr + 4;
  const pcy = y + pr + 6;
  const cols = [mixColor(v.colors.n, v.th.bg, 0.15), v.colors.o, v.colors.noble, v.th.muted];
  let a0 = -Math.PI / 2;
  AIR.forEach((part, i) => {
    const a1 = a0 + (part.share / 100) * Math.PI * 2;
    g.save();
    g.fillStyle = cols[i]!;
    g.beginPath();
    g.moveTo(pcx, pcy);
    g.arc(pcx, pcy, pr, a0, a1);
    g.closePath();
    g.fill();
    g.restore();
    a0 = a1;
  });
  // Legende neben dem Kreis; passt sie dort nicht, steht sie darunter
  const texts = AIR.map((part) => `${loc(v, part.name)}: ${v.fmt.num(part.share, 2)} %`);
  const legW = Math.max(...texts.map((t) => measure(v, t, 11)));
  const below = legW > x0 + w - (pcx + pr + 30);
  const lx = below ? x0 : pcx + pr + 14;
  const ly0 = below ? y + 2 * pr + 22 : y + 10;
  texts.forEach((t, i) => {
    const ly = ly0 + i * 17;
    g.save();
    g.fillStyle = cols[i]!;
    g.fillRect(lx, ly - 5, 10, 10);
    g.restore();
    label(v, t, lx + 16, ly, { size: 11, color: v.th.text });
  });
  y += 2 * pr + 18 + (below ? AIR.length * 17 + 4 : 0);
  // Platz für Tabelle und Regel (Regel mindestens in 11 px), der Rest gehört dem Diagramm
  const airTxt = v.tr(s.simple ? 'airSimple' : 'airRule');
  const infoH = (s.numbers && !s.simple ? 5 * 18 + 8 : 0) + wrap(v, airTxt, w, 11).length * 15 + 14;
  const plotH = r.y + r.h - y - infoH;
  const V = syringeVolume(s.V0, s.n);
  if (plotH > 90) {
    const ax = axes(v, { x: r.x + 6, y, w: r.w - 18, h: plotH }, {
      x0: 0,
      x1: MAX_HUBS,
      y0: 0,
      y1: 100,
      xTicks: [0, 2, 4, 6, 8, 10, 12],
      yTicks: [0, 20, 40, 60, 80, 100],
      xLabel: v.tr('axisHub'),
      yLabel: v.tr('axisV'),
      xFmt: (x) => v.fmt.num(x, 0),
      yFmt: (x) => v.fmt.num(x, 0),
    });
    const end = s.V0 * (1 - O2_AIR / 100);
    polyline(v, ax, [[0, end], [MAX_HUBS, end]], withAlpha(v.th.series[2]!, 0.8), { width: 1.3, dash: [5, 4] });
    label(v, v.tr('endLine', { v: v.fmt.num(end, 1) }), ax.right - 4, ax.Y(end) + 10, { size: 10.5, align: 'right', color: v.th.series[2], halo: true });
    const pts: [number, number][] = [];
    for (let k = 0; k <= MAX_HUBS; k++) pts.push([k, syringeVolume(s.V0, k)]);
    polyline(v, ax, pts, withAlpha(v.th.series[0]!, 0.35), { width: 1.4 });
    for (let k = 0; k <= Math.floor(s.n); k++) dot(v, ax.X(k), ax.Y(syringeVolume(s.V0, k)), v.th.series[0]!, 3.5);
    dot(v, ax.X(s.n), ax.Y(V), v.th.series[0]!, 5, true);
  }
  let ty = r.y + r.h - infoH + 4;
  if (s.numbers && !s.simple) {
    const b = boundO2(s.V0, s.n);
    const rows = [
      [v.tr('rowV0'), `${v.fmt.num(s.V0, 0)} mL`],
      [v.tr('rowV1'), `${v.fmt.num(V, 1)} mL`],
      [v.tr('rowBound'), `${v.fmt.num(b, 1)} mL (${v.fmt.num(o2Share(s.V0, V), 1)} %)`],
      [v.tr('rowCu'), `${v.fmt.num(copperFor(b) * 1000, 0)} mg Cu → ${v.fmt.num(cuoFrom(b) * 1000, 0)} mg CuO`],
    ];
    ty += table(v, x0, ty, w, [0, 0.46], [v.tr('colQty'), v.tr('colVal')], rows, { size: 11.5, rowH: 18, align: ['left', 'right'] }) + 6;
  }
  paragraph(v, airTxt, x0, ty, w, { size: 11.5, lineHeight: 15, color: v.th.muted, maxLines: Math.floor((r.y + r.h - ty - 6) / 15), whole: true });
}
