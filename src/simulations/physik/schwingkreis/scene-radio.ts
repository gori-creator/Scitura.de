/** Ansicht „Radio“: Die Antenne regt den Schwingkreis an, er antwortet nur nahe seiner Eigenfrequenz kräftig. */
import { offscreenCanvas, scaledSprite, withAlpha, type Rect } from '../../../sim-core';
import { foot, layout, num, paragraph, q, scaled, title, values, type Message, type Row, type Tv, type View } from './common';
import { axes, curve, dot, segment } from './graph';
import { bandwidth, quality, RADIO_L, resonanceFrequency, resonanceResponse, STATIONS, tuning } from './model';
import { drawTile } from './tiles';

export interface RadioState {
  /** Drehkondensator (F), Verlustwiderstand (Ω). */
  c: number;
  r: number;
  /** Zeit für die Pegelanzeige (s). */
  t: number;
  dpr: number;
  hidden: boolean;
}

/** Ab diesem Anteil gilt ein Sender als eingestellt. */
export const HEAR_LEVEL = 0.7;

export function radioValues(s: Pick<RadioState, 'c' | 'r'>) {
  const f0 = resonanceFrequency(RADIO_L, s.c);
  return { f0, q: quality(RADIO_L, s.c, s.r), width: bandwidth(RADIO_L, s.r), ...tuning(s.c, s.r) };
}

export function radioMessage(t: Tv, s: Pick<RadioState, 'c' | 'r' | 'hidden'>): Message {
  if (s.hidden) return { text: t.tr('radioHidden'), tone: 'info' };
  const w = radioValues(s);
  if (w.level <= HEAR_LEVEL) return { text: t.tr('rNone'), tone: 'info' };
  const station = w.best[t.lang];
  if (w.crosstalk > 0.3) return { text: t.tr('rNoisy', { s: station, p: num(t, 100 * w.crosstalk, 2) }), tone: 'no' };
  return { text: t.tr('rHear', { s: station, f: t.fmt.num(w.best.f / 1e3, 0) }), tone: 'ok' };
}

export function radioSummary(t: Tv, s: Pick<RadioState, 'c' | 'r'>): string {
  const w = radioValues(s);
  return `f₀ = ${q(t, w.f0 / 1e3, 'kHz')}, Q = ${num(t, w.q)}, Δf = ${q(t, w.width / 1e3, 'kHz')}`;
}

/** Ausschnitt des Radio-Fotos und Lage der Skala (Bildpunkte im Foto). */
const RADIO = { crop: { x: 50, y: 20, w: 667, h: 471 }, dialX0: 126, dialX1: 641, dialY0: 112, dialY1: 228 } as const;
let cache: { key: string; canvas: HTMLCanvasElement } | null = null;

/** Radio-Foto mit rotem Zeiger auf der Skala (400 bis 1600 kHz) und Lautsprecherpegel darunter. */
function radio(v: View, r: Rect, s: RadioState): void {
  const w = radioValues(s);
  const meter = Math.min(46, r.h * 0.28);
  const h = Math.max(20, Math.min(r.h - meter - 4, (r.w * RADIO.crop.h) / RADIO.crop.w));
  const width = (h * RADIO.crop.w) / RADIO.crop.h;
  const x = r.x + (r.w - width) / 2;
  const img = v.image('radio');
  if (img && img.naturalWidth > 0) {
    const key = `${Math.round(width)}|${Math.round(h)}|${s.dpr}|${v.th.dark ? v.th.bg : ''}`;
    if (!cache || cache.key !== key) {
      const { canvas, g } = offscreenCanvas(width, h, s.dpr);
      g.drawImage(scaledSprite(img, width, h, s.dpr, { crop: RADIO.crop }), 0, 0, width, h);
      if (v.th.dark) {
        g.globalCompositeOperation = 'source-atop';
        g.fillStyle = withAlpha(v.th.bg, 0.3);
        g.fillRect(0, 0, width, h);
      }
      cache = { key, canvas };
    }
    v.g.drawImage(cache.canvas, x, r.y, width, h);
    if (!s.hidden) {
      const scale = h / RADIO.crop.h;
      const u = Math.min(1, Math.max(0, (w.f0 / 1e3 - 400) / 1200));
      const nx = x + (RADIO.dialX0 - RADIO.crop.x + u * (RADIO.dialX1 - RADIO.dialX0)) * scale;
      segment(v, nx, r.y + (RADIO.dialY0 - RADIO.crop.y) * scale, nx, r.y + (RADIO.dialY1 - RADIO.crop.y) * scale, '#d23c2c', Math.max(1.5, h / 70));
    }
  } else drawTile(v, { x, y: r.y, w: width, h }, 'radio');
  if (s.hidden) return;
  // Pegel: grün der eingestellte Sender, orange die Störung
  const bars = 14;
  const bw = Math.min(14, width / bars - 3);
  const bx = r.x + (r.w - bars * (bw + 3)) / 2;
  const base = r.y + h + 4 + meter;
  const g = v.g;
  g.save();
  for (let k = 0; k < bars; k++) {
    const main = meter * w.level * (0.4 + 0.6 * Math.abs(Math.sin(s.t * 6 + k * 1.3)));
    g.fillStyle = withAlpha(v.th.series[2]!, 0.8);
    g.fillRect(bx + k * (bw + 3), base - main, bw, main);
    const noise = meter * Math.min(1, w.crosstalk) * 0.5 * (0.3 + 0.7 * Math.abs(Math.sin(s.t * 17 + k * 2.1)));
    g.fillStyle = v.th.series[3]!;
    g.fillRect(bx + k * (bw + 3) + bw - 4, base - noise, 4, noise);
  }
  g.restore();
}

