/** Ansicht „Modell und Wirklichkeit“: Luchs und Schneeschuhhase, Freilandversuch in Kanada. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, chip, clipTo, curve, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { drawHare, drawLynx, foxColor, preyColor } from './draw';
import { hareIndex, lynxIndex } from './model';
import { timeGrab } from './scene-raum';

export const DATA_YEARS = 40;
/** mittlere Hasenzahl gegenüber der Vergleichsfläche (Krebs u. a. 1995, Kluane, Kanada) */
export const TRIAL = [
  ['trNone', 1],
  ['trPred', 2],
  ['trFood', 3],
  ['trBoth', 11],
] as const;

export interface DataState {
  t: number;
  topic: 1 | 2 | 3;
  setT: (x: number) => void;
}

/** aufgeschlagenes Handelsbuch mit Zeilen */
function ledger(v: PanelView, x: number, y: number, s: number): void {
  const g = v.g;
  const img = v.image('ledger');
  if (img) {
    // Ausschnitt mit dem Buch aus dem Foto 384 × 384
    const u = img.width / 384;
    const w = 2.1 * s;
    const h = (w * 254) / 353;
    g.drawImage(img, 16 * u, 65 * u, 353 * u, 254 * u, x - w / 2, y - h / 2, w, h);
    return;
  }
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  roundRect(g, -1, -0.62, 2, 1.28, 0.08);
  g.fillStyle = '#6b4226';
  g.fill();
  for (const k of [-1, 1]) {
    g.beginPath();
    g.moveTo(0, -0.5);
    g.quadraticCurveTo(k * 0.45, -0.66, k * 0.92, -0.52);
    g.lineTo(k * 0.92, 0.52);
    g.quadraticCurveTo(k * 0.45, 0.4, 0, 0.56);
    g.closePath();
    g.fillStyle = k < 0 ? '#f0e2c0' : '#f7ecd1';
    g.fill();
    g.strokeStyle = 'rgba(110,80,40,0.45)';
    g.lineWidth = 0.03;
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.moveTo(k * 0.12, -0.32 + i * 0.17);
      g.lineTo(k * 0.8, -0.36 + i * 0.17);
      g.stroke();
    }
  }
  g.restore();
}

export function drawData(v: PanelView, r: Rect, s: DataState): void {
  const { narrow, pad, gap, inner } = frame(r);
  const g = v.g;
  const W = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const lowH = narrow ? Math.round(H * 0.29) : 132;
  const w1 = narrow ? W : Math.round((W - gap) * 0.56);
  const h1 = narrow ? Math.round((H - lowH - 2 * gap) * 0.52) : H - lowH - gap;
  const a = chart(v, { x: pad, y: pad, w: w1, h: h1 }, { title: v.tr('dataTitle'), short: v.tr('dataShort'), accent: preyColor(v), x1: DATA_YEARS, y1: 120, xTicks: [0, 10, 20, 30, 40], yTicks: [], xLabel: v.tr('axYears'), yLabel: v.tr('axFur') });
  curve(v, a, DATA_YEARS, hareIndex, withAlpha(preyColor(v), 0.25), { width: 1.6 });
  curve(v, a, DATA_YEARS, lynxIndex, withAlpha(foxColor(v), 0.25), { width: 1.6 });
  if (s.t > 0) {
    curve(v, a, s.t, hareIndex, preyColor(v), { width: 3 });
    curve(v, a, s.t, lynxIndex, foxColor(v), { width: 3 });
  }
  const x = Math.max(a.left + 16, Math.min(a.right - 16, a.X(s.t)));
  const ly = Math.max(a.top + 6, a.Y(lynxIndex(s.t)) - 10);
  let hy = Math.max(a.top + 6, a.Y(hareIndex(s.t)) - 9);
  if (Math.abs(ly - hy) < 24) hy = hy <= ly ? ly - 24 : Math.min(a.bottom - 8, ly + 21);
  drawLynx(g, x, ly, 17);
  drawHare(g, x, hy, 13);
  timeGrab(v, a, DATA_YEARS, s.setT);

  const box: Rect = narrow ? { x: pad, y: pad + h1 + gap, w: W, h: H - h1 - lowH - 2 * gap } : { x: pad + w1 + gap, y: pad, w: W - w1 - gap, h: h1 };
  const c = v.th.series[2]!;
  card(v, box, c);
  clipTo(v, box, () => {
    const y0 = cardTitle(v, box, v.tr('trTitle'), c, v.tr('trShort'));
    const row = (box.y + box.h - 8 - y0) / 4;
    const lx = box.x + inner;
    const tw = narrow ? 118 : 120;
    const room = box.w - 2 * inner - tw - 36;
    // hohe Zeilen: zwei Reihen mit größeren Tieren
    const per = row > 44 ? 6 : 11;
    const step = room / per;
    const size = Math.min(row * (per === 6 ? 0.27 : 0.42), step * 0.6);
    TRIAL.forEach(([key, n], i) => {
      const cy = y0 + row * (i + 0.5);
      if (i % 2 === 0) {
        roundRect(g, box.x + 6, cy - row / 2 + 1, box.w - 12, row - 2, 7);
        g.fillStyle = withAlpha(c, v.th.dark ? 0.16 : 0.08);
        g.fill();
      }
      label(v, v.tr(key), lx, cy, { size: 13, weight: 600 });
      const show = v.hide && i > 0 ? 0 : n;
      for (let k = 0; k < show; k++) drawHare(g, lx + tw + step * ((k % per) + 0.55), cy + (show > per ? (k < per ? -0.23 : 0.23) * row : 0), size);
      label(v, show ? `${n} ×` : '?', box.x + box.w - inner, cy, { size: 14, weight: 750, align: 'right' });
    });
  });

  const low: Rect = { x: pad, y: r.h - pad - lowH, w: W, h: lowH };
  card(v, low);
  clipTo(v, low, () => {
    const lx = low.x + inner;
    const w = low.w - 2 * inner;
    const cw = narrow ? (w - 12) / 3 : 128;
    ([1, 2, 3] as const).forEach((k, i) => {
      const b: Rect = { x: lx + i * (cw + 6), y: low.y + 10, w: cw, h: 28 };
      chip(v, b, v.tr(`tp${k}`), s.topic === k, v.th.series[4]!, 12.5);
      v.hit(`q_${k}`, b, v.tr(`tp${k}`));
    });
    const book = s.topic === 1 && !narrow ? 78 : 0;
    if (book) ledger(v, lx + 30, low.y + 84, 31);
    paragraph(v, v.tr(v.hide ? 'dataAsk' : `tpT${s.topic}`), lx + book, low.y + 47, w - book, { size: 13.5, maxH: low.h - 53 });
  });
}
