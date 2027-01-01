/** Ansichten „Herzschlag“ sowie „Druck und Volumen“: beide zeigen denselben Augenblick des Herzzyklus. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, clipTo, curve, fit, frame, handle, label, legend, lineIcon, measure, paragraph, veil, type PanelView } from '../../../sim-core/bio';
import { drawHeart, heartPoint, palette, SPOTS } from './heart';
import { CYCLE, heartAt, heartSound, PHASES, phaseStarts, type Phase } from './model';

export interface BeatState {
  /** Anteil des Herzzyklus 0…1 */
  x: number;
  beats: number;
  setX: (x: number) => void;
}

export const phaseColor = (v: PanelView, p: Phase): string => v.th.series[p === 'anspannung' ? 3 : p === 'austreibung' ? 1 : p === 'entspannung' ? 4 : 0]!;

const LEFT: readonly (readonly [string, keyof typeof SPOTS])[] = [
  ['nHohl', 'hohlvene'],
  ['nRV', 'rv'],
  ['nTasche', 'taschenR'],
  ['nSegel', 'segelR'],
  ['nRK', 'rk'],
];
const RIGHT: readonly (readonly [string, keyof typeof SPOTS])[] = [
  ['nAorta', 'aorta'],
  ['nLA', 'lungenarterie'],
  ['nLVen', 'lungenvenen'],
  ['nLV', 'lvh'],
  ['nLK', 'lka'],
];

/** Herz mit Beschriftung an den Seiten (im Aufgabenmodus Buchstaben) */
export function labelledHeart(v: PanelView, r: Rect, s: BeatState): void {
  const g = v.g;
  const text = (key: string, i: number) => (v.hide ? String.fromCharCode(65 + i) : v.tr(key));
  const widest = Math.max(...[...LEFT, ...RIGHT].flatMap(([k]) => v.tr(k).split('|')).map((t) => measure(v, t, 12.5, 650)));
  const side = widest + 16;
  const scale = Math.min((r.w - 2 * side) / 206, (r.h - 40) / 262);
  const o = { x: r.x + r.w / 2 - 2 * scale, y: r.y + (r.h - 24) / 2 + 11 * scale, s: scale, state: heartAt(s.x), phase: s.x, beats: s.beats, cells: true };
  drawHeart(v, o);
  const lab = (list: typeof LEFT, right: boolean) => {
    const top = r.y + 26;
    const step = (r.h - 74) / (list.length - 1);
    let min = -Infinity;
    list.forEach(([key, spot], i) => {
      const q = heartPoint(o, SPOTS[spot]);
      const y = Math.max(min, q.y * 0.55 + (top + i * step) * 0.45);
      const lines = text(key, i + (right ? LEFT.length : 0)).split('|');
      min = y + lines.length * 15 + 8;
      const x = right ? r.x + r.w - 10 : r.x + 10;
      const edge = right ? r.x + r.w - side + 2 : r.x + side - 2;
      let w = 0;
      lines.forEach((t, k) => (w = Math.max(w, label(v, t, x, y + k * 15 - (lines.length - 1) * 7.5, { size: v.hide ? 16 : 12.5, weight: 650, align: right ? 'right' : 'left', color: v.hide ? v.th.series[4] : v.th.text }))));
      g.strokeStyle = withAlpha(v.th.text, 0.65);
      g.lineWidth = 1.2;
      g.beginPath();
      const from = right ? x - w - 5 : x + w + 5;
      g.moveTo(from, y);
      g.lineTo(right ? Math.max(edge, q.x) : Math.min(edge, q.x), y);
      g.lineTo(q.x, q.y);
      g.stroke();
      g.fillStyle = v.th.dark ? '#ffffff' : '#1b2330';
      g.beginPath();
      g.arc(q.x, q.y, 2.6, 0, Math.PI * 2);
      g.fill();
    });
  };
  lab(LEFT, false);
  lab(RIGHT, true);
  // Seitenangabe aus Sicht der Person
  label(v, v.tr('sideR'), r.x + 10, r.y + r.h - 12, { size: 12, color: v.th.muted });
  label(v, v.tr('sideL'), r.x + r.w - 10, r.y + r.h - 12, { size: 12, align: 'right', color: v.th.muted });
}

