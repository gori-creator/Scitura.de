/**
 * Gegenstände der Schall-Simulation: Lautsprecher, Stimmgabel auf dem
 * Resonanzkasten, Felswand, Stoppuhr, Monochord und Orgelpfeife.
 * Alles mit Verläufen und weichen Schatten statt flacher Flächen.
 */
import { drawImageDimmed, roundRect, scaledSprite, softShadow, withAlpha } from '../../../sim-core';

/** Die Teile des Farbschemas, die hier gebraucht werden. */
export interface ArtTheme {
  dark: boolean;
  bg: string;
  text: string;
  muted: string;
  font: string;
  series: string[];
}

const TAU = Math.PI * 2;

/**
 * Lautsprecher in Seitenansicht: Gehäuse, Korb (Trichter), Sicke, Membran mit
 * Staubschutzkappe. `y` ist die Mitte, `h` die Höhe der Membran, `shift` die
 * Auslenkung der Membran in px. Gibt die x-Position der Membranvorderseite zurück.
 */
export function drawSpeaker(g: CanvasRenderingContext2D, t: ArtTheme, x: number, y: number, h: number, shift: number, facingRight = true): number {
  const s = facingRight ? 1 : -1;
  const front = x + s * (h * 0.22 + shift);
  // Bei sehr kleiner Bühne (z. B. während des ersten Layouts) nichts zeichnen:
  // negative Radien würden einen Fehler auslösen.
  if (!(h > 1)) return front;
  g.save();
  // Gehäuse (hinten, Holz mit dunklem Lack)
  const bx = x - s * h * 0.42;
  const bw = h * 0.3;
  softShadow(g, t.dark, 10, 3);
  const box = g.createLinearGradient(0, y - h * 0.3, 0, y + h * 0.3);
  box.addColorStop(0, t.dark ? '#4a5262' : '#5d6574');
  box.addColorStop(1, t.dark ? '#2a303b' : '#363c47');
  g.fillStyle = box;
  roundRect(g, facingRight ? bx : bx - bw, y - h * 0.26, bw, h * 0.52, h * 0.05);
  g.fill();
  g.restore();
  g.save();
  // Magnet am Korbende
  g.fillStyle = t.dark ? '#7b8494' : '#8b93a0';
  roundRect(g, x - s * h * 0.14 - (facingRight ? 0 : h * 0.1), y - h * 0.11, h * 0.1, h * 0.22, h * 0.02);
  g.fill();
  // Korb: Trichter mit Metallverlauf
  const cone = g.createLinearGradient(0, y - h * 0.5, 0, y + h * 0.5);
  cone.addColorStop(0, t.dark ? '#6f7887' : '#a9b1bd');
  cone.addColorStop(0.45, t.dark ? '#9aa3b1' : '#d5dae1');
  cone.addColorStop(1, t.dark ? '#4b5260' : '#7d8593');
  g.fillStyle = cone;
  g.beginPath();
  g.moveTo(x - s * h * 0.05, y - h * 0.14);
  g.lineTo(front, y - h * 0.5);
  g.lineTo(front, y + h * 0.5);
  g.lineTo(x - s * h * 0.05, y + h * 0.14);
  g.closePath();
  g.fill();
  // Membran (Papier), leicht gewölbt
  const mem = g.createLinearGradient(x, 0, front, 0);
  mem.addColorStop(0, t.dark ? '#262b33' : '#2f343c');
  mem.addColorStop(1, t.dark ? '#3c434e' : '#4a515c');
  g.fillStyle = mem;
  g.beginPath();
  g.moveTo(x + s * h * 0.02, y - h * 0.12);
  g.lineTo(front - s * h * 0.02, y - h * 0.46);
  g.quadraticCurveTo(front + s * h * 0.05, y, front - s * h * 0.02, y + h * 0.46);
  g.lineTo(x + s * h * 0.02, y + h * 0.12);
  g.closePath();
  g.fill();
  // Sicke (Gummirand) und Staubschutzkappe
  g.strokeStyle = t.dark ? '#141820' : '#1d2128';
  g.lineWidth = Math.max(2, h * 0.04);
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(front, y - h * 0.5);
  g.quadraticCurveTo(front + s * h * 0.07, y, front, y + h * 0.5);
  g.stroke();
  const cap = g.createRadialGradient(x + s * h * 0.06, y - h * 0.04, 1, x + s * h * 0.06, y, h * 0.12);
  cap.addColorStop(0, t.dark ? '#6c7480' : '#7a828e');
  cap.addColorStop(1, t.dark ? '#22262d' : '#2a2f36');
  g.fillStyle = cap;
  g.beginPath();
  g.ellipse(x + s * h * 0.08 + shift * s * 0.5, y, h * 0.05, h * 0.11, 0, 0, TAU);
  g.fill();
  // Glanzlicht auf dem Korb
  g.strokeStyle = 'rgba(255,255,255,0.35)';
  g.lineWidth = Math.max(1, h * 0.02);
  g.beginPath();
  g.moveTo(x, y - h * 0.15);
  g.lineTo(front - s * h * 0.03, y - h * 0.44);
  g.stroke();
  g.restore();
  return front;
}

