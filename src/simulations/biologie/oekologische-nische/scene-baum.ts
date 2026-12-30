/** Ansicht „Bäume im Wald“: Ökogramm (Feuchte gegen Säure) und Waldbild des gewählten Baums. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, fit, frame, label, legend, paragraph, type PanelView } from '../../../sim-core/bio';
import { drawTreeArt } from './art-plants';
import { badge, chipRow, coverPhoto, scene, tone, vGrad } from './common';
import { TREE_CAN, TREE_IDS, TREE_WINS, type Poly, type TreeId } from './model';

export interface ForestState {
  art: TreeId;
}

const SERIES: Record<TreeId, number> = { buche: 2, eiche: 3, kiefer: 1, erle: 0 };
export const treeColor = (v: PanelView, id: TreeId): string => v.th.series[SERIES[id]]!;

/** Fläche mit weichen Ecken über dem Feld `r` (x nach rechts, y nach oben) */
function blob(v: PanelView, r: Rect, p: Poly): void {
  const g = v.g;
  const pts = p.map(([x, y]) => ({ x: r.x + x * r.w, y: r.y + r.h - y * r.h }));
  const mid = (a: { x: number; y: number }, b: { x: number; y: number }) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  g.beginPath();
  const start = mid(pts[pts.length - 1]!, pts[0]!);
  g.moveTo(start.x, start.y);
  pts.forEach((q, i) => {
    const m = mid(q, pts[(i + 1) % pts.length]!);
    g.quadraticCurveTo(q.x, q.y, m.x, m.y);
  });
  g.closePath();
}

/** Feld aus Feuchte und Säure; `show` false = Bereiche verdeckt (auch für Aufgaben) */
export function drawEcogram(v: PanelView, r: Rect, art: TreeId, show: boolean, color?: string): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 6);
  g.fillStyle = v.th.dark ? '#17202c' : '#f7f8fb';
  g.fill();
  g.clip();
  g.strokeStyle = v.th.grid;
  g.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    g.beginPath();
    g.moveTo(r.x + (r.w * i) / 4, r.y);
    g.lineTo(r.x + (r.w * i) / 4, r.y + r.h);
    g.moveTo(r.x, r.y + (r.h * i) / 4);
    g.lineTo(r.x + r.w, r.y + (r.h * i) / 4);
    g.stroke();
  }
  if (show) {
    const c = color ?? treeColor(v, art);
    for (const p of TREE_CAN[art]) {
      blob(v, r, p);
      g.fillStyle = withAlpha(c, v.th.dark ? 0.24 : 0.2);
      g.fill();
      g.strokeStyle = withAlpha(c, 0.55);
      g.setLineDash([5, 4]);
      g.lineWidth = 1.4;
      g.stroke();
      g.setLineDash([]);
    }
    for (const p of TREE_WINS[art]) {
      blob(v, r, p);
      g.fillStyle = withAlpha(c, v.th.dark ? 0.82 : 0.78);
      g.fill();
      g.strokeStyle = c;
      g.lineWidth = 2;
      g.stroke();
    }
  }
  g.restore();
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.4;
  roundRect(g, r.x, r.y, r.w, r.h, 6);
  g.stroke();
  if (!show) label(v, '?', r.x + r.w / 2, r.y + r.h / 2, { size: Math.min(56, r.h * 0.4), weight: 750, align: 'center', color: v.th.series[4] });
}

function field(v: PanelView, r: Rect, s: ForestState, inner: number): void {
  const g = v.g;
  card(v, r, treeColor(v, s.art));
  clipTo(v, r, () => {
    const y0 = cardTitle(v, r, v.tr('tField'), treeColor(v, s.art), v.tr('tFieldShort'));
    const items = (['tCan', 'tWins'] as const).map((key, i) => ({
      text: v.tr(key),
      icon: (x: number, y: number) => {
        g.fillStyle = withAlpha(treeColor(v, s.art), i ? 0.8 : 0.22);
        roundRect(g, x - 8, y - 7, 16, 14, 3);
        g.fill();
        g.strokeStyle = treeColor(v, s.art);
        g.lineWidth = 1.2;
        g.setLineDash(i ? [] : [3, 2]);
        g.stroke();
        g.setLineDash([]);
      },
    }));
    const lw = r.w - 2 * inner;
    const lh = legend(v, items, 0, 0, lw, false);
    legend(v, items, r.x + inner, y0 - 2, lw);
    const left = r.x + 60;
    const top = y0 + lh + 4;
    const box: Rect = { x: left, y: top, w: r.x + r.w - inner - left, h: r.y + r.h - top - 44 };
    drawEcogram(v, box, s.art, !v.hide);
    // Achsen
    label(v, v.tr('tLime'), left - 6, box.y + 10, { size: fit(v, v.tr('tLime'), 12, 52), align: 'right', weight: 650 });
    label(v, v.tr('tAcid'), left - 6, box.y + box.h - 10, { size: 12, align: 'right', weight: 650 });
    g.strokeStyle = v.th.muted;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(left - 24, box.y + box.h - 24);
    g.lineTo(left - 24, box.y + 24);
    g.moveTo(left - 28, box.y + 30);
    g.lineTo(left - 24, box.y + 22);
    g.lineTo(left - 20, box.y + 30);
    g.stroke();
    const by = box.y + box.h + 14;
    label(v, v.tr('tDry'), box.x, by, { size: 12, weight: 650 });
    label(v, v.tr('tWet'), box.x + box.w, by, { size: 12, weight: 650, align: 'right' });
    label(v, `${v.tr('tMoist')} →`, box.x + box.w / 2, by + 17, { size: 12.5, align: 'center', color: v.th.muted });
  });
}

