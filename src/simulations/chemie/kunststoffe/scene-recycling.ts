/**
 * Ansicht „Recycling“: drei Verwertungswege. Werkstofflich: Kreislauf
 * Sammeln → Sortieren → Mahlen → Einschmelzen, Ketten werden kürzer,
 * Festigkeit gegen Durchgänge. Rohstofflich: Pyrolyse ohne Sauerstoff
 * zerlegt Ketten in kurze Bruchstücke. Energetisch: Verbrennung mit
 * Gleichung, Massenbilanz und Energie.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { mixColor } from '../../../sim-core/chem';
import { axes, card, cardTitle, clipTo, dot, label, measure, paragraph, polyline, table, wrap, type View } from './common';
import { burn, chainAfter, combustionEquation, hash, PLASTIC, PYROLYSIS, QUALITY_MIN, strength, type PlasticId, type RouteId } from './model';
import { formulaText } from './format';

export interface RecycleView {
  route: RouteId;
  /** Durchgänge (werkstofflich) */
  passes: number;
  /** Fremdanteil (Anteil) */
  foreign: number;
  /** Kunststoff und Masse (energetisch) */
  plastic: PlasticId;
  mass: number;
  numbers: boolean;
  simple: boolean;
}

/** Höchstzahl der Durchgänge im Diagramm */
export const MAX_PASSES = 8;

export function drawRecycling(v: View, r: Rect, s: RecycleView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const leftW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.52);
  const left: Rect = { x: pad, y: pad, w: leftW, h: narrow ? Math.round(r.h * 0.46) : r.h - 2 * pad };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad } : { x: left.x + left.w + pad, y: pad, w: r.w - leftW - 3 * pad, h: r.h - 2 * pad };
  if (s.route === 'werk') {
    clipTo(v, left, () => drawLoop(v, left, s));
    clipTo(v, right, () => drawQuality(v, right, s));
  } else if (s.route === 'roh') {
    clipTo(v, left, () => drawPyrolysis(v, left, s));
    clipTo(v, right, () => drawCompare(v, right, s));
  } else {
    clipTo(v, left, () => drawFurnace(v, left, s));
    clipTo(v, right, () => drawBurn(v, right, s));
  }
}

/** Kette aus n Gliedern als Zickzack */
function chainLine(v: View, x: number, y: number, n: number, step: number, color: string, seed: number): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 2.4;
  g.lineCap = 'round';
  g.beginPath();
  for (let i = 0; i <= n; i++) {
    const yy = y + (i % 2 === 0 ? -3 : 3) + (hash(seed * 7 + i) - 0.5) * 2;
    if (i === 0) g.moveTo(x, yy);
    else g.lineTo(x + i * step, yy);
  }
  g.stroke();
  g.restore();
}

