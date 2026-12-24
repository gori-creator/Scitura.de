/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die
 * Zeichnung an seiner Stelle. Die Zeichnungen liegen auf einem Feld 160 × 120.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { panel, text, wrap, L, type Txt, type View } from './common';

export const IMAGES = {
  strasse: 'landstrasse.webp',
  gleise: 'bahngleise.webp',
  sanduhr: 'sanduhr.webp',
  matroschka: 'matroschka.webp',
  buecher: 'buecherstapel.webp',
  schnecke: 'schnecke.webp',
  stecknadel: 'stecknadel.webp',
  sendemast: 'sendemast.webp',
  lupe: 'lupe.webp',
  sandkorn: 'sandkorn.webp',
  waage: 'balkenwaage.webp',
  wippe: 'wippe.webp',
  glocke: 'kirchenglocke.webp',
  trompete: 'trompete.webp',
  waldhorn: 'waldhorn.webp',
  farbeimer: 'farbeimer.webp',
  pinsel: 'farbpinsel.webp',
  wassertank: 'wassertank.webp',
  zaehlgeraet: 'zaehlgeraet.webp',
  zaehlrohr: 'zaehlrohr.webp',
  stoppuhr: 'stoppuhr.webp',
  telefon: 'telefon.webp',
  erde: 'erde.webp',
  mond: 'mond.webp',
  mars: 'mars.webp',
  rakete: 'traegerrakete.webp',
  satellit: 'gps-satellit.webp',
  station: 'raumstation.webp',
  tablette: 'tablette.webp',
  tabletten: 'tabletten.webp',
  infusion: 'infusionsbeutel.webp',
  blutprobe: 'blutroehrchen.webp',
  notizblock: 'notizblock.webp',
  laptop: 'laptop.webp',
} as const;
export type ImageKey = keyof typeof IMAGES;