/** Lage im Foto der Lautsprecherbox (512 × 640): Gehäuse und Tieftöner (Mitte, Radius der Membran). */
const BOX = { x0: 61, y0: 40, x1: 449, y1: 599, wx: 252, wy: 392, wr: 136 } as const;

/** Lautsprecherbox von vorn gesehen (für mehrere Quellen übereinander); mit Foto pulsiert die Membran. */
export function drawSpeakerBox(g: CanvasRenderingContext2D, t: ArtTheme, cx: number, cy: number, w: number, h: number, pulse: number, img: HTMLImageElement | null = null): void {
  if (!(w > 1 && h > 1)) return;
  if (img) {
    const bw = BOX.x1 - BOX.x0;
    const bh = BOX.y1 - BOX.y0;
    const k = Math.min(w / bw, h / bh);
    const x = cx - (bw * k) / 2;
    const y = cy - (bh * k) / 2;
    g.save();
    softShadow(g, t.dark, 10, 3);
    g.drawImage(img, BOX.x0, BOX.y0, bw, bh, x, y, bw * k, bh * k);
    g.restore();
    // Membran: leicht vor und zurück (Ausschnitt etwas größer bzw. kleiner nachzeichnen)
    const mx = x + (BOX.wx - BOX.x0) * k;
    const my = y + (BOX.wy - BOX.y0) * k;
    const r = BOX.wr * k;
    const z = 1 + pulse * 0.035;
    g.save();
    g.beginPath();
    g.arc(mx, my, r, 0, TAU);
    g.clip();
    g.drawImage(img, BOX.wx - BOX.wr, BOX.wy - BOX.wr, BOX.wr * 2, BOX.wr * 2, mx - r * z, my - r * z, 2 * r * z, 2 * r * z);
    g.restore();
    return;
  }
  g.save();
  softShadow(g, t.dark, 10, 3);
  const box = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  box.addColorStop(0, t.dark ? '#2b313c' : '#3a404b');
  box.addColorStop(0.5, t.dark ? '#3a414e' : '#4b525e');
  box.addColorStop(1, t.dark ? '#22272f' : '#2e333c');
  g.fillStyle = box;
  roundRect(g, cx - w / 2, cy - h / 2, w, h, Math.min(6, w * 0.1));
  g.fill();
  g.restore();
  g.save();
  // Tieftöner und Hochtöner
  const r = Math.min(w * 0.36, h * 0.3);
  const wy = cy + h * 0.14;
  const ring = g.createRadialGradient(cx, wy, r * 0.2, cx, wy, r);
  ring.addColorStop(0, t.dark ? '#5e6672' : '#6b7380');
  ring.addColorStop(0.55, '#1c2027');
  ring.addColorStop(0.85, '#2c313a');
  ring.addColorStop(1, '#14171c');
  g.fillStyle = ring;
  g.beginPath();
  g.arc(cx, wy, r * (1 + pulse * 0.04), 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.18)';
  g.beginPath();
  g.arc(cx - r * 0.25, wy - r * 0.3, r * 0.18, 0, TAU);
  g.fill();
  const tr = r * 0.32;
  const ty = cy - h * 0.3;
  const tw = g.createRadialGradient(cx - tr * 0.3, ty - tr * 0.3, 0.5, cx, ty, tr);
  tw.addColorStop(0, '#9aa2ae');
  tw.addColorStop(1, '#1d2128');
  g.fillStyle = tw;
  g.beginPath();
  g.arc(cx, ty, tr, 0, TAU);
  g.fill();
  g.restore();
}

