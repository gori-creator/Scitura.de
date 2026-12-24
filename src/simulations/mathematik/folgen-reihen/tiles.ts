/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die
 * Zeichnung an seiner Stelle. Die Zeichnungen liegen auf einem Feld 160 × 120.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { panel, text, wrap, L, type Txt, type View } from './common';
import { DRAWINGS, type Pen, type Pts } from './drawings';

export const IMAGES = {
  sparschwein: 'sparschwein.webp',
  muenzen: 'muenzen.webp',
  fussball: 'fussball.webp',
  schneeflocke: 'schneeflocke.webp',
  seerose: 'seerose.webp',
  petrischale: 'petrischale.webp',
  bausteine: 'bausteine.webp',
  fliesen: 'fliesen.webp',
  treppe: 'treppe.webp',
  teller: 'tellerstapel.webp',
  matroschka: 'matroschka.webp',
  sanduhr: 'sanduhr.webp',
  sandkorn: 'sandkorn.webp',
  notizblock: 'notizblock.webp',
  laptop: 'laptop.webp',
  perlen: 'perlenkette.webp',
  buecher: 'buecherregal.webp',
  haus: 'haus.webp',
  fahrrad: 'fahrrad.webp',
  schokolade: 'schokolade.webp',
  kuchen: 'blechkuchen.webp',
  karten: 'spielkarten.webp',
  ziegel: 'ziegelpalette.webp',
  sonnenblume: 'sonnenblume.webp',
  hoelzer: 'streichhoelzer.webp',
  tische: 'tischreihe.webp',
  kino: 'kinosessel.webp',
  kegel: 'kegel-aufstellung.webp',
  reisbrett: 'schachbrett-reis.webp',
  kaninchen: 'kaninchen.webp',
  zapfen: 'tannenzapfen.webp',
  romanesco: 'romanesco.webp',
  flummi: 'flummi.webp',
  rechner: 'taschenrechner.webp',
  muenzglas: 'muenzglas.webp',
  bandmass: 'bandmass.webp',
} as const;
export type ImageKey = keyof typeof IMAGES;

export const CAPTIONS: Record<ImageKey, Txt> = {
  sparschwein: L('Jedes Jahr kommt etwas dazu', 'Something is added every year'),
  muenzen: L('Stapel aus Münzen', 'Stacks of coins'),
  fussball: L('Jeder Sprung ist niedriger', 'Each bounce is lower'),
  schneeflocke: L('Muster in jeder Größe', 'Patterns at every scale'),
  seerose: L('Blätter vermehren sich', 'Leaves multiply'),
  petrischale: L('Kolonien verdoppeln sich', 'Colonies double'),
  bausteine: L('Stein auf Stein', 'Block upon block'),
  fliesen: L('Fliesen im Quadrat', 'Tiles in a square'),
  treppe: L('Jede Stufe gleich hoch', 'Every step the same height'),
  teller: L('Teller für Teller dazu', 'One plate at a time'),
  matroschka: L('Jede Puppe kleiner', 'Each doll smaller'),
  sanduhr: L('Immer weniger bleibt oben', 'Less and less remains on top'),
  sandkorn: L('Winziges ε', 'A tiny ε'),
  notizblock: L('Glieder aufschreiben', 'Write down the terms'),
  laptop: L('Tabelle am Rechner', 'A table on the computer'),
  perlen: L('Perlen in fester Reihenfolge', 'Beads in a fixed order'),
  buecher: L('Bücher der Reihe nach', 'Books in order'),
  haus: L('Kredit für ein Haus', 'A loan for a house'),
  fahrrad: L('Größere Anschaffung', 'A larger purchase'),
  schokolade: L('Immer wieder die Hälfte', 'Half again and again'),
  kuchen: L('Ein Stück vom Rest', 'A piece of what is left'),
  karten: L('Karten stapeln', 'Stacking cards'),
  ziegel: L('Ziegel Schicht für Schicht', 'Bricks layer by layer'),
  sonnenblume: L('Spiralen mit Fibonacci-Zahlen', 'Spirals with Fibonacci numbers'),
  hoelzer: L('Quadrate aus Streichhölzern', 'Squares made of matches'),
  tische: L('Tische in einer Reihe', 'Tables in a row'),
  kino: L('Sitzreihen hintereinander', 'Rows of seats'),
  kegel: L('1 + 2 + 3 + 4 Kegel', '1 + 2 + 3 + 4 pins'),
  reisbrett: L('Reis auf dem Schachbrett', 'Rice on a chessboard'),
  kaninchen: L('Fibonaccis Kaninchen', 'Fibonacci’s rabbits'),
  zapfen: L('Spiralen am Zapfen', 'Spirals on a cone'),
  romanesco: L('Kleine Teile wie das Ganze', 'Small parts like the whole'),
  flummi: L('Flummi', 'A rubber ball'),
  rechner: L('Mit Zahlen nachrechnen', 'Check with numbers'),
  muenzglas: L('Erspartes im Glas', 'Savings in a jar'),
  bandmass: L('Weg messen', 'Measuring the distance'),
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
