/** Ansicht „Oszilloskop“: Elektronenstrahl aus zwei Ablenkspannungen. */
import { offscreenCanvas, roundRect, softShadow, scaledSprite, withAlpha, type Rect } from '../../../sim-core';
import { axes, curve, dot } from './chart';
import { foot, layout, minusColor, num, plusColor, title, values, type Message, type Tv, type View } from './common';
import { screenSpot } from './model';

export interface OsziState {
  saw: boolean;
  ratio: number;
  phase: number;
  ay: number;
  t: number;
}

export const osziMessage = (tv: Tv, s: OsziState): Message => ({ tone: 'info', text: tv.tr(s.saw ? 'oSaw' : 'oLiss', { n: num(tv, s.ratio, 1) }) });
export const osziSummary = (tv: Tv, s: OsziState): string => osziMessage(tv, s).text;

/** Gehäuse ohne Bedienfeld aus dem Foto, einmal zusammengesetzt. */
let cache: { src: CanvasImageSource; canvas: HTMLCanvasElement } | null = null;
function body(img: CanvasImageSource): HTMLCanvasElement {
  if (cache?.src === img) return cache.canvas;
  const { canvas, g } = offscreenCanvas(509, 382, 1);
  g.drawImage(img, 17, 50, 491, 382, 0, 0, 491, 382);
  g.drawImage(img, 732, 50, 18, 382, 491, 0, 18, 382);
  cache = { src: img, canvas };
  return canvas;
}

/** Zeichnet das Gerät in `r` und gibt das Schirmrechteck zurück. */
function device(v: View, r: Rect): Rect {
  const g = v.g;
  const img = v.image('scope');
  if (img) {
    const ow = Math.min(r.w, (r.h * 509) / 382);
    const oh = (ow * 382) / 509;
    const O: Rect = { x: r.x + (r.w - ow) / 2, y: r.y + (r.h - oh) / 2, w: ow, h: oh };
    g.save();
    softShadow(g, v.th.dark, 10, 3);
    g.drawImage(scaledSprite(body(img), O.w, O.h, v.dpr), O.x, O.y, O.w, O.h);
    g.restore();
    const kx = O.w / 509;
    const ky = O.h / 382;
    return { x: O.x + 31 * kx, y: O.y + 46 * ky, w: 452 * kx, h: 272 * ky };
  }
  const size = Math.min(r.w, r.h * 1.5);
  const O: Rect = { x: r.x + (r.w - size) / 2, y: r.y, w: size, h: r.h };
  g.save();
  roundRect(g, O.x, O.y, O.w, O.h, 14);
  g.fillStyle = v.th.dark ? '#2a3240' : '#3a4250';
  g.fill();
  g.restore();
  return { x: O.x + 14, y: O.y + 14, w: O.w - 28, h: O.h - 28 };
}

function screen(v: View, S: Rect, s: OsziState): void {
  const g = v.g;
  g.save();
  roundRect(g, S.x - 4, S.y - 4, S.w + 8, S.h + 8, 10);
  g.fillStyle = '#0b2019';
  g.fill();
  g.strokeStyle = 'rgba(93,255,176,0.18)';
  g.lineWidth = 1;
  const cell = S.h / 8;
  const nx = Math.floor(S.w / 2 / cell + 1e-6);
  g.beginPath();
  for (let k = -nx; k <= nx; k++) {
    const x = S.x + S.w / 2 + k * cell;
    if (x <= S.x + 1 || x >= S.x + S.w - 1) continue;
    g.moveTo(x, S.y);
    g.lineTo(x, S.y + S.h);
  }
  for (let k = 1; k < 8; k++) {
    g.moveTo(S.x, S.y + k * cell);
    g.lineTo(S.x + S.w, S.y + k * cell);
  }
  g.stroke();
  // Lissajous-Figuren in einem Quadrat in der Mitte (gleiche Empfindlichkeit für x und y)
  const fw = s.saw ? S.w : Math.min(S.w, S.h);
  const fx = S.x + (S.w - fw) / 2;
  const P = (t: number): [number, number] => {
    const [x, y] = screenSpot(t, s.saw, s.ratio, s.phase, s.ay);
    return [fx + ((x + 1) / 2) * fw * 0.94 + fw * 0.03, S.y + ((1 - y) / 2) * S.h * 0.94 + S.h * 0.03];
  };
  const tOsc = s.t * 0.5;
  const N = 240;
  const span = s.saw ? 1 : Math.max(1, s.ratio);
  for (let k = 0; k < N; k++) {
    const [x0, y0] = P(tOsc - (k / N) * span);
    const [x1, y1] = P(tOsc - ((k + 1) / N) * span);
    if (s.saw && Math.abs(x1 - x0) > fw * 0.5) continue;
    g.strokeStyle = withAlpha('#5dffb0', 0.95 * (1 - (0.8 * k) / N));
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
  }
  const [cx, cy] = P(tOsc);
  g.beginPath();
  g.arc(cx, cy, 5, 0, Math.PI * 2);
  g.fillStyle = '#c9ffe4';
  g.fill();
  g.restore();
}

export function drawOszi(v: View, r: Rect, s: OsziState): void {
  title(v, v.tr('oTitle'), r.w);
  const L = layout(v, r, 0, { a: 0.34, b: 0.24 });
  screen(v, device(v, L.a), s);
  // Die beiden Spannungen über der Zeit (in Perioden der x-Ablenkung)
  const x = (t: number) => screenSpot(t, s.saw, s.ratio, s.phase, s.ay)[0];
  const y = (t: number) => screenSpot(t, s.saw, s.ratio, s.phase, s.ay)[1];
  const a = axes(v, L.b, { min: 0, max: 2, label: v.tr('axisTx'), ticks: [0, 0.5, 1, 1.5, 2] }, { min: -1.2, max: 1.9, label: v.tr('axisSig'), ticks: [-1, 0, 1] }, [
    { label: v.tr('sigX'), color: minusColor(v) },
    { label: v.tr('sigY'), color: plusColor(v) },
  ]);
  curve(v, a, x, 0, 2, minusColor(v), 2, s.saw ? [] : [6, 4]);
  curve(v, a, y, 0, 2, plusColor(v), 2.4);
  const now = (s.t * 0.5) % 2;
  dot(v, a.X(now), a.Y(y(now)), plusColor(v), 4);
  values(v, L.t, [
    { label: v.tr('oMode'), value: v.tr(s.saw ? 'oTime' : 'oXY'), strong: true },
    { label: v.tr('oRatio'), value: `${num(v, s.ratio, 1)} : 1` },
    { label: v.tr('oPhase'), value: s.saw ? '–' : `${num(v, s.phase, 3)}°` },
    { label: v.tr('oAy'), value: `${num(v, s.ay * 100, 3)} %` },
  ]);
  foot(v, L.foot, osziMessage(v, s), ['ekg', 'roehrentv', 'strahlrohr']);
}
