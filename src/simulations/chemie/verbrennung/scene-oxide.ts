/**
 * Ansicht „Oxide“: Element im Standzylinder mit Sauerstoff verbrennen,
 * Oxid in Wasser mit Universalindikator (Stoff), Atome und O₂-Moleküle
 * werden zum Oxid (Teilchen), Wort- und Formelgleichung, Massenbilanz und
 * Einordnung Metalloxid/Nichtmetalloxid (Symbol).
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawBeaker, drawGasJar, mixColor } from '../../../sim-core/chem';
import { benchBox, drawBench } from './bench';
import { card, cardTitle, clipTo, label, loc, paragraph, plaque, statusLine, table, wrap, type View } from './common';
import { formulaText } from './format';
import { ELEMENT, hash, indicatorColor, oxideBalance, type ElementId } from './model';
import { atomColor, drawMetal, drawMol, zoomCircle } from './particles';

export interface OxideView {
  el: ElementId;
  /** Masse des Elements (g) */
  m: number;
  /** Sekunden seit dem Zünden */
  t: number;
  /** Oxid in Wasser mit Indikator */
  water: boolean;
  numbers: boolean;
  simple: boolean;
}

/** Dauer der Verbrennung im Standzylinder (s) */
export const OX_T = 8;

/** Umgesetzter Anteil nach t Sekunden */
export function oxProgress(t: number): number {
  return Math.max(0, Math.min(1, t / OX_T));
}

export function drawOxide(v: View, r: Rect, s: OxideView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const leftW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.5);
  // gestapelt: die untere Karte bekommt die Höhe, die Bilanz, Tabelle und Regel brauchen (die obere mindestens 150)
  const leftH = narrow ? Math.max(150, Math.min(Math.round(r.h * 0.47), r.h - 3 * pad - balanceNeed(v, r.w - 2 * pad - 32, s))) : r.h - 2 * pad;
  const left: Rect = { x: pad, y: pad, w: leftW, h: leftH };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad } : { x: left.x + left.w + pad, y: pad, w: r.w - leftW - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, left, () => drawJar(v, left, s));
  clipTo(v, right, () => drawBalance(v, right, s));
}

