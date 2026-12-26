/**
 * Ansicht „Mechanismus“: Start, zwei Kettenschritte, Summe und drei
 * Abbruchreaktionen mit Valenzstrichformeln und Halbpfeilen; dazu Bilanz,
 * Kreislauf der Kette, Vergleich Homolyse/Heterolyse und der falsche Weg B.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import {
  checkBalance,
  drawElectronArrow,
  drawGlow,
  drawGrowingArrow,
  drawMolecule,
  drawReactionArrow,
  moleculeById,
  moleculeExtent,
  mechTiming,
  moleculeLayout,
  parseEquation,
  radicalDirections,
  type Molecule,
  type MoleculeStyle,
} from '../../../sim-core/chem';
import { card, cardTitle, formulaSub, formulaUnicode, halogenMolecule, L, label, loc, paragraph, pill, wrap, type View } from './common';
import { addEquations, chainEnergetics, stepEquation, stepPhase, STEPS, type Halogen, type StepKind } from './model';

export interface MechanismState {
  x: Halogen;
  step: number;
  path: 'a' | 'b';
  hetero: boolean;
  style: MoleculeStyle;
  numbers: boolean;
  simple: boolean;
  /** Fortschritt der Pfeil-Animation 0…1 */
  progress: number;
  /** laufende Zeit in s (Pulsieren) */
  time?: number;
}

export const STEP_LABEL: Record<StepKind, ReturnType<typeof L>> = {
  start: L('Start', 'Initiation'),
  chain1: L('Kette 1', 'Propagation 1'),
  chain2: L('Kette 2', 'Propagation 2'),
  sum: L('Summe', 'Sum'),
  term1: L('Abbruch 1', 'Termination 1'),
  term2: L('Abbruch 2', 'Termination 2'),
  term3: L('Abbruch 3', 'Termination 3'),
};

/** Erklärung je Schritt (Platzhalter X = Halogen). */
const STEP_TEXT: Record<StepKind, ReturnType<typeof L>> = {
  start: L(
    'Licht (hν) spaltet die X–X-Bindung gleichmäßig: Jedes Atom behält ein Elektron des Bindungspaars (Homolyse). Es entstehen zwei X-Atome mit je einem ungepaarten Elektron – Radikale. Sie sind ungeladen.',
    'Light (hν) splits the X–X bond evenly: each atom keeps one electron of the bonding pair (homolysis). Two X atoms with one unpaired electron each are formed – radicals. They carry no charge.',
  ),
  chain1: L(
    'Ein X-Radikal holt sich ein H-Atom aus dem Methan. Aus seinem Einzelelektron und einem Elektron der C–H-Bindung entsteht die H–X-Bindung; am Kohlenstoff bleibt ein Einzelelektron: ein Methyl-Radikal.',
    'An X radical takes an H atom from methane. Its single electron and one electron of the C–H bond form the H–X bond; one electron stays at the carbon: a methyl radical.',
  ),
  chain2: L(
    'Das Methyl-Radikal greift ein X₂-Molekül an und bildet die C–X-Bindung. Dabei wird wieder ein X-Radikal frei – es startet den nächsten Kettenschritt 1. Die Kette schließt sich.',
    'The methyl radical attacks an X₂ molecule and forms the C–X bond. A new X radical is released – it starts the next propagation step 1. The chain closes.',
  ),
  sum: L(
    'Addiert man die beiden Kettenschritte, stehen X· und CH₃· links und rechts: Sie kürzen sich heraus. Übrig bleibt die Summengleichung. Radikale sind Zwischenstufen, keine Produkte.',
    'Adding the two propagation steps, X· and CH₃· appear on both sides: they cancel. What remains is the overall equation. Radicals are intermediates, not products.',
  ),
  term1: L('Zwei X-Radikale treffen sich und bilden wieder X₂. Die Kette bricht ab.', 'Two X radicals meet and form X₂ again. The chain stops.'),
  term2: L('Zwei Methyl-Radikale verbinden sich zu Ethan – ein Nebenprodukt, das man im Gemisch findet.', 'Two methyl radicals combine to ethane – a by-product found in the mixture.'),
  term3: L('Ein Methyl-Radikal und ein X-Radikal bilden CH₃X. Auch das beendet eine Kette.', 'A methyl radical and an X radical form CH₃X. This also ends a chain.'),
};

