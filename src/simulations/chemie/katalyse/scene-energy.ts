/**
 * Ansicht „Energie“: Energiediagramm mit und ohne Katalysator (Kern
 * `drawEnergyDiagram`), Teilschritte mit Katalysator und Zwischenstufe,
 * Beschleunigungsfaktor bei wählbarer Temperatur und Energieverteilung mit
 * beiden Aktivierungsenergien. Die Rückreaktion wird um denselben Faktor
 * schneller – das Gleichgewicht bleibt, wo es ist.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawEnergyDiagram, GAS_CONSTANT } from '../../../sim-core/chem';
import { axes, card, cardTitle, clipTo, equationText, label, loc, paragraph, table, ticks, type View } from './common';
import { aboveEa, pathEa, reverseEa, speedUp, type CatalysedPath } from './model';
import { sciText } from './format';

export interface EnergyView {
  path: CatalysedPath;
  /** Temperatur (K) */
  T: number;
  numbers: boolean;
  simple: boolean;
  /** Aufgabenmodus: Lösungen (Zahlen, Einordnung) noch nicht zeigen */
  hide: boolean;
}

export function drawEnergy(v: View, r: Rect, s: EnergyView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const leftW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.56);
  const diag: Rect = { x: pad, y: pad, w: leftW, h: narrow ? Math.round(r.h * 0.46) : r.h - 2 * pad };
  const side: Rect = narrow ? { x: pad, y: diag.y + diag.h + pad, w: r.w - 2 * pad, h: r.h - diag.h - 3 * pad } : { x: diag.x + diag.w + pad, y: pad, w: r.w - leftW - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, diag, () => drawDiagram(v, diag, s));
  clipTo(v, side, () => drawSide(v, side, s));
}

function drawDiagram(v: View, r: Rect, s: EnergyView): void {
  card(v, r, v.th.series[4]);
  let y = cardTitle(v, r, v.tr('energyTitle'), v.th.series[4]);
  label(v, equationText(s.path.equation), r.x + 16, y + 6, { size: 13, weight: 600 });
  y += 18;
  drawEnergyDiagram(v.g, { x: r.x + 8, y, w: r.w - 16, h: r.y + r.h - y - 6 }, {
    stages: s.path.stages,
    catalyzed: s.path.catalyzed,
    theme: v.th,
    lang: v.lang,
    // am Handy ohne Zahlen im Bild (sie überlappten); die Werte stehen in der Tabelle darunter
    unit: s.numbers && r.w >= 400 ? 'kJ/mol' : undefined,
  });
}

function drawSide(v: View, r: Rect, s: EnergyView): void {
  card(v, r, v.th.series[2]);
  let y = cardTitle(v, r, loc(v, s.path.name), v.th.series[2]);
  const x0 = r.x + 16;
  const w = r.w - 32;
  const { ea, eaCat } = pathEa(s.path);
  // Teilschritte
  label(v, v.tr('stepsTitle'), x0, y + 6, { size: 12.5, weight: 650 });
  y += 20;
  s.path.steps.forEach((eq, i) => {
    label(v, `${i + 1}.  ${equationText(eq)}`, x0 + 4, y + 6, { size: 12.5 });
    y += 19;
  });
  // Aufgabenmodus: Katalysator und Zwischenstufe selbst finden
  if (!s.hide) y += paragraph(v, `${v.tr('catIs')} ${loc(v, s.path.catalyst)} · ${v.tr('interIs')} ${loc(v, s.path.intermediate)}`, x0, y, w, { size: 11.5, color: v.th.muted, maxLines: 3 }) + 6;
  if (s.simple) {
    paragraph(v, v.tr('simpleEnergy'), x0, y, w, { size: 12.5, maxLines: 8 });
    return;
  }
  const f = speedUp(ea, eaCat, s.T);
  const tc = s.T - 273.15;
  if (s.numbers) {
    const rows = [
      [v.tr('rowForward'), `${v.fmt.num(ea, 0)}`, `${v.fmt.num(eaCat, 0)}`],
      [v.tr('rowBack'), `${v.fmt.num(reverseEa(ea, s.path.dH), 0)}`, `${v.fmt.num(reverseEa(eaCat, s.path.dH), 0)}`],
      ['Δ_rH', v.fmt.num(s.path.dH, 0), v.fmt.num(s.path.dH, 0)],
    ];
    y += table(v, x0, y, w, [0, 0.46, 0.76], [v.tr('colKJ'), v.tr('colWithout'), v.tr('colWith')], rows, { size: 11.5, rowH: 19, align: ['left', 'right', 'right'] }) + 6;
    const fTxt = f >= 1000 ? sciText(v, f) : v.fmt.num(f, f < 10 ? 1 : 0);
    y += paragraph(v, v.tr('factorLine', { t: v.fmt.num(tc, 0), f: fTxt, d: v.fmt.num(ea - eaCat, 0) }), x0, y, w, { size: 13, weight: 700, color: v.th.series[2] }) + 4;
    y += paragraph(v, v.tr('factorHow', { e: v.fmt.num(((ea - eaCat) * 1000) / (GAS_CONSTANT * s.T), 2) }), x0, y, w, { size: 11.5, color: v.th.muted, maxLines: 2, whole: true }) + 6;
  }
  // Energieverteilung mit beiden E_A
  const plotH = Math.min(130, r.y + r.h - y - 70);
  if (plotH > 70) {
    y += miniDistribution(v, { x: r.x + 4, y, w: r.w - 12, h: plotH }, s, ea, eaCat) + 4;
  }
  paragraph(v, v.tr('sameK'), x0, y, w, { size: 11.5, color: v.th.muted, maxLines: Math.floor((r.y + r.h - y - 6) / 16), whole: true });
}

