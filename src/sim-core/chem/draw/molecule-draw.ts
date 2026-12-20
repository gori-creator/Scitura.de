/**
 * Vier Darstellungen derselben Molekülbeschreibung:
 * - `lewis`: Strukturformel (Valenzstrichformel) mit freien Elektronenpaaren,
 *   Formal- und Partialladungen
 * - `skeletal`: Skelettformel (C und an C gebundene H weggelassen)
 * - `ballstick`: Kugel-Stab-Modell
 * - `spacefill`: Kalottenmodell
 */
import { subText, withAlpha } from '../../draw';
import { elementBySymbol } from '../elements';
import { drawSphere, labelColorOn, type ChemTheme } from './atoms';
import { atomColor, mixColor, type AtomColors } from './colors';
import { electronSlots, freeDirections, lonePairs, neighborAngles, neighbors, partialCharges, type Molecule } from './molecule';

export type MoleculeStyle = 'lewis' | 'skeletal' | 'ballstick' | 'spacefill';

export interface MoleculeDrawOptions {
  style: MoleculeStyle;
  /** Mitte der Zeichnung */
  cx: number;
  cy: number;
  /** Länge einer Bindung in px */
  bond: number;
  colors: AtomColors;
  theme: ChemTheme;
  /** Freie Elektronenpaare zeigen (nur Strukturformel; Standard ja) */
  lonePairs?: boolean;
  /** Freie Elektronenpaare als Strich (Valenzstrichformel, Standard) oder als zwei Punkte (Lewis) */
  lonePairStyle?: 'line' | 'dots';
  /** δ+ und δ− an polaren Bindungen (nur Strukturformel; Standard nein) */
  partialCharges?: boolean;
  /** Elementsymbole in Atomfarben (Strukturformel; Standard nein, dann Schriftfarbe) */
  colorLabels?: boolean;
  /** Drehung in der Bildebene (Bogenmaß) */
  rotation?: number;
  /** Farbe des Radikalpunkts (Einzelelektron); Standard Schriftfarbe */
  radicalColor?: string;
}

/* ------------------------------------------------------------------ */
/* Größen und Einpassen                                                */
/* ------------------------------------------------------------------ */

/** Kugelradius im Kugel-Stab-Modell (in Bindungslängen) aus dem Kovalenzradius. */
export function ballRadius(symbol: string): number {
  const r = elementBySymbol(symbol)?.radius ?? 76;
  return 0.12 + 0.0018 * r;
}

/**
 * Kugelradius im Kalottenmodell (in Bindungslängen). Genähert aus dem
 * Kovalenzradius (C ≈ 0,8, H ≈ 0,6 Bindungslängen); die Elementdaten enthalten
 * noch keine Van-der-Waals-Radien.
 */
export function spaceFillRadius(symbol: string): number {
  const r = elementBySymbol(symbol)?.radius ?? 76;
  return 0.45 + 0.0046 * r;
}

/** Welche Atome eine Darstellung zeigt (Skelettformel: ohne H an Kohlenstoff). */
function visibleAtoms(mol: Molecule, style: MoleculeStyle): boolean[] {
  if (style !== 'skeletal') return mol.atoms.map(() => true);
  return mol.atoms.map((_, i) => !isFoldedHydrogen(mol, i));
}

/** H, das in der Skelettformel im Etikett seines Nachbarn aufgeht (oder bei C wegfällt). */
function isFoldedHydrogen(mol: Molecule, index: number): boolean {
  if (mol.atoms[index]!.el !== 'H') return false;
  const n = neighbors(mol, index);
  return n.length === 1 && mol.atoms[n[0]!]!.el !== 'H';
}

/** Ausdehnung der Zeichnung in Bindungslängen (um die Mitte der Atome). */
export function moleculeExtent(mol: Molecule, style: MoleculeStyle): { minX: number; maxX: number; minY: number; maxY: number } {
  const vis = visibleAtoms(mol, style);
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  mol.atoms.forEach((a, i) => {
    if (!vis[i]) return;
    const r = style === 'spacefill' ? spaceFillRadius(a.el) : style === 'ballstick' ? ballRadius(a.el) : style === 'lewis' ? 0.45 : 0.3;
    minX = Math.min(minX, a.x - r);
    maxX = Math.max(maxX, a.x + r);
    minY = Math.min(minY, a.y - r);
    maxY = Math.max(maxY, a.y + r);
  });
  if (!Number.isFinite(minX)) return { minX: -0.5, maxX: 0.5, minY: -0.5, maxY: 0.5 };
  return { minX, maxX, minY, maxY };
}