const WRONG_TEXT = L(
  'Weg B: X· würde direkt ein H-Atom verdrängen und sich an den Kohlenstoff setzen. Dabei müsste die starke C–H-Bindung (439 kJ/mol) gespalten werden, gebildet würde nur die schwächere C–X-Bindung. Weg A bildet dagegen die starke H–X-Bindung. Weg B kostet viel mehr Energie und kommt praktisch nicht vor – sonst müsste man H₂ im Gemisch finden.',
  'Path B: X· would push out an H atom directly and attach to the carbon. The strong C–H bond (439 kJ/mol) would have to be broken, while only the weaker C–X bond is formed. Path A forms the strong H–X bond instead. Path B costs much more energy and practically does not occur – otherwise H₂ would be found in the mixture.',
);

type SpeciesKey = 'X2' | 'X' | 'CH4' | 'CH3' | 'HX' | 'CH3X' | 'C2H6' | 'H' | 'Xplus' | 'Xminus';

function species(key: SpeciesKey, x: Halogen): Molecule {
  switch (key) {
    case 'CH4':
      return moleculeById('methane')!;
    case 'CH3':
      return moleculeById('methyl-radical')!;
    case 'C2H6':
      return moleculeById('ethane')!;
    case 'H':
      return moleculeById('hydrogen-atom')!;
    default:
      return halogenMolecule(key, x);
  }
}

interface Side {
  items: { key: SpeciesKey; n?: number }[];
}

function sides(step: StepKind, path: 'a' | 'b'): { left: Side; right: Side; light?: boolean } {
  if (path === 'b' && step === 'chain1') return { left: { items: [{ key: 'X' }, { key: 'CH4' }] }, right: { items: [{ key: 'CH3X' }, { key: 'H' }] } };
  if (path === 'b' && step === 'chain2') return { left: { items: [{ key: 'H' }, { key: 'X2' }] }, right: { items: [{ key: 'HX' }, { key: 'X' }] } };
  switch (step) {
    case 'start':
      return { left: { items: [{ key: 'X2' }] }, right: { items: [{ key: 'X', n: 2 }] }, light: true };
    case 'chain1':
      return { left: { items: [{ key: 'X' }, { key: 'CH4' }] }, right: { items: [{ key: 'HX' }, { key: 'CH3' }] } };
    case 'chain2':
      return { left: { items: [{ key: 'CH3' }, { key: 'X2' }] }, right: { items: [{ key: 'CH3X' }, { key: 'X' }] } };
    case 'sum':
      return { left: { items: [{ key: 'CH4' }, { key: 'X2' }] }, right: { items: [{ key: 'CH3X' }, { key: 'HX' }] } };
    case 'term1':
      return { left: { items: [{ key: 'X' }, { key: 'X' }] }, right: { items: [{ key: 'X2' }] } };
    case 'term2':
      return { left: { items: [{ key: 'CH3' }, { key: 'CH3' }] }, right: { items: [{ key: 'C2H6' }] } };
    case 'term3':
      return { left: { items: [{ key: 'CH3' }, { key: 'X' }] }, right: { items: [{ key: 'CH3X' }] } };
  }
}

interface Placed {
  mol: Molecule;
  cx: number;
  cy: number;
  pos: { x: number; y: number }[];
}

/**
 * Zeichnet eine Gleichung aus Molekülen in das Rechteck. Gibt die Lage der
 * Moleküle der linken Seite zurück (für die Elektronenpfeile).
 */
