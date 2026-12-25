/** Ansicht „Polarisationsfilter“: Filterkette, Kurve zum Gesetz von Malus und Tabelle je Station. */
import { subText, withAlpha, type Rect } from '../../../sim-core';
import { drawFilterDisk, drawLamp, drawLampPhoto, drawScreen, lampPhotoFoot, lampPhotoReach } from './art';
import { axes, curve, dot } from './chart';
import { below, foot, grid, layout, num, tag, text, title, type Message, type Tv, type View } from './common';
import { amplitudeFactor, malus, REAL, stages } from './model';

const DEG = Math.PI / 180;

export interface PolState {
  th1: number;
  th2: number;
  th3: number;
  mitte: boolean;
  /** reale Folie zusätzlich rechnen */
  real: boolean;
  /** Diagramm über dem Winkel des mittleren Filters */
  overMiddle: boolean;
  t: number;
  hidden: boolean;
}

/** Winkel zwischen zwei Durchlassrichtungen (0…90°). */
export function between(a: number, b: number): number {
  const d = Math.abs(a - b) % 180;
  return Math.min(d, 180 - d);
}

export const angles = (s: Pick<PolState, 'th1' | 'th2' | 'th3' | 'mitte'>): number[] => (s.mitte ? [s.th1, s.th3, s.th2] : [s.th1, s.th2]);

/** Prozent mit einer Nachkommastelle. */
const pct = (t: Pick<Tv, 'fmt'>, x: number) => `${t.fmt.fixed(100 * x, 1)}\u00A0%`;

export function polMessage(tv: Tv, s: PolState): Message {
  if (s.hidden) return { tone: 'info', text: tv.tr('polHidden') };
  const list = angles(s);
  const last = stages(list).at(-1)!;
  if (s.real && last < 1e-9) return { tone: 'no', text: tv.tr('polReal', { p: num(tv, 100 * stages(list, REAL).at(-1)!, 2) }) };
  if (s.mitte) {
    const crossed = Math.abs(between(s.th1, s.th2) - 90) < 0.5;
    if (crossed && last > 0.001) return { tone: 'ok', text: tv.tr('polThird', { p: num(tv, 100 * last, 3) }) };
    if (last < 1e-9) return { tone: 'info', text: tv.tr('polThirdDark') };
    return { tone: 'info', text: tv.tr('polChain') };
  }
  const d = between(s.th1, s.th2);
  if (Math.abs(d - 90) < 0.5) return { tone: 'info', text: tv.tr('polCrossed') };
  if (Math.abs(d - 45) < 0.5) return { tone: 'no', text: tv.tr('polHalf') };
  return { tone: 'info', text: tv.tr('polInfo', { a: num(tv, 100 * amplitudeFactor(d), 3), i: num(tv, 100 * malus(d), 3) }) };
}

export function polSummary(tv: Tv, s: PolState): string {
  const list = angles(s);
  const i = stages(list).at(-1)!;
  const d = s.mitte ? `${between(s.th1, s.th3)}° / ${between(s.th3, s.th2)}°` : `${between(s.th1, s.th2)}°`;
  if (s.hidden) return tv.tr('polSum', { i: '?', d });
  return tv.tr('polSum', { i: tv.fmt.fixed(100 * i, 1), d });
}

/** Pseudozufälliger Winkel für unpolarisiertes Licht (fest je Stelle und Zeitschritt). */
export function hashAngle(i: number, j: number): number {
  const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return (v - Math.floor(v)) * Math.PI;
}

