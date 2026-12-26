/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';
import { DRAWINGS, type Pen } from './drawings';

export const IMAGES = {
  // vorhandene Fotos der Simulation
  bulb: 'gluehlampe.webp',
  strip: 'steckdosenleiste.webp',
  sparrow: 'spatz.webp',
  stork: 'storch.webp',
  kite: 'drachen.webp',
  lineSky: 'himmel-leitung.webp',
  scrapyard: 'schrottplatz.webp',
  utilityRoom: 'waschkueche.webp',
  kettle: 'wasserkocher.webp',
  dryer: 'foehn.webp',
  toaster: 'toaster.webp',
  heater: 'heizluefter.webp',
  charger: 'ladegeraet.webp',
  led: 'led-lampe.webp',
  grip: 'person-greift.webp',
  stand: 'person-steht.webp',
  crane: 'kran.webp',
  liftMagnet: 'lasthebemagnet.webp',
  washer: 'waschmaschine.webp',
  key: 'schluessel.webp',
  copper: 'kupferblech.webp',
  beaker: 'becherglas.webp',
  // aus anderen Simulationen übernommen
  iron: 'buegeleisen.webp',
  motor: 'motor.webp',
  bell: 'klingel.webp',
  clip: 'bueroklammer.webp',
  battery: 'batterie.webp',
  carbattery: 'autobatterie.webp',
  supply: 'netzgeraet.webp',
  nickel: 'blech-nickel.webp',
  silver: 'blech-silber.webp',
  spoon: 'teeloeffel.webp',
  nail: 'nagel.webp',
  coil: 'kupferspule.webp',
  fridge: 'kuehlschrank.webp',
  mast: 'hochspannungsmast.webp',
  cable: 'kabel-kupfer.webp',
  torch: 'taschenlampe.webp',
  // Runde 179 (neu bestellt)
  fusebox: 'sicherungskasten.webp',
  breaker: 'leitungsschutzschalter.webp',
  rcd: 'fi-schalter.webp',
  cartridge: 'schmelzsicherung.webp',
  socket: 'steckdose.webp',
  earthplug: 'schutzkontaktstecker.webp',
  meter: 'stromzaehler.webp',
  door: 'tueroeffner.webp',
  tap: 'wasserhahn.webp',
  immersion: 'tauchsieder.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Fotos, die ihr Rechteck füllen (deckende Landschafts- und Raumbilder). */
const COVER: ReadonlySet<ImageKey> = new Set(['lineSky', 'scrapyard', 'utilityRoom', 'cable']);

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 4, 12).slice(0, 3) : [];
  const capH = capLines.length ? capLines.length * 15 + 4 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(20, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const fillIt = COVER.has(key);
    const pad = fillIt ? 0 : 8;
    const s = (fillIt ? Math.max : Math.min)((pic.w - pad) / img.naturalWidth, (pic.h - pad) / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
    if (th.dark) {
      g.fillStyle = withAlpha(th.bg, 0.22);
      g.fillRect(pic.x, pic.y, pic.w, pic.h);
    }
  } else withPen(v, pic, DRAWINGS[key]);
  g.restore();
  capLines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, pic.y + pic.h + 14 + k * 15, { size: 12, color: th.muted, align: 'center' }));
}

export interface Photo {
  key: ImageKey;
  caption?: string;
}

/** Fotos nebeneinander in `r`; bei zu wenig Platz entfällt die Reihe. Gibt die Zahl der Kacheln zurück. */
export function photos(v: View, r: Rect, list: readonly Photo[], maxH = 220): number {
  if (r.h < 56 || r.w < 90 || !list.length) return 0;
  const n = Math.min(list.length, Math.max(1, Math.floor((r.w + 8) / 118)));
  const tw = Math.min(300, (r.w - (n - 1) * 8) / n);
  const items = list.slice(0, n);
  const capH = Math.max(...items.map((p) => (p.caption ? Math.min(3, wrap(v, p.caption, tw - 4, 12).length) * 15 + 4 : 0)));
  const withCaption = r.h - capH >= 44;
  const h = Math.min(maxH + (withCaption ? capH : 0), r.h);
  const start = r.x + (r.w - n * tw - (n - 1) * 8) / 2;
  items.forEach((p, i) => drawTile(v, { x: start + i * (tw + 8), y: r.y + (r.h - h) / 2, w: tw, h }, p.key, withCaption ? p.caption : ''));
  return n;
}

/** Ersatzgrafiken zeichnen auf 160 × 120. */
export function withPen(v: View, r: Rect, f: (p: Pen) => void): void {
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
  g.lineWidth = 2;
  g.strokeStyle = withAlpha(th.text, 0.6);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  f({
    g,
    box: (x, y, w, h, rad = 3, c) => {
      roundRect(g, x, y, w, h, rad);
      paint(c);
    },
    disc: (x, y, rad, c) => {
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      paint(c);
    },
    path: (pts, c, close = false) => {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      if (close) g.closePath();
      paint(c);
    },
    fill: (i, a = 0.45) => withAlpha(th.series[i % th.series.length]!, a),
    grey: withAlpha(th.text, 0.14),
  });
  g.restore();
}