function drawEquationRow(
  v: View,
  r: Rect,
  s: { left: Side; right: Side; light?: boolean },
  x: Halogen,
  style: MoleculeStyle,
  o: { arrowAbove?: string; dim?: boolean; enter?: number; reveal?: number } = {},
): Placed[] {
  const g = v.g;
  type Item = { mol: Molecule; n: number } | { plus: true } | { arrow: true };
  const items: Item[] = [];
  s.left.items.forEach((it, i) => {
    if (i > 0) items.push({ plus: true });
    items.push({ mol: species(it.key, x), n: it.n ?? 1 });
  });
  items.push({ arrow: true });
  s.right.items.forEach((it, i) => {
    if (i > 0) items.push({ plus: true });
    items.push({ mol: species(it.key, x), n: it.n ?? 1 });
  });
  // Breite in Bindungslängen
  const extW = (m: Molecule) => {
    const e = moleculeExtent(m, style);
    return e.maxX - e.minX + (style === 'lewis' ? 0.6 : 0.3);
  };
  const extH = (m: Molecule) => {
    const e = moleculeExtent(m, style);
    return e.maxY - e.minY + (style === 'lewis' ? 0.6 : 0.3);
  };
  const plusW = 26;
  const arrowW = 58;
  const coefW = 18;
  let units = 0;
  let fixed = 0;
  let maxH = 0;
  for (const it of items) {
    if ('mol' in it) {
      units += extW(it.mol);
      maxH = Math.max(maxH, extH(it.mol));
      if (it.n > 1) fixed += coefW;
    } else fixed += 'plus' in it ? plusW : arrowW;
  }
  const rowBond = Math.min(96, (r.w - fixed - 10) / units, (r.h - 8) / maxH);
  // Gestapelt: Edukte oben, Pfeil nach unten, Produkte darunter – nur wenn die Formeln dadurch deutlich größer werden
  const arrowH = 48;
  const sizeOf = (list: Item[]) => {
    let u = 0;
    let f = 0;
    for (const it of list) {
      if ('mol' in it) {
        u += extW(it.mol);
        if (it.n > 1) f += coefW;
      } else f += plusW;
    }
    return { u, f };
  };
  const at = items.findIndex((it) => 'arrow' in it);
  const rows = [sizeOf(items.slice(0, at)), sizeOf(items.slice(at + 1))];
  const stackBond = Math.min(72, ...rows.map((row) => (r.w - row.f - 10) / row.u), (r.h - arrowH - 8) / 2 / maxH);
  const stacked = stackBond > rowBond * 1.25;
  const bond = Math.max(14, stacked ? stackBond : rowBond);
  const widthOf = (row: { u: number; f: number }) => row.f + row.u * bond;
  const rowH = maxH * bond + 4;
  const blockY = r.y + (r.h - 2 * rowH - arrowH) / 2;
  let cx = r.x + (r.w - (stacked ? widthOf(rows[0]!) : fixed + units * bond)) / 2;
  let cy = stacked ? blockY + rowH / 2 : r.y + r.h / 2;
  const placed: Placed[] = [];
  let leftSide = true;
  // Übergang: linke Seite gleitet herein, Reaktionspfeil und rechte Seite erscheinen nach dem Elektronenfluss
  const enter = o.enter ?? 1;
  const reveal = o.reveal ?? 1;
  const base = o.dim ? 0.45 : 1;
  g.save();
  g.globalAlpha = base * enter;
  g.translate((1 - enter) * 40, 0);
  for (const it of items) {
    if (!leftSide) g.globalAlpha = base * reveal;
    if ('plus' in it) {
      label(v, '+', cx + plusW / 2, cy, { size: 20, align: 'center' });
      cx += plusW;
    } else if ('arrow' in it) {
      g.globalAlpha = base * Math.max(enter * 0.4, Math.min(1, reveal * 2));
      const above = o.arrowAbove ?? (s.light ? 'hν' : undefined);
      leftSide = false;
      if (stacked) {
        const ax = r.x + r.w / 2;
        const top = blockY + rowH;
        drawReactionArrow(g, ax, top + 6, ax, top + arrowH - 6, { color: v.th.text, lineWidth: 1.8, head: 11, theme: v.th });
        if (above) label(v, above, ax + 14, top + arrowH / 2, { size: 15 });
        cx = r.x + (r.w - widthOf(rows[1]!)) / 2;
        // Produkte gleiten aus dem Pfeil heraus
        cy = blockY + rowH + arrowH + rowH / 2 - (1 - reveal) * 24;
      } else {
        drawReactionArrow(g, cx + 8, cy, cx + arrowW - 8, cy, { color: v.th.text, lineWidth: 1.8, head: 11, above, theme: v.th });
        cx += arrowW;
        // Produkte gleiten aus dem Pfeil heraus
        cx -= (1 - reveal) * 24;
      }
    } else {
      if (it.n > 1) {
        label(v, String(it.n), cx + coefW / 2, cy, { size: 18, align: 'center', weight: 600 });
        cx += coefW;
      }
      const w = extW(it.mol) * bond;
      const mcx = cx + w / 2;
      const opts = { style, cx: mcx, cy, bond, colors: v.colors, theme: v.th, colorLabels: true, lonePairs: true, radicalColor: v.th.series[1] };
      drawMolecule(g, it.mol, opts);
      if (leftSide) placed.push({ mol: it.mol, cx: mcx, cy, pos: moleculeLayout(it.mol, opts) });
      cx += w;
    }
  }
  g.restore();
  return placed;
}

