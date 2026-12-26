/** Abkühlen: vier Gefäße mit demselben Tee nach dem Newtonschen Abkühlungsgesetz. */
import { roundRect, textOn, withAlpha, type Rect } from '../../../sim-core';
import { foot, layout, nf, q, table, tempColor, text, type Chart, type Params, type View } from './common';
import { CONTAINERS, cooling, coolingTime, type ContainerId } from './model';
import type { ImageKey } from './tiles';

export const CUPS: readonly ContainerId[] = ['becher', 'deckel', 'doppel', 'thermos'];
export const ROOM = 20;

export function cupTimeText(v: View, min: number): string {
  if (min < 60) return `${nf(v, min)}\u00a0min`;
  const h = Math.floor(min / 60);
  return `${h}\u00a0h ${nf(v, min - 60 * h)}\u00a0min`;
}

const PHOTOS: Record<ContainerId, { key: ImageKey; crop: [number, number, number, number] }> = {
  becher: { key: 'cup', crop: [36, 102, 437, 398] },
  deckel: { key: 'cupLid', crop: [15, 93, 353, 325] },
  doppel: { key: 'cupDouble', crop: [15, 97, 353, 318] },
  thermos: { key: 'flask', crop: [110, 14, 164, 612] },
};

function cups(v: View, r: Rect, p: Params, tc: number): void {
  const g = v.g;
  const slot = r.w / 4;
  const base = r.y + r.h - 82;
  const cupH = Math.max(30, Math.min(base - r.y - 30, 120));
  CUPS.forEach((c, i) => {
    const cx = r.x + slot * (i + 0.5);
    const T = cooling(p.t0, ROOM, CONTAINERS[c].k, tc);
    const h = c === 'thermos' ? Math.min(cupH * 1.2, base - r.y - 8) : cupH;
    const w = Math.min(slot * 0.62, c === 'thermos' ? 46 : 64);
    const sel = c === p.gef;
    const img = v.image(PHOTOS[c].key);
    let top = base - h;
    if (img && img.naturalWidth) {
      const [sx, sy, sw, sh] = PHOTOS[c].crop;
      const s = Math.min((slot * 0.78) / sw, h / sh);
      top = base - sh * s;
      g.drawImage(img, sx, sy, sw, sh, cx - (sw * s) / 2, top, sw * s, sh * s);
    } else {
      const x0 = cx - w / 2;
      top = base - h;
      g.save();
      roundRect(g, x0, top, w, h, 6);
      g.fillStyle = withAlpha(tempColor(v, T, ROOM, 95), 0.8);
      g.fill();
      g.strokeStyle = v.th.text;
      g.lineWidth = 2;
      g.stroke();
      if (c === 'deckel' || c === 'thermos') {
        g.fillStyle = v.th.text;
        roundRect(g, x0 - 4, top - 8, w + 8, 8, 3);
        g.fill();
      }
      if (c !== 'thermos') {
        g.beginPath();
        g.arc(x0 + w + 6, top + h * 0.45, h * 0.18, -Math.PI / 2, Math.PI / 2);
        g.stroke();
      }
      g.restore();
    }
    g.save();
    g.fillStyle = tempColor(v, T, ROOM, 95);
    g.fillRect(cx - w / 2, base + 3, w, sel ? 5 : 2.5);
    // Dampf beim offenen Becher, solange er heiß ist
    if (c === 'becher' && T > 45) {
      g.strokeStyle = withAlpha(v.th.muted, Math.min(0.8, (T - 40) / 50));
      g.lineWidth = 2;
      for (let j = 0; j < 3; j++) {
        const phase = (v.t * 0.6 + j / 3) % 1;
        const sx = cx - w * 0.25 + w * 0.25 * j;
        g.beginPath();
        for (let k = 0; k <= 8; k++) {
          const yy = top - 4 - k * 2.6 - phase * 8;
          const xx = sx + Math.sin(k * 0.8 + v.t * 3 + j) * 3.5;
          if (k) g.lineTo(xx, yy);
          else g.moveTo(xx, yy);
        }
        g.stroke();
      }
    }
    g.restore();
    text(v, v.veiled ? '?\u00a0°C' : `${nf(v, T, 1)}\u00a0°C`, cx, base + 24, { size: v.compact ? 13 : 15, weight: 800, align: 'center' });
    text(v, v.tr(v.compact ? `cups_${c}` : `cup_${c}`), cx, base + 40, { size: 12, weight: sel ? 700 : 400, color: sel ? v.th.series[1]! : v.th.muted, align: 'center' });
  });
  // Anteile der Transportarten für das gewählte Gefäß (grobe Richtwerte)
  const sh = CONTAINERS[p.gef as ContainerId].share;
  const bx = r.x + 8;
  const bw = r.w - 16;
  const by = r.y + r.h - 16;
  text(v, v.tr('share'), bx, by - 5, { size: 12, color: v.th.muted });
  let x = bx;
  const cols = [v.th.series[3]!, v.th.series[0]!, v.th.series[1]!];
  (['leitung', 'stroemung', 'strahlung'] as const).forEach((key, i) => {
    const ww = bw * sh[key];
    g.save();
    g.fillStyle = withAlpha(cols[i]!, 0.8);
    g.fillRect(x, by, ww, 16);
    g.font = `600 12px ${v.th.font}`;
    const percent = `${nf(v, sh[key] * 100)}\u00a0%`;
    const caption = `${v.tr(`sh_${key}`)} ${percent}`;
    const label = g.measureText(caption).width + 8 <= ww ? caption : percent;
    if (g.measureText(label).width + 6 <= ww) text(v, label, x + ww / 2, by + 12, { size: 12, weight: 600, color: textOn(cols[i]!, v.th), align: 'center' });
    g.restore();
    x += ww;
  });
  text(v, cupTimeText(v, tc), r.x + r.w - 8, r.y + 14, { size: 13, weight: 700, align: 'right' });
}

