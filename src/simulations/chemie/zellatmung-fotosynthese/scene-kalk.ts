/**
 * Ansicht „Kalkwasser“: Ausatemluft und Zimmerluft werden durch Kalkwasser
 * geleitet. Kohlenstoffdioxid bildet feine Kalkkörnchen, das Wasser wird
 * milchig. Teilchenbild: je 100 Teilchen der beiden Gase. Die Ausatemluft
 * stammt aus der Zellatmung des Körpers.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawLabBench, drawTestTube, drawTubeRack, liquidColor, mixColor } from '../../../sim-core/chem';
import { card, cardTitle, label, loc, measure, paragraph, T, type View } from './common';
import { CLOUD_WORDS, cloudWord, CO2_EXHALED, CO2_ROOM, limeCloud } from './model';

export interface LimeState {
  /** Sekunden mit Gaszufuhr (Modellzeit) */
  t: number;
  particles: boolean;
  deep: boolean;
}

/** Dauer bis zum Ende des Versuchs (s) */
export const LIME_END = 60;

/** Beschriftung auf deckender Plakette, waagerecht um x zentriert; `lines` untereinander. */
function plaque(v: View, x: number, y: number, lines: { text: string; size: number; weight?: number; color?: string }[]): void {
  const g = v.g;
  const w = Math.max(...lines.map((l) => measure(v, l.text, l.size, l.weight ?? 400))) + 14;
  const h = lines.reduce((s, l) => s + l.size + 5, 0) + 5;
  g.save();
  g.fillStyle = withAlpha(v.th.bg, 0.94);
  roundRect(g, x - w / 2, y, w, h, 7);
  g.fill();
  g.restore();
  let yy = y + 3;
  for (const l of lines) {
    label(v, l.text, x, yy + (l.size + 5) / 2 + 0.5, { size: l.size, weight: l.weight, color: l.color, align: 'center' });
    yy += l.size + 5;
  }
}

/** Höhe der Stative samt Gläsern je Pixel Ständerbreite, gemessen ab der Tischfläche */
const TUBE_TOP = 0.86;
/** Lage der beiden äußeren Löcher im Ständerfoto (Anteil der Breite) */
const HOLES = [178 / 640, (178 + 2 * 142.7) / 640] as const;