/** Wald aus dem gewählten Baum: Foto, sonst gezeichnete Szene mit passendem Boden */
function forest(v: PanelView, r: Rect, s: ForestState): void {
  const g = v.g;
  if (!coverPhoto(v, `w_${s.art}`, r)) {
    scene(v, r, () => {
      g.fillStyle = vGrad(v, r.y, r.y + r.h, v.th.dark ? ['#17263b', '#21333f'] : ['#cfe6f7', '#eef4ec']);
      g.fillRect(r.x, r.y, r.w, r.h);
      const ground = r.y + r.h * 0.84;
      const h = Math.min((ground - r.y) * 0.95, r.w * 0.62);
      // Bäume im Hintergrund, verblasst
      g.save();
      g.globalAlpha = 0.45;
      for (let i = 0; i < 6; i++) drawTreeArt(g, s.art, r.x + r.w * (0.06 + 0.18 * i), ground - 8, h * (0.6 + 0.07 * (i % 3)), 11 + i);
      g.restore();
      const soil: Record<TreeId, readonly [string, string]> = { buche: ['#9a7446', '#6c4f2e'], eiche: ['#8f8a3e', '#635c28'], kiefer: ['#d5b676', '#a8894e'], erle: ['#4d6b44', '#2f4630'] };
      g.fillStyle = vGrad(v, ground, r.y + r.h, [tone(v, soil[s.art][0], soil[s.art][1]), tone(v, soil[s.art][1], '#222019')]);
      g.beginPath();
      g.moveTo(r.x, ground + 4);
      g.quadraticCurveTo(r.x + r.w * 0.5, ground - 12, r.x + r.w, ground + 2);
      g.lineTo(r.x + r.w, r.y + r.h);
      g.lineTo(r.x, r.y + r.h);
      g.fill();
      if (s.art === 'erle') {
        // stehendes Wasser im Bruchwald
        for (const [fx, fy, w] of [[0.22, 0.92, 0.18], [0.66, 0.95, 0.24], [0.9, 0.9, 0.12]] as const) {
          g.fillStyle = tone(v, '#8fbcd6', '#3c617c');
          g.beginPath();
          g.ellipse(r.x + r.w * fx, r.y + r.h * fy, r.w * w, r.h * 0.035, 0, 0, Math.PI * 2);
          g.fill();
        }
      }
      drawTreeArt(g, s.art, r.x + r.w * 0.5, ground + 4, h, 3);
      drawTreeArt(g, s.art, r.x + r.w * 0.14, ground + 12, h * 0.66, 5);
      drawTreeArt(g, s.art, r.x + r.w * 0.87, ground + 9, h * 0.74, 7);
      for (let i = 0; i < 24; i++) {
        const x = r.x + ((i * 47.9) % r.w);
        const y = ground + 10 + ((i * 13.7) % Math.max(6, r.y + r.h - ground - 14));
        g.strokeStyle = tone(v, s.art === 'kiefer' ? '#7d8a4a' : '#5c7c36', '#48602c');
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - 3, y - 6);
        g.moveTo(x, y);
        g.lineTo(x + 3, y - 7);
        g.stroke();
      }
    });
  }
  badge(v, v.tr(`sp_${s.art}`), r.x + r.w / 2, r.y + 20, r, { size: 15, color: treeColor(v, s.art), weight: 700 });
}

export function drawBaum(v: PanelView, r: Rect, s: ForestState): void {
  const { pad, gap, inner, narrow } = frame(r);
  const full = r.w - 2 * pad;
  const chips: Rect = { x: pad, y: pad, w: full, h: narrow ? 64 : 58 };
  chipRow(
    v,
    chips,
    TREE_IDS.map((id) => ({ id: `art2_${id}`, text: v.tr(`sp_${id}`), on: id === s.art, draw: (q: Rect) => drawTreeArt(v.g, id, q.x + q.w / 2, q.y + q.h, Math.min(q.h, q.w * 1.2), 3) })),
    treeColor(v, s.art),
  );
  const top = chips.y + chips.h + gap;
  const h = r.h - top - pad;
  const text = v.hide ? v.tr('tHidden') : v.tr(`tX_${s.art}`);
  const textH = narrow ? 82 : 92;
  const textCard = (q: Rect) => {
    card(v, q, treeColor(v, s.art));
    paragraph(v, text, q.x + inner + 6, q.y + 10, q.w - 2 * inner - 6, { size: 14, maxH: q.h - 16 });
  };
  if (narrow) {
    const fieldH = Math.min(Math.round(h * 0.55), full + 40);
    field(v, { x: pad, y: top, w: full, h: fieldH }, s, inner);
    const fy = top + fieldH + gap;
    forest(v, { x: pad, y: fy, w: full, h: r.h - pad - fy - textH - gap }, s);
    textCard({ x: pad, y: r.h - pad - textH, w: full, h: textH });
  } else {
    const lw = Math.round(full * 0.56);
    field(v, { x: pad, y: top, w: lw, h }, s, inner);
    const x = pad + lw + gap;
    forest(v, { x, y: top, w: full - lw - gap, h: h - textH - gap }, s);
    textCard({ x, y: top + h - textH, w: full - lw - gap, h: textH });
  }
}