export function drawAbkuehlen(v: View, r: Rect, p: Params, tc: number, chart: Chart): void {
  const lay = layout(v, r, { a: v.compact ? 0.33 : 0.45 });
  cups(v, lay.a, p, tc);
  const end = Number(p.dauer);
  const cols = [v.th.series[3]!, v.th.series[0]!, v.th.series[2]!, v.th.series[1]!];
  chart(lay.b, { x: [0, end], y: [0, 100], xLabel: v.tr('ax_t'), yLabel: v.tr('ax_T') }, (plot) => {
    plot.hline(50, { color: withAlpha(v.th.muted, 0.6), dash: [5, 4], width: 1 });
    if (v.veiled) return;
    CUPS.forEach((c, i) => {
      const k = CONTAINERS[c].k;
      const sel = c === p.gef;
      plot.fn((t) => cooling(p.t0, ROOM, k, t), { color: withAlpha(cols[i]!, sel ? 0.55 : 0.35), width: sel ? 3 : 1.5, from: 0, to: end });
      plot.fn((t) => cooling(p.t0, ROOM, k, t), { color: cols[i]!, width: sel ? 3.5 : 2, from: 0, to: Math.min(tc, end) });
    });
    plot.point(Math.min(tc, end), cooling(p.t0, ROOM, CONTAINERS[p.gef as ContainerId].k, Math.min(tc, end)), { color: cols[CUPS.indexOf(p.gef as ContainerId)]!, radius: 5 });
  });
  const marks = end === 60 ? [10, 60] : [60, 360];
  table(v, lay.t, {
    head: [v.tr('col_cup'), ...marks.map((m) => (m >= 60 && end > 60 ? `${m / 60}\u00a0h` : `${m}\u00a0min`)), v.tr('col_50')],
    rows: CUPS.map((c, i) => {
      const k = CONTAINERS[c].k;
      const to50 = coolingTime(p.t0, ROOM, k, 50);
      return {
        cells: [v.tr(`cups_${c}`), ...marks.map((m) => q(v, cooling(p.t0, ROOM, k, m), '°', 0).replace('\u00a0', '')), v.veiled ? '?' : Number.isFinite(to50) ? cupTimeText(v, to50) : v.tr('never')],
        color: cols[i]!,
        active: c === p.gef,
      };
    }),
  });
  foot(v, lay.foot, v.tr(`msg_${p.gef}`), p.gef === 'thermos' ? ['flask', 'styrocup', 'bottle'] : ['kettle', 'styrocup', 'bottle'], cols[CUPS.indexOf(p.gef as ContainerId)]!);
}
