import { drawCard, roundRect, withAlpha, type Formatter } from '../../../sim-core';
import { mixColor, type ChemTheme } from '../../../sim-core/chem';

/** Alles, was die Ansichten zum Zeichnen brauchen */
export interface V {
  g: CanvasRenderingContext2D;
  th: ChemTheme;
  lang: 'de' | 'en';
  fmt: Formatter;
  W: number;
  H: number;
  /** Ergebnisse verdecken (Aufgabenmodus) */
  hid: boolean;
  /** Zeit in s für die Strömung */
  time: number;
  /** Bewegung reduziert: nichts bewegt sich */
  still: boolean;
  /** Bild aus `images` oder null (fehlt es oder lädt noch, bleibt der Platz weg) */
  image: (key: string) => (CanvasImageSource & { width: number; height: number }) | null;
}

export const tx = (v: V, de: string, en: string): string => (v.lang === 'de' ? de : en);

export function font(v: V, size: number, weight = 600): string {
  return `${weight} ${size}px ${v.th.font}`;
}

export function text(v: V, s: string, x: number, y: number, o: { color?: string; size?: number; weight?: number; align?: CanvasTextAlign; base?: CanvasTextBaseline } = {}): void {
  const g = v.g;
  g.save();
  g.font = font(v, o.size ?? 12, o.weight ?? 600);
  g.fillStyle = o.color ?? v.th.text;
  g.textAlign = o.align ?? 'left';
  g.textBaseline = o.base ?? 'alphabetic';
  g.fillText(s, x, y);
  g.restore();
}

/** Zeilen umbrechen (Schrift muss gesetzt sein) */
export function wrapLines(g: CanvasRenderingContext2D, t: string, maxW: number): string[] {
  const out: string[] = [];
  // Zahl und Einheit bleiben zusammen
  const tied = t.replace(/(\d) (%|°C|kmol|kg|g\/mol|MJ)/g, '$1\u00a0$2');
  for (const pa of tied.split('\n')) {
    let line = '';
    for (const word of pa.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (g.measureText(next).width > maxW && line) {
        out.push(line);
        line = word;
      } else line = next;
    }
    out.push(line);
  }
  return out;
}

/** Eine Zeile oder ein Absatz in einer Textkarte */
export interface Row {
  t: string;
  size?: number;
  weight?: number;
  color?: string;
  /** farbiger Punkt vor dem Text */
  dot?: string;
  /** zusätzlicher Abstand davor */
  gap?: number;
}

const PAD = 14;

/** Ausschnitt der freigestellten Fotos ohne den leeren Rand (Bildpixel: x, y, Breite, Höhe) */
const CUT: Record<string, [number, number, number, number]> = {
  kalkofen: [178, 25, 156, 461],
  hochofen: [41, 25, 302, 461],
  tauscher: [32, 41, 576, 237],
  kalkstein: [64, 77, 384, 357],
  branntkalk: [11, 73, 489, 366],
  erz: [8, 53, 367, 278],
  eisen: [9, 84, 382, 131],
  kupfer: [9, 82, 382, 136],
};

/** Stellt ein Foto mit der Unterkante auf `base`, höchstens `maxW` × `maxH` groß; liefert die Größe oder null ohne Foto */
export function stand(v: V, key: string, cx: number, base: number, maxW: number, maxH: number): { w: number; h: number } | null {
  const img = v.image(key);
  const c = CUT[key];
  if (!img || !c) return null;
  const k = Math.min(maxW / c[2], maxH / c[3]);
  const w = c[2] * k;
  const h = c[3] * k;
  const g = v.g;
  g.save();
  // weicher Schatten auf dem Boden
  g.fillStyle = withAlpha('#0b1220', v.th.dark ? 0.45 : 0.16);
  g.beginPath();
  g.ellipse(cx, base - 1, w * 0.54, Math.max(4, w * 0.045), 0, 0, Math.PI * 2);
  g.fill();
  g.drawImage(img, c[0], c[1], c[2], c[3], cx - w / 2, base - h, w, h);
  g.restore();
  return { w, h };
}

/** Beschriftung auf Plakette */
export function pill(v: V, s: string, cx: number, cy: number, o: { color?: string; size?: number } = {}): void {
  const g = v.g;
  const size = o.size ?? 13;
  g.save();
  g.font = font(v, size, 700);
  const w = g.measureText(s).width + size * 1.2;
  roundRect(g, cx - w / 2, cy - size * 0.85, w, size * 1.7, size * 0.85);
  g.fillStyle = withAlpha(v.th.bg, 0.94);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.15);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  text(v, s, cx, cy + 0.5, { size, weight: 700, color: o.color, align: 'center', base: 'middle' });
}

