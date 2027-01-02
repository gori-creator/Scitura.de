/**
 * Ansicht „Gleichgewicht“: Veresterung von Essigsäure mit Ethanol ohne und mit
 * Säure als Katalysator. Links die Estermenge über der Zeit (beide Ansätze laufen
 * auf dieselbe Gleichgewichtslage zu), rechts zwei Kolben als Teilchenbild und eine
 * Tabelle mit Hin- und Rückgeschwindigkeit sowie Q zum gewählten Zeitpunkt.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { axes, card, cardTitle, clipTo, equationText, label, measure, paragraph, polyline, table, ticks, type View } from './common';
import { CAT_FACTOR, EQ_TIME, esterEquilibrium, hash, K_ESTER, K_HIN, runAt, timeTo95 } from './model';

type Run = readonly { t: number; c: number[] }[];

export interface EquilibriumView {
  /** Stoffmenge Ethanol je mol Essigsäure */
  alcohol: number;
  /** gewählter Zeitpunkt (min) */
  t: number;
  uncat: Run;
  cat: Run;
  numbers: boolean;
  simple: boolean;
  /** Aufgabenmodus: Lösungen (Zahlen, Einordnung) noch nicht zeigen */
  hide: boolean;
}

/** Hin- und Rückgeschwindigkeit (mol/(L·min)) und Q zu den Konzentrationen c */
export function esterRates(c: readonly number[], catalyst: boolean): { forward: number; back: number; q: number } {
  const k1 = K_HIN * (catalyst ? CAT_FACTOR : 1);
  const [a, b, e, w] = c as [number, number, number, number];
  return { forward: k1 * a * b, back: (k1 / K_ESTER) * e * w, q: a * b > 0 ? (e * w) / (a * b) : Infinity };
}

export function drawEquilibrium(v: View, r: Rect, s: EquilibriumView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const leftW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.56);
  const left: Rect = { x: pad, y: pad, w: leftW, h: narrow ? Math.round(r.h * 0.46) : r.h - 2 * pad };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad } : { x: left.x + left.w + pad, y: pad, w: r.w - leftW - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, left, () => drawCurves(v, left, s));
  clipTo(v, right, () => drawState(v, right, s));
}

