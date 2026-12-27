import type { Rect } from './surface';

/**
 * Zeichenhilfen in Pixel-Koordinaten (für Simulationen ohne Koordinatensystem,
 * z. B. Spiele, Experimente, Diagramme).
 */

export function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  g.beginPath();
  roundRectPath(g, x, y, w, h, r);
}

/**
 * Abgerundetes Rechteck an einen Pfad anhängen (Context oder Path2D, ohne beginPath).
 * Statt des eingebauten `roundRect` (Canvas und Path2D), das Safari erst ab Version 16 kennt –
 * auf älteren iPads (iOS 15) bricht die Zeichnung sonst mit einem Fehler ab.
 */
export function roundRectPath(p: CanvasPath, x: number, y: number, w: number, h: number, r: number): void {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  p.moveTo(x + radius, y);
  p.arcTo(x + w, y, x + w, y + h, radius);
  p.arcTo(x + w, y + h, x, y + h, radius);
  p.arcTo(x, y + h, x, y, radius);
  p.arcTo(x, y, x + w, y, radius);
  p.closePath();
}

/** Bild in ein Rechteck einpassen („contain“) oder es ausfüllen („cover“). */
export function drawImageFit(
  g: CanvasRenderingContext2D,
  img: CanvasImageSource & { width: number; height: number },
  rect: Rect,
  mode: 'contain' | 'cover' = 'contain',
): void {
  const scale = mode === 'contain' ? Math.min(rect.w / img.width, rect.h / img.height) : Math.max(rect.w / img.width, rect.h / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  g.drawImage(img, rect.x + (rect.w - w) / 2, rect.y + (rect.h - h) / 2, w, h);
}

/** Text mit Schrift, Farbe und Ausrichtung in einem Aufruf. */
export function text(
  g: CanvasRenderingContext2D,
  value: string,
  x: number,
  y: number,
  style: { font: string; color: string; align?: CanvasTextAlign; baseline?: CanvasTextBaseline },
): void {
  g.font = style.font;
  g.fillStyle = style.color;
  g.textAlign = style.align ?? 'center';
  g.textBaseline = style.baseline ?? 'middle';
  g.fillText(value, x, y);
}

/**
 * Einheitliche Pfeilspitze für alle Simulationen und Plots: Spitze bei (x, y),
 * Richtung `angle` (Bogenmaß), Länge `length` in Pixeln. Leicht eingekerbt,
 * Breite 0,9 · Länge – überall dieselbe Form (docs/FARBEN.md, „Details“).
 */
export function drawArrowHead(g: CanvasRenderingContext2D, x: number, y: number, angle: number, length: number, color?: string): void {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  if (color) g.fillStyle = color;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(-length, -length * 0.45);
  g.lineTo(-length * 0.78, 0);
  g.lineTo(-length, length * 0.45);
  g.closePath();
  g.fill();
  g.restore();
}

/** Weicher Schatten für das nächste Zeichnen (mit `g.save()`/`g.restore()` verwenden). */
export function softShadow(g: CanvasRenderingContext2D, dark: boolean, blur = 14, offsetY = 4): void {
  g.shadowColor = dark ? 'rgba(0,0,0,0.55)' : 'rgba(16,24,40,0.18)';
  g.shadowBlur = blur;
  g.shadowOffsetY = offsetY;
}

/**
 * Einheitliche Infokarte in der Zeichenfläche: weiße bzw. dunkle Fläche, weicher Schatten,
 * feine Kante, Radius 12. `accent` tönt den oberen Rand zart in der Farbe der Karte.
 * Alle Simulationen nutzen diese Form, damit Karten überall gleich aussehen.
 */
export function drawCard(g: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }, theme: { dark: boolean; bg: string; text: string }, accent?: string): void {
  const radius = 12;
  g.save();
  g.shadowColor = theme.dark ? 'rgba(0,0,0,0.42)' : 'rgba(16,24,40,0.07)';
  g.shadowBlur = 14;
  g.shadowOffsetY = 3;
  g.fillStyle = theme.dark ? '#141b26' : '#ffffff';
  roundRect(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, radius);
  g.fill();
  g.restore();
  if (accent) {
    const grad = g.createLinearGradient(r.x, r.y, r.x, r.y + Math.min(72, r.h));
    grad.addColorStop(0, withAlpha(accent, theme.dark ? 0.12 : 0.065));
    grad.addColorStop(1, withAlpha(accent, 0));
    g.fillStyle = grad;
    roundRect(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, radius);
    g.fill();
  }
  g.strokeStyle = withAlpha(theme.text, theme.dark ? 0.13 : 0.09);
  g.lineWidth = 1;
  roundRect(g, r.x + 1.5, r.y + 1.5, r.w - 3, r.h - 3, radius);
  g.stroke();
}

