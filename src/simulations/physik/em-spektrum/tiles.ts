/** Fotos: Zuordnung, Bildunterschriften, Kacheln und gezeichnete Ersatzgrafiken. */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measure, text, wrap, type View } from './common';

export const IMAGES = {
  mikro: 'mikrowelle.webp',
  radio: 'radio.webp',
  xray: 'roentgengeraet.webp',
  earth: 'erde.webp',
  moon: 'mond.webp',
  sun: 'sonne.webp',
  stars: 'sternenhimmel.webp',
  phone: 'handy.webp',
  remote: 'fernbedienung.webp',
  router: 'router.webp',
  gpssat: 'gps-satellit.webp',
  dish: 'satellitenschuessel.webp',
  thermal: 'waermebild-person.webp',
  bulb: 'gluehlampe.webp',
  led: 'led-lampe.webp',
  cream: 'sonnencreme.webp',
  shades: 'sonnenbrille.webp',
  tv: 'fernseher.webp',
  prism: 'prisma.webp',
  plane: 'flugzeug.webp',
  window: 'fenster-beschlagen.webp',
  lead: 'bleiblock.webp',
  geiger: 'zaehlrohr.webp',
  camera: 'kamera.webp',
  scope: 'oszilloskop.webp',
  speaker: 'lautsprecher.webp',
  water: 'wasser.webp',
  alu: 'aluplatte.webp',
  paper: 'papier.webp',
  solar: 'solarpanel.webp',
  uvlamp: 'uv-lampe.webp',
  tower: 'funkturm.webp',
  mast: 'mobilfunkmast.webp',
  yagi: 'dachantenne.webp',
  walkie: 'funkgeraet.webp',
  radar: 'radaranlage.webp',
  radiotel: 'radioteleskop.webp',
  fibre: 'glasfaser.webp',
  irthermo: 'infrarot-thermometer.webp',
  dipolekit: 'hertz-dipol.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Bildunterschriften (Deutsch, Englisch). */
export const CAPTIONS: Record<ImageKey, readonly [string, string]> = {
  mikro: ['Mikrowellenherd', 'microwave oven'],
  radio: ['Radio', 'radio'],
  xray: ['Röntgengerät', 'X-ray unit'],
  earth: ['Erde', 'Earth'],
  moon: ['Mond', 'Moon'],
  sun: ['Sonne', 'Sun'],
  stars: ['Sternenhimmel', 'starry sky'],
  phone: ['Handy', 'mobile phone'],
  remote: ['Fernbedienung', 'remote control'],
  router: ['WLAN-Router', 'Wi-Fi router'],
  gpssat: ['GPS-Satellit', 'GPS satellite'],
  dish: ['Satellitenschüssel', 'satellite dish'],
  thermal: ['Wärmebild', 'thermal image'],
  bulb: ['Glühlampe', 'incandescent lamp'],
  led: ['LED-Lampe', 'LED lamp'],
  cream: ['Sonnencreme', 'sunscreen'],
  shades: ['Sonnenbrille', 'sunglasses'],
  tv: ['Fernseher', 'television'],
  prism: ['Prisma', 'prism'],
  plane: ['Flugzeug', 'aeroplane'],
  window: ['Fensterscheibe', 'window pane'],
  lead: ['Bleiblock', 'lead block'],
  geiger: ['Zählrohr', 'Geiger counter tube'],
  camera: ['Kamera', 'camera'],
  scope: ['Oszilloskop', 'oscilloscope'],
  speaker: ['Lautsprecher', 'loudspeaker'],
  water: ['Wasser', 'water'],
  alu: ['Aluminiumplatte', 'aluminium plate'],
  paper: ['Papier', 'paper'],
  solar: ['Solarmodul', 'solar panel'],
  uvlamp: ['UV-Lampe', 'UV lamp'],
  tower: ['Sendemast', 'broadcast mast'],
  mast: ['Mobilfunkmast', 'mobile phone mast'],
  yagi: ['Dachantenne', 'rooftop antenna'],
  walkie: ['Funkgerät', 'two-way radio'],
  radar: ['Radaranlage', 'radar station'],
  radiotel: ['Radioteleskop', 'radio telescope'],
  fibre: ['Glasfaserkabel', 'optical fibre cable'],
  irthermo: ['Infrarot-Thermometer', 'infrared thermometer'],
  dipolekit: ['Versuchsdipol', 'demonstration dipole'],
};

export const caption = (v: Pick<View, 'lang'>, k: ImageKey): string => CAPTIONS[k][v.lang === 'de' ? 0 : 1];

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, label = ''): void {
  const g = v.g;
  const th = v.th;
  const capLines = label ? wrap(v, label, r.w - 4, 12).slice(0, 2) : [];
  const capH = capLines.length ? capLines.length * 15 + 4 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(20, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.07 : 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min((pic.w - 6) / img.naturalWidth, (pic.h - 6) / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
  } else withPen(v, pic, DRAWINGS[key]);
  g.restore();
  capLines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, pic.y + pic.h + 14 + k * 15, { size: 12, color: th.muted, align: 'center' }));
}

