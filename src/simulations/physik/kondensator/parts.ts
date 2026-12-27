/**
 * Gezeichnete Bauteile für den RC-Kreis: Widerstand mit Farbringen, Elko,
 * Batterie und die kleine Plakette mit dem genormten Schaltzeichen.
 * Körperfarben sind fest (Gegenstände), die Plakette folgt dem Thema.
 */

import { readTheme, roundRect, withAlpha } from '../../../sim-core';

type Theme = ReturnType<typeof readTheme>;
type G = CanvasRenderingContext2D;

/**
 * Genormte Farben des Widerstands-Farbcodes (IEC 60062) für die Ziffern 0 … 9.
 * Das sind Gegenstandsfarben, keine Diagrammfarben, deshalb nicht aus dem Thema.
 */
const RING = ['#111111', '#7a4a21', '#d32f2f', '#f57c00', '#fdd835', '#2e7d32', '#1e5bd6', '#8e24aa', '#8d8d8d', '#f5f5f5'];
/** Gold (Multiplikator 0,1 und Toleranz 5 %) und Silber (Multiplikator 0,01). */
const GOLD = '#c9a227';
const SILVER = '#c3c9d1';

/**
 * Vier Ringe zum Widerstandswert: zwei Ziffern, Multiplikator, Gold (5 %).
 * `null`, wenn sich der Wert nicht mit zwei Ziffern darstellen lässt.
 */
export function colorBands(ohm: number): string[] | null {
  if (!(ohm > 0)) return null;
  const e = Math.floor(Math.log10(ohm) + 1e-9) - 1;
  const m = ohm / Math.pow(10, e);
  const d = Math.round(m);
  if (Math.abs(m - d) > 1e-6 || e < -2 || e > 9) return null;
  const mult = e === -1 ? GOLD : e === -2 ? SILVER : RING[e]!;
  return [RING[Math.floor(d / 10)]!, RING[d % 10]!, mult, GOLD];
}

function shadow(g: G, dark: boolean, blur = 6): void {
  g.shadowColor = dark ? 'rgba(0,0,0,0.55)' : 'rgba(16,24,40,0.24)';
  g.shadowBlur = blur;
  g.shadowOffsetY = 2;
}

/** Zylinder-Verlauf quer zur Achse (Körper liegt entlang x). */
function cyl(g: G, th: number, light: string, mid: string, shade: string): CanvasGradient {
  const gr = g.createLinearGradient(0, -th / 2, 0, th / 2);
  gr.addColorStop(0, mid);
  gr.addColorStop(0.3, light);
  gr.addColorStop(0.65, mid);
  gr.addColorStop(1, shade);
  return gr;
}

/**
 * Widerstand mit Farbringen; die Anschlussdrähte sind die Leitung. Werte ohne
 * zweiziffrige Darstellung bekommen statt der Ringe den Aufdruck `print`.
 */
