/**
 * Formelsatz für Tafel-Ansichten: Hochzahlen, Indizes, Brüche mit Bruchstrich,
 * Wurzeln, Integral- und Summenzeichen mit Grenzen.
 *
 * In Texten steht eine Formel zwischen Dollarzeichen, z. B.
 * „Summe $\\f{a}{1 − q}$“. Darin gilt: `x^{−2}` Hochzahl, `c_{0}` Index,
 * `\\f{a}{b}` Bruch, `\\r{x}` Wurzel, `\\i{a}{b}` Integral von a bis b,
 * `\\s{k=1}{n}` Summenzeichen, `\\t{d}` aufrecht. `plain` macht daraus reinen Text
 * für Vorlesen und Ergebnisse.
 */

export interface FormulaStyle {
  size: number;
  font: string;
  mathFont: string;
  color: string;
  /** Schriftstärke für Text (Standard 600). */
  weight?: number;
  palette?: Record<string, string>;
}

type Node =
  | { t: 'str'; s: string }
  | { t: 'sub' | 'sup'; c: Node[] }
  | { t: 'frac'; n: Node[]; d: Node[] }
  | { t: 'sqrt'; c: Node[] }
  | { t: 'sum'; lo: Node[]; hi: Node[] }
  | { t: 'int'; lo: Node[]; hi: Node[] }
  | { t: 'color'; key: string; c: Node[] }
  | { t: 'bold'; c: Node[] }
  | { t: 'up'; c: Node[] };

/** Gesetzter Formelteil: Breite, Ober- und Unterlänge (bezogen auf die Grundlinie), Zeichenfunktion. */
export interface FormulaBox {
  w: number;
  asc: number;
  desc: number;
  draw(g: CanvasRenderingContext2D, x: number, y: number): void;
}

interface Ctx {
  size: number;
  color: string;
  weight: number;
  upright: boolean;
}

const cache = new Map<string, Node[]>();

function parse(src: string): Node[] {
  const hit = cache.get(src);
  if (hit) return hit;
  let i = 0;
  const group = (): Node[] => {
    if (src[i] !== '{') {
      const ch = src[i] ?? '';
      i++;
      return ch ? [{ t: 'str', s: ch }] : [];
    }
    i++;
    const out = seq('}');
    i++;
    return out;
  };
  const textOf = (nodes: Node[]) => nodes.map((n) => (n.t === 'str' ? n.s : '')).join('');
  const seq = (end?: string): Node[] => {
    const out: Node[] = [];
    let buf = '';
    const flush = () => {
      if (buf) out.push({ t: 'str', s: buf });
      buf = '';
    };
    while (i < src.length && src[i] !== end) {
      const ch = src[i]!;
      if (ch === '\\' && i + 1 < src.length && 'frcbtsi'.includes(src[i + 1]!)) {
        const cmd = src[i + 1]!;
        i += 2;
        flush();
        if (cmd === 'f') {
          const n = group();
          out.push({ t: 'frac', n, d: group() });
        } else if (cmd === 'r') out.push({ t: 'sqrt', c: group() });
        else if (cmd === 'i') {
          const lo = group();
          out.push({ t: 'int', lo, hi: group() });
        }
        else if (cmd === 's') {
          const lo = group();
          out.push({ t: 'sum', lo, hi: group() });
        }
        else if (cmd === 'c') {
          const key = textOf(group());
          out.push({ t: 'color', key, c: group() });
        } else if (cmd === 'b') out.push({ t: 'bold', c: group() });
        else out.push({ t: 'up', c: group() });
      } else if (ch === '_' || ch === '^') {
        flush();
        i++;
        out.push({ t: ch === '_' ? 'sub' : 'sup', c: group() });
      } else {
        buf += ch;
        i++;
      }
    }
    flush();
    return out;
  };
  const nodes = seq();
  if (cache.size > 400) cache.clear();
  cache.set(src, nodes);
  return nodes;
}

const LETTER = /\p{L}/u;
/** Buchstabe (auch Umlaute); π zählt nicht, es bleibt aufrecht und trennt Variablen nicht. */
const isLetter = (c: string | undefined) => !!c && c !== 'π' && LETTER.test(c);

function hbox(boxes: FormulaBox[]): FormulaBox {
  let w = 0;
  let asc = 0;
  let desc = 0;
  for (const b of boxes) {
    w += b.w;
    asc = Math.max(asc, b.asc);
    desc = Math.max(desc, b.desc);
  }
  return {
    w,
    asc,
    desc,
    draw(g, x, y) {
      let cx = x;
      for (const b of boxes) {
        b.draw(g, cx, y);
        cx += b.w;
      }
    },
  };
}

