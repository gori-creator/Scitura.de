/**
 * Gasbrenner (Bunsen- bzw. Teclubrenner) mit regelbarer Luftzufuhr.
 *
 * Die Luftzufuhr `air` (0 … 1) bestimmt die Flamme:
 * - 0 = Luftloch zu: leuchtende, gelbe, flackernde Flamme (unvollständige
 *   Verbrennung, Ruß glüht),
 * - 1 = Luftloch offen: nicht leuchtende, blaue, rauschende Flamme mit hellem
 *   Innenkegel; die heißeste Stelle liegt knapp über der Spitze des Innenkegels.
 *
 * Gezeichnet in Seitenansicht: Fuß, Gasschlauch-Stutzen, Luftregulierhülse mit
 * Loch, Brennerrohr. Rückgabe: Mündung des Rohrs, Spitze der Flamme und die
 * heißeste Stelle, damit Versuche Gefäße passend darüber setzen können.
 */
import { roundRect, withAlpha } from '../../draw';
import type { ChemTheme } from './atoms';
import { mixColor } from './colors';

export interface GasBurnerOptions {
  /** Mitte des Fußes unten */
  x: number;
  y: number;
  /** Höhe des Brenners ohne Flamme (px) */
  h: number;
  theme: ChemTheme;
  /** Luftzufuhr 0 (zu) … 1 (offen) */
  air?: number;
  /** Flammenhöhe in px (0 = aus) */
  flame?: number;
  /** Zeit in s für das Flackern */
  time?: number;
  /** Gasschlauch nach links (−1) oder rechts (1), 0 = ohne */
  hose?: -1 | 0 | 1;
  /**
   * Foto des Brenners (Vorderansicht, auf den Inhalt zugeschnitten, Rohrachse in der Bildmitte,
   * Mündung an der Oberkante, Schlauch nach links). Es wird `h` hoch gezeichnet; bei `hose: 1`
   * gespiegelt. Das Luftloch wird nach `air` darübergezeichnet (Lage der Hülse: `imageSleeve`).
   */
  image?: (CanvasImageSource & { width: number; height: number }) | null;
  /** Lage der Luftregulierhülse im Foto (Anteile der Höhe von oben), Standard [0,555; 0,68] */
  imageSleeve?: [number, number];
  /** halbe Rohrbreite im Foto als Anteil der Höhe, Standard 0,038 */
  imageTube?: number;
}

export interface GasBurnerGeometry {
  /** Mündung des Brennerrohrs (Mitte) */
  mouth: { x: number; y: number };
  /** Spitze der Flamme (y), bei aus = Mündung */
  flameTop: number;
  /** Heißeste Stelle der Flamme (y) */
  hottest: number;
  /** Halbe Breite des Rohrs */
  halfWidth: number;
}

/** Form der Flamme in Abhängigkeit von der Luftzufuhr: Höhe, Breite, Innenkegel (Anteile). */
export function burnerFlameShape(air: number): { height: number; width: number; cone: number; luminous: number } {
  const a = Math.max(0, Math.min(1, air));
  return {
    // leuchtende Flamme ist höher und breiter, die rauschende kürzer und schlank
    height: 1 - 0.28 * a,
    width: 0.42 - 0.14 * a,
    // Innenkegel wächst mit der Luft
    cone: 0.12 + 0.3 * a,
    // Anteil des gelben Leuchtens
    luminous: Math.pow(1 - a, 1.5),
  };
}

/** Temperatur (°C, Größenordnung) an der heißesten Stelle der Flamme. */
export function burnerFlameTemperature(air: number): number {
  const a = Math.max(0, Math.min(1, air));
  // leuchtende Flamme ≈ 1000 °C, rauschende Flamme ≈ 1500 °C
  return Math.round(1000 + 500 * a);
}

