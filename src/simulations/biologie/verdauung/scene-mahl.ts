/** Ansicht „Mahlzeit“: Lebensmittel wählen; Tabelle zeigt, welcher Bestandteil wo zerlegt wird. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, clipTo, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { drawFood } from './food';
import { fate, FOOD_IDS, FOODS, STOPS, type FoodId, type Part } from './model';

export interface MealState {
  food: FoodId;
  /** Fortschritt 0 … 1 */
  z: number;
}

const PART_COLOR: Record<Part, number> = { staerke: 0, eiweiss: 4, fett: 3, zucker: 1, wasser: 5, ballast: 2 };

/** erreichter Ort: 0 … 3, 4 = Ende */
export const stopAt = (z: number): number => Math.min(STOPS.length, Math.floor(z * (STOPS.length + 1)));

function picker(v: PanelView, r: Rect, s: MealState): void {
  const gap = 6;
  const w = (r.w - (FOOD_IDS.length - 1) * gap) / FOOD_IDS.length;
  FOOD_IDS.forEach((id, i) => {
    const q: Rect = { x: r.x + i * (w + gap), y: r.y, w, h: r.h };
    chip(v, q, '', id === s.food, v.th.series[0]!);
    drawFood(v, id, { x: q.x + 4, y: q.y + 4, w: q.w - 8, h: q.h - 24 });
    const t = v.tr(`f_${id}`);
    label(v, t, q.x + q.w / 2, q.y + q.h - 11, { size: fit(v, t, 13, q.w - 6, 650), weight: 650, align: 'center' });
    v.hit(`food_${id}`, q, t);
  });
}

function table(v: PanelView, r: Rect, s: MealState, inner: number, narrow: boolean): void {
  const g = v.g;
  card(v, r, v.th.series[0]!);
  clipTo(v, r, () => {
    const y0 = cardTitle(v, r, v.tr('mTitle'), v.th.series[0]!);
    const parts = FOODS[s.food];
    const reached = v.still ? STOPS.length : stopAt(s.z);
    const cols = narrow ? STOPS.length : STOPS.length + 1;
    const nameW = narrow ? 84 : 112;
    const x0 = r.x + inner + nameW;
    const endW = narrow ? 0 : 150;
    const cw = (r.w - 2 * inner - nameW - endW) / STOPS.length;
    const headH = 26;
    const footH = narrow ? 0 : 6;
    const rowH = Math.min(narrow ? 34 : 40, (r.y + r.h - y0 - headH - footH - 8) / parts.length);
    const colX = (i: number) => x0 + i * cw;
    const colW = (i: number) => (i < STOPS.length ? cw : endW);
    // aktueller Ort als helle Spalte
    if (reached < cols) {
      roundRect(g, colX(reached) + 1, y0, colW(reached) - 2, headH + parts.length * rowH, 9);
      g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.18 : 0.09);
      g.fill();
    }
    for (let i = 0; i < cols; i++) {
      const t = i < STOPS.length ? v.tr(`stop_${STOPS[i]!}`) : v.tr('mResult');
      label(v, t, colX(i) + colW(i) / 2, y0 + 13, { size: fit(v, t, 13, colW(i) - 4, 700), weight: 700, align: 'center' });
    }
    parts.forEach((part, row) => {
      const y = y0 + headH + row * rowH;
      const col = v.th.series[PART_COLOR[part]]!;
      g.strokeStyle = v.th.grid;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(r.x + inner, y);
      g.lineTo(r.x + r.w - inner, y);
      g.stroke();
      g.fillStyle = col;
      g.beginPath();
      g.arc(r.x + inner + 5, y + rowH / 2, 4.5, 0, Math.PI * 2);
      g.fill();
      const name = v.tr(`p_${part}`);
      label(v, name, r.x + inner + 14, y + rowH / 2, { size: fit(v, name, 13, nameW - 16, 650), weight: 650 });
      for (let i = 0; i < cols; i++) {
        const cx = colX(i) + colW(i) / 2;
        const seen = i <= reached;
        if (i === STOPS.length) {
          const t = v.hide ? '?' : seen ? v.tr(`r_${part}`) : '';
          label(v, t, cx, y + rowH / 2, { size: fit(v, t, 12.5, endW - 8), align: 'center' });
          continue;
        }
        const what = fate(part, STOPS[i]!);
        if (v.hide || !what) {
          label(v, v.hide ? '?' : '–', cx, y + rowH / 2, { size: 13, align: 'center', color: v.th.muted });
          continue;
        }
        const h = Math.min(26, rowH - 6);
        const gapX = narrow ? 2 : 4;
        const q: Rect = { x: colX(i) + gapX, y: y + (rowH - h) / 2, w: cw - 2 * gapX, h };
        roundRect(g, q.x, q.y, q.w, q.h, 8);
        g.fillStyle = withAlpha(col, seen ? (v.th.dark ? 0.4 : 0.24) : 0.06);
        g.fill();
        g.strokeStyle = seen ? col : withAlpha(col, 0.35);
        g.lineWidth = 1.4;
        g.stroke();
        const lines = v.tr(narrow && what === 'aufnehmen' ? 'fa_aufnehmen2' : `fa_${what}`).split('|');
        lines.forEach((t, k) => label(v, t, cx, q.y + q.h / 2 + 0.5 + (k - (lines.length - 1) / 2) * 11.5, { size: fit(v, t, 12.5, q.w - 2, 600), weight: 600, align: 'center', color: seen ? v.th.text : v.th.muted }));
      }
    });
  });
}

