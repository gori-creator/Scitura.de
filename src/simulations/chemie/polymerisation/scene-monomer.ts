/**
 * Ansicht „Monomer und Polymer“: links Monomer mit Doppelbindung, Strukturausschnitt
 * und Wiederholungseinheit; rechts Kunststoffprobe, Polymerisationsgrad,
 * Masse- und Atombilanz sowie die Reaktionsenthalpie aus Bindungsenthalpien.
 */
import { drawImageFit, type Rect, roundRect, withAlpha } from '../../../sim-core';
import { MEAN_BOND_ENTHALPY } from '../../../sim-core/chem';
import { card, cardTitle, clipTo, label, loc, paragraph, table, wrap, type View } from './common';
import { bondEnthalpyEstimate, degreeOfPolymerization, massFraction, MONOMER, monomerMass, tacticSides, type MAtom, type MBond, type MonomerId, type Tacticity } from './model';
import { drawStructure, fitStructure, subDigits, type StructureStyle } from './structure';

export interface MonomerView {
  id: MonomerId;
  /** molare Masse des Polymers (g/mol) */
  mPolymer: number;
  units: number;
  tacticity: Tacticity | null;
  numbers: boolean;
  simple: boolean;
}

const DX = 1.3;

/** Monomer: C1=C2 mit Substituenten */
export function monomerStructure(id: MonomerId): { atoms: MAtom[]; bonds: MBond[] } {
  const s = MONOMER[id].sub;
  const atoms: MAtom[] = [
    { label: 'C', x: 0, y: 0 },
    { label: 'C', x: DX, y: 0 },
    { label: s[0], x: -0.75, y: -0.9 },
    { label: s[1], x: -0.75, y: 0.9 },
    { label: s[2], x: DX + 0.75, y: -0.9 },
    { label: s[3], x: DX + 0.75, y: 0.9 },
  ];
  const bonds: MBond[] = [
    { a: 0, b: 1, order: 2 },
    { a: 0, b: 2, order: 1 },
    { a: 0, b: 3, order: 1 },
    { a: 1, b: 4, order: 1 },
    { a: 1, b: 5, order: 1 },
  ];
  return { atoms, bonds };
}

/**
 * Kettenausschnitt aus `units` Einheiten (Kopf-Schwanz). Mit Taktizität liegt der
 * Substituent am C2 je nach Seite oben oder unten.
 */
export function segmentStructure(id: MonomerId, units: number, tacticity: Tacticity | null, ends = true): { atoms: MAtom[]; bonds: MBond[] } {
  const s = MONOMER[id].sub;
  const sides = tacticity ? tacticSides(tacticity, units) : Array.from({ length: units }, () => 1);
  const atoms: MAtom[] = [];
  const bonds: MBond[] = [];
  let x = 0;
  if (ends) atoms.push({ label: '~', x: -DX * 0.8, y: 0 });
  let prev = ends ? 0 : -1;
  for (let u = 0; u < units; u++) {
    for (let k = 0; k < 2; k++) {
      atoms.push({ label: 'C', x, y: 0 });
      const c = atoms.length - 1;
      if (prev >= 0) bonds.push({ a: prev, b: c, order: 1 });
      prev = c;
      let [top, bottom] = k === 0 ? [s[0], s[1]] : [s[2], s[3]];
      if (k === 1 && sides[u] === -1) [top, bottom] = [bottom, top];
      atoms.push({ label: top, x, y: -1 }, { label: bottom, x, y: 1 });
      bonds.push({ a: c, b: c + 1, order: 1 }, { a: c, b: c + 2, order: 1 });
      x += DX;
    }
  }
  if (ends) {
    atoms.push({ label: '~', x: x - DX + DX * 0.8, y: 0 });
    bonds.push({ a: prev, b: atoms.length - 1, order: 1 });
  }
  return { atoms, bonds };
}

export function drawMonomer(v: View, r: Rect, s: MonomerView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const leftW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.6);
  const left: Rect = { x: pad, y: pad, w: leftW, h: narrow ? Math.round(r.h * 0.47) : r.h - 2 * pad };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad } : { x: left.x + left.w + pad, y: pad, w: r.w - leftW - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, left, () => drawFormulas(v, left, s));
  clipTo(v, right, () => drawSample(v, right, s));
}

function textW(v: View, text: string, size: number): number {
  v.g.save();
  v.g.font = `500 ${size}px ${v.th.font}`;
  const w = v.g.measureText(text).width;
  v.g.restore();
  return w;
}

function style(v: View, size: number): StructureStyle {
  return { size, accent: v.th.series[1]!, fresh: v.th.series[2]!, initiator: v.th.series[3]!, arrows: false };
}

