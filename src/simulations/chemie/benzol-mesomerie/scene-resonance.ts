/**
 * Ansicht „Grenzformeln“: aktuelle Grenzformel als Valenzstrichformel mit
 * Elektronenpaar-Pfeilen zur nächsten, darunter alle Grenzformeln mit
 * Mesomeriepfeilen; rechts die gemittelte Formel (Bindungsordnungen,
 * Teilladungen, gemessene Bindungslänge) oder die Regelprüfung eines
 * falschen Vorschlags.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawElectronArrow, drawMolecule, drawReactionArrow, electronArrowControl, fitMolecule, moleculeLayout, type Point } from '../../../sim-core/chem';
import { card, cardTitle, hbar, label, loc, measure, paragraph, pill, type View } from './common';
import { averageBondOrders, averageCharges, checkStructure, delocalizedOrder, RULES, species, structureMolecule, structureValid, type ResArrow, type Species, type Structure } from './model';

export interface ResonanceState {
  species: string;
  /** Index der Grenzformel; = Zahl der Grenzformeln: gemittelte Formel */
  index: number;
  /** Fortschritt des Übergangs zur gezeigten Grenzformel (0–1) */
  progress: number;
  proposal: boolean;
  numbers: boolean;
  simple: boolean;
  selectedBond: string | null;
}

/** Bruch als Text: −⅔, −½, +⅓ … */
export function fractionText(v: View, q: number): string {
  if (Math.abs(q) < 1e-9) return '0';
  const sign = q < 0 ? '−' : '+';
  const a = Math.abs(q);
  const table: [number, string][] = [
    [1, '1'],
    [1 / 2, '½'],
    [1 / 3, '⅓'],
    [2 / 3, '⅔'],
    [1 / 4, '¼'],
    [3 / 4, '¾'],
  ];
  for (const [val, t] of table) if (Math.abs(a - val) < 1e-6) return `${sign}${t}`;
  return `${sign}${v.fmt.num(a, 2)}`;
}

function centroid(pts: readonly Point[]): Point {
  const n = pts.length || 1;
  return { x: pts.reduce((s, p) => s + p.x, 0) / n, y: pts.reduce((s, p) => s + p.y, 0) / n };
}

/** Krümmung so wählen, dass der Bogen zur Mitte (innen) oder nach außen zeigt. */
function bendFor(from: Point, to: Point, center: Point, inward: boolean, amount = 0.4): number {
  const plus = electronArrowControl(from, to, amount);
  const minus = electronArrowControl(from, to, -amount);
  const dp = Math.hypot(plus.x - center.x, plus.y - center.y);
  const dm = Math.hypot(minus.x - center.x, minus.y - center.y);
  return (dp < dm) === inward ? amount : -amount;
}