/** Lichtweg mit Lampe, Filtern und Schirm; die Tiefenrichtung läuft schräg nach links unten. */
function bench(v: View, r: Rect, s: PolState): void {
  const g = v.g;
  const th = v.th;
  const y0 = r.y + r.h * (v.compact ? 0.44 : 0.5);
  const R = Math.max(26, Math.min(r.h * (v.compact ? 0.26 : 0.3), r.w * 0.11));
  const lampS = Math.min(R * 0.95, 46);
  const lampImg = v.image('lamp');
  const xL = r.x + 6 + (lampImg ? lampPhotoReach(lampS) : lampS * 1.15);
  const xR = r.x + r.w - 40;
  const footY = y0 + R * 1.18 + 6;
  const labelY = footY + 15;
  const P = (x: number, y: number, z: number): [number, number] => [x - 0.42 * z, y0 - y + 0.26 * z];
  const list = angles(s);
  const pos = s.mitte ? [0.24, 0.5, 0.76] : [0.3, 0.7];
  const fx = pos.map((u) => xL + (xR - xL) * u);
  const names = s.mitte ? ['θ_1', 'θ_3', 'θ_2'] : ['θ_1', 'θ_2'];
  const fieldColor = th.series[0]!;
  const last = stages(list).at(-1)! / 0.5;

  const xOut = lampImg ? drawLampPhoto(g, th, lampImg, xL, y0, lampS, 1, v.dpr) : drawLamp(g, th, xL, y0, lampS, 1);

  g.strokeStyle = withAlpha(th.muted, 0.6);
  g.lineWidth = 1;
  g.setLineDash([4, 4]);
  g.beginPath();
  g.moveTo(xOut, y0);
  g.lineTo(xR, y0);
  g.stroke();
  g.setLineDash([]);

  const A0 = R * 0.75;
  const amps: number[] = [A0];
  const dirs: number[] = [0];
  list.forEach((a, i) => {
    amps.push(i === 0 ? A0 / Math.SQRT2 : amps[i]! * amplitudeFactor(a - list[i - 1]!) * Math.sign(Math.cos((a - list[i - 1]!) * DEG) || 1));
    dirs.push(a * DEG);
  });
  const edges = [xOut + 8, ...fx, xR - 10];
  const k = (2 * Math.PI) / 70;
  const omega = 2 * Math.PI * 0.9;

  const filter = (x: number, ang: number, name: string) => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * 2 * Math.PI;
      pts.push(P(x, R * Math.cos(a), R * Math.sin(a)));
    }
    drawFilterDisk(g, th, pts, x, y0, y0 + R, footY, R);
    const c = Math.cos(ang * DEG);
    const sn = Math.sin(ang * DEG);
    g.strokeStyle = th.dark ? 'rgba(255,255,255,0.55)' : 'rgba(20,24,30,0.55)';
    g.lineWidth = 1;
    for (const o of [-0.6, -0.3, 0, 0.3, 0.6]) {
      const half = Math.sqrt(1 - o * o) * R * 0.9;
      const oy = -sn * o * R;
      const oz = c * o * R;
      const a = P(x, oy - c * half, oz - sn * half);
      const b = P(x, oy + c * half, oz + sn * half);
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
      g.stroke();
    }
    const [mx, my] = P(x, c * R * 1.04, sn * R * 1.04);
    g.beginPath();
    g.arc(mx, my, 4.5, 0, Math.PI * 2);
    g.fillStyle = th.series[3]!;
    g.fill();
    g.strokeStyle = '#2a2f37';
    g.lineWidth = 1.5;
    g.stroke();
    const style = { size: 13, family: th.font, weight: 700, color: th.text, halo: th.bg };
    // am Handy zweizeilig, sonst stoßen die Beschriftungen aneinander
    if (v.compact) {
      subText(g, name, x, labelY, style);
      subText(g, `${v.fmt.num(ang, 0)}°`, x, labelY + 16, style);
    } else subText(g, `${name} = ${v.fmt.num(ang, 0)}°`, x, labelY, style);
  };

  for (let seg = 0; seg < edges.length - 1; seg++) {
    const a = edges[seg]!;
    const b = edges[seg + 1]!;
    g.lineWidth = 2;
    // verdeckt: hinter dem letzten Filter kein Feld, seine Länge verriete das Ergebnis
    const skip = s.hidden && seg === edges.length - 2;
    for (let x = a + 6; x < b - 4 && !skip; x += 9) {
      const phase = Math.cos(k * x - omega * s.t);
      let ang = dirs[seg]!;
      let amp = amps[seg]!;
      if (seg === 0) {
        ang = hashAngle(Math.round(x), Math.floor(s.t * 5));
        amp = A0;
      }
      const e = amp * phase;
      const tip = P(x, e * Math.cos(ang), e * Math.sin(ang));
      const base = P(x, 0, 0);
      g.strokeStyle = withAlpha(fieldColor, seg === 0 ? 0.45 : 0.9);
      g.beginPath();
      g.moveTo(base[0], base[1]);
      g.lineTo(tip[0], tip[1]);
      g.stroke();
    }
    if (seg < fx.length) filter(fx[seg]!, list[seg]!, names[seg]!);
  }

  const small = (label: string, x: number, y: number) => text(v, label, x, y, { size: 12, color: th.muted, align: 'center' });
  small(v.tr('lamp'), xL - (lampImg ? lampPhotoReach(lampS) / 2 : lampS * 0.55), Math.max(labelY, lampImg ? y0 + lampPhotoFoot(lampS) + 16 : 0));
  small(v.tr('unpol'), (edges[0]! + edges[1]!) / 2, y0 - R - 12);

  const h = R * 0.9;
  drawScreen(g, th, [P(xR, h, h), P(xR, h, -h), P(xR, -h, -h), P(xR, -h, h)], xR, y0, h * 0.75, s.hidden ? 0 : last, footY);
  if (s.hidden) tag(v, '?', xR, y0, th.text);
  small(v.tr('screen'), xR, labelY);
}

