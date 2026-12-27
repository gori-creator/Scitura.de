/**
 * Gemeinsame Hilfen der Ansichten: Zeichenumgebung, Karten, Formeltext,
 * Balken, kleines Diagramm, Tippflächen.
 */
import { drawCard, keepTogether, measureSubText, roundRect, subText, withAlpha, type Formatter, type Rect } from '../../../sim-core';
import { buildMolecule, type AtomColors, type ChemTheme, type Molecule, type MoleculeSpec } from '../../../sim-core/chem';
/** Zweisprachiger Text (lokal, Simulationen importieren nicht aus i18n). */
export type Localized = { de: string; en: string };
export type Lang = 'de' | 'en';

export interface View {
  g: CanvasRenderingContext2D;
  th: ChemTheme & { gridMinor?: string };
  colors: AtomColors;
  lang: Lang;
  fmt: Formatter;
  /** Text aus `strings` mit Platzhaltern {name} */
  tr: (key: string, vars?: Record<string, string | number>) => string;
  /** Tippfläche anmelden (Rechteck in logischen Koordinaten) */
  hit: (id: string, r: Rect, label?: string) => void;
  /** Bild aus `images` oder null */
  image: (key: string) => (CanvasImageSource & { width: number; height: number }) | null;
  /** Sekunden seit Beginn (für Animationen) */
  time: number;
  /** Bewegungen reduzieren */
  still: boolean;
  dpr: number;
}

export const L = (de: string, en: string): Localized => ({ de, en });

export function loc(v: View, s: Localized): string {
  return s[v.lang];
}

/** Ziffern tiefstellen: „C2H4Br2“ → „C_{2}H_{4}Br_{2}“ (Koeffizienten am Anfang bleiben). */
export function formulaSub(text: string): string {
  return text.replace(/([A-Za-z)])(\d+)/g, '$1_{$2}');
}

/** Gleichung aus der Kern-Schreibweise („C2H4 + Br2 -> C2H4Br+ + Br-“) zum Anzeigen: Indizes, Ladungen hoch, Pfeil. */
export function equationText(eq: string): string {
  return eq
    .split(' ')
    .map((tok) => {
      if (tok === '->') return '→';
      if (tok === '+') return '+';
      const m = /^([^+-]*)([+-])$/.exec(tok);
      if (m) return `${formulaSub(m[1]!)}${m[2] === '+' ? '⁺' : '⁻'}`;
      return formulaSub(tok);
    })
    .join(' ');
}

/** Formel mit Unicode-Indizes (für Ansagen): C2H4Br2 → C₂H₄Br₂, „H3O+“ → „H₃O⁺“, „->“ → „→“. */
export function formulaUnicode(text: string): string {
  const sub = '₀₁₂₃₄₅₆₇₈₉';
  return text
    .split(' ')
    .map((tok) => {
      if (tok === '->') return '→';
      const charge = tok.length > 1 && (tok.endsWith('+') || tok.endsWith('-')) ? (tok.endsWith('+') ? '⁺' : '⁻') : '';
      const body = charge ? tok.slice(0, -1) : tok;
      return body.replace(/([A-Za-z)])(\d+)/g, (_, a: string, d: string) => a + [...d].map((c) => sub[Number(c)]).join('')) + charge;
    })
    .join(' ');
}

export function font(v: View, size: number, weight: number | string = 400): string {
  return `${weight} ${size}px ${v.th.font}`;
}

export function label(v: View, s: string, x: number, y: number, o: { size?: number; color?: string; align?: CanvasTextAlign; weight?: number | string; baseline?: CanvasTextBaseline; halo?: boolean } = {}): number {
  return subText(v.g, s, x, y, {
    size: o.size ?? 13,
    family: v.th.font,
    color: o.color ?? v.th.text,
    align: o.align ?? 'left',
    weight: o.weight,
    baseline: o.baseline ?? 'middle',
    halo: o.halo ? v.th.bg : undefined,
  });
}

export function measure(v: View, s: string, size = 13, weight: number | string = 400): number {
  return measureSubText(v.g, s, { size, family: v.th.font, color: v.th.text, weight });
}