/**
 * Stimmgabel auf einem Resonanzkasten aus Holz (Öffnung nach rechts).
 * `baseY` ist die Unterkante des Kastens, `h` die Gesamthöhe. Ohne Bild wird die
 * Gabel mit Metallverlauf gezeichnet. `wob` (px, mit Vorzeichen) lässt die Zinken zittern.
 * Gibt die Mitte der Zinken zurück (dort entsteht der Schall).
 */
export function drawForkOnBox(g: CanvasRenderingContext2D, t: ArtTheme, img: HTMLImageElement | null, cx: number, baseY: number, h: number, wob: number): [number, number] {
  const boxH = h * 0.2;
  const boxW = h * 0.62;
  const bx = cx - boxW / 2;
  const by = baseY - boxH;
  g.save();
  // Kasten
  softShadow(g, t.dark, 12, 4);
  const wood = g.createLinearGradient(0, by, 0, baseY);
  wood.addColorStop(0, t.dark ? '#a0784f' : '#c99a66');
  wood.addColorStop(1, t.dark ? '#6e4f31' : '#94683d');
  g.fillStyle = wood;
  roundRect(g, bx, by, boxW, boxH, 4);
  g.fill();
  g.restore();
  g.save();
  // Maserung
  g.strokeStyle = withAlpha('#5a3a1c', t.dark ? 0.35 : 0.22);
  g.lineWidth = 1;
  for (let k = 1; k <= 3; k++) {
    const yy = by + (boxH * k) / 4;
    g.beginPath();
    g.moveTo(bx + 4, yy);
    g.bezierCurveTo(bx + boxW * 0.3, yy - 2, bx + boxW * 0.6, yy + 2, bx + boxW - 12, yy);
    g.stroke();
  }
  // Öffnung (dunkel) an der rechten Stirnseite
  g.fillStyle = t.dark ? '#1b130c' : '#3b2614';
  roundRect(g, bx + boxW - 7, by + boxH * 0.18, 5, boxH * 0.64, 2);
  g.fill();
  // Kante oben (Licht)
  g.fillStyle = 'rgba(255,255,255,0.22)';
  g.fillRect(bx + 3, by + 1, boxW - 6, 2);
  g.restore();
  // Gabel
  const forkH = h - boxH + h * 0.02;
  const top = by - forkH + h * 0.02;
  if (img) {
    g.save();
    const iw = (forkH * img.width) / img.height;
    g.drawImage(img, cx - iw / 2 + wob * 0.5, top, iw, forkH);
    g.restore();
  } else {
    drawForkFallback(g, t, cx, top, forkH, wob);
  }
  // Fuß im Kasten (Halterung)
  g.save();
  const foot = g.createLinearGradient(cx - 6, 0, cx + 6, 0);
  foot.addColorStop(0, '#6d737c');
  foot.addColorStop(0.5, '#d7dbe1');
  foot.addColorStop(1, '#5d636b');
  g.fillStyle = foot;
  roundRect(g, cx - 6, by - 4, 12, 7, 2);
  g.fill();
  g.restore();
  return [cx, top + forkH * 0.22];
}