/** Bindungslänge in px, damit das Molekül in ein Rechteck passt (höchstens `max`). */
export function fitMolecule(mol: Molecule, style: MoleculeStyle, w: number, h: number, max = 60): number {
  const e = moleculeExtent(mol, style);
  // Strukturformel: Platz für Elektronenpaare und Ladungen
  const pad = style === 'lewis' ? 0.5 : style === 'skeletal' ? 0.4 : 0.1;
  const bw = e.maxX - e.minX + 2 * pad;
  const bh = e.maxY - e.minY + 2 * pad;
  return Math.max(4, Math.min(max, w / bw, h / bh));
}

/* ------------------------------------------------------------------ */
/* Zeichnen                                                            */
/* ------------------------------------------------------------------ */

/**
 * Lage der Atome in px für eine Zeichnung mit diesen Optionen (z. B. um
 * Elektronenpfeile oder Beschriftungen an Atome zu hängen).
 */
export function moleculeLayout(mol: Molecule, o: Pick<MoleculeDrawOptions, 'style' | 'cx' | 'cy' | 'bond' | 'rotation'>): { x: number; y: number; z: number }[] {
  const e = moleculeExtent(mol, o.style);
  const mx = (e.minX + e.maxX) / 2;
  const my = (e.minY + e.maxY) / 2;
  const rot = o.rotation ?? 0;
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  return mol.atoms.map((a) => {
    const dx = a.x - mx;
    const dy = a.y - my;
    return { x: o.cx + (dx * cos - dy * sin) * o.bond, y: o.cy + (dx * sin + dy * cos) * o.bond, z: a.z ?? 0 };
  });
}

/** Zeichnet ein Molekül in einer der vier Darstellungen. */
export function drawMolecule(g: CanvasRenderingContext2D, mol: Molecule, o: MoleculeDrawOptions): void {
  const P = moleculeLayout(mol, o);
  const rotated: Molecule = { ...mol, atoms: mol.atoms.map((a, i) => ({ ...a, x: P[i]!.x, y: P[i]!.y })) };
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  switch (o.style) {
    case 'lewis':
      drawLewis(g, rotated, o);
      break;
    case 'skeletal':
      drawSkeletal(g, rotated, o);
      break;
    case 'ballstick':
      drawBallStick(g, rotated, P, o);
      break;
    case 'spacefill':
      drawSpaceFill(g, rotated, P, o);
      break;
  }
  g.restore();
}

/**
 * Seite, zu der die zweite Linie einer Mehrfachbindung rückt: +1/−1 zur Seite der
 * übrigen Nachbarn (z. B. ins Ringinnere), 0 = mittig.
 */
export function doubleBondSide(mol: Molecule, a: number, b: number): -1 | 0 | 1 {
  const A = mol.atoms[a]!;
  const B = mol.atoms[b]!;
  const nx = -(B.y - A.y);
  const ny = B.x - A.x;
  let sum = 0;
  let count = 0;
  for (const [atom, other] of [[a, b], [b, a]] as const) {
    for (const n of neighbors(mol, atom)) {
      if (n === other) continue;
      const N = mol.atoms[n]!;
      const at = mol.atoms[atom]!;
      const side = Math.sign((N.x - at.x) * nx + (N.y - at.y) * ny);
      sum += side;
      count++;
    }
  }
  // Mittig, wenn eine Seite endständig ist oder die Nachbarn sich aufheben
  const terminal = neighbors(mol, a).length === 1 || neighbors(mol, b).length === 1;
  if (terminal || sum === 0 || count === 0) return 0;
  return sum > 0 ? 1 : -1;
}

/** Linie von p nach q, an den Enden um `ca` bzw. `cb` px gekürzt. */
function segment(g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, ca: number, cb: number, k = 1): void {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  if (len - ca - cb <= 0.5) return;
  const sx = x1 + ux * ca;
  const sy = y1 + uy * ca;
  g.beginPath();
  g.moveTo(sx, sy);
  g.lineTo(sx + (x2 - ux * cb - sx) * k, sy + (y2 - uy * cb - sy) * k);
  g.stroke();
}

/** Weiches Ein- und Auslaufen (kubisch) für wachsende Bindungen. */
const smooth3 = (x: number): number => {
  const c = x < 0 ? 0 : x > 1 ? 1 : x;
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};
const part = (x: number, a: number, b: number): number => smooth3((x - a) / (b - a));

