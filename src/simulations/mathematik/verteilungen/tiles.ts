/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die
 * Zeichnung an seiner Stelle. Die Zeichnungen liegen auf einem Feld 160 × 120.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { L, panel, text, wrap, type Txt, type View } from './common';

export const IMAGES = {
  headset: 'headset.webp',
  handy: 'handy.webp',
  autoOben: 'auto-oben.webp',
  auto: 'auto.webp',
  ampel: 'ampel.webp',
  buch: 'buch.webp',
  lupe: 'lupe.webp',
  zaehlrohr: 'zaehlrohr.webp',
  zaehlgeraet: 'zaehlgeraet.webp',
  rosinenkuchen: 'rosinenkuchen.webp',
  brot: 'brot.webp',
  muenze: 'muenze-kopf.webp',
  handzaehler: 'handzaehler.webp',
  wuerfel: 'wuerfel.webp',
  sanduhr: 'sanduhr.webp',
  briefumschlag: 'briefumschlag.webp',
  briefkasten: 'briefkasten.webp',
  keimschale: 'keimschale.webp',
  leinsamen: 'leinsamen.webp',
  stoppuhr: 'stoppuhr.webp',
  wanduhr: 'wanduhr.webp',
  bahnsteig: 'bahnsteig.webp',
  bushaltestelle: 'bushaltestelle.webp',
  wartezimmer: 'wartezimmer.webp',
  karten: 'spielkarten-faecher.webp',
  holzkiste: 'holzkiste.webp',
  lostrommel: 'lostrommel.webp',
  urne: 'urne.webp',
  stahlkugel: 'stahlkugel.webp',
  messschieber: 'messschieber.webp',
  abfuellanlage: 'abfuellanlage.webp',
  chip: 'chip.webp',
  festplatte: 'festplatte.webp',
  rauchmelder: 'rauchmelder.webp',
  gluehlampe: 'gluehlampe.webp',
  led: 'led-lampe.webp',
  ausweiskarte: 'ausweiskarte.webp',
  eierkarton: 'eierkarton.webp',
  server: 'server.webp',
  heimrouter: 'heimrouter.webp',
  kassenscanner: 'kassenscanner.webp',
  kassenbon: 'kassenbon.webp',
  regenwolke: 'regenwolke.webp',
  meteorit: 'meteorit.webp',
} as const;
export type ImageKey = keyof typeof IMAGES;

export const CAPTIONS: Record<ImageKey, Txt> = {
  headset: L('Headset der Hotline', 'Helpline headset'),
  handy: L('Anrufe am Handy', 'Calls on a phone'),
  autoOben: L('Auto von oben', 'Car from above'),
  auto: L('Vorbeifahrendes Auto', 'Passing car'),
  ampel: L('Ampel an der Kreuzung', 'Lights at a crossing'),
  buch: L('Buchseiten', 'Pages of a book'),
  lupe: L('Lupe zum Prüfen', 'Magnifier for checking'),
  zaehlrohr: L('Zählrohr', 'Geiger tube'),
  zaehlgeraet: L('Zählgerät', 'Counter unit'),
  rosinenkuchen: L('Rosinenkuchen', 'Raisin cake'),
  brot: L('Brotscheibe', 'Slice of bread'),
  muenze: L('Münze', 'Coin'),
  handzaehler: L('Handzähler', 'Tally counter'),
  wuerfel: L('Würfel', 'Die'),
  sanduhr: L('Sanduhr', 'Hourglass'),
  briefumschlag: L('Fragebogen im Umschlag', 'Questionnaire envelope'),
  briefkasten: L('Briefkasten', 'Letter box'),
  keimschale: L('Keimschale', 'Seed tray'),
  leinsamen: L('Saatkörner', 'Seeds'),
  stoppuhr: L('Stoppuhr', 'Stopwatch'),
  wanduhr: L('Wanduhr', 'Wall clock'),
  bahnsteig: L('Bahnsteig', 'Platform'),
  bushaltestelle: L('Haltestelle', 'Bus stop'),
  wartezimmer: L('Wartebereich', 'Waiting area'),
  karten: L('Spielkarten', 'Playing cards'),
  holzkiste: L('Lieferkiste', 'Delivery crate'),
  lostrommel: L('Lostrommel beim Schulfest', 'Raffle drum at a school fete'),
  urne: L('Urne (Glasgefäß)', 'Urn (glass jar)'),
  stahlkugel: L('Stahlkugel', 'Steel ball'),
  messschieber: L('Messschieber', 'Calliper'),
  abfuellanlage: L('Abfüllanlage', 'Filling line'),
  chip: L('Elektronischer Baustein', 'Electronic chip'),
  festplatte: L('Festplatte', 'Hard disk'),
  rauchmelder: L('Rauchmelder', 'Smoke alarm'),
  gluehlampe: L('Glühlampe', 'Light bulb'),
  led: L('LED-Lampe', 'LED lamp'),
  ausweiskarte: L('Ausweiskarte', 'ID card'),
  eierkarton: L('Eierkarton', 'Egg carton'),
  server: L('Serverschrank', 'Server rack'),
  heimrouter: L('Router', 'Router'),
  kassenscanner: L('Kassenscanner', 'Checkout scanner'),
  kassenbon: L('Kassenbon', 'Till receipt'),
  regenwolke: L('Regentropfen', 'Raindrops'),
  meteorit: L('Meteorit', 'Meteorite'),
};