function drawFormulas(v: View, r: Rect, s: MonomerView): void {
  const g = v.g;
  card(v, r, v.th.series[0]);
  let y = cardTitle(v, r, v.tr('monTitle'), v.th.series[0]);
  const x0 = r.x + 16;
  const w = r.w - 32;
  const m = MONOMER[s.id];
  const txt = s.tacticity ? v.tr(`tac_${s.tacticity}`) : v.tr(s.simple ? 'monExplainSimple' : 'monExplain');
  // Erklärung nach ihrer Zeilenzahl; der Rest der Karte gehört den Formeln
  const textSize = r.w < 420 ? 11.5 : 12.5;
  const textH = Math.min(6, wrap(v, txt, w, textSize).length) * textSize * 1.38 + 8;
  const rowH = (r.y + r.h - y - textH - 6) / 2;
  /** Schriftgröße passend zur Bindungslänge */
  const fontFor = (bond: number) => Math.max(11, Math.min(20, bond * 0.42));
  // 1. Monomer
  label(v, `${v.tr('rowMonomer')}: ${loc(v, m.name)}`, x0, y + 6, { size: 12.5, weight: 650 });
  const mon = monomerStructure(s.id);
  const nW = 40;
  const compact = w < 420;
  const monW = compact ? w * 0.34 : Math.min(w * 0.42, 280);
  const al = compact ? 28 : 50;
  const pm = fitStructure(mon.atoms, x0 + (compact ? 24 : nW), y + 16, monW, rowH - 22, 72);
  const size = fontFor(pm.s);
  label(v, 'n', x0 + (compact ? 6 : 10), y + rowH / 2 + 8, { size: size + 3, weight: 650, color: v.th.series[0] });
  drawStructure(v, mon.atoms, mon.bonds, [], pm, style(v, size));
  // Pfeil zum Polymer
  const ax = x0 + (compact ? 24 : nW) + monW + (compact ? 6 : 16);
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(ax, y + rowH / 2 + 8);
  g.lineTo(ax + al, y + rowH / 2 + 8);
  g.stroke();
  g.beginPath();
  g.moveTo(ax + al, y + rowH / 2 + 8);
  g.lineTo(ax + al - 8, y + rowH / 2 + 3);
  g.lineTo(ax + al - 8, y + rowH / 2 + 13);
  g.closePath();
  g.fillStyle = v.th.text;
  g.fill();
  g.restore();
  label(v, v.tr('initShort'), ax + al / 2, y + rowH / 2 - 4, { size: 10.5, color: v.th.muted, align: 'center' });
  // Wiederholungseinheit rechts neben dem Pfeil
  const rep = segmentStructure(s.id, 1, null, false);
  const rx = ax + al + (compact ? 6 : 14);
  const rw = x0 + w - rx;
  if (rw > 90) {
    const pr = fitStructure(rep.atoms, rx + 14, y + 16, rw - (compact ? 28 : 40), rowH - 22, 72);
    // COOCH₃ unter dem H des Nachbarn: etwas tiefer setzen
    const repAtoms = rep.atoms.map((a) => (textW(v, subDigits(a.label), size * 0.86) > 1.5 * DX * pr.s ? { ...a, y: a.y * 1.5 } : a));
    drawStructure(v, repAtoms, rep.bonds, [], pr, style(v, size));
    // Klammern mit n
    const left = pr.x - pr.s * 0.55;
    // Klammer erst rechts neben breiten Gruppen
    const over = Math.max(...rep.atoms.filter((a) => a.x > DX * 0.5).map((a) => textW(v, subDigits(a.label), size * 0.86) / 2));
    const right = pr.x + DX * pr.s + Math.max(pr.s * 0.55, over + 3);
    const top = pr.y - pr.s * 1.25;
    const bot = pr.y + pr.s * (repAtoms.some((a) => a.y > 1.2) ? 1.75 : 1.25);
    g.save();
    g.strokeStyle = v.th.text;
    g.lineWidth = 1.8;
    for (const [bx, d] of [[left, 1], [right, -1]] as const) {
      g.beginPath();
      g.moveTo(bx + d * 6, top);
      g.lineTo(bx, top);
      g.lineTo(bx, bot);
      g.lineTo(bx + d * 6, bot);
      g.stroke();
      // Bindung durch die Klammer
      g.beginPath();
      g.moveTo(bx - d * 10, pr.y);
      g.lineTo(d === 1 ? pr.x - size * 0.5 : pr.x + DX * pr.s + size * 0.5, pr.y);
      g.stroke();
    }
    g.restore();
    label(v, 'n', right + 6, bot, { size: size, weight: 650, color: v.th.series[0] });
  }
  y += rowH;
  // 2. Strukturausschnitt
  label(v, v.tr('rowSegment', { n: s.units }), x0, y + 6, { size: 12.5, weight: 650 });
  const seg = segmentStructure(s.id, s.units, s.tacticity);
  const ps = fitStructure(seg.atoms, x0 - 6, y + 16, w + 12, rowH - 22, 60);
  // breite Gruppen (COOCH₃) unter die H-Atome der Nachbarn setzen, wenn sie sonst zusammenstoßen
  const wide = (a: MAtom) => a.label !== '~' && textW(v, subDigits(a.label), fontFor(ps.s) * 0.86) > 2 * DX * ps.s - 12;
  const placed = seg.atoms.map((a) => (wide(a) && a.y !== 0 ? { ...a, y: a.y * 1.65 } : a));
  if (placed.some((a) => a.y > 1.2)) ps.y -= ps.s * 0.3;
  // Einheiten abwechselnd hinterlegen
  for (let u = 0; u < s.units; u++) {
    const ux = ps.x + (u * 2 * DX - ps.x0) * ps.s - ps.s * 0.45;
    g.save();
    g.fillStyle = withAlpha(u % 2 === 0 ? v.th.series[0]! : v.th.series[4]!, v.th.dark ? 0.16 : 0.08);
    roundRect(g, ux, ps.y - ps.s * 1.35, DX * ps.s * 2 - ps.s * 0.1 + ps.s * 0.2, ps.s * 2.7, 6);
    g.fill();
    g.restore();
  }
  drawStructure(v, placed, seg.bonds, [], ps, style(v, fontFor(ps.s)));
  y += rowH;
  // 3. Erklärung
  paragraph(v, txt, x0, y + 2, w, { size: textSize, maxLines: 6 });
}