/**
 * Fotos nebeneinander, mittig in `r`; bei zu wenig Platz entfällt die Reihe. Mit `ids`
 * sind die Kacheln antippbar (auch per Tastatur). Gibt die Höhe zurück.
 */
export function photos(v: View, r: Rect, list: readonly ImageKey[], o: { maxH?: number; ids?: readonly string[]; active?: string } = {}): number {
  if (r.h < 56 || r.w < 90 || !list.length) return 0;
  const maxH = o.maxH ?? 190;
  let n = Math.min(list.length, Math.max(1, Math.floor((r.w + 8) / 104)));
  // Kacheln so breit, dass auch lange Wörter der Unterschrift hineinpassen
  const longest = (k: ImageKey) => Math.max(...caption(v, k).split(' ').map((w) => measure(v, w, 12)));
  while (n > 1 && (r.w - (n - 1) * 8) / n < Math.max(...list.slice(0, n).map(longest)) + 6) n--;
  const items = list.slice(0, n);
  const tw = Math.min(250, (r.w - (n - 1) * 8) / n);
  const capH = Math.max(...items.map((k) => Math.min(2, wrap(v, caption(v, k), tw - 4, 12).length))) * 15 + 4;
  const withCaption = r.h - capH >= 50;
  const h = Math.min(maxH + (withCaption ? capH : 0), r.h);
  const x0 = r.x + (r.w - n * tw - (n - 1) * 8) / 2;
  const y0 = r.y + Math.max(0, (r.h - h) / 2);
  items.forEach((k, i) => {
    const rr: Rect = { x: x0 + i * (tw + 8), y: y0, w: tw, h };
    drawTile(v, rr, k, withCaption ? caption(v, k) : '');
    const id = o.ids?.[i];
    if (id) {
      if (id === o.active) outline(v, { x: rr.x, y: rr.y, w: rr.w, h: h - (withCaption ? capH : 0) });
      v.hit(id, rr, caption(v, k));
    }
  });
  return h;
}

/** Rahmen um die gewählte Kachel. */
export function outline(v: View, r: Rect): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 8);
  g.strokeStyle = v.th.series[0]!;
  g.lineWidth = 2.5;
  g.stroke();
  g.restore();
}

/** Foto freistehend (ohne Kachel) oder Ersatzgrafik, z. B. als Gegenstand in einer Szene. */
export function picture(v: View, r: Rect, key: ImageKey): void {
  if (r.w < 6 || r.h < 6) return;
  const img = v.image(key);
  if (img && img.naturalWidth > 0) drawImageFit(v.g, img, r);
  else withPen(v, r, DRAWINGS[key]);
}

/* ---------------- Ersatzgrafiken auf 160 × 120 ---------------- */

interface Pen {
  g: CanvasRenderingContext2D;
  fill: (i: number, a: number) => string;
  grey: string;
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  path: (pts: readonly (readonly [number, number])[], f?: string, close?: boolean) => void;
}

