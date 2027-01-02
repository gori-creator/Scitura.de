/** Ansicht „Woher kommt O₂?“: Sauerstoffatome mit ¹⁸O markieren und verfolgen. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, fit, fluidCard, frame, label, split, T, type PanelView } from '../../../sim-core/bio';
import { arrow, ball, C, info } from './draw';
import { markedIn, o2Mass, type Marked, type OTarget } from './model';

/** Sauerstoffatom; markiert = ¹⁸O */
function oxygen(v: PanelView, x: number, y: number, r: number, marked: boolean): void {
  const c = C(v);
  if (marked) {
    const g = v.g;
    const gr = g.createRadialGradient(x, y, r * 0.6, x, y, r * 2);
    gr.addColorStop(0, withAlpha(c.marked, 0.7));
    gr.addColorStop(1, withAlpha(c.marked, 0));
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, r * 2, 0, Math.PI * 2);
    g.fill();
  }
  ball(v, x, y, r, marked ? c.marked : c.oxygen);
}

type Mol = 'wasser' | 'co2' | 'o2' | 'neuwasser';
function molecule(v: PanelView, kind: Mol, x: number, y: number, r: number, marked: boolean): void {
  const c = C(v);
  const h = mixColor(v.th.dark ? '#c9d2e0' : '#aab4c4', '#ffffff', 0.25);
  if (kind === 'co2') {
    oxygen(v, x - r * 1.5, y, r * 0.85, marked);
    oxygen(v, x + r * 1.5, y, r * 0.85, marked);
    ball(v, x, y, r, c.carbon);
  } else if (kind === 'o2') {
    oxygen(v, x - r * 0.7, y, r * 0.9, marked);
    oxygen(v, x + r * 0.7, y, r * 0.9, marked);
  } else {
    ball(v, x - r * 0.95, y + r * 0.6, r * 0.55, h);
    ball(v, x + r * 0.95, y + r * 0.6, r * 0.55, h);
    oxygen(v, x, y, r * 0.9, marked);
  }
}

/** Zuckerring mit sechs C-Atomen, davon fünf und ein O im Ring; die sechs O-Atome der Hydroxygruppen außen */
function sugar(v: PanelView, x: number, y: number, r: number, marked: boolean): void {
  const c = C(v);
  const at = (i: number, d: number): [number, number] => [x + Math.cos((i * Math.PI) / 3) * d, y + Math.sin((i * Math.PI) / 3) * d * 0.9];
  for (let i = 0; i < 6; i++) {
    const [px, py] = at(i, r * 2.1);
    if (i === 0) oxygen(v, px, py, r * 0.75, marked);
    else ball(v, px, py, r, c.carbon);
  }
  // sechstes C-Atom seitlich am Ring
  const [sx, sy] = at(4, r * 3.6);
  ball(v, sx, sy, r, c.carbon);
  for (const i of [1, 2, 3, 4, 5]) {
    const [px, py] = i === 4 ? [sx - r * 1.7, sy] : at(i, r * 3.5);
    oxygen(v, px, py, r * 0.72, marked);
  }
}

const NAME: Record<Mol | 'zucker', { de: string; en: string }> = {
  wasser: { de: '12 H₂O', en: '12 H₂O' },
  co2: { de: '6 CO₂', en: '6 CO₂' },
  o2: { de: '6 O₂', en: '6 O₂' },
  neuwasser: { de: '6 H₂O (neu)', en: '6 H₂O (new)' },
  zucker: { de: '1 Glucose', en: '1 glucose' },
};

