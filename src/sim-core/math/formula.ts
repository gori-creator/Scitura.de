/**
 * Formeln auf der Zeichenfläche: Variablen kursiv, Indizes, Hochzahlen,
 * gestapelte Brüche und Wurzeln mit Überstrich – in einer kleinen Kurzschrift:
 *
 * - einzelne Buchstaben (a, h, r, ρ, α …) werden kursiv gesetzt (Variablen);
 *   π, Zahlen, Einheiten (cm, cm²) und Wörter bleiben aufrecht
 * - `h_a`, `V_{Zyl}`: Index; `x^2`, `r^{n+1}`: Hochzahl (² und ³ gehen auch direkt)
 * - `\f{1}{3}`: Bruch, `\r{h² + r²}`: Wurzel, `\i{a}{b}`: Integralzeichen mit Grenzen
 * - `\c{key}{…}`: Farbe aus der Palette, `\b{…}`: fett, `\t{…}`: aufrecht
 * - `\o{ZA}`: Überstrich (Streckenlänge), aufrecht gesetzt; `\g{A}`: Strich über dem Gegenereignis, kursiv
 * - `\n{n}{k}`: Binomialkoeffizient (n über k), `\w{3}{8}`: Wurzel mit Wurzelexponent
 * - `\m{a}{b}{c}{d}`: 2×2-Matrix in runden Klammern, `\v{x}{y}`: Spaltenvektor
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
  | { t: 'sqrt'; c: Node[]; idx?: Node[] }
  | { t: 'int'; lo: Node[]; hi: Node[] }
  | { t: 'color'; key: string; c: Node[] }
  | { t: 'bold'; c: Node[] }
  | { t: 'up'; c: Node[] }
  | { t: 'over'; c: Node[] }
  | { t: 'not'; c: Node[] }
  | { t: 'binom'; n: Node[]; d: Node[] }
  | { t: 'mat'; cells: Node[][]; cols: number };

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
      if (ch === '\\' && i + 1 < src.length && 'frcbtiognmvw'.includes(src[i + 1]!)) {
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
        else if (cmd === 'c') {
          const key = textOf(group());
          out.push({ t: 'color', key, c: group() });
        } else if (cmd === 'b') out.push({ t: 'bold', c: group() });
        else if (cmd === 'o') out.push({ t: 'over', c: group() });
        else if (cmd === 'g') out.push({ t: 'not', c: group() });
        else if (cmd === 'n') {
          const n = group();
          out.push({ t: 'binom', n, d: group() });
        } else if (cmd === 'w') {
          const idx = group();
          out.push({ t: 'sqrt', idx, c: group() });
        } else if (cmd === 'm') {
          const cells = [group(), group(), group(), group()];
          out.push({ t: 'mat', cells, cols: 2 });
        } else if (cmd === 'v') {
          const cells = [group(), group()];
          out.push({ t: 'mat', cells, cols: 1 });
        }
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
      case 'over': {
        const inner = layout(g, node.c, { ...ctx, upright: true }, style);
        const lift = ctx.size * 0.1;
        const lw = Math.max(1.1, ctx.size * 0.075);
        const color = ctx.color;
        boxes.push({
          w: inner.w + ctx.size * 0.08,
          asc: inner.asc + lift + lw + 1,
          desc: inner.desc,
          draw: (g2, x, y) => {
            inner.draw(g2, x + ctx.size * 0.04, y);
            g2.fillStyle = color;
            g2.fillRect(x + ctx.size * 0.04, y - inner.asc - lift - lw, inner.w, lw);
          },
        });
        break;
      }
      case 'not': {
        const body = layout(g, node.c, ctx, style);
        const lw = Math.max(1, ctx.size * 0.07);
        const top = body.asc + ctx.size * 0.1;
        const color = ctx.color;
        boxes.push({
          w: body.w,
          asc: top + lw,
          desc: body.desc,
          draw: (g2, x, y) => {
            body.draw(g2, x, y);
            g2.fillStyle = color;
            g2.fillRect(x + body.w * 0.08, y - top - lw / 2, body.w * 0.84, lw);
          },
        });
        break;
      }
      case 'binom': {
        // (n über k): zwei Zeilen übereinander, ohne Bruchstrich, mit hohen runden Klammern
        const inner = { ...ctx, size: ctx.size * 0.84 };
        const n = layout(g, node.n, inner, style);
        const d = layout(g, node.d, inner, style);
        const axis = ctx.size * 0.3;
        const gap = ctx.size * 0.1;
        const w = Math.max(n.w, d.w);
        const asc = axis + gap + n.desc + n.asc;
        const desc = Math.max(0, gap + d.asc + d.desc - axis);
        const pw = ctx.size * 0.34;
        const color = ctx.color;
        const lw = Math.max(1.2, ctx.size * 0.075);
        boxes.push({
          w: w + 2 * pw + ctx.size * 0.2,
          asc: asc + 1,
          desc: desc + 1,
          draw: (g2, x, y) => {
            const x0 = x + ctx.size * 0.1;
            const cx = x0 + pw + w / 2;
            n.draw(g2, cx - n.w / 2, y - axis - gap - n.desc);
            d.draw(g2, cx - d.w / 2, y - axis + gap + d.asc);
            g2.save();
            g2.strokeStyle = color;
            g2.lineWidth = lw;
            g2.lineCap = 'round';
            const top = y - asc;
            const bot = y + desc;
            const mid = (top + bot) / 2;
            for (const [xa, dir] of [
              [x0 + pw * 0.85, -1],
              [x0 + pw + w + pw * 0.15, 1],
            ] as const) {
              g2.beginPath();
              g2.moveTo(xa, top);
              g2.quadraticCurveTo(xa + dir * pw * 0.9, mid, xa, bot);
              g2.stroke();
            }
            g2.restore();
          },
        });
        break;
      }
      case 'mat': {
        // zwei Zeilen, Spalten rechtsbündig, runde Klammern
        const boxes2 = node.cells.map((c) => layout(g, c, ctx, style));
        const cols = node.cols;
        const colW = Array.from({ length: cols }, (_, j) => Math.max(...boxes2.filter((_, k) => k % cols === j).map((b) => b.w)));
        const gapX = ctx.size * 0.75;
        const rowGap = ctx.size * 1.22;
        const axis = ctx.size * 0.3;
        const brW = ctx.size * 0.42;
        const inner = colW.reduce((u, v) => u + v, 0) + gapX * (cols - 1);
        const half = rowGap / 2 + ctx.size * 0.62;
        const color = ctx.color;
        const lw = Math.max(1.2, ctx.size * 0.075);
        boxes.push({
          w: inner + 2 * brW + ctx.size * 0.5,
          asc: axis + half,
          desc: Math.max(0, half - axis),
          draw: (g2, x, y) => {
            const cy = y - axis;
            g2.save();
            g2.strokeStyle = color;
            g2.lineWidth = lw;
            g2.lineCap = 'round';
            const x0 = x + ctx.size * 0.12;
            const x1 = x + ctx.size * 0.38 + inner + 2 * brW;
            g2.beginPath();
            g2.moveTo(x0 + brW * 0.8, cy - half);
            g2.quadraticCurveTo(x0 - brW * 0.35, cy, x0 + brW * 0.8, cy + half);
            g2.moveTo(x1 - brW * 0.8, cy - half);
            g2.quadraticCurveTo(x1 + brW * 0.35, cy, x1 - brW * 0.8, cy + half);
            g2.stroke();
            g2.restore();
            let cx = x0 + brW + ctx.size * 0.05;
            for (let j = 0; j < cols; j++) {
              const top = boxes2[j]!;
              const bot = boxes2[cols + j]!;
              const right = cx + colW[j]!;
              const b1 = cy - rowGap / 2 + (top.asc - top.desc) / 2;
              const b2 = cy + rowGap / 2 + (bot.asc - bot.desc) / 2;
              top.draw(g2, right - top.w, b1);
              bot.draw(g2, right - bot.w, b2);
              cx = right + gapX;
            }
          },
        });
        break;
      }
      case 'bold':
        boxes.push(layout(g, node.c, { ...ctx, weight: 800 }, style));
        break;
      case 'color':
        boxes.push(layout(g, node.c, { ...ctx, color: style.palette?.[node.key] ?? ctx.color }, style));
        break;
      case 'sub':
      case 'sup': {
        const inner = layout(g, node.c, { ...ctx, size: ctx.size * 0.7 }, style);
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
        const inner = { ...ctx, size: ctx.size * 0.84 };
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
        const small = { ...ctx, size: ctx.size * 0.66 };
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
      case 'sqrt': {
        const body = layout(g, node.c, ctx, style);
        const pad = ctx.size * 0.12;
        const top = body.asc + pad + 1;
        const bottom = body.desc + 1;
        const ix = node.idx ? layout(g, node.idx, { ...ctx, size: ctx.size * 0.58, upright: true }, style) : null;
        const sign = ctx.size * 0.62 + (ix ? Math.max(0, ix.w - ctx.size * 0.2) : 0);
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
            if (ix) ix.draw(g2, x, y - (top + bottom) * 0.5 + bottom - ix.desc - ctx.size * 0.06);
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

/** Formel zeichnen; `y` ist die Grundlinie. Gibt die Breite zurück. */
export function drawFormula(g: CanvasRenderingContext2D, src: string, x: number, y: number, style: FormulaStyle, align: 'left' | 'center' | 'right' = 'left'): number {
  const box = formula(g, src, style);
  const left = align === 'left' ? x : align === 'right' ? x - box.w : x - box.w / 2;
  box.draw(g, left, y);
  return box.w;
}
