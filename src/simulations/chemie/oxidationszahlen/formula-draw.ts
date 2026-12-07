/**
 * Formeln und Gleichungen zeichnen, mit Oxidationszahlen über den
 * Elementsymbolen. Formeln kommen in Kern-Schreibweise („Cr2O7^2-“,
 * „C2H5OH“, „e-“); Tiefzahlen und Ladungen werden gesetzt, jedes
 * Elementsymbol bekommt seine Lage zurück (für Beschriftungen und Antippen).
 */
import { subText, withAlpha, roundRect } from '../../../sim-core';
import type { Equation, Term } from '../../../sim-core/chem';
import type { Theme } from './util';

type TokKind = 'el' | 'sub' | 'sup' | 'plain';
interface Tok {
  kind: TokKind;
  text: string;
}

/** Zerlegt eine Formel in Elemente, Tiefzahlen, Klammern und Ladung. */
export function tokenize(formula: string): Tok[] {
  let s = formula.trim();
  if (s === 'e-' || s === 'e⁻')
    return [
      { kind: 'plain', text: 'e' },
      { kind: 'sup', text: '−' },
    ];
  const out: Tok[] = [];
  let charge = '';
  const caret = /\^(\d*)([+-])$/.exec(s);
  if (caret) {
    charge = (caret[1] && caret[1] !== '1' ? caret[1] : '') + (caret[2] === '+' ? '+' : '−');
    s = s.slice(0, -caret[0].length);
  } else if (/[+-]$/.test(s)) {
    charge = s.endsWith('+') ? '+' : '−';
    s = s.slice(0, -1);
  }
  let i = 0;
  let afterDot = true;
  while (i < s.length) {
    const ch = s[i]!;
    if (/[A-Z]/.test(ch)) {
      const m = /^[A-Z][a-z]?/.exec(s.slice(i))!;
      out.push({ kind: 'el', text: m[0] });
      i += m[0].length;
      afterDot = false;
    } else if (/\d/.test(ch)) {
      const m = /^\d+/.exec(s.slice(i))!;
      out.push({ kind: afterDot ? 'plain' : 'sub', text: m[0] });
      i += m[0].length;
    } else {
      out.push({ kind: 'plain', text: ch });
      afterDot = ch === '·';
      i++;
    }
  }
  if (charge) out.push({ kind: 'sup', text: charge });
  return out;
}

export interface PlacedElement {
  el: string;
  /** Mitte des Symbols */
  x: number;
  /** Breite des Symbols */
  w: number;
  /** laufende Nummer in der Formel */
  index: number;
}

export interface FormulaLayout {
  width: number;
  elements: PlacedElement[];
}

const fontOf = (size: number, weight: number, family: string) => `${weight} ${size}px ${family}`;

function tokWidth(g: CanvasRenderingContext2D, tok: Tok, size: number, weight: number, family: string): number {
  const s = tok.kind === 'sub' || tok.kind === 'sup' ? size * 0.68 : size;
  g.font = fontOf(s, tok.kind === 'el' || tok.kind === 'plain' ? weight : Math.min(weight, 600), family);
  return g.measureText(tok.text).width + (tok.kind === 'sub' || tok.kind === 'sup' ? 0.5 : 0);
}

/** Breite einer Formel ohne zu zeichnen. */
export function formulaWidth(g: CanvasRenderingContext2D, formula: string, size: number, family: string, weight = 600): number {
  g.save();
  const w = tokenize(formula).reduce((a, tk) => a + tokWidth(g, tk, size, weight, family), 0);
  g.restore();
  return w;
}

export interface Annotation {
  text: string;
  color: string;
  /** Kästchen statt Text (z. B. „?“ im Aufgabenmodus) */
  boxed?: boolean;
}

export interface FormulaStyle {
  size: number;
  family: string;
  color: string;
  weight?: number;
  /** Beschriftung über einem Element (Oxidationszahl) */
  annotate?: (el: string, index: number) => Annotation | null;
  /** Farbe eines Elementsymbols (sonst `color`) */
  elementColor?: (el: string, index: number) => string | null;
  /** Hintergrund-Hervorhebung eines Elementsymbols */
  highlight?: (el: string, index: number) => string | null;
}

