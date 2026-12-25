/** Fotos: Zuordnung, Bildunterschriften, Kacheln und gezeichnete Ersatzgrafiken. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { lightCss, measure, text, wrap, type View } from './common';

export const IMAGES = {
  // Teile der Zeichnungen
  prism: 'prisma.webp',
  meadow: 'regenwiese.webp',
  viewer: 'person-ruecken.webp',
  monitor: 'monitor.webp',
  slitlamp: 'experimentierleuchte.webp',
  loupe: 'lupe.webp',
  lamp: 'haengelampe.webp',
  apple: 'apfel.webp',
  leaf: 'blatt.webp',
  banana: 'banane.webp',
  sky: 'heft.webp',
  paper: 'papier.webp',
  coal: 'kohle.webp',
  // aus anderen Simulationen übernommen
  torch: 'taschenlampe.webp',
  spots: 'scheinwerfer.webp',
  stage: 'buehne.webp',
  phone: 'handy.webp',
  tv: 'fernseher.webp',
  laptop: 'laptop.webp',
  paints: 'tuschkasten.webp',
  fan: 'farbfaecher.webp',
  eye: 'auge.webp',
  parrot: 'papagei.webp',
  fruit: 'obstschale.webp',
  sodium: 'natriumdampflampe.webp',
  sunflower: 'sonnenblume.webp',
  daysky: 'himmel.webp',
  dusk: 'himmel-abend.webp',
  sea: 'meer.webp',
  cd: 'cd.webp',
  sunglasses: 'sonnenbrille.webp',
  sun: 'sonne.webp',
  // Runde 178
  rainbow: 'regenbogen.webp',
  spray: 'spruehregenbogen.webp',
  drop: 'regentropfen.webp',
  crystal: 'kristallprisma.webp',
  inks: 'druckerpatronen.webp',
  glass: 'buntglasfenster.webp',
  macro: 'bildpunkte-makro.webp',
  gels: 'farbfolien.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Bildunterschriften (Deutsch, Englisch). */
export const CAPTIONS: Record<ImageKey, readonly [string, string]> = {
  prism: ['Glasprisma', 'glass prism'],
  meadow: ['Regenfront', 'rain front'],
  viewer: ['Beobachter', 'observer'],
  monitor: ['Bildschirm', 'screen'],
  slitlamp: ['Experimentierleuchte', 'experiment lamp'],
  loupe: ['Lupe', 'magnifying glass'],
  lamp: ['Lampe', 'lamp'],
  apple: ['Apfel', 'apple'],
  leaf: ['Blatt', 'leaf'],
  banana: ['Banane', 'banana'],
  sky: ['Heft', 'exercise book'],
  paper: ['Papier', 'paper'],
  coal: ['Kohle', 'coal'],
  torch: ['Taschenlampe', 'torch'],
  spots: ['Scheinwerfer in Rot, Grün, Blau', 'red, green, blue spotlights'],
  stage: ['Bühnenlicht', 'stage lighting'],
  phone: ['Handy', 'phone'],
  tv: ['Fernseher', 'TV set'],
  laptop: ['Laptop', 'laptop'],
  paints: ['Tuschkasten', 'paint box'],
  fan: ['Farbfächer', 'colour fan'],
  eye: ['Auge', 'eye'],
  parrot: ['bunte Federn', 'colourful feathers'],
  fruit: ['Obstschale', 'fruit bowl'],
  sodium: ['Natriumdampflampe', 'sodium lamp'],
  sunflower: ['Sonnenblume', 'sunflower'],
  daysky: ['Himmel am Tag', 'daytime sky'],
  dusk: ['Abendhimmel', 'evening sky'],
  sea: ['Meer', 'sea'],
  cd: ['CD (Beugung)', 'CD (diffraction)'],
  sunglasses: ['Sonnenbrille', 'sunglasses'],
  sun: ['Sonne', 'Sun'],
  rainbow: ['Regenbogen', 'rainbow'],
  spray: ['Sprühnebel', 'water spray'],
  drop: ['Wassertropfen', 'water drops'],
  crystal: ['Spektrum an der Wand', 'spectrum on a wall'],
  inks: ['Druckerpatronen', 'printer cartridges'],
  glass: ['Buntglasfenster', 'stained-glass window'],
  macro: ['Bildpunkte vergrößert', 'pixels magnified'],
  gels: ['Farbfolien', 'colour filter sheets'],
};