function drawCurves(v: View, r: Rect, s: EquilibriumView): void {
  card(v, r, v.th.series[0]);
  const y = cardTitle(v, r, v.tr('eqTitle'), v.th.series[0]);
  const xEq = esterEquilibrium(s.alcohol);
  const eqH = s.simple ? 26 : 44;
  const plot: Rect = { x: r.x + 6, y, w: r.w - 18, h: r.y + r.h - y - eqH - 22 };
  const ax = axes(v, plot, { x1: EQ_TIME, y1: 1, xTicks: ticks(EQ_TIME, 6), yTicks: [0, 0.25, 0.5, 0.75, 1], xLabel: v.tr('axisTmin'), yLabel: v.tr('axisEster'), xFmt: (x) => v.fmt.num(x, 0), yFmt: (n) => v.fmt.fixed(n, 2), padLeft: 40 });
  const g = v.g;
  // Gleichgewichtslage
  g.save();
  g.strokeStyle = withAlpha(v.th.muted, 0.9);
  g.setLineDash([6, 5]);
  g.beginPath();
  g.moveTo(ax.left, ax.Y(xEq));
  g.lineTo(ax.right, ax.Y(xEq));
  g.stroke();
  g.restore();
  label(v, v.tr('eqLine', { x: s.hide ? '?' : v.fmt.fixed(xEq, 2) }), ax.right - 4, ax.Y(xEq) - 9, { size: 11.5, align: 'right', color: v.th.muted, halo: true });
  const cCat = v.th.series[2]!;
  const cUn = v.th.series[1]!;
  polyline(v, ax, s.uncat.map((p) => [p.t, p.c[2]!] as [number, number]), cUn, { width: 2.6 });
  polyline(v, ax, s.cat.map((p) => [p.t, p.c[2]!] as [number, number]), cCat, { width: 2.6 });
  // Zeitpunkt
  g.save();
  g.strokeStyle = v.th.axis;
  g.setLineDash([2, 4]);
  g.beginPath();
  g.moveTo(ax.X(s.t), ax.top);
  g.lineTo(ax.X(s.t), ax.bottom);
  g.stroke();
  g.restore();
  for (const [run, col] of [[s.uncat, cUn], [s.cat, cCat]] as const) {
    const c = runAt(run, s.t);
    g.save();
    g.fillStyle = col;
    g.strokeStyle = v.th.bg;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(ax.X(s.t), ax.Y(c[2]!), 5, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.restore();
  }
  if (s.numbers) {
    for (const [run, col] of [[s.uncat, cUn], [s.cat, cCat]] as const) {
      const t95 = timeTo95(run, xEq);
      if (t95 === null) continue;
      g.save();
      g.strokeStyle = withAlpha(col, 0.7);
      g.setLineDash([2, 3]);
      g.beginPath();
      g.moveTo(ax.X(t95), ax.Y(0.95 * xEq));
      g.lineTo(ax.X(t95), ax.bottom);
      g.stroke();
      g.restore();
    }
  }
  // Legende
  let ly = ax.bottom + 40;
  const lx = r.x + 16;
  const item = (text: string, color: string, x: number) => {
    g.save();
    g.strokeStyle = color;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x, ly);
    g.lineTo(x + 18, ly);
    g.stroke();
    g.restore();
    return x + 24 + label(v, text, x + 24, ly, { size: 11.5, color: v.th.muted }) + 14;
  };
  const x2 = item(v.tr('legUncat'), cUn, lx);
  if (x2 + 120 > r.x + r.w) {
    ly += 16;
    item(v.tr('legAcid'), cCat, lx);
  } else item(v.tr('legAcid'), cCat, x2);
  if (!s.simple) paragraph(v, equationText('CH3COOH + C2H5OH <=> CH3COOC2H5 + H2O') + ' · K = ' + v.fmt.num(K_ESTER, 0), lx, ly + 8, r.w - 32, { size: 11.5, color: v.th.muted, maxLines: 2 });
}

function drawState(v: View, r: Rect, s: EquilibriumView): void {
  card(v, r, v.th.series[4]);
  let y = cardTitle(v, r, v.tr('eqNow', { t: v.fmt.num(s.t, 0) }), v.th.series[4]);
  const x0 = r.x + 16;
  const w = r.w - 32;
  const cU = runAt(s.uncat, s.t);
  const cC = runAt(s.cat, s.t);
  // zwei Kolben mit Teilchen (Ester als Punkte, Säure als Ringe)
  // niedrige Karte (Handy): kleinere Kolben, damit die Tabelle Platz hat
  const low = r.h < 360;
  const flaskH = low ? Math.max(52, Math.min(80, r.h * 0.2)) : Math.max(70, Math.min(130, r.h * 0.3));
  const fw = Math.min(150, (w - 20) / 2);
  const cols = [v.th.series[1]!, v.th.series[2]!];
  [cU, cC].forEach((c, i) => {
    const fx = x0 + i * (fw + 20);
    flask(v, { x: fx, y, w: fw, h: flaskH }, c, s.alcohol, cols[i]!, i);
    label(v, v.tr(i === 0 ? 'legUncat' : 'legAcid'), fx + fw / 2, y + flaskH + 10, { size: 11.5, align: 'center', color: v.th.muted });
  });
  y += flaskH + (low ? 26 : 32);
  // Legende der Teilchen
  {
    let lx = x0;
    const items: [string, string, boolean][] = [
      [v.tr('pEster'), cols[1]!, true],
      [v.tr('pAcid'), v.th.series[3]!, false],
      [v.tr('pAlc'), v.th.muted, false],
    ];
    for (const [text, color, filled] of items) {
      // passt der Eintrag nicht mehr in die Zeile: neue Zeile
      if (lx > x0 && lx + 16 + measure(v, text, 11) > x0 + w) {
        lx = x0;
        y += 16;
      }
      const g = v.g;
      g.save();
      g.beginPath();
      g.arc(lx + 4, y, 3.5, 0, Math.PI * 2);
      if (filled) {
        g.fillStyle = color;
        g.fill();
      } else {
        g.strokeStyle = color;
        g.lineWidth = 1.5;
        g.stroke();
      }
      g.restore();
      lx += 14 + label(v, text, lx + 12, y, { size: 11, color: v.th.muted }) + 12;
    }
    y += low ? 10 : 16;
  }
  if (s.simple) {
    paragraph(v, v.tr('eqSimple'), x0, y, w, { size: 12.5, maxLines: 6 });
    return;
  }
  const rU = esterRates(cU, false);
  const rC = esterRates(cC, true);
  const rate = (x: number) => (s.numbers ? v.fmt.fixed(x * 1000, 2) : x > 0 ? '·' : '0');
  const q = (x: number) => (Number.isFinite(x) ? v.fmt.fixed(x, 2) : '∞');
  // Tabelle (Kopf + 4 Zeilen) nur, wenn sie ganz in die Karte passt
  const rowH = low ? 17 : 20;
  if (y + 5 * rowH > r.y + r.h - 4) return;
  const h = table(
    v,
    x0,
    y,
    w,
    [0, 0.44, 0.72],
    ['', v.tr('legUncatShort'), v.tr('legAcidShort')],
    [
      [v.tr('rowEster'), v.fmt.fixed(cU[2]!, 2), v.fmt.fixed(cC[2]!, 2)],
      [v.tr('rowVf'), rate(rU.forward), rate(rC.forward)],
      [v.tr('rowVb'), rate(rU.back), rate(rC.back)],
      ['Q', q(rU.q), q(rC.q)],
    ],
    { size: 12, rowH, align: ['left', 'right', 'right'] },
  );
  y += h + 10;
  paragraph(v, v.tr('eqExplain', { k: v.fmt.num(K_ESTER, 0), f: v.fmt.num(CAT_FACTOR, 0) }), x0, y, w, { size: 11.5, color: v.th.muted, maxLines: Math.min(6, Math.floor((r.y + r.h - y - 6) / 16)), whole: true });
}