/** Zeichnet den Gasbrenner samt Flamme. */
export function drawGasBurner(g: CanvasRenderingContext2D, o: GasBurnerOptions): GasBurnerGeometry {
  const t = o.theme;
  const air = Math.max(0, Math.min(1, o.air ?? 1));
  const h = o.h;
  const tubeHW = Math.max(3, h * 0.075);
  const footW = h * 0.62;
  const footH = h * 0.12;
  const mouthY = o.y - h;
  const metal = t.dark ? '#9aa3ad' : '#8a939d';
  const metalDark = mixColor(metal, '#000000', 0.35);
  const metalLight = mixColor(metal, '#ffffff', 0.45);
  const edge = t.dark ? '#d4dae0' : '#4a525c';

  if (o.image) return drawPhotoBurner(g, o, air);
  g.save();
  // Gasschlauch
  if (o.hose) {
    const s = o.hose;
    const hy = o.y - footH - h * 0.1;
    g.strokeStyle = t.dark ? '#c0563a' : '#b5482c';
    g.lineWidth = Math.max(3, h * 0.07);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(o.x + s * tubeHW * 1.6, hy);
    g.bezierCurveTo(o.x + s * h * 0.45, hy, o.x + s * h * 0.5, o.y - 2, o.x + s * h * 0.95, o.y - 2);
    g.stroke();
    // Stutzen
    g.fillStyle = metalDark;
    g.fillRect(Math.min(o.x, o.x + s * tubeHW * 2.4), hy - h * 0.025, tubeHW * 2.4, h * 0.05);
  }
  // Fuß
  const fg = g.createLinearGradient(0, o.y - footH, 0, o.y);
  fg.addColorStop(0, metalLight);
  fg.addColorStop(1, metalDark);
  g.fillStyle = fg;
  g.beginPath();
  g.moveTo(o.x - footW / 2, o.y);
  g.lineTo(o.x - footW * 0.38, o.y - footH);
  g.lineTo(o.x + footW * 0.38, o.y - footH);
  g.lineTo(o.x + footW / 2, o.y);
  g.closePath();
  g.fill();
  g.strokeStyle = edge;
  g.lineWidth = 1;
  g.stroke();
  // Rohr mit Metallglanz
  const tg = g.createLinearGradient(o.x - tubeHW, 0, o.x + tubeHW, 0);
  tg.addColorStop(0, metalDark);
  tg.addColorStop(0.35, metalLight);
  tg.addColorStop(1, metalDark);
  g.fillStyle = tg;
  g.fillRect(o.x - tubeHW, mouthY, tubeHW * 2, h - footH);
  g.strokeRect(o.x - tubeHW, mouthY, tubeHW * 2, h - footH);
  // Luftregulierhülse mit Loch (Loch umso größer, je mehr Luft)
  const sleeveY = o.y - footH - h * 0.22;
  const sleeveH = h * 0.16;
  g.fillStyle = tg;
  roundRect(g, o.x - tubeHW * 1.35, sleeveY, tubeHW * 2.7, sleeveH, 2);
  g.fill();
  g.stroke();
  const holeH = sleeveH * 0.62 * (0.15 + 0.85 * air);
  g.fillStyle = t.dark ? '#111418' : '#22272e';
  roundRect(g, o.x - tubeHW * 0.55, sleeveY + (sleeveH - holeH) / 2, tubeHW * 1.1, Math.max(1, holeH), Math.min(3, holeH / 2));
  g.fill();
  g.restore();

  return drawBurnerFlame(g, o, air, mouthY, tubeHW);
}

/** Brenner als Foto; das Luftloch zeigt weiter die Luftzufuhr. */
function drawPhotoBurner(g: CanvasRenderingContext2D, o: GasBurnerOptions, air: number): GasBurnerGeometry {
  const img = o.image!;
  const h = o.h;
  const w = (h * img.width) / img.height;
  const mouthY = o.y - h;
  const tubeHW = Math.max(2.5, h * (o.imageTube ?? 0.038));
  g.save();
  if (o.hose === 1) {
    // nur das Foto spiegeln, das Luftloch danach wieder an der echten Stelle zeichnen
    g.save();
    g.translate(o.x, 0);
    g.scale(-1, 1);
    g.drawImage(img, -w / 2, mouthY, w, h);
    g.restore();
  } else g.drawImage(img, o.x - w / 2, mouthY, w, h);
  // Luftloch auf der Hülse: umso größer, je mehr Luft
  const [s0, s1] = o.imageSleeve ?? [0.555, 0.68];
  const sleeveY = mouthY + h * s0;
  const sleeveH = h * (s1 - s0);
  const holeH = sleeveH * 0.55 * (0.15 + 0.85 * air);
  g.fillStyle = '#22272e';
  roundRect(g, o.x - tubeHW * 0.6, sleeveY + (sleeveH - holeH) / 2, tubeHW * 1.2, Math.max(1, holeH), Math.min(3, holeH / 2));
  g.fill();
  g.restore();
  return drawBurnerFlame(g, o, air, mouthY, tubeHW);
}