function drawForkFallback(g: CanvasRenderingContext2D, t: ArtTheme, cx: number, top: number, h: number, wob: number): void {
  const steel = (x0: number, x1: number) => {
    const gr = g.createLinearGradient(x0, 0, x1, 0);
    gr.addColorStop(0, '#5c636d');
    gr.addColorStop(0.35, '#e6e9ee');
    gr.addColorStop(0.6, '#9aa1ab');
    gr.addColorStop(1, '#4b515a');
    return gr;
  };
  const prongW = h * 0.07;
  const gap = h * 0.16;
  const prongTop = top + h * 0.02;
  const uY = top + h * 0.6;
  g.save();
  softShadow(g, t.dark, 8, 2);
  g.lineCap = 'round';
  g.lineWidth = prongW;
  // Zinken mit U-Bogen
  g.strokeStyle = steel(cx - gap / 2 - prongW, cx + gap / 2 + prongW);
  g.beginPath();
  g.moveTo(cx - gap / 2 - wob, prongTop);
  g.lineTo(cx - gap / 2, uY);
  g.arc(cx, uY, gap / 2, Math.PI, 0, true);
  g.lineTo(cx + gap / 2 + wob, prongTop);
  g.stroke();
  // Stiel
  g.strokeStyle = steel(cx - prongW * 0.5, cx + prongW * 0.5);
  g.lineWidth = prongW * 0.8;
  g.beginPath();
  g.moveTo(cx, uY + gap / 2);
  g.lineTo(cx, top + h);
  g.stroke();
  g.restore();
  const vib = Math.min(1, Math.abs(wob));
  if (vib > 0.01) {
    // Schwingen andeuten: helle Doppelkanten neben den Zinken
    g.save();
    g.strokeStyle = withAlpha(t.text, 0.18 * vib);
    g.lineWidth = 1.2;
    for (const sx of [-1, 1]) {
      for (const d of [prongW * 0.9, prongW * 1.4]) {
        g.beginPath();
        g.moveTo(cx + sx * (gap / 2 + d), prongTop + 4);
        g.lineTo(cx + sx * (gap / 2 + d * 0.6), prongTop + h * 0.3);
        g.stroke();
      }
    }
    g.restore();
  }
}

/** Lage im Foto „Tal mit Felswand“ (1600 × 900): Wiese beginnt bei y ≈ 760, Fels rechts oben. */
export const VALLEY = { ground: 760, rock: [1150, 120, 450, 520] as const };

/**
 * Hintergrund „Tal mit Felswand“ als Foto: so groß, dass es die Fläche füllt und
 * die Wiese des Fotos auf `ground` liegt (links bündig, Tal und Himmel sichtbar).
 * Unter dem Foto wird, falls nötig, Wiese ergänzt. Im Dunkelmodus ein Schleier.
 */
export function drawValleyPhoto(g: CanvasRenderingContext2D, t: ArtTheme, img: HTMLImageElement, x: number, y: number, w: number, h: number, ground: number): void {
  const k = Math.max(w / img.naturalWidth, (ground - y) / VALLEY.ground);
  const oy = ground - VALLEY.ground * k;
  g.drawImage(img, x, oy, img.naturalWidth * k, img.naturalHeight * k);
  const bottom = oy + img.naturalHeight * k;
  if (bottom < y + h) {
    const turf = g.createLinearGradient(0, bottom, 0, y + h);
    turf.addColorStop(0, t.dark ? '#3e5a2c' : '#7fae4e');
    turf.addColorStop(1, t.dark ? '#22382a' : '#5f8f3c');
    g.fillStyle = turf;
    g.fillRect(x, bottom - 1, w, y + h - bottom + 1);
  }
  g.fillStyle = withAlpha(t.bg, t.dark ? 0.45 : 0.12);
  g.fillRect(x, y, w, h);
}