function layout(g: CanvasRenderingContext2D, nodes: Node[], ctx: Ctx, style: FormulaStyle): FormulaBox {
  const boxes: FormulaBox[] = [];
  for (const node of nodes) {
    switch (node.t) {
      case 'str':
        boxes.push(...strBoxes(g, node.s, ctx, style));
        break;
      case 'up':
        boxes.push(layout(g, node.c, { ...ctx, upright: true }, style));
        break;
      case 'bold':
        boxes.push(layout(g, node.c, { ...ctx, weight: 800 }, style));
        break;
      case 'color':
        boxes.push(layout(g, node.c, { ...ctx, color: style.palette?.[node.key] ?? ctx.color }, style));
        break;
      case 'sub':
      case 'sup': {
        const inner = layout(g, node.c, { ...ctx, size: ctx.size * 0.75 }, style);
        const shift = node.t === 'sub' ? ctx.size * 0.26 : -ctx.size * 0.42;
        boxes.push({
          w: inner.w + 1,
          asc: Math.max(0, inner.asc - shift),
          desc: Math.max(0, inner.desc + shift),
          draw: (g2, x, y) => inner.draw(g2, x + 0.5, y + shift),
        });
        break;
      }
      case 'frac': {
        const inner = { ...ctx, size: ctx.size * 0.92 };
        const n = layout(g, node.n, inner, style);
        const d = layout(g, node.d, inner, style);
        const axis = ctx.size * 0.3;
        const gap = ctx.size * 0.14;
        const bar = Math.max(1.2, ctx.size * 0.07);
        const w = Math.max(n.w, d.w) + ctx.size * 0.3;
        const color = ctx.color;
        boxes.push({
          w: w + ctx.size * 0.16,
          asc: axis + gap + n.desc + n.asc,
          desc: Math.max(0, gap + d.asc + d.desc - axis),
          draw: (g2, x, y) => {
            const cx = x + ctx.size * 0.08 + w / 2;
            n.draw(g2, cx - n.w / 2, y - axis - gap - n.desc);
            d.draw(g2, cx - d.w / 2, y - axis + gap + d.asc);
            g2.fillStyle = color;
            g2.fillRect(x + ctx.size * 0.08, y - axis - bar / 2, w, bar);
          },
        });
        break;
      }
      case 'int': {
        const small = { ...ctx, size: ctx.size * 0.74 };
        const lo = layout(g, node.lo, small, style);
        const hi = layout(g, node.hi, small, style);
        const big = ctx.size * 1.55;
        const font = `400 ${big}px ${style.mathFont}`;
        g.font = font;
        const gw = g.measureText('∫').width;
        const color = ctx.color;
        const top = big * 0.8;
        const bottom = big * 0.28;
        boxes.push({
          w: gw + Math.max(lo.w + gw * 0.2, hi.w) + ctx.size * 0.22,
          asc: top + hi.asc * 0.4,
          desc: bottom + lo.desc + lo.asc * 0.25 + 1,
          draw: (g2, x, y) => {
            g2.font = font;
            g2.fillStyle = color;
            g2.textAlign = 'left';
            g2.textBaseline = 'alphabetic';
            g2.fillText('∫', x, y + big * 0.2);
            hi.draw(g2, x + gw * 0.92, y - top + hi.asc * 0.95);
            lo.draw(g2, x + gw * 0.68, y + bottom + lo.asc * 0.25);
          },
        });
        break;
      }
      case 'sum': {
        const small = { ...ctx, size: ctx.size * 0.7 };
        const lo = layout(g, node.lo, small, style);
        const hi = layout(g, node.hi, small, style);
        const big = ctx.size * 1.35;
        const font = `400 ${big}px ${style.mathFont}`;
        g.font = font;
        const gw = g.measureText('∑').width;
        const color = ctx.color;
        const w = Math.max(gw, lo.w, hi.w);
        const top = big * 0.78;
        const bottom = big * 0.44;
        boxes.push({
          w: w + ctx.size * 0.2,
          asc: top + hi.asc + hi.desc,
          desc: bottom + lo.asc + lo.desc,
          draw: (g2, x, y) => {
            g2.font = font;
            g2.fillStyle = color;
            g2.textAlign = 'left';
            g2.textBaseline = 'alphabetic';
            g2.fillText('∑', x + (w - gw) / 2, y + big * 0.08);
            hi.draw(g2, x + (w - hi.w) / 2, y - top - hi.desc + 1);
            lo.draw(g2, x + (w - lo.w) / 2, y + bottom + lo.asc - 1);
          },
        });
        break;
      }
      case 'sqrt': {
        const body = layout(g, node.c, ctx, style);
        const pad = ctx.size * 0.12;
        const top = body.asc + pad + 1;
        const bottom = body.desc + 1;
        const sign = ctx.size * 0.62;
        const color = ctx.color;
        const lw = Math.max(1.2, ctx.size * 0.075);
        boxes.push({
          w: sign + body.w + ctx.size * 0.12,
          asc: top + lw,
          desc: bottom,
          draw: (g2, x, y) => {
            g2.save();
            g2.strokeStyle = color;
            g2.lineWidth = lw;
            g2.lineJoin = 'round';
            g2.lineCap = 'round';
            g2.beginPath();
            g2.moveTo(x + sign * 0.06, y - (top + bottom) * 0.42 + bottom);
            g2.lineTo(x + sign * 0.26, y - (top + bottom) * 0.5 + bottom);
            g2.lineTo(x + sign * 0.52, y + bottom);
            g2.lineTo(x + sign * 0.9, y - top);
            g2.lineTo(x + sign + body.w + ctx.size * 0.06, y - top);
            g2.stroke();
            g2.restore();
            body.draw(g2, x + sign, y);
          },
        });
        break;
      }
    }
  }
  return hbox(boxes);
}

