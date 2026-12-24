/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die
 * Zeichnung an seiner Stelle. Die Zeichnungen liegen auf einem Feld 160 × 120.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { panel, text, wrap, L, type Txt, type View } from './common';

export const IMAGES = {
  cd: 'cd.webp',
  teller: 'teller.webp',
  pizza: 'pizza.webp',
  uhr: 'wanduhr.webp',
  rad: 'fahrradrad.webp',
  schuessel: 'satellitenschuessel.webp',
  geodreieck: 'geodreieck.webp',
  strommast: 'hochspannungsmast.webp',
  leuchtturm: 'leuchtturm.webp',
  teich: 'teich-von-oben.webp',
  kompass: 'kompass.webp',
  ball: 'ball.webp',
  ring: 'ring.webp',
  brunnen: 'brunnen.webp',
  erde: 'erde.webp',
  satellit: 'gps-satellit.webp',
  handy: 'handy.webp',
  windrad: 'windrad.webp',
  wagenrad: 'wagen-rad.webp',
  funkmast: 'mobilfunkmast.webp',
  steinbruecke: 'steinbogenbruecke.webp',
  tunnel: 'tunnelportal.webp',
  riesenrad: 'riesenrad.webp',
  dartscheibe: 'dartscheibe.webp',
  reifen: 'gymnastikreifen.webp',
  sprenger: 'rasensprenger.webp',
  seismograph: 'seismograph.webp',
  wellen: 'wasserringe.webp',
  schleifer: 'winkelschleifer.webp',
  hammer: 'wurfhammer.webp',
  zirkel: 'zirkel.webp',
} as const;
export type ImageKey = keyof typeof IMAGES;