function drawJar(v: View, r: Rect, s: OxideView): void {
  const g = v.g;
  const e = ELEMENT[s.el];
  card(v, r, v.th.series[1]);
  const name = loc(v, e.name);
  const y0 = cardTitle(v, r, v.tr('oxTitle', { e: name.charAt(0).toUpperCase() + name.slice(1) }), v.th.series[1]);
  const p = oxProgress(s.t);
  const burning = s.t > 0 && p < 1;
  const status = s.t <= 0 ? v.tr('oxReady') : burning ? loc(v, e.sight) : v.tr('oxDone', { p: loc(v, e.product) });
  const statusColor = burning ? v.th.series[1] : s.t > 0 ? v.th.series[2] : v.th.muted;
  const bottom = r.y + r.h - 34 - (statusLine(v, r, status, statusColor, false) - 1) * 16;
  const base = bottom - 8;
  drawBench(v, benchBox(r, y0), base);
  const jh = Math.min(340, (base - y0) * 0.94);
  const jw = Math.min(jh * 0.52, r.w * 0.34);
  const showWater = s.water && r.w > 260;
  const beakerHeight = Math.min(150, (base - y0) * 0.38, r.w * 0.3);
  const jx = r.x + (showWater ? r.w * 0.29 : r.w * 0.36);
  const jar = drawGasJar(g, { x: jx, y: base, h: jh, w: jw, theme: v.th, gas: withAlpha(v.th.series[0]!, 0.6), gasAlpha: 0.08, cover: false, level: showWater && p >= 1 ? 0.1 : 0 });
  // Verbrennungslöffel von oben
  const spoonY = jar.top + jh * 0.55;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.55);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(jx, y0 + 4);
  g.lineTo(jx, spoonY - 6);
  g.stroke();
  // Deckscheibe
  g.fillStyle = withAlpha(v.th.text, 0.25);
  g.fillRect(jx - jw * 0.6, jar.top - 4, jw * 1.2, 4);
  // Löffel
  g.fillStyle = withAlpha(v.th.text, 0.5);
  g.beginPath();
  g.ellipse(jx, spoonY, 14, 6, 0, 0, Math.PI);
  g.fill();
  g.restore();
  // Probe: Elementfarbe geht in Oxidfarbe über; Gase verschwinden
  const sampleCol = e.gas ? e.color : mixColor(e.color, e.oxideColor, p);
  const amount = e.gas ? 1 - p : 1;
  if (amount > 0.02) {
    g.save();
    g.fillStyle = sampleCol;
    g.beginPath();
    g.ellipse(jx, spoonY - 2, 11 * Math.sqrt(amount), 5 * Math.sqrt(amount), 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  // Leuchten bzw. Flamme
  if (burning) {
    const flick = v.still ? 1 : 1 + 0.12 * Math.sin(v.time * 23);
    const rad = (s.el === 'mg' ? 70 : s.el === 'fe' ? 40 : 30) * flick;
    const grad = g.createRadialGradient(jx, spoonY - 6, 0, jx, spoonY - 6, rad);
    grad.addColorStop(0, withAlpha(e.glow, 0.95));
    grad.addColorStop(0.35, withAlpha(e.glow, s.el === 'mg' ? 0.7 : 0.45));
    grad.addColorStop(1, withAlpha(e.glow, 0));
    g.save();
    g.fillStyle = grad;
    g.beginPath();
    g.arc(jx, spoonY - 6, rad, 0, Math.PI * 2);
    g.fill();
    if (s.el === 'fe') {
      g.strokeStyle = '#ffd27a';
      g.lineWidth = 1.2;
      for (let i = 0; i < 18; i++) {
        const a = hash(i * 13 + Math.floor(v.time * 9)) * Math.PI * 2;
        const d = 12 + hash(i * 3 + Math.floor(v.time * 9)) * 34;
        g.beginPath();
        g.moveTo(jx + Math.cos(a) * d * 0.5, spoonY - 6 + Math.sin(a) * d * 0.5);
        g.lineTo(jx + Math.cos(a) * d, spoonY - 6 + Math.sin(a) * d);
        g.stroke();
      }
    }
    g.restore();
  }
  // weißer Rauch bzw. Gas des Produkts im Zylinder
  if (p > 0 && s.el === 'mg') {
    g.save();
    g.fillStyle = withAlpha('#ffffff', 0.25 * p);
    for (let i = 0; i < 8; i++) {
      g.beginPath();
      g.arc(jx + (hash(i) - 0.5) * jh * 0.3, spoonY - 20 - hash(i * 3) * jh * 0.3, 10 + hash(i * 5) * 10, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }
  // Becherglas mit Wasser und Universalindikator
  if (showWater) {
    const bx = r.x + r.w * 0.73;
    const bh = beakerHeight;
    const ph = p >= 1 ? e.ph : 7;
    drawBeaker(g, { x: bx, y: base, h: bh, theme: v.th, level: 0.6, liquid: withAlpha(indicatorColor(ph), 0.75), marks: false });
    if (p >= 1 && e.water === 'unloeslich') {
      g.save();
      g.fillStyle = e.oxideColor;
      for (let i = 0; i < 9; i++) g.fillRect(bx - bh * 0.25 + hash(i) * bh * 0.5, base - 6 - hash(i * 3) * 3, 4, 3);
      g.restore();
    }
    // In schmalen Karten stünde die Beschriftung im Teilchen-Zoom
    if (r.w > 500) plaque(v, v.tr('indicator'), bx, base - bh - 32, { align: 'center', color: v.th.muted });
    plaque(v, p >= 1 ? v.tr(`water_${e.water}`) : v.tr('waterBefore'), bx, base - bh - 13, { size: 11, align: 'center', weight: 600, color: p >= 1 && e.water !== 'unloeslich' ? v.th.text : v.th.muted });
  }
  // Teilchen-Zoom
  // mit Becherglas endet die Lupe über dessen Beschriftung
  const free = showWater ? base - beakerHeight - (r.w > 500 ? 44 : 26) - y0 - 4 : (base - y0) * 0.6;
  const zr = Math.min(80, r.w * 0.19, free / 2);
  if (r.w > 270) {
    const zx = r.x + r.w - zr - 14;
    const zy = y0 + zr + 2;
    zoomCircle(v, zx, zy, zr, (box) => drawOxideParticles(v, box, s.el, p), { x: jx + 12, y: spoonY - 4 });
  }
  statusLine(v, r, status, statusColor);
}

/** Teilchen: Metallgitter bzw. Nichtmetall, O₂-Moleküle, entstehendes Oxid */
function drawOxideParticles(v: View, b: Rect, id: ElementId, p: number): void {
  const e = ELEMENT[id];
  const cell = b.w / 9;
  const rr = cell * 0.42;
  const elCol = id === 'mg' ? v.colors.alkaline : id === 'fe' ? v.colors.fe : id === 'cu' ? v.colors.metal : atomColor(v, e.symbol);
  if (e.gas) {
    // Atome des Nichtmetalls unten; oben entstehen Moleküle des Gases
    const total = 12;
    const made = Math.round(total * p);
    for (let i = 0; i < total - made; i++) drawMetal(v, b.x + b.w * 0.2 + (i % 6) * cell, b.y + b.h * 0.72 + Math.floor(i / 6) * cell, rr, elCol);
    for (let i = 0; i < made; i++) drawMol(v, b.x + b.w * (0.2 + hash(i) * 0.6), b.y + b.h * (0.2 + hash(i * 3) * 0.35), id === 's' ? 'so2' : 'co2', rr * 0.8, hash(i * 7) * Math.PI);
    for (let i = 0; i < Math.round(6 * (1 - p)) + 2; i++) drawMol(v, b.x + b.w * (0.15 + hash(i * 11) * 0.7), b.y + b.h * (0.15 + hash(i * 17) * 0.4), 'o2', rr * 0.75, hash(i) * Math.PI);
    return;
  }
  // Metallgitter: Oberfläche wird zum Oxid (Metall- und Oxid-Ionen abwechselnd)
  const rows = 4;
  const cols = 7;
  const reacted = Math.round(rows * p);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x = b.x + b.w * 0.12 + i * cell;
      const y = b.y + b.h * 0.42 + j * cell;
      if (j < reacted && (i + j) % 2 === 1) drawMetal(v, x, y, rr * 1.05, v.colors.o);
      else drawMetal(v, x, y, rr * 0.9, elCol);
    }
  }
  for (let i = 0; i < Math.round(6 * (1 - p)) + 2; i++) drawMol(v, b.x + b.w * (0.15 + hash(i * 11) * 0.7), b.y + b.h * (0.12 + hash(i * 17) * 0.22), 'o2', rr * 0.75, hash(i) * Math.PI);
}

/** Texte der Bilanzkarte: Wortgleichung und Regel bzw. Einstiegstext */
function balanceTexts(v: View, s: OxideView): { word: string; rule: string } {
  const e = ELEMENT[s.el];
  const word = `${loc(v, e.name).replace(/ \(.*\)$/, '')} + ${v.tr('oxygen')} → ${loc(v, e.oxideName).replace(/ \(.*\)$/, '')}`;
  const rk = e.water === 'unloeslich' ? 'ruleInsoluble' : e.metal ? 'ruleMetal' : 'ruleNonmetal';
  return { word, rule: v.tr(s.simple ? `simple_${s.el}` : rk, { ph: v.fmt.num(e.ph, 0) }) };
}

/** Höhe, die die Bilanzkarte am Handy braucht (Regel in 11 px) */
function balanceNeed(v: View, w: number, s: OxideView): number {
  const t = balanceTexts(v, s);
  const wordH = Math.min(2, wrap(v, t.word, w, 13).length) * 18 + 4;
  const eqH = s.simple ? 0 : 20 + 8;
  const tableH = s.numbers && !s.simple ? 6 * 18 + 8 : 0;
  return 39 + wordH + eqH + 62 + tableH + 20 + wrap(v, t.rule, w, 11).length * 15 + 10;
}

function drawBalance(v: View, r: Rect, s: OxideView): void {
  const g = v.g;
  const e = ELEMENT[s.el];
  card(v, r, v.th.series[4]);
  let y = cardTitle(v, r, v.tr('eqTitle'), v.th.series[4]);
  const x0 = r.x + 16;
  const w = r.w - 32;
  const { word, rule } = balanceTexts(v, s);
  y += paragraph(v, word, x0, y + 2, w, { size: 13, maxLines: 2 }) + 4;
  if (!s.simple) y += paragraph(v, formulaText(e.equation), x0, y + 2, w, { size: 14, weight: 650, maxLines: 1 }) + 8;
  // Massenbalken: vorher Element + Sauerstoff, nachher Oxid
  const b = oxideBalance(s.el, s.m);
  const total = s.m + b.o2;
  const barW = w - 80;
  const sc = barW / total;
  const bars: [string, [number, string, string][]][] = [
    [v.tr('before'), [[s.m, e.color, e.symbol], [b.o2, withAlpha(v.colors.o, 0.8), 'O₂']]],
    [v.tr('after'), [[b.oxide, e.gas ? withAlpha(v.th.series[0]!, 0.5) : e.oxideColor, formulaText(e.oxide)]]],
  ];
  bars.forEach(([name, parts], i) => {
    const yy = y + 6 + i * 26;
    label(v, name, x0, yy + 9, { size: 11, color: v.th.muted });
    let xx = x0 + 70;
    for (const [m, col, tag] of parts) {
      g.save();
      g.fillStyle = col;
      g.strokeStyle = withAlpha(v.th.text, 0.3);
      roundRect(g, xx, yy, m * sc, 18, 3);
      g.fill();
      g.stroke();
      g.restore();
      if (m * sc > 30) label(v, tag, xx + (m * sc) / 2, yy + 9, { size: 10.5, align: 'center', color: isDark(col) ? '#f4f4f4' : '#1d1d1d' });
      xx += m * sc;
    }
  });
  y += 62;
  if (s.numbers && !s.simple) {
    const gfmt = (x: number) => `${v.fmt.fixed(x, 2)} g`;
    const rows = [
      [`m(${e.symbol})`, gfmt(s.m)],
      [`n(${e.symbol})`, `${v.fmt.fixed(b.n * 1000, 1)} mmol`],
      ['m(O₂)', gfmt(b.o2)],
      [`m(${formulaText(e.oxide)})`, gfmt(b.oxide)],
      [v.tr('rowVO2'), `${v.fmt.num(b.vO2 * 1000, 0)} mL`],
    ];
    y += table(v, x0, y, w, [0, 0.55], [v.tr('colQty'), v.tr('colVal')], rows, { size: 11.5, rowH: 18, align: ['left', 'right'] }) + 8;
  }
  // Einordnung
  const cls = e.metal ? 'clsMetal' : 'clsNonmetal';
  label(v, v.tr(cls), x0, y + 6, { size: 12.5, weight: 650, color: e.metal ? v.th.series[0] : v.th.series[1] });
  y += 20;
  paragraph(v, rule, x0, y, w, { size: 11.5, lineHeight: 15, color: v.th.muted, maxLines: Math.floor((r.y + r.h - y - 6) / 15), whole: true });
}

/** dunkle Hex-Farbe? (für lesbare Beschriftung auf Balken) */
function isDark(c: string): boolean {
  const m = c.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  if (!m) return false;
  const [r, g, b] = [m[1]!, m[2]!, m[3]!].map((h) => parseInt(h, 16) / 255) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.35;
}