export const caption = (v: Pick<View, 'lang'>, k: ImageKey): string => CAPTIONS[k][v.lang === 'de' ? 0 : 1];

const aspectOf = (v: View, k: ImageKey): number => {
  const img = v.image(k);
  return img && img.naturalWidth > 0 ? Math.max(0.6, Math.min(2.4, img.naturalWidth / img.naturalHeight)) : 4 / 3;
};

/** Kachel mit Foto (ganz sichtbar, nichts angeschnitten) oder Ersatzgrafik und Bildunterschrift. */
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
  } else withPen(v, pic, DRAWINGS[key] ?? generic);
  g.restore();
  capLines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, pic.y + pic.h + 14 + k * 15, { size: 12, color: th.muted, align: 'center' }));
}

/** Fotos nebeneinander, mittig in `r`; Breite nach Bildformat. Gibt die Höhe zurück. */
export function photos(v: View, r: Rect, list: readonly ImageKey[], maxH = 180): number {
  if (r.h < 56 || r.w < 90 || !list.length) return 0;
  let n = list.length;
  const gap = 8;
  const minW = v.compact ? 92 : 120;
  while (n > 1 && (r.w - (n - 1) * gap) / n < minW) n--;
  const items = list.slice(0, n);
  const longest = (k: ImageKey) => Math.max(...caption(v, k).split(' ').map((w) => measure(v, w, 12)));
  const capH = 2 * 15 + 4;
  const withCaption = r.h - capH >= 48;
  const picH = Math.min(maxH, r.h - (withCaption ? capH : 0));
  let widths = items.map((k) => Math.max(picH * aspectOf(v, k) + 6, withCaption ? longest(k) + 8 : 0, 80));
  const total = widths.reduce((a, b) => a + b, 0) + (n - 1) * gap;
  if (total > r.w) {
    const f = (r.w - (n - 1) * gap) / widths.reduce((a, b) => a + b, 0);
    widths = widths.map((w) => w * f);
  }
  // Unterschriften dürfen höchstens zwei Zeilen brauchen
  if (withCaption)
    widths = widths.map((w, i) => {
      while (w < r.w / n && wrap(v, caption(v, items[i]!), w - 4, 12).length > 2) w += 6;
      return w;
    });
  const sum = widths.reduce((a, b) => a + b, 0) + (n - 1) * gap;
  const lines = withCaption ? Math.max(...items.map((k, i) => Math.min(2, wrap(v, caption(v, k), widths[i]! - 4, 12).length))) : 0;
  const h = picH + (withCaption ? lines * 15 + 4 : 0);
  let x = r.x + (r.w - sum) / 2;
  const y = r.y + Math.max(0, (r.h - h) / 2);
  items.forEach((k, i) => {
    drawTile(v, { x, y, w: widths[i]!, h }, k, withCaption ? caption(v, k) : '');
    x += widths[i]! + gap;
  });
  return h;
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

const BOW = [650, 590, 570, 530, 470, 430];
function bow(p: Pen, cx: number, cy: number, R: number): void {
  p.g.lineWidth = 5;
  BOW.forEach((nm, i) => {
    p.g.strokeStyle = lightCss(nm);
    p.g.beginPath();
    p.g.arc(cx, cy, R - i * 5, Math.PI, 2 * Math.PI);
    p.g.stroke();
  });
}
const lamp = (p: Pen) => {
  p.path([[55, 30], [105, 30], [125, 70], [35, 70]], p.fill(1, 0.45), true);
  p.disc(80, 78, 10, p.fill(3, 0.7));
  p.path([[80, 10], [80, 30]]);
};
const screen = (p: Pen) => {
  p.box(20, 15, 120, 76, 6);
  p.box(27, 22, 106, 62, 2, p.fill(0, 0.4));
  p.box(62, 94, 36, 6);
};
const torch = (p: Pen) => {
  p.box(20, 45, 80, 30, 6);
  p.path([[100, 45], [130, 32], [130, 88], [100, 75]], p.fill(1, 0.4), true);
};
const sunglasses = (p: Pen) => {
  p.disc(48, 62, 27, p.grey);
  p.disc(112, 62, 27, p.grey);
  p.path([[75, 58], [85, 58]]);
  p.path([[22, 55], [8, 40]]);
  p.path([[138, 55], [152, 40]]);
};
const generic = (p: Pen) => {
  p.box(30, 25, 100, 70, 8);
  p.disc(80, 60, 18, p.fill(0, 0.4));
};
const bowScene = (p: Pen) => {
  p.box(8, 8, 144, 104, 6, p.fill(0, 0.18));
  bow(p, 80, 96, 60);
  p.box(8, 96, 144, 16, 3, p.fill(2, 0.45));
};

const DRAWINGS: Partial<Record<ImageKey, (p: Pen) => void>> = {
  lamp,
  slitlamp: torch,
  torch,
  sodium: (p) => {
    p.path([[50, 112], [50, 30], [100, 24]]);
    p.box(90, 18, 40, 16, 8, p.fill(1, 0.8));
  },
  spots: (p) => {
    [30, 80, 130].forEach((x, i) => {
      p.path([[x, 90], [x - 24, 15], [x + 24, 15]], lightCss([650, 540, 450][i]!, 0.35), true);
      p.box(x - 10, 90, 20, 18, 4);
    });
  },
  stage: (p) => {
    p.box(10, 85, 140, 22, 3);
    [40, 80, 120].forEach((x, i) => p.path([[x, 10], [x - 18, 85], [x + 18, 85]], lightCss([650, 540, 450][i]!, 0.35), true));
  },
  phone: (p) => {
    p.box(55, 8, 50, 104, 9);
    p.box(60, 18, 40, 82, 3, p.fill(0, 0.4));
  },
  tv: screen,
  monitor: screen,
  laptop: (p) => {
    p.box(34, 15, 92, 66, 5);
    p.box(40, 21, 80, 54, 2, p.fill(0, 0.4));
    p.path([[34, 81], [126, 81], [146, 100], [14, 100]], p.grey, true);
  },
  paints: (p) => {
    p.box(15, 35, 130, 55, 7);
    [650, 580, 540, 470].forEach((nm, i) => p.disc(33 + i * 31, 62, 12, lightCss(nm, 0.9)));
  },
  fan: (p) => {
    [650, 600, 575, 540, 490, 460, 420].forEach((nm, i) => {
      const a = Math.PI * (1.08 + (i * 0.84) / 6);
      p.path([[80, 100], [80 + 66 * Math.cos(a - 0.07), 100 + 66 * Math.sin(a - 0.07)], [80 + 66 * Math.cos(a + 0.07), 100 + 66 * Math.sin(a + 0.07)]], lightCss(nm, 0.9), true);
    });
  },
  eye: (p) => {
    p.path([[15, 60], [50, 32], [110, 32], [145, 60], [110, 88], [50, 88]], p.grey, true);
    p.disc(80, 60, 22, p.fill(0, 0.6));
    p.disc(80, 60, 9, p.g.strokeStyle as string);
  },
  parrot: (p) => {
    p.disc(78, 40, 18, p.fill(3, 0.6));
    p.path([[68, 52], [105, 58], [118, 105], [86, 95]], p.fill(0, 0.6), true);
    p.path([[58, 38], [42, 46], [62, 52]], p.grey, true);
    p.path([[30, 98], [130, 90]]);
  },
  fruit: (p) => {
    p.disc(55, 55, 20, p.fill(3, 0.6));
    p.disc(100, 52, 19, p.fill(1, 0.6));
    p.path([[20, 68], [140, 68], [118, 104], [42, 104]], p.grey, true);
  },
  sunflower: (p) => {
    p.path([[80, 112], [80, 55]]);
    for (let i = 0; i < 10; i++) p.disc(80 + 24 * Math.cos((i * Math.PI) / 5), 40 + 24 * Math.sin((i * Math.PI) / 5), 9, p.fill(1, 0.7));
    p.disc(80, 40, 17, p.grey);
  },
  daysky: (p) => {
    p.box(8, 8, 144, 104, 6, p.fill(0, 0.4));
    p.disc(55, 50, 14, p.grey);
    p.disc(72, 46, 18, p.grey);
    p.disc(90, 52, 13, p.grey);
  },
  dusk: (p) => {
    p.box(8, 8, 144, 104, 6, p.fill(1, 0.3));
    p.disc(80, 82, 18, p.fill(3, 0.8));
    p.box(8, 82, 144, 30, 3, p.grey);
  },
  sea: (p) => {
    p.box(8, 8, 144, 52, 6, p.fill(0, 0.18));
    p.box(8, 60, 144, 52, 6, p.fill(0, 0.55));
    p.path([[30, 80], [50, 76], [70, 80]]);
    p.path([[90, 95], [110, 91], [130, 95]]);
  },
  sun: (p) => {
    p.disc(80, 60, 26, p.fill(1, 0.8));
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      p.path([[80 + 33 * Math.cos(a), 60 + 33 * Math.sin(a)], [80 + 48 * Math.cos(a), 60 + 48 * Math.sin(a)]]);
    }
  },
  cd: (p) => {
    p.disc(80, 60, 48);
    p.disc(80, 60, 12, p.grey);
    p.path([[95, 25], [118, 48]]);
  },
  sunglasses,
  rainbow: bowScene,
  meadow: bowScene,
  spray: (p) => {
    bowScene(p);
    p.path([[10, 40], [45, 55]]);
  },
  drop: (p) => {
    [[55, 55, 22], [105, 72, 16], [100, 35, 10]].forEach(([x, y, r]) => p.disc(x!, y!, r!, p.fill(0, 0.3)));
  },
  crystal: (p) => {
    p.path([[30, 20], [55, 70], [5, 70]], p.fill(0, 0.2), true);
    BOW.forEach((nm, i) => {
      p.g.fillStyle = lightCss(nm);
      p.g.fillRect(100, 25 + i * 11, 40, 9);
    });
  },
  inks: (p) => {
    [490, 0, 575].forEach((nm, i) => {
      p.box(18 + i * 44, 35, 36, 62, 4, nm ? lightCss(nm, 0.85) : p.fill(3, 0.7));
      p.box(28 + i * 44, 24, 16, 11, 2);
    });
  },
  glass: (p) => {
    p.path([[30, 112], [30, 45], [80, 8], [130, 45], [130, 112]], p.grey, true);
    [650, 580, 530, 460].forEach((nm, i) => p.box(38 + (i % 2) * 44, 48 + Math.floor(i / 2) * 30, 40, 27, 2, lightCss(nm, 0.75)));
  },
  macro: (p) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) [650, 540, 450].forEach((nm, k) => p.box(14 + i * 34 + k * 10, 20 + j * 30, 8, 24, 2, lightCss(nm, 0.9)));
  },
  gels: (p) => {
    [650, 540, 460].forEach((nm, i) => p.box(25 + i * 30, 25 + i * 12, 55, 60, 4, lightCss(nm, 0.5)));
  },
  apple: (p) => p.disc(80, 62, 34, p.fill(3, 0.7)),
  leaf: (p) => p.path([[30, 90], [60, 30], [130, 25], [105, 85]], p.fill(2, 0.6), true),
  prism: (p) => p.path([[80, 15], [135, 100], [25, 100]], p.fill(0, 0.2), true),
};