/** Maxwell-Boltzmann-Verteilung mit E_A ohne und mit Katalysator; Anteile darüber */
function miniDistribution(v: View, r: Rect, s: EnergyView, ea: number, eaCat: number): number {
  const g = v.g;
  const T = s.T;
  const rt = (GAS_CONSTANT * T) / 1000;
  const xMax = Math.max(rt * 9, Math.min(ea, eaCat * 2.2) * 1.15);
  const dens = (e: number) => (2 / Math.sqrt(Math.PI)) * Math.sqrt(e / Math.pow(rt, 3)) * Math.exp(-e / rt);
  const peak = dens(rt / 2);
  const ax = axes(v, r, { x1: xMax, y1: peak * 1.15, xTicks: ticks(xMax, 4), yTicks: [], xLabel: 'E in kJ/mol', yLabel: '', xFmt: (x) => v.fmt.num(x, 0), padLeft: 14 });
  const fill = (from: number, color: string) => {
    if (from >= xMax) return;
    g.save();
    g.fillStyle = withAlpha(color, 0.3);
    g.beginPath();
    g.moveTo(ax.X(from), ax.bottom);
    for (let i = 0; i <= 80; i++) {
      const e = from + ((xMax - from) * i) / 80;
      g.lineTo(ax.X(e), ax.Y(dens(e)));
    }
    g.lineTo(ax.X(xMax), ax.bottom);
    g.closePath();
    g.fill();
    g.restore();
  };
  fill(eaCat, v.th.series[2]!);
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.beginPath();
  for (let i = 0; i <= 160; i++) {
    const e = (xMax * i) / 160;
    if (i === 0) g.moveTo(ax.X(e), ax.Y(dens(e)));
    else g.lineTo(ax.X(e), ax.Y(dens(e)));
  }
  g.stroke();
  g.restore();
  const vline = (e: number, color: string, text: string, dy: number) => {
    if (e > xMax) {
      label(v, `${text} →`, ax.right - 2, ax.top + dy, { size: 11, color, align: 'right', weight: 650, halo: true });
      return;
    }
    g.save();
    g.strokeStyle = color;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(ax.X(e), ax.bottom);
    g.lineTo(ax.X(e), ax.top);
    g.stroke();
    g.restore();
    label(v, text, ax.X(e) + 4, ax.top + dy, { size: 11, color, weight: 650, halo: true });
  };
  vline(ea, v.th.series[1]!, 'E_A', 6);
  vline(eaCat, v.th.series[2]!, 'E_A,kat'.replace('kat', v.lang === 'de' ? 'kat' : 'cat'), 22);
  if (s.numbers) {
    const a = aboveEa(ea, T);
    const b = aboveEa(eaCat, T);
    label(v, v.tr('fracLine', { a: sciText(v, a), b: sciText(v, b) }), r.x + 12, r.y + r.h + 10, { size: 11, color: v.th.muted });
    return r.h + 18;
  }
  return r.h;
}