/** Text umbrechen (Wortgrenzen) – liefert die Zeilen. */
export function wrap(v: View, s: string, width: number, size = 13, weight: number | string = 400): string[] {
  const words = keepTogether(s).split(/[ \n]+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (line && measure(v, next, size, weight) > width) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Absatz mit Umbruch; gibt die Höhe zurück. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: { size?: number; color?: string; weight?: number | string; lineHeight?: number; maxLines?: number } = {}): number {
  const size = o.size ?? 13;
  const lh = o.lineHeight ?? size * 1.38;
  let lines = wrap(v, s, width, size, o.weight);
  if (o.maxLines && lines.length > o.maxLines) {
    lines = lines.slice(0, o.maxLines);
    lines[lines.length - 1] += ' …';
  }
  lines.forEach((ln, i) => label(v, ln, x, y + size * 0.7 + i * lh, { size, color: o.color, weight: o.weight }));
  return lines.length * lh;
}

export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}

/** Überschrift einer Karte; gibt die y-Position darunter zurück. */
export function cardTitle(v: View, r: Rect, title: string, accent?: string): number {
  const size = 14;
  if (accent) {
    v.g.fillStyle = accent;
    roundRect(v.g, r.x + 12, r.y + 12, 4, size + 2, 2);
    v.g.fill();
  }
  const tx = r.x + (accent ? 22 : 14);
  // zu lange Titel (schmale Ansicht) umbrechen statt am Rand abzuschneiden
  const lines = wrap(v, title, r.x + r.w - 12 - tx, size, 650).slice(0, 2);
  lines.forEach((ln, i) => label(v, ln, tx, r.y + 13 + size / 2 + 1 + i * (size + 3), { size, weight: 650 }));
  return r.y + 13 + size + 10 + (lines.length - 1) * (size + 3);
}

/** Knopf auf der Zeichenfläche (Pille), mit Tippfläche. */
export function pill(v: View, id: string, r: Rect, text: string, o: { active?: boolean; color?: string; disabled?: boolean; size?: number } = {}): void {
  const g = v.g;
  const c = o.color ?? v.th.series[0]!;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, r.h / 2);
  g.fillStyle = o.active ? c : withAlpha(c, v.th.dark ? 0.16 : 0.08);
  g.fill();
  g.strokeStyle = withAlpha(c, o.active ? 1 : 0.55);
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
  label(v, text, r.x + r.w / 2, r.y + r.h / 2 + 0.5, {
    size: o.size ?? 12.5,
    align: 'center',
    weight: o.active ? 650 : 500,
    color: o.disabled ? v.th.muted : o.active ? (v.th.dark ? '#0b1018' : '#ffffff') : v.th.text,
  });
  if (!o.disabled) v.hit(id, r, text);
}

/** Waagerechter Balken mit Beschriftung links und Wert rechts. */
export function hbar(v: View, x: number, y: number, w: number, h: number, frac: number, color: string, o: { name?: string; value?: string; nameW?: number; ghost?: number } = {}): void {
  const g = v.g;
  const nameW = o.nameW ?? 0;
  if (o.name) label(v, o.name, x, y + h / 2, { size: 12.5 });
  const bx = x + nameW;
  const bw = Math.max(10, w - nameW - (o.value ? 56 : 0));
  g.save();
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.08 : 0.06);
  roundRect(g, bx, y, bw, h, 3);
  g.fill();
  g.fillStyle = color;
  roundRect(g, bx, y, Math.max(0, Math.min(1, frac)) * bw, h, 3);
  g.fill();
  if (o.ghost !== undefined) {
    // Vergleichsmarke (z. B. statistischer Anteil)
    const gx = bx + Math.max(0, Math.min(1, o.ghost)) * bw;
    g.strokeStyle = v.th.text;
    g.setLineDash([3, 3]);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(gx, y - 3);
    g.lineTo(gx, y + h + 3);
    g.stroke();
  }
  g.restore();
  if (o.value) label(v, o.value, bx + bw + 8, y + h / 2, { size: 12.5, weight: 600 });
}