/** Karte mit Hallenboden, auf dem Anlagen und Stoffe stehen */
export function floorCard(v: V, x: number, y: number, w: number, h: number, floor: number, accent?: string): void {
  const g = v.g;
  drawCard(g, { x, y, w, h }, v.th, accent);
  g.save();
  roundRect(g, x, y, w, h, 12);
  g.clip();
  const grad = g.createLinearGradient(0, floor, 0, y + h);
  grad.addColorStop(0, v.th.dark ? '#2b3646' : '#d5dce5');
  grad.addColorStop(1, v.th.dark ? '#1a2230' : '#eef2f6');
  g.fillStyle = grad;
  g.fillRect(x + 1, floor, w - 2, y + h - floor - 1);
  g.restore();
}

/** Zierfoto unter dem Titel einer Textkarte (nur Anschauung, nie eine berechnete Größe) */
export interface CardPhoto {
  key: string;
  /** Höhe des Bildes in Pixeln */
  h: number;
  caption: string;
}

/** Karte mit Titel und Textzeilen; die Höhe ergibt sich aus dem Inhalt. Rückgabe: Höhe. */
export function textCard(v: V, x: number, y: number, w: number, title: string, rows: Row[], accent?: string, draw = true, photo?: CardPhoto): number {
  const g = v.g;
  const t = v.th;
  const lines: Array<{ s: string; r: Row; first: boolean }> = [];
  for (const r of rows) {
    g.save();
    g.font = font(v, r.size ?? 12, r.weight ?? 500);
    const indent = r.dot ? 14 : 0;
    wrapLines(g, r.t, w - 2 * PAD - indent).forEach((s, i) => lines.push({ s, r, first: i === 0 }));
    g.restore();
  }
  const img = photo ? v.image(photo.key) : null;
  const ph = img && photo ? photo.h + 20 : 0;
  let h = PAD + 16 + 8 + ph;
  for (const l of lines) h += (l.r.size ?? 12) * 1.36 + (l.first ? (l.r.gap ?? 0) : 0);
  h += PAD - 2;
  if (!draw) return h;
  drawCard(g, { x, y, w, h }, t, accent);
  text(v, title, x + PAD, y + PAD + 11, { size: 13, weight: 800, color: accent ?? t.text });
  let yy = y + PAD + 16 + 8;
  if (img && photo) {
    const iw = (photo.h * img.width) / img.height;
    g.drawImage(img, x + w / 2 - iw / 2, yy, iw, photo.h);
    text(v, photo.caption, x + w / 2, yy + photo.h + 13, { size: 11, weight: 500, color: t.muted, align: 'center' });
    yy += ph;
  }
  for (const l of lines) {
    const size = l.r.size ?? 12;
    yy += l.first ? (l.r.gap ?? 0) : 0;
    const indent = l.r.dot ? 14 : 0;
    if (l.r.dot && l.first) {
      g.save();
      g.fillStyle = l.r.dot;
      g.beginPath();
      g.arc(x + PAD + 5, yy + size * 0.62, 4.5, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    text(v, l.s, x + PAD + indent, yy + size, { size, weight: l.r.weight ?? 500, color: l.r.color ?? t.text });
    yy += size * 1.36;
  }
  return h;
}

/** Temperaturfarbe: kalt blau, warm violett, heiß rot (alles Theme-Farben) */
export function heatColor(th: ChemTheme, f: number): string {
  const x = Math.max(0, Math.min(1, f));
  const cold = th.series[0]!;
  const mid = th.series[4]!;
  const hot = th.series[1]!;
  return x < 0.5 ? mixColor(cold, mid, x * 2) : mixColor(mid, hot, (x - 0.5) * 2);
}

/** Farben der vier Verbleib-Kategorien in der Ausbeute-Ansicht */
export function fateColors(th: ChemTheme): { product: string; unreacted: string; side: string; lost: string } {
  return { product: th.series[2]!, unreacted: th.series[0]!, side: th.series[3]!, lost: th.series[1]! };
}

/** Dicker Balken mit abgerundeten Enden und leichtem Verlauf */
export function bar(v: V, x: number, y: number, w: number, h: number, color: string): void {
  if (w <= 0.5) return;
  const g = v.g;
  g.save();
  const grad = g.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, withAlpha(color, 0.95));
  grad.addColorStop(1, withAlpha(color, 0.72));
  g.fillStyle = grad;
  roundRect(g, x, y, Math.max(w, 2), h, Math.min(5, h / 2));
  g.fill();
  g.restore();
}

export { withAlpha, roundRect, drawCard };
