/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, text, wrap, type Message, type View } from './common';
import { DRAWINGS, type Pen } from './drawings';

export const IMAGES = {
  // schon vorhandene Fotos der Versuche
  truck: 'lastwagen.webp',
  crate: 'holzkiste.webp',
  warehouse: 'lagerhalle.webp',
  cabin: 'aufzug-innen.webp',
  scales: 'personenwaage.webp',
  person: 'person-vorne.webp',
  cart: 'fahrbahnwagen.webp',
  pulley: 'umlenkrolle.webp',
  piece: 'massestueck.webp',
  gate: 'lichtschranke.webp',
  // aus anderen Simulationen übernommen
  countryside: 'landstrasse.webp',
  auto: 'auto.webp',
  schubkarre: 'schubkarre.webp',
  fussball: 'fussball.webp',
  fahrrad: 'fahrrad.webp',
  kraftmesser: 'kraftmesser.webp',
  eis: 'brett-eis.webp',
  apfel: 'apfel.webp',
  lampe: 'lampe.webp',
  zug: 'zug.webp',
  ballon: 'heissluftballon.webp',
  rollstuhl: 'rollstuhl.webp',
  station: 'raumstation.webp',
  // Runde 170 (neu bestellt)
  rollbrett: 'rollbrett.webp',
  rakete: 'modellrakete.webp',
  wagen: 'einkaufswagen.webp',
  gurt: 'sicherheitsgurt.webp',
  gedeck: 'gedeck.webp',
  puck: 'eishockeypuck.webp',
  boot: 'ruderboot.webp',
  gespann: 'traktor-anhaenger.webp',
  haltegriff: 'haltegriff.webp',
  start: 'startende-rakete.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Höhe, die eine Bildunterschrift bei der Breite `w` braucht. */
const captionHeight = (v: View, caption: string, w: number): number => (caption ? Math.min(3, wrap(v, caption, w - 4, 12).length) * 15 + 4 : 0);

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 4, 12).slice(0, 3) : [];
  const capH = capLines.length ? capLines.length * 15 + 4 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(20, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.07 : 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min((pic.w - 8) / img.naturalWidth, (pic.h - 8) / img.naturalHeight);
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
  /** Fertiger Text der Bildunterschrift. */
  caption?: string;
}

/** Fotos nebeneinander in `r`; bei zu wenig Platz entfällt die Reihe. Gibt die Zahl der Kacheln zurück. */
export function photos(v: View, r: Rect, list: readonly Photo[], maxH = 190): number {
  if (r.h < 52 || r.w < 90 || !list.length) return 0;
  const n = Math.min(list.length, Math.max(1, Math.floor((r.w + 8) / 130)));
  const tw = Math.min(280, (r.w - (n - 1) * 8) / n);
  const items = list.slice(0, n);
  const capH = Math.max(...items.map((p) => captionHeight(v, p.caption ?? '', tw)));
  const withCaption = r.h - capH >= 44;
  const h = Math.min(maxH + (withCaption ? capH : 0), r.h);
  const start = r.x + (r.w - n * tw - (n - 1) * 8) / 2;
  items.forEach((p, i) => drawTile(v, { x: start + i * (tw + 8), y: r.y, w: tw, h }, p.key, withCaption ? p.caption : ''));
  return n;
}

/** Fotos in bis zu zwei Reihen; füllt hohe Flächen aus. */
export function gallery(v: View, r: Rect, list: readonly Photo[], maxH = 190): void {
  const perRow = Math.max(1, Math.floor((r.w + 8) / 130));
  if (r.h >= 250 && list.length > 2 && perRow <= 3) {
    const h = (r.h - 8) / 2;
    const cut = Math.ceil(list.length / 2);
    photos(v, { x: r.x, y: r.y, w: r.w, h }, list.slice(0, cut), maxH);
    photos(v, { x: r.x, y: r.y + h + 8, w: r.w, h }, list.slice(cut), maxH);
  } else photos(v, r, list, maxH);
}

/** Meldung und darunter die Fotos zum Thema. */
export function foot(v: View, r: Rect, message: Message, keys: readonly ImageKey[]): void {
  const h = banner(v, r.x, r.y, r.w, message);
  gallery(
    v,
    { x: r.x, y: r.y + h + 6, w: r.w, h: r.h - h - 6 },
    keys.map((key) => ({ key, caption: v.tr(`ph_${key}`) })),
  );
}

/* ---------------- Ersatzgrafiken auf 160 × 120 ---------------- */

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
      pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
      if (close) g.closePath();
      paint(c);
    },
    fill: (i, a = 0.4) => withAlpha(th.series[i]!, th.dark ? Math.min(1, a + 0.1) : a),
    grey: withAlpha(th.text, 0.12),
  });
  g.restore();
}
