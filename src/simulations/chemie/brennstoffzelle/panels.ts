/**
 * Karten und Diagramme neben der Zelle: Reaktionen, Arbeitspunkt mit
 * Verlusten, Energiebilanz (Energiediagramm und Sankey-Pfeil).
 */

import { roundRect, subText, withAlpha } from '../../../sim-core';
import { equationText, mixColor, parseEquation } from '../../../sim-core/chem';
import { ELECTROLYSIS, fuelCell, ionNote, oxText, REACTIONS, SHORT_NAME, type EnergyBalance, type FuelCellId, type OperatingPoint, type ReactionSet } from './model';
import { card, linesCard, roleColors, wrapLines, type Box, type CardLine, type Lang, type Theme } from './util';

const eqText = (eq: string, states: boolean) => equationText(parseEquation(eq), { state: states });

/** Faktor vor einer Halbgleichung („· 2“), wenn er nicht 1 ist. */
const times = (k: number) => (k === 1 ? '' : `   | · ${k}`);

export interface ReactionCardOptions {
  id: FuelCellId;
  lang: Lang;
  /** Elektrolyse statt Brennstoffzelle (Kreislauf). */
  electrolysis?: boolean;
  roles: boolean;
  ox: boolean;
  states: boolean;
  /** Erklärtext zum angetippten Bauteil. */
  part?: { name: string; text: string } | null;
  /** Gas abgestellt. */
  gasOff?: boolean;
  /** Aufgabenmodus: Gleichungen, Oxidationszahlen und Ionenwanderung verdecken. */
  hideEq?: boolean;
}

/** Reaktionskarte: Halbgleichungen, Gesamtgleichung, Ionenwanderung. */
export function drawReactionCard(g: CanvasRenderingContext2D, t: Theme, r: Box, o: ReactionCardOptions): void {
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const set: ReactionSet = o.electrolysis ? ELECTROLYSIS : REACTIONS[o.id];
  const half = (eq: string, k: number) => (o.hideEq ? '?' : eqText(eq, o.states) + times(k));
  const lines: CardLine[] = [];
  if (o.electrolysis) {
    lines.push({ text: o.roles ? (de ? 'Pluspol (Anode, Oxidation)' : 'positive pole (anode, oxidation)') : de ? 'Pluspol' : 'positive pole', head: true });
    lines.push({ text: half(set.anode, set.factors[0]), color: rc.ox });
    lines.push({ text: o.roles ? (de ? 'Minuspol (Kathode, Reduktion)' : 'negative pole (cathode, reduction)') : de ? 'Minuspol' : 'negative pole', head: true });
    lines.push({ text: half(set.cathode, set.factors[1]), color: rc.red });
  } else {
    lines.push({ text: o.roles ? (de ? 'Minuspol (Anode, Oxidation)' : 'negative pole (anode, oxidation)') : de ? 'Minuspol' : 'negative pole', head: true });
    lines.push({ text: half(set.anode, set.factors[0]), color: rc.ox });
    if (o.ox && !o.hideEq) lines.push({ text: oxText(o.id, 'anode', o.lang) });
    lines.push({ text: o.roles ? (de ? 'Pluspol (Kathode, Reduktion)' : 'positive pole (cathode, reduction)') : de ? 'Pluspol' : 'positive pole', head: true });
    lines.push({ text: half(set.cathode, set.factors[1]), color: rc.red });
    if (o.ox && !o.hideEq) lines.push({ text: oxText(o.id, 'cathode', o.lang) });
  }
  lines.push({ text: de ? 'Gesamtreaktion' : 'Overall reaction', head: true });
  lines.push({ text: half(set.overall, 1), bold: true });
  lines.push({ text: de ? 'Im Elektrolyten' : 'In the electrolyte', head: true });
  lines.push({ text: o.hideEq ? '?' : o.electrolysis ? (de ? 'H⁺ wandert durch die Membran zum Minuspol.' : 'H⁺ moves through the membrane to the negative pole.') : ionNote(o.id, o.lang) });
  if (o.gasOff)
    lines.push({
      text: de ? 'Gas abgestellt: Die Teilchen in der Zelle sind bald verbraucht, der Strom bricht ab.' : 'Gas turned off: the particles in the cell are soon used up and the current stops.',
      color: t.series[1],
    });
  if (o.part) {
    lines.push({ text: o.part.name, head: true });
    lines.push({ text: o.part.text });
  }
  const title = o.electrolysis ? (de ? 'Elektrolyseur (Speichern)' : 'Electrolyser (storing)') : `${SHORT_NAME[o.id][o.lang]} · ${fuelCell(o.id).short}`;
  linesCard(g, t, r, title, lines, o.electrolysis ? rc.red : rc.ox);
}

