/**
 * Ansicht „Arrhenius“ (eA): Messreihe k(T) als Tabelle, Zwei-Punkte-Rechnung,
 * Auftragung ln k gegen 1/T mit Ausgleichsgerade und Steigungsdreieck,
 * E_A und A aus der Geraden, RGT-Faktor.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { axes, card, cardTitle, clipTo, dot, equationText, label, loc, paragraph, table, ticks, type View } from './common';
import { arrheniusPoints, eaFromSlope, eaTwoPoint, K0, linearFit, rgtFactor, type Dataset } from './model';
import { sciText } from './scene-collision';

export interface ArrView {
  d: Dataset;
  /** ausgewählte Messpunkte für die Zwei-Punkte-Rechnung */
  i: number;
  j: number;
  showFit: boolean;
  numbers: boolean;
  simple: boolean;
}

export function drawArrhenius(v: View, r: Rect, s: ArrView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const leftW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.44);
  // Handy: Datenkarte so hoch, wie ihr Text braucht (unsichtbarer Probelauf), Diagramm behält mindestens 36 %
  let leftH = r.h - 2 * pad;
  if (narrow) {
    const g = v.g;
    g.save();
    g.globalAlpha = 0;
    const need = Math.ceil(drawData(v, { x: 0, y: 0, w: leftW, h: 4000 }, s, true)) + 12;
    g.restore();
    leftH = Math.min(Math.max(Math.round(r.h * 0.5), need), Math.round(r.h * 0.64));
  }
  const left: Rect = { x: pad, y: pad, w: leftW, h: leftH };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad } : { x: pad + leftW + pad, y: pad, w: r.w - leftW - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, left, () => drawData(v, left, s, narrow));
  clipTo(v, right, () => drawPlot(v, right, s));
}

/** k mit Komma und Zehnerpotenz */
function kText(v: View, k: number): string {
  return k >= 0.01 && k < 1000 ? v.fmt.num(k, 3) : sciText(v, k, 2);
}

function drawData(v: View, r: Rect, s: ArrView, phone: boolean): number {
  card(v, r, v.th.series[4]);
  let y = cardTitle(v, r, v.tr('arrData'), v.th.series[4]);
  const x0 = r.x + 16;
  const w = r.w - 32;
  const d = s.d;
  y += paragraph(v, `${loc(v, d.name)}: ${equationText(d.equation)}`, x0, y - 2, w, { size: 12.5, weight: 650, maxLines: 2 }) + 2;
  label(v, d.source === 'lit' ? v.tr('srcLitData') : v.tr('srcModelData'), x0, y + 4, { size: 11, color: v.th.muted });
  y += 16;
  const rows = d.T.map((T, n) => [v.fmt.num(T - K0, 0), v.fmt.num(T, 0), kText(v, d.k[n]!), v.fmt.fixed((1 / T) * 1000, 3), v.fmt.fixed(Math.log(d.k[n]!), 2)]);
  const head = ['ϑ in °C', 'T in K', `k in ${d.unit}`, '1/T · 10³', 'ln k'];
  const hl = [s.i, s.j];
  const rowH = phone ? 17 : 20;
  y += table(v, x0, y, w, [0, 0.15, 0.31, 0.62, 0.82], head, rows, { size: 11.5, rowH, align: ['right', 'right', 'right', 'right', 'right'] });
  // Markierung der beiden gewählten Zeilen
  const g = v.g;
  g.save();
  g.strokeStyle = v.th.series[4]!;
  g.lineWidth = 1.5;
  for (const n of hl) {
    const ry = y - rowH * (d.T.length - n);
    g.strokeRect(x0 + 1, ry + 1, w - 2, rowH - 2);
  }
  g.restore();
  y += 10;
  if (s.numbers) {
    const T1 = d.T[s.i]!;
    const T2 = d.T[s.j]!;
    const k1 = d.k[s.i]!;
    const k2 = d.k[s.j]!;
    const ea = eaTwoPoint(d, s.i, s.j);
    y += paragraph(v, v.tr('twoPoint'), x0, y, w, { size: 12, weight: 650 }) + 2;
    label(v, 'E_A = R · ln(k₂/k₁) / (1/T₁ − 1/T₂)', x0, y + 8, { size: 12.5 });
    y += 22;
    // zweimal derselbe Punkt: 0/0, keine Rechnung möglich
    const same = s.i === s.j;
    if (!same && !s.simple && r.w >= 420) {
      y += paragraph(v, `= 8,314 J/(mol·K) · ln(${v.fmt.num(k2 / k1, 1)}) / (${v.fmt.num(1 / T1, 6)} − ${v.fmt.num(1 / T2, 6)}) K⁻¹`.replace('8,314', v.fmt.num(8.314, 3)), x0, y, w, { size: 11.5, color: v.th.muted, maxLines: 2, whole: true }) + 2;
    }
    if (same) paragraph(v, v.tr('samePoint'), x0, y, w, { size: 12, color: v.th.muted, maxLines: 1 });
    else label(v, `E_A = ${v.fmt.num(ea, 1)} kJ/mol`, x0, y + 9, { size: 14, weight: 700, color: v.th.series[4] });
    y += 26;
    const ref = eaFromSlope(linearFit(arrheniusPoints(d)).b);
    y += paragraph(v, v.tr('rgtLine', { e: v.fmt.num(ref, 0), f: v.fmt.num(rgtFactor(ref), 2) }), x0, y, w, { size: 12 }) + 4;
  }
  // Handy: der allgemeine Arrhenius-Text entfällt bewusst (steht im Lernmaterial), damit das Diagramm lesbar bleibt
  if (phone) return y;
  return y + 4 + paragraph(v, v.tr('arrExplain'), x0, y + 4, w, { size: 11.5, color: v.th.muted, maxLines: Math.floor((r.y + r.h - y - 12) / 16), whole: true }) - r.y;
}