/** Labortisch mit Ständer und den beiden Reagenzgläsern */
function scene(v: View, r: Rect, s: LimeState): void {
  const g = v.g;
  const wordH = 46;
  const floor = r.y + r.h - wordH - 6;
  const headH = 94;
  const w = Math.max(120, Math.min(r.w - 8, 440, (floor - r.y - headH) / TUBE_TOP));
  const x = r.x + (r.w - w) / 2;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.clip();
  drawLabBench(g, { x: r.x, y: r.y, w: r.w, h: r.h, top: floor - 4, theme: v.th, image: v.image('bench') });
  g.restore();
  const xs = [x + HOLES[0] * w, x + HOLES[1] * w] as const;
  const gases = ['exhaled', 'room'] as const;
  const clear = liquidColor(v.th, 0);
  // milchige Farbe: im Hellen grau-bläulich, im Dunkeln hell
  const milky = v.th.dark ? '#e8edf5' : '#cfd5df';
  let tubeTop = floor;
  let hw = 10;
  drawTubeRack(g, {
    x,
    bottom: floor,
    w,
    theme: v.th,
    image: v.image('rack'),
    tube: (index, spot) => {
      if (index === 1) return;
      const gas = gases[index === 0 ? 0 : 1];
      const cloud = limeCloud(s.t, gas === 'exhaled' ? CO2_EXHALED : CO2_ROOM);
      const cx = spot.x;
      const base = spot.bottom;
      const geo = drawTestTube(g, { x: cx, y: base, h: spot.h, w: spot.w, theme: v.th, level: 0.52, liquid: mixColor(clear, milky, cloud * 0.9) });
      tubeTop = geo.top;
      hw = geo.halfWidth;
      // Kalkkörnchen
      const grains = Math.floor(cloud * 70);
      g.save();
      g.fillStyle = withAlpha(v.th.dark ? '#ffffff' : '#7b8494', 0.55);
      let seed = gas === 'exhaled' ? 7 : 19;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < grains; i++) {
        const gx = cx + (rnd() - 0.5) * geo.halfWidth * 1.7;
        const gy = geo.surface + 4 + rnd() * (base - geo.surface - 10);
        g.beginPath();
        g.arc(gx, gy, 1.1 + rnd() * 0.8, 0, Math.PI * 2);
        g.fill();
      }
      // Einleitungsrohr und Bläschen
      g.strokeStyle = v.th.dark ? '#aab4c4' : '#667085';
      g.lineWidth = 4;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(cx - geo.halfWidth * 2.6, geo.top - 16);
      g.lineTo(cx - 3, geo.top - 16);
      g.lineTo(cx - 3, base - 12);
      g.stroke();
      if (s.t > 0 && s.t < LIME_END) {
        const rate = gas === 'exhaled' ? 1 : 0.55;
        g.fillStyle = withAlpha('#ffffff', 0.85);
        g.strokeStyle = withAlpha(v.th.text, 0.45);
        g.lineWidth = 1;
        for (let k = 0; k < 6; k++) {
          const f = v.still ? (k + 0.4) / 6 : (((v.time * rate * 0.9 + k / 6) % 1) + 1) % 1;
          const by = base - 14 - f * (base - 14 - geo.surface);
          g.beginPath();
          g.arc(cx - 3 + Math.sin(f * 9 + k) * geo.halfWidth * 0.5, by, 2.4, 0, Math.PI * 2);
          g.fill();
          g.stroke();
        }
      }
      g.restore();
    },
  });
  // Beschriftungen auf Plaketten
  // lange Beschriftung nur, wenn die beiden Plaketten dann nicht aneinanderstoßen
  const long = T(v, 'Pusten durch den Strohhalm', 'blowing through a straw');
  const pump = T(v, 'Luftpumpe', 'air pump');
  const narrow = r.w < 440 || (measure(v, long, 11.5) + measure(v, pump, 11.5)) / 2 + 22 > xs[1] - xs[0];
  const half = r.w / 2;
  gases.forEach((gas, i) => {
    const pct = gas === 'exhaled' ? CO2_EXHALED : CO2_ROOM;
    const cloud = limeCloud(s.t, pct);
    const cx = r.x + half * (i + 0.5);
    plaque(v, cx, r.y + 6, [
      { text: gas === 'exhaled' ? T(v, 'Ausatemluft', 'Exhaled air') : T(v, 'Zimmerluft', 'Room air'), size: 14, weight: 700 },
      { text: `${T(v, 'etwa', 'about')} ${v.fmt.num(pct, pct < 1 ? 2 : 0)}\u00a0% CO₂`, size: 12, color: v.th.muted },
    ]);
    const straw = gas === 'exhaled' ? (narrow ? T(v, 'Strohhalm', 'straw') : long) : pump;
    // über dem waagerechten Rohrstück
    plaque(v, xs[i as 0 | 1] - hw * 1.3, tubeTop - 42, [{ text: straw, size: 11.5, color: v.th.muted }]);
    // Ergebnis auf der Tischfläche
    const word = loc(v, CLOUD_WORDS[cloudWord(cloud)]);
    const wy = floor + 8;
    const text = `${T(v, 'Kalkwasser:', 'Limewater:')} ${word}`;
    const pw = Math.min(half - 6, Math.max(104, measure(v, text, 13, 700) + 14));
    g.save();
    g.fillStyle = withAlpha(v.th.bg, 0.94);
    roundRect(g, cx - pw / 2, wy, pw, 36, 7);
    g.fill();
    g.restore();
    label(v, text, cx, wy + 13, { size: 13, weight: 700, align: 'center', color: cloud >= 0.3 ? v.th.series[1] : v.th.text });
    g.save();
    roundRect(g, cx - 44, wy + 25, 88, 5, 2.5);
    g.fillStyle = withAlpha(v.th.text, 0.12);
    g.fill();
    roundRect(g, cx - 44, wy + 25, Math.max(4, 88 * cloud), 5, 2.5);
    g.fillStyle = withAlpha(v.th.series[1]!, 0.85);
    g.fill();
    g.restore();
  });
}