/** Zeichnet eine Formel ab x (linke Kante) auf der Grundlinie y. */
export function drawFormula(g: CanvasRenderingContext2D, t: Theme, formula: string, x: number, y: number, st: FormulaStyle): FormulaLayout {
  const weight = st.weight ?? 600;
  const toks = tokenize(formula);
  const elements: PlacedElement[] = [];
  let cx = x;
  let index = 0;
  g.save();
  for (const tk of toks) {
    const w = tokWidth(g, tk, st.size, weight, st.family);
    if (tk.kind === 'el') {
      const hl = st.highlight?.(tk.text, index);
      if (hl) {
        g.fillStyle = withAlpha(hl, t.dark ? 0.32 : 0.2);
        roundRect(g, cx - 3, y - st.size * 0.86, w + 6, st.size * 1.08, 5);
        g.fill();
        g.strokeStyle = hl;
        g.lineWidth = 1.6;
        g.stroke();
      }
      subText(g, tk.text, cx, y, { size: st.size, family: st.family, weight, color: st.elementColor?.(tk.text, index) ?? st.color, align: 'left', baseline: 'alphabetic' });
      const ann = st.annotate?.(tk.text, index);
      if (ann) drawAnnotation(g, t, ann, cx + w / 2, y - st.size * 0.98, st.size * 0.52, st.family);
      elements.push({ el: tk.text, x: cx + w / 2, w, index });
      index++;
    } else if (tk.kind === 'sub') {
      subText(g, tk.text, cx, y + st.size * 0.24, { size: st.size * 0.68, family: st.family, weight: Math.min(weight, 600), color: st.color, align: 'left', baseline: 'alphabetic' });
    } else if (tk.kind === 'sup') {
      subText(g, tk.text, cx, y - st.size * 0.42, { size: st.size * 0.68, family: st.family, weight: Math.min(weight, 600), color: st.color, align: 'left', baseline: 'alphabetic' });
    } else {
      subText(g, tk.text, cx, y, { size: st.size, family: st.family, weight, color: st.color, align: 'left', baseline: 'alphabetic' });
    }
    cx += w;
  }
  g.restore();
  return { width: cx - x, elements };
}

/** Oxidationszahl (oder „?“) über einem Symbol: kleiner Text, optional im Kästchen. */
export function drawAnnotation(g: CanvasRenderingContext2D, t: Theme, a: Annotation, x: number, y: number, size: number, family: string): void {
  if (a.boxed) {
    g.save();
    g.font = fontOf(size, 700, family);
    const w = Math.max(size * 1.4, g.measureText(a.text).width + 8);
    g.fillStyle = withAlpha(a.color, t.dark ? 0.24 : 0.12);
    roundRect(g, x - w / 2, y - size * 0.9, w, size * 1.3, 4);
    g.fill();
    g.strokeStyle = withAlpha(a.color, 0.8);
    g.lineWidth = 1.2;
    g.setLineDash([3, 2]);
    g.stroke();
    g.restore();
  }
  subText(g, a.text, x, y, { size, family, weight: 700, color: a.color, align: 'center', baseline: 'alphabetic' });
}

/* ------------------------------------------------------------------ */
/* Gleichungen                                                         */
/* ------------------------------------------------------------------ */

export interface EquationStyle extends Omit<FormulaStyle, 'annotate' | 'elementColor' | 'highlight'> {
  /** Beschriftung je Element und Teilchen (Seite 0 links, 1 rechts) */
  annotate?: (term: Term, side: 0 | 1, el: string) => Annotation | null;
  /** Farbe eines ganzen Teilchens (z. B. Elektronen) */
  termColor?: (term: Term, side: 0 | 1) => string | null;
  /** Koeffizient hervorheben (Farbe) */
  coefColor?: (term: Term, side: 0 | 1) => string | null;
  /** Durchgestrichene Teilchen (gekürzt) */
  struck?: (term: Term, side: 0 | 1) => boolean;
}

/** Formel eines Teilchens in Kern-Schreibweise (Ladung mit ^). */
export function termFormula(term: Term): string {
  if (term.formula.electron) return 'e-';
  const f = term.formula;
  // Ladung mit ^ (mehrstellig) oder ein einzelnes +/− am Ende (Kern-Schreibweise)
  const base = /\^\d*[+-]$/.test(f.source) ? f.source.replace(/\^\d*[+-]$/, '') : f.source.replace(/[+-]$/, '');
  if (!f.charge) return base;
  const n = Math.abs(f.charge);
  return `${base}^${n === 1 ? '' : n}${f.charge > 0 ? '+' : '-'}`;
}

