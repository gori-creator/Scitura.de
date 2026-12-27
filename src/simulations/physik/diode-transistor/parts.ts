/**
 * Gezeichnete Bauteile für die Schaltungen der Simulation „Diode und
 * Transistor“: Widerstand mit Farbringen, Diode mit Kathodenring, Elko,
 * 9-V-Block, TO-92-Transistor, Taster, Funktionsgenerator, LDR, Trimmer und
 * die kleine Plakette mit dem genormten Schaltzeichen. Körperfarben sind fest
 * (Gegenstände), Plaketten und Schrift kommen aus dem Thema.
 */

import { readTheme, roundRect, withAlpha } from '../../../sim-core';

type Theme = ReturnType<typeof readTheme>;

const TAU = 2 * Math.PI;
type G = CanvasRenderingContext2D;
export type Pt = [number, number];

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

/** Diode (DO-41): Ring an der Kathode, die in Richtung `a` zeigt (technische Stromrichtung). */
export function diodePart(g: G, cx: number, cy: number, len: number, th: number, a: number, kind: 'black' | 'glass', dark: boolean, glow = 0): void {
  g.save();
  g.translate(cx, cy);
  g.rotate(a);
  g.save();
  shadow(g, dark);
  if (glow > 0.01) {
    g.shadowColor = `rgba(255,150,30,${glow})`;
    g.shadowBlur = 12;
    g.shadowOffsetY = 0;
  }
  g.fillStyle = kind === 'glass' ? cyl(g, th, '#e2a878', '#b4683a', '#6d3a1c') : cyl(g, th, '#6b707a', '#2b2e35', '#111216');
  roundRect(g, -len / 2, -th / 2, len, th, th * 0.3);
  g.fill();
  g.restore();
  if (dark) {
    g.strokeStyle = 'rgba(255,255,255,0.4)';
    g.lineWidth = 1;
    g.stroke();
  }
  g.fillStyle = kind === 'glass' ? '#17181c' : cyl(g, th, '#ffffff', '#cdd2d9', '#80878f');
  g.fillRect(len / 2 - len * 0.27, -th / 2, len * 0.15, th);
  g.restore();
}

/**
 * Axialer Elektrolytkondensator, stehend: Pluspol oben (Sicke), Minuspol unten
 * (heller Streifen mit Minuszeichen).
 */
