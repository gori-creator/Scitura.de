/**
 * Ansicht „Bausteine“: zwei Monomere mit markierten funktionellen Gruppen,
 * Verknüpfung mit neuer Bindung und abgespaltenem Wasser (Polyaddition: ein
 * H-Atom wandert), Wiederholungseinheit in Klammern mit Gleichung; rechts der
 * Gegenstand aus dem Kunststoff und die Massenbilanz.
 */
import { drawImageFit, type Rect, roundRect, withAlpha } from '../../../sim-core';
import { molarMass } from '../../../sim-core/chem';
import { card, cardTitle, clipTo, label, loc, paragraph, table, wrap, type View } from './common';
import { degreeOfPolymerization, linkStep, POLYMER, repeatMass, repeatStructure, repeatUnits, UNIT_TEXT, waterMass, type MAtom, type PolymerId, type Tag } from './model';
import { drawBrackets, drawStructure, fitStructure, subDigits, xPos, type StructureStyle } from './structure';

export interface BlocksView {
  id: PolymerId;
  /** 0…1: Edukte → Produkt */
  phase: number;
  /** molare Masse des Polymers (g/mol) */
  mPolymer: number;
  numbers: boolean;
  simple: boolean;
}

/** Farben der Markierungen */
export function tagColors(v: View): Record<Tag, string> {
  return { fA: v.th.series[0]!, fB: v.th.series[1]!, link: v.th.series[2]!, leave: v.th.series[5] ?? v.th.series[3]! };
}

export function structureStyle(v: View, size: number): StructureStyle {
  return { size, tags: tagColors(v), fresh: v.th.series[2]!, marks: true };
}

export function drawBlocks(v: View, r: Rect, s: BlocksView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const leftW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.63);
  // schmal: die Karte unten (ohne Bild) bekommt nur, was Tabelle und Merksatz brauchen; der Rest geht an die Formeln
  const p = POLYMER[s.id];
  const tableRows = p.monomers.length + (p.water ? 1 : 0) + 1 + (s.simple ? 0 : p.monomers.length === 2 ? 3 : 2);
  const plasticNeed = 44 + (tableRows + 1) * 21 + 10 + 2 * 12 * 1.38 + 14;
  const leftNarrowH = Math.round(Math.max(r.h * 0.5, Math.min(r.h * 0.62, r.h - 3 * pad - plasticNeed)));
  const left: Rect = { x: pad, y: pad, w: leftW, h: narrow ? leftNarrowH : r.h - 2 * pad };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad } : { x: left.x + left.w + pad, y: pad, w: r.w - leftW - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, left, () => drawLink(v, left, s, narrow));
  clipTo(v, right, () => drawPlastic(v, right, s));
}

/** Wassermolekül (Atome mit tag „leave“) rechts neben die übrige Struktur setzen */
function waterBeside(atoms: readonly MAtom[]): MAtom[] {
  const right = Math.max(...atoms.filter((a) => a.tag !== 'leave').map((a) => a.x));
  const ox = right + 2.4;
  let hCount = 0;
  return atoms.map((a) => {
    if (a.tag !== 'leave') return a;
    if (a.label === 'O') return { ...a, x: ox, y: -0.35 };
    return { ...a, x: ox + (hCount++ === 0 ? -0.8 : 0.8), y: 0.25 };
  });
}

/** Gleichung mit n als Text */
export function polymerEquation(id: PolymerId): string {
  const p = POLYMER[id];
  const left = p.monomers.map((m) => `n ${m.short}`).join(' + ');
  const water = p.water === 0 ? '' : ` + ${p.water === 1 ? 'n' : `${p.water}n`} H₂O`;
  return `${left} → [${UNIT_TEXT[id]}]ₙ${water}`;
}

