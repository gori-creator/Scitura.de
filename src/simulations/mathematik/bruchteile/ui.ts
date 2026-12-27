/** Zeichenhilfen aller Ansichten: Schrift, Tisch, Textkarte mit Brüchen und Knöpfen. */
import { drawCard, roundRect, scaledSprite, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';

export type Theme = SimContext<unknown>['theme'];
export type Lang = 'de' | 'en';

export interface Hit {
  id: string;
  r: Rect;
  label: string;
  /** genauere Trefferprüfung (z. B. Tortenstück); ohne Angabe zählt das Rechteck */
  contains?: (px: number, py: number) => boolean;
}

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  lang: Lang;
  fmt: Formatter;
  say: (de: string, en: string) => string;
  hit: (h: Hit) => void;
  /** Lösungen verdeckt (Aufgabenlink). */
  veiled: boolean;
  image: (key: string) => HTMLImageElement | null;
  dpr: number;
}

export const fontOf = (v: View, size: number, weight = 500): string => `${weight} ${size}px ${v.th.font}`;

export function measure(v: View, s: string, size: number, weight = 500): number {
  v.g.font = fontOf(v, size, weight);
  return v.g.measureText(s).width;
}

export function write(v: View, s: string, x: number, y: number, o: { size?: number; weight?: number; color?: string; align?: CanvasTextAlign; maxW?: number } = {}): void {
  let size = o.size ?? 14;
  const weight = o.weight ?? 500;
  if (o.maxW) while (size > 11 && measure(v, s, size, weight) > o.maxW) size -= 0.5;
  const g = v.g;
  g.save();
  g.font = fontOf(v, size, weight);
  g.textAlign = o.align ?? 'center';
  g.textBaseline = 'middle';
  g.fillStyle = o.color ?? v.th.text;
  g.fillText(s, x, y);
  g.restore();
}

export function wrap(v: View, s: string, width: number, size: number, weight = 500): string[] {
  const lines: string[] = [];
  let line = '';
  // Rechnungen („60 : 4 = 15“) nicht mitten in der Zeile trennen
  const glued = s.replace(/([\d?]) ([:·×÷=−]) (?=[\d?])/g, '$1\u00a0$2\u00a0');
  for (const word of glued.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(v, next, size, weight) > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Ein Text auf einem kleinen Schild (lesbar auch auf dem Holztisch). */
export function tag(v: View, s: string, cx: number, cy: number, o: { size?: number; color?: string; maxW?: number } = {}): void {
  let size = o.size ?? 14;
  while (o.maxW && size > 11 && measure(v, s, size, 700) + 16 > o.maxW) size -= 0.5;
  const w = measure(v, s, size, 700) + 16;
  const g = v.g;
  g.save();
  roundRect(g, cx - w / 2, cy - size * 0.85, w, size * 1.7, size * 0.6);
  g.fillStyle = withAlpha(v.th.bg, 0.94);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.18);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  write(v, s, cx, cy + 0.5, { size, weight: 700, color: o.color });
}

/** Bruch mit waagerechtem Bruchstrich um (cx, cy). */
export function fraction(v: View, top: string, bottom: string, cx: number, cy: number, size: number, color: string): number {
  const w = Math.max(measure(v, top, size, 800), measure(v, bottom, size, 800)) + size * 0.3;
  write(v, top, cx, cy - size * 0.62, { size, weight: 800, color });
  write(v, bottom, cx, cy + size * 0.64, { size, weight: 800, color });
  v.g.fillStyle = color;
  v.g.fillRect(cx - w / 2, cy - Math.max(1.5, size * 0.04), w, Math.max(3, size * 0.08));
  return w;
}

/* ---------- Holztisch ---------- */

/** Holz- und Lebensmittelfarben (Materialfarben, im Dunkelmodus gedämpft). */
export function wood(v: View, r: Rect): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 14);
  g.clip();
  const base = v.th.dark ? ['#4a3524', '#41301f', '#503a27'] : ['#d9b184', '#cfa474', '#dfba8f'];
  const plank = Math.max(46, r.h / 6);
  for (let i = 0, y = r.y; y < r.y + r.h; i++, y += plank) {
    g.fillStyle = base[i % 3]!;
    g.fillRect(r.x, y, r.w, plank);
    g.strokeStyle = v.th.dark ? 'rgba(0,0,0,0.35)' : 'rgba(110,70,30,0.28)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(r.x, y);
    g.lineTo(r.x + r.w, y);
    g.stroke();
    // Maserung
    g.strokeStyle = v.th.dark ? 'rgba(0,0,0,0.18)' : 'rgba(120,75,30,0.14)';
    g.lineWidth = 1;
    for (let k = 1; k < 4; k++) {
      g.beginPath();
      const yy = y + (k * plank) / 4;
      g.moveTo(r.x, yy);
      for (let x = r.x; x <= r.x + r.w + 40; x += 40) g.lineTo(x, yy + Math.sin(x * 0.018 + i * 2 + k) * 3);
      g.stroke();
    }
  }
  const light = g.createRadialGradient(r.x + r.w * 0.4, r.y + r.h * 0.3, 10, r.x + r.w / 2, r.y + r.h / 2, Math.max(r.w, r.h) * 0.75);
  light.addColorStop(0, 'rgba(255,255,255,0.14)');
  light.addColorStop(1, 'rgba(0,0,0,0.14)');
  g.fillStyle = light;
  g.fillRect(r.x, r.y, r.w, r.h);
  g.restore();
}

