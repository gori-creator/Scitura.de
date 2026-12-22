/**
 * Fotokacheln (Alltagsgegenstände) mit gezeichneter Ersatzgrafik: Solange das
 * Foto fehlt oder lädt, steht die Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { L, text, wrap, type View } from './common';

export const IMAGES = {
  karten: 'spielkarten-faecher.webp',
  regal: 'buecherregal.webp',
  waage: 'balkenwaage.webp',
  blasen: 'seifenblasen.webp',
  kloetze: 'holzkloetze.webp',
  uhr: 'stoppuhr.webp',
  flagge: 'zielflagge.webp',
  pokal: 'pokal.webp',
  wetter: 'wetterstation.webp',
  preis: 'preisschild.webp',
  kiste: 'holzkiste.webp',
  rettung: 'krankenwagen.webp',
  arm: 'roboterarm.webp',
  klemm: 'klemmbrett.webp',
  figuren: 'spielfiguren-gleich.webp',
  leeresregal: 'regal-leer.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Seitenverhältnis (Breite : Höhe) der bestellten Fotos. */
export const RATIO: Record<ImageKey, number> = { karten: 4 / 3, regal: 2, waage: 1, blasen: 1, kloetze: 4 / 3, uhr: 1, flagge: 3 / 2, pokal: 1, wetter: 1, preis: 2.6, kiste: 1, rettung: 2.18, arm: 1, klemm: 4 / 3, figuren: 1, leeresregal: 1 };

/** Unterschriften; kleine Symbole (Waage, Stoppuhr, Flagge) stehen ohne. */
const CAPTIONS = {
  karten: L('Wie Spielkarten auf der Hand einsortieren', 'Like sorting cards in your hand'),
  regal: L('Wie Bücher nach Größe ordnen', 'Like ordering books by height'),
  blasen: L('Große Werte steigen wie Blasen auf', 'Large values rise like bubbles'),
  kloetze: L('Den kleinsten Klotz im Rest suchen', 'Find the smallest block in the rest'),
};

/** Bildfläche mit Foto (unverzerrt eingepasst) oder Ersatzgrafik; `frame` = mit Rahmen. */
export function drawPicture(v: View, key: ImageKey, r: Rect, frame = true): void {
  const g = v.g;
  const th = v.th;
  g.save();
  if (frame) {
    roundRect(g, r.x, r.y, r.w, r.h, 8);
    g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
    g.fill();
    g.strokeStyle = withAlpha(th.text, 0.2);
    g.lineWidth = 1;
    g.stroke();
    g.clip();
  }
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min(r.w / img.naturalWidth, r.h / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, r.x + (r.w - w) / 2, r.y + (r.h - h) / 2, w, h);
  } else {
    const s = Math.min(r.w / 160, r.h / 120);
    g.translate(r.x + (r.w - 160 * s) / 2, r.y + (r.h - 120 * s) / 2);
    g.scale(s, s);
    g.lineWidth = 3;
    g.lineJoin = 'round';
    g.strokeStyle = withAlpha(th.text, 0.65);
    DRAWINGS[key](v);
  }
  g.restore();
}

/** Kachel „Bild links, Unterschrift rechts“, linke obere Ecke (x, y), Bildhöhe `h`. */
export function drawSideTile(v: View, key: keyof typeof CAPTIONS, x: number, y: number, h: number, capW: number): void {
  const w = h * RATIO[key];
  drawPicture(v, key, { x, y, w, h });
  const lines = wrap(v, CAPTIONS[key][v.lang], capW, 12);
  const top = y + Math.max(0, (h - lines.length * 15) / 2);
  lines.forEach((ln, i) => text(v, ln, x + w + 8, top + i * 15, { size: 12, color: v.th.muted, base: 'top' }));
}

/** Kachel „Bild oben, Unterschrift darunter“; Bildbreite `w`. */
export function drawStackTile(v: View, key: keyof typeof CAPTIONS, x: number, y: number, w: number): void {
  const h = w / RATIO[key];
  drawPicture(v, key, { x, y, w, h });
  wrap(v, CAPTIONS[key][v.lang], w, 12).forEach((ln, i) => text(v, ln, x + w / 2, y + h + 5 + i * 15, { size: 12, color: v.th.muted, align: 'center', base: 'top' }));
}

