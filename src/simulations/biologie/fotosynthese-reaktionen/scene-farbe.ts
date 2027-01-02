/** Ansicht „Farbstoffe und Licht“: Absorptions- und Wirkungsspektrum, Engelmann-Versuch und Chromatografie. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, chip, curve, fit, frame, handle, label, legend, lineIcon, photo, split, T, type PanelView } from '../../../sim-core/bio';
import { spectral } from './draw';
import { absorb, action, NM_MAX, NM_MIN, RF, type Band, type Pigment } from './model';

export interface PigmentScene {
  nm: number;
  /** Fortschritt des Laufmittels 0 … 100 */
  front: number;
  uv: boolean;
}

const NAMES: Record<Pigment, { de: string; en: string }> = {
  a: { de: 'Chlorophyll a', en: 'chlorophyll a' },
  b: { de: 'Chlorophyll b', en: 'chlorophyll b' },
  car: { de: 'Carotinoide', en: 'carotenoids' },
};

function rainbow(v: PanelView, x: number, y: number, w: number, h: number): void {
  const gr = v.g.createLinearGradient(x, 0, x + w, 0);
  for (let nm = NM_MIN; nm <= NM_MAX; nm += 20) gr.addColorStop((nm - NM_MIN) / (NM_MAX - NM_MIN), spectral(nm));
  v.g.fillStyle = gr;
  v.g.fillRect(x, y, w, h);
}

function spectrum(v: PanelView, r: Rect, s: PigmentScene, setNm: (nm: number) => void): void {
  const cols: Record<Pigment, string> = { a: v.th.series[5]!, b: v.th.series[2]!, car: v.th.series[3]! };
  const items = [
    ...(['a', 'b', 'car'] as const).map((p) => ({ text: NAMES[p][v.lang], icon: lineIcon(v, cols[p]) })),
    { text: T(v, 'Wirkung', 'action'), icon: lineIcon(v, v.th.text, [5, 4]) },
  ];
  const lh = legend(v, items, r.x + 14, 0, r.w - 28, false);
  const a = chart(v, r, {
    title: T(v, 'Welches Licht wird genutzt?', 'Which light is used?'),
    short: T(v, 'Genutztes Licht', 'Light used'),
    accent: v.th.series[2]!,
    x0: NM_MIN,
    x1: NM_MAX,
    y1: 1,
    xTicks: [400, 500, 600, 700],
    yTicks: [0, 0.5, 1],
    xLabel: T(v, 'Wellenlänge in nm', 'wavelength in nm'),
    yLabel: T(v, 'relativ', 'relative'),
    extraBottom: 8,
    extraTop: lh,
  });
  legend(v, items, r.x + 14, a.top - 24 - lh, r.w - 28);
  rainbow(v, a.left, a.bottom + 22, a.right - a.left, 7);
  (['a', 'b', 'car'] as const).forEach((p) => curve(v, a, NM_MAX, (x) => absorb(p, x), cols[p], { x0: NM_MIN, width: 2.4, fill: true }));
  if (!v.hide) curve(v, a, NM_MAX, action, v.th.text, { x0: NM_MIN, width: 2, dash: [5, 4] });
  handle(v, a, s.nm, v.hide ? null : action(s.nm), spectral(s.nm));
  v.grab('nm', { x: a.left - 10, y: a.top - 10, w: a.right - a.left + 20, h: a.bottom - a.top + 30 }, (px) => setNm(Math.round(Math.min(NM_MAX, Math.max(NM_MIN, a.invX(px))))));
}