export const CAPTIONS: Record<ImageKey, Txt> = {
  strasse: L('Straße bis zum Horizont', 'Road to the horizon'),
  gleise: L('Gleise ohne sichtbares Ende', 'Rails with no visible end'),
  sanduhr: L('Immer weniger bleibt oben', 'Less and less remains on top'),
  matroschka: L('Jede Puppe kleiner als die vorige', 'Each doll smaller than the one before'),
  buecher: L('Überhang aus Büchern', 'Overhang of stacked books'),
  schnecke: L('Langsam, aber ohne Halt', 'Slow, but never stopping'),
  stecknadel: L('Schmal und spitz', 'Thin and pointed'),
  sendemast: L('Hoch und schlank', 'Tall and slender'),
  lupe: L('Ganz nah an den Pol', 'Very close to the pole'),
  sandkorn: L('Winziges ε', 'A tiny ε'),
  waage: L('Beide Seiten einzeln', 'Each side on its own'),
  wippe: L('Gleichgewicht ist kein Beweis', 'Balance is no proof'),
  glocke: L('Glockenförmige Kurven', 'Bell-shaped curves'),
  trompete: L('Trichter einer Trompete', 'Bell of a trumpet'),
  waldhorn: L('Waldhorn mit weitem Trichter', 'French horn with a wide bell'),
  farbeimer: L('Farbe zum Füllen', 'Paint for filling'),
  pinsel: L('Farbe zum Streichen', 'Paint for brushing'),
  wassertank: L('Endlich viel Inhalt', 'A finite amount inside'),
  zaehlgeraet: L('Zählgerät für Impulse', 'Counter for pulses'),
  zaehlrohr: L('Zählrohr', 'Counting tube'),
  stoppuhr: L('Wartezeit messen', 'Timing the wait'),
  telefon: L('Warten auf den Anruf', 'Waiting for a call'),
  erde: L('Erde', 'Earth'),
  mond: L('Mond', 'Moon'),
  mars: L('Mars', 'Mars'),
  rakete: L('Rakete beim Start', 'Rocket at lift-off'),
  satellit: L('Satellit weit draußen', 'Satellite far out'),
  station: L('Station in der Umlaufbahn', 'Station in orbit'),
  tablette: L('Eine Tablette', 'A tablet'),
  tabletten: L('Tablettenstreifen', 'Strip of tablets'),
  infusion: L('Infusionsbeutel', 'Infusion bag'),
  blutprobe: L('Blutproben messen die Konzentration', 'Blood samples measure concentration'),
  notizblock: L('Stammfunktion zuerst', 'Antiderivative first'),
  laptop: L('Tabelle am Rechner', 'Table on a computer'),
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
const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  strasse: (p) => {
    p.path([[68, 40], [92, 40], [150, 112], [10, 112]], p.grey, true);
    n(4, (i) => p.line([80, 48 + i * 17], [80, 56 + i * 17]));
    p.line([0, 40], [160, 40]);
  },
  gleise: (p) => {
    p.line([72, 30], [26, 112]);
    p.line([88, 30], [134, 112]);
    n(6, (i) => {
      const y = 40 + i * i * 2 + i * 4;
      const w = 8 + (y - 30) * 0.56;
      p.line([80 - w, y], [80 + w, y]);
    });
  },
  sanduhr: (p) => {
    p.box(44, 8, 72, 10, 3, p.fill(3));
    p.box(44, 102, 72, 10, 3, p.fill(3));
    p.path([[54, 18], [106, 18], [84, 60], [106, 102], [54, 102], [76, 60]], p.grey, true);
    p.path([[68, 102], [80, 80], [92, 102]], p.fill(3, 0.8), true);
  },
  matroschka: (p) => {
    n(4, (i) => {
      const s = 1 - i * 0.2;
      const x = [34, 80, 115, 143][i]!;
      p.oval(x, 100 - 40 * s, 17 * s, 40 * s, p.fill(i % 4, 0.55));
      p.disc(x, 100 - 62 * s, 8 * s, p.grey);
    });
  },
  buecher: (p) => {
    n(5, (i) => p.box(20 + [0, 8, 20, 36, 62][i]!, 94 - i * 17, 70, 15, 2, p.fill(i % 5, 0.55)));
    p.line([10, 110], [150, 110]);
  },
  schnecke: (p) => {
    p.path([[20, 100], [44, 92], [112, 92], [126, 60], [134, 60], [132, 96], [120, 104], [20, 104]], p.fill(3, 0.45), true);
    p.disc(70, 62, 30, p.fill(0, 0.45));
    p.disc(70, 62, 17);
    p.disc(70, 62, 7);
    p.line([128, 60], [122, 40]);
    p.line([133, 60], [142, 42]);
  },
  stecknadel: (p) => {
    p.line([80, 34], [80, 112]);
    p.disc(80, 22, 13, p.fill(1, 0.8));
  },
  sendemast: (p) => {
    p.path([[62, 112], [76, 12], [84, 12], [98, 112]], p.grey, true);
    n(5, (i) => p.line([64 + i * 2.6, 100 - i * 18], [96 - i * 2.6, 88 - i * 18]));
    p.line([80, 12], [80, 4]);
  },
  lupe: (p) => {
    p.disc(68, 52, 36, p.fill(0, 0.2));
    p.line([94, 78], [134, 112]);
  },
  sandkorn: (p) => {
    p.path([[52, 38], [96, 28], [122, 58], [108, 92], [62, 96], [40, 68]], p.fill(3, 0.5), true);
    p.line([52, 38], [84, 60]);
    p.line([84, 60], [108, 92]);
  },
  waage: (p) => {
    p.line([80, 20], [80, 108]);
    p.line([24, 30], [136, 30]);
    p.box(58, 106, 44, 8, 3, p.grey);
    n(2, (i) => {
      const x = 24 + i * 112;
      p.line([x, 30], [x - 18, 70]);
      p.line([x, 30], [x + 18, 70]);
      p.oval(x, 72, 22, 6, p.fill(3, 0.6));
    });
  },
  wippe: (p) => {
    p.path([[68, 108], [80, 72], [92, 108]], p.fill(1, 0.6), true);
    p.path([[10, 80], [150, 60], [150, 68], [10, 88]], p.fill(3, 0.6), true);
    p.disc(24, 66, 12, p.fill(0, 0.6));
    p.disc(136, 46, 12, p.fill(2, 0.6));
    p.line([4, 110], [156, 110]);
  },
  glocke: (p) => {
    p.path([[52, 92], [58, 46], [70, 28], [90, 28], [102, 46], [108, 92], [122, 102], [38, 102]], p.fill(3, 0.5), true);
    p.disc(80, 108, 7, p.grey);
    p.line([80, 28], [80, 12]);
  },
  trompete: (p) => {
    p.line([14, 56], [104, 56]);
    p.path([[104, 52], [128, 44], [146, 28], [146, 92], [128, 76], [104, 68]], p.fill(3, 0.5), true);
    n(3, (i) => p.line([52 + i * 14, 40], [52 + i * 14, 56]));
    p.box(44, 62, 52, 20, 10);
  },
  waldhorn: (p) => {
    p.disc(68, 62, 36, p.fill(3, 0.2));
    p.disc(68, 62, 24);
    p.path([[92, 76], [120, 80], [150, 62], [142, 112], [112, 100], [82, 96]], p.fill(3, 0.6), true);
    p.line([34, 48], [14, 30]);
  },
  farbeimer: (p) => {
    p.box(46, 36, 68, 76, 6, p.grey);
    p.oval(80, 36, 34, 8, p.fill(1, 0.7));
    p.box(46, 60, 68, 22, 2, p.fill(1, 0.5));
    p.path([[46, 40], [56, 8], [104, 8], [114, 40]]);
  },
  pinsel: (p) => {
    p.box(73, 4, 14, 56, 7, p.fill(3, 0.7));
    p.box(54, 56, 52, 16, 3, p.grey);
    p.box(56, 72, 48, 30, 3, p.fill(3, 0.3));
    p.path([[56, 94], [104, 94], [102, 112], [92, 106], [82, 116], [72, 106], [58, 112]], p.fill(1, 0.85), true);
    n(5, (i) => p.line([64 + i * 8, 76], [64 + i * 8, 92]));
  },
  wassertank: (p) => {
    p.box(46, 18, 68, 92, 14, p.grey);
    p.box(49, 58, 62, 49, 10, p.fill(0, 0.45));
    p.box(68, 8, 24, 10, 3, p.grey);
  },
  zaehlgeraet: (p) => {
    p.box(30, 30, 100, 72, 8, p.grey);
    p.box(42, 40, 76, 28, 3, p.fill(2, 0.3));
    p.disc(60, 86, 8, p.fill(1, 0.8));
    p.box(94, 78, 12, 18, 3, p.grey);
  },
  zaehlrohr: (p) => {
    p.box(14, 50, 106, 20, 8, p.grey);
    p.box(14, 48, 10, 24, 2, p.fill(0, 0.4));
    p.box(120, 52, 16, 16, 3, p.fill(4, 0.6));
    p.path([[136, 60], [146, 60], [150, 90], [156, 96]]);
  },
  stoppuhr: (p) => {
    p.box(72, 6, 16, 12, 3, p.grey);
    p.disc(80, 66, 44, p.grey);
    p.line([80, 66], [80, 34]);
    p.line([80, 66], [104, 76]);
  },
  telefon: (p) => {
    p.path([[30, 110], [50, 56], [110, 56], [130, 110]], p.fill(0, 0.4), true);
    p.path([[24, 40], [44, 24], [116, 24], [136, 40], [132, 52], [112, 52], [106, 38], [54, 38], [48, 52], [28, 52]], p.fill(0, 0.65), true);
    p.box(56, 46, 8, 12, 2, p.grey);
    p.box(96, 46, 8, 12, 2, p.grey);
    p.disc(80, 84, 21, p.grey);
    n(8, (i) => p.disc(80 + 13 * Math.cos((i * Math.PI) / 4), 84 + 13 * Math.sin((i * Math.PI) / 4), 3.4));
  },
  erde: (p) => {
    p.disc(80, 60, 46, p.fill(0, 0.45));
    p.path([[58, 30], [84, 24], [92, 44], [74, 56], [56, 50]], p.fill(2, 0.6), true);
    p.path([[90, 70], [112, 64], [108, 90], [94, 94]], p.fill(2, 0.6), true);
  },
  mond: (p) => {
    p.disc(80, 60, 40, p.grey);
    p.disc(66, 46, 9, p.grey);
    p.disc(94, 70, 12, p.grey);
    p.disc(70, 80, 6, p.grey);
  },
  mars: (p) => {
    p.disc(80, 60, 42, p.fill(3, 0.6));
    p.oval(74, 48, 18, 7, p.fill(1, 0.5));
    p.oval(92, 78, 14, 6, p.fill(1, 0.5));
    p.oval(80, 24, 14, 4, p.grey);
  },
  rakete: (p) => {
    p.path([[80, 4], [92, 26], [92, 84], [68, 84], [68, 26]], p.grey, true);
    p.path([[68, 62], [54, 90], [68, 84]], p.fill(1, 0.7), true);
    p.path([[92, 62], [106, 90], [92, 84]], p.fill(1, 0.7), true);
    p.path([[70, 86], [80, 116], [90, 86]], p.fill(3, 0.8), true);
    p.disc(80, 40, 7, p.fill(0));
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
  station: (p) => {
    p.line([10, 60], [150, 60]);
    p.box(64, 46, 32, 28, 8, p.grey);
    n(4, (i) => {
      const x = 14 + i * 36 + (i > 1 ? 20 : 0);
      p.box(x, 16, 16, 38, 2, p.fill(0, 0.45));
      p.box(x, 66, 16, 38, 2, p.fill(0, 0.45));
    });
  },
  tablette: (p) => {
    p.oval(80, 60, 44, 34, p.grey);
    p.line([80, 28], [80, 92]);
  },
  tabletten: (p) => {
    p.box(18, 24, 124, 72, 10, p.grey);
    n(8, (i) => p.disc(38 + (i % 4) * 28, 44 + Math.floor(i / 4) * 32, 11, p.fill(0, 0.15)));
  },
  infusion: (p) => {
    p.box(56, 10, 48, 70, 12, p.fill(0, 0.2));
    p.line([80, 80], [80, 92]);
    p.box(74, 90, 12, 14, 3, p.grey);
    p.line([80, 104], [80, 116]);
    p.line([64, 44], [96, 44]);
  },
  blutprobe: (p) => {
    n(3, (i) => {
      const x = 40 + i * 32;
      p.box(x, 22, 18, 84, 9, p.grey);
      p.box(x + 2, 60, 14, 44, 7, p.fill(1, 0.75));
      p.box(x - 2, 12, 22, 14, 3, p.fill(i % 3, 0.8));
    });
  },
  notizblock: (p) => {
    p.box(36, 14, 82, 94, 4, p.grey);
    n(6, (i) => p.line([44, 30 + i * 13], [110, 30 + i * 13]));
    p.line([66, 22], [66, 102]);
    p.path([[118, 96], [140, 34], [148, 38], [126, 100], [116, 106]], p.fill(3), true);
  },
  laptop: (p) => {
    p.box(36, 18, 88, 60, 5, p.grey);
    n(4, (i) => p.line([44, 30 + i * 12], [116, 30 + i * 12]));
    p.line([76, 24], [76, 74]);
    p.path([[24, 100], [36, 80], [124, 80], [136, 100]], p.fill(0, 0.3), true);
  },
};