/** Zeitleiste des Herzzyklus mit den vier Phasen und ziehbarem Zeiger */
function timeline(v: PanelView, r: Rect, s: BeatState): void {
  const g = v.g;
  const st = phaseStarts();
  const ends: Record<Phase, number> = { anspannung: st.austreibung, austreibung: st.entspannung, entspannung: st.fuellung, fuellung: 1 };
  g.save();
  roundRect(g, r.x, r.y, r.w, 14, 7);
  g.clip();
  for (const p of PHASES) {
    g.fillStyle = v.hide ? withAlpha(v.th.text, 0.18) : phaseColor(v, p);
    g.fillRect(r.x + st[p] * r.w, r.y, (ends[p] - st[p]) * r.w + 0.5, 14);
  }
  g.restore();
  for (const t of [0, 0.2, 0.4, 0.6, 0.8]) label(v, `${v.fmt.num(t, 1)}${t === 0.8 ? ' s' : ''}`, r.x + (t / CYCLE) * r.w, r.y + 26, { size: 12, align: t === 0 ? 'left' : t === 0.8 ? 'right' : 'center', color: v.th.muted });
  const x = r.x + s.x * r.w;
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.35)';
  g.shadowBlur = 5;
  g.fillStyle = v.th.dark ? '#ffffff' : '#1b2330';
  roundRect(g, x - 3, r.y - 6, 6, 26, 3);
  g.fill();
  g.restore();
  v.grab('zeit', { x: r.x - 6, y: r.y - 14, w: r.w + 12, h: 46 }, (px) => s.setX(Math.max(0, Math.min(0.999, (px - r.x) / r.w))));
}

export function drawBeat(v: PanelView, r: Rect, s: BeatState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const heart: Rect = f.narrow ? { x: pad, y: pad, w: full, h: Math.round((H - gap) * 0.55) } : { x: pad, y: pad, w: Math.round((full - gap) * 0.62), h: H };
  const info: Rect = f.narrow ? { x: pad, y: heart.y + heart.h + gap, w: full, h: H - heart.h - gap } : { x: heart.x + heart.w + gap, y: pad, w: full - gap - heart.w, h: H };
  card(v, heart);
  labelledHeart(v, heart, s);
  const st = heartAt(s.x);
  const c = v.hide ? v.th.series[4]! : phaseColor(v, st.phase);
  card(v, info, c);
  clipTo(v, info, () => {
    const y0 = cardTitle(v, info, v.hide ? v.tr('pHidden') : v.tr(`p_${st.phase}`), c);
    timeline(v, { x: info.x + inner, y: y0 + 8, w: info.w - 2 * inner, h: 14 }, s);
    // vier Phasen als Tasten
    const cols = 2;
    const bw = (info.w - 2 * inner - 8) / cols;
    const bh = f.narrow ? 28 : 34;
    const starts = phaseStarts();
    let y = y0 + 48;
    if (!v.hide) {
      PHASES.forEach((p, i) => {
        const b: Rect = { x: info.x + inner + (i % 2) * (bw + 8), y: y + Math.floor(i / 2) * (bh + 6), w: bw, h: bh };
        const on = p === st.phase;
        const g = v.g;
        roundRect(g, b.x, b.y, b.w, b.h, 9);
        g.fillStyle = withAlpha(phaseColor(v, p), on ? (v.th.dark ? 0.4 : 0.2) : 0.07);
        g.fill();
        g.strokeStyle = withAlpha(phaseColor(v, p), on ? 1 : 0.4);
        g.lineWidth = on ? 2 : 1;
        g.stroke();
        const name = `${i + 1}  ${v.tr(`s_${p}`)}`;
        label(v, name, b.x + b.w / 2, b.y + b.h / 2 + 0.5, { size: fit(v, name, 13, b.w - 10, 650), weight: 650, align: 'center' });
        v.hit(`phase_${i}`, b, v.tr('goPhase', { p: v.tr(`s_${p}`) }));
        void starts;
      });
      y += 2 * (bh + 6) + 4;
    }
    y += paragraph(v, v.hide ? v.tr('pAsk') : v.tr(`t_${st.phase}`), info.x + inner, y, info.w - 2 * inner, { size: 13.5, maxH: f.narrow ? 58 : 100 }) + 8;
    const rest = info.y + info.h - y;
    if (rest > 40) valveLines(v, { x: info.x + inner, y, w: info.w - 2 * inner, h: rest - 6 }, s);
    // Stethoskop (damit hört man die Herztöne) im freien Raum über der Farb-Anmerkung
    const scope = v.image('stethoscope');
    const room = Math.min(72, info.y + info.h - 68 - (y + 62));
    if (scope && !f.narrow && room >= 40) {
      const sx = info.x + info.w - inner - room;
      const sy = info.y + info.h - 68 - room;
      // dunkler Grund: heller Schimmer, damit sich der schwarze Schlauch abhebt
      if (v.th.dark) {
        roundRect(v.g, sx, sy, room, room, 12);
        v.g.fillStyle = withAlpha(v.th.text, 0.2);
        v.g.fill();
      }
      v.g.drawImage(scope, sx, sy, room, room);
    }
    if (!f.narrow && rest > 120) paragraph(v, v.tr('colorNote'), info.x + inner, info.y + info.h - 62, info.w - 2 * inner, { size: 12, color: v.th.muted, maxH: 56 });
  });
}