function summary(v: PanelView, r: Rect, s: MealState, inner: number, narrow: boolean): void {
  card(v, r, v.th.series[2]!);
  clipTo(v, r, () => {
    const imgW = narrow ? 0 : Math.min(150, r.w * 0.2);
    if (imgW) drawFood(v, s.food, { x: r.x + r.w - imgW - 10, y: r.y + 8, w: imgW, h: r.h - 16 });
    const w = r.w - 2 * inner - imgW - (imgW ? 10 : 0);
    let y = cardTitle(v, r, v.tr(`f_${s.food}`), v.th.series[2]!);
    if (v.hide) {
      paragraph(v, v.tr('mHidden'), r.x + inner, y, w, { size: 14 });
      return;
    }
    const parts = FOODS[s.food];
    if (narrow) {
      const list = parts.map((p) => `${v.tr(`p_${p}`)} → ${v.tr(`r_${p}`)}`).join(' · ');
      y += paragraph(v, list, r.x + inner, y, w, { size: 12.5, weight: 600, maxH: (r.y + r.h - y) * 0.5 }) + 4;
    }
    const text = parts.includes('ballast') ? `${v.tr('mLeft')} ${v.tr('mFiber')}` : v.tr('mLeftNo');
    y += paragraph(v, text, r.x + inner, y, w, { size: 13.5, maxH: r.y + r.h - y - 6 }) + 4;
    if (r.y + r.h - y > 20) label(v, v.tr('mNote'), r.x + inner, r.y + r.h - 12, { size: 11.5, color: v.th.muted });
  });
}

export function drawMeal(v: PanelView, r: Rect, s: MealState): void {
  const f = frame(r);
  const { pad, gap, inner, narrow } = f;
  const full = r.w - 2 * pad;
  const pick: Rect = { x: pad, y: pad, w: full, h: narrow ? 74 : 100 };
  picker(v, pick, s);
  const rest = r.h - 2 * pad - pick.h - 2 * gap;
  const tab: Rect = { x: pad, y: pick.y + pick.h + gap, w: full, h: Math.round(rest * (narrow ? 0.54 : 0.66)) };
  table(v, tab, s, inner, narrow);
  summary(v, { x: pad, y: tab.y + tab.h + gap, w: full, h: rest - tab.h }, s, inner, narrow);
}