/**
 * Farbe mit Deckkraft versehen. Versteht `#rrggbb`, `#rgb` und `rgb(…)`; der Build kürzt
 * CSS-Farben (aus `#ffffff` wird `#fff`), deshalb muss die Kurzform hier mit. Farben, die
 * schon eine Deckkraft tragen (`#rrggbbaa`, `rgba(…)`) oder nicht lesbar sind, bleiben unverändert.
 */
export function withAlpha(color: string, alpha: number): string {
  const c = color.trim();
  const a = Math.max(0, Math.min(1, alpha));
  if (/^#[0-9a-f]{6}$/i.test(c)) {
    return c + Math.round(a * 255).toString(16).padStart(2, '0');
  }
  if (/^#[0-9a-f]{3}$/i.test(c) || /^rgb\(/i.test(c)) {
    const rgb = colorRgb(c);
    if (rgb) return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${+a.toFixed(3)})`;
  }
  return color;
}

/* ------------------------------------------------------------------ */
/* Kontrast                                                            */
/* ------------------------------------------------------------------ */

/** Farbe als [r, g, b] (0–255) aus `#rgb`, `#rrggbb`, `#rrggbbaa`, `rgb(…)` oder `rgba(…)`; sonst `null`. */
export function colorRgb(color: string): [number, number, number] | null {
  const c = color.trim().toLowerCase();
  let m = /^#([0-9a-f]{3})$/.exec(c);
  if (m) return [...m[1]!].map((h) => parseInt(h + h, 16)) as [number, number, number];
  m = /^#([0-9a-f]{6})([0-9a-f]{2})?$/.exec(c);
  if (m) return [0, 2, 4].map((i) => parseInt(m![1]!.slice(i, i + 2), 16)) as [number, number, number];
  m = /^rgba?\(([^)]+)\)$/.exec(c);
  if (m) {
    const v = m[1]!.split(/[\s,/]+/).filter(Boolean).map(Number);
    if (v.length >= 3 && v.slice(0, 3).every(Number.isFinite)) return [v[0]!, v[1]!, v[2]!];
  }
  return null;
}