function drawPlot(v: View, r: Rect, s: ArrView): void {
  card(v, r, v.th.series[1]);
  const y = cardTitle(v, r, v.tr('arrPlot'), v.th.series[1]);
  const pts = arrheniusPoints(s.d).map(([x, yy]) => [x * 1000, yy] as [number, number]);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const xPad = (Math.max(...xs) - Math.min(...xs)) * 0.12;
  const yPad = (Math.max(...ys) - Math.min(...ys)) * 0.12;
  const x0 = Math.min(...xs) - xPad;
  const x1 = Math.max(...xs) + xPad;
  const y0 = Math.floor(Math.min(...ys) - yPad);
  const y1 = Math.ceil(Math.max(...ys) + yPad);
  // schmal: A in eigener Zeile
  const wide = r.w >= 480;
  const resultH = s.numbers ? (wide || s.simple ? 66 : 84) : 10;
  const ax = axes(v, { x: r.x + 6, y, w: r.w - 18, h: r.y + r.h - y - resultH }, {
    x0,
    x1,
    y0,
    y1,
    xTicks: ticks(x1, 5, x0),
    yTicks: ticks(y1, 5, y0),
    xLabel: v.tr('axisInvT'),
    yLabel: 'ln k',
    xFmt: (x) => v.fmt.num(x, 2),
    yFmt: (n) => v.fmt.num(n, 0),
    padLeft: 40,
  });
  const fit = linearFit(pts);
  const g = v.g;
  if (s.showFit) {
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.7);
    g.setLineDash([7, 5]);
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(ax.X(x0), ax.Y(fit.a + fit.b * x0));
    g.lineTo(ax.X(x1), ax.Y(fit.a + fit.b * x1));
    g.stroke();
    g.restore();
    // Steigungsdreieck zwischen erstem und letztem Messpunkt
    const xa = xs[0]!;
    const xb = xs[xs.length - 1]!;
    const ya = fit.a + fit.b * xa;
    const yb = fit.a + fit.b * xb;
    g.save();
    g.strokeStyle = v.th.series[3]!;
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(ax.X(xb), ax.Y(yb));
    g.lineTo(ax.X(xa), ax.Y(yb));
    g.lineTo(ax.X(xa), ax.Y(ya));
    g.stroke();
    g.restore();
    if (s.numbers) {
      label(v, `Δ(1/T) = ${v.fmt.num(xb - xa, 3)} · 10⁻³`, (ax.X(xa) + ax.X(xb)) / 2, ax.Y(yb) - 9, { size: 11, color: v.th.series[3], align: 'center', halo: true });
      label(v, `Δ ln k = ${v.fmt.num(yb - ya, 2)}`, ax.X(xa) - 4, (ax.Y(ya) + ax.Y(yb)) / 2, { size: 11, color: v.th.series[3], align: 'right', halo: true });
    }
  }
  pts.forEach(([px, py], n) => dot(v, ax.X(px), ax.Y(py), n === s.i || n === s.j ? v.th.series[4]! : v.th.series[1]!, 4.5));
  if (s.numbers && s.showFit) {
    const slope = fit.b * 1000;
    const ea = eaFromSlope(slope);
    let ty = r.y + r.h - resultH + 14;
    label(v, v.tr('slopeLine', { m: v.fmt.num(slope, 0), r2: v.fmt.num(fit.r2, 4) }), r.x + 16, ty, { size: 12.5 });
    ty += 20;
    label(v, `E_A = −m · R = ${v.fmt.num(ea, 1)} kJ/mol`, r.x + 16, ty, { size: 14, weight: 700, color: v.th.series[1] });
    if (!s.simple) label(v, `A = e^(${v.fmt.num(fit.a, 1)}) ≈ ${sciText(v, Math.exp(fit.a))} ${s.d.unit}`, wide ? r.x + r.w - 16 : r.x + 16, wide ? ty : ty + 18, { size: 11.5, color: v.th.muted, align: wide ? 'right' : 'left' });
  }
}