/** Felswand mit Schichtung (oder Felsstruktur aus dem Foto) und Grasnarbe. `x` ist die Wandfläche, rechts bis `right`. */
export function drawCliff(g: CanvasRenderingContext2D, t: ArtTheme, x: number, ground: number, right: number, height: number, img: HTMLImageElement | null = null): void {
  const pts: [number, number][] = [
    [x + 4, ground],
    [x - 4, ground - height * 0.18],
    [x + 3, ground - height * 0.34],
    [x - 6, ground - height * 0.52],
    [x + 2, ground - height * 0.7],
    [x - 3, ground - height * 0.86],
    [x + 8, ground - height],
    [right, ground - height * 1.06],
    [right, ground],
  ];
  g.save();
  softShadow(g, t.dark, 16, 4);
  const rock = g.createLinearGradient(x, 0, right, 0);
  rock.addColorStop(0, t.dark ? '#8a7f72' : '#a79a8a');
  rock.addColorStop(0.25, t.dark ? '#71675c' : '#8d8070');
  rock.addColorStop(1, t.dark ? '#4f4840' : '#6c6155');
  g.fillStyle = rock;
  g.beginPath();
  pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  g.closePath();
  g.fill();
  g.restore();
  g.save();
  g.beginPath();
  pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  g.closePath();
  g.clip();
  if (img) {
    // Felsstruktur aus dem Foto, auf die Wand gespannt (Breite folgt der Wand, Höhe der Höhe)
    const [sx, sy, sw, sh] = VALLEY.rock;
    const top = ground - height * 1.08;
    const dw = Math.max(right - x + 12, (sw / sh) * (ground - top) * 0.6);
    // Abdunkeln ohne ctx.filter (Safari erst ab 18): drawImageDimmed
    drawImageDimmed(g, img, t.dark ? 0.72 : 1, sx, sy, sw, sh, x - 12, top, dw, ground - top + 2);
  }
  // Schichtung
  g.strokeStyle = withAlpha('#2d2620', t.dark ? 0.35 : 0.22);
  g.lineWidth = 1.5;
  for (let k = 1; k < 6 && !img; k++) {
    const yy = ground - (height * k) / 6;
    g.beginPath();
    g.moveTo(x - 10, yy + 3);
    g.bezierCurveTo(x + (right - x) * 0.3, yy - 4, x + (right - x) * 0.6, yy + 5, right, yy - 2);
    g.stroke();
  }
  // Licht auf der Wandfläche
  const lit = g.createLinearGradient(x - 8, 0, x + 18, 0);
  lit.addColorStop(0, 'rgba(255,255,255,0.28)');
  lit.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = lit;
  g.fillRect(x - 10, ground - height * 1.1, 30, height * 1.1);
  g.restore();
  // Grasnarbe oben (nur gezeichnet; das Foto bringt eigene Vegetation mit)
  if (img) return;
  g.save();
  g.strokeStyle = t.dark ? '#4f7a4a' : '#5f9a55';
  g.lineWidth = 5;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x + 8, ground - height);
  g.lineTo(right, ground - height * 1.06);
  g.stroke();
  g.restore();
}

/** Runde Stoppuhr mit Zeiger (eine Umdrehung = `full` Sekunden) und Digitalanzeige. */
export function drawStopwatch(g: CanvasRenderingContext2D, t: ArtTheme, cx: number, cy: number, r: number, sec: number, full: number, label: string, done: boolean, accent: string): void {
  g.save();
  // Krone und Drücker
  g.fillStyle = t.dark ? '#8e96a3' : '#a7afba';
  roundRect(g, cx - r * 0.14, cy - r * 1.28, r * 0.28, r * 0.22, 3);
  g.fill();
  roundRect(g, cx - r * 0.07, cy - r * 1.1, r * 0.14, r * 0.16, 2);
  g.fill();
  softShadow(g, t.dark, 10, 3);
  const rim = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  rim.addColorStop(0, '#d9dde3');
  rim.addColorStop(1, '#6f7783');
  g.fillStyle = rim;
  g.beginPath();
  g.arc(cx, cy, r, 0, TAU);
  g.fill();
  g.restore();
  g.save();
  g.fillStyle = t.dark ? '#1a212c' : '#fbfcfd';
  g.beginPath();
  g.arc(cx, cy, r * 0.86, 0, TAU);
  g.fill();
  // Skala
  g.strokeStyle = withAlpha(t.text, 0.55);
  for (let k = 0; k < 60; k++) {
    const a = (k / 60) * TAU - Math.PI / 2;
    const long = k % 5 === 0;
    g.lineWidth = long ? 1.6 : 0.8;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * r * (long ? 0.66 : 0.74), cy + Math.sin(a) * r * (long ? 0.66 : 0.74));
    g.lineTo(cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8);
    g.stroke();
  }
  // Zeiger
  const a = ((sec % full) / full) * TAU - Math.PI / 2;
  g.strokeStyle = accent;
  g.lineWidth = 2.2;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(cx - Math.cos(a) * r * 0.14, cy - Math.sin(a) * r * 0.14);
  g.lineTo(cx + Math.cos(a) * r * 0.72, cy + Math.sin(a) * r * 0.72);
  g.stroke();
  g.fillStyle = accent;
  g.beginPath();
  g.arc(cx, cy, 3, 0, TAU);
  g.fill();
  g.restore();
  // Digitalanzeige unter der Uhr
  g.save();
  g.font = `800 ${Math.round(Math.max(13, r * 0.42))}px ${t.font}`;
  g.textAlign = 'center';
  g.textBaseline = 'top';
  g.fillStyle = done ? accent : t.text;
  g.fillText(label, cx, cy + r + 6);
  g.restore();
}

