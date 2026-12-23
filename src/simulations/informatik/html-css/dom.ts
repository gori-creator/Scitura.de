/**
 * Kleiner HTML-Leser: Quelltext → Elementbaum. Er kennt nur eine Handvoll Tags
 * und ergänzt fehlende End-Tags so, wie es Browser in diesen einfachen Fällen
 * auch tun. Es entsteht nie echtes HTML, nur diese eigene Baumstruktur.
 */
export const TAGS = ['html', 'head', 'title', 'body', 'h1', 'h2', 'p', 'ul', 'ol', 'li', 'strong', 'em', 'a', 'img'] as const;
export type Tag = (typeof TAGS)[number];
/** Elemente im Fließtext; alle anderen bilden einen eigenen Block. */
const INLINE = ['strong', 'em', 'a', 'img'];
/** Hervorhebungen, die der Browser nach einem falschen Ende neu öffnet. */
const FORMAT = ['strong', 'em'];
const CLOSES_P = ['h1', 'h2', 'p', 'ul', 'ol'];

export interface TextNode {
  kind: 'text';
  text: string;
  line: number;
  parent: ElementNode;
}
export interface ElementNode {
  kind: 'element';
  /** Tag-Name in Kleinbuchstaben, auch wenn es ihn nicht gibt. */
  tag: string;
  attrs: Record<string, string>;
  children: (ElementNode | TextNode)[];
  parent: ElementNode | null;
  /** Zeilen des Quelltexts (ab 0), in denen das Element beginnt und endet. */
  line: number;
  endLine: number;
  /** Vom Browser wieder geöffnet, steht so nicht im Quelltext. */
  added: boolean;
}
export type ProblemKind = 'unknown' | 'unclosed' | 'crossed' | 'stray' | 'broken';
export interface Problem {
  kind: ProblemKind;
  tag: string;
  line: number;
}
export interface Dom {
  root: ElementNode;
  problems: Problem[];
}
export const isInline = (tag: string): boolean => INLINE.includes(tag) || !(TAGS as readonly string[]).includes(tag);
export const isKnown = (tag: string): boolean => (TAGS as readonly string[]).includes(tag);

export type Token = { kind: 'open'; tag: string; attrs: Record<string, string>; line: number } | { kind: 'close'; tag: string; line: number } | { kind: 'text'; text: string; line: number } | { kind: 'broken'; text: string; line: number };