export interface MiniSeries {
  points: readonly [number, number][];
  color: string;
  label?: string;
  dash?: number[];
  width?: number;
}

/** Kleines Liniendiagramm mit Achsen (x von 0 bis xMax, y von 0 bis yMax). */
export function miniPlot(
  v: View,
  r: Rect,
  o: { xMax: number; yMax: number; xLabel: string; yLabel: string; series: readonly MiniSeries[]; xTicks?: number[]; yTicks?: number[]; xFmt?: (x: number) => string; yFmt?: (y: number) => string; marker?: number },
): void {
  const g = v.g;
  const left = r.x + 34;
  const bottom = r.y + r.h - 30;
  const top = r.y + 14;
  const right = r.x + r.w - 10;
  const X = (x: number) => left + (x / o.xMax) * (right - left);
  const Y = (y: number) => bottom - (y / o.yMax) * (bottom - top);
  g.save();
  g.strokeStyle = v.th.grid;
  g.lineWidth = 1;
  for (const ty of o.yTicks ?? []) {
    g.beginPath();
    g.moveTo(left, Y(ty));
    g.lineTo(right, Y(ty));
    g.stroke();
    label(v, o.yFmt ? o.yFmt(ty) : v.fmt.num(ty, 1), left - 5, Y(ty), { size: 11, align: 'right', color: v.th.muted });
  }
  for (const tx of o.xTicks ?? []) label(v, o.xFmt ? o.xFmt(tx) : v.fmt.num(tx, 0), X(tx), bottom + 10, { size: 11, align: 'center', color: v.th.muted });
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(left, top - 4);
  g.lineTo(left, bottom);
  g.lineTo(right + 4, bottom);
  g.stroke();
  label(v, o.xLabel, right, bottom + 23, { size: 11.5, align: 'right', color: v.th.muted });
  label(v, o.yLabel, left + 4, top - 2, { size: 11.5, color: v.th.muted });
  g.beginPath();
  g.rect(left, top - 6, right - left + 2, bottom - top + 7);
  g.clip();
  for (const s of o.series) {
    if (s.points.length < 2) continue;
    g.strokeStyle = s.color;
    g.lineWidth = s.width ?? 2.2;
    g.setLineDash(s.dash ?? []);
    g.lineJoin = 'round';
    g.beginPath();
    s.points.forEach(([x, y], i) => (i === 0 ? g.moveTo(X(x), Y(y)) : g.lineTo(X(x), Y(y))));
    g.stroke();
  }
  g.setLineDash([]);
  if (o.marker !== undefined) {
    g.strokeStyle = withAlpha(v.th.text, 0.5);
    g.setLineDash([4, 4]);
    g.beginPath();
    g.moveTo(X(o.marker), top);
    g.lineTo(X(o.marker), bottom);
    g.stroke();
  }
  g.restore();
}

/** Legende in einer Zeile (kleine Farbstriche mit Text). Gibt die Breite zurück. */
export function legend(v: View, x: number, y: number, items: readonly { color: string; text: string; dash?: boolean }[], maxW: number): number {
  const g = v.g;
  let cx = x;
  let cy = y;
  for (const it of items) {
    const w = measure(v, it.text, 11.5) + 26;
    if (cx + w > x + maxW && cx > x) {
      cx = x;
      cy += 17;
    }
    g.save();
    g.strokeStyle = it.color;
    g.lineWidth = 3;
    if (it.dash) g.setLineDash([4, 3]);
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + 14, cy);
    g.stroke();
    g.restore();
    label(v, it.text, cx + 18, cy, { size: 11.5 });
    cx += w;
  }
  return cy - y + 17;
}


/* ------------------------------------------------------------------ */
/* Moleküle und Ionen, die nicht in der Kern-Bibliothek stehen          */
/* ------------------------------------------------------------------ */

const cache = new Map<string, Molecule>();

function mol(spec: MoleculeSpec): Molecule {
  let m = cache.get(spec.id);
  if (!m) {
    m = buildMolecule(spec);
    cache.set(spec.id, m);
  }
  return m;
}

/** Bindungslänge zum Halogen bzw. Sauerstoff (in Bindungslängen C–C). */
const D: Record<string, number> = { Br: 1.25, Cl: 1.15, O: 1, H: 0.8 };