function drawSample(v: View, r: Rect, s: MonomerView): void {
  const m = MONOMER[s.id];
  card(v, r, v.th.series[4]);
  let y = cardTitle(v, r, `${loc(v, m.polymer)} (${m.short})`, v.th.series[4]);
  const x0 = r.x + 16;
  const w = r.w - 32;
  // Kunststoffprobe als Zeichnung
  const narrow = r.w < 460;
  // eine Zeile mehr in der Tabelle (Massenanteil): Bild kleiner, damit der Merksatz ganz bleibt
  const ph = Math.min(narrow ? (massFraction(s.id, 'Cl') > 0 || massFraction(s.id, 'F') > 0 ? 40 : 56) : 80, r.h * 0.18);
  sampleShape(v, s.id, x0 + 4, y + 4, Math.min(w * 0.4, 130), ph);
  paragraph(v, loc(v, m.use), x0 + Math.min(w * 0.4, 130) + 16, y + 8, w - Math.min(w * 0.4, 130) - 16, { size: 12, color: v.th.muted, maxLines: narrow ? 3 : 4 });
  y += ph + (narrow ? 6 : 14);
  const mm = monomerMass(s.id);
  const P = degreeOfPolymerization(s.id, s.mPolymer);
  const rows: string[][] = [
    [`M(${subDigits(m.formula)})`, `${v.fmt.fixed(mm, 2)} g/mol`],
    [v.tr('rowMp'), `${v.fmt.num(s.mPolymer, 0)} g/mol`],
    [v.tr('rowP'), s.numbers ? v.fmt.num(P, 0) : '?'],
  ];
  for (const el of ['Cl', 'F']) {
    const f = massFraction(s.id, el);
    if (f > 0) rows.push([v.tr('rowW', { e: el }), s.numbers ? `${v.fmt.num(f * 100, 1)} %` : '?']);
  }
  if (!s.simple) {
    rows.push([v.tr('rowDH'), s.numbers ? `${v.fmt.num(bondEnthalpyEstimate(), 0)} kJ/mol` : '?']);
    rows.push([v.tr('rowDHlit'), `${v.fmt.num(m.dHlit, 0)} kJ/mol`]);
  }
  y += table(v, x0, y, w, [0, 0.58], [v.tr('colQty'), v.tr('colVal')], rows, { size: 12, rowH: narrow && rows.length > 6 - (s.simple ? 1 : 0) ? (rows.length > 6 ? 18 : 19) : 21, align: ['left', 'right'] }) + 10;
  // Rechenwege nur, wenn sie ganz hineinpassen und der Merksatz darunter noch Platz hat
  // (schmal ist die Karte niedriger; die Werte stehen ohnehin in der Tabelle)
  const mass = v.tr('massBalance');
  const massH = Math.min(3, wrap(v, mass, w, 12, 600).length) * 12 * 1.38;
  if (s.numbers && !s.simple) {
    const notes = [
      v.tr('howP', { m: v.fmt.num(s.mPolymer, 0), mm: v.fmt.fixed(mm, 2), p: v.fmt.num(P, 0) }),
      v.tr('howDH', { a: v.fmt.num(MEAN_BOND_ENTHALPY['C=C']!, 0), b: v.fmt.num(MEAN_BOND_ENTHALPY['C-C']!, 0), h: v.fmt.num(bondEnthalpyEstimate(), 0) }),
    ];
    for (const note of notes) {
      const n = wrap(v, note, w, 11.5).length;
      if (n > 3 || y + n * 11.5 * 1.38 + 4 + massH > r.y + r.h - 6) continue;
      y += paragraph(v, note, x0, y, w, { size: 11.5, color: v.th.muted, maxLines: 3 }) + 4;
    }
  }
  paragraph(v, mass, x0, y, w, { size: 12, weight: 600, maxLines: Math.max(1, Math.floor((r.y + r.h - y - 6) / 17)) });
}