/** Engelmann: Algenfaden im Spektrum, Bakterien sammeln sich dort, wo O₂ entsteht */
function engelmann(v: PanelView, r: Rect, s: PigmentScene): void {
  const g = v.g;
  card(v, r, v.th.series[5]);
  const y0 = cardTitle(v, r, T(v, 'Engelmann: Alge und Bakterien', 'Engelmann: alga and bacteria'), v.th.series[5], T(v, 'Engelmanns Versuch', 'Engelmann’s test'));
  const x = r.x + 46;
  const w = r.w - 64;
  const h = r.y + r.h - y0 - 8;
  const cy = y0 + h * 0.5;
  rainbow(v, x, y0, w, h);
  g.fillStyle = withAlpha(v.th.dark ? '#0d1420' : '#ffffff', v.th.dark ? 0.6 : 0.62);
  g.fillRect(x, y0, w, h);
  const th = Math.min(14, h * 0.28);
  const cells = 12;
  const green = v.th.series[2]!;
  for (let i = 0; i < cells; i++) {
    roundRect(g, x + (i * w) / cells + 1, cy - th / 2, w / cells - 2, th, 4);
    g.fillStyle = green;
    g.fill();
    g.strokeStyle = mixColor(green, '#000000', 0.4);
    g.lineWidth = 1.4;
    g.stroke();
  }
  // Bakterien: Dichte folgt dem Wirkungsspektrum (fest verteilt, mit leichtem Zittern)
  if (!v.hide) {
    const frac = (z: number) => z - Math.floor(z);
    let n = 0;
    for (let i = 0; i < 900 && n < 220; i++) {
      const u = frac(0.5 + i * 0.6180339887);
      const nm = NM_MIN + u * (NM_MAX - NM_MIN);
      if (frac(0.31 + i * 0.7548776662) > action(nm) ** 2.2) continue;
      n++;
      const side = i % 2 ? 1 : -1;
      const d = th / 2 + 3 + frac(i * 0.569840291) ** 2 * (h / 2 - th / 2 - 6);
      const j = v.still ? 0 : Math.sin(v.time * 5 + i) * 1.2;
      g.save();
      g.translate(x + u * w + j, cy + side * d);
      g.rotate(frac(i * 0.37) * Math.PI);
      g.fillStyle = v.th.text;
      g.beginPath();
      g.ellipse(0, 0, 3.4, 1.6, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  } else label(v, '?', x + w / 2, y0 + h * 0.18, { size: 24, weight: 750, align: 'center', color: v.th.series[4] });
  const px = x + ((s.nm - NM_MIN) / (NM_MAX - NM_MIN)) * w;
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.5;
  g.setLineDash([3, 3]);
  g.beginPath();
  g.moveTo(px, y0);
  g.lineTo(px, y0 + h);
  g.stroke();
  g.setLineDash([]);
  label(v, 'O₂', r.x + 14, cy, { size: 13, weight: 750, color: v.th.series[1] });
}

const BANDS: readonly { id: Band; de: string; en: string; col: string }[] = [
  { id: 'carotin', de: 'Carotin', en: 'carotene', col: '#f08c00' },
  { id: 'chla', de: 'Chlorophyll a', en: 'chlorophyll a', col: '#1f8a70' },
  { id: 'chlb', de: 'Chlorophyll b', en: 'chlorophyll b', col: '#8aa51c' },
  { id: 'xantho', de: 'Xanthophylle*', en: 'xanthophylls*', col: '#e5c400' },
];

function tube(v: PanelView, r: Rect, uv: boolean): void {
  const g = v.g;
  const w = Math.min(16, r.w * 0.3);
  const x = r.x + r.w / 2 - w / 2;
  roundRect(g, x, r.y + 4, w, r.h - 8, w / 2);
  g.fillStyle = uv ? '#b3122f' : '#1d6b2a';
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.stroke();
}

function chromatography(v: PanelView, r: Rect, s: PigmentScene): void {
  const g = v.g;
  const acc = v.th.series[3]!;
  card(v, r, acc);
  const y0 = cardTitle(v, r, T(v, 'Chromatografie', 'Chromatography'), acc);
  const wide = r.w > r.h;
  // Extrakt: Foto oder gezeichnetes Röhrchen; dazu die Spinatblätter
  const pw = wide ? r.w * 0.34 : r.w - 24;
  const ph = wide ? r.y + r.h - y0 - 58 : Math.min(r.h * 0.3, 130);
  const pic: Rect = { x: r.x + 10, y: y0, w: pw, h: ph };
  if (s.uv) {
    if (!photo(v, 'rot', { x: pic.x, y: pic.y, w: pic.w, h: pic.h })) tube(v, pic, true);
  } else {
    if (!photo(v, 'spinat', { x: pic.x, y: pic.y + pic.h * 0.35, w: pic.w * 0.6, h: pic.h * 0.65 })) {
      g.fillStyle = v.th.series[2]!;
      g.beginPath();
      g.ellipse(pic.x + pic.w * 0.3, pic.y + pic.h * 0.75, pic.w * 0.24, pic.h * 0.14, -0.4, 0, Math.PI * 2);
      g.fill();
    }
    const q: Rect = { x: pic.x + pic.w * 0.6, y: pic.y, w: pic.w * 0.4, h: pic.h };
    if (!photo(v, 'gruen', q)) tube(v, q, false);
  }
  const chipR: Rect = { x: pic.x, y: pic.y + pic.h + 5, w: pic.w, h: 26 };
  const t = s.uv ? T(v, 'UV-Licht aus', 'UV light off') : T(v, 'UV-Licht an', 'UV light on');
  chip(v, chipR, t, s.uv, v.th.series[4]!, 12.5);
  v.hit('uv', chipR, t);
  // Papierstreifen
  const top = wide ? y0 : chipR.y + chipR.h + 8;
  const sx = wide ? pic.x + pic.w + 10 : r.x + 12;
  const sh = r.y + r.h - top - 30;
  const sw = Math.min(52, r.w * 0.22);
  roundRect(g, sx, top, sw, sh, 4);
  g.fillStyle = v.th.dark ? '#d8d4c8' : '#fbf8ef';
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.stroke();
  const start = top + sh - 16;
  const span = start - top - 10;
  const u = Math.min(1, Math.max(0, s.front / 100));
  g.fillStyle = withAlpha(v.th.series[0]!, 0.14);
  g.fillRect(sx + 1, start - span * u, sw - 2, span * u + 15);
  g.strokeStyle = '#6b6f7a';
  g.setLineDash([3, 3]);
  g.beginPath();
  g.moveTo(sx, start);
  g.lineTo(sx + sw, start);
  g.stroke();
  g.setLineDash([]);
  const lx = sx + sw + 10;
  const lw = r.x + r.w - lx - 6;
  BANDS.forEach((b) => {
    const y = start - span * u * RF[b.id];
    g.fillStyle = withAlpha(b.col, b.id === 'xantho' ? 0.75 : 0.95);
    g.beginPath();
    g.ellipse(sx + sw / 2, y, sw * 0.4, b.id === 'carotin' ? 4 : 6, 0, 0, Math.PI * 2);
    g.fill();
    // Namen erst, wenn die Bänder getrennt sind
    if (u > 0.55) {
      const name = v.hide ? '?' : b[v.lang];
      g.strokeStyle = withAlpha(v.th.muted, 0.6);
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(sx + sw - 4, y);
      g.lineTo(lx - 2, y);
      g.stroke();
      label(v, name, lx, y, { size: fit(v, name, 12.5, lw), weight: 650 });
    }
  });
  const note = u <= 0.55 ? T(v, 'Lass das Laufmittel steigen.', 'Let the solvent rise.') : T(v, '*Lage je nach Verfahren', '*position depends on method');
  label(v, note, r.x + 12, r.y + r.h - 14, { size: fit(v, note, 11.5, r.w - 20), color: v.th.muted });
}

export function drawPigments(v: PanelView, r: Rect, s: PigmentScene, setNm: (nm: number) => void): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.66, 0.66);
  const eh = Math.round(a.h * (f.narrow ? 0.26 : 0.29));
  spectrum(v, { x: a.x, y: a.y, w: a.w, h: a.h - eh - f.gap }, s, setNm);
  engelmann(v, { x: a.x, y: a.y + a.h - eh, w: a.w, h: eh }, s);
  chromatography(v, b, s);
}