export type Substituent = 'Br' | 'Cl' | 'O';

/** Name eines Substituenten im Molekülnamen-Kürzel. */
const SUB_FORMULA: Record<Substituent, string> = { Br: 'Br', Cl: 'Cl', O: 'OH' };

/** Zweiatomige Teilchen: Br₂, Cl₂, HBr, HCl. */
export function diatomic(kind: 'Br2' | 'Cl2' | 'HBr' | 'HCl'): Molecule {
  switch (kind) {
    case 'Br2':
      return mol({ id: 'ae-br2', name: L('Brom', 'bromine'), formula: 'Br_{2}', atoms: [['Br', 0, 0], ['Br', 1.35, 0]], bonds: [[0, 1]] });
    case 'Cl2':
      return mol({ id: 'ae-cl2', name: L('Chlor', 'chlorine'), formula: 'Cl_{2}', atoms: [['Cl', 0, 0], ['Cl', 1.25, 0]], bonds: [[0, 1]] });
    case 'HBr':
      return mol({ id: 'ae-hbr', name: L('Bromwasserstoff', 'hydrogen bromide'), formula: 'HBr', atoms: [['H', 0, 0], ['Br', 1.1, 0]], bonds: [[0, 1]] });
    case 'HCl':
      return mol({ id: 'ae-hcl', name: L('Chlorwasserstoff', 'hydrogen chloride'), formula: 'HCl', atoms: [['H', 0, 0], ['Cl', 1.05, 0]], bonds: [[0, 1]] });
  }
}

/** Einatomige Ionen: Br⁻, Cl⁻, Na⁺. */
export function ion(kind: 'Br-' | 'Cl-' | 'Na+'): Molecule {
  const el = kind.slice(0, -1);
  const charge = kind.endsWith('+') ? 1 : -1;
  return mol({ id: `ae-ion-${kind}`, name: L(kind, kind), formula: `${el}${charge > 0 ? '⁺' : '⁻'}`, atoms: [[el, 0, 0, { charge }]], bonds: [] });
}

/** Bromonium- bzw. Chloronium-Ion (Dreiring über der früheren Doppelbindung). */
export function haloniumIon(x: 'Br' | 'Cl' = 'Br'): Molecule {
  const h = x === 'Br' ? 1.05 : 0.95;
  return mol({
    id: `ae-halonium-${x}`,
    name: x === 'Br' ? L('Bromonium-Ion', 'bromonium ion') : L('Chloronium-Ion', 'chloronium ion'),
    formula: `C_{2}H_{4}${x}⁺`,
    atoms: [['C', -0.55, 0, { hAngles: [135, 225] }], ['C', 0.55, 0, { hAngles: [-45, 45] }], [x, 0, -h, { charge: 1 }]],
    bonds: [[0, 1], [0, 2], [1, 2]],
  });
}

/** Ethyl-Kation (Carbokation), das positive C-Atom links. */
export function ethylCation(): Molecule {
  return mol({
    id: 'ae-ethyl-cation',
    name: L('Ethyl-Kation', 'ethyl cation'),
    formula: 'C_{2}H_{5}⁺',
    atoms: [['C', 0, 0, { charge: 1, hAngles: [120, 240] }], ['C', 1, 0, { hAngles: [-60, 0, 60] }]],
    bonds: [[0, 1]],
  });
}

/** Vinyl-Kation H–C⁺=CH₂ (Addition an Ethin). */
export function vinylCation(): Molecule {
  return mol({
    id: 'ae-vinyl-cation',
    name: L('Vinyl-Kation', 'vinyl cation'),
    formula: 'C_{2}H_{3}⁺',
    atoms: [['C', 0, 0, { charge: 1, hAngles: [180] }], ['C', 1, 0, { hAngles: [-60, 60] }]],
    bonds: [[0, 1, 2]],
  });
}