/* ------------------------------------------------------------------ */
/* Arbeitspunkt und Verluste                                           */
/* ------------------------------------------------------------------ */

export interface LossOptions {
  op: OperatingPoint;
  lang: Lang;
  hide: boolean;
  fmt: (v: number, d: number) => string;
  detail: boolean;
}

/**
 * Senkrechter Balken von 0 bis E: unten die Zellspannung, darüber die
 * Verluste (Aktivierung, Ohm, Konzentration) als gestapelte Stücke.
 */
export function drawLossBars(g: CanvasRenderingContext2D, t: Theme, r: Box, o: LossOptions): void {
  const de = o.lang === 'de';
  const rc = roleColors(t);
  card(g, t, r);
  subText(g, de ? 'Wohin die Spannung geht' : 'Where the voltage goes', r.x + 14, r.y + 20, { size: 13, family: t.font, weight: 700, color: t.text, align: 'left' });
  const op = o.op;
  const conc = Number.isFinite(op.concentration) ? op.concentration : Math.max(0, op.E - op.activation - op.ohmic);
  const pieces = [
    { v: op.U, label: de ? 'Zellspannung U' : 'cell voltage U', color: rc.power },
    { v: op.activation, label: de ? 'Aktivierung' : 'activation', color: t.series[4]! },
    { v: op.ohmic, label: de ? 'ohmscher Verlust' : 'ohmic loss', color: t.series[2]! },
    { v: Math.min(conc, Math.max(0, op.E - op.U - op.activation - op.ohmic)), label: de ? 'Konzentration' : 'concentration', color: t.series[1]! },
  ];
  const barX = r.x + 18;
  const barW = Math.min(46, r.w * 0.2);
  const y0 = r.y + r.h - 16;
  const y1 = r.y + 52;
  const scale = (y0 - y1) / Math.max(op.E, 0.01);
  let y = y0;
  const labelX = barX + barW + 12;
  const rows: { y: number; text: string; color: string }[] = [];
  for (const p of pieces) {
    const h = Math.max(0, p.v * scale);
    g.fillStyle = withAlpha(p.color, t.dark ? 0.75 : 0.7);
    g.fillRect(barX, y - h, barW, h);
    if (h > 1) rows.push({ y: y - h / 2, text: `${p.label}${o.hide && p === pieces[0] ? '' : `: ${o.fmt(p.v, 2)} V`}`, color: p.color });
    y -= h;
  }
  g.strokeStyle = withAlpha(t.text, 0.5);
  g.lineWidth = 1;
  g.strokeRect(barX, y1, barW, y0 - y1);
  subText(g, `E = ${o.fmt(op.E, 2)} V`, barX + barW / 2, y1 - 8, { size: 11.5, family: t.font, weight: 700, color: t.text });
  // Beschriftungen ohne Überlappung (mindestens 15 px Abstand, von unten nach oben)
  let last = Infinity;
  for (const row of rows) {
    const yy = Math.min(row.y, last - 15);
    last = yy;
    subText(g, row.text, labelX, yy, { size: 11.5, family: t.font, weight: 600, color: t.dark ? mixColor(row.color, t.text, 0.35) : mixColor(row.color, t.text, 0.25), align: 'left' });
  }
}

/* ------------------------------------------------------------------ */
/* Energiebilanz                                                       */
/* ------------------------------------------------------------------ */

export interface EnergyOptions {
  eb: EnergyBalance;
  id: FuelCellId;
  lang: Lang;
  T: number;
  U: number;
  hide: boolean;
  fmt: (v: number, d: number) => string;
}

/**
 * Energiediagramm je Mol Brennstoff: links |ΔH| als Säule, aufgeteilt in
 * |ΔG| (höchstens elektrisch) und T·|ΔS| (Wärme auch im Idealfall); rechts
 * die Aufteilung am Arbeitspunkt als Sankey-Pfeil.
 */
