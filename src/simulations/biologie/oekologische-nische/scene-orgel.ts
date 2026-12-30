/** Ansicht „Temperaturorgel“: Metallrinne zwischen Eis und Heizung, 40 Insekten, Säulen je Abschnitt. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, chart, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { drawCricket, drawFirebug } from './art-insects';
import { badge, chipRow, figure, scene, tone, vGrad } from './common';
import { BUG_IDS, BUG_PREF, bugsAt, inPreference, ORGAN_MAX, ORGAN_MIN, SECTION, SECTIONS, sectionCounts, type BugId } from './model';

export interface TroughState {
  art: BugId;
  /** Fortschritt 0 … 1 */
  z: number;
}

const DRAW = { heimchen: drawCricket, feuerwanze: drawFirebug } as const;

/** Farbe des Metalls je nach Temperatur (kalt blau, warm rot) */
function heatStops(v: PanelView): readonly (readonly [number, string])[] {
  return v.th.dark
    ? [[0, '#2f5d8e'], [0.3, '#4d7486'], [0.55, '#76806f'], [0.75, '#94704d'], [1, '#8e3b30']]
    : [[0, '#86bdf0'], [0.3, '#b9d9e2'], [0.55, '#e4dfc0'], [0.75, '#f2bd85'], [1, '#e8735c']];
}

/** Würfel aus Eis */
function ice(v: PanelView, x: number, y: number, s: number): void {
  const g = v.g;
  g.save();
  roundRect(g, x, y, s, s, s * 0.22);
  g.fillStyle = vGrad(v, y, y + s, v.th.dark ? ['#b9dcf5', '#5e93bd'] : ['#f4fbff', '#aed6f3']);
  g.fill();
  g.strokeStyle = tone(v, '#7db4da', '#9fc9e8');
  g.lineWidth = 1;
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.75)';
  g.fillRect(x + s * 0.18, y + s * 0.16, s * 0.35, s * 0.12);
  g.restore();
}

