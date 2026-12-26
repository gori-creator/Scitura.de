/**
 * Ansicht „Gleichgewicht“: Stoffmengen-Zeit-Diagramm der Veresterung mit
 * Eingriffen (Le Chatelier), Vergleichskurve mit/ohne Katalysator,
 * Balken der aktuellen Mengen (mit ¹⁸O-Anteil), Hin- und Rückreaktion,
 * Reaktionsquotient Q, K_c und Rechnung mit quadratischer Gleichung.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, hbar, label, legend, measure, miniPlot, paragraph, type MiniSeries, type View } from './common';
import { isoColor } from './formula';
import { baseAmounts, equilibriumAmounts, equilibriumExtent, K_EST, quotient, rates, rateConstant, yieldOf, type Amounts, type EqRun, type Sample } from './model';

export interface EqView {
  run: EqRun;
  curve: readonly Sample[];
  /** Vergleich mit umgeschaltetem Katalysator (gleiche Startwerte, ohne Eingriffe) */
  ghost: readonly Sample[] | null;
  now: Sample;
  window: number;
  numbers: boolean;
  simple: boolean;
  playing: boolean;
}

export const SPECIES = ['acid', 'alc', 'ester', 'water'] as const;
export type SpeciesKey = (typeof SPECIES)[number];

export function speciesColor(v: View, k: SpeciesKey): string {
  return { acid: v.th.series[1]!, alc: v.th.series[0]!, ester: v.th.series[2]!, water: v.th.series[5]! }[k];
}

function maxAmount(curve: readonly Sample[], ghost: readonly Sample[] | null): number {
  let m = 0;
  for (const s of [...curve, ...(ghost ?? [])]) m = Math.max(m, s.n.acid, s.n.alc, s.n.ester, s.n.water);
  const nice = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6];
  return nice.find((x) => x >= m * 1.08) ?? Math.ceil(m);
}