/** Alkyloxonium-Ion C₂H₅OH₂⁺. */
export function ethyloxonium(): Molecule {
  return mol({
    id: 'ae-ethyloxonium',
    name: L('Ethyloxonium-Ion', 'ethyloxonium ion'),
    formula: 'C_{2}H_{5}OH_{2}⁺',
    atoms: [['C', 0, 0, { hAngles: [120, 180, 240] }], ['C', 1, 0, { hAngles: [-90, 90] }], ['O', 1.5, 0.87, { charge: 1, hAngles: [0, 120] }]],
    bonds: [[0, 1], [1, 2]],
  });
}

/** 1,2-disubstituiertes Ethan X–CH₂–CH₂–Y (anti gezeichnet: X oben links, Y unten rechts). */
export function ethane12(xa: Substituent, xb: Substituent): Molecule {
  const da = D[xa]!;
  const db = D[xb]!;
  return mol({
    id: `ae-ethane-${xa}-${xb}`,
    name: L(`${xa}CH2CH2${xb}`, `${xa}CH2CH2${xb}`),
    formula: `${SUB_FORMULA[xa]}CH_{2}CH_{2}${SUB_FORMULA[xb]}`,
    atoms: [['C', 0, 0, { hAngles: [150, 210] }], ['C', 1, 0, { hAngles: [-30, 30] }], [xa, -0.1, -da], [xb, 1.1, db]],
    bonds: [[0, 1], [0, 2], [1, 3]],
  });
}

/** Ethan mit einem Substituenten (Bromethan, Chlorethan, Ethanol), Substituent unten am linken C-Atom. */
export function ethyl(x: Substituent): Molecule {
  return mol({
    id: `ae-ethyl-${x}`,
    name: L(`C2H5${x}`, `C2H5${x}`),
    formula: `C_{2}H_{5}${SUB_FORMULA[x]}`,
    atoms: [['C', 0, 0, { hAngles: [-90, 180] }], ['C', 1, 0, { hAngles: [-60, 0, 60] }], [x, 0, D[x]!]],
    bonds: [[0, 1], [0, 2]],
  });
}

/** Chlorethen (Vinylchlorid). */
export function vinylChloride(): Molecule {
  return mol({
    id: 'ae-vinyl-chloride',
    name: L('Chlorethen', 'chloroethene'),
    formula: 'C_{2}H_{3}Cl',
    atoms: [['C', 0, 0, { hAngles: [-120] }], ['C', 1, 0, { hAngles: [-60, 60] }], ['Cl', -0.6, 1]],
    bonds: [[0, 1, 2], [0, 2]],
  });
}

const S3 = Math.sqrt(3) / 2;

/** Propen (Doppelbindung links) und 2-Methylpropen. */
export function alkeneMolecule(a: 'propen' | 'methylpropen'): Molecule {
  if (a === 'propen') {
    return mol({ id: 'ae-propene', name: L('Propen', 'propene'), formula: 'C_{3}H_{6}', atoms: [['C', 0, 0], ['C', S3, -0.5], ['C', 2 * S3, 0]], bonds: [[0, 1, 2], [1, 2]] });
  }
  return mol({
    id: 'ae-methylpropene',
    name: L('2-Methylpropen', '2-methylpropene'),
    formula: 'C_{4}H_{8}',
    atoms: [['C', 0, 0], ['C', S3, -0.5], ['C', 2 * S3, 0], ['C', S3, -1.5]],
    bonds: [[0, 1, 2], [1, 2], [1, 3]],
  });
}

/**
 * Carbokationen aus Propen und 2-Methylpropen: `M` (Markownikow: sekundär bzw.
 * tertiär, Ladung am mittleren C) oder `anti` (primär, Ladung am Rand).
 */
export function cationMolecule(a: 'propen' | 'methylpropen', path: 'M' | 'anti'): Molecule {
  const methyl = a === 'methylpropen';
  const atoms: MoleculeSpec['atoms'] = path === 'M'
    ? [['C', 0, 0], ['C', S3, -0.5, { charge: 1 }], ['C', 2 * S3, 0]]
    : [['C', 0, 0, { charge: 1 }], ['C', S3, -0.5], ['C', 2 * S3, 0]];
  if (methyl) atoms.push(['C', S3, -1.5]);
  const bonds: MoleculeSpec['bonds'] = [[0, 1], [1, 2]];
  if (methyl) bonds.push([1, 3]);
  return mol({
    id: `ae-cation-${a}-${path}`,
    name: L('Carbokation', 'carbocation'),
    formula: methyl ? (path === 'M' ? '(CH_{3})_{3}C⁺' : '(CH_{3})_{2}CHCH_{2}⁺') : path === 'M' ? 'CH_{3}CH⁺CH_{3}' : 'CH_{3}CH_{2}CH_{2}⁺',
    atoms,
    bonds,
  });
}

