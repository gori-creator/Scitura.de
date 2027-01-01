/**
 * Kleiner Formelsetzer: Hochzahlen werden echt hochgesetzt, auch Brüche wie
 * `a^(m/n)` und verschachtelte wie `2^(3²)`. Verstanden werden Unicode-
 * Hochzeichen (aᵐ⁺ⁿ), `^(…)` und `^x`. Text zwischen `\u0001` und `\u0002`
 * bekommt die Hervorhebungsfarbe.
 */
export interface Piece {
  text: string;
  level: number;
  hl: boolean;
}

const RAISED = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾ᵐⁿˣᵏ';
const PLAIN = '0123456789+−()mnxk';

export function parseRich(value: string): Piece[] {
  const out: Piece[] = [];
  let hl = false;
  const push = (text: string, level: number) => {
    const last = out[out.length - 1];
    if (last && last.level === level && last.hl === hl) last.text += text;
    else out.push({ text, level, hl });
  };
  const walk = (s: string, level: number) => {
    let i = 0;
    let inRun = false;
    while (i < s.length) {
      const ch = s[i]!;
      const up = RAISED.indexOf(ch);
      // Malpunkt mitten in einer Hochzahl (aᵐ·ⁿ) bleibt oben
      if (up >= 0 || (ch === '·' && inRun && RAISED.includes(s[i + 1] ?? ' '))) {
        push(up >= 0 ? PLAIN[up]! : '·', level + 1);
        inRun = true;
        i++;
        continue;
      }
      inRun = false;
      if (ch === '\u0001' || ch === '\u0002') {
        hl = ch === '\u0001';
        i++;
        continue;
      }
      if (ch === '^') {
        if (s[i + 1] === '(') {
          let depth = 0;
          let j = i + 1;
          for (; j < s.length; j++) {
            if (s[j] === '(') depth++;
            else if (s[j] === ')' && --depth === 0) break;
          }
          walk(s.slice(i + 2, j), level + 1);
          i = j + 1;
          continue;
        }
        const m = /^\u0001?[−-]?(\d+([.,]\d+)?|\?|[a-z])\u0002?/.exec(s.slice(i + 1));
        if (m) {
          walk(m[0].replace('-', '−'), level + 1);
          i += 1 + m[0].length;
          continue;
        }
      }
      push(ch, level);
      i++;
    }
  };
  walk(value, 0);
  return out;
}

export interface RichStyle {
  size: number;
  family: string;
  weight?: number | string;
  italic?: boolean;
  color: string;
  /** Farbe des hervorgehobenen Teils. */
  highlight?: string;
  align?: CanvasTextAlign;
}

const fontOf = (st: RichStyle, level: number) => {
  const size = st.size * 0.72 ** Math.min(level, 2);
  return `${st.italic ? 'italic ' : ''}${st.weight ?? 500} ${Math.round(Math.max(size, 8) * 2) / 2}px ${st.family}`;
};

export function measureRich(g: CanvasRenderingContext2D, value: string, st: RichStyle): number {
  let w = 0;
  for (const p of parseRich(value)) {
    g.font = fontOf(st, p.level);
    w += g.measureText(p.text).width;
  }
  return w;
}

/** Zeichnet die Formel; `y` ist die Mitte der Grundschrift. Gibt die Breite zurück. */
export function rich(g: CanvasRenderingContext2D, value: string, x: number, y: number, st: RichStyle): number {
  const total = measureRich(g, value, st);
  let cx = st.align === 'center' ? x - total / 2 : st.align === 'right' ? x - total : x;
  g.save();
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  for (const p of parseRich(value)) {
    g.font = fontOf(st, p.level);
    g.fillStyle = p.hl ? (st.highlight ?? st.color) : st.color;
    const lift = p.level === 0 ? 0 : p.level === 1 ? 0.36 : 0.56;
    g.fillText(p.text, cx, y - st.size * lift);
    cx += g.measureText(p.text).width;
  }
  g.restore();
  return total;
}

/** Schreibt so groß wie möglich (höchstens `st.size`), damit `maxW` reicht. */
export function richFit(g: CanvasRenderingContext2D, value: string, x: number, y: number, st: RichStyle, maxW: number, min = 12): number {
  const w = measureRich(g, value, st);
  const size = w > maxW ? Math.max(min, (st.size * maxW) / w) : st.size;
  rich(g, value, x, y, { ...st, size });
  return size;
}

/** Formel als HTML mit <sup> für die Messwerte unter dem Bild (Text wird maskiert). */
export function htmlRich(value: string): string {
  return parseRich(value)
    .map((p) => '<sup>'.repeat(p.level) + p.text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</sup>'.repeat(p.level))
    .join('');
}

/**
 * Farbige Teile einer Formel, bei denen die Hochzahl in einem eigenen Teil
 * steht („e^(“ | „2x + 1“ | „)“): Die Teile der Hochzahl werden als `up`
 * markiert, „^(“ und die schließende Klammer entfallen.
 */
export function raiseSplit<T extends { s: string }>(segs: T[]): (T & { up?: boolean })[] {
  const out: (T & { up?: boolean })[] = [];
  let open: 'none' | 'next' | 'paren' = 'none';
  let depth = 0;
  for (const seg of segs) {
    let s = seg.s;
    let up = open !== 'none';
    if (open === 'next') open = 'none';
    else if (open === 'paren') {
      let end = -1;
      for (let i = 0; i < s.length && end < 0; i++) {
        if (s[i] === '(') depth++;
        else if (s[i] === ')' && depth-- === 0) end = i;
      }
      if (end >= 0) {
        if (end > 0) out.push({ ...seg, s: s.slice(0, end), up: true });
        s = s.slice(end + 1);
        up = false;
        open = 'none';
      }
    }
    if (open === 'none') {
      const tail = /\^(\()?$/.exec(s);
      if (tail) {
        s = s.slice(0, tail.index);
        open = tail[1] ? 'paren' : 'next';
        depth = 0;
      }
    }
    if (s) out.push({ ...seg, s, up });
  }
  return out;
}

/** Schützt Leerzeichen in „^(…)“, damit ein Umbruch die Hochzahl nicht trennt. */
export const protectRaised = (s: string): string => s.replace(/\^\([^()]*(\([^()]*\))?[^()]*\)/g, (hit) => hit.replace(/ /g, '\u00a0'));
