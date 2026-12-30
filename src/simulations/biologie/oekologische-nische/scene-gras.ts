/** Ansicht „Gräser im Beet“: schräges Beet über dem Grundwasser, darunter die Ertragskurven. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, chart, curve, frame, label, legend, paragraph, veil, type PanelView } from '../../../sim-core/bio';
import { drawTuft } from './art-plants';
import { badge, chipRow, scene, tone, vGrad } from './common';
import { GRASS_IDS, GW_MAX, yieldAt, type GrassId } from './model';

export interface BedState {
  together: boolean;
  /** Grundwasserabstand in cm */
  gw: number;
  move: (gw: number) => void;
}

const SERIES: Record<GrassId, number> = { fuchsschwanz: 0, glatthafer: 2, trespe: 1 };
const colorOf = (v: PanelView, id: GrassId): string => v.th.series[SERIES[id]]!;

/** Ein Streifen Boden mit schräger Oberfläche; liefert die Höhe der Oberfläche bei gw */
function wedge(v: PanelView, r: Rect, X: (gw: number) => number, o: { rise: number; base: number }): (gw: number) => number {
  const g = v.g;
  const surf = (gw: number) => o.base - (gw / GW_MAX) * o.rise;
  const bottom = r.y + r.h;
  const x0 = X(0);
  const x1 = X(GW_MAX);
  g.beginPath();
  g.moveTo(x0, surf(0));
  g.lineTo(x1, surf(GW_MAX));
  g.lineTo(x1, bottom);
  g.lineTo(x0, bottom);
  g.closePath();
  g.fillStyle = vGrad(v, o.base - o.rise, bottom, v.th.dark ? ['#6b5039', '#4b3727', '#33261b'] : ['#b88c60', '#94693f', '#74502f']);
  g.fill();
  g.save();
  g.clip();
  // Grundwasser: unterer Teil blau
  g.fillStyle = vGrad(v, o.base, bottom, v.th.dark ? ['rgba(70,140,220,0.45)', 'rgba(50,100,170,0.6)'] : ['rgba(90,165,240,0.55)', 'rgba(60,130,210,0.75)']);
  g.fillRect(x0, o.base, x1 - x0, bottom - o.base);
  g.strokeStyle = tone(v, '#2f7fd0', '#7fb8f0');
  g.lineWidth = 2;
  g.beginPath();
  for (let x = x0; x <= x1; x += 6) g.lineTo(x, o.base + Math.sin(x / 14 + (v.still ? 0 : v.time * 1.5)) * 1.2);
  g.stroke();
  // Steinchen
  for (let i = 0; i < (x1 - x0) / 9; i++) {
    const px = x0 + ((i * 83.3) % (x1 - x0));
    const py = surf(((px - x0) / (x1 - x0)) * GW_MAX) + 6 + ((i * 29.7) % Math.max(8, bottom - o.base + o.rise * 0.6));
    g.fillStyle = 'rgba(255,240,215,0.2)';
    g.beginPath();
    g.ellipse(px, py, 2.6, 1.8, i, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  g.strokeStyle = tone(v, '#4f7a30', '#40612a');
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(x0, surf(0));
  g.lineTo(x1, surf(GW_MAX));
  g.stroke();
  return surf;
}

function tufts(v: PanelView, ids: readonly GrassId[], X: (gw: number) => number, surf: (gw: number) => number, hmax: number, together: boolean): void {
  const g = v.g;
  const count = Math.max(8, Math.min(14, Math.round((X(GW_MAX) - X(0)) / (together ? 46 : 40))));
  const step = GW_MAX / count;
  for (let i = 0; i < count; i++) {
    ids.forEach((id, k) => {
      const gw = step * (i + 0.5) + (together ? (k - 1) * step * 0.28 : 0);
      // bei verdeckter Lösung alle gleich hoch
      const share = v.hide ? 0.6 : yieldAt(id, gw, together) / 100;
      const h = hmax * share;
      const sway = v.still ? 0 : Math.sin(v.time * 1.7 + gw / 17 + k) * h * 0.05;
      if (share > 0.04) drawTuft(g, id, X(gw), surf(gw) + 1 + (together ? k * 0.8 : 0), h, sway, i * 7 + k);
    });
  }
}

function bed(v: PanelView, r: Rect, s: BedState, X: (gw: number) => number): void {
  const g = v.g;
  scene(v, r, () => {
    g.fillStyle = vGrad(v, r.y, r.y + r.h, v.th.dark ? ['#15233a', '#1b2a3d'] : ['#d6ebfa', '#f4f8fb']);
    g.fillRect(r.x, r.y, r.w, r.h);
    const head = r.y + 36;
    label(v, v.tr('gBed'), r.x + 14, r.y + 18, { size: 15, weight: 650 });
    if (s.together) {
      const soil = Math.min(30, r.h * 0.12);
      const base = r.y + r.h - soil;
      const hmax = Math.min((base - head) * 0.66, 130);
      const rise = Math.max(20, base - head - hmax * 0.8);
      const surf = wedge(v, r, X, { rise, base });
      tufts(v, GRASS_IDS, X, surf, hmax, true);
      label(v, v.tr('gWater'), X(GW_MAX) - 6, base + soil / 2 + 1, { size: 12.5, weight: 700, align: 'right', color: '#ffffff' });
    } else {
      // drei eigene Beete untereinander, flacher gezeichnet
      const row = (r.h - 34) / 3;
      GRASS_IDS.forEach((id, i) => {
        const q: Rect = { x: r.x, y: r.y + 32 + i * row, w: r.w, h: row - 2 };
        const base = q.y + q.h - 7;
        const rise = Math.min(q.h * 0.18, 16);
        const surf = wedge(v, q, X, { rise, base });
        tufts(v, [id], X, surf, q.h - 6 - rise * 0.6, false);
        badge(v, v.tr(`sp_${id}`), r.x + r.w - 40, q.y + 11, r, { size: 12, color: colorOf(v, id) });
      });
    }
    // Stelle im Beet
    g.strokeStyle = withAlpha(v.th.text, 0.6);
    g.lineWidth = 1.5;
    g.setLineDash([4, 4]);
    g.beginPath();
    g.moveTo(X(s.gw), r.y + 30);
    g.lineTo(X(s.gw), r.y + r.h);
    g.stroke();
    g.setLineDash([]);
    badge(v, `${v.fmt.num(s.gw, 0)} cm`, X(s.gw), r.y + 18, { x: r.x + 170, y: r.y, w: r.w - 260, h: r.h }, { size: 12.5 });
    label(v, `${v.tr('gDry')} →`, r.x + r.w - 14, r.y + 18, { size: 12.5, weight: 700, align: 'right', color: v.th.series[3] });
  });
  v.grab('gw', r, (x) => s.move(((x - X(0)) / (X(GW_MAX) - X(0))) * GW_MAX));
}

function yields(v: PanelView, r: Rect, s: BedState, narrow: boolean): void {
  const items = GRASS_IDS.map((id) => ({
    text: v.tr(`sp_${id}`),
    icon: (x: number, y: number) => {
      v.g.fillStyle = colorOf(v, id);
      roundRect(v.g, x - 9, y - 2, 18, 4, 2);
      v.g.fill();
    },
  }));
  const lw = r.w - 28;
  const lh = narrow ? legend(v, items, 0, 0, lw, false) : 0;
  const a = chart(v, r, {
    title: narrow ? v.tr('gChart') : `${v.tr('gChart')} (${v.tr(s.together ? 'gTogether' : 'gAlone')})`,
    accent: v.th.series[2]!,
    x1: GW_MAX,
    y1: 100,
    xTicks: [0, 25, 50, 75, 100, 125, 150],
    yTicks: [0, 50, 100],
    xLabel: v.tr('gX'),
    yLabel: v.tr('gY'),
    extraTop: lh,
  });
  if (narrow) legend(v, items, r.x + 14, a.top - 24 - lh - 4, lw);
  else legend(v, items, r.x + r.w * 0.45, r.y + 11, r.w * 0.55 - 8);
  label(v, v.tr('gWet'), a.left, a.bottom + 30, { size: 12, weight: 700, color: v.th.series[0] });
  if (v.hide) {
    veil(v, { x: a.left + 6, y: a.top, w: a.right - a.left - 6, h: a.bottom - a.top - 6 }, '');
    return;
  }
  const g = v.g;
  for (const id of GRASS_IDS) curve(v, a, GW_MAX, (x) => yieldAt(id, x, s.together), colorOf(v, id), { width: 2.8 });
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.setLineDash([4, 4]);
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(a.X(s.gw), a.top - 4);
  g.lineTo(a.X(s.gw), a.bottom);
  g.stroke();
  g.setLineDash([]);
  for (const id of GRASS_IDS) {
    g.beginPath();
    g.arc(a.X(s.gw), a.Y(yieldAt(id, s.gw, s.together)), 5, 0, Math.PI * 2);
    g.fillStyle = colorOf(v, id);
    g.fill();
    g.strokeStyle = v.th.dark ? '#0f1620' : '#ffffff';
    g.lineWidth = 2;
    g.stroke();
  }
  v.grab('gw2', { x: a.left - 8, y: a.top - 8, w: a.right - a.left + 16, h: a.bottom - a.top + 20 }, (x) => s.move(a.invX(x)));
}

export function drawGras(v: PanelView, r: Rect, s: BedState): void {
  const { pad, gap, inner, narrow } = frame(r);
  const full = r.w - 2 * pad;
  const items = [
    { id: 'zus_0', text: v.tr('gAlone'), on: !s.together },
    { id: 'zus_1', text: v.tr('gTogether'), on: s.together },
  ];
  const text = v.hide ? v.tr('gHidden') : v.tr(`gT_${s.together ? 1 : 0}`);
  const chips: Rect = { x: pad, y: pad, w: narrow ? full : 250, h: 36 };
  chipRow(v, chips, items, v.th.series[2]!);
  // breit steht der Merksatz neben den Tasten, schmal unten
  const textH = narrow ? 54 : 0;
  const textBox: Rect = narrow ? { x: pad, y: r.h - pad - textH, w: full, h: textH } : { x: pad + chips.w + gap, y: pad, w: full - chips.w - gap, h: chips.h };
  card(v, textBox, v.th.series[2]!);
  const th = paragraph(v, text, 0, 0, textBox.w - 2 * inner - 8, { size: 13.5, weight: 650, maxH: textBox.h - 6, draw: false });
  paragraph(v, text, textBox.x + inner + 8, textBox.y + Math.max(3, (textBox.h - th) / 2), textBox.w - 2 * inner - 8, { size: 13.5, weight: 650, maxH: textBox.h - 6 });
  const top = chips.y + chips.h + gap;
  const rest = (narrow ? textBox.y - gap : r.h - pad) - top - gap;
  const share = s.together ? (narrow ? 0.45 : 0.49) : narrow ? 0.54 : 0.56;
  const bedBox: Rect = { x: pad, y: top, w: full, h: Math.round(rest * share) };
  const chartBox: Rect = { x: pad, y: bedBox.y + bedBox.h + gap, w: full, h: rest - bedBox.h };
  // gleiche x-Achse wie im Diagramm
  const left = chartBox.x + 46;
  const right = chartBox.x + chartBox.w - 18;
  bed(v, bedBox, s, (gw) => left + (gw / GW_MAX) * (right - left));
  yields(v, chartBox, s, narrow);
}