/** Bindungsstriche (Einfach-, Doppel-, Dreifachbindung). */
function drawBondLines(g: CanvasRenderingContext2D, mol: Molecule, cut: (i: number) => number, gap: number, skeletal: boolean): void {
  for (const b of mol.bonds) {
    const A = mol.atoms[b.a]!;
    const B = mol.atoms[b.b]!;
    const len = Math.hypot(B.x - A.x, B.y - A.y) || 1;
    const nx = -(B.y - A.y) / len;
    const ny = (B.x - A.x) / len;
    const ca = cut(b.a);
    const cb = cut(b.b);
    const grow = b.grow ?? 1;
    if (b.order === 1) {
      segment(g, A.x, A.y, B.x, B.y, ca, cb, smooth3(grow));
      continue;
    }
    if (b.order === 2 && grow < 1) {
      // erste Linie liegt schon; die zweite löst sich von ihr und wächst von a nach b
      const s = part(grow, 0, 0.4);
      const p = part(grow, 0.25, 1);
      const side = doubleBondSide(mol, b.a, b.b);
      if (side === 0) {
        const o1 = -0.5 * gap * s;
        const o2 = 0.5 * gap * s;
        segment(g, A.x + nx * o1, A.y + ny * o1, B.x + nx * o1, B.y + ny * o1, ca, cb);
        if (p > 0) segment(g, A.x + nx * o2, A.y + ny * o2, B.x + nx * o2, B.y + ny * o2, ca, cb, p);
      } else {
        segment(g, A.x, A.y, B.x, B.y, ca, cb);
        const inset = skeletal ? len * 0.14 : len * 0.08;
        const o2 = gap * side * s;
        if (p > 0) segment(g, A.x + nx * o2, A.y + ny * o2, B.x + nx * o2, B.y + ny * o2, Math.max(ca, inset * s), Math.max(cb, inset * s), p);
      }
      continue;
    }
    if (b.order === 3) {
      for (const k of [-1, 0, 1]) segment(g, A.x + nx * gap * k, A.y + ny * gap * k, B.x + nx * gap * k, B.y + ny * gap * k, ca, cb);
      continue;
    }
    const side = doubleBondSide(mol, b.a, b.b);
    if (side === 0) {
      for (const k of [-0.5, 0.5]) segment(g, A.x + nx * gap * k, A.y + ny * gap * k, B.x + nx * gap * k, B.y + ny * gap * k, ca, cb);
    } else {
      segment(g, A.x, A.y, B.x, B.y, ca, cb);
      // Innere Linie etwas kürzer (an Ecken ohne Etikett deutlich)
      const inset = skeletal ? len * 0.14 : len * 0.08;
      segment(g, A.x + nx * gap * side, A.y + ny * gap * side, B.x + nx * gap * side, B.y + ny * gap * side, Math.max(ca, inset), Math.max(cb, inset));
    }
  }
}

/** Richtung der größten freien Lücke um ein Atom (für Ladungen, δ und Etiketten). */
function freeSpot(mol: Molecule, index: number, extra: readonly number[] = []): number {
  return freeDirections([...neighborAngles(mol, index), ...extra], 1, -Math.PI / 4)[0]!;
}