export const CAPTIONS: Record<ImageKey, Txt> = {
  cd: L('CD: Rand und Loch', 'CD: rim and hole'),
  teller: L('Teller von oben', 'Plate from above'),
  pizza: L('Pizza: Radius halbiert den Durchmesser', 'Pizza: radius is half the diameter'),
  uhr: L('Zeigerspitze läuft im Kreis', 'Hand tip moves in a circle'),
  rad: L('Speichen: gleiche Radien', 'Spokes: equal radii'),
  schuessel: L('Antenne für den Empfang', 'Receiving dish'),
  geodreieck: L('Rechter Winkel', 'Right angle'),
  strommast: L('Mast im Gelände', 'Mast in the landscape'),
  leuchtturm: L('Licht reicht ringsum gleich weit', 'Light reaches equally far all round'),
  teich: L('Teich im Koordinatennetz', 'Pond on a map'),
  kompass: L('Richtung bestimmen', 'Finding a direction'),
  ball: L('Kugel: Kreis im Schnitt', 'Sphere: circle in section'),
  ring: L('Ring: ein schmaler Kreisring', 'Ring: a narrow annulus'),
  brunnen: L('Runder Brunnenschacht', 'Round well shaft'),
  erde: L('Erde: fast eine Kugel', 'Earth: almost a sphere'),
  satellit: L('Satellit sendet die Zeit', 'Satellite sends the time'),
  handy: L('Handy sucht den Mast', 'Phone looks for a mast'),
  windrad: L('Rotor überstreicht einen Kreis', 'Rotor sweeps a circle'),
  wagenrad: L('Rad berührt die Straße', 'Wheel touches the road'),
  funkmast: L('Mobilfunkmast', 'Mobile phone mast'),
  steinbruecke: L('Steinbogen', 'Stone arch'),
  tunnel: L('Runder Tunnelquerschnitt', 'Round tunnel section'),
  riesenrad: L('Gondeln auf einem Kreis', 'Cabins on a circle'),
  dartscheibe: L('Kreise um einen Mittelpunkt', 'Circles about one centre'),
  reifen: L('Ein Reifen, ein Kreis', 'A hoop is a circle'),
  sprenger: L('Sprenger bewässert einen Kreis', 'Sprinkler waters a circle'),
  seismograph: L('Messstation für Beben', 'Earthquake station'),
  wellen: L('Ringe breiten sich aus', 'Rings spreading out'),
  schleifer: L('Funken fliegen tangential', 'Sparks fly off tangentially'),
  hammer: L('Nach dem Loslassen: Tangente', 'After release: tangent'),
  zirkel: L('Zirkel: fester Abstand', 'Compass: fixed distance'),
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

/* ---------------- Zeichenwerkzeug ---------------- */
type Pts = readonly (readonly [number, number])[];
interface Pen {
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  oval: (x: number, y: number, rx: number, ry: number, f?: string) => void;
  arc: (x: number, y: number, r: number, a: number, b: number) => void;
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
    arc: (x, y, rad, a, b) => {
      g.beginPath();
      g.arc(x, y, rad, a, b);
      g.stroke();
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
const P = Math.PI;
const polar = (cx: number, cy: number, r: number, a: number): [number, number] => [cx + r * Math.cos(a), cy + r * Math.sin(a)];

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  cd: (p) => {
    p.disc(80, 60, 50, p.fill(5, 0.3));
    p.disc(80, 60, 18, p.grey);
    p.disc(80, 60, 8);
    p.arc(80, 60, 38, P * 1.15, P * 1.5);
  },
  teller: (p) => {
    p.disc(80, 60, 52, p.grey);
    p.disc(80, 60, 36, p.fill(0, 0.12));
  },
  pizza: (p) => {
    p.disc(80, 60, 52, p.fill(3, 0.75));
    p.disc(80, 60, 44, p.fill(3, 0.35));
    n(7, (i) => {
      const [x, y] = polar(80, 60, i ? 28 : 0, (i * P) / 3);
      p.disc(x, y, 7, p.fill(1, 0.8));
    });
  },
  uhr: (p) => {
    p.disc(80, 60, 52, p.grey);
    n(12, (i) => p.line(polar(80, 60, 45, (i * P) / 6), polar(80, 60, 50, (i * P) / 6)));
    p.line([80, 60], [80, 24]);
    p.line([80, 60], [106, 74]);
    p.disc(80, 60, 3, p.grey);
  },
  rad: (p) => {
    p.disc(80, 60, 52);
    p.disc(80, 60, 45);
    n(12, (i) => p.line([80, 60], polar(80, 60, 45, (i * P) / 6 + 0.2)));
    p.disc(80, 60, 6, p.grey);
  },
  schuessel: (p) => {
    p.path([[46, 14], [72, 24], [86, 60], [76, 96], [52, 108], [40, 62]], p.grey, true);
    p.line([60, 62], [118, 62]);
    p.box(114, 54, 14, 16, 3, p.fill(0, 0.5));
    p.line([52, 82], [52, 116]);
  },
  geodreieck: (p) => {
    p.path([[10, 100], [150, 100], [80, 30]], p.fill(0, 0.18), true);
    p.path([[52, 86], [108, 86], [80, 58]], p.grey, true);
    n(11, (i) => p.line([26 + i * 11, 100], [26 + i * 11, 94]));
  },
  strommast: (p) => {
    p.path([[48, 114], [72, 12], [88, 12], [112, 114]], p.grey);
    n(4, (i) => p.line([54 + i * 5, 92 - i * 22], [106 - i * 5, 92 - i * 22]));
    p.line([36, 30], [124, 30]);
    p.line([46, 52], [114, 52]);
  },
  leuchtturm: (p) => {
    p.path([[64, 110], [70, 36], [90, 36], [96, 110]], p.grey, true);
    p.box(68, 20, 24, 16, 2, p.fill(3, 0.8));
    p.box(65, 66, 30, 14, 1, p.fill(1, 0.7));
    p.line([100, 26], [146, 16]);
    p.line([100, 30], [146, 44]);
    p.line([60, 26], [14, 16]);
    p.line([60, 30], [14, 44]);
    p.line([20, 112], [140, 112]);
  },
  teich: (p) => {
    p.oval(80, 60, 62, 44, p.fill(2, 0.3));
    p.oval(78, 62, 48, 32, p.fill(0, 0.45));
    p.disc(62, 56, 6, p.fill(2, 0.7));
    p.disc(96, 70, 8, p.fill(2, 0.7));
  },
  kompass: (p) => {
    p.disc(80, 62, 48, p.fill(3, 0.25));
    p.disc(80, 62, 40, p.grey);
    p.path([[80, 26], [88, 62], [72, 62]], p.fill(1, 0.85), true);
    p.path([[80, 98], [88, 62], [72, 62]], p.fill(0, 0.5), true);
    p.disc(80, 8, 6);
  },
  ball: (p) => {
    p.disc(80, 60, 50, p.fill(3, 0.6));
    p.line([30, 60], [130, 60]);
    p.line([80, 10], [80, 110]);
    p.arc(36, 60, 40, -0.9, 0.9);
    p.arc(124, 60, 40, P - 0.9, P + 0.9);
  },
  ring: (p) => {
    p.oval(80, 66, 46, 36, p.fill(3, 0.7));
    p.oval(80, 64, 34, 24, p.grey);
    p.disc(80, 24, 9, p.fill(0, 0.5));
  },
  brunnen: (p) => {
    p.box(36, 68, 88, 42, 8, p.grey);
    p.oval(80, 68, 44, 10, p.fill(0, 0.5));
    p.line([42, 66], [42, 26]);
    p.line([118, 66], [118, 26]);
    p.path([[28, 28], [80, 6], [132, 28]], p.fill(1, 0.5), true);
    p.line([80, 28], [80, 52]);
    p.box(72, 50, 16, 14, 2, p.fill(3, 0.6));
  },
  erde: (p) => {
    p.disc(80, 60, 50, p.fill(0, 0.45));
    p.path([[56, 28], [86, 20], [94, 42], [74, 56], [52, 50]], p.fill(2, 0.6), true);
    p.path([[90, 70], [114, 62], [110, 90], [94, 98]], p.fill(2, 0.6), true);
  },
  satellit: (p) => {
    p.box(66, 40, 28, 36, 4, p.fill(3, 0.6));
    n(2, (i) => {
      const x = 10 + i * 100;
      p.box(x, 46, 40, 24, 2, p.fill(0, 0.5));
      p.line([x + 20, 46], [x + 20, 70]);
      p.line([i ? 94 : 66, 58], [i ? 110 : 50, 58]);
    });
    p.disc(80, 92, 12, p.grey);
    p.line([80, 76], [80, 80]);
  },
  handy: (p) => {
    p.box(58, 8, 44, 104, 10, p.grey);
    p.box(63, 20, 34, 76, 3, p.fill(0, 0.2));
    p.line([74, 14], [86, 14]);
    n(3, (i) => p.arc(80, 70, 10 + i * 9, P * 1.25, P * 1.75));
    p.disc(80, 70, 3, p.fill(0, 1));
  },
  windrad: (p) => {
    p.path([[76, 112], [78, 44], [82, 44], [84, 112]], p.grey, true);
    n(3, (i) => {
      const a = -P / 2 + (i * 2 * P) / 3;
      p.path([polar(80, 44, 5, a + 1.3), polar(80, 44, 42, a), polar(80, 44, 5, a - 1.3)], p.fill(0, 0.3), true);
    });
    p.disc(80, 44, 6, p.grey);
  },
  wagenrad: (p) => {
    p.disc(80, 54, 48, p.grey);
    p.disc(80, 54, 30, p.fill(0, 0.2));
    n(5, (i) => p.line([80, 54], polar(80, 54, 30, (i * 2 * P) / 5 - 1)));
    p.disc(80, 54, 8, p.grey);
    p.line([6, 102], [154, 102]);
  },
  funkmast: (p) => {
    p.path([[66, 114], [76, 30], [84, 30], [94, 114]], p.grey, true);
    n(4, (i) => p.line([68 + i * 2, 100 - i * 18], [92 - i * 2, 88 - i * 18]));
    p.box(64, 12, 8, 24, 2, p.fill(0, 0.5));
    p.box(88, 12, 8, 24, 2, p.fill(0, 0.5));
    p.line([80, 30], [80, 8]);
    p.arc(80, 24, 36, -0.5, 0.5);
    p.arc(80, 24, 36, P - 0.5, P + 0.5);
  },
  steinbruecke: (p) => {
    p.box(10, 30, 140, 16, 2, p.grey);
    p.path([[10, 46], [10, 108], [30, 108], [30, 100], [44, 72], [80, 58], [116, 72], [130, 100], [130, 108], [150, 108], [150, 46]], p.fill(3, 0.4), true);
    p.line([4, 112], [156, 112]);
  },
  tunnel: (p) => {
    p.path([[8, 112], [20, 50], [80, 8], [140, 50], [152, 112]], p.fill(2, 0.35), true);
    p.arc(80, 72, 46, P * 0.86, P * 2.14);
    p.path([[38, 92], [40, 56], [62, 32], [98, 32], [120, 56], [122, 92]], p.grey, true);
    p.line([30, 92], [130, 92]);
    p.line([80, 92], [62, 112]);
    p.line([80, 92], [98, 112]);
  },
  riesenrad: (p) => {
    p.disc(80, 54, 46);
    n(8, (i) => {
      const [x, y] = polar(80, 54, 46, (i * P) / 4);
      p.line([80, 54], [x, y]);
      p.box(x - 6, y - 2, 12, 11, 3, p.fill(i % 5, 0.75));
    });
    p.line([80, 54], [56, 114]);
    p.line([80, 54], [104, 114]);
  },
  dartscheibe: (p) => {
    p.disc(80, 60, 52, p.fill(1, 0.55));
    p.disc(80, 60, 38, p.fill(2, 0.45));
    p.disc(80, 60, 24, p.fill(1, 0.55));
    p.disc(80, 60, 10, p.fill(2, 0.8));
    n(10, (i) => p.line(polar(80, 60, 10, (i * P) / 5), polar(80, 60, 52, (i * P) / 5)));
  },
  reifen: (p) => {
    p.disc(80, 60, 52, p.fill(4, 0.55));
    p.disc(80, 60, 43, p.grey);
    n(8, (i) => p.line(polar(80, 60, 43, (i * P) / 4), polar(80, 60, 52, (i * P) / 4 + 0.25)));
  },
  sprenger: (p) => {
    p.box(70, 92, 20, 14, 3, p.grey);
    p.line([80, 92], [80, 78]);
    p.disc(80, 76, 5, p.fill(3, 0.8));
    n(5, (i) => {
      const s = (i - 2) * 26;
      p.path([[80, 72], [80 + s * 0.6, 24 + Math.abs(i - 2) * 8], [80 + s * 1.9, 100]]);
    });
    p.line([8, 108], [152, 108]);
  },
  seismograph: (p) => {
    p.box(14, 70, 132, 36, 6, p.grey);
    p.disc(58, 52, 26, p.fill(0, 0.2));
    p.line([58, 52], [104, 30]);
    p.box(102, 18, 24, 26, 3, p.grey);
    p.path([[24, 90], [40, 90], [46, 78], [54, 100], [62, 84], [70, 92], [96, 90], [136, 90]]);
  },
  wellen: (p) => {
    n(4, (i) => p.oval(80, 62, 18 + i * 18, 10 + i * 11, i === 0 ? p.fill(0, 0.5) : undefined));
    p.path([[80, 14], [88, 32], [80, 40], [72, 32]], p.fill(0, 0.8), true);
  },
  schleifer: (p) => {
    p.box(18, 44, 72, 26, 12, p.fill(0, 0.5));
    p.box(84, 40, 18, 34, 4, p.grey);
    p.disc(108, 76, 26, p.fill(3, 0.45));
    p.disc(108, 76, 5, p.grey);
    n(5, (i) => p.line([100 - i * 2, 102 + i], [62 - i * 10, 104 + i * 3]));
  },
  hammer: (p) => {
    p.arc(56, 70, 48, -1.9, 0.5);
    p.line([30, 100], [92, 34]);
    p.disc(100, 28, 15, p.fill(0, 0.55));
    p.path([[20, 102], [30, 92], [38, 112]], p.grey);
    p.line([114, 34], [148, 66]);
    p.path([[148, 66], [134, 62]]);
    p.path([[148, 66], [144, 52]]);
  },
  zirkel: (p) => {
    p.box(72, 8, 16, 16, 4, p.grey);
    p.line([76, 24], [46, 104]);
    p.line([84, 24], [114, 104]);
    p.path([[108, 88], [118, 86], [122, 108]], p.fill(3, 0.8), true);
    p.arc(46, 104, 76, -0.55, 0.1);
    p.line([46, 104], [46, 114]);
  },
};
