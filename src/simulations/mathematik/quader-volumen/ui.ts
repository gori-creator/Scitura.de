/**
 * Gemeinsame Zeichenhilfen der flachen Ansichten: Schrägbild wie im Schulheft
 * (Breite waagrecht, Höhe senkrecht, Tiefe schräg nach rechts oben), Würfel,
 * Quader, Maßzahlen. Farben kommen nur aus dem Farbschema.
 */
import { mixColor, NBSP, roundRect, textOn, type Formatter, type ImageStore, type Rect, type SimContext } from '../../../sim-core';

export type Theme = SimContext<unknown>['theme'];
export type Pt = [number, number];
export type Lang = 'de' | 'en';

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  lang: Lang;
  fmt: Formatter;
  images: ImageStore;
  say: (de: string, en: string) => string;
  /** Ergebnisse ausblenden (Zählhilfe aus oder Aufgabenmodus). */
  veiled: boolean;
}

/** Formeln nicht mitten in der Zeile trennen, Zahl und Einheit zusammenhalten. */
export function holdFormulas(s: string, max = 24): string {
  const NB = NBSP;
  let depth = 0;
  let bound = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]!;
    if (ch === '(' && (depth > 0 || (i > 0 && !/\s/.test(s[i - 1]!)))) depth++;
    else if (ch === ')' && depth > 0) depth--;
    const nearOp = ch === ' ' && (/[=≈·×÷:+−]/.test(s[i + 1] ?? '') && s[i + 2] === ' ' ? true : /[=≈·×÷:+−]/.test(s[i - 1] ?? '') && s[i - 2] === ' ');
    const unit = ch === ' ' && (/[\d?]/.test(s[i - 1] ?? '') || /(^| )in$/.test(s.slice(0, i))) && /^(mm|cm|dm|m|l|ml|min|h)[²³]?(?![A-Za-zÄÖÜäöü])/.test(s.slice(i + 1));
    bound += ch === ' ' && (depth > 0 || nearOp || unit) ? NB : ch;
  }
  return bound
    .split(' ')
    .map((word) => {
      if (word.length <= max) return word;
      let out = '';
      for (let i = 0; i < word.length; i++) {
        const ch = word[i]!;
        const breakable = ch === NB && (/[+−]/.test(word[i + 1] ?? '') || word[i - 1] === '=');
        out += breakable ? ' ' : ch;
      }
      return out;
    })
    .join(' ');
}

export const tone = (color: string, amount: number): string => mixColor(color, amount >= 0 ? '#ffffff' : '#000000', Math.abs(amount));

export interface LabelOpts {
  size?: number;
  weight?: number;
  color?: string;
  align?: CanvasTextAlign;
  /** Höchstbreite; die Schrift wird bis 10,5 px verkleinert. */
  maxW?: number;
}

/** Text mittig auf y, mit Rand in der Hintergrundfarbe. */
export function label(v: View, s: string, x: number, y: number, o: LabelOpts = {}): void {
  const g = v.g;
  let size = o.size ?? 13;
  const weight = o.weight ?? 650;
  g.save();
  g.font = `${weight} ${size}px ${v.th.font}`;
  while (o.maxW !== undefined && size > 10.5 && g.measureText(s).width > o.maxW) g.font = `${weight} ${(size -= 0.5)}px ${v.th.font}`;
  g.textAlign = o.align ?? 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.lineWidth = 3.5;
  g.strokeStyle = v.th.dark ? '#141b26' : '#ffffff';
  g.strokeText(s, x, y);
  g.fillStyle = o.color ?? v.th.text;
  g.fillText(s, x, y);
  g.restore();
}

export function textWidth(v: View, s: string, size = 13, weight = 650): number {
  v.g.save();
  v.g.font = `${weight} ${size}px ${v.th.font}`;
  const w = v.g.measureText(s).width;
  v.g.restore();
  return w;
}

