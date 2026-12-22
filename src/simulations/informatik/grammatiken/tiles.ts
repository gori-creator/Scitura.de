/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „grammatiken“). Fehlt
 * ein Foto, zeichnet die Kachel die Ersatzgrafik. Regeln, Bäume, Diagramme
 * und Automaten sind immer gezeichnet.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  satzkarten: 'satzbau-karten.webp',
  dominos: 'dominosteine.webp',
  bloecke: 'baukloetze.webp',
  nudeln: 'nudelalphabet.webp',
  weiche: 'modellbahn-weiche.webp',
  etiketten: 'etiketten.webp',
  preisschilder: 'preisschild.webp',
  schild: 'kennzeichen-leer.webp',
  wecker: 'wecker.webp',
  matrjoschka: 'matrjoschka.webp',
  spiegel: 'handspiegel.webp',
  taschenrechner: 'taschenrechner.webp',
  murmeln: 'glasmurmel.webp',
  muenzen: 'muenze.webp',
  zwillinge: 'zwei-schluessel.webp',
  lupe: 'lupe.webp',
  sieb: 'sieb-kies.webp',
  schluessel: 'schluesselbund.webp',
  baum: 'baum.webp',
  wuerfel: 'holzwuerfel.webp',
  tauschen: 'puzzleteile.webp',
  ordner: 'ordnerregal.webp',
  klemmbrett: 'klemmbrett.webp',
  formular: 'formular.webp',
  drehkreuz: 'drehkreuz.webp',
  teller: 'tellerstapel.webp',
  massband: 'massband.webp',
  papierband: 'papierstreifen.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

export const imageKey = (k: string): ImageKey => (k in IMAGES ? (k as ImageKey) : 'klemmbrett');

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  const g = v.g;
  const th = v.th;
  if (r.w < 30 || r.h < 30) return;
  const capLines = caption ? wrap(v, caption, r.w - 4, 12).slice(0, 3) : [];
  const capH = capLines.length ? capLines.length * 16 + 6 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(20, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min(pic.w / img.naturalWidth, pic.h / img.naturalHeight) * 0.94;
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
  } else drawFallback(v, pic, key);
  g.restore();
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.strokeStyle = withAlpha(th.text, 0.2);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  capLines.forEach((ln, k) => text(v, ln, r.x + 2, pic.y + pic.h + 16 + k * 16, { size: 12, color: th.muted }));
}

/* ------------------------------------------------------------------ */
/* Ersatzgrafiken auf einer Fläche von 160 × 120                       */
/* ------------------------------------------------------------------ */