/** 100 Teilchen Gas als Raster; Kohlenstoffdioxid hervorgehoben */
function particles(v: View, cx: number, y: number, pct: number, gas: 'exhaled' | 'room', nar: boolean): void {
  const g = v.g;
  const sp = 7.4;
  const x0 = cx - (sp * 9) / 2;
  const co2 = Math.round(pct);
  const order = [...Array(100).keys()];
  let seed = gas === 'exhaled' ? 3 : 5;
  for (let i = 99; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  const marked = new Set(order.slice(0, co2));
  g.save();
  for (let i = 0; i < 100; i++) {
    const px = x0 + (i % 10) * sp;
    const py = y + Math.floor(i / 10) * sp;
    const hit = marked.has(i);
    g.beginPath();
    g.arc(px, py, hit ? 3.1 : 2.1, 0, Math.PI * 2);
    g.fillStyle = hit ? v.colors.c : withAlpha(v.th.muted, 0.55);
    g.fill();
    if (hit) {
      g.strokeStyle = v.th.text;
      g.lineWidth = 1;
      g.stroke();
    }
  }
  g.restore();
  label(v, pct < 1 ? (nar ? T(v, 'keins ist CO₂', 'none is CO₂') : T(v, '100 Teilchen: keins ist CO₂ (1 von 2500)', '100 particles: none is CO₂ (1 in 2500)')) : (nar ? T(v, `${co2} von 100 sind CO₂`, `${co2} of 100 are CO₂`) : T(v, `100 Teilchen: ${co2} sind CO₂`, `100 particles: ${co2} are CO₂`)), cx, y + sp * 9 + 16, { size: 11.5, align: 'center', color: v.th.muted });
}

function explain(v: View, r: Rect, s: LimeState): void {
  const accent = v.th.series[1]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'Warum wird das Kalkwasser trüb?', 'Why does limewater turn cloudy?'), accent, T(v, 'Warum trüb?', 'Why cloudy?'));
  const texts = [
    T(v, 'Dein Körper setzt Traubenzucker mit Sauerstoff um: Das ist die Zellatmung. Dabei entsteht Kohlenstoffdioxid, das du ausatmest.', 'Your body converts glucose with oxygen: this is cellular respiration. It forms carbon dioxide, which you breathe out.'),
    T(v, 'Kohlenstoffdioxid macht Kalkwasser milchig-trüb: Es bildet feine Kalkkörnchen. So weist man das Gas nach.', 'Carbon dioxide makes limewater milky: it forms fine grains of chalk. This is the test for the gas.'),
    T(v, `Ausatemluft enthält etwa ${v.fmt.num(CO2_EXHALED / CO2_ROOM, 0)}-mal so viel Kohlenstoffdioxid wie Zimmerluft. Deshalb trübt sie das Kalkwasser viel schneller.`, `Exhaled air contains about ${v.fmt.num(CO2_EXHALED / CO2_ROOM, 0)} times as much carbon dioxide as room air. That is why it clouds the limewater much faster.`),
  ];
  if (s.deep) texts.push('Ca(OH)₂ + CO₂ → CaCO₃↓ + H₂O');
  const safety = T(v, 'Sicherheit: Kalkwasser reizt die Augen (Schutzbrille). Nur ausatmen, nicht einatmen!', 'Safety: limewater irritates the eyes (goggles). Only breathe out, never in!');
  let y = y0 + 4;
  // Der Sicherheitshinweis hat festen Platz unten und fällt auch am Handy nie weg
  const w = r.w - 32;
  const safetyH = Math.ceil((measure(v, safety, 13) * 1.08) / w) * 17;
  const bottom = r.y + r.h - 8 - safetyH - 6;
  texts.forEach((t, i) => {
    const eq = s.deep && i === 3;
    if (bottom - y < (s.deep && !eq ? 46 : 20)) return;
    if (eq) {
      label(v, t, r.x + 16, y + 8, { size: 14, weight: 700 });
      y += 26;
    } else {
      y += paragraph(v, t, r.x + 16, y, r.w - 32, { size: 13, maxH: bottom - y - (s.deep ? 28 : 0), lineHeight: 17 }) + 8;
    }
  });
  paragraph(v, safety, r.x + 16, Math.min(y, bottom + 6), w, { size: 13, maxH: safetyH + 4, lineHeight: 17, color: v.th.muted });
}

export function drawLimeView(v: View, r: Rect, s: LimeState): void {
  const pad = 12;
  const inner: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  const wide = r.w >= 640;
  const main: Rect = wide ? { x: inner.x, y: inner.y, w: Math.round(inner.w * 0.6), h: inner.h } : { x: inner.x, y: inner.y, w: inner.w, h: Math.round(inner.h * (s.particles ? (s.deep ? 0.61 : 0.66) : 0.6)) };
  const side: Rect = wide ? { x: main.x + main.w + pad, y: inner.y, w: inner.w - main.w - pad, h: inner.h } : { x: inner.x, y: main.y + main.h + pad, w: inner.w, h: inner.h - main.h - pad };
  const accent = v.th.series[1]!;
  card(v, main, accent);
  const y0 = cardTitle(v, main, T(v, `Kalkwasserprobe nach ${v.fmt.num(s.t, 0)} s`, `Limewater test after ${v.fmt.num(s.t, 0)} s`), accent, T(v, `Kalkwasser, ${v.fmt.num(s.t, 0)} s`, `Limewater, ${v.fmt.num(s.t, 0)} s`));
  const cols: Rect = { x: main.x + 8, y: y0 - 4, w: main.w - 16, h: main.y + main.h - y0 - 4 };
  const boxH = s.particles ? 96 : 0;
  const stage: Rect = { x: cols.x, y: cols.y + 4, w: cols.w, h: Math.max(200, cols.h - boxH - 8) };
  scene(v, stage, s);
  if (s.particles) {
    const half = cols.w / 2;
    (['exhaled', 'room'] as const).forEach((gas, i) => particles(v, cols.x + half * (i + 0.5), stage.y + stage.h + 12, gas === 'exhaled' ? CO2_EXHALED : CO2_ROOM, gas, half < 220));
  }
  explain(v, side, s);
}
