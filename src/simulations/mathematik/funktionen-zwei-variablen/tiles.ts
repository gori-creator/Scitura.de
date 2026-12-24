/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die
 * Zeichnung an seiner Stelle. Die Zeichnungen liegen auf einem Feld 160 × 120.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { panel, text, wrap, L, type Txt, type View } from './common';
import { DRAWINGS, type Pen, type Pts } from './drawings';

export const IMAGES = {
  berg: 'berg.webp',
  huegel: 'himmel-huegel.webp',
  kompass: 'kompass.webp',
  zelt: 'zelt.webp',
  dose: 'dose.webp',
  satellit: 'gps-satellit.webp',
  schuessel: 'satellitenschuessel.webp',
  messbecher: 'messbecher.webp',
  notizblock: 'notizblock.webp',
  laptop: 'laptop.webp',
  thermometer: 'thermometer.webp',
  lineal: 'lineal.webp',
  ballon: 'heissluftballon.webp',
  relief: 'reliefmodell.webp',
  pass: 'bergpass.webp',
  reitsattel: 'reitsattel.webp',
  terrassen: 'reisterrassen.webp',
  vulkan: 'vulkankegel.webp',
  halfpipe: 'halfpipe.webp',
  trichter: 'trichter.webp',
  duene: 'sandduene.webp',
  wanderschuhe: 'wanderschuhe.webp',
  pavillon: 'sattelpavillon.webp',
  schale: 'holzschale.webp',
} as const;
export type ImageKey = keyof typeof IMAGES;

export const CAPTIONS: Record<ImageKey, Txt> = {
  berg: L('Ein Berg: Höhe über jedem Ort', 'A mountain: a height above every point'),
  huegel: L('Sanfte Hügel', 'Gentle hills'),
  kompass: L('Die Richtung zählt', 'Direction matters'),
  zelt: L('Ebene Flächen haben überall gleiche Steigung', 'Flat faces have the same slope everywhere'),
  dose: L('Volumen hängt von Radius und Höhe ab', 'Volume depends on radius and height'),
  satellit: L('Ein Ort: zwei Koordinaten', 'A place: two coordinates'),
  schuessel: L('Ein Paraboloid als Antenne', 'A paraboloid as a dish'),
  messbecher: L('Messen mit kleinen Fehlern', 'Measuring with small errors'),
  notizblock: L('Werte notieren', 'Write down the values'),
  laptop: L('Flächen am Rechner drehen', 'Rotate surfaces on a computer'),
  thermometer: L('Temperatur hängt vom Ort ab', 'Temperature depends on the place'),
  lineal: L('Abstand messen', 'Measure the distance'),
  ballon: L('Höhe über der Karte', 'Height above the map'),
  relief: L('Schichten als Höhenlinien', 'Layers as contour lines'),
  pass: L('Ein Pass ist ein Sattelpunkt', 'A pass is a saddle point'),
  reitsattel: L('Daher der Name Sattel', 'Where the name saddle comes from'),
  terrassen: L('Terrassen folgen den Höhenlinien', 'Terraces follow contour lines'),
  vulkan: L('Rund um den Krater: Höhenlinien', 'Around the crater: contour lines'),
  halfpipe: L('Quer steil, längs eben', 'Steep across, level along'),
  trichter: L('Alles rollt zur tiefsten Stelle', 'Everything runs to the lowest point'),
  duene: L('Grat und Hang einer Düne', 'Ridge and slope of a dune'),
  wanderschuhe: L('Bergauf in Prozent', 'Uphill in per cent'),
  pavillon: L('Ein Dach als Sattelfläche', 'A roof shaped like a saddle'),
  schale: L('Tiefster Punkt der Schale', 'The lowest point of the bowl'),
};

export function drawPicture(v: View, r: Rect, key: ImageKey): void {
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min(r.w / img.naturalWidth, r.h / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    v.g.drawImage(img, r.x + (r.w - w) / 2, r.y + (r.h - h) / 2, w, h);
  } else withPen(v, r, DRAWINGS[key]);
}

/** Kachel mit Foto (oder Ersatzgrafik) und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption?: string): void {
  const cap = caption ?? CAPTIONS[key][v.lang];
  const lines = wrap(v, cap, r.w - 6, 12).slice(0, 3);
  const capH = lines.length * 15 + 4;
  const pic: Rect = { x: r.x + 4, y: r.y + 4, w: r.w - 8, h: Math.max(20, r.h - capH - 8) };
  panel(v, r, 0.035);
  v.g.save();
  roundRect(v.g, r.x, r.y, r.w, r.h, 10);
  v.g.strokeStyle = withAlpha(v.th.text, 0.18);
  v.g.lineWidth = 1;
  v.g.stroke();
  v.g.restore();
  drawPicture(v, pic, key);
  lines.forEach((ln, i) => text(v, ln, r.x + r.w / 2, r.y + r.h - capH + 12 + i * 15, { size: 12, color: v.th.muted, align: 'center' }));
}

/** Die beiden Kacheln einer Ansicht. */
export function drawTiles(v: View, slots: readonly [Rect, Rect], keys: readonly [ImageKey, ImageKey]): void {
  slots.forEach((s, i) => drawTile(v, s, keys[i]!));
}

/* ---------------- Zeichenwerkzeug ---------------- */
function withPen(v: View, r: Rect, f: (p: Pen) => void): void {
  const g = v.g;
  const th = v.th;
  const s = Math.min(r.w / 160, r.h / 120);
  const paint = (c?: string) => {
    if (c) {
      g.fillStyle = c;
      g.fill();
    }
    g.stroke();
  };
  g.save();
  g.translate(r.x + (r.w - 160 * s) / 2, r.y + (r.h - 120 * s) / 2);
  g.scale(s, s);
  g.lineWidth = 2.2;
  g.strokeStyle = withAlpha(th.text, 0.65);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  const path = (pts: Pts, c?: string, close = false) => {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    if (close) g.closePath();
    paint(c);
  };
  f({
    box: (x, y, w, h, rad = 3, c) => {
      roundRect(g, x, y, w, h, rad);
      paint(c);
    },
    disc: (x, y, rad, c) => {
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      paint(c);
    },
    oval: (x, y, rx, ry, c) => {
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      paint(c);
    },
    arc: (x, y, rad, a0, a1) => {
      g.beginPath();
      g.arc(x, y, rad, a0, a1);
      g.stroke();
    },
    path,
    line: (...pts) => path(pts),
    fill: (i, a = 0.45) => withAlpha(th.series[i]!, a),
    grey: withAlpha(th.text, 0.12),
  });
  g.restore();
}
