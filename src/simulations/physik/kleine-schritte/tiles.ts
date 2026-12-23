/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die
 * Zeichnung an seiner Stelle. Die Zeichnungen liegen auf einem Feld 160 × 120.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { panel, text, wrap, L, type Txt, type View } from './common';

export const IMAGES = {
  fallschirmspringer: 'fallschirmspringer.webp',
  fallschirm: 'fallschirm-offen.webp',
  regentropfen: 'regentropfen.webp',
  golfball: 'golfball.webp',
  kaffeefilter: 'kaffeefilter.webp',
  taschenrechner: 'taschenrechner.webp',
  notizblock: 'notizblock.webp',
  windkanal: 'windkanal.webp',
  bremsscheibe: 'bremsscheibe.webp',
  rakete: 'modellrakete.webp',
  fussballtor: 'fussballtor.webp',
  wetterballon: 'wetterballon.webp',
  fussball: 'fussball.webp',
  stosskugel: 'stosskugel.webp',
  tischtennisball: 'tischtennisball.webp',
  zielscheibe: 'zielscheibe.webp',
  stahlkugel: 'stahlkugel.webp',
  vogelfeder: 'vogelfeder.webp',
  fallroehre: 'fallroehre.webp',
  gewicht: 'gewicht.webp',
  stativ: 'stativ.webp',
  kondensator: 'kondensator.webp',
  widerstand: 'widerstand.webp',
  teebecher: 'teebecher.webp',
  thermoskanne: 'thermoskanne.webp',
  laptop: 'laptop.webp',
  thermometer: 'thermometer.webp',
  stoppuhr: 'stoppuhr.webp',
  regenwolke: 'regenwolke.webp',
  heissluftballon: 'heissluftballon.webp',
  auto: 'auto.webp',
  fahrrad: 'fahrrad.webp',
  flugzeug: 'flugzeug.webp',
  sanduhr: 'sanduhr.webp',
  wanduhr: 'wanduhr.webp',
} as const;
export type ImageKey = keyof typeof IMAGES;

export const CAPTIONS: Record<ImageKey, Txt> = {
  fallschirmspringer: L('Springer in Bauchlage', 'Skydiver, belly down'),
  fallschirm: L('Geöffneter Schirm', 'Open parachute'),
  regentropfen: L('Regentropfen', 'Raindrop'),
  golfball: L('Golfball', 'Golf ball'),
  kaffeefilter: L('Kaffeefilter fallen langsam', 'Coffee filters fall slowly'),
  taschenrechner: L('Schritt für Schritt rechnen', 'Computing step by step'),
  notizblock: L('Tabelle von Hand', 'Table by hand'),
  windkanal: L('Windkanal misst c_w', 'Wind tunnel measures c_d'),
  bremsscheibe: L('Bremskraft am Rad', 'Braking force at the wheel'),
  rakete: L('Modellrakete', 'Model rocket'),
  fussballtor: L('Flugbahn zum Tor', 'Path to the goal'),
  wetterballon: L('Wettermessung', 'Weather measurement'),
  fussball: L('Fußball', 'Football'),
  stosskugel: L('Stoßkugel, 7,26 kg', 'Shot, 7.26 kg'),
  tischtennisball: L('Tischtennisball', 'Table tennis ball'),
  zielscheibe: L('Ziel treffen', 'Hitting a target'),
  stahlkugel: L('Stahlkugel', 'Steel ball'),
  vogelfeder: L('Feder: viel Luftwiderstand', 'Feather: much drag'),
  fallroehre: L('Fallröhre ohne Luft', 'Vacuum drop tube'),
  gewicht: L('Masse an der Feder', 'Mass on a spring'),
  stativ: L('Stativ', 'Stand'),
  kondensator: L('Kondensator', 'Capacitor'),
  widerstand: L('Widerstand', 'Resistor'),
  teebecher: L('Heißer Tee kühlt ab', 'Hot tea cools down'),
  thermoskanne: L('Thermoskanne: kleines k', 'Thermos: small k'),
  laptop: L('Tabelle am Rechner', 'Spreadsheet on a computer'),
  thermometer: L('Messwerte', 'Readings'),
  stoppuhr: L('Zeitschritt Δt', 'Time step Δt'),
  regenwolke: L('Wettermodelle rechnen so', 'Weather models do this'),
  heissluftballon: L('Luft und Kräfte', 'Air and forces'),
  auto: L('Bremsweg', 'Braking distance'),
  fahrrad: L('Rollen mit Widerstand', 'Rolling with drag'),
  flugzeug: L('Flugbahnen berechnen', 'Computing flight paths'),
  sanduhr: L('Zeit in Stücke teilen', 'Cutting time into pieces'),
  wanduhr: L('Uhr tickt in Schritten', 'A clock ticks in steps'),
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
type Pts = readonly (readonly [number, number])[];
interface Pen {
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  oval: (x: number, y: number, rx: number, ry: number, f?: string) => void;
  path: (pts: Pts, f?: string, close?: boolean) => void;
  line: (...pts: [number, number][]) => void;
  fill: (i: number, a?: number) => string;
  grey: string;
}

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
    path,
    line: (...pts) => path(pts),
    fill: (i, a = 0.45) => withAlpha(th.series[i]!, a),
    grey: withAlpha(th.text, 0.12),
  });
  g.restore();
}