function mid(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function away(p: Point, from: Point, d: number): Point {
  const dx = p.x - from.x;
  const dy = p.y - from.y;
  const l = Math.hypot(dx, dy) || 1;
  return { x: p.x + (dx / l) * d, y: p.y + (dy / l) * d };
}

/** Pfeile auf die gezeichnete Formel setzen. */
function drawArrows(v: View, sp: Species, arrows: readonly ResArrow[], pos: readonly Point[], bond: number, grow: number): void {
  const heavy = pos.slice(0, sp.atoms.length);
  const c = centroid(heavy);
  const color = v.th.series[1]!;
  const lw = Math.max(1.6, bond * 0.04);
  for (const ar of arrows) {
    let from: Point;
    let to: Point;
    let inward = false;
    if ('lp' in ar.from) {
      const a = pos[ar.from.lp]!;
      from = away(a, c, bond * 0.42);
      if ('bond' in ar.to) to = mid(pos[ar.to.bond[0]]!, pos[ar.to.bond[1]]!);
      else to = pos[ar.to.atom]!;
      // Startpunkt etwas zur Zielbindung drehen
      from = { x: from.x * 0.75 + to.x * 0.25, y: from.y * 0.75 + to.y * 0.25 };
      from = away(from, c, bond * 0.12);
    } else {
      from = mid(pos[ar.from.bond[0]]!, pos[ar.from.bond[1]]!);
      if ('bond' in ar.to) {
        to = mid(pos[ar.to.bond[0]]!, pos[ar.to.bond[1]]!);
        inward = true;
      } else to = away(pos[ar.to.atom]!, c, bond * 0.38);
    }
    const end = { x: from.x + (to.x - from.x) * grow, y: from.y + (to.y - from.y) * grow };
    if (grow <= 0.02) continue;
    drawElectronArrow(v.g, { from, to: end, color, lineWidth: lw, bend: bendFor(from, to, c, inward, 0.42), head: Math.max(8, bond * 0.16) });
  }
}

/** Valenzstrichformel einer Grenzformel; gibt die Atomlagen zurück. */
function drawStructure(v: View, sp: Species, st: Structure, box: Rect, maxBond = 70, color?: string): { pos: Point[]; bond: number } {
  const mol = structureMolecule(sp, st);
  const bond = fitMolecule(mol, 'lewis', box.w, box.h, maxBond);
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const pos = moleculeLayout(mol, { style: 'lewis', cx, cy, bond });
  const th = color ? { ...v.th, text: color } : v.th;
  drawMolecule(v.g, mol, { style: 'lewis', cx, cy, bond, colors: v.colors, theme: th, lonePairs: true, colorLabels: true });
  return { pos, bond };
}

export function drawResonance(v: View, r: Rect, s: ResonanceState): void {
  const sp = species(s.species);
  const pad = 12;
  const wide = r.w >= 600 && r.w / r.h >= 1.1;
  const left: Rect = wide ? { x: r.x + pad, y: r.y + pad, w: r.w * 0.58 - pad * 1.5, h: r.h - 2 * pad } : { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: Math.min(r.h * 0.56, 520) };
  const right: Rect = wide ? { x: left.x + left.w + pad, y: r.y + pad, w: r.w - left.w - 3 * pad, h: r.h - 2 * pad } : { x: r.x + pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad };
  if (s.proposal && !s.simple) {
    drawProposal(v, left, sp);
    drawAverage(v, right, sp, s);
  } else {
    drawCurrent(v, left, sp, s);
    drawAverage(v, right, sp, s);
  }
}

function drawCurrent(v: View, c: Rect, sp: Species, s: ResonanceState): void {
  const accent = v.th.series[0]!;
  card(v, c, accent);
  const n = sp.structures.length;
  const k = Math.min(s.index, n - 1);
  let y = cardTitle(v, c, v.tr('gTitle', { k: k + 1, n, name: loc(v, sp.name) }), accent);
  // Schritt-Pillen
  const pw = Math.min(96, (c.w - 28 - 6 * n) / (n + 1));
  for (let i = 0; i <= n; i++) pill(v, `gs${i}`, { x: c.x + 14 + i * (pw + 6), y, w: pw, h: 26 }, i < n ? String(i + 1) : v.tr('gMean'), { active: s.index === i, size: 12 });
  y += 36;
  const rowH = Math.max(60, Math.min(120, c.h * 0.24));
  const box: Rect = { x: c.x + 20, y, w: c.w - 40, h: Math.max(120, c.y + c.h - y - rowH - 64) };
  if (s.index >= n) {
    // Mittel: alle Grenzformeln groß nebeneinander
    if (n >= 4 && box.h > 240) {
      const half = box.h / 2;
      drawRow(v, sp, { x: c.x + 12, y: box.y, w: c.w - 24, h: half - 6 }, -1, 54, 0, 2);
      drawRow(v, sp, { x: c.x + 12, y: box.y + half + 6, w: c.w - 24, h: half - 6 }, -1, 54, 2, 4);
    } else drawRow(v, sp, { x: c.x + 12, y: box.y, w: c.w - 24, h: box.h }, -1, 60);
    paragraph(v, v.tr('gMeanText'), c.x + 16, box.y + box.h + 6, c.w - 32, { size: 12.5, color: v.th.muted, maxLines: 3, whole: true });
    return;
  }
  const st = sp.structures[k]!;
  const { pos, bond } = drawStructure(v, sp, st, box, 78);
  // Pfeile zur nächsten Grenzformel (nach dem Übergang eingeblendet)
  if (k < n - 1) {
    const grow = Math.max(0, Math.min(1, (s.progress - 0.15) / 0.6));
    drawArrows(v, sp, sp.arrows[k]!, pos, bond, grow);
  }
  y = box.y + box.h + 6;
  const text = k < n - 1 ? v.tr('gArrowText', { k: k + 2 }) : v.tr('gLastText');
  paragraph(v, text, c.x + 16, y, c.w - 32, { size: 12.5, color: v.th.muted, maxLines: 2, whole: true });
  y += 40;
  drawRow(v, sp, { x: c.x + 12, y, w: c.w - 24, h: Math.min(rowH, c.y + c.h - y - 8) }, k, 30);
}

/** Alle Grenzformeln in einer Reihe mit Mesomeriepfeilen; die aktuelle hinterlegt. */
function drawRow(v: View, sp: Species, r: Rect, current: number, maxBond: number, from = 0, to = sp.structures.length): void {
  const n = to - from;
  if (r.h < 36) return;
  const gap = 30;
  const cw = Math.min(r.h * 2.2, (r.w - gap * (n - 1)) / n);
  const total = n * cw + (n - 1) * gap;
  let x = r.x + (r.w - total) / 2;
  for (let i = from; i < to; i++) {
    const b: Rect = { x, y: r.y, w: cw, h: r.h };
    if (i === current) {
      v.g.save();
      v.g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.18 : 0.08);
      v.g.fillRect(b.x - 4, b.y - 2, b.w + 8, b.h + 4);
      v.g.restore();
    }
    drawStructure(v, sp, sp.structures[i]!, b, maxBond);
    v.hit(`gs${i}`, b, v.tr('gStructure', { k: i + 1 }));
    if (i < to - 1) drawReactionArrow(v.g, x + cw + 4, r.y + r.h / 2, x + cw + gap - 4, r.y + r.h / 2, { kind: 'resonance', color: v.th.text, lineWidth: 1.5, head: 7 });
    x += cw + gap;
  }
}