/** Kunststoffprobe: einfache Form je Polymer (Folie, Deckel, Rohr, Becher, Band, Platte) */
function sampleShape(v: View, id: MonomerId, x: number, y: number, w: number, h: number): void {
  const g = v.g;
  // Foto eines typischen Gegenstands, sonst gezeichnete Form
  const img = v.image(id);
  if (img) {
    drawImageFit(g, img, { x, y, w, h });
    return;
  }
  const c = MONOMER[id].color;
  g.save();
  g.fillStyle = c;
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1.4;
  if (id === 'ethen') {
    // Folie mit Falten
    g.beginPath();
    g.moveTo(x, y + h * 0.2);
    g.bezierCurveTo(x + w * 0.3, y, x + w * 0.6, y + h * 0.35, x + w, y + h * 0.15);
    g.lineTo(x + w * 0.95, y + h);
    g.bezierCurveTo(x + w * 0.6, y + h * 0.8, x + w * 0.3, y + h, x + w * 0.05, y + h * 0.9);
    g.closePath();
    g.globalAlpha = 0.85;
    g.fill();
    g.globalAlpha = 1;
    g.stroke();
  } else if (id === 'propen') {
    // Schraubdeckel
    roundRect(g, x + w * 0.1, y + h * 0.3, w * 0.8, h * 0.5, 6);
    g.fill();
    g.stroke();
    for (let i = 1; i < 10; i++) {
      g.beginPath();
      g.moveTo(x + w * 0.1 + (w * 0.8 * i) / 10, y + h * 0.36);
      g.lineTo(x + w * 0.1 + (w * 0.8 * i) / 10, y + h * 0.74);
      g.stroke();
    }
  } else if (id === 'vinylchlorid') {
    // Rohrstück
    g.beginPath();
    g.ellipse(x + w * 0.85, y + h / 2, h * 0.18, h * 0.38, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillRect(x + w * 0.1, y + h * 0.12, w * 0.75, h * 0.76);
    g.beginPath();
    g.moveTo(x + w * 0.1, y + h * 0.12);
    g.lineTo(x + w * 0.85, y + h * 0.12);
    g.moveTo(x + w * 0.1, y + h * 0.88);
    g.lineTo(x + w * 0.85, y + h * 0.88);
    g.stroke();
    g.beginPath();
    g.ellipse(x + w * 0.1, y + h / 2, h * 0.18, h * 0.38, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = withAlpha(v.th.text, 0.25);
    g.beginPath();
    g.ellipse(x + w * 0.1, y + h / 2, h * 0.11, h * 0.26, 0, 0, Math.PI * 2);
    g.fill();
  } else if (id === 'styrol') {
    // Becher
    g.beginPath();
    g.moveTo(x + w * 0.2, y + h * 0.1);
    g.lineTo(x + w * 0.8, y + h * 0.1);
    g.lineTo(x + w * 0.7, y + h * 0.95);
    g.lineTo(x + w * 0.3, y + h * 0.95);
    g.closePath();
    g.fill();
    g.stroke();
  } else if (id === 'tfe') {
    // Pfanne mit Beschichtung
    g.fillStyle = '#3b3f45';
    g.beginPath();
    g.ellipse(x + w * 0.4, y + h * 0.6, w * 0.38, h * 0.28, 0, 0, Math.PI * 2);
    g.fill();
    g.fillRect(x + w * 0.76, y + h * 0.55, w * 0.24, h * 0.1);
  } else {
    // Acrylglasplatte, durchsichtig
    g.fillStyle = withAlpha('#9fd8e6', 0.45);
    g.beginPath();
    g.moveTo(x + w * 0.1, y + h * 0.3);
    g.lineTo(x + w * 0.7, y + h * 0.1);
    g.lineTo(x + w * 0.95, y + h * 0.55);
    g.lineTo(x + w * 0.35, y + h * 0.85);
    g.closePath();
    g.fill();
    g.stroke();
  }
  g.restore();
}