function withPen(v: View, r: Rect, draw: (p: Pen) => void): void {
  const g = v.g;
  const th = v.th;
  const s = Math.min(r.w / 160, r.h / 120) * 0.94;
  const grey = withAlpha(th.muted, 0.28);
  g.save();
  g.translate(r.x + (r.w - 160 * s) / 2, r.y + (r.h - 120 * s) / 2);
  g.scale(s, s);
  g.lineWidth = 2;
  g.strokeStyle = th.muted;
  g.lineJoin = 'round';
  const paint = (f?: string) => {
    g.fillStyle = f ?? grey;
    g.fill();
    g.stroke();
  };
  draw({
    g,
    grey,
    fill: (i, a) => withAlpha(th.series[i]!, a),
    box: (x, y, w, h, rad = 3, f) => {
      roundRect(g, x, y, w, h, rad);
      paint(f);
    },
    disc: (x, y, rad, f) => {
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      paint(f);
    },
    path: (pts, f, close = false) => {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      if (close) g.closePath();
      if (close || f) paint(f);
      else g.stroke();
    },
  });
  g.restore();
}

const vessel = (p: Pen, x: number, y: number, w: number, h: number, level: number): void => {
  p.box(x, y + h * (1 - level), w, h * level, 2, p.fill(0, 0.4));
  p.path([[x, y], [x, y + h], [x + w, y + h], [x + w, y]]);
};

