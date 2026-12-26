/**
 * Ansicht „Energie“: Hydrierenthalpien von Cyclohexen, den Cyclohexadienen,
 * dem gedachten Cyclohexatrien und Benzol als Energieniveaus über Cyclohexan;
 * Mesomerie- und Konjugationsenergie als Doppelpfeile; rechts der gewählte
 * Stoff mit Gleichung, Bilanz und Vergleich mit der Erwartung.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { equationText, card, cardTitle, label, loc, measure, paragraph, type View } from './common';
import { conjugationEnergy, expectedHydrogenation, HYDROGENATIONS, hydrogenation, hydrogenationBalanced, HYD_IDS, resonanceEnergy, stabilization, type HydId } from './model';
import { drawRing } from './ring';

export interface EnergyState {
  selected: string;
  numbers: boolean;
  simple: boolean;
}

export const HYD_DOUBLES: Readonly<Record<HydId, readonly number[]>> = {
  cyclohexen: [0],
  dien14: [0, 3],
  dien13: [0, 2],
  trien: [0, 2, 4],
  benzol: [],
};

export function drawEnergy(v: View, r: Rect, s: EnergyState): void {
  const pad = 12;
  const wide = r.w >= 600 && r.w / r.h >= 1.1;
  const left: Rect = wide ? { x: r.x + pad, y: r.y + pad, w: r.w * 0.6 - pad * 1.5, h: r.h - 2 * pad } : { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: Math.min(r.h * 0.56, 460) };
  const right: Rect = wide ? { x: left.x + left.w + pad, y: r.y + pad, w: r.w - left.w - 3 * pad, h: r.h - 2 * pad } : { x: r.x + pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad };
  drawDiagram(v, left, s);
  drawDetail(v, right, s);
}

function drawDiagram(v: View, c: Rect, s: EnergyState): void {
  const accent = v.th.series[0]!;
  card(v, c, accent);
  const top = cardTitle(v, c, v.tr('eTitle'), accent);
  const ids: HydId[] = s.simple ? ['cyclohexen', 'trien', 'benzol'] : [...HYD_IDS];
  // Schmale Spalten: unten Platz für die Namens-Legende (drei Zeilen)
  const legendRoom = (c.w - 150) / ids.length < 64 ? 28 : 0;
  // Rechts Platz für „Cyclohexan“ und das längste Wort der Mesomerieenergie neben dem Pfeil
  const resText = v.tr('eResonance', { e: v.fmt.num(resonanceEnergy(), 0) });
  const longest = Math.max(...resText.split(' ').map((word) => measure(v, word, 11.5, 650)));
  const rightRoom = Math.max(104, longest + 20 - (0.18 * (c.w - 150)) / ids.length);
  const plot: Rect = { x: c.x + 46, y: top + 26, w: c.w - 46 - rightRoom, h: c.y + c.h - top - 84 - legendRoom };
  const g = v.g;
  const maxE = 380;
  const Y = (e: number) => plot.y + plot.h - (e / maxE) * plot.h;
  // Achse
  g.save();
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(plot.x - 10, plot.y - 12);
  g.lineTo(plot.x - 10, plot.y + plot.h + 4);
  g.stroke();
  g.beginPath();
  g.moveTo(plot.x - 14, plot.y - 4);
  g.lineTo(plot.x - 10, plot.y - 14);
  g.lineTo(plot.x - 6, plot.y - 4);
  g.stroke();
  g.restore();
  label(v, v.tr('eAxis'), plot.x - 6, plot.y - 18, { size: 11.5, color: v.th.muted });
  // Grundniveau Cyclohexan
  const y0 = Y(0);
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(plot.x, y0);
  g.lineTo(plot.x + plot.w, y0);
  g.stroke();
  g.restore();
  label(v, v.tr('eBase'), plot.x + plot.w + 8, y0, { size: 12, weight: 600 });
  const cw = plot.w / ids.length;
  const tops: Partial<Record<HydId, { x: number; y: number }>> = {};
  ids.forEach((id, i) => {
    const h = HYDROGENATIONS[id];
    const x0 = plot.x + cw * i + cw * 0.12;
    const x1 = plot.x + cw * (i + 1) - cw * 0.12;
    const yl = Y(-h.dH);
    const sel = s.selected === id;
    const col = h.hypothetical ? v.th.muted : id === 'benzol' ? accent : v.th.series[3]!;
    if (sel) {
      g.save();
      g.fillStyle = withAlpha(accent, v.th.dark ? 0.14 : 0.07);
      g.fillRect(x0 - cw * 0.08, plot.y - 6, x1 - x0 + cw * 0.16, plot.h + 10);
      g.restore();
    }
    g.save();
    g.strokeStyle = col;
    g.lineWidth = 3;
    if (h.hypothetical) g.setLineDash([6, 4]);
    g.beginPath();
    g.moveTo(x0, yl);
    g.lineTo(x1, yl);
    g.stroke();
    g.setLineDash([]);
    // Pfeil nach unten (Hydrierung)
    const ax = (x0 + x1) / 2;
    g.strokeStyle = withAlpha(col, 0.8);
    g.lineWidth = 1.6;
    if (h.hypothetical) g.setLineDash([4, 4]);
    g.beginPath();
    g.moveTo(ax, yl + 4);
    g.lineTo(ax, y0 - 8);
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = withAlpha(col, 0.8);
    g.beginPath();
    g.moveTo(ax - 5, y0 - 10);
    g.lineTo(ax + 5, y0 - 10);
    g.lineTo(ax, y0 - 2);
    g.closePath();
    g.fill();
    g.restore();
    tops[id] = { x: ax, y: yl };
    // In schmalen Spalten steht der Wert auf dem Pfeil, abwechselnd höher und tiefer
    const tight = cw < 56;
    if (s.numbers || s.simple) label(v, `${v.fmt.num(h.dH, 0)}`, tight ? ax : ax + 10, (yl + y0) / 2 + (tight ? (i % 2 ? 10 : -10) : 0), { size: 11.5, color: col, weight: 600, halo: true, align: tight ? 'center' : 'left' });
    // kleine Formel über dem Niveau
    const rr = Math.min(cw * 0.2, 18);
    drawRing(v, ax, yl - rr - 8, rr, { doubles: HYD_DOUBLES[id], circle: id === 'benzol', lineWidth: 1.5, color: h.hypothetical ? v.th.muted : v.th.text });
    // Namen umbrechbar machen (nach „Cyclohexa-“)
    const name = loc(v, h.name).replace(/[„“”"]/g, '').replace('Cyclohexa-', 'Cyclohexa- ').replace('cyclohexa-', 'cyclohexa- ').replace('Cyclohexatrien', 'Cyclohexa- trien').replace('cyclohexatriene', 'cyclohexa- triene');
    if (cw >= 64) paragraph(v, name, x0 - cw * 0.1, y0 + 6, x1 - x0 + cw * 0.2, { size: 11, maxLines: 3, color: v.th.muted, lineHeight: 13.5 });
    else label(v, String(i + 1), ax, y0 + 12, { size: 11.5, weight: 700, color: v.th.muted, align: 'center' });
    v.hit(`hy-${id}`, { x: x0 - cw * 0.08, y: plot.y - 6, w: x1 - x0 + cw * 0.16, h: plot.h + 40 }, loc(v, h.name));
  });
  // Zu schmale Spalten: Nummern unter den Stufen, Namen als Legende darunter
  if (cw < 64) {
    const legend = ids.map((id, i) => `${i + 1} ${loc(v, HYDROGENATIONS[id].name).replace(/[„“”"]/g, '')}`).join(' · ');
    paragraph(v, legend, c.x + 16, y0 + 24, c.w - 32, { size: 11, color: v.th.muted, lineHeight: 14, maxLines: Math.floor((c.y + c.h - y0 - 30) / 14), whole: true });
  }
  // Mesomerieenergie
  const t = tops.trien;
  const b = tops.benzol;
  if (t && b) {
    const x = b.x + Math.min(cw * 0.32, 34);
    doubleArrow(v, x, t.y, b.y, v.th.series[1]!);
    g.save();
    g.strokeStyle = withAlpha(v.th.series[1]!, 0.5);
    g.setLineDash([3, 3]);
    g.beginPath();
    g.moveTo(t.x, t.y);
    g.lineTo(x + 6, t.y);
    g.stroke();
    g.restore();
    paragraph(v, resText, x + 10, (t.y + b.y) / 2 - 24, c.x + c.w - x - 14, { size: 11.5, weight: 650, color: v.th.series[1], maxLines: 3, lineHeight: 15 });
  }
  const d4 = tops.dien14;
  const d3 = tops.dien13;
  if (d4 && d3 && s.numbers) {
    label(v, v.tr('eConj', { e: v.fmt.num(conjugationEnergy(), 0) }), (d4.x + d3.x) / 2, Math.min(d4.y, d3.y) - 48, { size: 11, align: 'center', color: v.th.series[2], halo: true });
  }
}

function doubleArrow(v: View, x: number, y1: number, y2: number, color: string): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x, y1 + 6);
  g.lineTo(x, y2 - 6);
  g.stroke();
  for (const [yy, d] of [
    [y1, 1],
    [y2, -1],
  ] as const) {
    g.beginPath();
    g.moveTo(x - 5, yy + d * 8);
    g.lineTo(x + 5, yy + d * 8);
    g.lineTo(x, yy);
    g.closePath();
    g.fill();
  }
  g.restore();
}

function drawDetail(v: View, c: Rect, s: EnergyState): void {
  const h = hydrogenation(s.selected);
  const accent = v.th.series[4]!;
  card(v, c, accent);
  let y = cardTitle(v, c, loc(v, h.name), accent);
  const R = Math.min(46, c.w * 0.14);
  drawRing(v, c.x + 24 + R, y + R + 6, R, { doubles: HYD_DOUBLES[h.id], circle: h.id === 'benzol', color: h.hypothetical ? v.th.muted : v.th.text });
  const tx = c.x + 40 + 2 * R;
  const eqText = equationText(h.equation);
  let eqSize = 14;
  while (eqSize > 11 && measure(v, eqText, eqSize, 600) > c.x + c.w - 12 - tx) eqSize -= 0.5;
  label(v, eqText, tx, y + 18, { size: eqSize, weight: 600 });
  const ok = hydrogenationBalanced(h.id);
  label(v, ok ? v.tr('balanced') : v.tr('unbalanced'), tx, y + 40, { size: 12, color: ok ? v.th.series[2] : v.th.series[1] });
  paragraph(v, v.tr(h.hypothetical ? 'eImagined' : 'eMeasured'), tx, y + 52, c.x + c.w - 16 - tx, { size: 12, color: v.th.muted, maxLines: 2, whole: true });
  y += 2 * R + 24;
  const rows: [string, string][] = [
    [v.tr('eDoubles'), String(h.doubles)],
    [v.tr('eExpected'), `${v.fmt.num(expectedHydrogenation(h.doubles), 0)} kJ/mol`],
    [v.tr(h.hypothetical ? 'eAssumed' : 'eFound'), `${v.fmt.num(h.dH, 0)} kJ/mol`],
    [v.tr('eStab'), `${v.fmt.num(stabilization(h.id), 0)} kJ/mol`],
  ];
  for (const [a, b] of rows) {
    // Passen Name und Wert nicht nebeneinander, steht der Wert rechts in der nächsten Zeile
    const split = measure(v, a, 12.5) + measure(v, b, 13, 600) + 14 > c.w - 32;
    label(v, a, c.x + 16, y + 8, { size: 12.5, color: v.th.muted });
    if (split) y += 17;
    label(v, b, c.x + c.w - 16, y + 8, { size: 13, weight: 600, align: 'right' });
    y += 22;
  }
  y += 6;
  const room = Math.floor((c.y + c.h - y - 8) / 17);
  if (room >= 1) paragraph(v, v.tr(`eText_${h.id}`), c.x + 16, y, c.w - 32, { size: 12.5, maxLines: room, whole: true });
}