/**
 * Monochord von oben: Holzbrett mit Schallloch, fester Steg bei `x0`,
 * verschiebbarer Steg bei `x1`, Saite weiter bis zum Stimmwirbel am rechten Ende.
 * `bh` ist die Brettbreite (Höhe im Bild). Die schwingende Saite zeichnet der Aufrufer.
 */
export function drawMonochord(g: CanvasRenderingContext2D, t: ArtTheme, x0: number, x1: number, xEnd: number, cy: number, bh: number, depth: number, photo?: HTMLImageElement | null): void {
  const left = x0 - 26;
  const right = xEnd + 34;
  const top = cy - bh / 2;
  monochordSide(g, t, left, right, top + bh, depth);
  if (photo) monochordPhoto(g, t, photo, left, right, top, bh);
  else monochordDrawn(g, t, x0, xEnd, cy, left, right, top, bh);
  monochordFittings(g, t, x0, x1, xEnd, cy, bh);
}

/** Seitenwand und Füße unter der Decke: macht aus dem Brett einen Holzkasten. */
function monochordSide(g: CanvasRenderingContext2D, t: ArtTheme, left: number, right: number, y: number, depth: number): void {
  g.save();
  softShadow(g, t.dark, 18, 8);
  g.fillStyle = t.dark ? '#3c2918' : '#6e4a27';
  for (const fx of [left + 18, right - 46]) {
    roundRect(g, fx, y + depth - 6, 28, 14, 4);
    g.fill();
  }
  const side = g.createLinearGradient(0, y, 0, y + depth);
  side.addColorStop(0, t.dark ? '#7a5533' : '#b9854c');
  side.addColorStop(0.25, t.dark ? '#64442a' : '#a06c39');
  side.addColorStop(1, t.dark ? '#46301d' : '#80552d');
  g.fillStyle = side;
  roundRect(g, left, y - 16, right - left, depth + 16, 10);
  g.fill();
  g.restore();
}

/**
 * Resonanzkasten als Foto (1024 × 512, Kasten x 23–1001, y 17–495, Schallloch um 358 | 250).
 * Unverzerrt in der Höhe des Bretts; links mit dem Schallloch und rechts das Ende im Foto-Maßstab,
 * dazwischen wird die (gleichmäßige) Holzfläche gestreckt.
 */
function monochordPhoto(g: CanvasRenderingContext2D, t: ArtTheme, photo: HTMLImageElement, left: number, right: number, top: number, bh: number): void {
  const k = bh / 478;
  const W = right - left;
  const leftPart = { x: 23, w: 497 }; // bis hinter das Schallloch
  const rightPart = { x: 900, w: 101 };
  // Schatten als Fläche unter dem Foto; im Dunkeln das helle Holz etwas abdunkeln
  g.save();
  softShadow(g, t.dark, 16, 5);
  g.fillStyle = t.dark ? '#6c4d2f' : '#cf9d63';
  roundRect(g, left + 4, top + 4, right - left - 8, bh - 8, 10);
  g.fill();
  g.restore();
  const b = t.dark ? 0.8 : 1;
  if (W <= (leftPart.w + rightPart.w) * k) {
    drawImageDimmed(g, photo, b, 23, 17, 978, 478, left, top, W, bh);
  } else {
    const lw = leftPart.w * k;
    const rw = rightPart.w * k;
    drawImageDimmed(g, photo, b, leftPart.x, 17, leftPart.w, 478, left, top, lw, bh);
    // Mitte und rechtes Ende je 1 px überlappend, damit keine Fugen entstehen
    drawImageDimmed(g, photo, b, leftPart.x + leftPart.w, 17, rightPart.x - leftPart.x - leftPart.w, 478, left + lw - 1, top, W - lw - rw + 2, bh);
    drawImageDimmed(g, photo, b, rightPart.x, 17, rightPart.w, 478, right - rw, top, rw, bh);
  }
}