/** Stand der Klappen und Herzton in Worten */
function valveLines(v: PanelView, r: Rect, s: BeatState): void {
  const st = heartAt(s.x);
  const g = v.g;
  const rows: [string, boolean][] = [
    ['nSegelP', st.mitral],
    ['nTascheP', st.aortic],
  ];
  rows.forEach(([k, open], i) => {
    const y = r.y + 9 + i * 20;
    if (y > r.y + r.h - 4) return;
    const col = open ? v.th.series[2]! : v.th.series[1]!;
    g.fillStyle = v.hide ? v.th.muted : col;
    g.beginPath();
    g.arc(r.x + 6, y, 5, 0, Math.PI * 2);
    g.fill();
    const w = label(v, `${v.tr(k)}: `, r.x + 18, y, { size: 13 });
    label(v, v.hide ? '?' : v.tr(open ? 'open' : 'shut'), r.x + 20 + w, y, { size: 13, weight: 700, color: v.hide ? v.th.series[4] : col });
  });
  const y = r.y + 9 + 40;
  if (v.hide || y > r.y + r.h - 4) return;
  const snd = heartSound(s.x);
  const on = snd !== null;
  label(v, on ? v.tr(`sound${snd.nr}`) : v.tr('soundNone'), r.x + 18, y, { size: 13, weight: on ? 700 : 400, color: on ? v.th.series[3] : v.th.muted });
}

