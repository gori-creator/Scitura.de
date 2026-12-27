/**
 * Gemeinsame Hilfen der Ansichten: Zeichenumgebung, Karten, Gleichungstext,
 * Balken, kleines Diagramm, Tippflächen.
 */
import { drawCard, keepTogether, measureSubText, roundRect, subText, withAlpha, type Formatter, type Rect } from '../../../sim-core';
import { buildMolecule, type AtomColors, type ChemTheme, type Molecule, type MoleculeSpec } from '../../../sim-core/chem';
/** Zweisprachiger Text (lokal, Simulationen importieren nicht aus i18n). */
export type Localized = { de: string; en: string };
export type Lang = 'de' | 'en';
import type { Halogen } from './model';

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

/** Halogen in Formeltext einsetzen und Ziffern tiefstellen: „CH3X·“ → „CH_3Cl·“. */
export function formulaSub(text: string, x?: Halogen): string {
  const withX = x ? text.replace(/X/g, x) : text;
  // Ziffern direkt nach einem Buchstaben oder einer Klammer sind Indizes; Koeffizienten (am Anfang oder nach Leerzeichen) nicht
  return withX.replace(/([A-Za-z)])(\d+)/g, '$1_{$2}');
}

/** Formel mit Unicode-Indizes (für Ansagen und Kurztexte): CH3Cl → CH₃Cl. */
export function formulaUnicode(text: string, x?: Halogen): string {
  const sub = '₀₁₂₃₄₅₆₇₈₉';
  const withX = x ? text.replace(/X/g, x) : text;
  return withX.replace(/([A-Za-z)])(\d+)/g, (_, a: string, d: string) => a + [...d].map((c) => sub[Number(c)]).join(''));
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
  let size = o.size ?? 13;
  let lh = o.lineHeight ?? size * 1.38;
  const lh0 = lh;
  let maxLines = o.maxLines;
  let lines = wrap(v, s, width, size, o.weight);
  // erst die Schrift bis 11 px verkleinern (Zeilenabstand mit), bevor Sätze entfallen: in derselben Höhe passen dann mehr Zeilen
  while (maxLines !== undefined && lines.length > maxLines && size > 11) {
    size = Math.max(11, size - 0.5);
    if (o.lineHeight === undefined) {
      lh = size * 1.3;
      maxLines = Math.max(o.maxLines!, Math.floor((o.maxLines! * lh0) / lh));
    }
    lines = wrap(v, s, width, size, o.weight);
  }
  if (maxLines && lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    lines[lines.length - 1] += ' …';
  }
  lines.forEach((ln, i) => label(v, ln, x, y + size * 0.7 + i * lh, { size, color: o.color, weight: o.weight }));
  return lines.length * lh;
}

export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}

/** Deckende Plakette hinter Schrift auf Fotos. */
export function plate(v: View, r: Rect): void {
  v.g.save();
  v.g.fillStyle = withAlpha(v.th.bg, 0.94);
  roundRect(v.g, r.x, r.y, r.w, r.h, 6);
  v.g.fill();
  v.g.restore();
}