function drawLink(v: View, r: Rect, s: BlocksView, narrowRows: boolean): void {
  const g = v.g;
  const p = POLYMER[s.id];
  card(v, r, v.th.series[0]);
  let y = cardTitle(v, r, `${v.tr(p.kind === 'kond' ? 'titleKond' : 'titleAdd')}: ${p.short}`, v.th.series[0]);
  const x0 = r.x + 16;
  const w = r.w - 32;
  const step = linkStep(s.id);
  // Platz für die Erklärung nach ihrer Zeilenzahl (schmal braucht sie eine Zeile mehr)
  const txt = s.simple ? v.tr(p.kind === 'kond' ? 'explainKondSimple' : 'explainAddSimple') : `${v.tr(`explain_${p.link}`)} ${v.tr(p.kind === 'kond' ? 'explainKond' : 'explainAdd')}`;
  const textLines = Math.min(7, wrap(v, txt, w, 12).length);
  const textH = Math.max(60, textLines * 12 * 1.38 + 10);
  const avail = r.y + r.h - y - textH - 10;
  const rowH = avail / 3;
  const prodH = rowH;
  const size = Math.max(10.5, Math.min(14, rowH * 0.13));
  const st = structureStyle(v, size);
  // Edukte
  label(v, s.phase < 0.5 ? v.tr('educts') : v.tr('eductsBreak'), x0, y + 4, { size: 11.5, color: v.th.muted });
  const pe = fitStructure(v, step.educts.atoms, x0, y + 10, w, rowH - 12, 44, size);
  const shownEducts = s.phase >= 0.25 ? step.educts.bonds : step.educts.bonds.map((b) => ({ ...b, state: undefined }));
  drawStructure(v, step.educts.atoms, shownEducts, pe, st);
  // Namen unter den Monomeren
  const names = p.monomers.length === 2 ? p.monomers.map((m) => loc(v, m.name)) : [loc(v, p.monomers[0]!.name), loc(v, p.monomers[0]!.name)];
  const centre = (pick: (x: number) => boolean) => {
    const xs = step.educts.atoms.filter((a) => pick(a.x)).map((a) => a.x);
    return (xPos(pe, Math.min(...xs)) + xPos(pe, Math.max(...xs))) / 2;
  };
  // Namen dürfen sich nicht überlappen: erst kleiner, dann ohne Klammerzusatz („Adipinsäure (Hexandisäure)“)
  const cx = [centre((x) => x < step.split), centre((x) => x > step.split)];
  const room = [2 * Math.min(cx[0]! - x0, (cx[1]! - cx[0]!) / 2) - 6, 2 * Math.min(x0 + w - cx[1]!, (cx[1]! - cx[0]!) / 2) - 6];
  g.save();
  const fit = (name: string, k: number): [string, number] => {
    for (const nm of [name, name.replace(/\s*\(.*\)\s*$/, '')]) {
      for (let fs = 11; fs >= 9; fs -= 0.5) {
        g.font = `600 ${fs}px ${v.th.font}`;
        if (g.measureText(nm).width <= room[k]!) return [nm, fs];
      }
    }
    return [name.replace(/\s*\(.*\)\s*$/, ''), 9];
  };
  const fitted = names.map((nm, k) => fit(nm, k));
  g.restore();
  fitted.forEach(([nm, fs], k) => label(v, nm, cx[k]!, y + rowH - 2, { size: fs, color: k === 0 ? v.th.series[0] : v.th.series[1], align: 'center', weight: 600 }));
  y += rowH;
  // Reaktionspfeil
  const ay = y + 4;
  g.save();
  g.strokeStyle = v.th.text;
  g.fillStyle = v.th.text;
  g.lineWidth = 1.8;
  g.beginPath();
  g.moveTo(x0 + w / 2, ay - 4);
  g.lineTo(x0 + w / 2, ay + 10);
  g.stroke();
  g.beginPath();
  g.moveTo(x0 + w / 2 - 5, ay + 8);
  g.lineTo(x0 + w / 2 + 5, ay + 8);
  g.lineTo(x0 + w / 2, ay + 15);
  g.closePath();
  g.fill();
  g.restore();
  label(v, v.tr(p.kind === 'kond' ? 'arrowKond' : 'arrowAdd'), x0 + w / 2 + 12, ay + 6, { size: 11, color: v.th.muted });
  // Produkt
  if (s.phase >= 0.5) {
    g.save();
    g.globalAlpha = Math.min(1, (s.phase - 0.5) / 0.3);
    label(v, v.tr('productLbl'), x0, y + 18, { size: 11.5, color: v.th.muted });
    // schmal: abgespaltenes Wasser rechts neben das Produkt statt darunter (sonst begrenzt die
    // Höhe den Maßstab und die Atomsymbole rücken zusammen)
    const prodAtoms = narrowRows && step.byproduct ? waterBeside(step.product.atoms) : step.product.atoms;
    const pp = fitStructure(v, prodAtoms, x0, y + 22, w, narrowRows ? prodH - 20 : prodH - 6, 44, size);
    drawStructure(v, prodAtoms, step.product.bonds, pp, st);
    if (prodAtoms !== step.product.atoms) {
      const plusX = Math.max(...step.product.atoms.filter((a) => a.tag !== 'leave').map((a) => a.x)) + 0.85;
      label(v, '+', xPos(pp, plusX), pp.y, { size: size + 2, weight: 700, align: 'center' });
    }
    g.restore();
  } else label(v, v.tr('pressLink'), x0 + w / 2, y + prodH / 2 + 10, { size: 12, color: v.th.muted, align: 'center' });
  y += prodH + 8;
  // Wiederholungseinheit
  label(v, v.tr('repeatLbl'), x0, y + 4, { size: 11.5, color: v.th.muted });
  const rep = repeatStructure(s.id);
  const pr = fitStructure(v, rep.atoms, x0 + 10, y + 12, w - 30, rowH - 14, 40, size);
  drawStructure(v, rep.atoms, rep.bonds, pr, { ...st, marks: !s.simple });
  drawBrackets(v, rep.atoms, pr, size);
  y += rowH;
  // Erklärung
  paragraph(v, txt, x0, y + 2, w, { size: 12, maxLines: textLines });
}