/** Position eines Radikalelektrons (Punkt) am Atom `index`. */
function radicalPoint(p: Placed, index: number, bond: number): { x: number; y: number } {
  const dirs = radicalDirections(p.mol, index);
  const a = dirs[0] ?? 0;
  const size = Math.max(10, Math.min(30, bond * 0.42));
  const at = p.pos[index]!;
  return { x: at.x + Math.cos(a) * size * 0.68, y: at.y + Math.sin(a) * size * 0.68 };
}

function mid(a: { x: number; y: number }, b: { x: number; y: number }, f = 0.5): { x: number; y: number } {
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
}

/** Halbpfeile (Fischhaken) für die linke Seite eines Schritts. */
function drawElectronFlow(v: View, step: StepKind, path: 'a' | 'b', placed: Placed[], progress: number, time = 0): void {
  if (placed.length === 0 || step === 'sum') return;
  const color = v.th.series[1]!;
  const tm = mechTiming(progress);
  const flow = progress < 1 ? tm.flow : undefined;
  // Halbpfeile wachsen nacheinander entlang ihrer Kurve; dann wandert je ein Elektron
  const specs: [{ x: number; y: number }, { x: number; y: number }, number][] = [];
  const arrow = (from: { x: number; y: number }, to: { x: number; y: number }, bend: number) => {
    specs.push([from, to, bend]);
  };
  const flush = () => {
    specs.forEach(([from, to, bend], i) => {
      const local = Math.max(0, Math.min(1, tm.grow * specs.length - i));
      if (local <= 0) return;
      if (flow !== undefined && flow > 0 && flow < 1) drawGlow(v.g, to.x, to.y, 26, color, Math.sin(Math.PI * flow) * 0.8, time);
      drawGrowingArrow(v.g, { halo: v.th.bg, from, to, kind: 'single', bend, color, lineWidth: 1.8, head: 9, grow: local, flow, glow: flow !== undefined ? 0.7 : 0 });
    });
  };
  const bondOf = (p: Placed) => {
    if (p.pos.length < 2) return 40;
    return Math.hypot(p.pos[1]!.x - p.pos[0]!.x, p.pos[1]!.y - p.pos[0]!.y);
  };
  if (step === 'start') {
    const m = placed[0]!;
    const a = m.pos[0]!;
    const b = m.pos[1]!;
    const c = mid(a, b);
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    const top = { x: c.x, y: c.y - d * 0.12 };
    arrow(top, { x: a.x + d * 0.1, y: a.y - d * 0.5 }, -0.45);
    arrow(top, { x: b.x - d * 0.1, y: b.y - d * 0.5 }, 0.45);
    flush();
    return;
  }
  if (step === 'chain1') {
    const xr = placed[0]!;
    const ch = placed[1]!;
    const bond = bondOf(ch);
    // H-Atom auf der Seite des Radikals (kleinstes x)
    let hi = 1;
    for (let i = 1; i < ch.pos.length; i++) if (ch.mol.atoms[i]!.el === 'H' && ch.pos[i]!.x < ch.pos[hi]!.x) hi = i;
    const h = ch.pos[hi]!;
    const c = ch.pos[0]!;
    const dot = radicalPoint(xr, 0, bond);
    const gap = mid(dot, h, 0.6);
    arrow(dot, gap, -0.45);
    const bm = mid(c, h);
    if (path === 'a') {
      arrow(bm, { x: (h.x + gap.x) / 2, y: h.y + 6 }, -0.5);
      arrow(bm, { x: c.x - 4, y: c.y + 10 }, 0.6);
    } else {
      // Weg B: Angriff am Kohlenstoff, H wird herausgedrängt
      arrow({ x: dot.x, y: dot.y + 6 }, { x: c.x - 8, y: c.y + 14 }, 0.4);
      arrow(bm, { x: h.x, y: h.y - 10 }, -0.6);
    }
    flush();
    return;
  }
  if (step === 'chain2') {
    const rad = placed[0]!;
    const x2 = placed[1]!;
    const bond = bondOf(x2);
    const dot = radicalPoint(rad, 0, bond);
    const a = x2.pos[0]!;
    const b = x2.pos[1]!;
    arrow(dot, mid(dot, a, 0.7), -0.45);
    const bm = mid(a, b);
    arrow({ x: bm.x, y: bm.y + 4 }, { x: a.x + 4, y: a.y + 14 }, 0.55);
    arrow({ x: bm.x, y: bm.y - 4 }, { x: b.x - 2, y: b.y - 14 }, 0.55);
    flush();
    return;
  }
  // Abbruch: zwei Radikale, Elektronen zur Mitte
  if (placed.length >= 2) {
    const p0 = placed[0]!;
    const p1 = placed[1]!;
    const bond = Math.max(bondOf(p0), bondOf(p1));
    const i0 = p0.mol.atoms.findIndex((a) => (a.radical ?? 0) > 0);
    const i1 = p1.mol.atoms.findIndex((a) => (a.radical ?? 0) > 0);
    const d0 = radicalPoint(p0, Math.max(0, i0), bond);
    const d1 = radicalPoint(p1, Math.max(0, i1), bond);
    const m = mid(d0, d1);
    arrow(d0, { x: m.x - 3, y: m.y }, -0.5);
    arrow(d1, { x: m.x + 3, y: m.y }, -0.5);
  }
  flush();
}