function trough(v: PanelView, r: Rect, s: TroughState, X: (t: number) => number): void {
  const g = v.g;
  const x0 = X(ORGAN_MIN);
  const x1 = X(ORGAN_MAX);
  const under = Math.min(62, r.h * 0.27);
  const top = r.y + 34;
  const bot = r.y + r.h - under - 20;
  scene(v, r, () => {
    g.fillStyle = vGrad(v, r.y, r.y + r.h, v.th.dark ? ['#1b2431', '#151c27'] : ['#f7f8fb', '#e9ecf2']);
    g.fillRect(r.x, r.y, r.w, r.h);
    // Tischplatte
    g.fillStyle = vGrad(v, r.y + r.h - 24, r.y + r.h, v.th.dark ? ['#4a3b2c', '#2f261d'] : ['#d9b98e', '#b8925f']);
    g.fillRect(r.x, r.y + r.h - 16, r.w, 16);
    const base = r.y + r.h - 16;
    // Eisbehälter unter dem kalten Ende
    const bw = Math.min(110, (x1 - x0) * 0.26);
    const bh = base - bot - 16;
    roundRect(g, x0 - 6, base - bh, bw, bh, 8);
    g.fillStyle = withAlpha(tone(v, '#cfe8f8', '#35618a'), 0.9);
    g.fill();
    g.strokeStyle = tone(v, '#6c9fc4', '#8fbbe0');
    g.lineWidth = 2;
    g.stroke();
    const cube = Math.min(20, bh * 0.55);
    for (let i = 0; i * cube * 1.1 + cube < bw - 4; i++) ice(v, x0 - 2 + i * cube * 1.1, base - cube - 3 - (i % 2) * cube * 0.35, cube);
    // Heizplatte unter dem warmen Ende
    const hw = bw;
    const hx = x1 - hw + 6;
    roundRect(g, hx, base - bh * 0.72, hw, bh * 0.72, 7);
    g.fillStyle = vGrad(v, base - bh, base, v.th.dark ? ['#525b69', '#2a313c'] : ['#6e7787', '#3c434f']);
    g.fill();
    roundRect(g, hx + 8, base - bh * 0.72 - 5, hw - 16, 8, 4);
    g.fillStyle = '#e8502f';
    g.shadowColor = 'rgba(255,90,40,0.8)';
    g.shadowBlur = 14;
    g.fill();
    g.shadowBlur = 0;
    g.beginPath();
    g.arc(hx + hw - 14, base - bh * 0.3, 5, 0, Math.PI * 2);
    g.fillStyle = tone(v, '#d9dee6', '#aab3c0');
    g.fill();
    label(v, v.tr('oHeat'), hx + (hw - 20) / 2, base - bh * 0.3, { size: 12, weight: 650, align: 'center', color: '#ffffff' });
    badge(v, v.tr('oIce'), x0 + bw + 16, base - bh * 0.45, r, { size: 12 });
    // Rinne: hintere Wand, Boden mit Farbverlauf, vordere Kante
    const wall = 9;
    const gr = g.createLinearGradient(x0, 0, x1, 0);
    for (const [k, c] of heatStops(v)) gr.addColorStop(k, c);
    g.fillStyle = vGrad(v, top - wall, top, v.th.dark ? ['#8d98a8', '#4d5766'] : ['#eef1f5', '#9aa4b3']);
    roundRect(g, x0 - 8, top - wall, x1 - x0 + 16, wall + 4, 4);
    g.fill();
    g.fillStyle = gr;
    g.fillRect(x0 - 6, top, x1 - x0 + 12, bot - top);
    g.fillStyle = vGrad(v, top, bot, ['rgba(0,0,0,0.22)', 'rgba(255,255,255,0.16)', 'rgba(255,255,255,0.04)', 'rgba(0,0,0,0.14)']);
    g.fillRect(x0 - 6, top, x1 - x0 + 12, bot - top);
    g.fillStyle = vGrad(v, bot, bot + 12, v.th.dark ? ['#aab4c2', '#525c6b'] : ['#f6f8fa', '#8d97a6']);
    roundRect(g, x0 - 9, bot, x1 - x0 + 18, 12, 4);
    g.fill();
    // Abschnitte
    g.strokeStyle = withAlpha(v.th.text, 0.22);
    g.setLineDash([3, 4]);
    g.lineWidth = 1;
    for (let i = 1; i < SECTIONS; i++) {
      g.beginPath();
      g.moveTo(X(ORGAN_MIN + i * SECTION), top);
      g.lineTo(X(ORGAN_MIN + i * SECTION), bot);
      g.stroke();
    }
    g.setLineDash([]);
    // Insekten
    const step = X(ORGAN_MIN + SECTION) - x0;
    const size = Math.max(21, Math.min(42, step * 0.6, (bot - top) * 0.36));
    bugsAt(s.art, s.z).forEach((b, i) => {
      const x = Math.max(x0 + size * 0.35, Math.min(x1 - size * 0.35, X(b.temp)));
      const y = top + 4 + size * 0.3 + b.lane * Math.max(0, bot - top - size * 0.6 - 8);
      const legs = v.still ? 0 : Math.sin(v.time * 13 + i * 1.9) * b.walking;
      const turn = Math.sin(i * 7.3) * 0.5 + (v.still ? 0 : Math.sin(v.time * 0.9 + i) * 0.12);
      g.fillStyle = 'rgba(0,0,0,0.16)';
      g.beginPath();
      g.ellipse(x + 2, y + 3, size * 0.34, size * 0.15, turn, 0, Math.PI * 2);
      g.fill();
      figure(v, { x: x - size / 2, y: y - size * 0.3, w: size, h: size * 0.6 }, (c) => DRAW[s.art](c, legs), { w: 100, h: 60, flip: b.dir < 0, angle: turn });
    });
    label(v, v.tr('oTrough'), r.x + 14, r.y + 14, { size: 15, weight: 650 });
    badge(v, v.tr(`sp_${s.art}`), r.x + r.w - 70, r.y + 15, r, { size: 13 });
    for (const t of [ORGAN_MIN, ORGAN_MAX]) badge(v, `${t} °C`, t === ORGAN_MIN ? x0 + 20 : x1 - 22, bot - 13, r, { size: 12.5 });
  });
}