/** Zeichenkette in aufrechte Textstücke und kursive Variablen zerlegen. */
function strBoxes(g: CanvasRenderingContext2D, s: string, ctx: Ctx, style: FormulaStyle): FormulaBox[] {
  const out: FormulaBox[] = [];
  let buf = '';
  const textFont = `${ctx.weight} ${ctx.size}px ${style.font}`;
  const varFont = `italic ${ctx.weight >= 700 ? 700 : 500} ${Math.round(ctx.size * 1.12 * 10) / 10}px ${style.mathFont}`;
  const push = (str: string, font: string, italic: boolean) => {
    if (!str) return;
    g.font = font;
    const w = g.measureText(str).width + (italic ? ctx.size * 0.06 : 0);
    const color = ctx.color;
    out.push({
      w,
      asc: ctx.size * 0.76,
      desc: ctx.size * 0.22,
      draw: (g2, x, y) => {
        g2.font = font;
        g2.fillStyle = color;
        g2.textAlign = 'left';
        g2.textBaseline = 'alphabetic';
        g2.fillText(str, x, y);
      },
    });
  };
  const chars = [...s];
  chars.forEach((c, k) => {
    if (!ctx.upright && isLetter(c) && !isLetter(chars[k - 1]) && !isLetter(chars[k + 1])) {
      push(buf, textFont, false);
      buf = '';
      push(c, varFont, true);
    } else buf += c;
  });
  push(buf, textFont, false);
  return out;
}

/** Formel setzen (zum Messen und späteren Zeichnen an der Grundlinie). */
export function formula(g: CanvasRenderingContext2D, src: string, style: FormulaStyle): FormulaBox {
  return layout(g, parse(src), { size: style.size, color: style.color, weight: style.weight ?? 600, upright: false }, style);
}

/* ---------------- Texte mit eingestreuten Formeln ---------------- */

export interface Segment {
  s: string;
  math: boolean;
}
export const segments = (s: string): Segment[] => s.split('$').map((t, i) => ({ s: t, math: i % 2 === 1 })).filter((t) => t.s !== '');
export const hasMath = (s: string): boolean => s.includes('$');

const SUPS: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '−': '⁻', p: 'ᵖ', x: 'ˣ', b: 'ᵇ', t: 'ᵗ', k: 'ᵏ', n: 'ⁿ', '+': '⁺', '(': '⁽', ')': '⁾' };
const SUBS: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', n: 'ₙ', k: 'ₖ', '+': '₊', '−': '₋' };

function plainNodes(nodes: Node[], en: boolean): string {
  const wrapped = (n: Node[]) => {
    const s = plainNodes(n, en);
    return /[ +·/−]/.test(s.slice(1)) ? `(${s})` : s;
  };
  return nodes
    .map((n) => {
      switch (n.t) {
        case 'str':
          return n.s;
        case 'sup': {
          const s = plainNodes(n.c, en);
          return [...s].every((c) => c in SUPS) ? [...s].map((c) => SUPS[c]!).join('') : ` ${en ? 'to the power' : 'hoch'} (${s})`;
        }
        case 'sub': {
          const s = plainNodes(n.c, en);
          return [...s].map((c) => SUBS[c] ?? c).join('');
        }
        case 'frac':
          return `${wrapped(n.n)}/${wrapped(n.d)}`;
        case 'sqrt':
          return `√${wrapped(n.c)}`;
        case 'int':
          return en ? `integral from ${plainNodes(n.lo, en)} to ${plainNodes(n.hi, en)} of ` : `Integral von ${plainNodes(n.lo, en)} bis ${plainNodes(n.hi, en)} über `;
        case 'sum':
          return en ? `sum from ${plainNodes(n.lo, en)} to ${plainNodes(n.hi, en)} of ` : `Summe von ${plainNodes(n.lo, en)} bis ${plainNodes(n.hi, en)} über `;
        default:
          return plainNodes(n.c, en);
      }
    })
    .join('');
}

/** Lesefassung ohne Formelsatz. */
export const plain = (s: string, lang: 'de' | 'en' = 'de'): string =>
  segments(s)
    .map((p) => (p.math ? plainNodes(parse(p.s), lang === 'en').replace(/ {2,}/g, ' ') : p.s))
    .join('');