interface Piece {
  kind: 'coef' | 'term' | 'op';
  text: string;
  term?: Term;
  side?: 0 | 1;
  w: number;
}

function pieces(g: CanvasRenderingContext2D, eq: Equation, size: number, family: string, weight: number): Piece[] {
  const out: Piece[] = [];
  g.save();
  g.font = fontOf(size, weight, family);
  const op = (text: string) => out.push({ kind: 'op', text, w: g.measureText(text).width });
  const side = (terms: Term[], s: 0 | 1) =>
    terms.forEach((term, i) => {
      if (i > 0) op(' + ');
      if (term.coefficient !== 1) {
        g.font = fontOf(size, 700, family);
        out.push({ kind: 'coef', text: `${term.coefficient} `, term, side: s, w: g.measureText(`${term.coefficient} `).width });
        g.font = fontOf(size, weight, family);
      }
      const text = termFormula(term);
      out.push({ kind: 'term', text, term, side: s, w: formulaWidth(g, text, size, family, weight) });
    });
  side(eq.reactants, 0);
  op(` ${eq.arrow} `);
  side(eq.products, 1);
  g.restore();
  return out;
}

/** Breite einer Gleichung in einer Zeile. */
export function equationWidth(g: CanvasRenderingContext2D, eq: Equation, size: number, family: string, weight = 600): number {
  return pieces(g, eq, size, family, weight).reduce((a, p) => a + p.w, 0);
}

export interface PlacedTerm {
  term: Term;
  side: 0 | 1;
  x: number;
  w: number;
  y: number;
  elements: PlacedElement[];
}

/** Zeichnet eine Gleichung in einer Zeile ab x. Gibt Breite und Lage der Teilchen zurück. */
export function drawEquation(g: CanvasRenderingContext2D, t: Theme, eq: Equation, x: number, y: number, st: EquationStyle): { width: number; terms: PlacedTerm[] } {
  const weight = st.weight ?? 600;
  const ps = pieces(g, eq, st.size, st.family, weight);
  let cx = x;
  const terms: PlacedTerm[] = [];
  for (const p of ps) {
    if (p.kind === 'op') {
      subText(g, p.text.trim(), cx + p.w / 2, y, { size: st.size, family: st.family, weight: 500, color: withAlpha(st.color, 0.8), align: 'center', baseline: 'alphabetic' });
    } else if (p.kind === 'coef') {
      const c = st.coefColor?.(p.term!, p.side!) ?? st.color;
      subText(g, p.text, cx, y, { size: st.size, family: st.family, weight: 700, color: c, align: 'left', baseline: 'alphabetic' });
    } else {
      const term = p.term!;
      const side = p.side!;
      const color = st.termColor?.(term, side) ?? st.color;
      const lay = drawFormula(g, t, p.text, cx, y, {
        size: st.size,
        family: st.family,
        color,
        weight,
        annotate: st.annotate ? (el) => st.annotate!(term, side, el) : undefined,
      });
      terms.push({ term, side, x: cx, w: p.w, y, elements: lay.elements });
      if (st.struck?.(term, side)) {
        g.save();
        g.strokeStyle = withAlpha(t.text, 0.7);
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(cx - 2, y - st.size * 0.1);
        g.lineTo(cx + p.w + 2, y - st.size * 0.55);
        g.stroke();
        g.restore();
      }
    }
    cx += p.w;
  }
  return { width: cx - x, terms };
}

/**
 * Gleichung in eine Box einpassen: erst kleiner setzen (bis `min`), dann
 * am Pfeil umbrechen. `y` ist die Grundlinie der ersten Zeile; zurück kommt
 * die Grundlinie der letzten Zeile und die verwendete Größe.
 */