/** Produkte der Markownikow-Ansicht: Substituent am mittleren (M) oder am Rand-C-Atom (anti). */
export function markovnikovMolecule(a: 'propen' | 'methylpropen', path: 'M' | 'anti', x: Substituent): Molecule {
  const methyl = a === 'methylpropen';
  const d = D[x]!;
  const atoms: MoleculeSpec['atoms'] = [['C', 0, 0], ['C', S3, -0.5], ['C', 2 * S3, 0]];
  const bonds: MoleculeSpec['bonds'] = [[0, 1], [1, 2]];
  if (methyl) {
    atoms.push(['C', S3, -1.5]);
    bonds.push([1, 3]);
  }
  const xi = atoms.length;
  if (path === 'M') {
    // am mittleren C: bei Propen nach oben, bei 2-Methylpropen schräg (oben ist die Methylgruppe)
    atoms.push(methyl ? [x, S3 + d * 0.9, -0.5 - d * 0.45] : [x, S3, -0.5 - d]);
  } else atoms.push([x, -d * S3, d * 0.5]);
  bonds.push([path === 'M' ? 1 : 0, xi]);
  return mol({ id: `ae-mk-${a}-${path}-${x}`, name: L('Produkt', 'product'), formula: '', atoms, bonds });
}

/** Cyclohexen und Ethin/Ethen kommen aus der Kern-Bibliothek; hier Hex-1-en als Skelett für die Probe. */
export function hexene(): Molecule {
  return mol({
    id: 'ae-hexene',
    name: L('Hex-1-en', 'hex-1-ene'),
    formula: 'C_{6}H_{12}',
    atoms: [['C', 0, 0], ['C', S3, -0.5], ['C', 2 * S3, 0], ['C', 3 * S3, -0.5], ['C', 4 * S3, 0], ['C', 5 * S3, -0.5]],
    bonds: [[0, 1, 2], [1, 2], [2, 3], [3, 4], [4, 5]],
  });
}

/** 1,2-Dibromhexan (Produkt der Probe). */
export function dibromohexane(): Molecule {
  return mol({
    id: 'ae-dibromohexane',
    name: L('1,2-Dibromhexan', '1,2-dibromohexane'),
    formula: 'C_{6}H_{12}Br_{2}',
    atoms: [['C', 0, 0], ['C', S3, -0.5], ['C', 2 * S3, 0], ['C', 3 * S3, -0.5], ['C', 4 * S3, 0], ['C', 5 * S3, -0.5], ['Br', -1.25 * S3, -0.625], ['Br', S3, -1.75]],
    bonds: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [0, 6], [1, 7]],
  });
}

/** Hexan (Skelett). */
export function hexane(): Molecule {
  return mol({
    id: 'ae-hexane',
    name: L('Hexan', 'hexane'),
    formula: 'C_{6}H_{14}',
    atoms: [['C', 0, 0], ['C', S3, -0.5], ['C', 2 * S3, 0], ['C', 3 * S3, -0.5], ['C', 4 * S3, 0], ['C', 5 * S3, -0.5]],
    bonds: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]],
  });
}

/** Deckende Plakette hinter Text oder Schaltern auf dem Foto. */
export function plate(v: View, r: Rect): void {
  v.g.save();
  v.g.fillStyle = withAlpha(v.th.bg, 0.94);
  v.g.strokeStyle = withAlpha(v.th.text, 0.14);
  v.g.lineWidth = 1;
  roundRect(v.g, r.x, r.y, r.w, r.h, 6);
  v.g.fill();
  v.g.stroke();
  v.g.restore();
}