export function shadowOn(v: View, blur: number, dy: number): void {
  v.g.shadowColor = v.th.dark ? 'rgba(0,0,0,0.55)' : 'rgba(60,35,10,0.38)';
  v.g.shadowBlur = blur;
  v.g.shadowOffsetY = dy;
}

/** Foto in ein Rechteck zeichnen (über eine verkleinerte Kopie). */
export function sprite(v: View, img: HTMLImageElement, x: number, y: number, w: number, h: number): void {
  v.g.drawImage(scaledSprite(img, Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), v.dpr), x, y, w, h);
}

/* ---------- Textkarte ---------- */

export interface Chip {
  id: string;
  label: string;
  active?: boolean;
  color?: string;
}

export type Token = string | { z: string; n: string; color?: string };

export type Block =
  | { t: 'eq'; tokens: Token[]; size?: number }
  | { t: 'text'; text: string; size?: number; weight?: number; color?: string }
  | { t: 'chips'; chips: Chip[] };

interface Laid {
  h: number;
  draw: (y: number) => void;
}

function layBlock(v: View, b: Block, x: number, w: number, k: number): Laid {
  const cx = x + w / 2;
  if (b.t === 'text') {
    const size = Math.max(11, (b.size ?? 15) * k);
    const weight = b.weight ?? 500;
    const lines = wrap(v, b.text, w, size, weight);
    const lh = size * 1.32;
    return {
      h: lines.length * lh,
      draw: (y) => lines.forEach((l, i) => write(v, l, cx, y + (i + 0.5) * lh, { size, weight, color: b.color, maxW: w })),
    };
  }
  if (b.t === 'eq') {
    let size = Math.max(13, (b.size ?? 34) * k);
    const width = (tk: Token, s: number) =>
      typeof tk === 'string' ? measure(v, tk, s * 0.85, 700) : Math.max(measure(v, tk.z, s, 800), measure(v, tk.n, s, 800)) + s * 0.3;
    const total = (s: number) => b.tokens.reduce((a, tk) => a + width(tk, s) + s * 0.3, -s * 0.3);
    while (size > 12 && total(size) > w) size -= 1;
    const tall = b.tokens.some((tk) => typeof tk !== 'string');
    const h = tall ? size * 2.45 : size * 1.2;
    return {
      h,
      draw: (y) => {
        let px = cx - total(size) / 2;
        for (const tk of b.tokens) {
          const tw = width(tk, size);
          if (typeof tk === 'string') write(v, tk, px + tw / 2, y + h / 2, { size: size * 0.85, weight: 700 });
          else fraction(v, tk.z, tk.n, px + tw / 2, y + h / 2, size, tk.color ?? v.th.text);
          px += tw + size * 0.3;
        }
      },
    };
  }
  // Knöpfe: nebeneinander, mit Umbruch
  const size = Math.max(12, 15 * k);
  const bh = Math.max(34, 42 * k);
  const rows: { c: Chip; w: number }[][] = [[]];
  let used = 0;
  for (const c of b.chips) {
    const cw = Math.min(w, Math.max(64, measure(v, c.label, size, 700) + 28));
    if (used && used + 8 + cw > w) {
      rows.push([]);
      used = 0;
    }
    used += (used ? 8 : 0) + cw;
    rows[rows.length - 1]!.push({ c, w: cw });
  }
  return {
    h: rows.length * (bh + 8) - 8,
    draw: (y) =>
      rows.forEach((row, i) => {
        let px = cx - (row.reduce((a, e) => a + e.w + 8, -8)) / 2;
        const py = y + i * (bh + 8);
        for (const { c, w: cw } of row) {
          const color = c.color ?? v.th.series[0]!;
          const g = v.g;
          g.save();
          roundRect(g, px, py, cw, bh, 10);
          g.fillStyle = withAlpha(color, c.active ? 0.28 : 0.09);
          g.fill();
          g.strokeStyle = c.active ? color : withAlpha(color, 0.6);
          g.lineWidth = c.active ? 2.5 : 1.4;
          g.stroke();
          g.restore();
          write(v, c.label, px + cw / 2, py + bh / 2, { size, weight: 700, maxW: cw - 10 });
          v.hit({ id: c.id, r: { x: px, y: py, w: cw, h: bh }, label: c.label });
          px += cw + 8;
        }
      }),
  };
}

/** Karte mit Blöcken untereinander; die Schrift wird so lange verkleinert, bis alles passt. */
export function panel(v: View, r: Rect, blocks: Block[]): void {
  drawCard(v.g, r, v.th, v.th.series[0]!);
  const x = r.x + 12;
  const w = r.w - 24;
  const gap = 10;
  let k = 1;
  let laid = blocks.map((b) => layBlock(v, b, x, w, k));
  const height = () => laid.reduce((a, l) => a + l.h + gap * k, -gap * k);
  while (height() > r.h - 16 && k > 0.6) {
    k -= 0.05;
    laid = blocks.map((b) => layBlock(v, b, x, w, k));
  }
  let y = r.y + Math.max(8, (r.h - height()) / 2);
  for (const l of laid) {
    l.draw(y);
    y += l.h + gap * k;
  }
}