/** Gezeichneter Mast mit Querstreben. */
const lattice = (p: Pen, x: number, top: number, bottom: number): void => {
  p.path([[x - 18, bottom], [x - 5, top]]);
  p.path([[x + 18, bottom], [x + 5, top]]);
  for (let k = 0; k < 5; k++) {
    const y0 = bottom - ((bottom - top) * k) / 5;
    const y1 = bottom - ((bottom - top) * (k + 1)) / 5;
    const h0 = 18 - (13 * k) / 5;
    const h1 = 18 - (13 * (k + 1)) / 5;
    p.path([[x - h0, y0], [x + h1, y1]]);
    p.path([[x + h0, y0], [x - h1, y1]]);
  }
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  mikro: (p) => {
    p.box(16, 30, 128, 68, 6);
    p.box(24, 38, 82, 52, 4, p.fill(4, 0.6));
    p.disc(126, 48, 6);
    p.disc(126, 72, 6);
  },
  radio: (p) => {
    p.path([[112, 40], [142, 8]]);
    p.box(20, 40, 120, 66, 10, p.fill(3, 0.3));
    p.disc(52, 74, 22);
    p.disc(108, 74, 14);
  },
  xray: (p) => {
    p.box(30, 96, 110, 10, 3);
    p.box(36, 18, 14, 80, 3);
    p.box(36, 18, 70, 12, 3);
    p.box(90, 28, 30, 24, 5, p.fill(3, 0.5));
    p.path([[105, 52], [80, 92], [130, 92]], p.fill(3, 0.2), true);
  },
  earth: (p) => {
    p.disc(80, 62, 46, p.fill(0, 0.5));
    p.path([[58, 30], [82, 34], [90, 56], [70, 68], [54, 54]], p.fill(2, 0.6), true);
    p.path([[88, 74], [112, 66], [108, 90], [94, 98]], p.fill(2, 0.6), true);
  },
  moon: (p) => {
    p.disc(80, 62, 44, p.grey);
    p.disc(66, 50, 9);
    p.disc(94, 76, 12);
    p.disc(92, 42, 5);
  },
  sun: (p) => {
    p.disc(80, 62, 34, p.fill(3, 0.7));
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      p.path([[80 + 42 * Math.cos(a), 62 + 42 * Math.sin(a)], [80 + 54 * Math.cos(a), 62 + 54 * Math.sin(a)]]);
    }
  },
  stars: (p) => {
    p.box(10, 14, 140, 94, 8, p.fill(4, 0.5));
    for (const [x, y] of [[30, 32], [64, 54], [96, 28], [124, 66], [44, 88], [88, 84], [134, 36]] as const) p.disc(x, y, 3, p.fill(3, 0.9));
  },
  phone: (p) => {
    p.box(56, 10, 48, 100, 10, p.fill(4, 0.5));
    p.box(62, 22, 36, 70, 3);
  },
  remote: (p) => {
    p.box(62, 8, 36, 106, 14, p.fill(4, 0.5));
    for (let y = 30; y < 100; y += 16) for (const x of [72, 88]) p.disc(x, y, 4);
  },
  router: (p) => {
    p.box(24, 66, 112, 32, 8);
    p.path([[46, 66], [38, 16]]);
    p.path([[114, 66], [122, 16]]);
    for (const x of [60, 74, 88]) p.disc(x, 82, 3, p.fill(2, 0.9));
  },
  gpssat: (p) => {
    p.box(64, 46, 32, 32, 4, p.fill(3, 0.5));
    p.box(8, 50, 52, 22, 2, p.fill(0, 0.5));
    p.box(100, 50, 52, 22, 2, p.fill(0, 0.5));
    p.disc(80, 36, 9);
  },
  dish: (p) => {
    p.path([[34, 14], [74, 34], [86, 70], [70, 100], [44, 70]], p.grey, true);
    p.path([[62, 62], [116, 56]]);
    p.disc(118, 56, 6);
    p.path([[58, 92], [58, 114]]);
  },
  thermal: (p) => {
    p.box(50, 8, 60, 106, 6, p.fill(4, 0.3));
    p.disc(80, 28, 12, p.fill(3, 0.9));
    p.box(68, 42, 24, 36, 9, p.fill(1, 0.8));
    p.box(68, 78, 10, 32, 4, p.fill(3, 0.6));
    p.box(82, 78, 10, 32, 4, p.fill(3, 0.6));
  },
  bulb: (p) => {
    p.disc(80, 46, 32, p.fill(3, 0.45));
    p.box(68, 76, 24, 28, 3, p.grey);
    p.path([[72, 58], [76, 40], [80, 52], [84, 40], [88, 58]]);
  },
  led: (p) => {
    p.disc(80, 42, 30, p.fill(0, 0.12));
    p.path([[55, 58], [68, 82], [92, 82], [105, 58]], p.grey, true);
    p.box(68, 82, 24, 26, 3);
  },
  cream: (p) => {
    p.path([[58, 14], [102, 14], [94, 92], [66, 92]], p.fill(3, 0.4), true);
    p.box(66, 92, 28, 18, 3);
  },
  shades: (p) => {
    p.box(18, 44, 52, 34, 14, p.fill(4, 0.75));
    p.box(90, 44, 52, 34, 14, p.fill(4, 0.75));
    p.path([[70, 54], [80, 48], [90, 54]]);
  },
  tv: (p) => {
    p.box(18, 16, 124, 78, 4, p.fill(0, 0.4));
    p.box(72, 94, 16, 10, 1);
    p.box(52, 104, 56, 6, 2);
  },
  prism: (p) => {
    p.path([[80, 14], [134, 102], [26, 102]], p.fill(0, 0.15), true);
    p.path([[8, 70], [62, 62]]);
    p.path([[62, 62], [152, 88]]);
  },
  plane: (p) => {
    p.box(16, 52, 124, 18, 9);
    p.path([[62, 62], [40, 100], [56, 100], [96, 64]], p.grey, true);
    p.path([[120, 54], [140, 28], [148, 28], [138, 56]], p.grey, true);
  },
  window: (p) => {
    p.box(30, 8, 100, 108, 3, p.fill(0, 0.18));
    p.path([[80, 8], [80, 116]]);
    p.path([[30, 62], [130, 62]]);
  },
  lead: (p) => {
    p.path([[36, 34], [56, 18], [124, 18], [104, 34]], p.grey, true);
    p.box(36, 34, 68, 74, 2, p.fill(4, 0.6));
    p.path([[104, 34], [124, 18], [124, 92], [104, 108]], p.grey, true);
  },
  geiger: (p) => {
    p.box(16, 34, 70, 56, 6, p.fill(4, 0.3));
    p.box(24, 42, 54, 20, 2);
    p.path([[86, 62], [100, 40], [114, 70]]);
    p.box(112, 62, 36, 14, 6);
  },
  camera: (p) => {
    p.box(22, 36, 116, 66, 8, p.fill(4, 0.6));
    p.box(46, 24, 34, 14, 3);
    p.disc(92, 68, 26);
    p.disc(92, 68, 14, p.fill(0, 0.5));
  },
  scope: (p) => {
    p.box(12, 26, 136, 80, 8);
    p.box(22, 36, 80, 58, 3, p.fill(2, 0.2));
    p.path([[24, 66], [38, 46], [52, 66], [66, 86], [80, 66], [94, 46], [100, 56]]);
    p.disc(126, 50, 8);
    p.disc(126, 78, 8);
  },
  speaker: (p) => {
    p.box(46, 8, 68, 106, 6, p.fill(4, 0.6));
    p.disc(80, 34, 13);
    p.disc(80, 80, 25);
    p.disc(80, 80, 8);
  },
  water: (p) => vessel(p, 50, 18, 60, 90, 0.72),
  alu: (p) => {
    p.path([[52, 14], [112, 22], [112, 108], [52, 100]], p.fill(4, 0.35), true);
  },
  paper: (p) => {
    p.path([[42, 10], [106, 10], [122, 26], [122, 112], [42, 112]], p.fill(0, 0.06), true);
    for (let y = 36; y < 100; y += 12) p.path([[54, y], [110, y]]);
  },
  solar: (p) => {
    p.path([[38, 22], [148, 22], [126, 84], [12, 84]], p.fill(0, 0.55), true);
    p.path([[72, 22], [48, 84]]);
    p.path([[110, 22], [88, 84]]);
    p.path([[25, 53], [137, 53]]);
    p.path([[44, 84], [44, 108]]);
    p.path([[104, 84], [104, 108]]);
  },
  uvlamp: (p) => {
    p.box(30, 24, 100, 30, 12, p.fill(4, 0.5));
    p.box(40, 46, 80, 10, 5, p.fill(0, 0.6));
    p.path([[46, 58], [28, 108], [132, 108], [114, 58]], p.fill(0, 0.15), true);
  },
  tower: (p) => {
    lattice(p, 80, 26, 112);
    p.box(78, 6, 4, 20, 1, p.fill(1, 0.7));
  },
  mast: (p) => {
    lattice(p, 80, 34, 112);
    for (const x of [66, 77, 88]) p.box(x, 10, 7, 30, 2, p.fill(4, 0.4));
  },
  yagi: (p) => {
    p.path([[80, 112], [80, 56]]);
    p.path([[24, 56], [138, 56]]);
    for (const [x, h] of [[30, 26], [52, 24], [74, 22], [96, 20], [118, 18]] as const) p.path([[x, 56 - h], [x, 56 + h]]);
  },
  walkie: (p) => {
    p.box(58, 32, 44, 82, 8, p.fill(4, 0.6));
    p.box(66, 8, 8, 26, 3);
    p.box(66, 44, 28, 20, 2, p.fill(2, 0.3));
    for (let y = 76; y < 102; y += 8) p.path([[68, y], [92, y]]);
  },
  radar: (p) => {
    p.box(62, 78, 36, 34, 3);
    p.path([[24, 30], [66, 66], [110, 66], [136, 34]], p.fill(4, 0.3), false);
    p.path([[24, 30], [80, 48], [136, 34]]);
    p.path([[80, 48], [80, 78]]);
  },
  radiotel: (p) => {
    p.path([[26, 28], [52, 62], [96, 70], [138, 46]], p.fill(0, 0.15), false);
    p.path([[26, 28], [138, 46]]);
    p.path([[80, 37], [86, 12]]);
    p.path([[62, 112], [80, 68], [98, 112]]);
  },
  fibre: (p) => {
    p.path([[12, 100], [50, 92], [70, 66], [96, 56]]);
    for (const [x, y] of [[138, 22], [146, 44], [132, 62], [116, 20]] as const) {
      p.path([[96, 56], [x, y]]);
      p.disc(x, y, 4, p.fill(3, 0.9));
    }
  },
  irthermo: (p) => {
    p.box(36, 30, 86, 34, 9, p.fill(3, 0.5));
    p.path([[62, 64], [88, 64], [80, 108], [56, 108]], p.grey, true);
    p.disc(124, 47, 9);
  },
  dipolekit: (p) => {
    p.box(18, 36, 58, 7, 3, p.fill(4, 0.5));
    p.box(84, 36, 58, 7, 3, p.fill(4, 0.5));
    p.disc(80, 40, 9, p.fill(3, 0.8));
    p.path([[80, 50], [80, 108]]);
    p.box(56, 108, 48, 8, 3);
  },
};