export function elkoPart(g: G, cx: number, cy: number, w: number, h: number, dark: boolean, ghost = false): void {
  g.save();
  if (ghost) {
    g.setLineDash([4, 3]);
    g.lineWidth = 1.6;
    g.strokeStyle = dark ? '#8793a5' : '#8a93a3';
    g.fillStyle = dark ? '#141b26' : '#ffffff';
    roundRect(g, cx - w / 2, cy - h / 2, w, h, 4);
    g.fill();
    g.stroke();
    g.restore();
    return;
  }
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

/** 9-V-Block mit Druckknopf-Kontakten; `minusX`/`plusX` = Lage der Kontakte, `topY` = Oberkante der Knöpfe. */
export function battery9V(g: G, cx: number, cy: number, w: number, h: number, plusRight: boolean, dark: boolean, font: string): { plus: Pt; minus: Pt } {
  const top = cy - h / 2;
  const dx = w * 0.24;
  const plus: Pt = [cx + (plusRight ? dx : -dx), top - 5];
  const minus: Pt = [cx + (plusRight ? -dx : dx), top - 5];
  g.save();
  // Kontakte: Plus rund und klein, Minus sechseckig und weit
  g.fillStyle = '#c8cdd4';
  g.strokeStyle = '#6d7480';
  g.lineWidth = 1;
  g.beginPath();
  g.rect(plus[0] - w * 0.09, top - 6, w * 0.18, 7);
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(minus[0] - w * 0.11, top + 1);
  g.lineTo(minus[0] - w * 0.15, top - 6);
  g.lineTo(minus[0] + w * 0.15, top - 6);
  g.lineTo(minus[0] + w * 0.11, top + 1);
  g.closePath();
  g.fill();
  g.stroke();
  g.save();
  shadow(g, dark, 8);
  const gr = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  gr.addColorStop(0, '#20252e');
  gr.addColorStop(0.3, '#4b5566');
  gr.addColorStop(0.7, '#2b313c');
  gr.addColorStop(1, '#171b22');
  g.fillStyle = gr;
  roundRect(g, cx - w / 2, top, w, h, 4);
  g.fill();
  g.restore();
  // Banderole
  g.fillStyle = '#d99a1e';
  g.fillRect(cx - w / 2, cy - h * 0.06, w, h * 0.34);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `800 ${Math.round(Math.max(12, w * 0.34))}px ${font}`;
  g.fillStyle = '#1a1205';
  g.fillText('9\u00a0V', cx, cy + h * 0.115);
  g.font = `800 14px ${font}`;
  g.fillStyle = '#ffffff';
  g.fillText('+', plus[0], top + 10);
  g.fillText('−', minus[0], top + 10);
  g.restore();
  return { plus, minus };
}

/**
 * npn-Transistor im TO-92-Gehäuse (flache Seite vorn), um 90° gedreht: die
 * Beinchen zeigen nach links, von oben nach unten C, B, E (wie BC547).
 * `x0` = linke Kante des Gehäuses.
 */
export function to92(g: G, x0: number, cy: number, w: number, h: number, dark: boolean, glow = 0): void {
  g.save();
  shadow(g, dark, 8);
  if (glow > 0.01) {
    g.shadowColor = `rgba(255,150,30,${glow})`;
    g.shadowBlur = 16;
    g.shadowOffsetY = 0;
  }
  const gr = g.createLinearGradient(x0, cy - h / 2, x0 + w, cy + h / 2);
  gr.addColorStop(0, '#4a4e57');
  gr.addColorStop(0.45, '#24262c');
  gr.addColorStop(1, '#0e0f12');
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(x0, cy - h / 2);
  g.lineTo(x0 + w * 0.6, cy - h / 2);
  g.quadraticCurveTo(x0 + w, cy - h / 2, x0 + w, cy - h * 0.18);
  g.lineTo(x0 + w, cy + h * 0.18);
  g.quadraticCurveTo(x0 + w, cy + h / 2, x0 + w * 0.6, cy + h / 2);
  g.lineTo(x0, cy + h / 2);
  g.closePath();
  g.fill();
  g.restore();
  g.save();
  if (dark) {
    g.strokeStyle = 'rgba(255,255,255,0.55)';
    g.lineWidth = 1.2;
    g.stroke();
  }
  g.strokeStyle = 'rgba(255,255,255,0.22)';
  g.lineWidth = 1;
  g.strokeRect(x0 + 3, cy - h / 2 + 3, w * 0.55, h - 6);
  // blanke Beinchen am Gehäuse
  g.fillStyle = '#c3c9d1';
  for (const k of [-0.3, 0, 0.3]) g.fillRect(x0 - 7, cy + k * h - 2, 7, 4);
  g.restore();
}

/** Tastknopf im senkrechten Leitungszweig; `pr` = 0 (offen) … 1 (gedrückt). */
export function pushButton(g: G, x: number, y: number, s: number, pr: number, dark: boolean): void {
  const w = s * 0.95;
  const h = s * 1.5;
  g.save();
  // rote Kappe links, beim Drücken eingefahren
  const cap = s * (0.62 - 0.36 * pr);
  g.fillStyle = '#9aa3b0';
  g.fillRect(x - w / 2 - cap, y - s * 0.14, cap, s * 0.28);
  g.save();
  shadow(g, dark);
  const red = g.createLinearGradient(0, y - s * 0.55, 0, y + s * 0.55);
  red.addColorStop(0, '#ff8a75');
  red.addColorStop(0.45, '#e0342a');
  red.addColorStop(1, '#8e150f');
  g.fillStyle = red;
  roundRect(g, x - w / 2 - cap - s * 0.26, y - s * 0.55, s * 0.3, s * 1.1, s * 0.14);
  g.fill();
  g.restore();
  // Gehäuse mit Sichtfenster
  g.save();
  shadow(g, dark, 8);
  const body = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  body.addColorStop(0, '#3a414d');
  body.addColorStop(0.35, '#596273');
  body.addColorStop(1, '#22272f');
  g.fillStyle = body;
  roundRect(g, x - w / 2, y - h / 2, w, h, 5);
  g.fill();
  g.restore();
  g.fillStyle = dark ? '#0f141c' : '#eef1f5';
  roundRect(g, x - w * 0.36, y - h * 0.38, w * 0.72, h * 0.76, 3);
  g.fill();
  // feste Kontakte und bewegliche Brücke
  g.fillStyle = '#c58b2a';
  for (const dy of [-h * 0.22, h * 0.22]) {
    g.fillRect(x - 1.5, y + dy - 2, 5, 4);
    g.fillRect(x + 1, Math.min(y + dy, y + Math.sign(dy) * h * 0.5), 2.5, h * 0.28);
  }
  const bx = x - w * 0.27 + pr * (w * 0.27 - 4.5);
  g.fillStyle = pr > 0.95 ? '#f59e0b' : '#b9852f';
  g.fillRect(bx, y - h * 0.3, 3, h * 0.6);
  g.restore();
}

/** Kleiner Funktionsgenerator: Bildschirm mit Sinus und das Schaltzeichen auf der Front. */
export function generatorBox(g: G, cx: number, cy: number, w: number, h: number, dark: boolean, symbol: 'ac' | 'current'): void {
  g.save();
  g.save();
  shadow(g, dark, 8);
  const gr = g.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
  gr.addColorStop(0, dark ? '#6a7688' : '#8b96a8');
  gr.addColorStop(1, dark ? '#353d4a' : '#4a5364');
  g.fillStyle = gr;
  roundRect(g, cx - w / 2, cy - h / 2, w, h, 7);
  g.fill();
  g.restore();
  const sw = w - 10;
  const sh = h * 0.34;
  const sy = cy - h / 2 + 5;
  g.fillStyle = '#0b1712';
  roundRect(g, cx - sw / 2, sy, sw, sh, 3);
  g.fill();
  g.strokeStyle = '#5ee3a0';
  g.lineWidth = 1.6;
  g.beginPath();
  for (let i = 0; i <= 24; i++) {
    const x = cx - sw / 2 + 3 + ((sw - 6) * i) / 24;
    const y = sy + sh / 2 - Math.sin((i / 24) * 2 * TAU) * sh * 0.3;
    if (i) g.lineTo(x, y);
    else g.moveTo(x, y);
  }
  g.stroke();
  // Plakette mit dem Schaltzeichen
  const r = Math.min(w * 0.27, h * 0.2);
  const py = cy + h * 0.18;
  g.fillStyle = dark ? '#e6ebf3' : '#ffffff';
  g.strokeStyle = '#2b3340';
  g.lineWidth = 1.6;
  g.beginPath();
  g.arc(cx, py, r, 0, TAU);
  g.fill();
  g.stroke();
  g.beginPath();
  if (symbol === 'ac') {
    for (let i = 0; i <= 16; i++) {
      const x = cx - r * 0.65 + (1.3 * r * i) / 16;
      const y = py - Math.sin((i / 16) * TAU) * r * 0.35;
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
  } else {
    g.moveTo(cx, py + r * 0.65);
    g.lineTo(cx, py - r * 0.65);
    g.moveTo(cx - r * 0.3, py - r * 0.28);
    g.lineTo(cx, py - r * 0.65);
    g.lineTo(cx + r * 0.3, py - r * 0.28);
  }
  g.stroke();
  g.restore();
}

/** Fotowiderstand (LDR): helle Scheibe mit Mäanderspur. */
export function ldrPart(g: G, cx: number, cy: number, r: number, dark: boolean): void {
  g.save();
  g.save();
  shadow(g, dark);
  g.fillStyle = '#b9bec6';
  g.beginPath();
  g.arc(cx, cy, r, 0, TAU);
  g.fill();
  g.restore();
  g.fillStyle = '#f1dfb4';
  g.beginPath();
  g.arc(cx, cy, r * 0.82, 0, TAU);
  g.fill();
  g.strokeStyle = '#c05a16';
  g.lineWidth = Math.max(1.6, r * 0.12);
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(cx, cy - r * 0.82);
  [-0.48, -0.16, 0.16, 0.48].forEach((k, i) => {
    const side = i % 2 ? 1 : -1;
    g.lineTo(cx - side * r * 0.45, cy + k * r);
    g.lineTo(cx + side * r * 0.45, cy + k * r);
  });
  g.lineTo(cx, cy + r * 0.82);
  g.stroke();
  g.restore();
}

/** Einstellwiderstand (Trimmer): blauer Körper mit Stellschraube; `k` = 0 … 1 dreht den Schlitz. */
export function trimmerPart(g: G, cx: number, cy: number, s: number, k: number, dark: boolean): void {
  g.save();
  g.save();
  shadow(g, dark);
  const gr = g.createLinearGradient(cx - s / 2, cy - s / 2, cx + s / 2, cy + s / 2);
  gr.addColorStop(0, '#5c8fe8');
  gr.addColorStop(1, '#1d438c');
  g.fillStyle = gr;
  roundRect(g, cx - s / 2, cy - s / 2, s, s, 4);
  g.fill();
  g.restore();
  g.fillStyle = '#eef0f3';
  g.beginPath();
  g.arc(cx, cy, s * 0.33, 0, TAU);
  g.fill();
  const a = -2.2 + 4.4 * k - Math.PI / 2;
  g.strokeStyle = '#4a515c';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(cx - Math.cos(a) * s * 0.27, cy - Math.sin(a) * s * 0.27);
  g.lineTo(cx + Math.cos(a) * s * 0.27, cy + Math.sin(a) * s * 0.27);
  g.stroke();
  g.restore();
}

export type SymbolKind = 'resistor' | 'variable' | 'ldr' | 'diode' | 'led' | 'capacitor' | 'battery' | 'lamp' | 'button' | 'npn';

/**
 * Kleine Plakette mit dem genormten Schaltzeichen, in Lage wie im Schaltbild:
 * `a` dreht das Zeichen (0 = Stromweg waagerecht nach rechts).
 */
export function symbolTag(g: G, cx: number, cy: number, kind: SymbolKind, theme: Theme, a = 0, closed = false): void {
  const npn = kind === 'npn';
  const w = npn ? 34 : kind === 'led' || kind === 'ldr' ? 30 : 28;
  const h = npn ? 34 : kind === 'led' || kind === 'ldr' ? 30 : 24;
  const ink = theme.dark ? '#dbe2ee' : '#2b3340';
  g.save();
  g.fillStyle = withAlpha(theme.bg, 0.96);
  g.strokeStyle = withAlpha(theme.text, 0.28);
  g.lineWidth = 1;
  roundRect(g, cx - w / 2, cy - h / 2, w, h, 6);
  g.fill();
  g.stroke();
  g.translate(cx, cy);
  g.rotate(a);
  g.strokeStyle = ink;
  g.fillStyle = ink;
  g.lineWidth = 1.6;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const path = (...pts: number[]) => {
    g.beginPath();
    for (let i = 0; i < pts.length; i += 2) {
      if (i) g.lineTo(pts[i]!, pts[i + 1]!);
      else g.moveTo(pts[i]!, pts[i + 1]!);
    }
    g.stroke();
  };
  const head = (x: number, y: number, ang: number) => {
    path(x - Math.cos(ang - 0.5) * 4, y - Math.sin(ang - 0.5) * 4, x, y, x - Math.cos(ang + 0.5) * 4, y - Math.sin(ang + 0.5) * 4);
  };
  if (kind === 'resistor' || kind === 'variable' || kind === 'ldr') {
    path(-11, 0, -7, 0);
    path(7, 0, 11, 0);
    g.strokeRect(-7, -3.5, 14, 7);
    if (kind === 'variable') {
      path(-7, 8, 7, -8);
      head(7, -8, Math.atan2(-16, 14));
    } else if (kind === 'ldr') {
      for (const x of [-4, 3]) {
        path(x - 4, -12, x, -6);
        head(x, -6, Math.atan2(6, 4));
      }
    }
  } else if (kind === 'diode' || kind === 'led') {
    path(-11, 0, 11, 0);
    g.beginPath();
    g.moveTo(-5, -6);
    g.lineTo(-5, 6);
    g.lineTo(5, 0);
    g.closePath();
    g.fill();
    path(5, -6, 5, 6);
    if (kind === 'led') {
      for (const x of [-4, 3]) {
        path(x, -7, x + 4, -12);
        head(x + 4, -12, Math.atan2(-5, 4));
      }
    }
  } else if (kind === 'capacitor') {
    path(-11, 0, -3, 0);
    path(3, 0, 11, 0);
    g.lineWidth = 2.2;
    path(-3, -7, -3, 7);
    path(3, -7, 3, 7);
  } else if (kind === 'battery') {
    path(-11, 0, -3, 0);
    path(3, 0, 11, 0);
    path(3, -8, 3, 8);
    g.lineWidth = 3.4;
    path(-3, -4.5, -3, 4.5);
  } else if (kind === 'lamp') {
    path(-12, 0, -7, 0);
    path(7, 0, 12, 0);
    g.beginPath();
    g.arc(0, 0, 7, 0, TAU);
    g.stroke();
    path(-5, -5, 5, 5);
    path(5, -5, -5, 5);
  } else if (kind === 'button') {
    path(-11, 0, -6, 0);
    path(6, 0, 11, 0);
    for (const x of [-6, 6]) {
      g.beginPath();
      g.arc(x, 0, 1.8, 0, TAU);
      g.fill();
    }
    const y = closed ? -2 : -6;
    path(-7, y, 7, y);
    path(0, y, 0, y - 4);
    path(-3, y - 4, 3, y - 4);
  } else {
    g.beginPath();
    g.arc(2, 0, 12, 0, TAU);
    g.stroke();
    path(-14, 0, -3, 0);
    path(-3, -7, -3, 7);
    path(-3, -3, 6, -9, 6, -14);
    path(-3, 3, 6, 9, 6, 14);
    head(5, 8.3, Math.atan2(6, 9));
  }
  g.restore();
}

/**
 * LED in einem senkrechten Leitungszweig (von der Seite): Kuppel nach links,
 * die Beinchen laufen rechts zur Leitung bei `x`. Die abgeflachte Seite des
 * Kragens liegt bei der Kathode.
 */
export function ledSide(g: G, x: number, y: number, s: number, color: string, k: number, anodeTop: boolean, dark: boolean): void {
  g.save();
  g.translate(x, y);
  if (!anodeTop) g.scale(1, -1);
  const r = s * 0.34;
  const x1 = -s * 0.22;
  g.strokeStyle = dark ? '#c9d2df' : '#7d8794';
  g.lineWidth = 2.4;
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(x1, -r * 0.55);
  g.lineTo(0, -r * 0.55);
  g.lineTo(0, -s * 0.62);
  g.moveTo(x1, r * 0.55);
  g.lineTo(0, r * 0.55);
  g.lineTo(0, s * 0.62);
  g.stroke();
  if (k > 0.01) {
    const glow = g.createRadialGradient(x1 - r, 0, 0, x1 - r, 0, s * 1.1);
    glow.addColorStop(0, withAlpha(color, 0.75 * Math.min(1, k)));
    glow.addColorStop(1, withAlpha(color, 0));
    g.fillStyle = glow;
    g.fillRect(x1 - r - s * 1.1, -s * 1.1, s * 2.2, s * 2.2);
  }
  g.save();
  shadow(g, dark);
  const body = g.createLinearGradient(0, -r, 0, r);
  body.addColorStop(0, color);
  body.addColorStop(0.3, k > 0.05 ? '#ffffff' : color);
  body.addColorStop(1, color);
  g.fillStyle = body;
  g.beginPath();
  g.moveTo(x1 - 3, -r);
  g.lineTo(x1 - s * 0.45, -r);
  g.arc(x1 - s * 0.45, 0, r, -Math.PI / 2, Math.PI / 2, true);
  g.lineTo(x1 - 3, r);
  g.closePath();
  g.fill();
  // Kragen, unten (Kathode) abgeflacht
  g.fillRect(x1 - 4, -r - 3, 4, 2 * r + 3);
  g.restore();
  g.strokeStyle = 'rgba(0,0,0,0.3)';
  g.lineWidth = 1;
  g.strokeRect(x1 - 4, -r - 3, 4, 2 * r + 3);
  g.restore();
}