export function drawEnergyView(g: CanvasRenderingContext2D, t: Theme, r: Box, o: EnergyOptions): void {
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const eb = o.eb;
  card(g, t, r);
  const fuelName = fuelCell(o.id).fuel === 'CH3OH(l)' ? 'CH₃OH' : 'H₂';
  const title = de ? `Energie je Mol ${fuelName}` : `Energy per mole of ${fuelName}`;
  const basis = eb.waterGas ? (de ? 'Wasser gasförmig (Heizwert)' : 'water as gas (lower heating value)') : de ? 'Wasser flüssig (Brennwert)' : 'liquid water (higher heating value)';
  subText(g, title, r.x + 14, r.y + 20, { size: 13.5, family: t.font, weight: 700, color: t.text, align: 'left' });
  // passt der Zusatz nicht neben die Überschrift (schmal, englisch), steht er darunter
  g.save();
  g.font = `700 13.5px ${t.font}`;
  const titleW = g.measureText(title).width;
  g.font = `600 11.5px ${t.font}`;
  const beside = titleW + g.measureText(basis).width + 40 <= r.w;
  g.restore();
  subText(g, basis, beside ? r.x + r.w - 14 : r.x + 14, r.y + (beside ? 20 : 36), { size: 11.5, family: t.font, weight: 600, color: t.muted, align: beside ? 'right' : 'left' });
  const top = r.y + 56;
  const bottom = r.y + r.h - 20;
  const colW = Math.min(70, r.w * 0.13);
  const x1 = r.x + 24;
  const scale = (bottom - top) / eb.dH;
  const k = (v: number) => `${o.fmt(v, 1)}\u00a0kJ`;
  /** Verdeckt: |ΔG|, T·|ΔS| und der größte Wirkungsgrad sind in den Aufgaben gesucht. */
  const q = (s: string) => (o.hide ? '?' : s);
  // Säule 1: ΔH = ΔG + TΔS
  const hG = eb.dG * scale;
  g.fillStyle = withAlpha(rc.power, 0.55);
  g.fillRect(x1, bottom - hG, colW, hG);
  g.fillStyle = withAlpha(rc.heat, 0.45);
  g.fillRect(x1, top, colW, bottom - hG - top);
  g.strokeStyle = withAlpha(t.text, 0.5);
  g.strokeRect(x1, top, colW, bottom - top);
  const lx = x1 + colW + 8;
  const sz = Math.max(11, Math.min(13, r.w * 0.024));
  const sx = r.x + r.w * 0.5;
  // Beschriftung der Säule: Wert und Bedeutung, umbrochen bis zum Sankey-Pfeil
  const colLabel = (value: string, note: string, y: number, color: string) => {
    const lw = sx - lx - 8;
    const a = wrapLines(g, value, lw, `700 ${sz}px ${t.font}`);
    const b = wrapLines(g, note, lw, `${sz - 1.5}px ${t.font}`);
    const lines = [...a.map((l) => ({ l, main: true })), ...b.map((l) => ({ l, main: false }))];
    const y0 = Math.max(top + sz, y - ((lines.length - 1) * (sz + 3)) / 2);
    lines.forEach((q, i) =>
      subText(g, q.l, lx, y0 + i * (sz + 3), { size: q.main ? sz : sz - 1.5, family: t.font, weight: q.main ? 700 : 400, color: q.main ? color : t.muted, align: 'left', halo: t.bg, haloWidth: 3 }),
    );
  };
  subText(g, `|ΔH| = ${k(eb.dH)}`, x1, top - 8, { size: sz, family: t.font, weight: 700, color: t.text, align: 'left' });
  colLabel(`|ΔG| = ${q(k(eb.dG))}`, de ? 'höchstens elektrisch' : 'at most electrical', bottom - hG / 2, rc.power);
  const hS = bottom - hG - top;
  colLabel(`T·|ΔS| = ${q(k(eb.TdS))}`, de ? 'Wärme, auch ideal' : 'heat, even ideally', top + hS / 2, rc.heat);
  // Sankey: Eingang |ΔH| → elektrisch (U) und Wärme
  const sw = r.x + r.w - 20 - sx;
  if (sw < 120) return;
  const inH = (bottom - top) * 0.62;
  const yIn = top + (bottom - top - inH) / 2;
  const eH = Math.max(2, inH * eb.eta);
  const hH = inH - eH;
  const midX = sx + sw * 0.35;
  const endX = sx + sw * 0.78;
  g.save();
  // Elektrisch: geradeaus
  g.fillStyle = withAlpha(rc.power, 0.55);
  g.beginPath();
  g.moveTo(sx, yIn);
  g.lineTo(endX, yIn);
  g.lineTo(endX + 14, yIn + eH / 2);
  g.lineTo(endX, yIn + eH);
  g.lineTo(sx, yIn + eH);
  g.closePath();
  g.fill();
  // Wärme: biegt mit einem Viertelkreis nach unten ab und endet in einer Pfeilspitze
  const r0 = 10;
  const R = hH + r0;
  const cx = midX;
  const cy = yIn + inH + r0;
  const yEnd = Math.max(cy + 10, bottom - 16);
  g.fillStyle = withAlpha(rc.heat, 0.45);
  g.beginPath();
  g.moveTo(sx, yIn + eH);
  g.lineTo(cx, yIn + eH);
  g.arc(cx, cy, R, -Math.PI / 2, 0);
  g.lineTo(cx + R, yEnd);
  g.lineTo(cx + r0 + hH / 2, yEnd + 12);
  g.lineTo(cx + r0, yEnd);
  g.lineTo(cx + r0, cy);
  g.arc(cx, cy, r0, 0, -Math.PI / 2, true);
  g.lineTo(sx, yIn + inH);
  g.closePath();
  g.fill();
  g.restore();
  const pct = (v: number) => `${o.fmt(v * 100, 0)}\u00a0%`;
  subText(g, de ? `bei U = ${o.fmt(o.U, 2)} V` : `at U = ${o.fmt(o.U, 2)} V`, sx, yIn - 10, { size: sz, family: t.font, weight: 700, color: t.text, align: 'left' });
  const elText = o.hide ? (de ? 'elektrisch: ?' : 'electrical: ?') : `${de ? 'elektrisch' : 'electrical'}: ${k(eb.electric)} (${pct(eb.eta)})`;
  const elLines = wrapLines(g, elText, endX - sx - 16, `700 ${sz}px ${t.font}`);
  for (const [i, line] of elLines.entries())
    subText(g, line, sx + 8, yIn + eH / 2 + (i - (elLines.length - 1) / 2) * (sz + 3), { size: sz, family: t.font, weight: 700, color: t.text, align: 'left', halo: t.bg, haloWidth: 3 });
  const heatText = o.hide ? (de ? 'Wärme: ?' : 'heat: ?') : `${de ? 'Wärme' : 'heat'}: ${k(eb.heat)} (${pct(1 - eb.eta)})`;
  // Wärme-Beschriftung mitten im senkrechten Teil des Wärmepfeils; ist er dafür zu kurz (schmal),
  // steht sie links daneben unter dem Pfeil
  let heatLines = wrapLines(g, heatText, Math.max(56, hH - 6), `700 ${sz}px ${t.font}`);
  const inside = heatLines.length * (sz + 3) <= yEnd - cy + 4;
  if (!inside) heatLines = wrapLines(g, heatText, cx - sx + 2, `700 ${sz}px ${t.font}`);
  const hy = inside ? (cy + yEnd) / 2 - ((heatLines.length - 1) * (sz + 3)) / 2 : cy + sz / 2 + 2;
  for (const [i, line] of heatLines.entries())
    subText(g, line, inside ? cx + r0 + hH / 2 : cx + r0 - 6, hy + i * (sz + 3), { size: sz, family: t.font, weight: 700, color: t.text, align: inside ? 'center' : 'right', halo: t.bg, haloWidth: 3 });
  subText(g, `max. ${q(pct(eb.etaMax))} = |ΔG|/|ΔH|`, sx, yIn - 14 - sz, { size: sz - 1, family: t.font, weight: 600, color: t.muted, align: 'left' });
}

/** Kleines Feld mit einem Wert, das oben rechts über einem Diagramm liegt. */
export function valueBadge(g: CanvasRenderingContext2D, t: Theme, x: number, y: number, text: string, color: string): void {
  g.save();
  g.font = `700 12.5px ${t.font}`;
  const w = g.measureText(text).width + 16;
  g.fillStyle = withAlpha(t.bg, 0.9);
  g.strokeStyle = withAlpha(color, 0.7);
  roundRect(g, x - w, y, w, 24, 8);
  g.fill();
  g.stroke();
  g.restore();
  subText(g, text, x - w / 2, y + 12.5, { size: 12.5, family: t.font, weight: 700, color });
}