/** Stationen des Kreislaufs als Kästchen mit Pfeilen */
function drawLoop(v: View, r: Rect, s: RecycleView): void {
  const g = v.g;
  card(v, r, v.th.series[2]);
  const y0 = cardTitle(v, r, v.tr('route_werk'), v.th.series[2]);
  const steps = ['stCollect', 'stSort', 'stGrind', 'stMelt', 'stProduct'];
  const x0 = r.x + 14;
  const w = r.w - 28;
  const boxW = (w - 4 * 10) / 5;
  const by = y0 + 6;
  // Kästen zu schmal für ganze Wörter (11 px): Kästen zeigen nur die Nummer, die Namen stehen darunter als Zeile
  const numbered = steps.some((k) => v.tr(k).split(' ').some((wd) => measure(v, wd.replace(',', ''), 11) > boxW - 6));
  // Zweizeilige Namen bekommen einen höheren Kasten und stehen mittig darin
  const nLines = numbered ? 1 : Math.max(...steps.map((k) => wrap(v, v.tr(k), boxW - 6, 11).length));
  const boxH = nLines > 1 ? 40 : 34;
  steps.forEach((k, i) => {
    const bx = x0 + i * (boxW + 10);
    g.save();
    g.fillStyle = withAlpha(v.th.series[2]!, v.th.dark ? 0.2 : 0.1);
    g.strokeStyle = withAlpha(v.th.series[2]!, 0.7);
    roundRect(g, bx, by, boxW, boxH, 6);
    g.fill();
    g.stroke();
    g.restore();
    if (numbered) label(v, String(i + 1), bx + boxW / 2, by + boxH / 2, { size: 13, weight: 700, align: 'center' });
    else {
      const n = wrap(v, v.tr(k), boxW - 6, 11).length;
      paragraph(v, v.tr(k), bx + 3, by + (boxH - n * 15.2) / 2, boxW - 6, { size: 11, maxLines: 2 });
    }
    if (i < steps.length - 1) {
      g.save();
      g.strokeStyle = v.th.muted;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(bx + boxW + 1, by + boxH / 2);
      g.lineTo(bx + boxW + 9, by + boxH / 2);
      g.lineTo(bx + boxW + 6, by + boxH / 2 - 3);
      g.moveTo(bx + boxW + 9, by + boxH / 2);
      g.lineTo(bx + boxW + 6, by + boxH / 2 + 3);
      g.stroke();
      g.restore();
    }
  });
  // Rückführung
  g.save();
  g.strokeStyle = withAlpha(v.th.series[2]!, 0.8);
  g.lineWidth = 1.5;
  g.setLineDash([5, 4]);
  g.beginPath();
  g.moveTo(x0 + w - boxW / 2, by + boxH + 2);
  g.lineTo(x0 + w - boxW / 2, by + boxH + 14);
  g.lineTo(x0 + boxW / 2, by + boxH + 14);
  g.lineTo(x0 + boxW / 2, by + boxH + 2);
  g.stroke();
  g.restore();
  label(v, v.tr('loopBack', { n: s.passes }), x0 + w / 2, by + boxH + 24, { size: 11, align: 'center', color: v.th.muted });
  let legendH = 0;
  if (numbered) legendH = paragraph(v, steps.map((k, i) => `${i + 1} ${v.tr(k)}`).join(' · '), x0, by + boxH + 34, w, { size: 11, color: v.th.muted }) + 4;
  // Ketten vorher und nachher
  const cy = by + boxH + 44 + legendH;
  // so viele Kettenzeilen, wie in die Karte passen (am Handy weniger, nichts wird abgeschnitten)
  const area = r.y + r.h - cy - 48 - (s.foreign > 0 ? 18 : 0);
  const rows = Math.max(2, Math.min(6, Math.floor(area / 24)));
  const rowH = Math.max(10, Math.min(22, area / (2 * rows)));
  const step = Math.max(4, (w - 20) / 40);
  label(v, v.tr('chainsNew'), x0, cy + 4, { size: 11.5, color: v.th.muted });
  for (let i = 0; i < rows; i++) chainLine(v, x0 + 6, cy + 18 + i * rowH, 38 - (i % 3) * 2, step, v.th.series[0]!, i);
  const cy2 = cy + 22 + rows * rowH;
  label(v, v.tr('chainsAfter', { n: s.passes }), x0, cy2 + 4, { size: 11.5, color: v.th.muted });
  const L = chainAfter(s.passes);
  for (let i = 0; i < rows; i++) {
    const len = Math.max(2, Math.round((38 - (i % 3) * 2) * L));
    // kürzere Ketten: zwei Stücke je Zeile
    chainLine(v, x0 + 6, cy2 + 18 + i * rowH, len, step, v.th.series[0]!, i + 20);
    if (len < 19) chainLine(v, x0 + 6 + (len + 2) * step, cy2 + 18 + i * rowH, Math.min(len, 36 - len), step, v.th.series[0]!, i + 40);
  }
  // Fremdkunststoff als Einschlüsse
  const k = Math.round(s.foreign * 100);
  g.save();
  g.fillStyle = v.th.series[1]!;
  for (let i = 0; i < Math.min(30, k * 2); i++) {
    g.beginPath();
    g.arc(x0 + 10 + hash(i * 3 + 1) * (w - 20), cy2 + 14 + hash(i * 5 + 2) * rows * rowH, 3, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  if (k) label(v, v.tr('foreignDots', { f: v.fmt.num(k, 0) }), x0, r.y + r.h - 14, { size: 11, color: v.th.series[1] });
}

/** Festigkeit gegen Durchgänge */
function drawQuality(v: View, r: Rect, s: RecycleView): void {
  card(v, r, v.th.series[4]);
  const y = cardTitle(v, r, v.tr('qualTitle'), v.th.series[4]);
  const showTable = s.numbers && !s.simple && r.h >= 380;
  const infoH = s.simple ? 80 : showTable ? 162 : 108;
  const ax = axes(v, { x: r.x + 6, y, w: r.w - 18, h: Math.max(120, r.y + r.h - y - infoH) }, {
    x1: 8,
    y1: 100,
    xTicks: [0, 2, 4, 6, 8],
    yTicks: [0, 20, 40, 60, 80, 100],
    xLabel: v.tr('axisPasses'),
    yLabel: v.tr('axisQual'),
    yFmt: (y) => v.fmt.num(y, 0),
  });
  const curve = (f: number, fn: (n: number, f: number) => number): [number, number][] => Array.from({ length: 81 }, (_, i) => [i / 10, 100 * fn(i / 10, f)] as [number, number]);
  // Grenze für hochwertige Produkte
  polyline(v, ax, [[0, QUALITY_MIN * 100], [8, QUALITY_MIN * 100]], withAlpha(v.th.muted, 0.8), { width: 1.4, dash: [5, 4] });
  polyline(v, ax, curve(0, (n) => chainAfter(n)), withAlpha(v.th.series[0]!, 0.7), { width: 1.8, dash: [7, 4] });
  if (s.foreign > 0) polyline(v, ax, curve(0, strength), withAlpha(v.th.series[4]!, 0.5), { width: 1.6 });
  polyline(v, ax, curve(s.foreign, strength), v.th.series[4]!, { width: 2.6 });
  dot(v, ax.X(s.passes), ax.Y(100 * strength(s.passes, s.foreign)), v.th.series[4]!, 5, true);
  // Beschriftungen abseits der Kurven: „Downcycling“ unten links, Legende der gestrichelten Kurve oben rechts
  label(v, v.tr('downLine'), ax.left + 8, ax.Y(12), { size: 11, color: v.th.muted, halo: true });
  label(v, v.tr('legChainLen'), ax.right, ax.Y(94), { size: 11, color: v.th.series[0], align: 'right' });
  const lx = ax.right - measure(v, v.tr('legChainLen'), 11) - 6;
  polyline(v, ax, [[ax.invX(lx - 18), 94], [ax.invX(lx), 94]], withAlpha(v.th.series[0]!, 0.7), { width: 1.8, dash: [7, 4] });
  const x0 = r.x + 16;
  const w = r.w - 32;
  let ty = r.y + r.h - infoH + 8;
  const q = strength(s.passes, s.foreign);
  label(v, v.tr('qualNow', { q: v.fmt.num(q * 100, 0), n: s.passes }), x0, ty + 4, { size: 13, weight: 650, color: q >= QUALITY_MIN ? v.th.series[2] : v.th.series[1] });
  ty += 20;
  if (showTable) {
    const rows = [
      [v.tr('rowChain'), `${v.fmt.num(chainAfter(s.passes) * 100, 0)} %`],
      [v.tr('rowForeign'), `${v.fmt.num(s.foreign * 100, 0)} %`],
      [v.tr('rowQual'), `${v.fmt.num(q * 100, 0)} %`],
    ];
    ty += table(v, x0, ty - 2, w, [0, 0.62], [v.tr('colQty'), v.tr('colVal')], rows, { size: 11.5, rowH: 18, align: ['left', 'right'] }) + 6;
  }
  paragraph(v, v.tr(s.simple ? 'werkSimple' : 'werkRule'), x0, ty - 2, w, { size: 11.5, color: v.th.muted, maxLines: 3, whole: true });
}

/** Pyrolyse: Reaktor ohne Luft, Ketten zerbrechen in Öl- und Gasmoleküle */
function drawPyrolysis(v: View, r: Rect, s: RecycleView): void {
  const g = v.g;
  card(v, r, v.th.series[2]);
  const y0 = cardTitle(v, r, v.tr('route_roh'), v.th.series[2]);
  const x0 = r.x + 14;
  const w = r.w - 28;
  // Reaktor
  const rh = Math.min(200, (r.y + r.h - y0) * 0.5);
  const rw = Math.min(200, w * 0.44);
  const rx = x0 + 6;
  const ry = y0 + 8;
  g.save();
  g.fillStyle = withAlpha(v.th.text, 0.06);
  g.strokeStyle = v.th.axis;
  g.lineWidth = 2;
  roundRect(g, rx, ry, rw, rh, 14);
  g.fill();
  g.stroke();
  // Flammen unter dem Reaktor (Beheizung von außen)
  g.fillStyle = withAlpha('#f4a261', 0.85);
  for (let i = 0; i < 5; i++) {
    const fx = rx + rw * (0.15 + i * 0.175);
    const fl = 10 + (v.still ? 0 : Math.sin(v.time * 6 + i) * 3);
    g.beginPath();
    g.moveTo(fx - 6, ry + rh + 16);
    g.quadraticCurveTo(fx, ry + rh + 16 - fl * 2, fx + 6, ry + rh + 16);
    g.fill();
  }
  // Bruchstücke im Reaktor
  for (let i = 0; i < 9; i++) {
    const len = 2 + Math.floor(hash(i * 7) * 6);
    chainLine(v, rx + 12 + hash(i * 3) * (rw - 30 - len * 5), ry + 16 + i * ((rh - 26) / 9), len, 5, i % 3 === 0 ? v.th.series[4]! : v.th.series[0]!, i);
  }
  g.restore();
  label(v, v.tr('noAir'), rx + rw / 2, ry + rh + 30, { size: 11, align: 'center', color: v.th.muted });
  // Produkte als Balken
  const bx = rx + rw + 26;
  const bw = x0 + w - bx;
  const items: [string, number, string][] = [
    [v.tr('prodOil'), PYROLYSIS.oil, mixColor('#7a5c2e', v.th.bg, 0.2)],
    [v.tr('prodGas'), PYROLYSIS.gas, v.th.series[4]!],
    [v.tr('prodRes'), PYROLYSIS.residue, mixColor(v.th.text, v.th.bg, 0.4)],
  ];
  if (bw > 80) {
    items.forEach(([name, share, col], i) => {
      const yy = ry + 8 + i * Math.min(60, Math.max(40, rh / 3.2));
      label(v, name, bx, yy, { size: 11, color: v.th.muted });
      g.save();
      g.fillStyle = col;
      roundRect(g, bx, yy + 8, Math.max(2, (bw - 50) * share), 14, 3);
      g.fill();
      g.restore();
      if (!s.simple) label(v, `${v.fmt.num(share * 100, 0)} %`, bx + (bw - 50) * share + 6, yy + 15, { size: 11 });
    });
  }
  const ty = ry + rh + 46;
  paragraph(v, v.tr(s.simple ? 'rohSimple' : 'rohRule'), x0, ty, w, { size: 11.5, color: v.th.muted, maxLines: Math.floor((r.y + r.h - ty - 6) / 17), whole: true });
}

/** Vergleich der drei Wege */
function drawCompare(v: View, r: Rect, s: RecycleView): void {
  card(v, r, v.th.series[4]);
  const y = cardTitle(v, r, v.tr('cmpTitle'), v.th.series[4]);
  const x0 = r.x + 14;
  const w = r.w - 28;
  const yes = '✓';
  const no = '–';
  const rows = [
    [v.tr('cmpPure'), yes, no, no],
    [v.tr('cmpDuro'), no, yes, yes],
    [v.tr('cmpMaterial'), yes, yes, no],
    [v.tr('cmpChains'), yes, no, no],
    [v.tr('cmpEnergy'), no, no, yes],
    [v.tr('cmpCo2'), no, no, yes],
  ];
  const h = table(v, x0, y + 2, w, [0, 0.52, 0.68, 0.84], [v.tr('colQty'), v.tr('cmpWerk'), v.tr('cmpRoh'), v.tr('cmpEnergie')], rows, { size: 11.5, rowH: 22, align: ['left', 'center', 'center', 'center'] });
  paragraph(v, v.tr(s.simple ? 'cmpSimple' : 'cmpRule'), x0, y + h + 14, w, { size: 11.5, color: v.th.muted, maxLines: Math.floor((r.y + r.h - y - h - 20) / 17), whole: true });
}

/** Müllverbrennung: Ofen, Schornstein, Rauchgaswäsche bei Chlor */
function drawFurnace(v: View, r: Rect, s: RecycleView): void {
  const g = v.g;
  card(v, r, v.th.series[2]);
  const y0 = cardTitle(v, r, v.tr('route_energie'), v.th.series[2]);
  const x0 = r.x + 14;
  const w = r.w - 28;
  const b = burn(s.plastic, s.mass);
  const fh = Math.min(150, (r.y + r.h - y0) * 0.36);
  const fw = Math.min(160, w * 0.36);
  const fx = x0 + w * 0.28;
  const fy = y0 + 76;
  g.save();
  // Ofen
  g.fillStyle = withAlpha(v.th.text, 0.08);
  g.strokeStyle = v.th.axis;
  g.lineWidth = 2;
  roundRect(g, fx, fy, fw, fh, 8);
  g.fill();
  g.stroke();
  // Flammen
  for (let i = 0; i < 4; i++) {
    const cx = fx + fw * (0.2 + i * 0.2);
    const fl = fh * 0.45 + (v.still ? 0 : Math.sin(v.time * 7 + i * 2) * 5);
    g.fillStyle = withAlpha(i % 2 ? '#f4a261' : '#e76f51', 0.9);
    g.beginPath();
    g.moveTo(cx - 10, fy + fh - 8);
    g.quadraticCurveTo(cx, fy + fh - 8 - fl * 1.6, cx + 10, fy + fh - 8);
    g.fill();
  }
  // Schornstein
  const cxs = fx + fw - 22;
  g.fillStyle = withAlpha(v.th.text, 0.14);
  g.fillRect(cxs, fy - 40, 16, 40);
  g.strokeRect(cxs, fy - 40, 16, 40);
  // Rauchgaswäsche bei HCl
  if (b.hcl > 0) {
    g.fillStyle = withAlpha(v.th.series[0]!, 0.2);
    roundRect(g, cxs - 6, fy - 40 - 26, 28, 24, 4);
    g.fill();
    g.stroke();
  }
  g.restore();
  if (b.hcl > 0) label(v, v.tr('scrubber'), cxs + 26, fy - 54, { size: 10.5, color: v.th.muted });
  // Eingänge und Ausgänge
  const kg = (x: number) => `${v.fmt.fixed(x, 2)} kg`;
  label(v, `${v.fmt.num(s.mass, 1)} kg ${PLASTIC[s.plastic].short}`, fx - 8, fy + fh * 0.35, { size: 11.5, align: 'right', weight: 600 });
  label(v, `+ ${kg(b.o2)} O₂`, fx - 8, fy + fh * 0.35 + 16, { size: 11.5, align: 'right', color: v.th.muted });
  const outs = [`${kg(b.co2)} CO₂`, `${kg(b.h2o)} H₂O`];
  if (b.hcl > 0) outs.push(`${kg(b.hcl)} HCl`);
  outs.forEach((t, i) => label(v, t, fx + fw + 10, fy + 8 + i * 16, { size: 11.5, weight: i === 0 ? 650 : 400 }));
  label(v, v.tr('energyOut', { e: v.fmt.num(b.energy, 0) }), fx + fw + 10, fy + 8 + outs.length * 16 + 4, { size: 11.5, color: v.th.series[1] });
  // Balken: Masse vorher und nachher
  const by = fy + fh + 24;
  const bh = 16;
  const total = s.mass + b.o2;
  const scale = (w - 80) / total;
  const bars: [string, [number, string, string][]][] = [
    [v.tr('before'), [[s.mass, PLASTIC[s.plastic].color, PLASTIC[s.plastic].short], [b.o2, withAlpha(v.th.series[0]!, 0.5), 'O₂']]],
    [v.tr('after'), [[b.co2, mixColor(v.th.text, v.th.bg, 0.5), 'CO₂'], [b.h2o, withAlpha(v.th.series[0]!, 0.8), 'H₂O'], [b.hcl, v.th.series[1]!, 'HCl']]],
  ];
  bars.forEach(([name, parts], i) => {
    const yy = by + i * (bh + 10);
    label(v, name, x0, yy + bh / 2, { size: 11, color: v.th.muted });
    let xx = x0 + 70;
    for (const [m, col, tag] of parts) {
      if (m <= 0) continue;
      g.save();
      g.fillStyle = col;
      g.fillRect(xx, yy, m * scale, bh);
      g.restore();
      if (m * scale > 34) label(v, tag, xx + (m * scale) / 2, yy + bh / 2, { size: 10, align: 'center', color: '#1d1d1d' });
      xx += m * scale;
    }
  });
  if (!s.simple) label(v, v.tr('massKeep', { m: v.fmt.fixed(total, 2) }), x0, by + 2 * (bh + 10) + 8, { size: 11, color: v.th.muted });
}

/** Verbrennung: Gleichung, Tabelle, Energie */
function drawBurn(v: View, r: Rect, s: RecycleView): void {
  card(v, r, v.th.series[4]);
  let y = cardTitle(v, r, v.tr('burnTitle', { p: PLASTIC[s.plastic].short }), v.th.series[4]);
  const x0 = r.x + 16;
  const w = r.w - 32;
  const b = burn(s.plastic, s.mass);
  y += paragraph(v, formulaText(combustionEquation(s.plastic)), x0, y + 2, w, { size: 13, weight: 600, maxLines: 2 }) + 10;
  const kg = (x: number) => `${v.fmt.fixed(x, 2)} kg`;
  const rows: string[][] = [];
  if (!s.simple) rows.push([v.tr('rowN'), `${v.fmt.num(b.n, 1)} mol`]);
  rows.push([v.tr('rowCo2'), kg(b.co2)], [v.tr('rowH2o'), kg(b.h2o)]);
  if (b.hcl > 0) rows.push([v.tr('rowHcl'), kg(b.hcl)]);
  rows.push([v.tr('rowEnergy'), `${v.fmt.num(b.energy, 0)} MJ`]);
  if (!s.simple) rows.push([v.tr('rowPerMJ'), `${v.fmt.num((b.co2 * 1000) / b.energy, 0)} g/MJ`]);
  y += table(v, x0, y, w, [0, 0.6], [v.tr('colQty'), v.tr('colVal')], rows, { size: 12, rowH: 21, align: ['left', 'right'] }) + 10;
  if (s.numbers && !s.simple) {
    const m = PLASTIC[s.plastic];
    y += paragraph(v, v.tr('burnCalc', { m: v.fmt.num(s.mass * 1000, 0), M: v.fmt.fixed((s.mass * 1000) / b.n, 2), n: v.fmt.num(b.n, 1), u: m.short }), x0, y, w, { size: 11.5, maxLines: 3 }) + 6;
  }
  const lines = Math.floor((r.y + r.h - y - 6) / 17);
  if (lines >= 1) paragraph(v, v.tr(b.hcl > 0 ? 'burnRuleCl' : 'burnRule'), x0, y, w, { size: 11.5, color: v.th.muted, maxLines: lines, whole: true });
}