function drawLewis(g: CanvasRenderingContext2D, mol: Molecule, o: MoleculeDrawOptions): void {
  const t = o.theme;
  const size = Math.max(10, Math.min(30, o.bond * 0.42));
  const lw = Math.max(1.2, Math.min(2.6, o.bond * 0.045));
  const labelR = size * 0.55;
  g.strokeStyle = t.text;
  g.lineWidth = lw;
  drawBondLines(g, mol, () => labelR, Math.max(3, o.bond * 0.12), false);
  const pairs = lonePairs(mol);
  const partial = o.partialCharges ? partialCharges(mol) : null;
  mol.atoms.forEach((a, i) => {
    const color = o.colorLabels ? labelInk(atomColor(o.colors, a.el), t) : t.text;
    g.font = `500 ${size}px ${t.font}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = color;
    g.fillText(a.el, a.x, a.y + size * 0.04);
    // Freie Elektronenpaare
    // Radikal: Einzelelektron(en) und Paare teilen sich die Lücken (Einzelelektron zuerst)
    const slots = a.radical ? electronSlots(mol, i) : null;
    const lpDirs = o.lonePairs === false ? [] : slots ? slots.pairs : freeDirections(neighborAngles(mol, i), pairs[i]!, -Math.PI / 2);
    for (const ang of lpDirs) drawLonePair(g, a.x, a.y, ang, size, o.lonePairStyle ?? 'line', t.text, lw);
    for (const ang of slots?.radicals ?? []) drawRadicalDot(g, a.x, a.y, ang, size, o.radicalColor ?? t.text);
    if (slots) lpDirs.push(...slots.radicals);
    // Formalladung oder Partialladung in die größte Lücke
    const charge = a.charge ?? 0;
    const p = partial?.[i] ?? 0;
    if (charge === 0 && p === 0) return;
    const ang = freeSpot(mol, i, lpDirs);
    const d = size * (charge !== 0 ? 0.95 : 1.15);
    const x = a.x + Math.cos(ang) * d;
    const y = a.y + Math.sin(ang) * d;
    if (charge !== 0) drawCircledCharge(g, x, y, charge, size * 0.36, t, lw);
    else drawDelta(g, x, y, p, size * 0.72, t);
  });
}

/** Etikettfarbe in Atomfarbe, aber lesbar (sehr helle Farben wie H werden zur Schriftfarbe). */
function labelInk(color: string, t: ChemTheme): string {
  const ratio = labelColorOn(color, t) === '#ffffff' ? 'dark' : 'light';
  // helle Atomfarbe auf hellem Grund (H) → Schriftfarbe; dunkle (C) auf dunklem Grund → Schriftfarbe
  if (!t.dark && ratio === 'light') return t.text;
  if (t.dark && ratio === 'dark') return t.text;
  return color;
}

/** Freies Elektronenpaar als Strich (Valenzstrichformel) oder Punktpaar. */
export function drawLonePair(g: CanvasRenderingContext2D, x: number, y: number, angle: number, size: number, style: 'line' | 'dots', color: string, lineWidth: number): void {
  const d = size * 0.66;
  const cx = x + Math.cos(angle) * d;
  const cy = y + Math.sin(angle) * d;
  const px = -Math.sin(angle);
  const py = Math.cos(angle);
  const half = size * 0.3;
  g.save();
  if (style === 'line') {
    g.strokeStyle = color;
    g.lineWidth = lineWidth;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(cx - px * half, cy - py * half);
    g.lineTo(cx + px * half, cy + py * half);
    g.stroke();
  } else {
    g.fillStyle = color;
    const r = Math.max(1.3, size * 0.075);
    for (const k of [-0.55, 0.55]) {
      g.beginPath();
      g.arc(cx + px * half * k, cy + py * half * k, r, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
}

/**
 * Ungepaartes Elektron (Radikalpunkt) neben einem Atomsymbol, in Richtung
 * `angle`; Abstand und Größe passend zu `drawLonePair` (gleiche `size`).
 */
export function drawRadicalDot(g: CanvasRenderingContext2D, x: number, y: number, angle: number, size: number, color: string): void {
  const d = size * 0.68;
  g.save();
  g.fillStyle = color;
  g.beginPath();
  g.arc(x + Math.cos(angle) * d, y + Math.sin(angle) * d, Math.max(1.8, size * 0.11), 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** Formalladung als Zeichen im Kreis (⊕, ⊖; bei |q| > 1 die Zahl davor). */
export function drawCircledCharge(g: CanvasRenderingContext2D, x: number, y: number, charge: number, r: number, t: ChemTheme, lineWidth = 1.4): void {
  g.save();
  g.strokeStyle = t.text;
  g.fillStyle = t.text;
  g.lineWidth = Math.max(1, lineWidth * 0.8);
  if (Math.abs(charge) > 1) {
    g.font = `500 ${r * 1.7}px ${t.font}`;
    g.textAlign = 'right';
    g.textBaseline = 'middle';
    g.fillText(String(Math.abs(charge)), x - r - 1, y);
  }
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.stroke();
  const s = r * 0.55;
  g.beginPath();
  g.moveTo(x - s, y);
  g.lineTo(x + s, y);
  if (charge > 0) {
    g.moveTo(x, y - s);
    g.lineTo(x, y + s);
  }
  g.stroke();
  g.restore();
}

/** δ+ (Reihenfarbe 1, blau) oder δ− (Reihenfarbe 2, rot). */
export function drawDelta(g: CanvasRenderingContext2D, x: number, y: number, sign: number, size: number, t: ChemTheme): void {
  if (sign === 0) return;
  const label = sign > 0 ? 'δ+' : 'δ−';
  g.save();
  g.font = `600 ${size}px ${t.font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineWidth = 3;
  g.lineJoin = 'round';
  g.strokeStyle = t.bg;
  g.strokeText(label, x, y);
  g.fillStyle = sign > 0 ? t.series[0]! : t.series[1]!;
  g.fillText(label, x, y);
  g.restore();
}

function drawSkeletal(g: CanvasRenderingContext2D, mol: Molecule, o: MoleculeDrawOptions): void {
  const t = o.theme;
  const size = Math.max(10, Math.min(28, o.bond * 0.38));
  const lw = Math.max(1.3, Math.min(2.8, o.bond * 0.05));
  // Gezeigte Atome und Etiketten
  const hidden = mol.atoms.map((_, i) => isFoldedHydrogen(mol, i));
  const heavyNeighbors = (i: number) => neighbors(mol, i).filter((n) => !hidden[n]);
  const hCount = (i: number) => neighbors(mol, i).filter((n) => hidden[n]).length;
  const labels = mol.atoms.map((a, i) => {
    if (hidden[i]) return null;
    const isCarbon = a.el === 'C';
    if (isCarbon && heavyNeighbors(i).length > 0 && !a.charge) return null;
    const h = hCount(i);
    const hText = h === 0 ? '' : h === 1 ? 'H' : `H_{${h}}`;
    // H auf die Seite, auf der keine Bindung ansetzt
    const ns = heavyNeighbors(i);
    const dx = ns.reduce((s, n) => s + (mol.atoms[n]!.x - a.x), 0);
    // H vorn, wenn die Bindung rechts ansetzt; ohne Nachbarn wie in der Summenformel (H₂O, HCl, aber NH₃, CH₄)
    const hFirst = ns.length === 0 ? /^(O|S|Se|F|Cl|Br|I)$/.test(a.el) : dx > 0.01;
    const text = hText && hFirst ? `${hText}${a.el}` : `${a.el}${hText}`;
    return { text, right: hText !== '' && hFirst };
  });
  const sub: Molecule = { ...mol, bonds: mol.bonds.filter((b) => !hidden[b.a] && !hidden[b.b]) };
  g.strokeStyle = t.text;
  g.lineWidth = lw;
  drawBondLines(g, sub, (i) => (labels[i] ? size * 0.6 : 0), Math.max(3, o.bond * 0.14), true);
  mol.atoms.forEach((a, i) => {
    const l = labels[i];
    if (!l) return;
    const color = o.colorLabels ? labelInk(atomColor(o.colors, a.el), t) : t.text;
    // Das Elementsymbol selbst sitzt auf dem Atom; der H-Teil hängt links oder rechts an
    g.font = `500 ${size}px ${t.font}`;
    const elW = g.measureText(a.el).width;
    const align: CanvasTextAlign = l.right ? 'right' : 'left';
    const x0 = l.right ? a.x + elW / 2 : a.x - elW / 2;
    subText(g, l.text, x0, a.y + size * 0.04, { size, family: t.font, weight: 500, color, align });
    if (a.charge) {
      const ang = freeSpot(mol, i);
      drawCircledCharge(g, a.x + Math.cos(ang) * size * 0.95, a.y + Math.sin(ang) * size * 0.95, a.charge, size * 0.34, t, lw);
    }
  });
  // Radikalpunkt: an der Ecke der Skelettformel bzw. neben dem Etikett, auf der Seite ohne Bindung und ohne H-Text
  mol.atoms.forEach((a, i) => {
    if (!a.radical || hidden[i]) return;
    const l = labels[i];
    const taken = heavyNeighbors(i).map((n) => Math.atan2(mol.atoms[n]!.y - a.y, mol.atoms[n]!.x - a.x));
    if (l && hCount(i) > 0) taken.push(l.right ? Math.PI : 0);
    const ang = freeDirections(taken, 1, -Math.PI / 2)[0]!;
    drawRadicalDot(g, a.x, a.y, ang, l ? size * 1.05 : size * 0.45, o.radicalColor ?? t.text);
  });
}

/** Stab (Zylinder mit Glanzlinie) zwischen zwei Punkten. */
function drawStick(g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, width: number, t: ChemTheme): void {
  // Stäbe grau aus der gedämpften Schriftfarbe des Themes
  const base = t.muted;
  g.save();
  g.lineCap = 'butt';
  g.strokeStyle = mixColor(base, '#000000', 0.35);
  g.lineWidth = width;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
  g.strokeStyle = base;
  g.lineWidth = width * 0.7;
  g.stroke();
  g.strokeStyle = withAlpha('#ffffff', t.dark ? 0.35 : 0.55);
  g.lineWidth = width * 0.22;
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ox = (-(y2 - y1) / len) * width * 0.18;
  const oy = ((x2 - x1) / len) * width * 0.18;
  g.beginPath();
  g.moveTo(x1 - ox, y1 - oy);
  g.lineTo(x2 - ox, y2 - oy);
  g.stroke();
  g.restore();
}

function drawBallStick(g: CanvasRenderingContext2D, mol: Molecule, P: { z: number }[], o: MoleculeDrawOptions): void {
  const t = o.theme;
  const stickW = Math.max(2, o.bond * 0.09);
  type Item = { z: number; draw: () => void };
  const items: Item[] = [];
  for (const b of mol.bonds) {
    const A = mol.atoms[b.a]!;
    const B = mol.atoms[b.b]!;
    const len = Math.hypot(B.x - A.x, B.y - A.y) || 1;
    const nx = -(B.y - A.y) / len;
    const ny = (B.x - A.x) / len;
    const grow = b.grow ?? 1;
    const growing = grow < 1 && b.order <= 2;
    const s = growing && b.order === 2 ? part(grow, 0, 0.4) : 1;
    const offs = b.order === 1 ? [0] : b.order === 2 ? [-0.6 * s, 0.6 * s] : [-1.1, 0, 1.1];
    const w = b.order === 1 ? stickW : stickW * (1 - 0.3 * s);
    items.push({
      z: (P[b.a]!.z + P[b.b]!.z) / 2 - 0.01,
      draw: () => {
        offs.forEach((k, n) => {
          // Einfachbindung: der ganze Strich wächst; Doppelbindung: nur die zweite Linie
          const f = !growing ? 1 : b.order === 1 ? smooth3(grow) : n === 1 ? part(grow, 0.25, 1) : 1;
          if (f <= 0) return;
          drawStick(g, A.x + nx * w * k, A.y + ny * w * k, A.x + (B.x - A.x) * f + nx * w * k, A.y + (B.y - A.y) * f + ny * w * k, w, t);
        });
      },
    });
  }
  mol.atoms.forEach((a, i) => {
    const z = P[i]!.z;
    // Etwas Perspektive: vorn liegende Kugeln minimal größer
    const r = ballRadius(a.el) * o.bond * (1 + z * 0.08);
    items.push({ z, draw: () => drawSphere(g, a.x, a.y, r, atomColor(o.colors, a.el), { dark: t.dark }) });
  });
  items.sort((p, q) => p.z - q.z);
  for (const it of items) it.draw();
  drawRadicalMarks(g, mol, (el) => ballRadius(el) * o.bond, o);
}

/** Radikalpunkte bei Kugel-Stab und Kalotte: kleiner Punkt knapp außerhalb der Kugel. */
function drawRadicalMarks(g: CanvasRenderingContext2D, mol: Molecule, radius: (el: string) => number, o: MoleculeDrawOptions): void {
  mol.atoms.forEach((a, i) => {
    if (!a.radical) return;
    const r = radius(a.el);
    for (const ang of electronSlots(mol, i).radicals) {
      const d = r + Math.max(4, o.bond * 0.12);
      g.save();
      g.fillStyle = o.radicalColor ?? o.theme.text;
      g.strokeStyle = o.theme.bg;
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(a.x + Math.cos(ang) * d, a.y + Math.sin(ang) * d, Math.max(2.2, o.bond * 0.07), 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.restore();
    }
  });
}

function drawSpaceFill(g: CanvasRenderingContext2D, mol: Molecule, P: { z: number }[], o: MoleculeDrawOptions): void {
  const t = o.theme;
  const order = mol.atoms.map((_, i) => i).sort((p, q) => P[p]!.z - P[q]!.z);
  for (const i of order) {
    const a = mol.atoms[i]!;
    const r = spaceFillRadius(a.el) * o.bond * (1 + P[i]!.z * 0.06);
    drawSphere(g, a.x, a.y, r, atomColor(o.colors, a.el), { dark: t.dark });
  }
  drawRadicalMarks(g, mol, (el) => spaceFillRadius(el) * o.bond, o);
}
