/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die
 * Zeichnung an seiner Stelle. Die Zeichnungen liegen auf einem Feld 160 × 120.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { panel, text, wrap, L, type Txt, type View } from './common';
import { DRAWINGS, type Pen, type Pts } from './drawings';

export const IMAGES = {
  petrischale: 'petrischale.webp',
  teich: 'teich.webp',
  fisch: 'fisch.webp',
  wald: 'wald.webp',
  wiese: 'wiese.webp',
  schneeflocke: 'schneeflocke.webp',
  muschel: 'muschelschale.webp',
  baumkrone: 'baumkrone.webp',
  blatt: 'blatt.webp',
  wolke: 'wolke.webp',
  strand: 'sandstrand.webp',
  berg: 'berg.webp',
  galaxie: 'galaxie-spirale.webp',
  lupe: 'lupe.webp',
  laptop: 'laptop.webp',
  wuerfel: 'wuerfel.webp',
  muenze: 'muenze-kopf.webp',
  regenwolke: 'regenwolke.webp',
  himmel: 'wolkenhimmel.webp',
  kompass: 'kompass.webp',
  thermometer: 'thermometer.webp',
  abakus: 'abakus.webp',
  notizblock: 'notizblock.webp',
  sonnenblume: 'sonnenblume.webp',
  schneeschuhhase: 'schneeschuhhase.webp',
  luchs: 'luchs.webp',
  fuchs: 'fuchs.webp',
  farn: 'farn.webp',
  felsenkueste: 'felsenkueste.webp',
  flussdelta: 'flussdelta.webp',
  blitz: 'blitz.webp',
  winterbaum: 'winterbaum.webp',
  koralle: 'koralle.webp',
  marienkaefer: 'marienkaefer.webp',
  hecht: 'hecht.webp',
  feldstation: 'feldstation.webp',
} as const;
export type ImageKey = keyof typeof IMAGES;

export const CAPTIONS: Record<ImageKey, Txt> = {
  petrischale: L('Bakterien wachsen, bis es eng wird', 'Bacteria grow until space runs out'),
  teich: L('Ein abgeschlossener Lebensraum', 'A closed habitat'),
  fisch: L('Forelle: Beute und Räuber', 'Trout: prey and predator'),
  wald: L('Lebensraum mit vielen Arten', 'A habitat with many species'),
  wiese: L('Futter für die Beute ist begrenzt', 'Food for the prey is limited'),
  schneeflocke: L('Muster in jeder Größe', 'Patterns at every scale'),
  muschel: L('Streifen beim Wachsen', 'Bands laid down while growing'),
  baumkrone: L('Krone aus vielen Zweigen', 'A crown of many twigs'),
  blatt: L('Adern verzweigen sich', 'Veins branch again and again'),
  wolke: L('Wolken haben zerklüftete Ränder', 'Clouds have ragged edges'),
  strand: L('Ein glatter Strand aus der Ferne', 'A smooth beach from afar'),
  berg: L('Zacken in vielen Größen', 'Jagged in many sizes'),
  galaxie: L('Spiralarme einer Galaxie', 'Spiral arms of a galaxy'),
  lupe: L('Genauer hinsehen', 'Look more closely'),
  laptop: L('Tausende Schritte am Rechner', 'Thousands of steps by computer'),
  wuerfel: L('Würfeln ist Zufall', 'Rolling dice is random'),
  muenze: L('Münzwurf ist Zufall', 'A coin toss is random'),
  regenwolke: L('Wetter ist empfindlich', 'Weather is sensitive'),
  himmel: L('Morgen noch so wie heute?', 'Tomorrow still like today?'),
  kompass: L('Richtung an jedem Punkt', 'A direction at every point'),
  thermometer: L('Kleine Messfehler', 'Small measuring errors'),
  abakus: L('Schritt für Schritt rechnen', 'Calculate step by step'),
  notizblock: L('Werte aufschreiben', 'Write down the values'),
  sonnenblume: L('Regel im Kleinen wiederholt', 'A rule repeated on a small scale'),
  schneeschuhhase: L('Schneeschuhhase (Beute)', 'Snowshoe hare (prey)'),
  luchs: L('Luchs (Räuber)', 'Lynx (predator)'),
  fuchs: L('Fuchs (Räuber)', 'Fox (predator)'),
  farn: L('Fiedern wie kleine Wedel', 'Leaflets like small fronds'),
  felsenkueste: L('Buchten in Buchten', 'Bays within bays'),
  flussdelta: L('Verzweigte Flussarme', 'Branching river arms'),
  blitz: L('Verzweigter Blitz', 'Branched lightning'),
  winterbaum: L('Äste teilen sich immer wieder', 'Branches keep splitting'),
  koralle: L('Verzweigte Koralle', 'Branching coral'),
  marienkaefer: L('Räuber und Beute im Kleinen', 'Predator and prey in miniature'),
  hecht: L('Raubfisch Hecht', 'The pike, a predatory fish'),
  feldstation: L('Messen für die Wettervorhersage', 'Measuring for the forecast'),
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