/** Überschrift einer Karte; gibt die y-Position darunter zurück. */
export function cardTitle(v: View, r: Rect, title: string, accent?: string): number {
  let size = 14;
  const x = r.x + (accent ? 22 : 14);
  const room = r.w - (x - r.x) - 12;
  // zu lange Überschrift: erst bis 11,5 px verkleinern, dann auf zwei Zeilen umbrechen
  while (size > 11.5 && measure(v, title, size, 650) > room) size -= 0.5;
  const lines = measure(v, title, size, 650) > room ? wrap(v, title, room, size, 650) : [title];
  const lh = size + 3;
  if (accent) {
    v.g.fillStyle = accent;
    roundRect(v.g, r.x + 12, r.y + 12, 4, size + 2 + (lines.length - 1) * lh, 2);
    v.g.fill();
  }
  lines.forEach((ln, i) => label(v, ln, x, r.y + 13 + size / 2 + 1 + i * lh, { size, weight: 650 }));
  return r.y + 13 + size + 10 + (lines.length - 1) * lh;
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
  // Platz für den Achsentitel über dem obersten Strich
  const top = r.y + 24;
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
  label(v, o.yLabel, left + 4, r.y + 7, { size: 11.5, color: v.th.muted });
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
/* Moleküle, die nicht in der Kern-Bibliothek stehen                    */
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

const bondLen: Record<Halogen, number> = { F: 1.0, Cl: 1.15, Br: 1.25, I: 1.35 };

/** X₂, HX, CH₃X, X·, CH₂X·, CH₂X₂ für alle Halogene (gleiche Geometrie wie die Kern-Bibliothek). */
export function halogenMolecule(kind: 'X2' | 'HX' | 'CH3X' | 'X' | 'CH2X' | 'CH2X2' | 'Xplus' | 'Xminus', x: Halogen): Molecule {
  const d = bondLen[x];
  const id = `rs-${kind}-${x}`;
  switch (kind) {
    case 'X2':
      return mol({ id, name: L(`${x}2`, `${x}2`), formula: `${x}_2`, atoms: [[x, 0, 0], [x, d + 0.15, 0]], bonds: [[0, 1]] });
    case 'HX':
      return mol({ id, name: L(`H${x}`, `H${x}`), formula: `H${x}`, atoms: [['H', 0, 0], [x, d, 0]], bonds: [[0, 1]] });
    case 'CH3X':
      return mol({ id, name: L(`CH3${x}`, `CH3${x}`), formula: `CH_3${x}`, atoms: [['C', 0, 0], [x, d, 0]], bonds: [[0, 1]] });
    case 'X':
      return mol({ id, name: L(`${x}·`, `${x}·`), formula: `${x}·`, atoms: [[x, 0, 0, { radical: 1 }]], bonds: [] });
    case 'Xplus':
      // h: 0 – sonst ergänzt der Baukasten zwei H-Atome (H₂Cl⁺ statt Cl⁺)
      return mol({ id, name: L(`${x}+`, `${x}+`), formula: `${x}^+`, atoms: [[x, 0, 0, { charge: 1, h: 0 }]], bonds: [] });
    case 'Xminus':
      return mol({ id, name: L(`${x}-`, `${x}-`), formula: `${x}^-`, atoms: [[x, 0, 0, { charge: -1 }]], bonds: [] });
    case 'CH2X':
      return mol({ id, name: L(`CH2${x}·`, `CH2${x}·`), formula: `CH_2${x}·`, atoms: [['C', 0, 0, { radical: 1, hAngles: [180, 90] }], [x, d, 0]], bonds: [[0, 1]] });
    case 'CH2X2':
      return mol({ id, name: L(`CH2${x}2`, `CH2${x}2`), formula: `CH_2${x}_2`, atoms: [['C', 0, 0], [x, -d, 0], [x, d, 0]], bonds: [[0, 1], [0, 2]] });
  }
}

const ZX = Math.sqrt(3) / 2;

/**
 * Produkte und Radikale von 2-Methylpropan, die in der Bibliothek fehlen.
 * Nur für die Skelettformel gezeichnet: Zickzack mit 120°, das verzweigte C als „Y“,
 * damit kein C zwischen zwei gerade durchlaufenden Bindungen unsichtbar wird.
 */
export function isobutylMolecule(kind: 'prim-X' | 'tert-X' | 'prim-rad', x: Halogen): Molecule {
  const d = bondLen[x];
  const id = `rs-iso-${kind}-${x}`;
  if (kind === 'tert-X') {
    // C0 in der Mitte: zwei CH₃ unten links/rechts, X senkrecht oben, drittes CH₃ senkrecht unten
    return mol({
      id,
      name: L(`2-${x}-2-Methylpropan`, `2-${x}-2-methylpropane`),
      formula: `(CH_3)_3C${x}`,
      atoms: [['C', 0, 0], ['C', -ZX, 0.5], ['C', ZX, 0.5], ['C', 0, 1], [x, 0, -d]],
      bonds: [[0, 1], [0, 2], [0, 3], [0, 4]],
    });
  }
  // C0 (CH) mit CH₃ (C1) links unten, CH₂ (C2) rechts unten, zweitem CH₃ (C3) senkrecht oben
  const base: MoleculeSpec['atoms'] = [['C', ZX, -0.5], ['C', 0, 0], ['C', 2 * ZX, 0], ['C', ZX, -1.5]];
  if (kind === 'prim-X') {
    return mol({
      id,
      name: L(`1-${x}-2-Methylpropan`, `1-${x}-2-methylpropane`),
      formula: `(CH_3)_2CHCH_2${x}`,
      atoms: [...base, [x, 2 * ZX + d * ZX, -d * 0.5]],
      bonds: [[0, 1], [0, 2], [0, 3], [2, 4]],
    });
  }
  return mol({
    id,
    name: L('2-Methylprop-1-yl-Radikal', '2-methylprop-1-yl radical'),
    formula: `(CH_3)_2CHCH_2·`,
    atoms: [base[0]!, base[1]!, ['C', 2 * ZX, 0, { radical: 1 }], base[3]!],
    bonds: [[0, 1], [0, 2], [0, 3]],
  });
}

/** Propan-Abkömmlinge mit beliebigem Halogen. */
export function propylMolecule(kind: 'prim-X' | 'sec-X', x: Halogen): Molecule {
  const d = bondLen[x];
  const id = `rs-prop-${kind}-${x}`;
  if (kind === 'sec-X') {
    return mol({ id, name: L(`2-${x}-Propan`, `2-${x}-propane`), formula: `CH_3CH${x}CH_3`, atoms: [['C', 0, 0], ['C', ZX, -0.5], ['C', 2 * ZX, 0], [x, ZX, -0.5 - d]], bonds: [[0, 1], [1, 2], [1, 3]] });
  }
  return mol({ id, name: L(`1-${x}-Propan`, `1-${x}-propane`), formula: `CH_3CH_2CH_2${x}`, atoms: [['C', 0, 0], ['C', ZX, -0.5], ['C', 2 * ZX, 0], [x, 2 * ZX + d * ZX, -d * 0.5]], bonds: [[0, 1], [1, 2], [2, 3]] });
}