/** Kolben mit Teilchen: Ester (gefüllt) und Wasser (klein), Säure und Alkohol (Ringe) */
function flask(v: View, r: Rect, c: readonly number[], alcohol: number, color: string, seed: number): void {
  const g = v.g;
  g.save();
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(r.x + r.w * 0.4, r.y);
  g.lineTo(r.x + r.w * 0.4, r.y + r.h * 0.3);
  g.lineTo(r.x, r.y + r.h);
  g.lineTo(r.x + r.w, r.y + r.h);
  g.lineTo(r.x + r.w * 0.6, r.y + r.h * 0.3);
  g.lineTo(r.x + r.w * 0.6, r.y);
  g.stroke();
  g.restore();
  // Teilchen: 12 Säure-Einheiten insgesamt
  const total = 12;
  const nEster = Math.round(c[2]! * total);
  const nAcid = total - nEster;
  const nAlc = Math.max(0, Math.round((alcohol - c[2]!) * total));
  const items: { kind: 'ester' | 'acid' | 'alc' }[] = [];
  for (let i = 0; i < nEster; i++) items.push({ kind: 'ester' });
  for (let i = 0; i < nAcid; i++) items.push({ kind: 'acid' });
  for (let i = 0; i < nAlc; i++) items.push({ kind: 'alc' });
  items.forEach((it, i) => {
    // Lage im Dreieck unterhalb des Halses
    const fy = 0.45 + 0.5 * Math.sqrt(hash(i * 13 + seed * 101 + 3));
    const span = (fy - 0.3) / 0.7;
    const fx = 0.5 + (hash(i * 7 + seed * 53 + 1) - 0.5) * span * 0.85;
    const px = r.x + fx * r.w;
    const py = r.y + fy * r.h - 4;
    g.save();
    if (it.kind === 'ester') {
      g.fillStyle = color;
      g.beginPath();
      g.arc(px, py, 3.6, 0, Math.PI * 2);
      g.fill();
    } else {
      g.strokeStyle = it.kind === 'acid' ? v.th.series[3]! : v.th.muted;
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(px, py, 3, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
  });
}