interface Pen {
  g: CanvasRenderingContext2D;
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  path: (pts: [number, number][], f?: string, close?: boolean) => void;
  label: (s: string, x: number, y: number, size?: number) => void;
  fill: (i: number, a?: number) => string;
  grey: string;
}

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  satzkarten: (p) => {
    [8, 46, 84, 122].forEach((x, i) => {
      p.box(x, 40 + (i % 2) * 12, 30, 44, 4, p.fill(i, 0.45));
      p.path([[x + 6, 58 + (i % 2) * 12], [x + 24, 58 + (i % 2) * 12]]);
      p.path([[x + 6, 68 + (i % 2) * 12], [x + 18, 68 + (i % 2) * 12]]);
    });
  },
  dominos: (p) => {
    [16, 62, 108].forEach((x, i) => {
      p.box(x, 26 + i * 4, 38, 72, 6, p.fill(3, 0.2));
      p.path([[x + 4, 62 + i * 4], [x + 34, 62 + i * 4]]);
      for (let d = 0; d <= i; d++) p.disc(x + 10 + d * 9, 44 + i * 4, 4, p.fill(0, 0.9));
      for (let d = 0; d <= i; d++) p.disc(x + 10 + d * 9, 82 + i * 4, 4, p.fill(1, 0.9));
    });
  },
  bloecke: (p) => {
    [0, 1, 2].forEach((i) => p.box(26 + i * 6, 76 - i * 26, 36, 24, 3, p.fill(0, 0.6)));
    [0, 1, 2].forEach((i) => p.box(88 + i * 6, 76 - i * 26, 36, 24, 3, p.fill(3, 0.6)));
    p.path([[10, 102], [150, 102]]);
  },
  nudeln: (p) => {
    p.path([[14, 46], [146, 46], [128, 104], [32, 104]], p.fill(0, 0.18), true);
    (['a', 'b', 'A', 'o', 'S', 'b', 'a'] as const).forEach((c, i) => {
      p.disc(36 + i * 15, 62 + (i % 3) * 12, 8, p.fill(3, 0.75));
      p.label(c, 36 + i * 15, 62 + (i % 3) * 12, 11);
    });
    p.path([[14, 46], [146, 46]]);
  },
  weiche: (p) => {
    for (const y of [56, 70]) p.path([[6, y], [154, y]]);
    for (const [y, t] of [[56, 22], [70, 36]] as const) p.path([[56, y], [90, y - 8], [122, t], [154, t]]);
    for (let x = 14; x < 56; x += 12) p.path([[x, 50], [x, 76]]);
    p.disc(58, 92, 8, p.fill(1, 0.8));
    p.path([[58, 84], [68, 72]]);
  },
  etiketten: (p) => {
    [[18, 24], [30, 62]].forEach(([x, y], i) => {
      p.path([[x!, y!], [x! + 92, y!], [x! + 112, y! + 16], [x! + 92, y! + 32], [x!, y! + 32]], p.fill(i ? 2 : 3, 0.4), true);
      p.disc(x! + 96, y! + 16, 4, p.grey);
      p.label(i ? 'n2' : 'summe', x! + 44, y! + 16, 16);
    });
  },
  preisschilder: (p) => {
    [[14, 30, '3,14'], [84, 56, '-12']].forEach(([x, y, t]) => {
      p.box(x as number, y as number, 62, 40, 6, p.fill(2, 0.35));
      p.disc((x as number) + 8, (y as number) + 8, 3, p.grey);
      p.label(t as string, (x as number) + 32, (y as number) + 22, 17);
    });
  },
  schild: (p) => {
    p.box(12, 40, 136, 42, 6, p.fill(3, 0.15));
    p.box(16, 44, 18, 34, 3, p.fill(0, 0.6));
    p.label('XY-AB12', 92, 62, 20);
  },
  wecker: (p) => {
    p.disc(80, 68, 38, p.fill(1, 0.3));
    p.disc(80, 68, 30, p.grey);
    p.path([[80, 68], [80, 46]]);
    p.path([[80, 68], [96, 74]]);
    p.disc(48, 34, 11, p.fill(1, 0.7));
    p.disc(112, 34, 11, p.fill(1, 0.7));
  },
  matrjoschka: (p) => {
    [[36, 34], [84, 26], [122, 18]].forEach(([x, h]) => {
      p.box(x! - h! * 0.75, 100 - h! * 2.1, h! * 1.5, h! * 2.1, h! * 0.7, p.fill(1, 0.45));
      p.disc(x!, 100 - h! * 1.55, h! * 0.38, p.fill(3, 0.6));
    });
  },
  spiegel: (p) => {
    p.disc(72, 48, 36, p.fill(0, 0.2));
    p.disc(72, 48, 28, p.grey);
    p.path([[96, 74], [128, 106]]);
    p.label('abba', 72, 49, 16);
  },
  taschenrechner: (p) => {
    p.box(44, 10, 72, 104, 8, p.grey);
    p.box(52, 18, 56, 22, 3, p.fill(2, 0.35));
    p.label('2+3·4', 80, 30, 12);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) p.box(52 + c * 20, 48 + r * 20, 16, 14, 3, p.fill(c === 2 ? 3 : 0, 0.3));
  },
  murmeln: (p) => {
    [0, 3, 1].forEach((c, row) => {
      for (let i = 0; i < 3; i++) p.disc(36 + i * 44, 30 + row * 30, 11, p.fill(c, 0.75));
    });
  },
  muenzen: (p) => {
    [[40, 3], [80, 4], [120, 2]].forEach(([x, n]) => {
      for (let i = 0; i < n!; i++) p.box(x! - 17, 92 - i * 11, 34, 10, 5, p.fill(3, 0.6));
    });
  },
  zwillinge: (p) => {
    for (const y of [38, 78]) {
      p.disc(40, y, 16, p.fill(3, 0.5));
      p.disc(40, y, 6, p.grey);
      p.path([[56, y], [130, y], [130, y + 12]]);
      p.path([[112, y], [112, y + 10]]);
    }
  },
  lupe: (p) => {
    p.disc(68, 52, 32, p.fill(0, 0.2));
    p.disc(68, 52, 24, p.grey);
    p.path([[90, 76], [126, 108]]);
  },
  sieb: (p) => {
    p.path([[24, 40], [136, 40], [112, 80], [48, 80]], p.fill(0, 0.18), true);
    for (let i = 0; i < 6; i++) p.disc(52 + i * 11, 68, 3, p.grey);
    p.path([[136, 40], [154, 34]]);
    for (const [x, y] of [[60, 98], [84, 106], [102, 96]] as const) p.disc(x, y, 5, p.fill(3, 0.8));
  },
  schluessel: (p) => {
    p.box(22, 50, 58, 52, 8, p.fill(3, 0.5));
    p.path([[34, 50], [34, 30], [66, 30], [66, 50]]);
    p.disc(51, 72, 6, p.grey);
    p.disc(118, 52, 14, p.fill(0, 0.5));
    p.path([[118, 66], [118, 108], [130, 108]]);
    p.path([[118, 94], [130, 94]]);
  },
  baum: (p) => {
    p.box(72, 62, 16, 46, 3, p.fill(3, 0.6));
    p.disc(80, 42, 34, p.fill(2, 0.5));
    p.disc(52, 58, 20, p.fill(2, 0.5));
    p.disc(108, 58, 20, p.fill(2, 0.5));
  },
  wuerfel: (p) => {
    [[24, 62], [68, 62], [46, 24]].forEach(([x, y], i) => {
      p.box(x!, y!, 36, 36, 5, p.fill(i === 2 ? 1 : 0, 0.45));
      p.label(String(i + 1), x! + 18, y! + 19, 18);
    });
  },
  tauschen: (p) => {
    p.box(18, 34, 58, 58, 4, p.fill(0, 0.4));
    p.disc(76, 63, 11, p.fill(0, 0.4));
    p.box(88, 34, 58, 58, 4, p.fill(3, 0.4));
  },
  ordner: (p) => {
    p.path([[10, 104], [150, 104]]);
    [0, 1, 2, 3].forEach((i) => {
      p.box(22 + i * 30, 22, 26, 82, 3, p.fill(i, 0.45));
      p.disc(35 + i * 30, 82, 5, p.grey);
      p.label(String(i), 35 + i * 30, 42, 16);
    });
  },
  klemmbrett: (p) => {
    p.box(38, 14, 84, 98, 6, p.fill(3, 0.35));
    p.box(48, 24, 64, 80, 3, p.grey);
    p.box(62, 8, 36, 14, 4, p.fill(0, 0.5));
    for (let i = 0; i < 4; i++) {
      p.box(56, 34 + i * 16, 8, 8, 2);
      p.path([[70, 38 + i * 16], [104, 38 + i * 16]]);
    }
  },
  formular: (p) => {
    p.box(30, 10, 100, 102, 4, p.grey);
    for (let i = 0; i < 3; i++) {
      p.path([[40, 30 + i * 28], [76, 30 + i * 28]]);
      p.box(40, 36 + i * 28, 80, 14, 3, p.fill(0, 0.2));
    }
    p.path([[94, 92], [102, 100], [118, 82]]);
  },
  drehkreuz: (p) => {
    p.box(22, 34, 34, 74, 6, p.grey);
    p.disc(39, 52, 7, p.fill(2, 0.8));
    for (const a of [0.1, 2.2, 4.3]) p.path([[62, 70], [62 + Math.cos(a) * 66, 70 + Math.sin(a) * 36]]);
    p.disc(62, 70, 9, p.fill(0, 0.5));
  },
  teller: (p) => {
    for (let i = 0; i < 5; i++) p.path([[30, 96 - i * 15], [46, 106 - i * 15], [114, 106 - i * 15], [130, 96 - i * 15]], p.fill(i % 2 ? 0 : 3, 0.4), true);
  },
  massband: (p) => {
    p.disc(48, 62, 30, p.fill(3, 0.6));
    p.disc(48, 62, 9, p.grey);
    p.box(48, 82, 104, 14, 2, p.fill(3, 0.25));
    for (let x = 80; x < 150; x += 8) p.path([[x, 82], [x, 88]]);
  },
  papierband: (p) => {
    p.disc(34, 62, 26, p.grey);
    p.disc(34, 62, 8, p.fill(0, 0.5));
    p.box(34, 72, 116, 22, 0, p.fill(3, 0.2));
    for (let x = 62; x < 150; x += 22) p.path([[x, 72], [x, 94]]);
  },
};

function drawFallback(v: View, r: Rect, key: ImageKey): void {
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
  g.strokeStyle = withAlpha(th.text, 0.65);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  DRAWINGS[key]({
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
    label: (t, x, y, size = 14) => {
      g.fillStyle = th.text;
      g.font = `700 ${size}px ${th.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(t, x, y);
    },
    fill: (i, a = 0.35) => withAlpha(th.series[i]!, th.dark ? Math.min(1, a + 0.1) : a),
    grey: withAlpha(th.text, 0.12),
  });
  g.restore();
}