function scene(v: PanelView, r: Rect, m: Marked, progress: number): void {
  const c = C(v);
  const cw = (r.w - 24 - 8) / 2;
  (['wasser', 'co2'] as const).forEach((id, i) => {
    const q: Rect = { x: r.x + 12 + i * (cw + 8), y: r.y + 10, w: cw, h: 30 };
    const t = id === 'wasser' ? T(v, 'H₂¹⁸O geben', 'Supply H₂¹⁸O') : T(v, 'C¹⁸O₂ geben', 'Supply C¹⁸O₂');
    chip(v, q, t, m === id, c.marked);
    v.hit(`m-${id}`, q, t);
  });
  const top = r.y + 52;
  const H = r.h - 52;
  const R = Math.max(5, Math.min(10, r.w / 52, H / 34));
  const lx = r.x + r.w * 0.2;
  const rx = r.x + r.w * 0.78;
  const u = progress;
  // Ausgangsstoffe
  const inY = [top + H * 0.22, top + H * 0.7] as const;
  (['wasser', 'co2'] as const).forEach((kind, i) => {
    const y = inY[i]!;
    // so viele Teilchen zeichnen, wie die Beschriftung sagt: 12 H₂O in vier Reihen, 6 CO₂ in zwei
    const rows = kind === 'wasser' ? 4 : 2;
    const gap = kind === 'wasser' ? R * 2.9 : R * 3.4;
    for (let k = 0; k < rows * 3; k++) molecule(v, kind, lx + ((k % 3) - 1) * R * 5, y + (Math.floor(k / 3) - (rows - 1) / 2) * gap, R, m === kind);
    label(v, NAME[kind][v.lang], lx, y + ((rows - 1) / 2) * gap + R * 1.7 + 12, { size: 13.5, weight: 750, align: 'center', halo: true });
  });
  arrow(v, r.x + r.w * 0.4, top + H * 0.47, r.x + r.w * 0.53, top + H * 0.47, v.th.muted, 5);
  label(v, T(v, 'Licht', 'light'), r.x + r.w * 0.465, top + H * 0.47 - 18, { size: 13, weight: 700, align: 'center', color: c.light });
  // Produkte erscheinen
  const out = [
    ['o2', top + H * 0.15],
    ['zucker', top + H * 0.48],
    ['neuwasser', top + H * 0.81],
  ] as const;
  v.g.save();
  v.g.globalAlpha = 0.25 + 0.75 * u;
  for (const [to, y] of out) {
    const marked = !v.hide && markedIn(m, to as OTarget) > 0;
    if (to === 'zucker') sugar(v, rx + R, y, R, marked);
    else for (let k = 0; k < 6; k++) molecule(v, to, rx + ((k % 3) - 1) * R * 4.4, y + (Math.floor(k / 3) - 0.5) * R * 3, R * 0.9, marked);
    label(v, NAME[to][v.lang], rx, y + R * (to === 'zucker' ? 3.5 : 3) + 11, { size: 13.5, weight: 750, align: 'center', halo: true });
  }
  v.g.restore();
  if (v.hide) {
    const t = T(v, 'Wo taucht ¹⁸O auf?', 'Where does ¹⁸O show up?');
    roundRect(v.g, r.x + r.w * 0.56, top + H * 0.3, r.w * 0.4, 26, 10);
    v.g.fillStyle = withAlpha(v.th.dark ? '#10161f' : '#ffffff', 0.94);
    v.g.fill();
    label(v, t, r.x + r.w * 0.76, top + H * 0.3 + 13, { size: fit(v, t, 13, r.w * 0.38, 700), weight: 700, align: 'center' });
  }
  // Atome unterwegs
  if (u > 0 && u < 1 && !v.hide)
    for (let k = 0; k < 6; k++) {
      const from = m === 'wasser' ? inY[0] : inY[1];
      const to = m === 'wasser' ? out[0][1] : k < 3 ? out[1][1] : out[2][1];
      const s = Math.min(1, Math.max(0, u * 1.4 - k * 0.06));
      if (s > 0 && s < 1) oxygen(v, lx + (rx - lx) * s, from + (to - from) * s, R, true);
    }
}

function meterCard(v: PanelView, r: Rect, m: Marked): void {
  const c = C(v);
  const g = v.g;
  card(v, r, c.marked);
  const y0 = cardTitle(v, r, T(v, 'Gas im Messgerät', 'Gas in the analyser'), c.marked);
  const x = r.x + 14;
  const w = r.w - 28;
  const h = r.y + r.h - y0 - 30;
  const base = y0 + h;
  g.fillStyle = v.th.axis;
  g.fillRect(x, base, w, 1.5);
  const mass = o2Mass(m);
  ([32, 36] as const).forEach((q, i) => {
    const px = x + w * (0.28 + 0.44 * i);
    const hh = v.hide ? 0 : q === mass ? h - 22 : 2;
    roundRect(g, px - 16, base - hh, 32, hh, 5);
    g.fillStyle = q === 36 ? c.marked : c.oxygen;
    g.fill();
    label(v, `${q}`, px, base + 12, { size: 13, weight: 700, align: 'center' });
    label(v, q === 32 ? '¹⁶O₂' : '¹⁸O₂', px, base - hh - 10, { size: 12.5, align: 'center', color: v.th.muted });
  });
  if (v.hide) label(v, '?', x + w / 2, y0 + h / 2, { size: 40, weight: 750, align: 'center', color: v.th.series[4] });
  label(v, T(v, 'Masse', 'mass'), x + w, base + 12, { size: 11.5, align: 'right', color: v.th.muted });
}

export function drawMark(v: PanelView, r: Rect, m: Marked, progress: number): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.66, 0.6);
  fluidCard(v, a, () => scene(v, a, m, progress));
  const th = Math.round(b.h * (f.narrow ? 0.45 : 0.62));
  const t: Rect = { x: b.x, y: b.y, w: b.w, h: th };
  info(
    v,
    t,
    T(v, 'Woher kommt O₂?', 'Where does O₂ come from?'),
    C(v).marked,
    v.hide
      ? T(v, 'Ein Ausgangsstoff trägt den schweren Sauerstoff ¹⁸O. In welchen Produkten findest du ihn wieder?', 'One starting substance carries the heavy oxygen ¹⁸O. In which products will you find it again?')
      : m === 'wasser'
        ? T(v, 'Das ¹⁸O aus dem Wasser steckt im Gas. Der frei werdende Sauerstoff stammt also aus dem Wasser.', 'The ¹⁸O from the water ends up in the gas. So the released oxygen comes from water.')
        : T(v, 'Das ¹⁸O aus dem CO₂ landet im Zucker und in neuem Wasser, nicht im Gas.', 'The ¹⁸O from CO₂ ends up in the sugar and in new water, not in the gas.'),
    [],
    '6 CO₂ + 12 H₂O\u00a0→ C₆H₁₂O₆ + 6\u00a0O₂ + 6\u00a0H₂O',
  );
  meterCard(v, { x: b.x, y: b.y + th + f.gap, w: b.w, h: b.h - th - f.gap }, m);
}