function drawPlastic(v: View, r: Rect, s: BlocksView): void {
  const p = POLYMER[s.id];
  card(v, r, v.th.series[4]);
  let y = cardTitle(v, r, `${loc(v, p.name)} (${p.short})`, v.th.series[4]);
  const x0 = r.x + 16;
  const w = r.w - 32;
  // Gegenstand nur, wenn die Karte hoch genug ist (schmal: Tabelle und Bilanz gehen vor)
  if (r.h >= 360) {
    const ih = Math.min(74, (r.h - 120) * 0.25);
    drawItem(v, p.item, x0 + 4, y + 2, Math.min(w * 0.38, 120), ih);
    paragraph(v, loc(v, p.use), x0 + Math.min(w * 0.38, 120) + 14, y + 6, w - Math.min(w * 0.38, 120) - 14, { size: 12, color: v.th.muted, maxLines: 3, whole: true });
    y += ih + 12;
  }
  const mm = repeatMass(s.id);
  const rows: string[][] = [];
  p.monomers.forEach((m) => rows.push([`M(${subDigits(m.formula)})`, `${v.fmt.fixed(molarMass(m.formula), 2)} g/mol`]));
  if (p.water) rows.push([v.tr('rowWater', { n: p.water }), `−${v.fmt.fixed(waterMass(s.id), 2)} g/mol`]);
  rows.push([v.tr('rowRepeat'), `${v.fmt.fixed(mm, 2)} g/mol`]);
  if (!s.simple) {
    rows.push([v.tr('rowMp'), `${v.fmt.num(s.mPolymer, 0)} g/mol`]);
    rows.push([v.tr('rowUnits'), v.fmt.num(repeatUnits(s.id, s.mPolymer), 0)]);
    if (p.monomers.length === 2) rows.push([v.tr(p.kind === 'kond' ? 'rowDegree' : 'rowDegreeAdd'), v.fmt.num(degreeOfPolymerization(s.id, s.mPolymer), 0)]);
  }
  y += table(v, x0, y, w, [0, 0.6], [v.tr('colQty'), v.tr('colVal')], rows, { size: 12, rowH: 21, align: ['left', 'right'] }) + 10;
  if (!s.simple && r.y + r.h - y > 130) y += paragraph(v, polymerEquation(s.id), x0, y, w, { size: 11.5, maxLines: 3 }) + 6;
  if (s.numbers && !s.simple && r.y + r.h - y > 80) {
    const sum = p.monomers.map((m) => v.fmt.fixed(molarMass(m.formula), 2)).join(' + ');
    const bal = p.water ? `${sum} − ${v.fmt.fixed(waterMass(s.id), 2)} = ${v.fmt.fixed(mm, 2)}` : `${sum} = ${v.fmt.fixed(mm, 2)}`;
    y += paragraph(v, v.tr('balanceLine', { b: bal }), x0, y, w, { size: 11.5, color: v.th.muted, maxLines: 2, whole: true }) + 4;
  }
  paragraph(v, v.tr(p.water ? 'massRuleKond' : 'massRuleAdd'), x0, y, w, { size: 12, weight: 600, maxLines: Math.floor((r.y + r.h - y - 6) / 17), whole: true });
}