function monochordDrawn(g: CanvasRenderingContext2D, t: ArtTheme, x0: number, xEnd: number, cy: number, left: number, right: number, top: number, bh: number): void {
  g.save();
  softShadow(g, t.dark, 16, 5);
  const wood = g.createLinearGradient(0, top, 0, top + bh);
  wood.addColorStop(0, t.dark ? '#a98154' : '#e2b47c');
  wood.addColorStop(0.5, t.dark ? '#8f6a43' : '#cf9d63');
  wood.addColorStop(1, t.dark ? '#6c4d2f' : '#a87843');
  g.fillStyle = wood;
  roundRect(g, left, top, right - left, bh, 10);
  g.fill();
  g.restore();
  g.save();
  roundRect(g, left, top, right - left, bh, 10);
  g.clip();
  // Maserung
  g.strokeStyle = withAlpha('#5a3a1c', t.dark ? 0.3 : 0.18);
  g.lineWidth = 1;
  for (let k = 1; k < 9; k++) {
    const yy = top + (bh * k) / 9;
    g.beginPath();
    g.moveTo(left, yy);
    g.bezierCurveTo(left + (right - left) * 0.3, yy - 3 + (k % 3), left + (right - left) * 0.65, yy + 3, right, yy - 1);
    g.stroke();
  }
  // Licht oben
  const lit = g.createLinearGradient(0, top, 0, top + bh * 0.3);
  lit.addColorStop(0, 'rgba(255,255,255,0.25)');
  lit.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = lit;
  g.fillRect(left, top, right - left, bh * 0.3);
  g.restore();
  g.save();
  // Schallloch mit Rosette
  const hx = x0 + (xEnd - x0) * 0.25;
  const hr = bh * 0.2;
  g.fillStyle = t.dark ? '#120c07' : '#2a1a0d';
  g.beginPath();
  g.arc(hx, cy, hr, 0, TAU);
  g.fill();
  g.strokeStyle = withAlpha('#3a2412', 0.6);
  g.lineWidth = 3;
  g.beginPath();
  g.arc(hx, cy, hr + 5, 0, TAU);
  g.stroke();
  g.restore();
}

/** Stege, ruhender Rest der Saite und Stimmwirbel (über Foto oder Zeichnung). */
function monochordFittings(g: CanvasRenderingContext2D, t: ArtTheme, x0: number, x1: number, xEnd: number, cy: number, bh: number): void {
  g.save();
  // Stege quer zur Saite
  for (const sx of [x0, x1]) {
    const gr = g.createLinearGradient(sx - 4, 0, sx + 4, 0);
    gr.addColorStop(0, t.dark ? '#e6dac4' : '#fbf3e3');
    gr.addColorStop(1, t.dark ? '#a89273' : '#c9b28e');
    softShadow(g, t.dark, 4, 1);
    g.fillStyle = gr;
    roundRect(g, sx - 4, cy - bh * 0.36, 8, bh * 0.72, 3);
    g.fill();
  }
  g.restore();
  g.save();
  // ruhender Rest der Saite bis zum Wirbel
  const px = xEnd + 18;
  g.strokeStyle = t.dark ? '#d5dae2' : '#59616d';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(x1, cy);
  g.lineTo(px, cy);
  g.stroke();
  // Stimmwirbel
  const pg = g.createRadialGradient(px - 3, cy - 3, 1, px, cy, 9);
  pg.addColorStop(0, '#f1f3f6');
  pg.addColorStop(1, '#6d747e');
  g.fillStyle = pg;
  g.beginPath();
  g.arc(px, cy, 8, 0, TAU);
  g.fill();
  g.fillStyle = t.dark ? '#c9ced6' : '#8a929d';
  roundRect(g, px - 3, cy + 6, 6, bh * 0.3, 3);
  g.fill();
  g.restore();
}

/**
 * Orgelpfeife (liegend): Metallrohr mit Zylinderschattierung, links der Fuß mit
 * Aufschnitt (Labium), rechts offen oder mit Deckel. Zeichnet nur das Rohr;
 * die Luftteilchen kommen danach.
 */
/**
 * Orgelpfeife als Foto (256×1024, stehend): Rohr x 79–176, Rand bzw. Deckel oben y 14–45,
 * Aufschnitt (Labium) bei y 757, Fuß (Kegel) y 790–1001. Liegend gezeichnet, Fuß links: Der
 * Aufschnitt sitzt bei x0, das Rohr wird auf die Länge L gestreckt, der Fuß in den Platz links gestaucht.
 */