/** Flamme über der Mündung; gibt die Geometrie für Gefäße darüber zurück. */
function drawBurnerFlame(g: CanvasRenderingContext2D, o: GasBurnerOptions, air: number, mouthY: number, tubeHW: number): GasBurnerGeometry {
  const t = o.theme;
  const flameH = Math.max(0, o.flame ?? 0);
  const shape = burnerFlameShape(air);
  const geo: GasBurnerGeometry = { mouth: { x: o.x, y: mouthY }, flameTop: mouthY, hottest: mouthY, halfWidth: tubeHW };
  if (flameH <= 0) return geo;
  const time = o.time ?? 0;
  const fh = flameH * shape.height * (1 + 0.05 * Math.sin(time * 13) * (0.4 + shape.luminous) + 0.03 * Math.sin(time * 21 + 2));
  const fw = Math.max(tubeHW * 2.2, flameH * shape.width);
  const sway = Math.sin(time * 6) * fw * 0.14 * shape.luminous;
  const flamePath = (hh: number, ww: number, sw: number) => {
    g.beginPath();
    g.moveTo(o.x - tubeHW * 0.95, mouthY);
    g.bezierCurveTo(o.x - ww * 0.6, mouthY - hh * 0.3, o.x + sw - ww * 0.22, mouthY - hh * 0.78, o.x + sw, mouthY - hh);
    g.bezierCurveTo(o.x + sw + ww * 0.22, mouthY - hh * 0.78, o.x + ww * 0.6, mouthY - hh * 0.3, o.x + tubeHW * 0.95, mouthY);
    g.closePath();
  };
  g.save();
  g.globalCompositeOperation = t.dark ? 'lighter' : 'source-over';
  // äußere Flamme: blau (Luft) bis gelb (ohne Luft)
  const blue = t.dark ? '#5aa9ff' : '#3a7be0';
  const yellow = '#ffc62e';
  // Mischfarben aus Blau und Gelb wirken grau: Außenflamme erst bei wenig Luft gelb
  const u = Math.max(0, Math.min(1, (shape.luminous - 0.25) / 0.5));
  const outerCol = mixColor(blue, yellow, u * u * (3 - 2 * u));
  const og = g.createLinearGradient(0, mouthY - fh, 0, mouthY);
  og.addColorStop(0, withAlpha(outerCol, 0.08));
  og.addColorStop(0.35, withAlpha(outerCol, 0.45 + 0.4 * shape.luminous));
  og.addColorStop(1, withAlpha(mixColor(outerCol, blue, 0.5), 0.75));
  g.fillStyle = og;
  flamePath(fh, fw, sway);
  g.fill();
  // leuchtender Kern (glühender Ruß) bei wenig Luft
  if (shape.luminous > 0.05) {
    const lg = g.createLinearGradient(0, mouthY - fh * 0.85, 0, mouthY);
    lg.addColorStop(0, withAlpha('#fff3b0', 0));
    lg.addColorStop(0.4, withAlpha('#ffe36e', 0.7 * shape.luminous));
    lg.addColorStop(1, withAlpha('#ff9a2e', 0.4 * shape.luminous));
    g.fillStyle = lg;
    flamePath(fh * 0.82, fw * 0.7, sway * 0.8);
    g.fill();
  }
  // Innenkegel (unverbranntes Gas-Luft-Gemisch)
  const coneH = fh * shape.cone;
  g.fillStyle = withAlpha(t.dark ? '#a9d4ff' : '#1f5fcf', 0.35 + 0.45 * (1 - shape.luminous));
  g.beginPath();
  g.moveTo(o.x - tubeHW * 0.9, mouthY);
  g.quadraticCurveTo(o.x - tubeHW * 0.7, mouthY - coneH * 0.7, o.x, mouthY - coneH);
  g.quadraticCurveTo(o.x + tubeHW * 0.7, mouthY - coneH * 0.7, o.x + tubeHW * 0.9, mouthY);
  g.closePath();
  g.fill();
  g.restore();
  geo.flameTop = mouthY - fh;
  geo.hottest = mouthY - Math.min(fh * 0.9, coneH + fh * 0.08);
  return geo;
}