function drawProposal(v: View, c: Rect, sp: Species): void {
  const bad = v.th.series[1]!;
  card(v, c, bad);
  let y = cardTitle(v, c, v.tr('pTitle', { name: loc(v, sp.name) }), bad);
  label(v, loc(v, sp.proposal.title), c.x + 16, y + 6, { size: 13, weight: 600 });
  y += 22;
  const half = (c.w - 40) / 2;
  const h = Math.max(100, Math.min(220, c.h - 280));
  label(v, v.tr('pReference'), c.x + 20 + half / 2, y + 6, { size: 12, color: v.th.muted, align: 'center' });
  label(v, v.tr('pProposal'), c.x + 20 + half * 1.5, y + 6, { size: 12, color: bad, align: 'center' });
  y += 16;
  drawStructure(v, sp, sp.structures[0]!, { x: c.x + 20, y, w: half - 8, h }, 54);
  drawStructure(v, sp, sp.proposal.structure, { x: c.x + 28 + half, y, w: half - 8, h }, 54);
  y += h + 12;
  const res = checkStructure(sp, sp.proposal.structure);
  for (const rule of RULES) {
    const ok = res[rule];
    label(v, ok ? '✓' : '✗', c.x + 22, y + 9, { size: 15, weight: 700, color: ok ? v.th.series[2] : bad, align: 'center' });
    paragraph(v, v.tr(`rule_${rule}`), c.x + 36, y, c.w - 52, { size: 12.5, maxLines: 2, color: ok ? v.th.text : bad });
    y += 28;
  }
  const valid = structureValid(sp, sp.proposal.structure);
  paragraph(v, v.tr(valid ? 'pValid' : 'pInvalid'), c.x + 16, y + 2, c.w - 32, { size: 12.5, weight: 600, maxLines: 3 });
}