const n = (k: number, f: (i: number) => void): void => {
  for (let i = 0; i < k; i++) f(i);
};
/** Ball mit Flecken in der Mitte. */
const ball = (p: Pen, r: number, color: string, spots: boolean) => {
  p.disc(80, 60, r, color);
  if (spots) {
    p.disc(80, 60, r * 0.25, p.grey);
    n(5, (i) => p.disc(80 + r * 0.66 * Math.cos(i * 1.256), 60 + r * 0.66 * Math.sin(i * 1.256), r * 0.14, p.grey));
  } else p.oval(80 - r * 0.3, 60 - r * 0.35, r * 0.2, r * 0.12, p.grey);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  // Kein Strichmännchen: Körper als Anzug mit Armen und Beinen als Flächen
  fallschirmspringer: (p) => {
    p.path([[40, 40], [60, 52], [100, 52], [122, 40], [130, 50], [106, 68], [112, 96], [96, 100], [82, 76], [68, 100], [52, 96], [56, 68], [32, 50]], p.fill(1, 0.6), true);
    p.disc(80, 40, 12, p.fill(3, 0.8));
    p.box(68, 52, 24, 20, 8, p.fill(0, 0.6));
  },
  fallschirm: (p) => {
    p.path([[16, 52], [34, 22], [80, 10], [126, 22], [144, 52], [112, 44], [80, 50], [48, 44]], p.fill(1, 0.6), true);
    p.line([16, 52], [76, 92]);
    p.line([48, 44], [78, 92]);
    p.line([112, 44], [82, 92]);
    p.line([144, 52], [84, 92]);
    p.box(68, 90, 24, 18, 8, p.fill(0, 0.6));
  },
  regentropfen: (p) => {
    p.path([[80, 14], [104, 58], [110, 78], [98, 98], [80, 104], [62, 98], [50, 78], [56, 58]], p.fill(0, 0.5), true);
    p.oval(68, 76, 6, 12, p.grey);
  },
  golfball: (p) => {
    ball(p, 40, p.grey, false);
    n(12, (i) => p.disc(58 + (i % 4) * 14, 46 + Math.floor(i / 4) * 14, 2.5));
    p.line([80, 100], [80, 112]);
  },
  kaffeefilter: (p) => {
    n(3, (i) => p.path([[40, 30 + i * 14], [120, 30 + i * 14], [104, 82 + i * 8], [56, 82 + i * 8]], p.fill(3, 0.15), true));
  },
  taschenrechner: (p) => {
    p.box(48, 8, 64, 104, 8, p.grey);
    p.box(56, 18, 48, 22, 3, p.fill(2, 0.3));
    n(12, (i) => p.box(56 + (i % 3) * 17, 48 + Math.floor(i / 3) * 15, 12, 10, 2, p.fill(0, 0.4)));
  },
  notizblock: (p) => {
    p.box(36, 14, 82, 94, 4, p.grey);
    n(6, (i) => p.line([44, 30 + i * 13], [110, 30 + i * 13]));
    p.line([66, 22], [66, 102]);
    p.path([[118, 96], [140, 34], [148, 38], [126, 100], [116, 106]], p.fill(3), true);
  },
  windkanal: (p) => {
    p.box(8, 28, 144, 64, 10, p.grey);
    n(4, (i) => p.path([[16, 40 + i * 13], [60, 40 + i * 13], [82, 34 + i * 17], [144, 40 + i * 13]]));
    p.oval(78, 60, 18, 10, p.fill(1, 0.7));
  },
  bremsscheibe: (p) => {
    p.disc(74, 62, 46, p.grey);
    p.disc(74, 62, 16, p.fill(0, 0.3));
    n(6, (i) => p.disc(74 + 30 * Math.cos(i * 1.047), 62 + 30 * Math.sin(i * 1.047), 4));
    p.box(100, 28, 30, 40, 8, p.fill(1, 0.7));
  },
  rakete: (p) => {
    p.path([[80, 8], [94, 32], [94, 84], [66, 84], [66, 32]], p.fill(3, 0.4), true);
    p.path([[66, 64], [46, 96], [66, 84]], p.fill(1, 0.7), true);
    p.path([[94, 64], [114, 96], [94, 84]], p.fill(1, 0.7), true);
    p.path([[70, 88], [80, 112], [90, 88]], p.fill(3, 0.8), true);
    p.disc(80, 46, 7, p.fill(0));
  },
  fussballtor: (p) => {
    p.path([[18, 98], [18, 28], [142, 28], [142, 98]]);
    n(9, (i) => p.line([30 + i * 13, 30], [30 + i * 13, 96]));
    n(5, (i) => p.line([20, 42 + i * 13], [140, 42 + i * 13]));
    p.line([8, 100], [152, 100]);
  },
  wetterballon: (p) => {
    p.oval(80, 42, 30, 34, p.grey);
    p.line([80, 76], [80, 96]);
    p.box(68, 94, 24, 16, 3, p.fill(3));
  },
  fussball: (p) => ball(p, 40, p.grey, true),
  stosskugel: (p) => ball(p, 34, p.fill(4, 0.5), false),
  tischtennisball: (p) => ball(p, 22, p.fill(3, 0.2), false),
  zielscheibe: (p) => {
    p.disc(80, 54, 42, p.grey);
    p.disc(80, 54, 28, p.fill(1, 0.6));
    p.disc(80, 54, 14, p.grey);
    p.disc(80, 54, 5, p.fill(1, 0.9));
    p.line([80, 96], [80, 114]);
  },
  stahlkugel: (p) => ball(p, 34, p.fill(0, 0.35), false),
  vogelfeder: (p) => {
    p.path([[24, 96], [50, 60], [90, 30], [136, 20], [120, 56], [86, 82], [50, 90]], p.grey, true);
    p.line([20, 100], [128, 28]);
  },
  fallroehre: (p) => {
    p.box(62, 6, 36, 108, 16, p.fill(0, 0.15));
    p.box(58, 4, 44, 10, 3, p.grey);
    p.box(58, 106, 44, 10, 3, p.grey);
    p.disc(74, 48, 6, p.fill(4, 0.7));
    p.path([[84, 52], [92, 36], [90, 54]], p.grey, true);
  },
  gewicht: (p) => {
    p.disc(80, 20, 9);
    p.box(62, 30, 36, 80, 6, p.fill(3, 0.6));
  },
  stativ: (p) => {
    p.box(40, 100, 80, 12, 3, p.grey);
    p.line([60, 100], [60, 12]);
    p.line([60, 22], [118, 22]);
    p.line([108, 22], [108, 40]);
  },
  kondensator: (p) => {
    p.box(56, 14, 48, 70, 12, p.fill(0, 0.6));
    p.line([68, 84], [68, 112]);
    p.line([92, 84], [92, 112]);
  },
  widerstand: (p) => {
    p.line([8, 60], [40, 60]);
    p.line([120, 60], [152, 60]);
    p.box(40, 44, 80, 32, 14, p.fill(3, 0.3));
    n(3, (i) => p.box(58 + i * 18, 45, 7, 30, 1, p.fill(i, 0.8)));
  },
  teebecher: (p) => {
    p.box(46, 46, 62, 62, 10, p.fill(1, 0.3));
    p.oval(77, 48, 31, 7, p.fill(3));
    p.path([[108, 58], [128, 62], [128, 86], [108, 92]]);
    n(3, (i) => p.path([[62 + i * 16, 36], [68 + i * 16, 26], [60 + i * 16, 16], [66 + i * 16, 8]]));
  },
  thermoskanne: (p) => {
    p.box(58, 24, 44, 88, 14, p.fill(2, 0.5));
    p.box(64, 8, 32, 16, 4, p.grey);
  },
  laptop: (p) => {
    p.box(36, 18, 88, 60, 5, p.grey);
    n(4, (i) => p.line([44, 30 + i * 12], [116, 30 + i * 12]));
    p.line([76, 24], [76, 74]);
    p.path([[24, 100], [36, 80], [124, 80], [136, 100]], p.fill(0, 0.3), true);
  },
  thermometer: (p) => {
    p.box(72, 8, 16, 84, 8, p.grey);
    p.disc(80, 98, 15, p.fill(1, 0.8));
    p.box(76, 46, 8, 46, 3, p.fill(1, 0.8));
  },
  stoppuhr: (p) => {
    p.box(72, 6, 16, 12, 3, p.grey);
    p.disc(80, 66, 44, p.grey);
    p.line([80, 66], [80, 34]);
    p.line([80, 66], [104, 76]);
  },
  regenwolke: (p) => {
    p.disc(58, 52, 20, p.fill(0, 0.25));
    p.disc(104, 52, 20, p.fill(0, 0.25));
    p.disc(80, 40, 28, p.fill(0, 0.25));
    n(3, (i) => p.line([60 + i * 20, 82], [52 + i * 20, 104]));
  },
  heissluftballon: (p) => {
    p.path([[80, 8], [118, 28], [118, 56], [92, 82], [68, 82], [42, 56], [42, 28]], p.fill(1, 0.5), true);
    p.line([68, 82], [70, 96]);
    p.line([92, 82], [90, 96]);
    p.box(68, 96, 24, 18, 3, p.fill(3, 0.8));
  },
  auto: (p) => {
    p.path([[14, 82], [20, 60], [48, 56], [66, 34], [112, 36], [134, 58], [148, 62], [148, 82]], p.fill(0, 0.5), true);
    p.disc(46, 84, 14, p.grey);
    p.disc(116, 84, 14, p.grey);
  },
  fahrrad: (p) => {
    p.disc(44, 80, 26);
    p.disc(116, 80, 26);
    p.path([[44, 80], [64, 42], [102, 42], [80, 80], [44, 80]]);
    p.line([80, 80], [60, 32]);
    p.line([116, 80], [100, 28], [114, 28]);
  },
  flugzeug: (p) => {
    p.path([[10, 68], [30, 56], [132, 56], [150, 64], [132, 74], [30, 74]], p.grey, true);
    p.path([[66, 56], [52, 24], [66, 24], [96, 56]], p.fill(0, 0.5), true);
    p.path([[30, 56], [18, 34], [32, 34], [48, 56]], p.fill(0, 0.5), true);
  },
  sanduhr: (p) => {
    p.box(44, 8, 72, 10, 3, p.fill(3));
    p.box(44, 102, 72, 10, 3, p.fill(3));
    p.path([[54, 18], [106, 18], [84, 60], [106, 102], [54, 102], [76, 60]], p.grey, true);
    p.path([[68, 102], [80, 80], [92, 102]], p.fill(3, 0.8), true);
  },
  wanduhr: (p) => {
    p.disc(80, 60, 50, p.grey);
    n(12, (i) => p.line([80 + 42 * Math.cos(i * 0.5236), 60 + 42 * Math.sin(i * 0.5236)], [80 + 48 * Math.cos(i * 0.5236), 60 + 48 * Math.sin(i * 0.5236)]));
    p.line([80, 60], [80, 26]);
    p.line([80, 60], [104, 70]);
  },
};