/** Kreislauf der Kette: X· → (Kette 1) → CH₃· → (Kette 2) → X·. */
function drawCycle(v: View, r: Rect, s: MechanismState): void {
  const g = v.g;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2 + 6;
  // seitlich Platz für „CH₃·“ neben dem Kreis
  const rad = Math.max(30, Math.min(r.w / 2 - 46, r.h / 2 - 30));
  const step = STEPS[s.step]!;
  const c1 = v.th.series[0]!;
  const c2 = v.th.series[2]!;
  g.save();
  g.lineWidth = 3;
  // obere Hälfte: Kette 1, untere: Kette 2
  for (const [k, from, to, color] of [
    ['chain1', Math.PI, 2 * Math.PI, c1],
    ['chain2', 0, Math.PI, c2],
  ] as const) {
    const active = step === k || step === 'sum';
    g.strokeStyle = active ? color : withAlpha(color, 0.4);
    g.lineWidth = active ? 4 : 2.5;
    g.beginPath();
    g.arc(cx, cy, Math.max(0, rad), from + 0.32, to - 0.32);
    g.stroke();
    const ang = to - 0.32;
    const ex = cx + Math.cos(ang) * rad;
    const ey = cy + Math.sin(ang) * rad;
    g.fillStyle = g.strokeStyle;
    g.save();
    g.translate(ex, ey);
    g.rotate(ang + Math.PI / 2);
    g.beginPath();
    g.moveTo(4, 0);
    g.lineTo(-7, -6);
    g.lineTo(-7, 6);
    g.closePath();
    g.fill();
    g.restore();
    v.hit(k, { x: cx - rad, y: k === 'chain1' ? cy - rad - 14 : cy + 4, w: 2 * rad, h: rad + 10 }, loc(v, STEP_LABEL[k]));
  }
  g.restore();
  // Das Radikal läuft beim Abspielen über den aktiven Bogen
  if ((step === 'chain1' || step === 'chain2') && s.progress < 1) {
    const t = mechTiming(s.progress).move;
    const a0 = step === 'chain1' ? Math.PI : 0;
    const ang = a0 + 0.32 + (Math.PI - 0.64) * t;
    const px = cx + Math.cos(ang) * rad;
    const py = cy + Math.sin(ang) * rad;
    drawGlow(g, px, py, 22, v.th.series[1]!, 1, s.time ?? 0);
    g.save();
    g.fillStyle = v.th.series[1]!;
    g.beginPath();
    g.arc(px, py, 5, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  const x = s.x;
  label(v, formulaSub(`${x}·`), cx - rad - 4, cy, { size: 15, align: 'right', weight: 650, color: v.th.series[1] });
  label(v, formulaSub('CH3·'), cx + rad + 4, cy, { size: 15, align: 'left', weight: 650, color: v.th.series[1] });
  label(v, `+ ${formulaSub('CH4')}`, cx, cy - rad - 22, { size: 12.5, align: 'center', color: c1 });
  label(v, `→ ${formulaSub(`H${x}`)}`, cx, cy - rad + 16, { size: 12, align: 'center', color: v.th.muted });
  label(v, `+ ${formulaSub(`${x}2`)}`, cx, cy + rad - 14, { size: 12, align: 'center', color: v.th.muted });
  label(v, `→ ${formulaSub(`CH3${x}`)}`, cx, cy + rad + 22, { size: 12.5, align: 'center', color: c2 });
}

/** Bilanzzeile einer Teilgleichung. */
function balanceLine(v: View, eq: string, x: number, y: number, w = 9999): void {
  const parsed = parseEquation(eq);
  const b = checkBalance(parsed);
  const count = (side: typeof parsed.reactants) => {
    const c: Record<string, number> = {};
    for (const t of side) for (const [el, n] of Object.entries(t.formula.atoms)) c[el] = (c[el] ?? 0) + n * t.coefficient;
    return Object.entries(c)
      .sort()
      .map(([el, n]) => `${n} ${el}`)
      .join(', ');
  };
  const charge = parsed.reactants.reduce((s, t) => s + t.formula.charge * t.coefficient, 0);
  const text = v.tr('balance', { l: count(parsed.reactants), r: count(parsed.products), q: charge === 0 ? '0' : String(charge) });
  const full = `${text} ${b.balanced ? '✓' : '✗'}`;
  const shown = w < 520 ? `${v.tr('balanceShort', { q: charge === 0 ? '0' : String(charge) })} ${b.balanced ? '✓' : '✗'}` : full;
  label(v, shown, x, y, { size: 12, color: b.balanced ? v.th.series[2] : v.th.series[1] });
}

export function drawMechanism(v: View, r: Rect, s: MechanismState): void {
  const step = STEPS[s.step] ?? 'start';
  const x = s.x;
  // Breit nach Seitenverhältnis (Handbuch): bei 700 px Fenster ≈ 610 × 370, gestapelt würde alles flachgedrückt
  const wide = r.w >= 600 && r.w / r.h >= 1.1;
  const pad = 12;
  // Schritt-Leiste
  const chipH = 28;
  let cx = r.x + pad;
  let cy = r.y + pad;
  STEPS.forEach((k, i) => {
    const text = loc(v, STEP_LABEL[k]);
    v.g.font = `500 12.5px ${v.th.font}`;
    const ww = Math.max(64, v.g.measureText(text).width + 28);
    if (cx + ww > r.x + r.w - pad) {
      cx = r.x + pad;
      cy += chipH + 6;
    }
    const phase = stepPhase(k);
    const color = phase === 'start' ? v.th.series[3]! : phase === 'chain' ? v.th.series[0]! : phase === 'sum' ? v.th.series[4]! : v.th.series[1]!;
    pill(v, `st${i}`, { x: cx, y: cy, w: ww, h: chipH }, text, { active: i === s.step, color });
    cx += ww + 6;
  });
  const top = cy + chipH + 10;
  const cycleW = wide ? Math.min(215, r.w * 0.26) : 0;
  const main: Rect = { x: r.x + pad, y: top, w: r.w - 2 * pad - (cycleW ? cycleW + pad : 0), h: r.y + r.h - top - pad };
  card(v, main, v.th.series[0]);
  const phase = stepPhase(step);
  const title = `${loc(v, STEP_LABEL[step])} · ${loc(v, phase === 'start' ? L('Startreaktion', 'initiation') : phase === 'chain' ? L('Kettenfortpflanzung', 'propagation') : phase === 'sum' ? L('Summengleichung', 'overall equation') : L('Kettenabbruch', 'termination'))}`;
  let y = cardTitle(v, main, s.path === 'b' && (step === 'chain1' || step === 'chain2') ? `${title} · ${v.tr('pathB')}` : title, v.th.series[0]);
  const inner = { x: main.x + 14, w: main.w - 28 };
  const expText = formulaUnicode((s.path === 'b' && (step === 'chain1' || step === 'chain2') ? loc(v, WRONG_TEXT) : loc(v, STEP_TEXT[step])).replace(/X/g, x));
  // Erklärtext mindestens in 11 px ganz zeigen: Höhe nach Zeilenzahl (Standard 92 px)
  // am Handy (hohe Zeichenfläche) gleich in 13 px rechnen
  const textH = inner.w < 520 ? Math.max(92, wrap(v, expText, inner.w, 13).length * 18 + 8) : Math.max(92, wrap(v, expText, inner.w, 11).length * 15 + 8);
  const rowsAvail = main.y + main.h - y - textH - 10;
  if (step === 'sum') {
    // Zwei Kettenschritte untereinander, gekürzte Teilchen durchgestrichen
    const e1 = stepEquation('chain1', x, s.path);
    const e2 = stepEquation('chain2', x, s.path);
    const sum = addEquations(e1, e2);
    const rowH = Math.min(30, rowsAvail / 4);
    const eqLine = (eq: string, yy: number) => {
      const [l, rr] = eq.split('->');
      const terms = (side: string) => side.trim().split(' + ');
      let xx = inner.x + 10;
      const put = (term: string) => {
        const t = term.trim();
        const struck = sum.cancelled.some((c) => t.endsWith(c));
        const txt = formulaSub(t);
        const w = label(v, txt, xx, yy, { size: 16 });
        if (struck) {
          v.g.save();
          v.g.strokeStyle = v.th.series[1]!;
          v.g.lineWidth = 2;
          v.g.beginPath();
          v.g.moveTo(xx - 2, yy + 5);
          v.g.lineTo(xx + w + 2, yy - 5);
          v.g.stroke();
          v.g.restore();
        }
        xx += w;
      };
      terms(l!).forEach((t, i) => {
        if (i > 0) xx += label(v, ' + ', xx, yy, { size: 16 });
        put(t);
      });
      xx += label(v, '  →  ', xx, yy, { size: 16 });
      terms(rr!).forEach((t, i) => {
        if (i > 0) xx += label(v, ' + ', xx, yy, { size: 16 });
        put(t);
      });
    };
    eqLine(e1, y + rowH * 0.6);
    eqLine(e2, y + rowH * 1.6);
    v.g.save();
    v.g.strokeStyle = v.th.axis;
    v.g.lineWidth = 1.5;
    v.g.beginPath();
    v.g.moveTo(inner.x + 6, y + rowH * 2.2);
    v.g.lineTo(inner.x + Math.min(inner.w - 6, 420), y + rowH * 2.2);
    v.g.stroke();
    v.g.restore();
    label(v, `Σ`, inner.x - 2, y + rowH * 2.9, { size: 16, weight: 700, color: v.th.series[4] });
    const rowRect = { x: inner.x + 14, y: y + rowH * 2.3, w: inner.w - 14, h: Math.max(40, rowsAvail - rowH * 2.3 - 24) };
    drawEquationRow(v, rowRect, sides('sum', 'a'), x, s.style, { enter: mechTiming(s.progress).enter, reveal: mechTiming(s.progress).move });
    y = rowRect.y + rowRect.h;
    if (s.path === 'b') label(v, v.tr('sumB'), inner.x, y + 4, { size: 12, color: v.th.series[1] });
    label(v, v.tr('cancelled', { list: sum.cancelled.map((c) => formulaSub(c)).join(', ') }), inner.x, y + 18, { size: 12.5, color: v.th.muted });
    y += 26;
  } else {
    const showHet = s.hetero && step === 'start' && !s.simple;
    const rowH = showHet ? rowsAvail * 0.52 : rowsAvail;
    const rowRect = { x: inner.x, y, w: inner.w, h: Math.max(50, rowH - (inner.w < 520 ? 38 : 20)) };
    const tm = mechTiming(s.progress);
    const placed = drawEquationRow(v, rowRect, sides(step, s.path), x, s.style, { enter: tm.enter, reveal: tm.move });
    drawElectronFlow(v, step, s.path, placed, s.progress, s.time);
    const eq = stepEquation(step, x, s.path);
    y = rowRect.y + rowRect.h;
    balanceLine(v, eq, inner.x, y + 4, inner.w);
    if (s.numbers && (step === 'chain1' || step === 'chain2' || step === 'start')) {
      const e = chainEnergetics(x);
      const dH = step === 'start' ? e.start : s.path === 'b' ? (step === 'chain1' ? e.wrong1 : e.wrong2) : step === 'chain1' ? e.step1 : e.step2;
      const narrow = inner.w < 520;
      if (narrow) y += 18;
      label(v, `Δ_{r}H = ${v.fmt.signed(dH, 1)} kJ/mol`, narrow ? inner.x : inner.x + inner.w, y + 4, { size: 13, align: narrow ? 'left' : 'right', weight: 650, color: dH > 0 ? v.th.series[1] : v.th.series[2] });
    }
    y += 16;
    if (showHet) {
      const hr = { x: inner.x, y: y + 6, w: inner.w, h: Math.max(44, rowsAvail - rowH - 12) };
      v.g.save();
      v.g.strokeStyle = withAlpha(v.th.text, 0.15);
      v.g.setLineDash([5, 4]);
      roundRect(v.g, hr.x, hr.y, hr.w, hr.h, 10);
      v.g.stroke();
      v.g.restore();
      const headH = paragraph(v, v.tr('hetero'), hr.x + 10, hr.y + 6, hr.w - 20, { size: 12, color: v.th.muted, weight: 600, maxLines: 3 });
      const placedH = drawEquationRow(v, { x: hr.x, y: hr.y + 8 + headH, w: hr.w, h: hr.h - 12 - headH }, { left: { items: [{ key: 'X2' }] }, right: { items: [{ key: 'Xplus' }, { key: 'Xminus' }] } }, x, s.style, { arrowAbove: '', dim: true });
      if (placedH[0]) {
        const a = placedH[0].pos[0]!;
        const b = placedH[0].pos[1]!;
        const m = mid(a, b);
        drawElectronArrow(v.g, { from: { x: m.x, y: m.y - 4 }, to: { x: b.x, y: b.y - 14 }, kind: 'pair', bend: -0.6, color: withAlpha(v.th.series[0]!, 0.7), lineWidth: 1.8, head: 9 });
      }
      y = hr.y + hr.h + 2;
    }
  }
  // Erklärung
  paragraph(v, expText, inner.x, Math.max(y + 6, main.y + main.h - textH), inner.w, { size: 13, maxLines: Math.max(5, Math.floor(textH / 17)) });
  if (cycleW) {
    const cr: Rect = { x: main.x + main.w + pad, y: top, w: cycleW, h: main.h };
    card(v, cr);
    const ty = cardTitle(v, cr, v.tr('cycle'));
    drawCycle(v, { x: cr.x, y: ty, w: cr.w, h: Math.min(cr.h - (ty - cr.y) - 70, cr.w) }, s);
    paragraph(v, v.tr('cycleText'), cr.x + 12, cr.y + cr.h - 70, cr.w - 24, { size: 12, color: v.th.muted, maxLines: 4 });
  }
}

/** Kurzer Text des aktuellen Schritts (für Ansage und Beschreibung). */
export function mechanismAnnouncement(v: Pick<View, 'lang'>, s: Pick<MechanismState, 'x' | 'step' | 'path'>): string {
  const step = STEPS[s.step] ?? 'start';
  const eq = formulaUnicode(stepEquation(step, s.x, s.path).replace('->', '→'));
  return `${STEP_LABEL[step][v.lang]}: ${eq}`;
}