/** Runde Marke mit Buchstabe oder Zahl auf einer Farbfläche. */
export function badge(v: View, s: string, x: number, y: number, color: string, r = 11): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
  g.lineWidth = 2;
  g.strokeStyle = v.th.dark ? '#0f1620' : '#ffffff';
  g.stroke();
  g.fillStyle = textOn(color, v.th);
  g.font = `800 ${Math.round(r * 1.15)}px ${v.th.font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(s, x, y + 0.5);
  g.restore();
}

export function panel(v: View, r: Rect, title?: string): void {
  if (r.w <= 0 || r.h <= 0) return;
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.fillStyle = v.th.dark ? 'rgba(148,163,184,0.07)' : 'rgba(100,116,139,0.055)';
  g.fill();
  g.restore();
  if (title) label(v, title, r.x + r.w / 2, r.y + 14, { size: 12.5, color: v.th.muted, maxW: r.w - 12 });
}

/* ───────────────────────── Schrägbild ───────────────────────── */

/** Anteil der Tiefe nach rechts bzw. oben. */
export const DX = 0.45;
export const DY = 0.38;

export interface Proj {
  /** Pixel je Längeneinheit */
  s: number;
  /** Bildpunkt der vorderen linken unteren Ecke */
  ox: number;
  oy: number;
}

export const project = (p: Proj, x: number, d: number, z: number): Pt => [p.ox + (x + DX * d) * p.s, p.oy - (z + DY * d) * p.s];

/** Größtes Schrägbild eines Quaders (w × t × h) mittig in `r`. */
export function fitSolid(r: Rect, w: number, t: number, h: number, maxS = 80): Proj {
  const bw = w + DX * t;
  const bh = h + DY * t;
  const s = Math.max(0, Math.min(r.w / bw, r.h / bh, maxS));
  return { s, ox: r.x + (r.w - bw * s) / 2, oy: r.y + (r.h + bh * s) / 2 };
}

export function path(g: CanvasRenderingContext2D, pts: readonly Pt[]): void {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
}

export type Face = 'front' | 'top' | 'side';

export const shadeFace = (v: View, color: string, face: Face): string => tone(color, face === 'top' ? 0.32 : face === 'side' ? -0.2 : v.th.dark ? 0 : 0.08);
export const edgeColor = (v: View, color: string): string => tone(color, v.th.dark ? -0.55 : -0.45);

/** Die vier Ecken einer sichtbaren Seite des Quaders. */
export function facePts(p: Proj, face: Face, x: number, d: number, z: number, w: number, t: number, h: number): Pt[] {
  if (face === 'front') return [project(p, x, d, z), project(p, x + w, d, z), project(p, x + w, d, z + h), project(p, x, d, z + h)];
  if (face === 'top') return [project(p, x, d, z + h), project(p, x + w, d, z + h), project(p, x + w, d + t, z + h), project(p, x, d + t, z + h)];
  return [project(p, x + w, d, z), project(p, x + w, d + t, z), project(p, x + w, d + t, z + h), project(p, x + w, d, z + h)];
}

export interface SolidOpts {
  /** Würfelraster mit der Kantenlänge 1 */
  grid?: boolean;
  alpha?: number;
  /** nur gestrichelter Umriss */
  ghost?: boolean;
}

/** Ein Quader im Schrägbild. */
export function solid(v: View, p: Proj, color: string, x: number, d: number, z: number, w: number, t: number, h: number, o: SolidOpts = {}): void {
  if (p.s <= 0) return;
  const g = v.g;
  g.save();
  g.lineJoin = 'round';
  g.globalAlpha = o.alpha ?? 1;
  for (const face of ['front', 'side', 'top'] as const) {
    path(g, facePts(p, face, x, d, z, w, t, h));
    if (!o.ghost) {
      g.fillStyle = shadeFace(v, color, face);
      g.fill();
    }
    g.setLineDash(o.ghost ? [5, 4] : []);
    g.lineWidth = o.ghost ? 1.4 : 1.6;
    g.strokeStyle = o.ghost ? color : edgeColor(v, color);
    g.stroke();
  }
  if (o.grid && !o.ghost) {
    g.lineWidth = 1;
    g.strokeStyle = edgeColor(v, color);
    g.globalAlpha = (o.alpha ?? 1) * 0.55;
    g.setLineDash([]);
    const line = (a: Pt, b: Pt) => {
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
    };
    g.beginPath();
    for (let i = 1; i < w - 1e-6; i++) {
      line(project(p, x + i, d, z), project(p, x + i, d, z + h));
      line(project(p, x + i, d, z + h), project(p, x + i, d + t, z + h));
    }
    for (let k = 1; k < h - 1e-6; k++) {
      line(project(p, x, d, z + k), project(p, x + w, d, z + k));
      line(project(p, x + w, d, z + k), project(p, x + w, d + t, z + k));
    }
    for (let j = 1; j < t - 1e-6; j++) {
      line(project(p, x, d + j, z + h), project(p, x + w, d + j, z + h));
      line(project(p, x + w, d + j, z), project(p, x + w, d + j, z + h));
    }
    g.stroke();
  }
  g.restore();
}

/**
 * Würfelbauwerk: `has` sagt, wo ein Würfel liegt. Gezeichnet wird von hinten
 * nach vorn und nur, was frei liegt.
 */
export function cubes(v: View, p: Proj, size: [number, number, number], has: (x: number, d: number, z: number) => boolean, color: (x: number, d: number, z: number) => string): void {
  if (p.s <= 0) return;
  const g = v.g;
  const [W, T, H] = size;
  const at = (x: number, d: number, z: number) => x >= 0 && d >= 0 && z >= 0 && x < W && d < T && z < H && has(x, d, z);
  g.save();
  g.lineJoin = 'round';
  g.lineWidth = Math.max(0.6, Math.min(1.4, p.s / 14));
  for (let d = T - 1; d >= 0; d--) {
    for (let z = 0; z < H; z++) {
      for (let x = 0; x < W; x++) {
        if (!at(x, d, z)) continue;
        const c = color(x, d, z);
        for (const face of ['front', 'side', 'top'] as const) {
          const hidden = face === 'front' ? at(x, d - 1, z) : face === 'side' ? at(x + 1, d, z) : at(x, d, z + 1);
          if (hidden) continue;
          path(g, facePts(p, face, x, d, z, 1, 1, 1));
          g.fillStyle = shadeFace(v, c, face);
          g.fill();
          g.strokeStyle = edgeColor(v, c);
          g.stroke();
        }
      }
    }
  }
  g.restore();
}

export interface Dims {
  /** Breite (unten), Tiefe (rechts unten), Höhe (links) */
  x?: string;
  d?: string;
  z?: string;
}

/** Ränder, die die Maßzahlen um den Körper brauchen. */
export function dimMargins(v: View, t: Dims, size = 13): { l: number; r: number; b: number } {
  return {
    l: t.z ? textWidth(v, t.z, size) + 14 : 4,
    r: t.d ? textWidth(v, t.d, size) * 0.75 + 8 : 4,
    b: t.x ? size + 12 : 4,
  };
}

/** Maßzahlen außen am Quader (nie auf Kanten oder Würfeln). */
export function dims(v: View, p: Proj, w: number, t: number, h: number, texts: Dims, size = 13): void {
  const [x0, y0] = project(p, 0, 0, 0);
  const [x1] = project(p, w, 0, 0);
  if (texts.x) label(v, texts.x, (x0 + x1) / 2, y0 + size / 2 + 7, { size });
  if (texts.z) label(v, texts.z, x0 - 8, y0 - (h * p.s) / 2, { size, align: 'right' });
  if (texts.d) {
    // bei schmalem Körper stieße die Tiefe an die Breite: dann neben die Seitenfläche
    const crowded = texts.x !== undefined && textWidth(v, texts.x, size) > w * p.s;
    const [mx, my] = crowded ? project(p, w, t, h / 2) : project(p, w, t / 2, 0);
    label(v, texts.d, mx + 6, crowded ? my : my + size / 2 + 4, { size, align: 'left' });
  }
}

/** Passt ein beschriftetes Schrägbild in `r` ein. */
export function fitLabelled(v: View, r: Rect, w: number, t: number, h: number, texts: Dims, size = 13, maxS = 80): Proj {
  const m = dimMargins(v, texts, size);
  return fitSolid({ x: r.x + m.l, y: r.y + 4, w: r.w - m.l - m.r, h: r.h - m.b - 6 }, w, t, h, maxS);
}