function bars(v: PanelView, r: Rect, s: TroughState, narrow: boolean): void {
  const counts = sectionCounts(s.art, s.z);
  const max = Math.max(20, Math.ceil(Math.max(...counts) / 10) * 10);
  const a = chart(v, r, {
    title: v.tr('oCount'),
    accent: v.th.series[2]!,
    x0: ORGAN_MIN,
    x1: ORGAN_MAX,
    y1: max,
    xTicks: Array.from({ length: SECTIONS + 1 }, (_, i) => ORGAN_MIN + i * SECTION),
    yTicks: max > 20 ? [0, 10, 20, 30, 40].filter((t) => t <= max) : [0, 5, 10, 15, 20],
    xLabel: v.tr('oX'),
    yLabel: '',
  });
  const g = v.g;
  const [lo, hi] = BUG_PREF[s.art];
  if (!v.hide) {
    g.fillStyle = withAlpha(v.th.series[2]!, v.th.dark ? 0.24 : 0.15);
    g.fillRect(a.X(lo), a.top - 6, a.X(hi) - a.X(lo), a.bottom - a.top + 6);
  }
  counts.forEach((n, i) => {
    const x = a.X(ORGAN_MIN + i * SECTION) + 3;
    const w = a.X(ORGAN_MIN + (i + 1) * SECTION) - 3 - x;
    const h = a.bottom - a.Y(n);
    const col = heatStops({ ...v, th: { ...v.th, dark: false } })[Math.min(4, Math.round((i / (SECTIONS - 1)) * 4))]![1];
    if (n > 0) {
      roundRect(g, x, a.bottom - h, w, h, Math.min(5, h));
      g.fillStyle = col;
      g.fill();
      g.strokeStyle = withAlpha(v.th.text, 0.4);
      g.lineWidth = 1;
      g.stroke();
      label(v, String(n), x + w / 2, a.bottom - h - 9, { size: narrow ? 12 : 13, weight: 700, align: 'center', halo: true });
    }
  });
  if (!v.hide) badge(v, `${v.tr('kPref')} ${v.fmt.num(lo, 0)}–${v.fmt.num(hi, 0)} °C`, (a.left + a.X(lo)) / 2, a.top + 8, { x: a.left, y: a.top - 8, w: a.right - a.left, h: a.bottom - a.top }, { size: 12, color: v.th.series[2] });
}

export function drawOrgel(v: PanelView, r: Rect, s: TroughState): void {
  const { pad, gap, inner, narrow } = frame(r);
  const full = r.w - 2 * pad;
  const chips: Rect = { x: pad, y: pad, w: full, h: narrow ? 56 : 46 };
  chipRow(
    v,
    chips,
    BUG_IDS.map((id) => ({ id: `art_${id}`, text: v.tr(`sp_${id}`), on: id === s.art, draw: (q: Rect) => figure(v, q, (c) => DRAW[id](c), { w: 100, h: 60 }) })),
    v.th.series[0]!,
  );
  const top = chips.y + chips.h + gap;
  const textH = narrow ? 54 : 38;
  const rest = r.h - top - pad - textH - 2 * gap;
  const tr: Rect = { x: pad, y: top, w: full, h: Math.round(rest * (narrow ? 0.52 : 0.49)) };
  // gleiche Achse wie im Diagramm darunter
  const left = tr.x + 46;
  const right = tr.x + tr.w - 18;
  trough(v, tr, s, (t) => left + ((t - ORGAN_MIN) / (ORGAN_MAX - ORGAN_MIN)) * (right - left));
  bars(v, { x: pad, y: tr.y + tr.h + gap, w: full, h: rest - tr.h }, s, narrow);
  const box: Rect = { x: pad, y: r.h - pad - textH, w: full, h: textH };
  card(v, box, v.th.series[2]!);
  const text = s.z <= 0 ? v.tr('oStart') : s.z < 1 && !v.still ? v.tr('oRun') : v.hide ? v.tr('oEndHidden') : v.tr('oEnd', { n: inPreference(s.art, s.z) });
  paragraph(v, text, box.x + inner + 8, box.y + (narrow ? 9 : 10), box.w - 2 * inner - 8, { size: 14, weight: 650, maxH: box.h - 12 });
}
