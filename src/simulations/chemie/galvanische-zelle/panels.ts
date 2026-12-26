/**
 * Seitenfelder: Gleichungen und Zelldiagramm („Aufbau“), Verlaufsdiagramme
 * („Betrieb“), Potenzialleiter mit Rechenweg („Energie“).
 */
import { drawArrowHead, subText, withAlpha } from '../../../sim-core';
import { equationText, withHalfCellStates, type ChemTheme, type Equation } from '../../../sim-core/chem';
import type { Lang } from './util';
import type { CellAnalysis, HalfCellOption } from './model';
import { cellDiagram, speciesText } from './model';
import { infoCard, roleColors } from './util';

type Theme = ChemTheme;

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Text in mehrere Zeilen umbrechen (an Leerzeichen), höchstens `maxW` breit. */
export function wrapLines(g: CanvasRenderingContext2D, text: string, maxW: number, font: string): string[] {
  g.save();
  g.font = font;
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (g.measureText(next).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  g.restore();
  return lines;
}

/** Gleichung mit Zustandsangaben als Text. */
export function eqText(eq: Equation, states = true): string {
  return equationText(states ? withHalfCellStates(eq) : eq, { state: states });
}

/** Zeilen einer Textkarte: Überschrift + Inhalt, Farbe je Zeile. */
export interface PanelLine {
  label?: string;
  text: string;
  color?: string;
  bold?: boolean;
  hidden?: boolean;
}

/**
 * Passt die Karte auch bei 11 px nicht, fallen zuerst die kleinen grauen Überschriften weg,
 * dann ganze Zeilen von unten – nie ein halber Absatz (vorher mitten im Satz abgeschnitten).
 */
function trimRows<R extends { label: boolean; li: number }>(rows: R[], max: number): R[] {
  if (rows.length <= max) return rows;
  let out = rows.filter((r) => !r.label);
  while (out.length > max && out.length > 1) {
    const li = out[out.length - 1]!.li;
    while (out.length > 1 && out[out.length - 1]!.li === li) out.pop();
  }
  return out;
}

/** Karte mit beschrifteten Zeilen; bricht lange Gleichungen um. Gibt die genutzte Höhe zurück. */
export function drawLinesCard(g: CanvasRenderingContext2D, t: Theme, r: Box, title: string, lines: PanelLine[], accent?: string, hiddenText = '?'): number {
  const size = Math.max(11.5, Math.min(14, r.w / 26));
  const lh = size * 1.45;
  const font = `600 ${size}px ${t.font}`;
  const inner = r.w - 28;
  let rows: { text: string; color: string; bold: boolean; label: boolean; li: number }[] = [];
  for (const [li, l] of lines.entries()) {
    if (l.label) rows.push({ text: l.label, color: t.muted, bold: false, label: true, li });
    const content = l.hidden ? hiddenText : l.text;
    for (const part of wrapLines(g, content, inner, font)) rows.push({ text: part, color: l.color ?? t.text, bold: l.bold ?? false, label: false, li });
  }
  rows = trimRows(rows, Math.floor((r.h - 34) / lh));
  const h = Math.min(r.h, 34 + rows.length * lh);
  infoCard(g, t, { x: r.x, y: r.y, w: r.w, h }, accent);
  subText(g, title, r.x + 14, r.y + 18, { size: size + 1, family: t.font, weight: 700, color: t.text, align: 'left', baseline: 'middle' });
  let y = r.y + 38;
  for (const row of rows) {
    if (y > r.y + h - 6) break;
    subText(g, row.text, r.x + 14, y, { size: row.label ? size - 1.5 : size, family: t.font, weight: row.bold ? 700 : row.label ? 500 : 600, color: row.color, align: 'left', baseline: 'middle' });
    y += lh;
  }
  return h;
}

/* ------------------------------------------------------------------ */
/* Aufbau: Gleichungen                                                 */
/* ------------------------------------------------------------------ */

export interface SetupPanelOptions {
  theme: Theme;
  lang: Lang;
  analysis: CellAnalysis;
  left: HalfCellOption;
  right: HalfCellOption;
  /** Lösungen verdeckt (Aufgabenmodus / Vorhersage offen). */
  hideRoles: boolean;
  hideValues: boolean;
  fmtV: (v: number) => string;
  states: boolean;
}

export function drawSetupPanel(g: CanvasRenderingContext2D, r: Box, o: SetupPanelOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const a = o.analysis;
  const anodeOpt = a.anode === 'left' ? o.left : o.right;
  const cathOpt = a.cathode === 'left' ? o.left : o.right;
  const same = o.left.key === o.right.key;
  const lines: PanelLine[] = [];
  if (same && a.U < 1e-9) {
    lines.push({ text: de ? 'Beide Halbzellen sind gleich: keine Spannung, kein Strom.' : 'Both half-cells are identical: no voltage, no current.' });
  } else {
    lines.push({ label: de ? 'Zelldiagramm (Anode links)' : 'Cell diagram (anode on the left)', text: cellDiagram(anodeOpt, cathOpt), bold: true, hidden: o.hideRoles });
    lines.push({ label: de ? 'Oxidation an der Anode (Minuspol)' : 'Oxidation at the anode (negative pole)', text: eqText(a.reaction.oxidation, o.states), color: rc.ox, hidden: o.hideRoles });
    lines.push({ label: de ? 'Reduktion an der Kathode (Pluspol)' : 'Reduction at the cathode (positive pole)', text: eqText(a.reaction.reduction, o.states), color: rc.red, hidden: o.hideRoles });
    if (same) lines.push({ label: de ? 'Gesamtvorgang' : 'Overall', text: de ? 'Konzentrationsausgleich (Konzentrationszelle, siehe Nernst)' : 'concentrations even out (concentration cell, see Nernst)' });
    else lines.push({ label: de ? `Gesamtreaktion (${a.reaction.z} e⁻ übertragen)` : `Overall reaction (${a.reaction.z} e⁻ transferred)`, text: eqText(a.reaction.overall, o.states), bold: true, hidden: o.hideRoles });
    const e0c = cathOpt.cell.E0;
    const e0a = anodeOpt.cell.E0;
    lines.push({
      label: de ? 'Zellspannung unter Standardbedingungen' : 'Standard cell voltage',
      text: `ΔE° = E°(${de ? 'Kathode' : 'cathode'}) − E°(${de ? 'Anode' : 'anode'}) = ${o.fmtV(e0c)} − (${o.fmtV(e0a)}) = ${o.fmtV(a.dE0)}`,
      hidden: o.hideValues || o.hideRoles,
    });
    // Verwechslungsgefahr mit der Elektrolyse (Fehlvorstellung „Anode = Pluspol“)
    if (!o.hideRoles) {
      lines.push({
        label: de ? 'Merke' : 'Note',
        text: de
          ? 'Anode = Ort der Oxidation. In der galvanischen Zelle ist sie der Minuspol, bei der Elektrolyse der Pluspol.'
          : 'Anode = where oxidation happens. In a galvanic cell it is the negative pole, in electrolysis the positive pole.',
      });
    }
  }
  drawLinesCard(g, t, r, de ? 'Was in der Zelle passiert' : 'What happens in the cell', lines, t.series[0]);
}

/* ------------------------------------------------------------------ */
/* Betrieb: Diagramme                                                  */
/* ------------------------------------------------------------------ */

export interface Series {
  label: string;
  color: string;
  points: [number, number][];
  dash?: number[];
  /** Vorschaukurve: ohne Endpunkt */
  preview?: boolean;
}

export interface ChartOptions {
  theme: Theme;
  title: string;
  xLabel: string;
  yLabel: string;
  xMax: number;
  yMin: number;
  yMax: number;
  series: Series[];
  fmtX: (v: number) => string;
  fmtY: (v: number) => string;
  /** senkrechte Markierung (aktuelle Zeit) */
  marker?: number;
  logY?: boolean;
  /** kleiner Hinweis in der Zeichenfläche oben rechts */
  note?: string;
}

function niceStep(range: number, target: number): number {
  const raw = range / target;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p;
}

/** Kleines Liniendiagramm mit Achsen, Gitter und Legende. */
export function drawChart(g: CanvasRenderingContext2D, r: Box, o: ChartOptions): void {
  const t = o.theme;
  infoCard(g, t, r);
  const left = r.x + 46;
  const right = r.x + r.w - 12;
  const top = r.y + 42;
  const bottom = r.y + r.h - 26;
  if (right - left < 40 || bottom - top < 30) return;
  subText(g, o.title, r.x + 12, r.y + 15, { size: 12.5, family: t.font, weight: 700, color: t.text, align: 'left', baseline: 'middle' });
  const tr = (v: number) => (o.logY ? Math.log10(Math.max(v, 1e-300)) : v);
  const y0 = tr(o.yMin);
  const y1 = tr(o.yMax);
  const X = (x: number) => left + ((right - left) * x) / Math.max(1e-12, o.xMax);
  const Y = (y: number) => bottom - ((bottom - top) * (tr(y) - y0)) / Math.max(1e-12, y1 - y0);
  // Gitter und Achsenzahlen
  g.save();
  g.strokeStyle = withAlpha(t.grid, 0.9);
  g.lineWidth = 1;
  g.font = `500 11px ${t.font}`;
  g.fillStyle = t.muted;
  g.textAlign = 'right';
  g.textBaseline = 'middle';
  if (o.logY) {
    for (let e = Math.ceil(y0); e <= Math.floor(y1); e++) {
      const yy = bottom - ((bottom - top) * (e - y0)) / (y1 - y0);
      g.beginPath();
      g.moveTo(left, yy);
      g.lineTo(right, yy);
      g.stroke();
      g.fillText(o.fmtY(10 ** e), left - 4, yy);
    }
  } else {
    const st = niceStep(o.yMax - o.yMin, 4);
    for (let v = Math.ceil(o.yMin / st) * st; v <= o.yMax + 1e-9; v += st) {
      const yy = Y(v);
      g.beginPath();
      g.moveTo(left, yy);
      g.lineTo(right, yy);
      g.stroke();
      g.fillText(o.fmtY(v), left - 4, yy);
    }
  }
  const sx = niceStep(o.xMax, 4);
  g.textAlign = 'center';
  g.textBaseline = 'top';
  for (let v = 0; v <= o.xMax + 1e-9; v += sx) {
    const xx = X(v);
    g.beginPath();
    g.moveTo(xx, top);
    g.lineTo(xx, bottom);
    g.stroke();
    g.fillText(o.fmtX(v), xx, bottom + 3);
  }
  g.strokeStyle = t.axis;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(left, top);
  g.lineTo(left, bottom);
  g.lineTo(right, bottom);
  g.stroke();
  g.restore();
  subText(g, o.xLabel, right, bottom + 17, { size: 11, family: t.font, weight: 600, color: t.muted, align: 'right', baseline: 'middle' });
  subText(g, o.yLabel, left + 4, top - 8, { size: 11, family: t.font, weight: 600, color: t.muted, align: 'left', baseline: 'middle' });
  // Kurven
  g.save();
  g.beginPath();
  g.rect(left, top - 2, right - left, bottom - top + 4);
  g.clip();
  for (const s of o.series) {
    if (s.points.length < 1) continue;
    g.strokeStyle = s.color;
    g.lineWidth = 2.4;
    g.setLineDash(s.dash ?? []);
    g.beginPath();
    s.points.forEach(([x, y], i) => {
      const yy = Y(Math.max(o.logY ? 1e-300 : -Infinity, y));
      if (i === 0) g.moveTo(X(x), yy);
      else g.lineTo(X(x), yy);
    });
    g.stroke();
    if (s.preview) continue;
    const last = s.points[s.points.length - 1]!;
    g.fillStyle = s.color;
    g.beginPath();
    g.arc(X(last[0]), Y(last[1]), 3.5, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  if (o.marker !== undefined && o.marker <= o.xMax) {
    g.save();
    g.strokeStyle = withAlpha(t.text, 0.35);
    g.setLineDash([3, 3]);
    g.beginPath();
    g.moveTo(X(o.marker), top);
    g.lineTo(X(o.marker), bottom);
    g.stroke();
    g.restore();
  }
  if (o.note) subText(g, o.note, right - 2, top - 8, { size: 11, family: t.font, weight: 600, color: t.muted, align: 'right', baseline: 'middle' });
  // Legende
  let lx = r.x + r.w - 12;
  for (const s of [...o.series].reverse()) {
    if (!s.label) continue;
    g.save();
    g.font = `600 11px ${t.font}`;
    const w = g.measureText(s.label).width;
    g.restore();
    subText(g, s.label, lx, r.y + 15, { size: 11, family: t.font, weight: 600, color: s.color, align: 'right', baseline: 'middle' });
    lx -= w + 16;
  }
}

/* ------------------------------------------------------------------ */
/* Energie: Potenzialleiter                                            */
/* ------------------------------------------------------------------ */

export interface LadderOptions {
  theme: Theme;
  lang: Lang;
  analysis: CellAnalysis;
  left: HalfCellOption;
  right: HalfCellOption;
  /** Standardwerte zusätzlich als graue Marken zeigen. */
  showStandard: boolean;
  hideValues: boolean;
  fmtV: (v: number) => string;
  fmtKJ: (v: number) => string;
  fmtK: (v: number) => string;
  z: number;
  T: number;
  /** Bilanz des bisherigen Betriebs (aus der Ansicht „Betrieb“), sonst leer. */
  runLines?: PanelLine[];
}

export function drawLadder(g: CanvasRenderingContext2D, r: Box, o: LadderOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const a = o.analysis;
  infoCard(g, t, r);
  const eA = a.anode === 'left' ? a.eLeft : a.eRight;
  const eC = a.cathode === 'left' ? a.eLeft : a.eRight;
  const an = a.anode === 'left' ? o.left : o.right;
  const ca = a.cathode === 'left' ? o.left : o.right;
  const lo = Math.min(eA, an.cell.E0, -0.3) - 0.25;
  const hi = Math.max(eC, ca.cell.E0, 0.3) + 0.25;
  const top = r.y + 34;
  const bottom = r.y + r.h - 20;
  const ax = r.x + 58;
  const Y = (e: number) => bottom - ((bottom - top) * (e - lo)) / (hi - lo);
  subText(g, r.w > 420 ? (de ? 'Potenzialleiter (E gegen Standard-Wasserstoff-Halbzelle)' : 'Potential ladder (E vs. standard hydrogen half-cell)') : de ? 'Potenzialleiter' : 'Potential ladder', r.x + 12, r.y + 16, {
    size: 12.5,
    family: t.font,
    weight: 700,
    color: t.text,
    align: 'left',
    baseline: 'middle',
  });
  // Achse
  g.save();
  g.strokeStyle = t.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(ax, bottom);
  g.lineTo(ax, top - 4);
  g.stroke();
  g.restore();
  drawArrowHead(g, ax, top - 6, -Math.PI / 2, 8, t.axis);
  subText(g, 'E in V', ax + 6, top - 4, { size: 11, family: t.font, weight: 600, color: t.muted, align: 'left', baseline: 'middle' });
  const step = (hi - lo) > 2.5 ? 1 : 0.5;
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) {
    const y = Y(v);
    g.save();
    g.strokeStyle = withAlpha(t.grid, 0.9);
    g.beginPath();
    g.moveTo(ax - 4, y);
    g.lineTo(r.x + r.w - 12, y);
    g.stroke();
    g.restore();
    subText(g, o.fmtV(v).replace(' V', ''), ax - 8, y, { size: 11, family: t.font, weight: 500, color: t.muted, align: 'right', baseline: 'middle' });
  }
  // Nulllinie (SHE)
  g.save();
  g.strokeStyle = withAlpha(t.text, 0.4);
  g.setLineDash([4, 3]);
  g.beginPath();
  g.moveTo(ax, Y(0));
  g.lineTo(r.x + r.w - 12, Y(0));
  g.stroke();
  g.restore();
  subText(g, 'H⁺/H₂', r.x + r.w - 14, Y(0) - 8, { size: 11, family: t.font, weight: 600, color: t.muted, align: 'right', baseline: 'middle' });
  // Halbzellen
  const barX = ax + 16;
  const barW = Math.min(90, (r.w - 80) * 0.3);
  const mark = (e: number, color: string, label: string, sub: string) => {
    const y = Y(e);
    g.save();
    g.strokeStyle = color;
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(barX, y);
    g.lineTo(barX + barW, y);
    g.stroke();
    g.restore();
    subText(g, label, barX + barW + 8, y - 7, { size: 12, family: t.font, weight: 700, color, align: 'left', baseline: 'middle' });
    subText(g, sub, barX + barW + 8, y + 8, { size: 11, family: t.font, weight: 600, color: t.muted, align: 'left', baseline: 'middle' });
  };
  const coupleOf = (opt: HalfCellOption) => opt.cell.couple;
  if (o.showStandard) {
    for (const e of [an.cell.E0, ca.cell.E0]) {
      const y = Y(e);
      g.save();
      g.strokeStyle = withAlpha(t.muted, 0.6);
      g.setLineDash([2, 3]);
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(barX, y);
      g.lineTo(barX + barW, y);
      g.stroke();
      g.restore();
    }
  }
  mark(eA, rc.ox, `${coupleOf(an)}: ${de ? 'Anode' : 'anode'}`, o.hideValues ? 'E = ?' : `E = ${o.fmtV(eA)}${o.showStandard ? ` (E° = ${o.fmtV(an.cell.E0)})` : ''}`);
  mark(eC, rc.red, `${coupleOf(ca)}: ${de ? 'Kathode' : 'cathode'}`, o.hideValues ? 'E = ?' : `E = ${o.fmtV(eC)}${o.showStandard ? ` (E° = ${o.fmtV(ca.cell.E0)})` : ''}`);
  // ΔE-Pfeil
  const yA = Y(eA);
  const yC = Y(eC);
  const px = barX + barW * 0.5;
  if (Math.abs(yA - yC) > 12) {
    g.save();
    g.strokeStyle = t.series[3]!;
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(px, yA - 4);
    g.lineTo(px, yC + 8);
    g.stroke();
    g.restore();
    drawArrowHead(g, px, yC + 4, -Math.PI / 2, 9, t.series[3]!);
    subText(g, o.hideValues ? 'ΔE = ?' : `ΔE = ${o.fmtV(a.U)}`, px - 8, (yA + yC) / 2, { size: 12.5, family: t.font, weight: 700, color: t.series[3]!, align: 'right', baseline: 'middle', halo: t.bg, haloWidth: 3 });
  }
}

/** Rechenweg Energie: ΔE → ΔG → K, als Zeilen. */
export function energyLines(o: LadderOptions): PanelLine[] {
  const de = o.lang === 'de';
  const a = o.analysis;
  const z = o.z;
  const hide = o.hideValues;
  const ladder: PanelLine[] = [
    { label: de ? 'Zellspannung (Nernst, aktuelle Konzentrationen)' : 'Cell voltage (Nernst, current concentrations)', text: `ΔE = E(${de ? 'Kathode' : 'cathode'}) − E(${de ? 'Anode' : 'anode'}) = ${o.fmtV(a.U)}`, hidden: hide },
    {
      label: de ? `Freie Reaktionsenthalpie, z = ${z}` : `Gibbs energy of reaction, z = ${z}`,
      text: `ΔᵣG = −z·F·ΔE = −${z} · 96 485 C/mol · ${o.fmtV(a.U)} = ${o.fmtKJ(a.dG)}`,
      hidden: hide,
    },
    { label: de ? 'unter Standardbedingungen' : 'under standard conditions', text: `ΔᵣG° = −z·F·ΔE° = ${o.fmtKJ(a.dG0)}`, hidden: hide },
    { label: de ? 'Gleichgewichtskonstante' : 'Equilibrium constant', text: `K = e^(z·F·ΔE°/(R·T)) = ${o.fmtK(a.K)}`, hidden: hide },
    { label: de ? 'Reaktionsquotient jetzt' : 'Reaction quotient now', text: `Q = ${o.fmtK(a.Q)}${a.Q < a.K ? (de ? '  (Q < K: Reaktion läuft weiter)' : '  (Q < K: reaction proceeds)') : ''}`, hidden: hide },
  ];
  return o.runLines?.length ? [...ladder, ...o.runLines] : ladder;
}

/** Kurztext eines Teilchens für Beschriftungen. */
export function ionLabel(src: string): string {
  return speciesText(src);
}
