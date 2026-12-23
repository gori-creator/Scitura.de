/**
 * Kleiner CSS-Teil: Regeln lesen und berechnen, welcher Wert bei einem Element
 * gewinnt (Vererbung, Klasse vor Tag-Name, spätere Regel vor früherer).
 */
import { elementsOf, type ElementNode } from './dom';

export const PROPS = ['color', 'background', 'font-size', 'text-align'] as const;
export type Prop = (typeof PROPS)[number];
/** Farbnamen aus CSS; gezeichnet werden sie mit den Farben des Farbschemas. */
export const INKS = ['black', 'gray', 'blue', 'crimson', 'green', 'chocolate', 'purple'] as const;
export const PAPERS = ['white', 'lightblue', 'mistyrose', 'honeydew', 'moccasin', 'lavender'] as const;

export interface Rule {
  selector: string;
  prop: Prop;
  value: string;
  line: number;
}
/** Vererbt werden Schriftfarbe, Schriftgröße und Ausrichtung, der Hintergrund nicht. */
export const inherits = (p: Prop): boolean => p !== 'background';

export function validValue(prop: Prop, value: string): boolean {
  if (prop === 'color' || prop === 'background') return (INKS as readonly string[]).includes(value) || (PAPERS as readonly string[]).includes(value);
  if (prop === 'text-align') return ['left', 'center', 'right'].includes(value);
  const n = Number(value.replace(/px$/, ''));
  return /^\d+px$/.test(value) && n >= 8 && n <= 60;
}
/** Liest Regeln der Form „h1 { color: blue; }“; Unlesbares wird wie im Browser übergangen. */
export function parseCss(source: string): Rule[] {
  const out: Rule[] = [];
  for (const m of source.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const before = source.slice(0, m.index! + m[1]!.length - m[1]!.trimStart().length);
    const selector = m[1]!.trim();
    if (!/^\.?[a-z][a-z0-9-]*$/i.test(selector)) continue;
    let line = before.split('\n').length - 1;
    line += m[1]!.trimStart().split('\n').length - 1;
    for (const part of m[2]!.split(';')) {
      const lead = part.length - part.trimStart().length;
      const here = line + part.slice(0, lead).split('\n').length - 1;
      line += part.split('\n').length - 1;
      const [name, value] = part.split(':').map((s) => s.trim().toLowerCase());
      if (!name || !value || !(PROPS as readonly string[]).includes(name) || !validValue(name as Prop, value)) continue;
      out.push({ selector, prop: name as Prop, value, line: here });
    }
  }
  return out;
}
export const matches = (selector: string, e: ElementNode): boolean => (selector.startsWith('.') ? (e.attrs.class ?? '').split(' ').includes(selector.slice(1)) : e.tag === selector.toLowerCase());
export const matched = (selector: string, root: ElementNode): ElementNode[] => elementsOf(root).filter((e) => matches(selector, e));
/** Klasse wiegt mehr als Tag-Name; bei gleichem Gewicht gilt die spätere Regel. */
export function winner(rules: readonly Rule[], e: ElementNode, prop: Prop): Rule | null {
  let best: Rule | null = null;
  const weight = (r: Rule) => (r.selector.startsWith('.') ? 1 : 0);
  for (const r of rules) if (r.prop === prop && matches(r.selector, e) && (!best || weight(r) >= weight(best))) best = r;
  return best;
}
export interface Value {
  value: string;
  /** Regel, Vererbung oder Voreinstellung des Browsers. */
  from: 'rule' | 'inherit' | 'default';
  rule: Rule | null;
  /** Element, von dem der Wert stammt. */
  source: ElementNode;
}
const BASE_SIZE = 16;
/** Voreinstellungen des Browsers für einzelne Elemente. */
function preset(e: ElementNode, prop: Prop, rules: readonly Rule[]): string | null {
  if (prop === 'color' && e.tag === 'a') return 'blue';
  if (prop === 'font-size' && (e.tag === 'h1' || e.tag === 'h2')) {
    const size = e.parent ? Number(compute(rules, e.parent, prop).value.replace('px', '')) : BASE_SIZE;
    return `${Math.round(size * (e.tag === 'h1' ? 2 : 1.5))}px`;
  }
  return null;
}
const START: Record<Prop, string> = { color: 'black', background: 'none', 'font-size': `${BASE_SIZE}px`, 'text-align': 'left' };
export function compute(rules: readonly Rule[], e: ElementNode, prop: Prop): Value {
  const rule = winner(rules, e, prop);
  if (rule) return { value: rule.value, from: 'rule', rule, source: e };
  const own = preset(e, prop, rules);
  if (own) return { value: own, from: 'default', rule: null, source: e };
  if (inherits(prop) && e.parent) {
    const up = compute(rules, e.parent, prop);
    return up.from === 'default' && up.value === START[prop] ? { ...up, source: e } : { ...up, from: 'inherit' };
  }
  return { value: START[prop], from: 'default', rule: null, source: e };
}