export function drawEquilibrium(v: View, r: Rect, e: EqView): void {
  const g = v.g;
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const sideW = narrow ? r.w - 2 * pad : Math.min(360, r.w * 0.38);
  const plotR: Rect = narrow ? { x: pad, y: pad, w: r.w - 2 * pad, h: Math.max(300, r.h * 0.42) } : { x: pad, y: pad, w: r.w - sideW - 3 * pad, h: r.h - 2 * pad };
  const side: Rect = narrow ? { x: pad, y: plotR.y + plotR.h + pad, w: sideW, h: r.h - plotR.h - 3 * pad } : { x: plotR.x + plotR.w + pad, y: pad, w: sideW, h: r.h - 2 * pad };

  // ---------------- Diagramm ----------------
  card(v, plotR, v.th.series[2]);
  let y = cardTitle(v, plotR, v.tr('eqTitle'), v.th.series[2]);
  const conds = `${v.tr(e.run.cat ? 'withCat' : 'withoutCat')} · ${v.tr(e.run.warm ? 'warm' : 'cold')}`;
  if (measure(v, v.tr('eqTitle'), 15, 700) + measure(v, conds, 12) + 60 < plotR.w) label(v, conds, plotR.x + plotR.w - 16, plotR.y + 22, { size: 12, align: 'right', color: v.th.muted });
  else {
    // schmal: Bedingungen unter den Titel
    label(v, conds, plotR.x + 16, y + 2, { size: 12, color: v.th.muted });
    y += 14;
  }
  const yMax = maxAmount(e.curve, e.ghost);
  const tEnd = e.now.t;
  const visible = e.curve.filter((s) => s.t <= tEnd + 1e-9);
  const series: MiniSeries[] = [];
  for (const k of SPECIES) {
    // gleiche Linien für Säure/Alkohol bzw. Ester/Wasser werden leicht versetzt gezeichnet
    series.push({ points: visible.map((s) => [s.t, s.n[k]] as [number, number]), color: speciesColor(v, k), width: k === 'ester' ? 3 : 2.2, dash: k === 'water' ? [6, 4] : k === 'alc' ? [2, 3] : undefined });
  }
  if (e.ghost && !e.simple) series.unshift({ points: e.ghost.map((s) => [s.t, s.n.ester] as [number, number]), color: withAlpha(speciesColor(v, 'ester'), 0.45), dash: [3, 4], width: 2 });
  const eqA = equilibriumAmounts(e.run.n0);
  // Gleichgewichtslinie für den Ester (ohne Eingriffe)
  if (e.run.events.length === 0) series.unshift({ points: [[0, eqA.ester], [e.window, eqA.ester]], color: withAlpha(v.th.text, 0.35), dash: [2, 5], width: 1.4 });
  const legendH = 40;
  const pr: Rect = { x: plotR.x + 8, y: y + 4, w: plotR.w - 16, h: plotR.y + plotR.h - y - 12 - legendH };
  // runde Zeitmarken (höchstens sechs Schritte), damit die Zahlen an der richtigen Stelle stehen
  const xStep = [0.25, 0.5, 1, 1.5, 2, 3, 4, 5, 10, 20].filter((q) => e.window / q <= 6)[0] ?? 25;
  const xt: number[] = [];
  for (let q = 0; q <= e.window + 1e-9; q += xStep) xt.push(q);
  const yt: number[] = [];
  for (let q = 0; q <= yMax + 1e-9; q += yMax <= 1 ? 0.25 : yMax <= 3 ? 0.5 : 1) yt.push(q);
  miniPlot(v, pr, {
    xMax: e.window,
    yMax,
    xLabel: v.tr('axisT'),
    yLabel: v.tr('axisN'),
    series,
    xTicks: xt,
    yTicks: yt,
    xFmt: (x) => v.fmt.num(x, Number.isInteger(x) ? 0 : Number.isInteger(x * 2) ? 1 : 2),
    yFmt: (q) => v.fmt.num(q, yMax <= 1 ? 2 : 1),
    marker: tEnd > 0 && tEnd < e.window ? tEnd : undefined,
  });
  // Eingriffe markieren
  const left = pr.x + 34;
  const right = pr.x + pr.w - 10;
  const top = pr.y + 14;
  // gleiche Eingriffe kurz hintereinander zusammenfassen („+Alk. ×2“), verschiedene untereinander setzen
  const marks: { x: number; text: string; count: number }[] = [];
  for (const ev of e.run.events) {
    if (ev.t > tEnd) continue;
    const x = left + (ev.t / e.window) * (right - left);
    const text = { water: '−H₂O', ester: '−Ester', alcohol: '+Alk.', cat: 'Kat.' }[ev.kind].replace('Ester', v.tr('esterShort')).replace('Alk.', v.tr('alcShort'));
    const same = marks.filter((m) => m.text === text && Math.abs(m.x - x) < 40)[0];
    if (same) same.count++;
    else marks.push({ x, text, count: 1 });
  }
  const rows: number[] = [];
  for (const m of marks) {
    const text = m.count > 1 ? `${m.text} ×${m.count}` : m.text;
    const tw = measure(v, text, 11, 650);
    // am rechten Rand steht die Marke links von der Linie
    const tx = m.x + 3 + tw > right ? m.x - 3 - tw : m.x + 3;
    let row = 0;
    while (row < rows.length && tx < rows[row]! + 4) row++;
    rows[row] = tx + tw;
    const x = m.x;
    g.save();
    g.fillStyle = withAlpha(v.th.bg, 0.94);
    roundRect(g, tx - 2, top - 3 + row * 14, tw + 4, 14, 4);
    g.fill();
    g.restore();
    label(v, text, tx, top + 4 + row * 14, { size: 11, weight: 650, color: v.th.series[3] });
    g.save();
    g.strokeStyle = withAlpha(v.th.series[3]!, 0.7);
    g.setLineDash([2, 3]);
    g.beginPath();
    g.moveTo(x, top + 12);
    g.lineTo(x, pr.y + pr.h - 30);
    g.stroke();
    g.restore();
  }
  const items = [
    { color: speciesColor(v, 'acid'), text: v.tr('spAcid') },
    { color: speciesColor(v, 'alc'), text: v.tr('spAlc'), dash: true },
    { color: speciesColor(v, 'ester'), text: v.tr('spEster') },
    { color: speciesColor(v, 'water'), text: v.tr('spWater'), dash: true },
  ];
  if (e.ghost && !e.simple) items.push({ color: withAlpha(speciesColor(v, 'ester'), 0.45), text: v.tr(e.run.cat ? 'ghostNoCat' : 'ghostCat'), dash: true });
  legend(v, plotR.x + 22, plotR.y + plotR.h - legendH + 8, items, plotR.w - 40);

  // ---------------- Seitenkarte ----------------
  card(v, side, v.th.series[0]);
  let sy = cardTitle(v, side, v.tr('amountsTitle', { t: v.fmt.num(e.now.t, e.window < 10 ? 2 : 1) }), v.th.series[0]);
  const sx = side.x + 14;
  const sw = side.w - 28;
  const nMax = Math.max(yMax, 1);
  const names: Record<SpeciesKey, string> = { acid: v.tr('spAcid'), alc: v.tr('spAlc'), ester: v.tr('spEster'), water: v.tr('spWater') };
  // Namensspalte so breit wie der längste Name (auch „Rückreaktion“), höchstens die halbe Karte
  const needW = 10 + Math.max(...[...Object.values(names), v.tr('fwd'), v.tr('back')].map((n) => measure(v, n, 12.5)));
  const nameW = Math.min(sw * 0.5, Math.max(Math.min(118, sw * 0.36), needW));
  for (const k of SPECIES) {
    const n = e.now.n[k];
    hbar(v, sx, sy, sw, 15, n / nMax, speciesColor(v, k), { name: names[k], value: `${v.fmt.num(n, 2)} mol`, nameW });
    // ¹⁸O-Anteil
    const star = k === 'ester' ? e.now.eStar : k === 'alc' ? e.now.aStar : 0;
    if (e.run.mark && star > 1e-6) {
      const bw = Math.max(10, sw - nameW - 56);
      g.save();
      g.fillStyle = isoColor(v);
      roundRect(g, sx + nameW, sy + 9, (Math.min(1, star / nMax)) * bw, 6, 2);
      g.fill();
      g.restore();
    }
    sy += 22;
  }
  if (e.run.mark) {
    label(v, v.tr('isoBar', { e: v.fmt.num(e.now.eStar, 2), a: v.fmt.num(e.now.aStar, 2) }), sx, sy + 4, { size: 11.5, weight: 600, color: isoColor(v) });
    sy += 18;
  }
  sy += 4;
  // Hin- und Rückreaktion
  const k = rateConstant(e.run.cat, e.run.warm);
  const rr = rates(e.now.n, k);
  const rMax = Math.max(rr.fwd, rr.back, rates(e.run.n0, k).fwd, rates(e.run.n0, k).back, 1e-9);
  label(v, v.tr('ratesTitle'), sx, sy + 6, { size: 12.5, weight: 650 });
  if (e.numbers) label(v, 'mol/h', sx + sw, sy + 6, { size: 11, align: 'right', color: v.th.muted });
  sy += 16;
  hbar(v, sx, sy, sw, 12, rr.fwd / rMax, v.th.series[2]!, { name: v.tr('fwd'), value: e.numbers ? `${v.fmt.num(rr.fwd, rr.fwd < 0.1 ? 3 : 2)}` : '', nameW });
  sy += 18;
  hbar(v, sx, sy, sw, 12, rr.back / rMax, v.th.series[1]!, { name: v.tr('back'), value: e.numbers ? `${v.fmt.num(rr.back, rr.back < 0.1 ? 3 : 2)}` : '', nameW });
  sy += 18;
  const qNow = quotient(e.now.n);
  const equal = rr.fwd > 0 && Number.isFinite(qNow) && Math.abs(qNow / K_EST - 1) < 0.05;
  label(v, v.tr(equal ? 'dynEq' : rr.fwd > rr.back ? 'netFwd' : 'netBack'), sx, sy + 4, { size: 12, weight: 650, color: equal ? v.th.series[2] : v.th.series[3] });
  sy += 22;

  // Q und K, Ausbeute
  const Q = quotient(e.now.n);
  const y0 = yieldOf(e.run.n0, e.now.n);
  const qText = Number.isFinite(Q) ? v.fmt.num(Q, Q < 10 ? 2 : 1) : '∞';
  label(v, `Q = ${qText}   ·   K_{c} = ${v.fmt.num(K_EST, 0)}`, sx, sy + 6, { size: 13.5, weight: 650 });
  sy += 20;
  label(v, v.tr('yield', { y: v.fmt.num(y0 * 100, 1) }), sx, sy + 6, { size: 12.5 });
  sy += 22;

  // Rechnung (vertieft)
  const bottom = side.y + side.h - 10;
  if (e.numbers && !e.simple && sy < bottom - 60) {
    const base = calculationBase(e.run, e.now.t);
    sy = drawCalculation(v, sx, sy, sw, base.n, bottom, base.changed);
  } else if (sy < bottom - 40) {
    paragraph(v, v.tr('eqSimpleNote'), sx, sy, sw, { size: 12.5, color: v.th.muted, maxLines: Math.floor((bottom - sy) / 17), whole: true });
  }
}