function drawPicture(v: View, r: Rect, key: ImageKey): void {
  const img = v.image(key);
  if (img) {
    const iw = img.naturalWidth || img.width || 4;
    const ih = img.naturalHeight || img.height || 3;
    const s = Math.min(r.w / iw, r.h / ih);
    v.g.drawImage(img, r.x + (r.w - iw * s) / 2, r.y + (r.h - ih * s) / 2, iw * s, ih * s);
    if (v.th.dark) {
      v.g.fillStyle = withAlpha(v.th.bg, 0.25);
      v.g.fillRect(r.x + (r.w - iw * s) / 2, r.y + (r.h - ih * s) / 2, iw * s, ih * s);
    }
    return;
  }
  withPen(v, r, DRAWINGS[key]);
}

export function drawTile(v: View, r: Rect, key: ImageKey, caption?: string): void {
  if (r.h < 48 || r.w < 60) return;
  const cap = caption ?? CAPTIONS[key][v.lang];
  const lines = wrap(v, cap, r.w - 8, 12).slice(0, 2);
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

const clockFace = (p: Pen, x: number, y: number, r: number): void => {
  p.disc(x, y, r, p.grey);
  n(12, (i) => p.line([x + 0.82 * r * Math.cos((i * Math.PI) / 6), y + 0.82 * r * Math.sin((i * Math.PI) / 6)], [x + 0.93 * r * Math.cos((i * Math.PI) / 6), y + 0.93 * r * Math.sin((i * Math.PI) / 6)]));
  p.line([x, y], [x, y - 0.62 * r]);
  p.line([x, y], [x + 0.45 * r, y + 0.2 * r]);
};
const car = (p: Pen): void => {
  p.path([[20, 82], [26, 62], [52, 58], [70, 40], [112, 40], [132, 60], [146, 66], [146, 84], [20, 84]], p.fill(0, 0.5), true);
  p.disc(48, 86, 13, p.grey);
  p.disc(120, 86, 13, p.grey);
  p.line([70, 60], [112, 60]);
};
const ledLamp = (p: Pen, i: number): void => {
  p.oval(80, 46, 34, 36, p.fill(i, 0.3));
  p.box(62, 78, 36, 24, 4, p.grey);
  n(3, (k) => p.line([64, 84 + k * 6], [96, 84 + k * 6]));
  p.box(70, 104, 20, 10, 3, p.grey);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  headset: (p) => {
    p.path([[36, 74], [36, 52], [52, 24], [108, 24], [124, 52], [124, 74]]);
    p.box(26, 64, 22, 38, 10, p.fill(0, 0.5));
    p.box(112, 64, 22, 38, 10, p.fill(0, 0.5));
    p.path([[34, 100], [44, 112], [82, 112]]);
    p.disc(86, 112, 6, p.grey);
  },
  handy: (p) => {
    p.box(56, 8, 48, 104, 10, p.grey);
    p.box(61, 18, 38, 80, 4, p.fill(0, 0.25));
    p.disc(80, 105, 4);
  },
  autoOben: (p) => {
    p.box(20, 36, 120, 50, 20, p.fill(3, 0.5));
    p.box(58, 42, 44, 38, 8, p.fill(0, 0.3));
    n(4, (i) => p.box(30 + (i % 2) * 82, i < 2 ? 28 : 84, 18, 8, 2, p.grey));
  },
  auto: car,
  ampel: (p) => {
    p.box(62, 8, 36, 84, 10, p.grey);
    p.disc(80, 24, 10, p.fill(1, 0.85));
    p.disc(80, 50, 10, p.fill(3, 0.85));
    p.disc(80, 76, 10, p.fill(2, 0.85));
    p.line([80, 92], [80, 116]);
  },
  buch: (p) => {
    p.path([[12, 92], [80, 80], [148, 92], [148, 28], [80, 18], [12, 28]], p.grey, true);
    p.line([80, 18], [80, 80]);
    n(4, (i) => {
      p.line([24, 40 + i * 11], [68, 34 + i * 11]);
      p.line([92, 34 + i * 11], [136, 40 + i * 11]);
    });
  },
  lupe: (p) => {
    p.disc(68, 52, 36, p.fill(0, 0.2));
    p.line([94, 78], [134, 112]);
  },
  zaehlrohr: (p) => {
    p.box(14, 50, 106, 20, 8, p.grey);
    p.box(14, 48, 10, 24, 2, p.fill(0, 0.4));
    p.box(120, 52, 16, 16, 3, p.fill(4, 0.6));
    p.path([[136, 60], [146, 60], [150, 90], [156, 96]]);
  },
  zaehlgeraet: (p) => {
    p.box(30, 30, 100, 72, 8, p.grey);
    p.box(42, 40, 76, 28, 3, p.fill(2, 0.3));
    p.disc(60, 86, 8, p.fill(1, 0.8));
    p.box(94, 78, 12, 18, 3, p.grey);
  },
  rosinenkuchen: (p) => {
    p.path([[20, 96], [34, 36], [126, 36], [140, 96]], p.fill(3, 0.45), true);
    [[50, 56], [76, 48], [104, 60], [62, 80], [92, 84], [118, 82], [42, 84]].forEach(([x, y]) => p.disc(x!, y!, 6, p.fill(4, 0.85)));
  },
  brot: (p) => {
    p.path([[34, 106], [34, 56], [24, 40], [44, 18], [116, 18], [136, 40], [126, 56], [126, 106]], p.fill(3, 0.35), true);
    [[60, 44], [90, 52], [70, 74], [100, 80], [52, 90]].forEach(([x, y]) => p.disc(x!, y!, 3, p.fill(3, 0.7)));
  },
  muenze: (p) => {
    p.disc(80, 60, 44, p.fill(3, 0.55));
    p.disc(80, 60, 34);
    p.disc(80, 52, 12, p.grey);
    p.path([[62, 82], [68, 68], [92, 68], [98, 82]]);
  },
  handzaehler: (p) => {
    p.disc(80, 62, 40, p.grey);
    p.box(56, 50, 48, 24, 3, p.fill(0, 0.3));
    n(3, (i) => p.line([68 + i * 12, 50], [68 + i * 12, 74]));
    p.box(72, 10, 16, 14, 3, p.fill(1, 0.6));
    p.disc(80, 108, 8);
  },
  wuerfel: (p) => {
    p.box(42, 30, 76, 76, 14, p.grey);
    [[60, 48], [100, 48], [60, 68], [100, 68], [60, 88], [100, 88]].forEach(([x, y]) => p.disc(x!, y!, 7, p.fill(0, 0.8)));
  },
  sanduhr: (p) => {
    p.box(44, 8, 72, 10, 3, p.fill(3));
    p.box(44, 102, 72, 10, 3, p.fill(3));
    p.path([[54, 18], [106, 18], [84, 60], [106, 102], [54, 102], [76, 60]], p.grey, true);
    p.path([[68, 102], [80, 80], [92, 102]], p.fill(3, 0.8), true);
  },
  briefumschlag: (p) => {
    p.box(18, 30, 124, 72, 4, p.grey);
    p.path([[18, 32], [80, 74], [142, 32]]);
    p.box(112, 40, 18, 20, 2, p.fill(0, 0.6));
  },
  briefkasten: (p) => {
    p.box(36, 14, 88, 98, 8, p.fill(0, 0.55));
    p.box(50, 34, 60, 10, 2, p.grey);
    p.path([[30, 16], [80, 2], [130, 16]], undefined, true);
    p.disc(80, 72, 5, p.grey);
  },
  keimschale: (p) => {
    p.path([[14, 70], [146, 70], [132, 104], [28, 104]], p.fill(3, 0.4), true);
    n(5, (i) => {
      const x = 34 + i * 23;
      p.line([x, 70], [x, 44 - (i % 2) * 10]);
      p.oval(x - 7, 44 - (i % 2) * 10, 7, 4, p.fill(2, 0.8));
      p.oval(x + 7, 44 - (i % 2) * 10, 7, 4, p.fill(2, 0.8));
    });
  },
  leinsamen: (p) => {
    n(16, (i) => p.oval(30 + ((i * 37) % 104), 30 + ((i * 23) % 62), 11, 6, p.fill(3, 0.7)));
  },
  stoppuhr: (p) => {
    p.box(72, 6, 16, 12, 3, p.grey);
    p.disc(80, 66, 44, p.grey);
    p.line([80, 66], [80, 34]);
    p.line([80, 66], [104, 76]);
  },
  wanduhr: (p) => clockFace(p, 80, 60, 50),
  bahnsteig: (p) => {
    p.path([[8, 112], [70, 58], [152, 58], [152, 112]], p.grey, true);
    p.line([30, 112], [78, 58]);
    p.line([10, 30], [152, 30]);
    n(4, (i) => p.line([44 + i * 34, 30], [44 + i * 34, 62]));
    clockFace(p, 130, 14, 11);
  },
  bushaltestelle: (p) => {
    p.line([26, 112], [26, 22]);
    p.disc(26, 18, 14, p.fill(3, 0.7));
    p.box(52, 34, 94, 8, 3, p.fill(0, 0.5));
    p.line([60, 42], [60, 108]);
    p.line([138, 42], [138, 108]);
    p.box(68, 80, 62, 8, 2, p.fill(3, 0.6));
    p.line([74, 88], [74, 108]);
    p.line([124, 88], [124, 108]);
    p.line([8, 112], [152, 112]);
  },
  wartezimmer: (p) => {
    n(3, (i) => {
      const x = 16 + i * 46;
      p.box(x, 34, 36, 40, 7, p.fill(0, 0.4));
      p.box(x - 2, 74, 40, 12, 3, p.fill(0, 0.6));
      p.line([x + 4, 86], [x + 4, 110]);
      p.line([x + 32, 86], [x + 32, 110]);
    });
  },
  karten: (p) => {
    n(4, (i) => {
      const x = 34 + i * 24;
      p.path([[x, 100 - i * 3], [x - 8 + i * 3, 34 - i * 2], [x + 28 + i * 3, 30], [x + 40, 96]], p.fill(i % 2 ? 0 : 1, 0.35), true);
    });
  },
  holzkiste: (p) => {
    p.box(30, 26, 100, 82, 4, p.fill(3, 0.45));
    p.box(42, 38, 76, 58, 2);
    p.line([42, 96], [118, 38]);
  },
  lostrommel: (p) => {
    p.oval(80, 56, 52, 40, p.fill(0, 0.15));
    n(9, (i) => p.disc(52 + (i % 5) * 14, 64 + Math.floor(i / 5) * 14, 7, p.fill(i % 4, 0.8)));
    p.line([28, 56], [14, 56]);
    p.line([132, 56], [148, 56]);
    p.line([20, 56], [34, 112]);
    p.line([140, 56], [126, 112]);
    p.line([14, 56], [14, 40]);
  },
  urne: (p) => {
    p.box(46, 8, 68, 12, 4, p.grey);
    p.box(34, 20, 92, 92, 18, p.fill(0, 0.15));
    n(8, (i) => p.disc(52 + (i % 4) * 19, 78 + Math.floor(i / 4) * 19, 9, p.fill(i % 3 === 0 ? 1 : 0, 0.8)));
  },
  stahlkugel: (p) => {
    p.disc(80, 62, 42, p.grey);
    p.disc(66, 46, 10, p.fill(0, 0.15));
  },
  messschieber: (p) => {
    p.box(10, 46, 140, 14, 2, p.grey);
    n(14, (i) => p.line([18 + i * 9, 46], [18 + i * 9, i % 5 ? 52 : 56]));
    p.path([[16, 60], [16, 100], [28, 100], [28, 60]], p.grey, true);
    p.path([[52, 60], [52, 100], [64, 100], [64, 60]], p.grey, true);
    p.box(44, 40, 34, 26, 3, p.fill(0, 0.35));
  },
  abfuellanlage: (p) => {
    p.box(6, 92, 148, 12, 3, p.grey);
    n(4, (i) => {
      const x = 16 + i * 34;
      p.path([[x + 7, 42], [x + 17, 42], [x + 17, 54], [x + 24, 64], [x + 24, 92], [x, 92], [x, 64], [x + 7, 54]], p.fill(2, 0.25), true);
    });
    p.box(52, 6, 22, 24, 4, p.fill(0, 0.55));
    p.line([63, 30], [63, 40]);
  },
  chip: (p) => {
    p.box(40, 40, 80, 44, 4, p.fill(4, 0.55));
    n(6, (i) => {
      p.line([48 + i * 13, 40], [48 + i * 13, 24]);
      p.line([48 + i * 13, 84], [48 + i * 13, 100]);
    });
    p.disc(52, 52, 4, p.grey);
  },
  festplatte: (p) => {
    p.box(30, 14, 100, 94, 8, p.grey);
    p.disc(74, 58, 34, p.fill(0, 0.2));
    p.disc(74, 58, 8, p.grey);
    p.path([[112, 90], [108, 56], [84, 46]]);
    p.disc(112, 90, 8, p.grey);
  },
  rauchmelder: (p) => {
    p.oval(80, 62, 58, 36, p.grey);
    p.oval(80, 54, 38, 22, p.fill(0, 0.15));
    n(5, (i) => p.line([60 + i * 10, 46], [60 + i * 10, 62]));
    p.disc(118, 68, 5, p.fill(1, 0.9));
  },
  gluehlampe: (p) => {
    p.oval(80, 44, 32, 34, p.fill(3, 0.3));
    p.path([[70, 40], [76, 56], [80, 40], [84, 56], [90, 40]]);
    p.box(66, 76, 28, 26, 3, p.grey);
    n(3, (i) => p.line([66, 82 + i * 7], [94, 82 + i * 7]));
  },
  led: (p) => ledLamp(p, 2),
  ausweiskarte: (p) => {
    p.box(18, 28, 124, 76, 8, p.fill(0, 0.2));
    p.disc(52, 58, 13, p.grey);
    p.path([[32, 92], [38, 76], [66, 76], [72, 92]], p.grey, true);
    n(3, (i) => p.line([86, 52 + i * 14], [128, 52 + i * 14]));
  },
  eierkarton: (p) => {
    p.box(14, 46, 132, 56, 8, p.fill(3, 0.45));
    n(6, (i) => p.oval(36 + (i % 3) * 44, 62 + Math.floor(i / 3) * 24, 14, 11, p.grey));
  },
  server: (p) => {
    p.box(46, 6, 68, 108, 4, p.grey);
    n(8, (i) => {
      p.box(52, 14 + i * 12, 56, 9, 1, p.fill(0, 0.3));
      p.disc(100, 18.5 + i * 12, 2, p.fill(2, 0.9));
    });
  },
  heimrouter: (p) => {
    p.box(22, 68, 116, 30, 8, p.grey);
    p.line([44, 68], [34, 18]);
    p.line([116, 68], [126, 18]);
    n(3, (i) => p.disc(66 + i * 14, 84, 3, p.fill(2, 0.9)));
  },
  kassenscanner: (p) => {
    p.path([[40, 30], [104, 26], [116, 46], [96, 54], [96, 100], [74, 104], [66, 54], [42, 52]], p.grey, true);
    p.line([118, 40], [154, 36]);
    p.line([118, 46], [154, 54]);
  },
  kassenbon: (p) => {
    p.path([[52, 8], [108, 8], [108, 110], [98, 104], [89, 110], [80, 104], [71, 110], [62, 104], [52, 110]], p.grey, true);
    n(6, (i) => p.line([60, 24 + i * 12], [100, 24 + i * 12]));
  },
  regenwolke: (p) => {
    p.path([[36, 58], [26, 46], [38, 32], [54, 34], [66, 16], [96, 18], [106, 34], [128, 34], [136, 50], [122, 60]], p.grey, true);
    n(6, (i) => p.oval(40 + i * 17, 80 + (i % 2) * 18, 4, 7, p.fill(0, 0.8)));
  },
  meteorit: (p) => {
    p.path([[46, 36], [84, 20], [122, 42], [130, 76], [100, 100], [54, 96], [30, 68]], p.fill(4, 0.45), true);
    p.disc(70, 54, 9, p.grey);
    p.disc(100, 72, 12, p.grey);
    p.disc(62, 80, 5, p.grey);
  },
};