/* ------------------------------------------------------------------ */
/* Ersatzgrafiken auf 160 × 120                                        */
/* ------------------------------------------------------------------ */

function box(v: View, x: number, y: number, w: number, h: number, rad: number, fill: string): void {
  roundRect(v.g, x, y, w, h, rad);
  v.g.fillStyle = fill;
  v.g.fill();
  v.g.stroke();
}

function disc(v: View, x: number, y: number, r: number, fill: string): void {
  v.g.beginPath();
  v.g.arc(x, y, r, 0, Math.PI * 2);
  v.g.fillStyle = fill;
  v.g.fill();
  v.g.stroke();
}

function path(v: View, pts: readonly (readonly [number, number])[]): void {
  v.g.beginPath();
  pts.forEach(([x, y], i) => (i ? v.g.lineTo(x, y) : v.g.moveTo(x, y)));
  v.g.stroke();
}

const soft = (v: View, i: number, a = 0.4): string => withAlpha(v.th.series[i]!, a);
const grey = (v: View): string => withAlpha(v.th.text, 0.14);

const DRAWINGS: Record<ImageKey, (v: View) => void> = {
  // Fächer aus fünf Kartenrücken
  karten: (v) => {
    for (let i = 0; i < 5; i++) {
      v.g.save();
      v.g.translate(80, 132);
      v.g.rotate(((i - 2) * Math.PI) / 10);
      box(v, -22, -118, 44, 72, 5, v.th.bg);
      box(v, -16, -112, 32, 60, 3, soft(v, 0, 0.55));
      v.g.restore();
    }
  },
  // Regal mit unterschiedlich hohen Rechtecken
  regal: (v) => {
    [62, 38, 78, 50, 88, 44, 70, 56].forEach((h, i) => box(v, 12 + i * 17, 100 - h, 15, h, 2, soft(v, [0, 1, 2, 3][i % 4]!, 0.5)));
    box(v, 4, 100, 152, 8, 1, grey(v));
  },
  // Balkenwaage
  waage: (v) => {
    path(v, [
      [80, 20],
      [80, 98],
    ]);
    path(v, [
      [24, 30],
      [136, 30],
    ]);
    for (const x of [30, 130]) {
      path(v, [
        [x - 22, 70],
        [x, 30],
        [x + 22, 70],
      ]);
      box(v, x - 24, 70, 48, 8, 4, soft(v, 3, 0.6));
    }
    box(v, 52, 98, 56, 10, 3, grey(v));
    disc(v, 80, 20, 6, soft(v, 3, 0.6));
  },
  // Kreise unterschiedlicher Größe
  blasen: (v) => {
    for (const [x, y, r] of [
      [92, 36, 30],
      [46, 62, 20],
      [106, 88, 17],
      [66, 100, 11],
      [132, 62, 9],
    ] as const)
      disc(v, x, y, r, soft(v, 0, 0.22));
  },
  // Klötze unterschiedlicher Höhe
  kloetze: (v) => {
    [50, 86, 34, 68, 100, 58].forEach((h, i) => box(v, 11 + i * 23, 110 - h, 20, h, 2, soft(v, 3, 0.45)));
  },
  // Stoppuhr: Kreis, Krone, Zeiger
  uhr: (v) => {
    box(v, 70, 2, 20, 14, 3, grey(v));
    disc(v, 80, 66, 50, soft(v, 0, 0.25));
    path(v, [
      [80, 66],
      [80, 28],
    ]);
    path(v, [
      [80, 66],
      [106, 78],
    ]);
  },
  // karierte Flagge
  flagge: (v) => {
    path(v, [
      [22, 8],
      [22, 114],
    ]);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) box(v, 24 + i * 26, 12 + j * 19, 26, 19, 0, (i + j) % 2 ? v.th.bg : withAlpha(v.th.text, 0.8));
  },
  pokal: (v) => {
    path(v, [[48, 26], [30, 30], [34, 54], [54, 58]]);
    path(v, [[112, 26], [130, 30], [126, 54], [106, 58]]);
    box(v, 50, 14, 60, 54, 20, soft(v, 3, 0.7));
    box(v, 74, 68, 12, 24, 1, soft(v, 3, 0.7));
    box(v, 54, 92, 52, 14, 3, grey(v));
  },
  // Mast mit Windmesser und Messkasten
  wetter: (v) => {
    path(v, [[80, 20], [80, 114]]);
    path(v, [[50, 20], [110, 20]]);
    for (const x of [48, 80, 112]) disc(v, x, 20, 9, soft(v, 0, 0.5));
    box(v, 56, 50, 48, 38, 4, v.th.bg);
    for (let i = 0; i < 4; i++) box(v, 60, 54 + i * 8, 40, 5, 1, soft(v, 0, 0.25));
  },
  preis: (v) => {
    v.g.beginPath();
    v.g.moveTo(20, 60);
    v.g.lineTo(54, 24);
    v.g.lineTo(142, 24);
    v.g.lineTo(142, 96);
    v.g.lineTo(54, 96);
    v.g.closePath();
    v.g.fillStyle = soft(v, 3, 0.5);
    v.g.fill();
    v.g.stroke();
    disc(v, 50, 60, 7, v.th.bg);
  },
  kiste: (v) => {
    box(v, 28, 14, 104, 94, 3, soft(v, 3, 0.4));
    box(v, 28, 14, 104, 16, 2, soft(v, 3, 0.6));
    box(v, 28, 92, 104, 16, 2, soft(v, 3, 0.6));
    path(v, [[32, 90], [128, 32]]);
  },
  rettung: (v) => {
    box(v, 12, 34, 92, 56, 5, v.th.bg);
    box(v, 104, 50, 42, 40, 6, v.th.bg);
    box(v, 112, 56, 24, 16, 2, soft(v, 0, 0.45));
    box(v, 50, 42, 10, 30, 1, soft(v, 1, 0.8));
    box(v, 40, 52, 30, 10, 1, soft(v, 1, 0.8));
    box(v, 84, 24, 16, 10, 3, soft(v, 0, 0.8));
    for (const x of [38, 122]) disc(v, x, 92, 12, withAlpha(v.th.text, 0.6));
  },
  // Gelenkarm mit Greifer
  arm: (v) => {
    box(v, 26, 98, 60, 14, 3, grey(v));
    v.g.save();
    v.g.lineWidth = 13;
    path(v, [[56, 96], [48, 46], [104, 24], [122, 58]]);
    v.g.restore();
    for (const [x, y] of [[56, 94], [48, 46], [104, 24]] as const) disc(v, x, y, 9, soft(v, 3, 0.8));
    path(v, [[112, 78], [112, 62], [132, 62], [132, 78]]);
  },
  klemm: (v) => {
    box(v, 40, 12, 80, 102, 5, soft(v, 3, 0.4));
    box(v, 48, 24, 64, 82, 2, v.th.bg);
    box(v, 64, 6, 32, 14, 4, grey(v));
    for (let i = 0; i < 5; i++) path(v, [[56, 38 + i * 14], [104, 38 + i * 14]]);
  },
  // Zwei gleiche Spielfiguren hintereinander, dahinter eine andere
  figuren: (v) => {
    for (const [x, c] of [[40, 0], [80, 0], [122, 3]] as const) {
      box(v, x - 14, 96, 28, 10, 3, soft(v, c, 0.6));
      v.g.beginPath();
      v.g.moveTo(x - 11, 96);
      v.g.lineTo(x - 4, 50);
      v.g.lineTo(x + 4, 50);
      v.g.lineTo(x + 11, 96);
      v.g.closePath();
      v.g.fillStyle = soft(v, c, 0.6);
      v.g.fill();
      v.g.stroke();
      disc(v, x, 42, 12, soft(v, c, 0.6));
    }
  },
  leeresregal: (v) => {
    box(v, 16, 14, 128, 94, 2, grey(v));
    for (const y of [20, 50, 80]) box(v, 22, y, 116, 24, 1, v.th.bg);
  },
};
