/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  laser: 'laser.webp',
  leuchte: 'experimentierleuchte.webp',
  brille: 'sonnenbrille.webp',
  kino: '3d-brille.webp',
  lcd: 'lcd-anzeige.webp',
  seife: 'seifenblasen.webp',
  cd: 'cd.webp',
  router: 'netzrouter.webp',
  kabel: 'netzwerkkabel.webp',
  server: 'server.webp',
  mano: 'manometer.webp',
  pumpe: 'luftpumpe.webp',
  glasrohr: 'quarzglas.webp',
  zaehler: 'handzaehler.webp',
  uhr: 'stoppuhr.webp',
  wuerfel: 'spielwuerfel.webp',
  muenze: 'muenze-kopf.webp',
  labyrinth: 'heckenlabyrinth.webp',
  kamera: 'kamera.webp',
  auge: 'auge.webp',
  teiler: 'strahlteiler-wuerfel.webp',
  spiegel: 'laborspiegel.webp',
  detektor: 'photodetektor.webp',
  quelle: 'einzelphotonenquelle.webp',
  plaettchen: 'glasplaettchen.webp',
  polhalter: 'polfilter-im-halter.webp',
  zelle: 'gaszelle.webp',
  faser: 'glasfaserspule.webp',
  modulator: 'lichtmodulator.webp',
  schutz: 'laserschutzbrille.webp',
  aufbau: 'interferometer-aufbau.webp',
  welle: 'gravitationswellendetektor.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift (höchstens drei Zeilen). */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 2, 12).slice(0, 3) : [];
  const capH = capLines.length ? capLines.length * 14 + 3 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(24, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = th.dark ? withAlpha(th.text, 0.09) : withAlpha(th.text, 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min((pic.w - 8) / img.naturalWidth, (pic.h - 6) / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
  } else withPen(v, pic, DRAWINGS[key]);
  g.restore();
  capLines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, pic.y + pic.h + 13 + k * 14, { size: 12, color: th.muted, align: 'center' }));
}

/** Höhe, die eine Bildunterschrift bei der Breite `w` braucht. */
const captionHeight = (v: View, caption: string, w: number): number => (caption ? Math.min(3, wrap(v, caption, w - 2, 12).length) * 14 + 3 : 0);

/**
 * Fotos nebeneinander zwischen `y` und `bottom`, jedes mit Unterschrift (Schlüssel `c_<bild>`).
 * Am Handy passen mindestens zwei bis drei nebeneinander.
 */
export function photos(v: View, x: number, y: number, w: number, bottom: number, list: readonly ImageKey[], maxW = 190): void {
  const avail = bottom - y;
  if (avail < 56 || w < 90 || !list.length) return;
  const n = Math.min(list.length, Math.max(1, Math.floor((w + 8) / 118)));
  const tw = Math.min(maxW, (w - (n - 1) * 8) / n);
  const items = list.slice(0, n);
  const capH = Math.max(...items.map((k) => captionHeight(v, v.tr(`c_${k}`), tw)));
  const withCaption = avail - capH >= 40;
  const h = Math.min(tw * 0.8 + (withCaption ? capH : 0), avail);
  const start = x + (w - n * tw - (n - 1) * 8) / 2;
  items.forEach((k, i) => drawTile(v, { x: start + i * (tw + 8), y, w: tw, h }, k, withCaption ? v.tr(`c_${k}`) : ''));
}

/* ---------------- Ersatzgrafiken auf 160 × 120 ---------------- */

interface Pen {
  g: CanvasRenderingContext2D;
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  path: (pts: readonly (readonly [number, number])[], f?: string, close?: boolean) => void;
  curve: (x0: number, x1: number, y: (x: number) => number) => void;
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
    curve: (x0, x1, y) => {
      g.beginPath();
      for (let x = x0; x <= x1; x += 2) {
        if (x === x0) g.moveTo(x, y(x));
        else g.lineTo(x, y(x));
      }
      g.stroke();
    },
    fill: (i, a = 0.4) => withAlpha(th.series[i]!, th.dark ? Math.min(1, a + 0.1) : a),
    grey: withAlpha(th.text, 0.12),
  });
  g.restore();
}

