/** Ansicht „Mandelbrot-Menge“: kleiner Ausblick und Verbindung zur logistischen Folge. */
import { offscreenCanvas, parseColor, type Rect } from '../../../sim-core';
import { areas, footer, legend, panel, stack, titleRow, type Message, type View } from './common';
import { drawChart, type Pt } from './chart';
import { dot } from './scene-lv';
import { escapeTime, MANDEL_MAX, mandelOrbit, rOfC } from './model';
import { drawTable, tableHeight } from '../../../sim-core/math-board';
import { drawTiles } from './tiles';

export type MandelView = 'ganz' | 'tal' | 'antenne';
export const MANDEL_VIEWS: Record<MandelView, { re: number; im: number; w: number }> = {
  ganz: { re: -0.6, im: 0, w: 3 },
  tal: { re: -0.745, im: 0.11, w: 0.14 },
  antenne: { re: -1.75, im: 0, w: 0.12 },
};

export interface MandelState {
  view: MandelView;
  cr: number;
  ci: number;
  n: number;
}

const inSet = (s: MandelState) => escapeTime(s.cr, s.ci) === MANDEL_MAX;
const cText = (v: Pick<View, 'fmt'>, s: MandelState) => `c = ${v.fmt.num(s.cr, 4)}${s.ci ? ` ${s.ci < 0 ? '−' : '+'} ${v.fmt.num(Math.abs(s.ci), 4)}i` : ''}`;

export function mandelMessage(v: Pick<View, 'say' | 'veiled' | 'fmt'>, s: MandelState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Tippe auf einen Punkt: Bleibt die Folge z² + c beschränkt?', 'Tap a point: does the sequence z² + c stay bounded?') };
  if (!inSet(s)) return { tone: 'no', text: v.say(`Die Folge verlässt den Kreis mit Radius 2 nach ${escapeTime(s.cr, s.ci)} Schritten: c gehört nicht zur Menge.`, `The sequence leaves the circle of radius 2 after ${escapeTime(s.cr, s.ci)} steps: c is not in the set.`) };
  return { tone: 'ok', text: v.say(`In ${MANDEL_MAX} Schritten bleibt die Folge beschränkt: c gilt hier als Teil der Menge.`, `The sequence stays bounded for ${MANDEL_MAX} steps: c is counted as part of the set.`) };
}

export function mandelResult(v: Pick<View, 'say' | 'fmt'>, s: MandelState): string {
  const t = escapeTime(s.cr, s.ci);
  return `${cText(v, s)}: ${t === MANDEL_MAX ? v.say('beschränkt', 'bounded') : v.say(`|z| > 2 nach ${t} Schritten`, `|z| > 2 after ${t} steps`)}`;
}

const cache = new Map<string, HTMLCanvasElement>();
/** Bild der Menge einmal je Ausschnitt, Größe und Farbschema rechnen. */
function image(v: View, w: number, h: number, view: MandelView): HTMLCanvasElement {
  const key = [view, w, h, v.th.bg, v.th.series[0], v.th.text].join('|');
  let canvas = cache.get(key);
  if (canvas) return canvas;
  const off = offscreenCanvas(w, h, 1);
  canvas = off.canvas;
  const data = off.g.createImageData(w, h);
  const bg = parseColor(v.th.bg);
  const near = parseColor(v.th.series[0]!);
  const inside = parseColor(v.th.text);
  const { re, im, w: span } = MANDEL_VIEWS[view];
  const scale = span / w;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const t = escapeTime(re + (i - w / 2) * scale, im - (j - h / 2) * scale);
      const q = t === MANDEL_MAX ? 1 : Math.min(1, Math.sqrt(t / 60));
      const mix = (a: number, b: number) => a + (b - a) * q;
      const o = (j * w + i) * 4;
      data.data[o] = t === MANDEL_MAX ? inside[0] : mix(bg[0], near[0]);
      data.data[o + 1] = t === MANDEL_MAX ? inside[1] : mix(bg[1], near[1]);
      data.data[o + 2] = t === MANDEL_MAX ? inside[2] : mix(bg[2], near[2]);
      data.data[o + 3] = 255;
    }
  off.g.putImageData(data, 0, 0);
  cache.set(key, canvas);
  if (cache.size > 8) cache.delete(cache.keys().next().value!);
  return canvas;
}