/** Strom im Verhältnis zum Höchstwert über der Anregungsfrequenz, mit den Sendern. */
function chart(v: View, b: Rect, s: RadioState): void {
  const w = radioValues(s);
  const head = paragraph(v, v.tr('rCurve'), b.x, b.y, b.w, { size: 12.5, color: v.th.muted });
  const a = axes(v, { x: b.x, y: b.y + head + 2, w: b.w, h: b.h - head - 2 }, { xMin: 400, xMax: 1600, yMin: 0, yMax: 1.12, xTicks: [400, 600, 800, 1000, 1200, 1400, 1600], yTicks: [0, 0.5, 1], xLabel: v.tr('axisKHz'), yLabel: 'I / Imax', format: (x) => v.fmt.num(x, x === 0.5 ? 1 : 0) });
  if (s.hidden) {
    for (const st of STATIONS) segment(v, a.X(st.f / 1e3), a.Y(0), a.X(st.f / 1e3), a.Y(1), v.th.muted, 2, [3, 3]);
    return;
  }
  curve(v, a, (x) => resonanceResponse(x * 1e3, RADIO_L, s.c, s.r), 400, 1600, v.th.series[0]!, 2.5, [], 600);
  segment(v, a.X(w.f0 / 1e3), a.plot.y, a.X(w.f0 / 1e3), a.plot.y + a.plot.h, withAlpha(v.th.series[0]!, 0.7), 1.2, [5, 4]);
  for (const st of STATIONS) {
    const lv = resonanceResponse(st.f, RADIO_L, s.c, s.r);
    const best = st.id === w.best.id && w.level > HEAR_LEVEL;
    const col = best ? v.th.series[2]! : v.th.muted;
    segment(v, a.X(st.f / 1e3), a.Y(0), a.X(st.f / 1e3), a.Y(lv), col, best ? 4 : 2);
    dot(v, a.X(st.f / 1e3), a.Y(lv), col, best ? 6 : 4);
  }
}

export function drawRadio(v: View, r: Rect, s: RadioState): void {
  title(v, v.tr('radioTitle'), r.w);
  const lay = layout(v, r, 0, v.compact ? { a: 0.22, b: 0.27, t: 0.25, cap: 156 } : { wide: 0.54 });
  radio(v, lay.a, s);
  chart(v, lay.b, s);
  const w = radioValues(s);
  const h = s.hidden;
  const rows: Row[] = [
    { label: v.tr('f0Row'), value: q(v, w.f0 / 1e3, 'kHz', h), strong: true },
    { label: v.tr('qRow'), value: h ? '?' : num(v, w.q) },
    { label: v.tr('bwRow'), value: scaled(v, w.width, 'Hz', h) },
    ...STATIONS.map((st): Row => {
      const lv = resonanceResponse(st.f, RADIO_L, s.c, s.r);
      return { label: `${st[v.lang]} (${v.fmt.num(st.f / 1e3, 0)} kHz)`, value: h ? '?' : `${v.fmt.num(100 * lv, 0)}\u00A0%`, color: !h && st.id === w.best.id && w.level > HEAR_LEVEL ? v.th.series[2]! : withAlpha(v.th.muted, 0.5) };
    }),
  ];
  values(v, lay.t, rows);
  foot(v, lay.foot, radioMessage(v, s), ['drehkondensator', 'ferritantenne', 'kofferradio', 'chipkarte']);
}
