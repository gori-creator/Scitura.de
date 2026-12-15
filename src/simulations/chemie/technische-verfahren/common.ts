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
  for (const pa of t.split('\n')) {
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