export function drawMandel(v: View, r: Rect, s: MandelState): void {
  titleRow(v, v.say('Mandelbrot-Menge (Ausblick)', 'Mandelbrot set (outlook)'), r.w, cText(v, s));
  const bottom = footer(v, r, mandelMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, ['galaxie', 'berg']);

  const view = MANDEL_VIEWS[s.view];
  const [upper, table] = stack(main, tableHeight(3) + 2, 0.24);
  const orbitH = Math.round(upper.h * 0.34);
  const lh = legend(v, upper.x, upper.y, upper.w, [
    { label: 'c', color: v.th.series[1]!, dot: true },
    ...(v.veiled ? [] : [{ label: v.say('Folge z', 'orbit z'), color: v.th.series[3]! }]),
  ]);
  const pic: Rect = { x: upper.x, y: upper.y + lh, w: upper.w, h: upper.h - lh - orbitH - 6 };
  panel(v, pic);
  const w = Math.round(pic.w);
  const h = Math.round(pic.h);
  const g = v.g;
  if (!v.veiled) g.drawImage(image(v, w, h, s.view), pic.x, pic.y, w, h);
  const scale = w / view.w;
  const P = (re: number, im: number): Pt => [pic.x + w / 2 + (re - view.re) * scale, pic.y + h / 2 - (im - view.im) * scale];
  // Ausgeblendet: nur die Zahlenebene mit c, ohne Menge und ohne Folge
  const orbit = v.veiled ? [] : mandelOrbit(s.cr, s.ci, s.n);
  g.save();
  g.beginPath();
  g.rect(pic.x, pic.y, w, h);
  g.clip();
  g.strokeStyle = v.th.series[3]!;
  g.lineWidth = 1.6;
  g.beginPath();
  orbit.forEach((z, i) => {
    const [x, y] = P(...z);
    if (i) g.lineTo(x, y);
    else g.moveTo(x, y);
  });
  g.stroke();
  if (v.veiled) {
    const [ox, oy] = P(0, 0);
    g.strokeStyle = v.th.axis;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(pic.x, oy);
    g.lineTo(pic.x + w, oy);
    g.moveTo(ox, pic.y);
    g.lineTo(ox, pic.y + h);
    g.stroke();
  }
  for (const z of orbit) dot(v, ...P(...z), v.th.series[3]!, 3);
  dot(v, ...P(s.cr, s.ci), v.th.series[1]!, 6);
  g.restore();
  v.pick({ x: pic.x, y: pic.y, w, h }, (px, py) => ({
    cr: Math.round((view.re + (px - pic.x - w / 2) / scale) * 10000) / 10000,
    ci: Math.abs(py - pic.y - h / 2) < 5 && view.im === 0 ? 0 : Math.round((view.im - (py - pic.y - h / 2) / scale) * 10000) / 10000,
  }));

  const abs = orbit.map((z, i) => [i, Math.min(2.6, Math.hypot(...z))] as Pt);
  drawChart(v, { x: upper.x, y: pic.y + pic.h + 6, w: upper.w, h: orbitH }, {
    x: [0, Math.max(10, s.n)],
    y: [0, 2.6],
    xLabel: 'n',
    yLabel: '|zₙ|',
    series: [{ pts: abs, color: v.th.series[3]!, width: 1.6, dots: 2.4 }],
    hlines: [{ y: 2, color: v.th.series[1]! }],
  });

  const real = s.ci === 0 && s.cr >= -2 && s.cr <= 0.25;
  const hide = (x: string) => (v.veiled ? '?' : x);
  drawTable(v, table, {
    head: [v.say('Größe', 'quantity'), v.say('Wert', 'value')],
    rows: [
      [v.say('Regel', 'rule'), '$z_{n+1} = z_{n}^{2} + c$'],
      [v.say('Verhalten', 'behaviour'), hide(inSet(s) ? v.say('beschränkt', 'bounded') : v.say(`|z| > 2 nach ${escapeTime(s.cr, s.ci)}`, `|z| > 2 after ${escapeTime(s.cr, s.ci)}`))],
      [v.say('passendes r (logistisch)', 'matching r (logistic)'), real ? hide(v.fmt.fixed(rOfC(s.cr), 3)) : v.say('nur für reelle c', 'real c only')],
    ],
    widths: [1.2, 1],
  });
}