const lens = (p: Pen, x: number, y: number, r: number): void => {
  p.disc(x, y, r, p.fill(0, 0.2));
  p.disc(x, y, r - 4);
};
const stand = (p: Pen, x: number): void => {
  p.box(x - 4, 74, 8, 26, 2, p.grey);
  p.box(x - 22, 100, 44, 9, 3, p.grey);
};
const tube = (p: Pen, x: number, y: number, w: number, h: number): void => {
  p.box(x, y, w, h, h / 2, p.fill(0, 0.14));
  p.path([[x + 8, y + 5], [x + w - 8, y + 5]]);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  laser: (p) => {
    p.box(14, 46, 92, 28, 6, p.grey);
    p.path([[106, 60], [150, 60]]);
    stand(p, 60);
  },
  leuchte: (p) => {
    p.box(34, 30, 92, 42, 6, p.grey);
    p.box(126, 38, 12, 26, 2, p.fill(3, 0.6));
    for (let i = 0; i < 4; i++) p.path([[48 + i * 10, 38], [48 + i * 10, 62]]);
    stand(p, 80);
  },
  brille: (p) => {
    p.box(20, 46, 52, 32, 14, p.fill(0, 0.55));
    p.box(88, 46, 52, 32, 14, p.fill(0, 0.55));
    p.path([[72, 54], [88, 54]]);
    p.path([[20, 52], [8, 40]]);
    p.path([[140, 52], [152, 40]]);
  },
  kino: (p) => {
    lens(p, 46, 62, 28);
    lens(p, 114, 62, 28);
    p.path([[74, 58], [86, 58]]);
  },
  lcd: (p) => {
    p.box(36, 22, 88, 76, 4, p.grey);
    p.box(44, 30, 72, 60, 2, p.fill(2, 0.25));
    for (let i = 0; i < 7; i++) {
      p.path([[44 + i * 12, 14], [44 + i * 12, 22]]);
      p.path([[44 + i * 12, 98], [44 + i * 12, 106]]);
    }
  },
  seife: (p) => {
    for (const [x, y, r, c] of [[60, 66, 34, 0], [106, 46, 24, 4], [112, 86, 16, 2]] as const) {
      p.disc(x, y, r, p.fill(c, 0.25));
      p.disc(x - r * 0.35, y - r * 0.35, r * 0.15, p.fill(3, 0.7));
    }
  },
  cd: (p) => {
    p.disc(80, 60, 48, p.fill(0, 0.2));
    p.disc(80, 60, 34, p.fill(4, 0.2));
    p.disc(80, 60, 12, p.grey);
  },
  router: (p) => {
    p.box(14, 44, 132, 40, 5, p.grey);
    for (let i = 0; i < 8; i++) p.box(24 + i * 15, 56, 10, 12, 1, p.fill(0, 0.4));
  },
  kabel: (p) => {
    p.curve(16, 116, (x) => 60 + 22 * Math.sin(x / 18));
    p.box(116, 50, 28, 20, 4, p.fill(0, 0.5));
  },
  server: (p) => {
    p.box(52, 8, 56, 104, 4, p.grey);
    for (let i = 0; i < 9; i++) {
      p.path([[58, 18 + i * 10], [102, 18 + i * 10]]);
      p.disc(96, 22 + i * 10, 2, p.fill(2, 0.9));
    }
  },
  mano: (p) => {
    p.disc(80, 52, 40, p.grey);
    p.disc(80, 52, 4, p.fill(0, 0.9));
    p.path([[80, 52], [104, 34]]);
    p.box(72, 92, 16, 20, 2, p.fill(3, 0.6));
  },
  pumpe: (p) => {
    p.box(70, 36, 20, 70, 4, p.grey);
    p.path([[80, 36], [80, 14]]);
    p.path([[56, 14], [104, 14]]);
    p.path([[52, 108], [108, 108]]);
    p.path([[90, 90], [118, 82], [122, 60]]);
  },
  glasrohr: (p) => tube(p, 22, 44, 116, 34),
  zaehler: (p) => {
    p.disc(80, 68, 38, p.grey);
    p.box(56, 58, 48, 20, 3, p.fill(0, 0.3));
    for (let i = 1; i < 4; i++) p.path([[56 + i * 12, 58], [56 + i * 12, 78]]);
    p.disc(80, 18, 10);
    p.box(120, 60, 10, 16, 2, p.grey);
  },
  uhr: (p) => {
    p.disc(80, 68, 40, p.grey);
    p.path([[80, 68], [80, 38]]);
    p.box(72, 14, 16, 12, 2, p.fill(3, 0.6));
  },
  wuerfel: (p) => {
    p.box(46, 30, 68, 68, 12, p.grey);
    for (const [x, y] of [[62, 46], [80, 64], [98, 82], [98, 46], [62, 82]] as const) p.disc(x, y, 6, p.fill(0, 0.9));
  },
  muenze: (p) => {
    p.disc(80, 60, 46, p.fill(3, 0.5));
    p.disc(80, 60, 36);
    p.disc(82, 56, 14, p.fill(3, 0.6));
  },
  labyrinth: (p) => {
    p.box(30, 14, 100, 92, 4, p.fill(2, 0.25));
    for (const [a, b, c, d] of [[44, 28, 116, 28], [116, 28, 116, 92], [44, 28, 44, 76], [44, 92, 96, 92], [60, 44, 100, 44], [60, 44, 60, 76], [100, 44, 100, 76], [76, 60, 76, 76], [60, 76, 76, 76]] as const) p.path([[a, b], [c, d]]);
  },
  kamera: (p) => {
    p.box(26, 36, 108, 64, 8, p.grey);
    p.box(40, 26, 26, 10, 3, p.grey);
    lens(p, 88, 68, 24);
  },
  auge: (p) => {
    p.curve(26, 134, (x) => 60 - 30 * Math.sin(((x - 26) / 108) * Math.PI));
    p.curve(26, 134, (x) => 60 + 30 * Math.sin(((x - 26) / 108) * Math.PI));
    p.disc(80, 60, 17, p.fill(0, 0.5));
    p.disc(80, 60, 7, p.fill(0, 0.9));
  },
  teiler: (p) => {
    p.box(50, 30, 60, 60, 4, p.fill(0, 0.16));
    p.path([[50, 90], [110, 30]]);
    p.path([[10, 60], [150, 60]]);
    p.path([[80, 60], [80, 8]]);
    p.box(56, 92, 48, 12, 3, p.grey);
  },
  spiegel: (p) => {
    p.disc(80, 46, 34, p.grey);
    p.disc(80, 46, 26, p.fill(0, 0.3));
    p.path([[66, 52], [88, 30]]);
    stand(p, 80);
  },
  detektor: (p) => {
    p.box(40, 26, 80, 56, 6, p.grey);
    lens(p, 66, 54, 15);
    p.path([[120, 54], [142, 54], [148, 90]]);
    stand(p, 80);
  },
  quelle: (p) => {
    p.box(30, 36, 86, 56, 8, p.grey);
    p.disc(132, 64, 5, p.fill(3, 0.9));
    p.path([[116, 64], [126, 64]]);
    p.path([[56, 92], [56, 104]]);
    p.path([[92, 92], [92, 104]]);
  },
  plaettchen: (p) => {
    p.path([[56, 18], [108, 30], [108, 90], [56, 78]], p.fill(0, 0.2), true);
    p.path([[56, 18], [62, 16], [114, 28], [108, 30]]);
    stand(p, 82);
  },
  polhalter: (p) => {
    p.disc(80, 46, 34, p.grey);
    p.disc(80, 46, 26, p.fill(4, 0.25));
    for (let i = -2; i <= 2; i++) p.path([[80 + i * 9, 26], [80 + i * 9, 66]]);
    stand(p, 80);
  },
  zelle: (p) => {
    tube(p, 26, 40, 108, 32);
    p.box(18, 38, 12, 36, 2, p.grey);
    p.box(130, 38, 12, 36, 2, p.grey);
    p.path([[80, 40], [80, 16]]);
    p.disc(80, 14, 7, p.fill(3, 0.5));
    stand(p, 80);
  },
  faser: (p) => {
    p.disc(72, 58, 40, p.grey);
    for (const r of [32, 27, 22]) p.disc(72, 58, r);
    p.disc(72, 58, 12, p.fill(0, 0.3));
    p.path([[104, 82], [132, 100], [150, 96]]);
  },
  modulator: (p) => {
    p.box(20, 42, 120, 40, 4, p.grey);
    p.path([[8, 62], [46, 62], [62, 52], [98, 52], [114, 62], [152, 62]]);
    p.path([[46, 62], [62, 72], [98, 72], [114, 62]]);
    for (const x of [68, 92]) p.box(x - 6, 26, 12, 16, 2, p.fill(3, 0.6));
  },
  schutz: (p) => {
    p.box(24, 40, 112, 36, 14, p.fill(2, 0.45));
    p.path([[24, 52], [8, 46]]);
    p.path([[136, 52], [152, 46]]);
    p.path([[74, 76], [80, 68], [86, 76]]);
  },
  aufbau: (p) => {
    p.box(10, 20, 140, 84, 4, p.grey);
    p.path([[20, 82], [118, 82], [118, 36], [146, 36]]);
    p.path([[52, 82], [52, 36], [118, 36], [118, 22]]);
    for (const [x, y] of [[52, 82], [52, 36], [118, 36], [118, 82]] as const) p.path([[x - 7, y + 7], [x + 7, y - 7]]);
  },
  welle: (p) => {
    p.path([[30, 94], [30, 14]]);
    p.path([[30, 94], [146, 94]]);
    p.box(18, 84, 26, 22, 3, p.fill(0, 0.4));
    p.box(24, 8, 12, 12, 2, p.grey);
    p.box(140, 88, 12, 12, 2, p.grey);
  },
};