export function drawPressure(v: PanelView, r: Rect, s: BeatState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const w1 = f.narrow ? full : Math.round((full - gap) * 0.62);
  const h1 = f.narrow ? Math.round((H - 2 * gap) * 0.42) : Math.round((H - gap) * 0.6);
  const h2 = f.narrow ? Math.round((H - 2 * gap) * 0.28) : H - gap - h1;
  const top: Rect = { x: pad, y: pad, w: w1, h: h1 };
  const low: Rect = { x: pad, y: pad + h1 + gap, w: w1, h: h2 };
  const st = heartAt(s.x);
  const c = palette(v);
  const cA = v.th.series[3]!;
  const cV = v.th.series[1]!;
  const cAo = v.th.series[4]!;
  const t = s.x * CYCLE;
  const ticks = [0, 0.2, 0.4, 0.6, 0.8];
  const bands = (a: ReturnType<typeof chart>) => {
    const starts = phaseStarts();
    const ends: Record<Phase, number> = { anspannung: starts.austreibung, austreibung: starts.entspannung, entspannung: starts.fuellung, fuellung: 1 };
    for (const p of PHASES) {
      v.g.fillStyle = withAlpha(phaseColor(v, p), v.th.dark ? 0.16 : 0.1);
      v.g.fillRect(a.X(starts[p] * CYCLE), a.top, (ends[p] - starts[p]) * (a.right - a.left), a.bottom - a.top);
    }
  };
  const items = [
    { text: v.tr('cChamber'), icon: lineIcon(v, cV) },
    { text: v.tr('cAorta'), icon: lineIcon(v, cAo) },
    { text: v.tr('cAtrium'), icon: lineIcon(v, cA) },
  ];
  const lh = legend(v, items, top.x + inner, top.y + 38, top.w - 2 * inner, false);
  const a = chart(v, top, { title: v.tr('dTitle'), short: v.tr('dShort'), accent: cV, x1: CYCLE, y1: 130, xTicks: ticks, yTicks: [0, 40, 80, 120], xLabel: f.narrow ? '' : v.tr('axTime'), yLabel: v.tr('axP'), extraTop: lh + 2 });
  bands(a);
  legend(v, items, top.x + inner, top.y + 38, top.w - 2 * inner);
  const at = (k: 'pV' | 'pA' | 'pAo' | 'vol') => (x: number) => heartAt(Math.min(0.9999, x / CYCLE))[k];
  if (!v.hide) {
    curve(v, a, CYCLE, at('pAo'), cAo, { width: 2.4 });
    curve(v, a, CYCLE, at('pA'), cA, { width: 2.4 });
    curve(v, a, CYCLE, at('pV'), cV, { width: 3 });
  }
  handle(v, a, t, v.hide ? null : st.pV, cV);
  if (v.hide) veil(v, { x: a.left + 6, y: a.top, w: a.right - a.left - 12, h: a.bottom - a.top - 12 }, v.tr('hiddenCurve'));
  const b = chart(v, low, { title: v.tr('vTitle'), short: v.tr('vShort'), accent: c.rich, x1: CYCLE, y1: 140, xTicks: ticks, yTicks: [0, 40, 80, 120], xLabel: v.tr('axTime'), yLabel: v.tr('axV') });
  bands(b);
  if (!v.hide) curve(v, b, CYCLE, at('vol'), c.rich, { width: 3, fill: true });
  handle(v, b, t, v.hide ? null : st.vol, c.rich);
  if (v.hide) veil(v, { x: b.left + 6, y: b.top, w: b.right - b.left - 12, h: b.bottom - b.top - 8 }, v.tr('hiddenCurve'));
  for (const [id, q] of [['kurve', a], ['kurve2', b]] as const) v.grab(id, { x: q.left - 8, y: q.top - 8, w: q.right - q.left + 16, h: q.bottom - q.top + 26 }, (px) => s.setX(Math.max(0, Math.min(0.999, q.invX(px) / CYCLE))));

  // rechts (oder unten): Herz im selben Augenblick und Erklärung
  const side: Rect = f.narrow ? { x: pad, y: low.y + low.h + gap, w: full, h: r.h - pad - low.y - low.h - gap } : { x: pad + w1 + gap, y: pad, w: full - w1 - gap, h: H };
  const pc = v.hide ? v.th.series[4]! : phaseColor(v, st.phase);
  card(v, side, pc);
  clipTo(v, side, () => {
    const hw = f.narrow ? side.h * 0.86 : side.w - 2 * inner;
    const y0 = cardTitle(v, f.narrow ? { ...side, w: side.w - hw * 0.8 } : side, v.hide ? v.tr('pHidden') : v.tr(`s_${st.phase}`), pc);
    const scale = f.narrow ? (side.h - 14) / 268 : Math.min(hw / 212, (side.h * 0.52) / 268);
    const hx = f.narrow ? side.x + side.w - 108 * scale - 6 : side.x + side.w / 2;
    const hy = f.narrow ? side.y + 7 + 142 * scale : y0 + 142 * scale;
    drawHeart(v, { x: hx, y: hy, s: scale, state: st, phase: s.x, beats: s.beats, cells: false });
    const tx = side.x + inner;
    const tw = f.narrow ? side.w - inner - 220 * scale - 14 : side.w - 2 * inner;
    let y = f.narrow ? y0 : hy + 124 * scale;
    y += paragraph(v, v.hide ? v.tr('dHidden') : v.tr(`d_${st.phase}`), tx, y, tw, { size: 13.5, maxH: side.y + side.h - y - (f.narrow ? 6 : 52) }) + 6;
    if (side.y + side.h - y > 40) valveLines(v, { x: tx, y, w: tw, h: 44 }, s);
  });
}