export function resistorPart(g: G, cx: number, cy: number, len: number, th: number, vertical: boolean, ohm: number, dark: boolean, heat = 0, print = ''): void {
  g.save();
  g.translate(cx, cy);
  if (vertical) g.rotate(Math.PI / 2);
  const h = len / 2;
  const body = () => {
    const e = len * 0.24;
    g.beginPath();
    roundRect(g, -h, -th / 2 - 1.5, e, th + 3, th * 0.35);
    g.fill();
    roundRect(g, h - e, -th / 2 - 1.5, e, th + 3, th * 0.35);
    g.fill();
    g.fillRect(-h + e * 0.6, -th / 2, len - e * 1.2, th);
  };
  g.save();
  shadow(g, dark);
  g.fillStyle = cyl(g, th + 3, '#f6e4c0', '#dcbf8c', '#a98b58');
  body();
  g.restore();
  const bands = colorBands(ohm);
  const bw = Math.max(2.5, len * 0.075);
  if (bands) {
    bands.forEach((c, i) => {
      const last = i === bands.length - 1;
      const x = last ? h - len * 0.19 : -h + len * 0.16 + i * 0.14 * len;
      g.fillStyle = c;
      g.fillRect(x, -(i === 0 || last ? th + 3 : th) / 2, bw, i === 0 || last ? th + 3 : th);
    });
  } else if (print) {
    g.save();
    if (vertical) g.rotate(Math.PI);
    g.fillStyle = '#2a1d0a';
    g.font = `700 ${Math.min(11, th)}px system-ui, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(print, 0, 0.5, len - 6);
    g.restore();
  }
  g.fillStyle = 'rgba(255,255,255,0.3)';
  g.fillRect(-h + 2, -th * 0.3, len - 4, th * 0.13);
  if (heat > 0.01) {
    g.fillStyle = `rgba(255,110,20,${0.4 * heat})`;
    body();
  }
  g.restore();
}

/**
 * Axialer Elektrolytkondensator, stehend: Pluspol oben (Sicke), Minuspol unten
 * (heller Streifen mit Minuszeichen).
 */
export function elkoPart(g: G, cx: number, cy: number, w: number, h: number, dark: boolean): void {
  g.save();
  const gr = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  gr.addColorStop(0, '#16235c');
  gr.addColorStop(0.3, '#5572d6');
  gr.addColorStop(0.55, '#263a8c');
  gr.addColorStop(1, '#0f1943');
  g.save();
  shadow(g, dark);
  g.fillStyle = gr;
  roundRect(g, cx - w / 2, cy - h / 2, w, h, 4);
  g.fill();
  g.restore();
  // Sicke am Pluspol
  g.fillStyle = 'rgba(0,0,0,0.35)';
  g.fillRect(cx - w / 2, cy - h / 2 + h * 0.14, w, 2.5);
  g.fillStyle = 'rgba(255,255,255,0.3)';
  g.fillRect(cx - w / 2, cy - h / 2 + h * 0.14 + 2.5, w, 1.2);
  // Minusstreifen am unteren Ende
  g.fillStyle = '#d5dbe8';
  g.fillRect(cx - w / 2, cy + h * 0.16, w, h * 0.26);
  g.fillStyle = '#16235c';
  for (const dx of [-w * 0.24, w * 0.24]) g.fillRect(cx + dx - w * 0.14, cy + h * 0.29 - 1.2, w * 0.28, 2.4);
  g.restore();
}

/** Batterie (stehende Zelle): Pluspol oben, Minuspol unten; Höhe einschließlich Polkappe. */
export function batteryPart(g: G, cx: number, cy: number, w: number, h: number, dark: boolean): void {
  const top = cy - h / 2;
  g.save();
  g.fillStyle = '#c8cdd4';
  g.fillRect(cx - w * 0.22, top, w * 0.44, 6);
  g.save();
  shadow(g, dark, 8);
  const gr = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  gr.addColorStop(0, '#20252e');
  gr.addColorStop(0.3, '#566175');
  gr.addColorStop(0.7, '#2b313c');
  gr.addColorStop(1, '#171b22');
  g.fillStyle = gr;
  roundRect(g, cx - w / 2, top + 5, w, h - 5, 5);
  g.fill();
  g.restore();
  g.fillStyle = '#d99a1e';
  g.fillRect(cx - w / 2, top + 5, w, h * 0.3);
  g.fillStyle = '#1a1205';
  g.fillRect(cx - w * 0.22, top + 5 + h * 0.15 - 1.2, w * 0.44, 2.4);
  g.fillRect(cx - 1.2, top + 5 + h * 0.15 - w * 0.22, 2.4, w * 0.44);
  g.fillStyle = '#ffffff';
  g.fillRect(cx - w * 0.22, cy + h / 2 - 11, w * 0.44, 2.4);
  g.restore();
}

export type SymbolKind = 'resistor' | 'capacitor' | 'battery';

/** Kleine Plakette mit dem genormten Schaltzeichen; `a` dreht es wie im Schaltbild. */
export function symbolTag(g: G, cx: number, cy: number, kind: SymbolKind, theme: Theme, a = 0): void {
  const w = 28;
  const h = 24;
  g.save();
  g.fillStyle = withAlpha(theme.bg, 0.96);
  g.strokeStyle = withAlpha(theme.text, 0.28);
  g.lineWidth = 1;
  const vertical = Math.abs(Math.sin(a)) > 0.5;
  roundRect(g, cx - (vertical ? h : w) / 2, cy - (vertical ? w : h) / 2, vertical ? h : w, vertical ? w : h, 6);
  g.fill();
  g.stroke();
  g.translate(cx, cy);
  g.rotate(a);
  g.strokeStyle = theme.dark ? '#dbe2ee' : '#2b3340';
  g.lineWidth = 1.6;
  g.lineCap = 'round';
  const path = (...pts: number[]) => {
    g.beginPath();
    g.moveTo(pts[0]!, pts[1]!);
    g.lineTo(pts[2]!, pts[3]!);
    g.stroke();
  };
  if (kind === 'resistor') {
    path(-11, 0, -7, 0);
    path(7, 0, 11, 0);
    g.strokeRect(-7, -3.5, 14, 7);
  } else if (kind === 'capacitor') {
    path(-11, 0, -3, 0);
    path(3, 0, 11, 0);
    g.lineWidth = 2.2;
    path(-3, -7, -3, 7);
    path(3, -7, 3, 7);
  } else {
    path(-11, 0, -3, 0);
    path(3, 0, 11, 0);
    path(3, -8, 3, 8);
    g.lineWidth = 3.4;
    path(-3, -4.5, -3, 4.5);
  }
  g.restore();
}