/** Attribute lesen: name="wert", auch mit einfachen oder typografischen Anführungszeichen. */
function readAttrs(s: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of s.matchAll(/([a-z-]+)\s*=\s*(?:["“”„]([^"“”„]*)["“”„]|'([^']*)'|([^\s"']+))/gi)) out[m[1]!.toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
  return out;
}
/** Zerlegt den Quelltext in Start-Tags, End-Tags und Text. */
export function tokenize(source: string): Token[] {
  const out: Token[] = [];
  let line = 0;
  let i = 0;
  const count = (s: string) => {
    line += s.split('\n').length - 1;
  };
  while (i < source.length) {
    // Kommentare und <!DOCTYPE …> erscheinen nicht auf der Seite
    if (source.startsWith('<!', i)) {
      const mark = source.startsWith('<!--', i) ? '-->' : '>';
      const at = source.indexOf(mark, i + 2);
      const stop = at < 0 ? source.length : at + mark.length;
      count(source.slice(i, stop));
      i = stop;
      continue;
    }
    if (source[i] === '<' && /[a-z/]/i.test(source[i + 1] ?? '')) {
      const end = source.indexOf('>', i);
      const next = source.indexOf('<', i + 1);
      if (end < 0 || (next >= 0 && next < end)) {
        const stop = next < 0 ? source.length : next;
        out.push({ kind: 'broken', text: source.slice(i, stop).trim(), line });
        count(source.slice(i, stop));
        i = stop;
        continue;
      }
      const inner = source.slice(i + 1, end);
      const m = inner.match(/^(\/?)\s*([a-z][a-z0-9]*)/i);
      if (!m) out.push({ kind: 'broken', text: source.slice(i, end + 1), line });
      else if (m[1]) out.push({ kind: 'close', tag: m[2]!.toLowerCase(), line });
      else out.push({ kind: 'open', tag: m[2]!.toLowerCase(), attrs: readAttrs(inner.slice(m[0].length)), line });
      count(inner);
      i = end + 1;
      continue;
    }
    let end = i + 1;
    while (end < source.length && !(source[end] === '<' && /[a-z/!]/i.test(source[end + 1] ?? ''))) end++;
    const raw = source.slice(i, end);
    // Mehrere Leerzeichen und Zeilenumbrüche zählen wie ein Leerzeichen
    const lead = raw.length - raw.trimStart().length;
    const start = line + raw.slice(0, lead).split('\n').length - 1;
    out.push({ kind: 'text', text: raw.replace(/\s+/g, ' '), line: start });
    count(raw);
    i = end;
  }
  return out;
}

const element = (tag: string, parent: ElementNode | null, line: number, attrs: Record<string, string> = {}, added = false): ElementNode => ({
  kind: 'element',
  tag,
  attrs,
  children: [],
  parent,
  line,
  endLine: line,
  added,
});

/** Baut den Elementbaum. Fehlt `<html>`, ist `body` die Wurzel. */
export function parse(source: string): Dom {
  const problems: Problem[] = [];
  const whole = /<html[\s>]/i.test(source);
  const root = element(whole ? 'html' : 'body', null, 0);
  let stack: ElementNode[] = [root];
  /** Offene Hervorhebungen, die ihr End-Tag noch nicht hatten. */
  let active: string[] = [];
  let last = 0;
  const top = () => stack.at(-1)!;
  const isOpen = (tag: string) => stack.some((e) => e.tag === tag);
  /** Platz des zuletzt geöffneten passenden Elements oder −1. */
  const lastWhere = (f: (e: ElementNode, i: number) => boolean): number => stack.reduce((a, e, i) => (f(e, i) ? i : a), -1);
  const push = (node: ElementNode) => {
    top().children.push(node);
    stack.push(node);
  };
  /** Schließt alles bis zum Element `at` einschließlich. */
  const closeTo = (at: number, line: number): ElementNode[] => {
    const gone = stack.slice(at);
    for (const e of gone) e.endLine = line;
    stack = stack.slice(0, at);
    return gone;
  };
  const report = (kind: ProblemKind, tag: string, line: number) => problems.push({ kind, tag, line });
  /** Vor neuem Text öffnet der Browser vergessene Hervorhebungen wieder. */
  const reopen = (line: number) => {
    for (const tag of active) if (!isOpen(tag)) push(element(tag, top(), line, {}, true));
  };
  for (const t of tokenize(source)) {
    last = t.line;
    if (t.kind === 'broken') {
      report('broken', t.text.slice(0, 14), t.line);
      continue;
    }
    if (t.kind === 'text') {
      const inBlock = !['html', 'head', 'ul', 'ol'].includes(top().tag);
      if (!t.text.trim()) {
        // Ein Leerzeichen zwischen zwei Wörtern bleibt, Einrückung nicht
        const before = top().children.at(-1);
        if (inBlock && before && (before.kind === 'text' || isInline(before.tag))) top().children.push({ kind: 'text', text: ' ', line: t.line, parent: top() });
        continue;
      }
      reopen(t.line);
      top().children.push({ kind: 'text', text: t.text, line: t.line, parent: top() });
      continue;
    }
    if (t.kind === 'open') {
      if (t.tag === root.tag && !root.children.length) {
        root.attrs = t.attrs;
        root.line = t.line;
        continue;
      }
      if (!isKnown(t.tag)) report('unknown', t.tag, t.line);
      // <p> endet vor dem nächsten Block, <li> vor dem nächsten <li>
      if (CLOSES_P.includes(t.tag) && isOpen('p'))
        closeTo(
          lastWhere((e) => e.tag === 'p'),
          t.line,
        );
      // Eine neue Überschrift beendet eine noch offene
      if (/^h[12]$/.test(t.tag) && /^h[12]$/.test(top().tag)) {
        report('unclosed', top().tag, top().line);
        closeTo(stack.length - 1, t.line);
      }
      if (t.tag === 'li') {
        const at = lastWhere((e) => e.tag === 'li' || e.tag === 'ul' || e.tag === 'ol');
        if (at >= 0 && stack[at]!.tag === 'li') closeTo(at, t.line);
      }
      if (isInline(t.tag)) reopen(t.line);
      const node = element(t.tag, top(), t.line, t.attrs);
      if (t.tag === 'img') top().children.push(node);
      else {
        push(node);
        if (FORMAT.includes(t.tag)) active.push(t.tag);
      }
      continue;
    }
    // End-Tag
    if (t.tag === root.tag) {
      root.endLine = t.line;
      continue;
    }
    const same = (e: ElementNode) => e.tag === t.tag || (/^h[12]$/.test(t.tag) && /^h[12]$/.test(e.tag));
    const at = lastWhere((e, i) => i > 0 && same(e));
    const wasActive = active.lastIndexOf(t.tag);
    if (wasActive >= 0) active = active.filter((_, i) => i !== wasActive);
    if (at < 0) {
      if (wasActive < 0) report('stray', t.tag, t.line);
      continue;
    }
    if (stack[at]!.tag !== t.tag) report('crossed', stack[at]!.tag, t.line);
    const gone = closeTo(at, t.line);
    // Was dazwischen noch offen war, ist falsch verschachtelt oder vergessen
    for (const e of gone.slice(1)) if (!e.added && e.tag !== 'p' && e.tag !== 'li') report(isInline(e.tag) ? 'crossed' : 'unclosed', e.tag, isInline(e.tag) ? t.line : e.line);
  }
  root.endLine = Math.max(root.endLine, last);
  for (const e of stack.slice(1)) {
    e.endLine = last;
    if (!e.added) report('unclosed', e.tag, e.line);
  }
  const seen = new Set<string>();
  return {
    root,
    problems: problems.filter((p) => {
      const key = `${p.tag}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }),
  };
}

/** Alle Elemente in der Reihenfolge des Quelltexts (Wurzel zuerst). */
export function elementsOf(root: ElementNode): ElementNode[] {
  const out: ElementNode[] = [root];
  for (const c of root.children) if (c.kind === 'element') out.push(...elementsOf(c));
  return out;
}
export const childElements = (e: ElementNode): ElementNode[] => e.children.filter((c): c is ElementNode => c.kind === 'element');
export function depthOf(e: ElementNode): number {
  let d = 0;
  for (let p = e.parent; p; p = p.parent) d++;
  return d;
}
/** Sichtbarer Text eines Elements mit allen Nachkommen. */
export const textOf = (e: ElementNode): string => e.children.map((c) => (c.kind === 'text' ? c.text : textOf(c))).join('');
/** Text, der direkt im Element steht. */
export const ownText = (e: ElementNode): string =>
  e.children
    .map((c) => (c.kind === 'text' ? c.text.trim() : ''))
    .filter((s) => s.length > 1)
    .join(' … ');
/** Titel im Reiter des Browsers. */
export const titleOf = (root: ElementNode): string => {
  const t = elementsOf(root).find((e) => e.tag === 'title');
  return t ? textOf(t).trim() : '';
};
