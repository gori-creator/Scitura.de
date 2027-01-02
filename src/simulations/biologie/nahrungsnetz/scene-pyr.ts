/** Ansicht „Pyramiden“: Energie, Biomasse und Anzahl im richtigen Verhältnis. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, fit, frame, label, measure, paragraph, type PanelView } from '../../../sim-core/bio';
import { drawOrganism, levelColor, tabs, type Organism } from './common';
import { pyramid, widths, type PyramidType } from './model';

export interface PyramidState {
  typ: PyramidType;
  turned: boolean;
  eta: number;
  start: number;
}

const PICTURE: Record<string, Organism> = {
  tl1: 'eiche', tl2: 'raupe', tl3: 'blaumeise', tl4: 'sperber',
  pyAlgen: 'algen', pyZoo: 'wasserfloh', pyGras: 'wgras', pyMaus: 'feldmaus', pyBussard: 'bussard',
  pyEiche: 'eiche', pyRaupen: 'raupe', pyMeisen: 'blaumeise', pySperber: 'sperber', pyHalme: 'wgras', pyMaeuse: 'feldmaus', pyBussarde: 'bussard',
};

export function valueText(v: PanelView, type: PyramidType, value: number): string {
  const n = v.fmt.num(value, value >= 100 || Number.isInteger(value) ? 0 : value >= 10 ? 1 : 2);
  return type === 'energie' ? `${n} kJ` : type === 'masse' ? (value === 4 || value === 21 ? `${n} g/m²` : `${n} kg`) : n;
}

/** Vergrößerung der Lupe: Zehnerpotenz, bei der die schmalen Stufen noch hineinpassen */
export function loupeFactor(small: number, max: number, room: number): number {
  let f = 10;
  while (small * max * f * 10 <= room) f *= 10;
  return f;
}