export function drawEquationFit(
  g: CanvasRenderingContext2D,
  t: Theme,
  eq: Equation,
  box: { x: number; w: number },
  y: number,
  st: EquationStyle & { min?: number; align?: 'left' | 'center'; lineGap?: number },
): { lastY: number; size: number; lines: number; terms: PlacedTerm[] } {
  const min = st.min ?? 10;
  const weight = st.weight ?? 600;
  let size = st.size;
  let w = equationWidth(g, eq, size, st.family, weight);
  while (w > box.w && size > min) {
    size = Math.max(min, size - 0.5);
    w = equationWidth(g, eq, size, st.family, weight);
  }
  const gap = st.lineGap ?? size * (st.annotate ? 2.1 : 1.45);
  if (w <= box.w) {
    const x = st.align === 'center' ? box.x + (box.w - w) / 2 : box.x;
    const r = drawEquation(g, t, eq, x, y, { ...st, size });
    return { lastY: y, size, lines: 1, terms: r.terms };
  }
  // Zwei Zeilen: links | → rechts
  size = st.size;
  const lw = (s: number) => equationWidth(g, { reactants: eq.reactants, products: [], arrow: eq.arrow }, s, st.family, weight);
  const rw = (s: number) => equationWidth(g, { reactants: [], products: eq.products, arrow: eq.arrow }, s, st.family, weight);
  while ((lw(size) > box.w || rw(size) > box.w) && size > min * 0.85) size -= 0.5;
  const terms: PlacedTerm[] = [];
  const x1 = st.align === 'center' ? box.x + Math.max(0, (box.w - lw(size)) / 2) : box.x;
  terms.push(...drawSide(g, t, eq.reactants, 0, x1, y, { ...st, size }));
  const x2 = st.align === 'center' ? box.x + Math.max(0, (box.w - rw(size)) / 2) : box.x;
  const y2 = y + gap;
  subText(g, eq.arrow, x2 + size * 0.5, y2, { size, family: st.family, weight: 500, color: withAlpha(st.color, 0.8), align: 'center', baseline: 'alphabetic' });
  g.save();
  g.font = fontOf(size, 500, st.family);
  const aw = g.measureText(` ${eq.arrow} `).width;
  g.restore();
  terms.push(...drawSide(g, t, eq.products, 1, x2 + aw, y2, { ...st, size }));
  return { lastY: y2, size, lines: 2, terms };
}

function drawSide(g: CanvasRenderingContext2D, t: Theme, terms: Term[], side: 0 | 1, x: number, y: number, st: EquationStyle): PlacedTerm[] {
  // Eine Seite als „Gleichung“ ohne Pfeil zeichnen
  const eq: Equation = side === 0 ? { reactants: terms, products: [], arrow: '→' } : { reactants: [], products: terms, arrow: '→' };
  const weight = st.weight ?? 600;
  const ps = pieces(g, eq, st.size, st.family, weight).filter((p) => !(p.kind === 'op' && p.text.trim() === '→'));
  let cx = x;
  const out: PlacedTerm[] = [];
  for (const p of ps) {
    if (p.kind === 'op') subText(g, p.text.trim(), cx + p.w / 2, y, { size: st.size, family: st.family, weight: 500, color: withAlpha(st.color, 0.8), align: 'center', baseline: 'alphabetic' });
    else if (p.kind === 'coef') subText(g, p.text, cx, y, { size: st.size, family: st.family, weight: 700, color: st.coefColor?.(p.term!, side) ?? st.color, align: 'left', baseline: 'alphabetic' });
    else {
      const term = p.term!;
      const lay = drawFormula(g, t, p.text, cx, y, {
        size: st.size,
        family: st.family,
        color: st.termColor?.(term, side) ?? st.color,
        weight,
        annotate: st.annotate ? (el) => st.annotate!(term, side, el) : undefined,
      });
      out.push({ term, side, x: cx, w: p.w, y, elements: lay.elements });
      if (st.struck?.(term, side)) {
        g.save();
        g.strokeStyle = withAlpha(t.text, 0.7);
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(cx - 2, y - st.size * 0.1);
        g.lineTo(cx + p.w + 2, y - st.size * 0.55);
        g.stroke();
        g.restore();
      }
    }
    cx += p.w;
  }
  return out;
}

/** Formel als Unicode-Text (Tief-/Hochzahlen) für Fließtext. */
export function fmtFormula(f: string): string {
  const sub = '₀₁₂₃₄₅₆₇₈₉';
  const sup = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const m = /^(\d+\s+)?(.*?)(\^(\d*)([+-]))?$/.exec(f.trim())!;
  let body = (m[2] ?? '').replace(/\d/g, (d) => sub[Number(d)]!);
  const coef = m[1] ?? '';
  if (!m[3] && /[+-]$/.test(body)) {
    const c = body.endsWith('+') ? '⁺' : '⁻';
    body = body.slice(0, -1) + c;
  }
  const charge = m[3] ? (m[4] ? m[4].replace(/\d/g, (d) => sup[Number(d)]!) : '') + (m[5] === '+' ? '⁺' : '⁻') : '';
  return `${coef}${body}${charge}`;
}