/** Anteil hinter dem letzten Filter, bezogen auf das Licht hinter dem ersten. */
function share(list: readonly number[], real: boolean): number {
  const vals = stages(list, real ? REAL : undefined);
  return vals.at(-1)! / vals[0]!;
}

export function drawPol(v: View, r: Rect, s: PolState): void {
  title(v, v.tr('polTitle'), r.w);
  const L = layout(v, r, 0, v.compact ? { a: 0.26, b: 0.21 } : { a: 0.31, b: 0.26 });
  bench(v, L.a, s);
  const over = s.mitte && s.overMiddle;
  const at = (x: number) => (over ? [s.th1, x, s.th2] : s.mitte ? [s.th1, s.th3, x] : [s.th1, x]);
  const x = over ? s.th3 : s.th2;
  const cI = v.th.series[1]!;
  const cE = v.th.series[4]!;
  const cR = v.th.series[2]!;
  const a = axes(
    v,
    L.b,
    { min: 0, max: 180, label: v.tr(over ? 'axisMiddle' : 'axisAnalyser'), ticks: [0, 45, 90, 135, 180] },
    { min: 0, max: 1, label: v.tr('axisShare'), ticks: [0, 0.25, 0.5, 0.75, 1] },
    [
      { label: v.tr('intensity'), color: cI },
      { label: v.tr('amplitude'), color: cE, dash: true },
      ...(s.real ? [{ label: v.tr('realShort'), color: cR }] : []),
    ],
  );
  if (!s.hidden) {
    curve(v, a, (u) => share(at(u), false), 0, 180, cI, 2.6);
    curve(v, a, (u) => Math.sqrt(share(at(u), false)), 0, 180, cE, 2, [6, 4]);
    if (s.real) curve(v, a, (u) => share(at(u), true), 0, 180, cR, 1.6);
    dot(v, a.X(x), a.Y(share(at(x), false)), cI);
    dot(v, a.X(x), a.Y(Math.sqrt(share(at(x), false))), cE, 4);
  }

  const list = angles(s);
  const ideal = stages(list);
  const real = stages(list, REAL);
  const names = s.mitte ? ['rowF1', 'rowF3', 'rowF2'] : ['rowF1', 'rowF2'];
  const cols = [v.tr('colBehind'), v.tr('colI'), v.tr('colE'), ...(s.real ? [v.tr('colReal')] : [])];
  const rows = [
    { cells: [v.tr('rowLamp'), '100,0\u00A0%', '–', ...(s.real ? ['100,0\u00A0%'] : [])].map((c) => (v.lang === 'en' ? c.replace(',', '.') : c)) },
    ...ideal.map((i, k) => {
      const hide = s.hidden && k > 0;
      return {
        active: k === ideal.length - 1,
        cells: [v.tr(names[k]!), hide ? '?' : pct(v, i), hide ? '?' : pct(v, Math.sqrt(i / ideal[0]!)), ...(s.real ? [hide ? '?' : `${v.fmt.fixed(100 * real[k]!, 2)}\u00A0%`] : [])],
      };
    }),
  ];
  const used = grid(v, L.t, cols, rows);
  foot(v, below(v, L, used), polMessage(v, s), ['film', 'stress', 'camfilter']);
}