export function drawPyramid(v: PanelView, r: Rect, s: PyramidState): void {
  const { narrow, pad, gap, inner } = frame(r);
  const g = v.g;
  const W = r.w - 2 * pad;
  const tabH = 34;
  const turnable = s.typ !== 'energie';
  const types: readonly PyramidType[] = ['energie', 'masse', 'zahl'];
  const typeTabs: Rect = { x: pad, y: pad, w: narrow || !turnable ? W : W * 0.56, h: tabH };
  tabs(v, typeTabs, types.map((t) => ({ id: `typ_${t}`, text: v.tr(t === 'energie' ? 'tabEnergie' : t === 'masse' ? 'tabMasse' : 'tabZahl') })), `typ_${s.typ}`, v.th.series[4]!);
  let top = pad + tabH + gap;
  if (turnable) {
    const q: Rect = narrow ? { x: pad, y: top, w: W, h: tabH } : { x: pad + W * 0.56 + 16, y: pad, w: W * 0.44 - 16, h: tabH };
    tabs(v, q, [{ id: 'um_0', text: v.tr('tabNormal') }, { id: 'um_1', text: v.tr('tabTurned') }], s.turned ? 'um_1' : 'um_0', v.th.series[0]!);
    if (narrow) top += tabH + gap;
  }
  const noteH = narrow ? 96 : 74;
  const box: Rect = { x: pad, y: top, w: W, h: r.h - top - pad - noteH - gap };
  card(v, box, v.th.series[4]!);
  const y0 = cardTitle(v, box, v.tr(`pTitle_${s.typ}`), v.th.series[4]!);
  const levels = pyramid(s.typ, turnable && s.turned, s.start, s.eta);
  const rel = widths(levels);
  const n = levels.length;
  const colW = narrow ? 118 : 190;
  const area: Rect = { x: box.x + colW, y: y0 + 4, w: box.w - colW - 16, h: box.y + box.h - y0 - 12 };
  const needLoupe = !v.hide && rel.some((x) => x * area.w < 8);
  const loupeH = needLoupe ? Math.min(120, area.h * 0.3) : 0;
  const rowH = (area.h - loupeH - 8) / Math.max(3, n);
  const bh = Math.min(44, rowH - 8);
  const cx = area.x + area.w / 2;
  const base = area.y + area.h - loupeH - 4;
  levels.forEach((l, i) => {
    const y = base - (i + 1) * rowH + (rowH - bh) / 2;
    const col = levelColor(v, i + 1);
    const w = v.hide ? area.w * 0.5 : rel[i]! * area.w;
    if (v.hide) {
      roundRect(g, cx - w / 2, y, w, bh, 5);
      g.save();
      g.setLineDash([6, 5]);
      g.strokeStyle = col;
      g.lineWidth = 2;
      g.stroke();
      g.restore();
    } else if (w >= 3) {
      roundRect(g, cx - w / 2, y, w, bh, Math.min(5, w / 2));
      g.fillStyle = withAlpha(col, v.th.dark ? 0.85 : 0.92);
      g.fill();
    } else {
      g.fillStyle = col;
      g.fillRect(cx - Math.max(1.4, w) / 2, y, Math.max(1.4, w), bh);
    }
    const pic = Math.min(bh + 8, 46);
    const pid = PICTURE[l.name]!;
    drawOrganism(v, pid, box.x + 10 + pic / 2, y + bh / 2, pic);
    const tx = box.x + 14 + pic;
    const tw = colW - pic - 20;
    const name = s.typ === 'energie' ? v.tr(`ts${i + 1}`) : v.tr(l.name);
    label(v, name, tx, y + bh / 2 - 8, { size: fit(v, name, 13, tw, 650), weight: 650 });
    const val = v.hide ? '?' : valueText(v, s.typ, l.value);
    label(v, val, tx, y + bh / 2 + 9, { size: fit(v, val, 14, tw, 750), weight: 750 });
    if (!v.hide && w < 3 && area.w > 200) {
      const t = v.tr('pLine');
      label(v, t, cx + 10, y + bh / 2, { size: fit(v, t, 12.5, area.w / 2 - 14), color: v.th.muted });
    }
  });
  if (needLoupe) {
    const small = rel.map((x, i) => ({ x, i })).filter((o) => o.x * area.w < 30 && o.x <= 0.1);
    const q: Rect = { x: area.x, y: base + 4, w: area.w, h: loupeH };
    const f = loupeFactor(Math.max(...small.map((o) => o.x)), area.w, q.w * 0.8);
    roundRect(g, q.x, q.y, q.w, q.h - 4, 10);
    g.fillStyle = withAlpha(v.th.series[4]!, v.th.dark ? 0.16 : 0.08);
    g.fill();
    g.strokeStyle = withAlpha(v.th.series[4]!, 0.5);
    g.lineWidth = 1.2;
    g.stroke();
    label(v, v.tr('pLoupe', { f: v.fmt.num(f, 0) }), q.x + 10, q.y + 13, { size: 13, weight: 750 });
    const rows = small.length;
    const lh = Math.min(18, (q.h - 30) / rows);
    small.forEach((o, k) => {
      const y = q.y + 24 + (rows - 1 - k) * lh;
      const w = Math.max(1, o.x * area.w * f);
      g.fillStyle = levelColor(v, o.i + 1);
      g.fillRect(cx - w / 2, y, w, lh - 3);
      const t = valueText(v, s.typ, levels[o.i]!.value);
      const tx = cx + w / 2 + 8;
      if (tx + measure(v, t, 12.5) <= q.x + q.w - 4) label(v, t, tx, y + (lh - 3) / 2, { size: 12.5 });
      else label(v, t, cx - w / 2 - 8, y + (lh - 3) / 2, { size: 12.5, align: 'right' });
    });
  }
  const note: Rect = { x: pad, y: r.h - pad - noteH, w: W, h: noteH };
  card(v, note, v.th.series[4]!);
  const key = s.typ === 'energie' ? 'pn_energie' : `pn_${s.typ}${s.turned ? 1 : 0}`;
  paragraph(v, v.tr(key), note.x + inner + 4, note.y + 12, note.w - 2 * inner - 8, { size: 14, maxH: noteH - 18 });
}
