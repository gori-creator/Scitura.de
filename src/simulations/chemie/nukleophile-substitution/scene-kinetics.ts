/**
 * Ansicht „Kinetik“: c(RX)-t-Verlauf aus dem Kern-Integrator, Vergleich mit
 * verdoppeltem c(OH⁻), Anfangsgeschwindigkeit gegen c(OH⁻) und c(RX),
 * Messreihe mit drei Versuchen zum Bestimmen der Ordnung, Halbwertszeit.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, legend, miniPlot, paragraph, pill, type View } from './common';
import { initialRate, K_SN1, K_SN2, kineticCurves, kineticWindow, orders, rateLaw, rxHalfLife, type Path } from './model';

export interface KineticsState {
  path: Path;
  cRX: number;
  cNu: number;
  /** Zeitmarke (s) für die Animation der Messung */
  t: number;
  numbers: boolean;
  simple: boolean;
}

/** Achsenteilung: 4–6 schöne Schritte bis max. */
function ticks(max: number, n = 4): number[] {
  const raw = max / n;
  const p = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw) ?? raw;
  const out: number[] = [];
  for (let x = 0; x <= max + 1e-9; x += step) out.push(Number(x.toFixed(10)));
  return out;
}

export function drawKinetics(v: View, r: Rect, s: KineticsState): void {
  // Schmal nach Seitenverhältnis: Bei 700 px Fenster ist die Fläche breit (≈ 610 × 370), gestapelt würde alles flachgedrückt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const gap = 12;
  const leftW = narrow ? r.w : (r.w - gap) * 0.56;
  const leftR: Rect = narrow ? { x: r.x, y: r.y, w: r.w, h: r.h * 0.44 } : { x: r.x, y: r.y, w: leftW, h: r.h };
  const rightR: Rect = narrow ? { x: r.x, y: r.y + leftR.h + 10, w: r.w, h: r.h - leftR.h - 10 } : { x: r.x + leftW + gap, y: r.y, w: r.w - leftW - gap, h: r.h };
  const fmt = v.fmt;
  const s2 = s.path === 'SN2';
  const col = s2 ? v.th.series[0]! : v.th.series[4]!;

  // Weg wählen
  card(v, leftR);
  let y = cardTitle(v, leftR, v.tr('kinTitle', { p: s.path }), col);
  const pw = Math.min(170, (leftR.w - 40) / 2);
  pill(v, 'weg-sn2', { x: leftR.x + 14, y, w: pw, h: 28 }, v.tr('kinSn2'), { active: s2, color: v.th.series[0] });
  pill(v, 'weg-sn1', { x: leftR.x + 22 + pw, y, w: pw, h: 28 }, v.tr('kinSn1'), { active: !s2, color: v.th.series[4] });
  y += 36;
  label(v, `${rateLaw(s.path)}   ·   k = ${s2 ? `${fmt.num(K_SN2, 2)} L/(mol·s)` : `${fmt.num(K_SN1, 2)} 1/s`}`, leftR.x + 14, y + 8, { size: 13, weight: 600 });
  y += 24;

  // c(t)
  const tEnd = kineticWindow(s.path, s.cRX, s.cNu);
  const cur = kineticCurves(s.path, s.cRX, s.cNu, tEnd);
  const dbl = kineticCurves(s.path, s.cRX, s.cNu * 2, tEnd);
  const yMax = Math.max(s.cRX, s.cNu * (s2 ? 1 : 0), 0.05) * 1.1;
  const plotR: Rect = { x: leftR.x + 6, y, w: leftR.w - 12, h: leftR.y + leftR.h - y - (narrow ? 44 : 64) };
  const tNow = Math.min(s.t, tEnd);
  const shown = (pts: { t: number; c: number[] }[], i: number) => pts.filter((p) => p.t <= tNow + 1e-9).map((p) => [p.t, p.c[i]!] as [number, number]);
  miniPlot(v, plotR, {
    xMax: tEnd,
    yMax,
    xLabel: 't in s',
    yLabel: 'c in mol/L',
    xTicks: ticks(tEnd),
    yTicks: ticks(yMax, 3),
    yFmt: (c) => fmt.num(c, 2),
    series: [
      { points: dbl.map((p) => [p.t, p.c[0]!] as [number, number]), color: withAlpha(v.th.text, 0.45), dash: [5, 4], width: 1.6 },
      { points: shown(cur, 0), color: col, width: 2.6 },
      { points: shown(cur, 2), color: v.th.series[2]!, width: 2 },
      ...(s2 ? [{ points: shown(cur, 1), color: v.th.series[1]!, width: 1.6, dash: [2, 3] }] : []),
    ],
    marker: tNow < tEnd ? tNow : undefined,
  });
  const items = [
    { color: col, text: 'c(RX)' },
    { color: v.th.series[2]!, text: 'c(ROH)' },
    ...(s2 ? [{ color: v.th.series[1]!, text: 'c(OH⁻)', dash: true }] : []),
    { color: withAlpha(v.th.text, 0.45), text: v.tr('kinDouble'), dash: true },
  ];
  const ly = plotR.y + plotR.h + 4;
  legend(v, leftR.x + 14, ly + 8, items, leftR.w - 28);
  if (!s.simple) {
    const th = rxHalfLife(s.path, s.cRX, s.cNu);
    const txt = Number.isFinite(th) ? v.tr('kinHalf', { t: fmt.num(th, th < 100 ? 1 : 0) }) : v.tr('kinHalfNone');
    if (!narrow) label(v, txt, leftR.x + 14, ly + 40, { size: 12.5, color: v.th.muted });
  }

  // Rechte Karte: v₀ gegen c(OH⁻) und Messreihe
  card(v, rightR);
  let ry = cardTitle(v, rightR, v.tr('kinRateTitle'), v.th.series[3]);
  const v0 = initialRate(s.path, s.cRX, s.cNu);
  const cMax = 0.4;
  const vMax = Math.max(initialRate('SN2', 0.2, cMax), initialRate('SN1', 0.2, cMax)) * 1.05;
  const p2H = Math.min(narrow ? 120 : 190, rightR.h * 0.38);
  const p2: Rect = { x: rightR.x + 6, y: ry, w: rightR.w - 12, h: p2H };
  const scaleV = 1000; // Anzeige in 10⁻³ mol/(L·s)
  const line = (path: Path): [number, number][] => [0, cMax].map((c) => [c, initialRate(path, s.cRX, c) * scaleV] as [number, number]);
  miniPlot(v, p2, {
    xMax: cMax,
    yMax: vMax * scaleV,
    xLabel: 'c(OH⁻) in mol/L',
    yLabel: 'v₀ in 10⁻³ mol/(L·s)',
    xTicks: [0, 0.1, 0.2, 0.3, 0.4],
    yTicks: ticks(vMax * scaleV, 3),
    xFmt: (c) => fmt.num(c, 1),
    yFmt: (x) => fmt.num(x, 1),
    series: [
      { points: line('SN2'), color: v.th.series[0]!, width: s2 ? 2.6 : 1.4, dash: s2 ? undefined : [5, 4] },
      { points: line('SN1'), color: v.th.series[4]!, width: s2 ? 1.4 : 2.6, dash: s2 ? [5, 4] : undefined },
    ],
  });
  // Messpunkt
  {
    const left = p2.x + 34;
    const right = p2.x + p2.w - 10;
    const bottom = p2.y + p2.h - 30;
    const topY = p2.y + 14;
    const px = left + (s.cNu / cMax) * (right - left);
    const py = bottom - ((v0 * scaleV) / (vMax * scaleV)) * (bottom - topY);
    const g = v.g;
    g.save();
    g.fillStyle = col;
    g.strokeStyle = v.th.bg;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(px, Math.max(topY, py), 6, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.restore();
  }
  ry += p2H + 2;
  ry += legend(v, rightR.x + 14, ry + 6, [
    { color: v.th.series[0]!, text: 'SN2' },
    { color: v.th.series[4]!, text: 'SN1' },
  ], rightR.w - 28);

  // Messreihe: drei Versuche
  const rows: [number, number][] = [
    [s.cRX, s.cNu],
    [s.cRX * 2, s.cNu],
    [s.cRX, s.cNu * 2],
  ];
  const tableTop = ry + 4;
  const colX = [rightR.x + 14, rightR.x + rightR.w * 0.2, rightR.x + rightR.w * 0.44, rightR.x + rightR.w * 0.7];
  const head = [v.tr('kinTry'), 'c(RX)', 'c(OH⁻)', 'v₀'];
  if (tableTop + 90 < rightR.y + rightR.h) {
    head.forEach((h, i) => label(v, h, colX[i]!, tableTop + 8, { size: 11.5, weight: 650, color: v.th.muted }));
    rows.forEach(([a, b], i) => {
      const yy = tableTop + 28 + i * 21;
      const vv = initialRate(s.path, a, b);
      const ratio = vv / v0;
      if (i > 0) {
        const g = v.g;
        g.save();
        g.fillStyle = withAlpha(i === 1 ? v.th.series[0]! : v.th.series[1]!, 0.07);
        roundRect(g, rightR.x + 8, yy - 10, rightR.w - 16, 20, 4);
        g.fill();
        g.restore();
      }
      label(v, `${i + 1}`, colX[0]!, yy, { size: 12.5 });
      label(v, fmt.num(a, 2), colX[1]!, yy, { size: 12.5, weight: i === 1 ? 650 : 400 });
      label(v, fmt.num(b, 2), colX[2]!, yy, { size: 12.5, weight: i === 2 ? 650 : 400 });
      const vtxt = s.numbers ? fmt.num(vv * scaleV, 2) : '';
      const rtxt = i === 0 ? '' : `× ${fmt.num(ratio, 0)}`;
      label(v, vtxt && rtxt ? `${vtxt} (${rtxt})` : vtxt || rtxt || '1', colX[3]!, yy, { size: 12.5, weight: 600, color: i === 0 ? v.th.text : ratio > 1.5 ? v.th.series[2] : v.th.series[1] });
    });
    const o = orders(s.path);
    const concl = v.tr('kinConclusion', { a: o.rx, b: o.nu, n: o.total });
    paragraph(v, concl, rightR.x + 14, tableTop + 28 + 3 * 21, rightR.w - 28, { size: 12, color: v.th.text, maxLines: 3 });
  }
}