let baseCache: { key: string; value: ReturnType<typeof baseAmounts> } | null = null;

/** Ausgangsmengen der Rechnung, nur bei einem neuen Eingriff neu bestimmt. */
function calculationBase(run: EqRun, t: number): ReturnType<typeof baseAmounts> {
  const key = JSON.stringify([run.n0, run.cat, run.warm, run.events.filter((e) => e.t <= t)]);
  if (baseCache?.key !== key) baseCache = { key, value: baseAmounts(run, t) };
  return baseCache.value;
}

/** MWG mit quadratischer Gleichung ab den Mengen n0 (Start oder nach dem letzten Eingriff); gibt die neue y-Position zurück. */
function drawCalculation(v: View, x: number, y: number, w: number, n0: Amounts, bottom: number, changed: boolean): number {
  const g = v.g;
  g.save();
  roundRect(g, x - 4, y, w + 8, Math.min(bottom - y, 118), 8);
  g.fillStyle = withAlpha(v.th.series[4]!, v.th.dark ? 0.12 : 0.06);
  g.fill();
  g.restore();
  const xe = equilibriumExtent(n0);
  const f = (q: number) => v.fmt.num(q, 2);
  const lines: string[] = [
    v.tr(changed ? 'calcKNew' : 'calcK'),
    `(${f(n0.ester)} + x)(${f(n0.water)} + x) / ((${f(n0.acid)} − x)(${f(n0.alc)} − x)) = 4`,
    v.tr('calcX', { x: v.fmt.num(xe, 3) }),
    v.tr('calcEq', { s: f(n0.acid - xe), a: f(n0.alc - xe), e: f(n0.ester + xe), w: f(n0.water + xe) }),
  ];
  let yy = y + 6;
  for (const [i, ln] of lines.entries()) {
    if (yy > bottom - 14) break;
    yy += paragraph(v, ln, x + 4, yy, w - 8, { size: i === 1 ? 12 : 12.5, weight: i === 2 ? 650 : 400, maxLines: 2 });
  }
  return yy + 6;
}
