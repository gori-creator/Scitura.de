/** Zeitreise: dieselbe Fläche von Jahr 0 bis 200. */
import { roundRect, type Rect } from '../../../sim-core';
import { card, cardTitle, chipRow, cover as coverImg, fit, frame, label, loc, measure, meter, paragraph, split, T, type PanelView } from '../../../sim-core/bio';
import { pal } from './draw';
import { landscape } from './landscape';
import { lightAtGround, soilDepth, STAGES, STARTS, stageAt, T_MAX, type StageId, type Start } from './model';
import { STAGE_NAMES, stageText, START_NAMES } from './names';

/** Foto zum Stadium; ohne passendes Motiv zeigt die Karte eine Zeichnung */
export function stagePhoto(start: Start, id: StageId): string | null {
  switch (id) {
    case 'gestein':
      return 'gletschervorfeld';
    case 'flechten':
      return 'flechten-fels';
    case 'kraeuter':
      return start === 'fels' ? 'gletschervorfeld' : start === 'kahl' ? 'weidenroeschen' : null;
    case 'schlag':
      return 'kahlflaeche';
    case 'gebuesch':
    case 'vorwald':
    case 'pionierwald':
      return 'vorwald-birken';
    case 'mischwald':
    case 'wald':
      return 'buchenwald';
    default:
      return null;
  }
}

/** Zeitleiste in Wurzel-Teilung: die ersten Jahrzehnte bekommen mehr Platz */
const pos = (t: number) => Math.sqrt(t / T_MAX);

function timeline(v: PanelView, x: number, y: number, w: number, start: Start, t: number, set: (t: number) => void): void {
  const g = v.g;
  const p = pal(v.th);
  const h = 10;
  g.save();
  roundRect(g, x, y, w, h, 5);
  g.clip();
  const tone = [p.rock, p.lichenB, p.straw, p.leafLight, p.leaf, p.leafDark, p.humus];
  STAGES[start].forEach((s, i, all) => {
    const a = pos(s.from);
    const b = i + 1 < all.length ? pos(all[i + 1]!.from) : 1;
    g.fillStyle = tone[i % tone.length]!;
    g.fillRect(x + a * w, y, (b - a) * w + 0.5, h);
    if (i) {
      g.fillStyle = v.th.bg;
      g.fillRect(x + a * w - 1, y, 2, h);
    }
  });
  g.restore();
  for (const k of [0, 10, 50, 100, 200]) label(v, String(k), x + pos(k) * w, y + h + 12, { size: 11.5, align: k === 0 ? 'left' : k === 200 ? 'right' : 'center', color: v.th.muted });
  const hx = x + pos(t) * w;
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.3)';
  g.shadowBlur = 6;
  g.beginPath();
  g.arc(hx, y + h / 2, 10, 0, Math.PI * 2);
  g.fillStyle = v.th.series[0]!;
  g.fill();
  g.restore();
  g.beginPath();
  g.arc(hx, y + h / 2, 10, 0, Math.PI * 2);
  g.strokeStyle = '#ffffff';
  g.lineWidth = 2.5;
  g.stroke();
  v.grab('zeit', { x: x - 14, y: y - 16, w: w + 28, h: h + 34 }, (px) => {
    const u = Math.min(1, Math.max(0, (px - x) / w));
    set(Math.round(u * u * T_MAX));
  });
}

function photoBox(v: PanelView, r: Rect, start: Start, t: number): void {
  const key = stagePhoto(start, stageAt(start, t));
  if (!key || !coverImg(v, key, r, 10)) landscape(v, r, start, t);
}

export function drawTime(v: PanelView, r: Rect, start: Start, t: number, set: (t: number) => void): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.68, 0.64);
  const id = stageAt(start, t);
  const name = loc(v, STAGE_NAMES[id]);
  const year = T(v, `Jahr ${Math.round(t)}`, `Year ${Math.round(t)}`);
  card(v, a);
  const chips = STARTS.map((s) => ({ id: `start-${s}`, name: START_NAMES[s], on: s === start, color: v.th.series[0]! }));
  const inner = a.w - 24;
  chipRow(v, a.x + 12, a.y + 10, inner, chips, 3);
  const top = a.y + 52;
  const bottom = a.y + a.h - 44;
  const box = { x: a.x + 12, y: top, w: inner, h: bottom - top - 6 };
  landscape(v, box, start, t);
  timeline(v, a.x + 22, bottom + 2, a.w - 44, start, t, set);

  card(v, b);
  const title = `${year}: ${name}`;
  let y: number;
  if (measure(v, title, 15, 650) <= b.w - 28) y = cardTitle(v, b, title);
  else {
    y = cardTitle(v, b, year) - 4;
    label(v, name, b.x + 14, y + 7, { size: fit(v, name, 15, b.w - 28, 650), weight: 650 });
    y += 22;
  }
  const text = loc(v, stageText(id, start));
  const light = lightAtGround(start, t);
  const depth = soilDepth(start, t);
  const m1 = T(v, 'Licht am Boden', 'Light on the ground');
  const m2 = T(v, 'Bodentiefe', 'Soil depth');
  const depthText = depth < 1 ? `${v.fmt.num(depth, 1)} cm` : `${v.fmt.num(Math.round(depth))} cm`;
  const caption = T(v, 'So kann es aussehen', 'It can look like this');
  if (f.narrow) {
    const pw = Math.min(150, Math.round(b.w * 0.42));
    const ph = Math.round(pw * 0.75);
    photoBox(v, { x: b.x + 12, y, w: pw, h: ph }, start, t);
    label(v, caption, b.x + 12 + pw / 2, y + ph + 10, { size: fit(v, caption, 11.5, pw), align: 'center', color: v.th.muted });
    paragraph(v, text, b.x + pw + 22, y - 2, b.w - pw - 34, { size: 13, maxH: ph + 18 });
    const my = b.y + b.h - 38;
    const mw = (b.w - 40) / 2;
    meter(v, b.x + 14, my, mw, m1, `${light} %`, light / 100, v.th.series[3]!);
    meter(v, b.x + 26 + mw, my, mw, m2, depthText, depth / 50, v.th.series[2]!);
  } else {
    const pw = b.w - 24;
    const ph = Math.min(Math.round(pw * 0.72), b.h * 0.38);
    photoBox(v, { x: b.x + 12, y, w: pw, h: ph }, start, t);
    label(v, caption, b.x + b.w / 2, y + ph + 11, { size: 11.5, align: 'center', color: v.th.muted });
    const my = b.y + b.h - 88;
    paragraph(v, text, b.x + 14, y + ph + 24, b.w - 28, { size: 13.5, maxH: my - (y + ph + 30) });
    meter(v, b.x + 14, my, b.w - 28, m1, `${light} %`, light / 100, v.th.series[3]!);
    meter(v, b.x + 14, my + 42, b.w - 28, m2, depthText, depth / 50, v.th.series[2]!);
  }
}