function drawAverage(v: View, c: Rect, sp: Species, s: ResonanceState): void {
  const accent = v.th.series[4]!;
  card(v, c, accent);
  let y = cardTitle(v, c, v.tr('aTitle'), accent);
  const showNum = s.numbers && !s.simple && sp.equalWeights;
  const box: Rect = { x: c.x + 16, y, w: c.w - 32, h: Math.max(110, Math.min(260, c.h * 0.42)) };
  // Lagen der Schweratome aus der ersten Grenzformel (ohne H)
  const mol = structureMolecule(sp, sp.structures[0]!);
  const bond0 = fitMolecule(mol, 'lewis', box.w, box.h, 70);
  // Kleine Formeln (Handy): ohne H-Atome zeichnen und dafür das Gerüst größer, damit Zahlen und Symbole lesbar bleiben
  const compact = bond0 < 30;
  const bond = compact ? Math.min(bond0 * 1.8, box.h / 2.6, box.w / 2.6) : bond0;
  const pos = moleculeLayout(mol, { style: 'lewis', cx: box.x + box.w / 2, cy: box.y + box.h / 2, bond });
  const g = v.g;
  const avg = averageBondOrders(sp);
  const charges = averageCharges(sp);
  const labelR = Math.max(8, bond * 0.24);
  g.save();
  g.lineCap = 'round';
  const lw = Math.max(1.4, bond * 0.045);
  // H-Bindungen (dünn) und H-Atome
  mol.bonds.forEach((b) => {
    if (!compact && (b.a >= sp.atoms.length || b.b >= sp.atoms.length)) {
      const A = pos[b.a]!;
      const B = pos[b.b]!;
      g.strokeStyle = withAlpha(v.th.text, 0.5);
      g.lineWidth = lw * 0.8;
      line(g, A, B, labelR, labelR * 0.8);
    }
  });
  mol.atoms.forEach((a, i) => {
    if (i < sp.atoms.length || compact) return;
    label(v, 'H', pos[i]!.x, pos[i]!.y, { size: Math.max(11, bond * 0.3), align: 'center', color: v.th.muted });
  });
  for (const b of avg) {
    const A = pos[b.a]!;
    const B = pos[b.b]!;
    const id = `${b.a}-${b.b}`;
    const sel = s.selectedBond === id;
    g.strokeStyle = sel ? v.th.series[1]! : v.th.text;
    g.lineWidth = lw;
    const dx = B.x - A.x;
    const dy = B.y - A.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = (-dy / len) * bond * 0.07;
    const ny = (dx / len) * bond * 0.07;
    const whole = Math.floor(b.order + 1e-9);
    const frac = b.order - whole;
    if (whole === 1 && frac < 1e-9) line(g, A, B, labelR, labelR);
    else if (whole === 2 && frac < 1e-9) {
      line(g, { x: A.x + nx, y: A.y + ny }, { x: B.x + nx, y: B.y + ny }, labelR, labelR);
      line(g, { x: A.x - nx, y: A.y - ny }, { x: B.x - nx, y: B.y - ny }, labelR, labelR);
    } else {
      line(g, { x: A.x + nx, y: A.y + ny }, { x: B.x + nx, y: B.y + ny }, labelR, labelR);
      g.setLineDash([lw * 2, lw * 2]);
      line(g, { x: A.x - nx, y: A.y - ny }, { x: B.x - nx, y: B.y - ny }, labelR, labelR);
      g.setLineDash([]);
    }
    const m = mid(A, B);
    v.hit(`bd-${id}`, { x: m.x - 14, y: m.y - 14, w: 28, h: 28 }, v.tr('bondLabel', { a: sp.atoms[b.a]!.el, b: sp.atoms[b.b]!.el }));
    const ring = avg.length >= sp.atoms.length;
    if (showNum && Math.abs(frac) > 1e-9 && !(compact && ring)) {
      // Im Ring nach innen; sonst neben der Bindung (nach außen läge die Zahl auf dem Atom)
      const side = bond * 0.07 + 15;
      // Drei Bindungen (Carbonat): alle Zahlen im gleichen Drehsinn, sonst die freiere Seite
      const c = centroid(pos.slice(0, sp.atoms.length));
      const star = avg.filter((x) => Math.abs(x.order % 1) > 1e-9).length === 3;
      const turn = (m.x - c.x) * dx + (m.y - c.y) * dy >= 0 ? 1 : -1;
      const [p, q] = [turn, -turn].map((dir) => ({ x: m.x - (dy / len) * side * dir, y: m.y + (dx / len) * side * dir }));
      const room = (at: { x: number; y: number }) => Math.min(...pos.slice(0, sp.atoms.length).map((o) => Math.hypot(o.x - at.x, o.y - at.y)));
      const off = ring ? away(m, c, -bond * 0.3) : star || room(p!) >= room(q!) ? p! : q!;
      label(v, v.fmt.num(b.order, 2), off.x, off.y, { size: 11, align: 'center', color: v.th.muted, halo: true });
    }
  }
  g.restore();
  const cen = centroid(pos.slice(0, sp.atoms.length));
  sp.atoms.forEach((a, i) => {
    const p = pos[i]!;
    label(v, a.el, p.x, p.y + 1, { size: Math.max(11, bond * 0.4), align: 'center', weight: 600 });
    const q = charges[i]!;
    if (Math.abs(q) > 1e-9) {
      const o = away(p, sp.atoms.length > 1 ? cen : { x: p.x, y: p.y + 1 }, bond * 0.42);
      label(v, sp.equalWeights ? fractionText(v, q) : q < 0 ? 'δ−' : 'δ+', o.x, o.y - 2, { size: Math.max(11, bond * 0.28), align: 'center', weight: 650, color: q < 0 ? v.th.series[0] : v.th.series[1], halo: true });
    }
  });
  if (sp.charge !== 0) {
    // eckige Klammern um das ganze Ion, Ladung rechts oben
    const xs = pos.map((p) => p.x);
    const ys = pos.map((p) => p.y);
    const x0 = Math.max(box.x + 2, Math.min(...xs) - bond * 0.75);
    const x1 = Math.min(box.x + box.w - 14, Math.max(...xs) + bond * 0.75);
    const y0 = Math.min(...ys) - bond * 0.6;
    const y1 = Math.max(...ys) + bond * 0.6;
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.7);
    g.lineWidth = 1.6;
    for (const [xx, d] of [
      [x0, 1],
      [x1, -1],
    ] as const) {
      g.beginPath();
      g.moveTo(xx + d * 7, y0);
      g.lineTo(xx, y0);
      g.lineTo(xx, y1);
      g.lineTo(xx + d * 7, y1);
      g.stroke();
    }
    g.restore();
    label(v, sp.charge === -2 ? '2−' : sp.charge === -1 ? '−' : '+', x1 + 3, y0 + 4, { size: 14, weight: 650 });
  }
  y = box.y + box.h + 8;
  // Kennzahlen
  const order = delocalizedOrder(sp);
  if (!sp.equalWeights) {
    y += paragraph(v, v.tr('aUnequal'), c.x + 16, y, c.w - 32, { size: 12.5, weight: 600, maxLines: 3 }) + 4;
  } else if (!s.simple) {
    y += paragraph(v, v.tr('aOrder', { o: v.fmt.num(order, 2), n: sp.structures.length }), c.x + 16, y, c.w - 32, { size: 13, weight: 600, maxLines: 2 }) + 4;
  }
  const m = sp.measured;
  if (m && c.y + c.h - y > 80) {
    label(v, v.tr('aLength', { p: m.pair }), c.x + 16, y + 6, { size: 12.5, weight: 600 });
    y += 18;
    const lo = Math.min(m.double, m.pm) - 10;
    const hi = Math.max(m.single, m.pm) + 6;
    const items: [string, number, string][] = [
      [v.tr('aSingle'), m.single, v.th.series[3]!],
      [v.tr('aHere'), m.pm, accent],
      [v.tr('aDouble'), m.double, v.th.series[2]!],
    ];
    // Namensspalte so breit wie der längste Name (höchstens 60 % der Karte)
    const nameW = Math.min((c.w - 32) * 0.6, Math.max(Math.min(150, (c.w - 32) * 0.42), ...items.map(([n]) => measure(v, n, 12.5) + 8)));
    for (const [name, pm, col] of items) {
      hbar(v, c.x + 16, y, c.w - 32, 12, (pm - lo) / (hi - lo), col, { name, nameW, value: `${v.fmt.num(pm, 0)} pm` });
      y += 19;
    }
  }
  y += 4;
  const sel = s.selectedBond;
  if (sel) {
    const [a, b] = sel.split('-').map(Number) as [number, number];
    const o = avg.find((x) => x.a === a && x.b === b)?.order ?? 1;
    paragraph(v, v.tr('aBondInfo', { a: sp.atoms[a]!.el, b: sp.atoms[b]!.el, o: v.fmt.num(o, 2) }), c.x + 16, y, c.w - 32, { size: 12.5, weight: 600, maxLines: 2 });
    y += 36;
  }
  const room = Math.floor((c.y + c.h - y - 6) / 17);
  if (room >= 1) paragraph(v, loc(v, sp.note), c.x + 16, y, c.w - 32, { size: 12.5, color: v.th.muted, maxLines: room, whole: true });
}

function line(g: CanvasRenderingContext2D, a: Point, b: Point, ca: number, cb: number): void {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l = Math.hypot(dx, dy) || 1;
  if (l - ca - cb < 1) return;
  g.beginPath();
  g.moveTo(a.x + (dx / l) * ca, a.y + (dy / l) * ca);
  g.lineTo(b.x - (dx / l) * cb, b.y - (dy / l) * cb);
  g.stroke();
}

/** Ansage für Bildschirmleser. */
export function resonanceAnnouncement(v: { lang: 'de' | 'en' }, id: string, index: number): string {
  const sp = species(id);
  const n = sp.structures.length;
  if (index >= n) return v.lang === 'de' ? `${sp.name.de}: gemittelte Formel, Bindungsordnung ${delocalizedOrder(sp).toFixed(2).replace('.', ',')}` : `${sp.name.en}: averaged formula, bond order ${delocalizedOrder(sp).toFixed(2)}`;
  return v.lang === 'de' ? `${sp.name.de}: Grenzformel ${index + 1} von ${n}` : `${sp.name.en}: resonance structure ${index + 1} of ${n}`;
}