/** Kontrastverhältnis zweier Farben nach WCAG (1 bis 21); `null`, wenn eine Farbe nicht lesbar ist. */
export function contrastRatio(a: string, b: string): number | null {
  const ca = colorRgb(a);
  const cb = colorRgb(b);
  if (!ca || !cb) return null;
  const lum = (c: [number, number, number]) => {
    const [r, g, bl] = c.map((v) => {
      const u = v / 255;
      return u <= 0.03928 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const la = lum(ca);
  const lb = lum(cb);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/**
 * Textfarbe auf einer farbigen Fläche (z. B. Etikett in einer Reihenfarbe).
 * Im hellen Modus bleibt es bei `light` (Standard Weiß). Im Dunkelmodus sind
 * die Reihenfarben hell; reicht dort der Kontrast von `light` nicht (unter 4,5 : 1),
 * wird die dunkle Hintergrundfarbe des Themes genommen.
 */
export function textOn(fill: string, theme: { dark: boolean; bg: string }, light = '#ffffff'): string {
  if (!theme.dark) return light;
  const ratio = contrastRatio(light, fill);
  return ratio === null || ratio >= 4.5 ? light : theme.bg;
}

/* ------------------------------------------------------------------ */
/* Dach (Zirkumflex) über einem Zeichen: „φ̂“, „v̂“, „x̂“                  */
/* ------------------------------------------------------------------ */

/** Kombinierendes Dach U+0302 (z. B. in „φ̂“ für die Amplitude). */
export const COMBINING_HAT = '\u0302';

/** Buchstabe oder Ziffer mit folgendem kombinierendem Dach. */
const HAT_PATTERN = /([\p{L}\p{N}])\u0302/gu;

/** Ein Stück Text: normal oder ein einzelnes Zeichen mit Dach (`hat`). */
export interface HatPart {
  text: string;
  hat: boolean;
}

/**
 * Zerlegt Text an Zeichen mit kombinierendem Dach (U+0302). Viele Schriften
 * setzen das Dach über Zeichen wie „φ“ verrutscht (neben oder halb in das
 * Zeichen); der Kern zeichnet es deshalb selbst. Text ohne Dach bleibt ein Teil.
 */
export function splitHats(value: string): HatPart[] {
  if (!value.includes(COMBINING_HAT)) return value ? [{ text: value, hat: false }] : [];
  const parts: HatPart[] = [];
  let last = 0;
  for (const match of value.matchAll(HAT_PATTERN)) {
    const index = match.index!;
    if (index > last) parts.push({ text: value.slice(last, index), hat: false });
    parts.push({ text: match[1]!, hat: true });
    last = index + match[0].length;
  }
  if (last < value.length) parts.push({ text: value.slice(last), hat: false });
  return parts;
}

/** Braucht der Text die Zeichenhilfen für Index oder Dach? */
export function hasRichText(value: string): boolean {
  return value.includes('_') || value.includes(COMBINING_HAT);
}

/** Breite eines Textstücks mit der aktuellen Schrift; Dächer haben keine eigene Breite. */
export function measureHatText(g: CanvasRenderingContext2D, value: string): number {
  if (!value.includes(COMBINING_HAT)) return g.measureText(value).width;
  return splitHats(value).reduce((sum, part) => sum + g.measureText(part.text).width, 0);
}

/**
 * Zeichnet ein Textstück mit der aktuellen Schrift, Ausrichtung links,
 * gefüllt (`fill`) oder als Rand (`halo`, Farbe und Breite wie gesetzt), und
 * setzt Dächer selbst: ein kleiner Winkel mittig über der Oberkante des
 * Zeichens (aus `actualBoundingBox…`). Gibt die Breite zurück.
 */
export function drawHatText(g: CanvasRenderingContext2D, value: string, x: number, y: number, pass: 'fill' | 'halo'): number {
  if (!value.includes(COMBINING_HAT)) {
    if (pass === 'halo') g.strokeText(value, x, y);
    else g.fillText(value, x, y);
    return g.measureText(value).width;
  }
  const size = Number(/(\d+(?:\.\d+)?)px/.exec(g.font)?.[1] ?? 14);
  const bold = /\b(?:[6-9]00|bold)\b/.test(g.font);
  let cx = x;
  for (const part of splitHats(value)) {
    if (pass === 'halo') g.strokeText(part.text, cx, y);
    else g.fillText(part.text, cx, y);
    const m = g.measureText(part.text);
    if (part.hat) {
      // Mitte und Oberkante des Zeichens; ohne Angaben grob aus der Schriftgröße
      const left = m.actualBoundingBoxLeft ?? 0;
      const right = m.actualBoundingBoxRight ?? m.width;
      const ascent = m.actualBoundingBoxAscent ?? size * 0.7;
      const mid = cx + (right - left) / 2 + size * 0.02;
      const bottom = y - ascent - size * 0.09;
      const half = size * 0.19;
      const height = size * 0.15;
      const width = size * (bold ? 0.085 : 0.07);
      g.save();
      g.beginPath();
      g.moveTo(mid - half, bottom);
      g.lineTo(mid, bottom - height);
      g.lineTo(mid + half, bottom);
      g.lineJoin = 'round';
      g.lineCap = 'round';
      if (pass === 'halo') {
        g.lineWidth += width;
      } else {
        g.lineWidth = width;
        g.strokeStyle = g.fillStyle;
      }
      g.stroke();
      g.restore();
    }
    cx += m.width;
  }
  return cx - x;
}

/* ------------------------------------------------------------------ */
/* Text mit tiefgestelltem Index                                       */
/* ------------------------------------------------------------------ */

/** Ein Stück Text, normal oder tiefgestellt. */
export interface SubTextPart {
  text: string;
  sub: boolean;
}

/**
 * Zerlegt einen Text mit Indizes in Teile:
 * - `F_G`, `a_1`, `v_0`, `F_res`: Der Index reicht bis zum nächsten Zeichen,
 *   das kein Buchstabe und keine Ziffer ist (Leerzeichen, „=“, „,“ …).
 * - `F_{G,1}`: Geschweifte Klammern für Indizes mit anderen Zeichen.
 * - `\_` steht für einen echten Unterstrich.
 *
 * Mit `{ prose: true }` (Hilfetexte und Tipps, die auch Eingabe-Schreibweisen
 * nennen) bleibt ein `_` außerdem stehen, wenn direkt davor zwei oder mehr
 * kleine lateinische Buchstaben stehen, also ein Wort wie in „log_2“, „log_b“
 * oder „snake_case“. Formelzeichen wie „F_Z“, „v_K“, „x_max“, „Δs_1“ oder
 * „E_pot“ bekommen weiter einen Index.
 */
export interface SubTextOptions {
  /** Wörter vor `_` (zwei oder mehr Kleinbuchstaben a–z) nicht als Formelzeichen werten. */
  prose?: boolean;
}

export function parseSubText(value: string, options: SubTextOptions = {}): SubTextPart[] {
  const parts: SubTextPart[] = [];
  const push = (text: string, sub: boolean) => {
    if (!text) return;
    const last = parts[parts.length - 1];
    if (last && last.sub === sub) last.text += text;
    else parts.push({ text, sub });
  };
  let plain = '';
  let i = 0;
  while (i < value.length) {
    const ch = value[i]!;
    if (ch === '\\' && value[i + 1] === '_') {
      plain += '_';
      i += 2;
      continue;
    }
    if (ch === '_' && !(options.prose && /[a-z]{2}$/.test(value.slice(0, i)))) {
      let sub = '';
      let end = i + 1;
      if (value[end] === '{') {
        const close = value.indexOf('}', end + 1);
        if (close > end) {
          sub = value.slice(end + 1, close);
          end = close + 1;
        }
      } else {
        // Summenformeln („Fe_2O_3“): Folgt auf die Zahl ein Großbuchstabe, gehört nur die Zahl in den Index.
        // Reaktionsgrößen („Δ_rH“, „Δ_fG°“): Nur r oder f steht tief, die Größe selbst nicht.
        const delta = value[i - 1] === 'Δ' ? /^[rf](?=[HGSUV](?![\p{L}\p{N}]))/u.exec(value.slice(end)) : null;
        const match = delta ?? /^(?:\p{N}+(?=\p{Lu})|[\p{L}\p{N}]+)/u.exec(value.slice(end));
        if (match) {
          sub = match[0];
          end += sub.length;
        }
      }
      if (sub) {
        push(plain, false);
        plain = '';
        push(sub, true);
        i = end;
        continue;
      }
    }
    plain += ch;
    i++;
  }
  push(plain, false);
  return parts;
}

export interface SubTextStyle {
  /** Schriftgröße in Pixeln (normaler Text). */
  size: number;
  /** Schriftfamilie, z. B. `ctx.theme.font`. */
  family: string;
  /** Schriftstärke (Standard 400). */
  weight?: number | string;
  color: string;
  align?: CanvasTextAlign;
  baseline?: CanvasTextBaseline;
  /** Farbe eines Randes um die Schrift (bessere Lesbarkeit auf Linien); ohne Angabe kein Rand. */
  halo?: string;
  /** Breite des Randes (Standard 3,5). */
  haloWidth?: number;
  /** Größe des Index relativ zur Schrift (Standard 0,74). */
  subScale?: number;
  /** Absenkung des Index relativ zur Schriftgröße (Standard 0,28). */
  subShift?: number;
}

function subFont(style: SubTextStyle, sub: boolean): string {
  const size = sub ? Math.round(style.size * (style.subScale ?? 0.74) * 2) / 2 : style.size;
  return `${style.weight ?? 400} ${size}px ${style.family}`;
}

/** Breite eines Textes mit Indizes (gleiche Schreibweise wie bei `subText`) in Pixeln. */
export function measureSubText(g: CanvasRenderingContext2D, value: string, style: SubTextStyle): number {
  let width = 0;
  for (const part of parseSubText(value)) {
    g.font = subFont(style, part.sub);
    width += measureHatText(g, part.text);
  }
  return width;
}

/**
 * Zeichnet Text mit echtem tiefgestelltem Index, z. B.
 * `subText(g, 'F_G = 5 N', x, y, { size: 14, family: theme.font, color })`.
 * `align` bezieht sich auf die Gesamtbreite. Gibt die Breite in Pixeln zurück.
 * Ein kombinierendes Dach (U+0302, „φ̂_E“) zeichnet der Kern selbst über das
 * Zeichen (`drawHatText`), weil Schriften es oft verrutscht setzen.
 */
export function subText(g: CanvasRenderingContext2D, value: string, x: number, y: number, style: SubTextStyle): number {
  const parts = parseSubText(value);
  const total = measureSubText(g, value, style);
  const align = style.align ?? 'center';
  const left = align === 'left' || align === 'start' ? x : align === 'right' || align === 'end' ? x - total : x - total / 2;
  const shift = style.size * (style.subShift ?? 0.28);
  g.save();
  g.textAlign = 'left';
  g.textBaseline = style.baseline ?? 'middle';
  for (const pass of style.halo ? ['halo', 'fill'] : ['fill']) {
    let cx = left;
    for (const part of parts) {
      g.font = subFont(style, part.sub);
      const yy = y + (part.sub ? shift : 0);
      if (pass === 'halo') {
        g.lineJoin = 'round';
        g.lineWidth = style.haloWidth ?? 3.5;
        g.strokeStyle = style.halo!;
      } else {
        g.fillStyle = style.color;
      }
      // Zeichen mit Dach („φ̂“) setzt drawHatText selbst; sonst wie fillText/strokeText
      cx += drawHatText(g, part.text, cx, yy, pass === 'halo' ? 'halo' : 'fill');
    }
  }
  g.restore();
  return total;
}

/* ------------------------------------------------------------------ */
/* Person                                                              */
/* ------------------------------------------------------------------ */

export interface PersonOptions {
  /** Zielpunkt der vorderen Hand (z. B. Draht, Gehäuse); sonst hängt der Arm. */
  hand?: [number, number] | null;
  /** Farbe des Oberteils (meist eine Reihenfarbe aus dem Theme). */
  shirt: string;
  /** Laufphase in Bogenmaß: Beine und Arme schwingen (Treppe, Weg). */
  walk?: number;
  /** Blickrichtung: 1 nach rechts, −1 nach links. */
  facing?: 1 | -1;
}

/** Gliedmaß als Fläche: Viereck zwischen zwei Punkten mit runden Enden (Breite `wa` → `wb`). */
function limb(g: CanvasRenderingContext2D, a: [number, number], b: [number, number], wa: number, wb: number): void {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  g.beginPath();
  g.moveTo(a[0] + (nx * wa) / 2, a[1] + (ny * wa) / 2);
  g.lineTo(b[0] + (nx * wb) / 2, b[1] + (ny * wb) / 2);
  g.lineTo(b[0] - (nx * wb) / 2, b[1] - (ny * wb) / 2);
  g.lineTo(a[0] - (nx * wa) / 2, a[1] - (ny * wa) / 2);
  g.closePath();
  g.moveTo(a[0] + wa / 2, a[1]);
  g.arc(a[0], a[1], wa / 2, 0, Math.PI * 2);
  g.moveTo(b[0] + wb / 2, b[1]);
  g.arc(b[0], b[1], wb / 2, 0, Math.PI * 2);
  g.fill();
}

/** Farbe aufhellen (amount > 0) oder abdunkeln (amount < 0); nur #rgb/#rrggbb, sonst unverändert. */
function shade(color: string, amount: number): string {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim());
  if (!m) return color;
  let hex = m[1]!;
  if (hex.length === 3) hex = hex.replace(/./g, (c) => c + c);
  const n = parseInt(hex, 16);
  const mix = (v: number) => Math.round(amount >= 0 ? v + (255 - v) * amount : v * (1 + amount));
  const r = mix((n >> 16) & 255);
  const gg = mix((n >> 8) & 255);
  const bb = mix(n & 255);
  return `#${((1 << 24) | (r << 16) | (gg << 8) | bb).toString(16).slice(1)}`;
}

/**
 * Person als flächige Figur im Profil (Kopf mit Haaren, Ohr und Nase, Hals, Kapuzenpullover mit
 * Schultern, Arme und Beine als Flächen, Hände, Schuhe) – Ersatz, solange kein Foto da ist.
 * `footY` ist die Bodenlinie, `h` die Körpergröße in Pixeln. Gibt Schulter, Hüfte, Fuß und
 * Kopfmitte zurück (für Stromwege, Kraftpfeile, Messpunkte); die Lage dieser Punkte ist
 * dieselbe wie bei der früheren Figur, damit Überlagerungen in den Simulationen passen.
 */
export function drawPerson(
  g: CanvasRenderingContext2D,
  theme: { dark: boolean },
  x: number,
  footY: number,
  h: number,
  o: PersonOptions,
): { shoulder: [number, number]; hip: [number, number]; foot: [number, number]; head: [number, number] } {
  const f = o.facing ?? 1;
  const skin = theme.dark ? '#d9a77f' : '#e8b48c';
  const skinShade = theme.dark ? '#b98763' : '#d39a72';
  const pants = theme.dark ? '#5b6b85' : '#3d4b63';
  const pantsBack = theme.dark ? '#4a586f' : '#323e53';
  const shoe = theme.dark ? '#e6e9ee' : '#f4f5f7';
  const sole = theme.dark ? '#9aa3b1' : '#c3c9d2';
  const shirt = o.shirt;
  const shirtBack = shade(shirt, -0.22);
  const headR = h * 0.075;
  const shY = footY - h * 0.8;
  const hipY = footY - h * 0.45;
  const w = o.walk ?? 0;
  const legA = Math.sin(w) * 0.35;
  const legB = -legA;
  g.save();
  // Beine (Oberschenkel, Unterschenkel), das hintere etwas dunkler; Schuhe mit Spitze in Blickrichtung
  for (const [side, a] of [
    [-1, legA],
    [1, legB],
  ] as const) {
    const back = side === -1;
    const hx = x + side * h * 0.03;
    const knee: [number, number] = [hx + Math.sin(a) * h * 0.2 * f, hipY + Math.cos(a) * h * 0.2];
    const footX = o.walk === undefined ? x + side * h * 0.05 : knee[0] - Math.sin(Math.max(0, -a)) * h * 0.08 * f;
    const fy = o.walk === undefined ? footY - h * 0.03 : Math.min(footY - h * 0.03, knee[1] + h * 0.21);
    g.fillStyle = back ? pantsBack : pants;
    limb(g, [hx, hipY], knee, h * 0.085, h * 0.068);
    limb(g, knee, [footX, fy], h * 0.068, h * 0.055);
    // Schuh: Sohle und Oberteil, vorn rund
    const toe = footX + f * h * 0.075;
    const heel = footX - f * h * 0.03;
    g.fillStyle = sole;
    roundRect(g, Math.min(toe, heel), fy + h * 0.012, Math.abs(toe - heel), h * 0.018, h * 0.008);
    g.fill();
    g.fillStyle = shoe;
    g.beginPath();
    g.moveTo(heel, fy + h * 0.014);
    g.lineTo(heel, fy - h * 0.022);
    g.quadraticCurveTo(footX + f * h * 0.02, fy - h * 0.03, toe - f * h * 0.01, fy - h * 0.004);
    g.quadraticCurveTo(toe, fy + h * 0.006, toe - f * h * 0.004, fy + h * 0.014);
    g.closePath();
    g.fill();
  }
  // hinterer Arm (Ärmel dunkler, Hand)
  const armSwing = o.walk === undefined ? 0 : -Math.sin(w) * 0.5;
  const bs: [number, number] = [x + f * h * 0.03, shY + h * 0.04];
  const be: [number, number] = [bs[0] + Math.sin(armSwing + 0.25 * f) * h * 0.16, bs[1] + Math.cos(armSwing) * h * 0.16];
  const bh: [number, number] = [bs[0] + Math.sin(armSwing + 0.6 * f) * h * 0.3, bs[1] + Math.cos(armSwing) * h * 0.28];
  g.fillStyle = shirtBack;
  limb(g, bs, be, h * 0.062, h * 0.052);
  limb(g, be, bh, h * 0.052, h * 0.046);
  g.fillStyle = skinShade;
  g.beginPath();
  g.arc(bh[0], bh[1], h * 0.03, 0, Math.PI * 2);
  g.fill();
  // Hals
  g.fillStyle = skinShade;
  roundRect(g, x - h * 0.025, shY - h * 0.06, h * 0.05, h * 0.07, h * 0.015);
  g.fill();
  // Oberkörper: Pullover mit runden Schultern, zur Hüfte schmaler, Bündchen und Kapuze im Nacken
  const top = shY - h * 0.015;
  const bottom = hipY + h * 0.035;
  const sw = h * 0.1;
  const ww = h * 0.088;
  const body = g.createLinearGradient(x - sw, 0, x + sw, 0);
  body.addColorStop(f > 0 ? 0 : 1, shade(shirt, -0.1));
  body.addColorStop(0.55, shirt);
  body.addColorStop(f > 0 ? 1 : 0, shade(shirt, 0.12));
  g.fillStyle = body;
  g.beginPath();
  g.moveTo(x - sw + h * 0.035, top);
  g.lineTo(x + sw - h * 0.035, top);
  g.quadraticCurveTo(x + sw, top, x + sw, top + h * 0.05);
  g.lineTo(x + ww, bottom);
  g.lineTo(x - ww, bottom);
  g.lineTo(x - sw, top + h * 0.05);
  g.quadraticCurveTo(x - sw, top, x - sw + h * 0.035, top);
  g.closePath();
  g.fill();
  g.fillStyle = shirtBack;
  roundRect(g, x - ww, bottom - h * 0.03, 2 * ww, h * 0.03, h * 0.01);
  g.fill();
  g.beginPath();
  g.ellipse(x + f * h * 0.045, top + h * 0.01, h * 0.045, h * 0.025, 0, 0, Math.PI * 2);
  g.fill();
  // Kopf: Gesicht mit Nase in Blickrichtung, Ohr, Haare
  const hc: [number, number] = [x, shY - headR * 1.3];
  const hg = g.createRadialGradient(hc[0] - f * headR * 0.3, hc[1] - headR * 0.3, headR * 0.2, hc[0], hc[1], headR * 1.05);
  hg.addColorStop(0, '#f6d2b6');
  hg.addColorStop(1, skin);
  g.fillStyle = hg;
  g.beginPath();
  g.ellipse(hc[0], hc[1], headR * 0.95, headR * 1.06, 0, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.moveTo(hc[0] + f * headR * 0.85, hc[1] - headR * 0.05);
  g.lineTo(hc[0] + f * headR * 1.12, hc[1] + headR * 0.22);
  g.lineTo(hc[0] + f * headR * 0.88, hc[1] + headR * 0.3);
  g.closePath();
  g.fill();
  g.fillStyle = theme.dark ? '#3a2a22' : '#4a3328';
  g.beginPath();
  g.ellipse(hc[0] - f * headR * 0.12, hc[1] - headR * 0.32, headR * 1.02, headR * 0.78, 0, Math.PI, Math.PI * 2);
  g.ellipse(hc[0] - f * headR * 0.45, hc[1] - headR * 0.05, headR * 0.58, headR * 0.62, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = skinShade;
  g.beginPath();
  g.ellipse(hc[0] - f * headR * 0.12, hc[1] + headR * 0.1, headR * 0.16, headR * 0.24, 0, 0, Math.PI * 2);
  g.fill();
  // vorderer Arm (Ärmel, Hand) – hängt oder greift nach `hand`
  const sh: [number, number] = [x - f * h * 0.04, shY + h * 0.04];
  const target: [number, number] = o.hand ?? [x - f * h * 0.03 - Math.sin(-armSwing) * h * 0.3 * f, shY + h * 0.04 + Math.cos(armSwing) * h * 0.28];
  const elbow: [number, number] = [(sh[0] + target[0]) / 2 - (o.hand ? 0 : f * h * 0.03), (sh[1] + target[1]) / 2 + h * 0.04];
  const cuff: [number, number] = [target[0] + (elbow[0] - target[0]) * 0.18, target[1] + (elbow[1] - target[1]) * 0.18];
  g.fillStyle = shirt;
  limb(g, sh, elbow, h * 0.066, h * 0.056);
  limb(g, elbow, cuff, h * 0.056, h * 0.05);
  g.fillStyle = skin;
  g.beginPath();
  g.arc(target[0], target[1], h * 0.032, 0, Math.PI * 2);
  g.fill();
  g.restore();
  return { shoulder: sh, hip: [x, hipY], foot: [x - h * 0.08, footY], head: hc };
}
