/**
 * Ansicht „Kalkwasser“: Ausatemluft und Zimmerluft werden durch Kalkwasser
 * geleitet. Kohlenstoffdioxid bildet feine Kalkkörnchen, das Wasser wird
 * milchig. Teilchenbild: je 100 Teilchen der beiden Gase. Die Ausatemluft
 * stammt aus der Zellatmung des Körpers.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawTestTube, liquidColor, mixColor } from '../../../sim-core/chem';
import { card, cardTitle, label, loc, paragraph, T, type View } from './common';
import { CLOUD_WORDS, cloudWord, CO2_EXHALED, CO2_ROOM, limeCloud } from './model';

export interface LimeState {
  /** Sekunden mit Gaszufuhr (Modellzeit) */
  t: number;
  particles: boolean;
  deep: boolean;
}

/** Dauer bis zum Ende des Versuchs (s) */
export const LIME_END = 60;

function column(v: View, r: Rect, s: LimeState, gas: 'exhaled' | 'room'): void {
  const g = v.g;
  const pct = gas === 'exhaled' ? CO2_EXHALED : CO2_ROOM;
  const cloud = limeCloud(s.t, pct);
  const cx = r.x + r.w / 2;
  const name = gas === 'exhaled' ? T(v, 'Ausatemluft', 'Exhaled air') : T(v, 'Zimmerluft', 'Room air');
  label(v, name, cx, r.y + 14, { size: 14.5, weight: 700, align: 'center' });
  label(v, `${T(v, 'etwa', 'about')} ${v.fmt.num(pct, pct < 1 ? 2 : 0)} % CO₂`, cx, r.y + 32, { size: 12.5, align: 'center', color: v.th.muted });
  const boxH = s.particles ? 92 : 0;
  const wordH = 34;
  const th = Math.max(90, Math.min(240, r.h - 96 - wordH - boxH - 12));
  const base = r.y + 92 + th + 8;
  // milchige Farbe: im Hellen grau-bläulich, im Dunkeln hell
  const clear = liquidColor(v.th, 0);
  const milky = v.th.dark ? '#e8edf5' : '#cfd5df';
  const geo = drawTestTube(g, { x: cx, y: base, h: th, theme: v.th, level: 0.58, liquid: mixColor(clear, milky, cloud * 0.9) });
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
  g.restore();
  // Einleitungsrohr und Bläschen
  g.save();
  g.strokeStyle = withAlpha(v.th.muted, 0.95);
  g.lineWidth = 4;
  g.lineCap = 'round';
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
  label(v, gas === 'exhaled' ? (r.w < 220 ? T(v, 'Strohhalm', 'straw') : T(v, 'Pusten durch den Strohhalm', 'blowing through a straw')) : T(v, 'Luftpumpe', 'air pump'), cx - geo.halfWidth * 2.6 + (r.w < 220 ? 8 : 0), geo.top - 28, { size: 11.5, color: v.th.muted, align: r.w < 220 ? 'left' : 'left' });
  // Ergebnis
  const word = loc(v, CLOUD_WORDS[cloudWord(cloud)]);
  const wy = base + 18;
  label(v, `${T(v, 'Kalkwasser:', 'Limewater:')} ${word}`, cx, wy, { size: 13.5, weight: 700, align: 'center', color: cloud >= 0.3 ? v.th.series[1] : v.th.text });
  g.save();
  roundRect(g, cx - 46, wy + 10, 92, 5, 2.5);
  g.fillStyle = withAlpha(v.th.text, 0.12);
  g.fill();
  roundRect(g, cx - 46, wy + 10, Math.max(4, 92 * cloud), 5, 2.5);
  g.fillStyle = withAlpha(v.th.series[1]!, 0.85);
  g.fill();
  g.restore();
  if (s.particles) particles(v, cx, wy + 26, pct, gas, r.w < 220);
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
  texts.push(T(v, 'Sicherheit: Kalkwasser reizt die Augen (Schutzbrille). Nur ausatmen, nicht einatmen!', 'Safety: limewater irritates the eyes (goggles). Only breathe out, never in!'));
  let y = y0 + 4;
  const bottom = r.y + r.h - 8;
  texts.forEach((t, i) => {
    const eq = s.deep && i === 3;
    if (bottom - y < 24) return;
    if (eq) {
      label(v, t, r.x + 16, y + 8, { size: 14, weight: 700 });
      y += 26;
    } else {
      y += paragraph(v, t, r.x + 16, y, r.w - 32, { size: 13, maxH: bottom - y, lineHeight: 17, color: i === texts.length - 1 ? v.th.muted : undefined }) + 8;
    }
  });
}

export function drawLimeView(v: View, r: Rect, s: LimeState): void {
  const pad = 12;
  const inner: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  const wide = r.w >= 640;
  const main: Rect = wide ? { x: inner.x, y: inner.y, w: Math.round(inner.w * 0.6), h: inner.h } : { x: inner.x, y: inner.y, w: inner.w, h: Math.round(inner.h * (s.particles ? 0.66 : 0.6)) };
  const side: Rect = wide ? { x: main.x + main.w + pad, y: inner.y, w: inner.w - main.w - pad, h: inner.h } : { x: inner.x, y: main.y + main.h + pad, w: inner.w, h: inner.h - main.h - pad };
  const accent = v.th.series[1]!;
  card(v, main, accent);
  const y0 = cardTitle(v, main, T(v, `Kalkwasserprobe nach ${v.fmt.num(s.t, 0)} s`, `Limewater test after ${v.fmt.num(s.t, 0)} s`), accent, T(v, `Kalkwasser, ${v.fmt.num(s.t, 0)} s`, `Limewater, ${v.fmt.num(s.t, 0)} s`));
  const cols: Rect = { x: main.x + 8, y: y0 - 4, w: main.w - 16, h: main.y + main.h - y0 - 4 };
  const half = cols.w / 2;
  column(v, { x: cols.x, y: cols.y, w: half, h: cols.h }, s, 'exhaled');
  column(v, { x: cols.x + half, y: cols.y, w: half, h: cols.h }, s, 'room');
  explain(v, side, s);
}