function drawPipePhoto(g: CanvasRenderingContext2D, t: ArtTheme, img: HTMLImageElement, x0: number, x1: number, cy: number, tubeH: number, dpr: number): void {
  const kt = tubeH / 97;
  const footL = Math.min(46, tubeH * 0.7);
  const kf = footL / 244;
  const piece = (y0: number, y1: number, cx0: number, cw: number, left: number, right: number) => {
    const w = right - left;
    if (w < 0.5) return;
    g.drawImage(scaledSprite(img, cw * kt, w, dpr, { crop: { x: cx0, y: y0, w: cw, h: y1 - y0 } }), -(127.5 - cx0) * kt, -right, cw * kt, w);
  };
  g.save();
  softShadow(g, t.dark, 12, 4);
  g.translate(0, cy);
  g.rotate(Math.PI / 2);
  piece(745, 1001, 79, 97, x0 - 244 * kf, x0 + 12 * kf);
  piece(45, 745, 79, 97, x0 + 12 * kf - 0.5, x1);
  piece(14, 45, 74, 107, x1 - 0.5, x1 + 31 * kt);
  g.restore();
}

export function drawPipe(g: CanvasRenderingContext2D, t: ArtTheme, x0: number, x1: number, cy: number, tubeH: number, open: boolean, photo?: { img: HTMLImageElement; dpr: number }): void {
  if (photo) {
    drawPipePhoto(g, t, photo.img, x0, x1, cy, tubeH, photo.dpr);
    return;
  }
  const top = cy - tubeH / 2;
  g.save();
  // Fuß (Kegel) mit Windzufuhr
  const footL = Math.min(46, tubeH * 0.7);
  const fg = g.createLinearGradient(0, top, 0, top + tubeH);
  fg.addColorStop(0, '#7d858f');
  fg.addColorStop(0.35, '#e3e6ea');
  fg.addColorStop(1, '#5a616a');
  g.fillStyle = fg;
  g.beginPath();
  g.moveTo(x0, top);
  g.lineTo(x0 - footL, cy - 5);
  g.lineTo(x0 - footL, cy + 5);
  g.lineTo(x0, top + tubeH);
  g.closePath();
  g.fill();
  g.restore();
  // Rohr: halbdurchsichtiges Metall, damit die Luft innen sichtbar bleibt
  g.save();
  softShadow(g, t.dark, 12, 4);
  const body = g.createLinearGradient(0, top, 0, top + tubeH);
  body.addColorStop(0, withAlpha('#8c949e', 0.55));
  body.addColorStop(0.22, withAlpha('#eef1f4', 0.35));
  body.addColorStop(0.6, withAlpha('#b7bec7', 0.18));
  body.addColorStop(1, withAlpha('#5c636c', 0.5));
  g.fillStyle = body;
  roundRect(g, x0, top, x1 - x0, tubeH, 4);
  g.fill();
  g.restore();
  g.save();
  g.strokeStyle = t.dark ? '#aeb5bf' : '#6b737e';
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(x0, top);
  g.lineTo(x1, top);
  g.moveTo(x0, top + tubeH);
  g.lineTo(x1, top + tubeH);
  g.stroke();
  // Aufschnitt (Labium) oben am Fuß
  g.fillStyle = t.dark ? '#0f141b' : '#2a3038';
  roundRect(g, x0 + 2, top - 3, Math.min(18, tubeH * 0.3), 6, 2);
  g.fill();
  if (!open) {
    // Deckel (Hut) am rechten Ende
    const cg = g.createLinearGradient(x1, 0, x1 + 12, 0);
    cg.addColorStop(0, '#9aa2ac');
    cg.addColorStop(1, '#4f565f');
    g.fillStyle = cg;
    roundRect(g, x1 - 2, top - 5, 12, tubeH + 10, 3);
    g.fill();
  } else {
    // offene Mündung als Ellipse
    g.strokeStyle = t.dark ? '#c3c9d1' : '#7a828d';
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(x1, cy, 5, tubeH / 2, 0, 0, TAU);
    g.stroke();
  }
  g.restore();
}