/** Gegenstand aus dem Kunststoff */
function drawItem(v: View, item: string, x: number, y: number, w: number, h: number): void {
  const g = v.g;
  // Foto (bisher nur die PET-Flasche), sonst gezeichnet
  const img = v.image(item);
  if (img) {
    drawImageFit(g, img, { x, y, w, h });
    return;
  }
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.55);
  g.lineWidth = 1.4;
  if (item === 'flasche') {
    g.fillStyle = withAlpha('#8fd0e8', 0.45);
    const cx = x + w / 2;
    const bw = Math.min(w * 0.4, h * 0.42);
    g.beginPath();
    g.moveTo(cx - bw * 0.22, y + 2);
    g.lineTo(cx + bw * 0.22, y + 2);
    g.lineTo(cx + bw * 0.22, y + h * 0.15);
    g.quadraticCurveTo(cx + bw / 2, y + h * 0.25, cx + bw / 2, y + h * 0.38);
    g.lineTo(cx + bw / 2, y + h - 3);
    g.lineTo(cx - bw / 2, y + h - 3);
    g.lineTo(cx - bw / 2, y + h * 0.38);
    g.quadraticCurveTo(cx - bw / 2, y + h * 0.25, cx - bw * 0.22, y + h * 0.15);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = v.th.series[0]!;
    g.fillRect(cx - bw * 0.25, y - 2, bw * 0.5, 6);
  } else if (item === 'seil') {
    g.strokeStyle = '#d8c9a3';
    g.lineWidth = 5;
    g.beginPath();
    for (let k = 0; k <= 40; k++) {
      const t = k / 40;
      const xx = x + w * 0.1 + t * w * 0.8;
      const yy = y + h / 2 + Math.sin(t * Math.PI * 3) * h * 0.25;
      if (k === 0) g.moveTo(xx, yy);
      else g.lineTo(xx, yy);
    }
    g.stroke();
    g.strokeStyle = withAlpha(v.th.text, 0.35);
    g.lineWidth = 1;
    g.stroke();
  } else if (item === 'zahnrad') {
    const cx = x + w / 2;
    const cy = y + h / 2;
    const R = Math.min(w, h) * 0.4;
    g.fillStyle = '#e8e2d2';
    g.beginPath();
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2;
      const rr = k % 2 === 0 ? R : R * 0.8;
      g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = v.th.bg;
    g.beginPath();
    g.arc(cx, cy, R * 0.3, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  } else if (item === 'becher') {
    g.fillStyle = withAlpha('#f2efe4', 0.9);
    g.beginPath();
    g.moveTo(x + w * 0.25, y + 4);
    g.lineTo(x + w * 0.75, y + 4);
    g.lineTo(x + w * 0.66, y + h - 2);
    g.lineTo(x + w * 0.34, y + h - 2);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = withAlpha(v.th.series[2]!, 0.5);
    g.fillRect(x + w * 0.31, y + h * 0.4, w * 0.38, h * 0.12);
  } else {
    // Schaumstoffblock mit Poren
    g.fillStyle = '#f0d98a';
    roundRect(g, x + w * 0.1, y + h * 0.2, w * 0.8, h * 0.65, 6);
    g.fill();
    g.stroke();
    g.fillStyle = withAlpha('#a68a3c', 0.5);
    for (let k = 0; k < 18; k++) {
      g.beginPath();
      g.arc(x + w * (0.16 + ((k * 37) % 68) / 100), y + h * (0.28 + ((k * 23) % 50) / 100), 1.5 + (k % 3), 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
}
