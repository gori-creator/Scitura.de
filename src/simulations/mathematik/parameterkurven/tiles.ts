/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die
 * Zeichnung an seiner Stelle. Die Zeichnungen liegen auf einem Feld 160 × 120.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { panel, text, wrap, L, type Txt, type View } from './common';
import { DRAWINGS, withPen } from './drawings';

export const IMAGES = {
  rad: 'fahrradrad.webp',
  wagenrad: 'wagen-rad.webp',
  uhr: 'wanduhr.webp',
  windrad: 'windrad.webp',
  leuchtturm: 'leuchtturm.webp',
  kompass: 'kompass.webp',
  cd: 'cd.webp',
  oszi: 'oszilloskop.webp',
  basketball: 'basketball.webp',
  fussball: 'fussball.webp',
  turbine: 'turbinenrad.webp',
  sonnenblume: 'sonnenblume.webp',
  galaxie: 'galaxie-spirale.webp',
  stoppuhr: 'stoppuhr.webp',
  lautsprecher: 'lautsprecher.webp',
  stimmgabel: 'stimmgabel.webp',
  roboter: 'roboter.webp',
  ballon: 'heissluftballon.webp',
  satellit: 'gps-satellit.webp',
  sonne: 'sonne.webp',
  erde: 'erde.webp',
  zielscheibe: 'zielscheibe.webp',
  kugel: 'stosskugel.webp',
  geodreieck: 'geodreieck.webp',
  nautilus: 'nautilus.webp',
  brunnen: 'springbrunnen.webp',
  schablone: 'zeichenschablone.webp',
  getriebe: 'planetengetriebe.webp',
  zahnraeder: 'zahnraeder.webp',
  reflektor: 'speichenreflektor.webp',
  radar: 'radarschirm.webp',
  mikrofon: 'mikrofon.webp',
  tasse: 'tasse-lichtkurve.webp',
  bluete: 'bluete-vier.webp',
  schlauch: 'gartenschlauch.webp',
  sandpendel: 'sandpendel.webp',
} as const;
export type ImageKey = keyof typeof IMAGES;

export const CAPTIONS: Record<ImageKey, Txt> = {
  rad: L('Ein Punkt am Reifen: Zykloide', 'A point on the tyre: cycloid'),
  wagenrad: L('Rad rollt auf der Straße', 'Wheel rolling on the road'),
  uhr: L('Zeigerspitze: Kreis in der Zeit', 'Hand tip: a circle in time'),
  windrad: L('Blattspitze auf einem Kreis', 'Blade tip on a circle'),
  leuchtturm: L('Richtung als Winkel', 'Direction as an angle'),
  kompass: L('Richtung als Winkel', 'Direction as an angle'),
  cd: L('Punkt auf einer drehenden Scheibe', 'Point on a spinning disc'),
  oszi: L('Zwei Spannungen: Lissajous-Figur', 'Two voltages: Lissajous figure'),
  basketball: L('Flug eines Balls', 'Flight of a ball'),
  fussball: L('Schuss: Parabelbahn (ohne Luft)', 'Kick: parabolic path (no air)'),
  turbine: L('Schaufeln auf einem Kreis', 'Buckets on a circle'),
  sonnenblume: L('Kerne in Spiralen (näherungsweise)', 'Seeds in spirals (approximately)'),
  galaxie: L('Spiralarme (näherungsweise)', 'Spiral arms (approximately)'),
  stoppuhr: L('Der Parameter als Zeit', 'The parameter as time'),
  lautsprecher: L('Schwingung in eine Richtung', 'Oscillation along one direction'),
  stimmgabel: L('Schwingung: Sinus in der Zeit', 'Oscillation: sine in time'),
  roboter: L('Fährt eine Bahn x(t), y(t) ab', 'Follows a path x(t), y(t)'),
  ballon: L('Ort als Funktion der Zeit', 'Position as a function of time'),
  satellit: L('Umlaufbahn als Kurve', 'Orbit as a curve'),
  sonne: L('Mittelpunkt von Bahnen', 'Centre of orbits'),
  erde: L('Abstand und Winkel', 'Distance and angle'),
  zielscheibe: L('Ringe r = fest', 'Rings with fixed r'),
  kugel: L('Stoß: Bahn und Weite', 'Shot put: path and range'),
  geodreieck: L('Winkel messen', 'Measuring angles'),
  nautilus: L('Nautilus: fast logarithmische Spirale', 'Nautilus: nearly a logarithmic spiral'),
  brunnen: L('Wasserstrahlen: fast Parabeln', 'Water jets: nearly parabolas'),
  schablone: L('Zahnrad-Schablone zeichnet Rollkurven', 'Gear stencil draws roulettes'),
  getriebe: L('Zahnrad rollt innen in einem Ring', 'Gear rolling inside a ring'),
  zahnraeder: L('Räder greifen ineinander', 'Gears meshing'),
  reflektor: L('Reflektor am Rad: seine Bahn', 'Reflector on a wheel: its path'),
  radar: L('Radar: Abstand und Winkel', 'Radar: distance and angle'),
  mikrofon: L('Richtmikrofon: oft Nierenform', 'Microphone: often cardioid pattern'),
  tasse: L('Lichtkurve in der Tasse: herzähnlich', 'Light curve in a cup: heart-like'),
  bluete: L('Blätter rund um die Mitte', 'Petals around a centre'),
  schlauch: L('Aufgerollt: etwa gleiche Abstände', 'Coiled: roughly equal spacing'),
  sandpendel: L('Pendel zeichnet Schleifen in Sand', 'Pendulum drawing loops in sand'),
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
export function drawTile(v: View, r: Rect, key: ImageKey): void {
  if (r.h < 40 || r.w < 40) return;
  const lines = wrap(v, CAPTIONS[key][v.lang], r.w - 6, 12).slice(0, 3);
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
