/** Ansicht „Vergleich“: Lac- und Trp-Operon nebeneinander mit denselben Schritten. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, fit, frame, label, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { lacState, trpState } from './model';
import { disaccharide, palette, repressor, repressorHeight, tryptophan } from './molecules';
import type { Motion } from './scene-lac';
import { drawSwitch } from './switches';

const ROWS = ['r1', 'r2', 'r3', 'r4', 'r5'] as const;

export function drawCompare(v: PanelView, r: Rect, small: boolean, lac: Motion, trp: Motion): void {
  const g = v.g;
  const p = palette(v);
  const { pad, gap, narrow } = frame(r);
  const full = r.w - 2 * pad;
  const sw = Math.min(300, full);
  drawSwitch(v, { x: pad + (full - sw) / 2, y: pad, w: sw, h: 46 }, 'klein', small);
  const top = pad + 46 + gap;
  const lw = narrow ? 0 : 130;
  const cw = (full - lw - gap) / 2;
  const x0 = pad + lw;
  const head = 46;
  const H = r.h - pad - top - head - 6;
  const weights = narrow ? [1, 1.25, 1.15, 0.95, 1] : [1, 1.3, 1.15, 0.85, 0.8];
  const sum = weights.reduce((a, b) => a + b, 0);
  const lacS = lacState({ lac: small, glu: false });
  const trpS = trpState(small);
  const t = v.still ? 0 : v.time;

  for (let col = 0; col < 2; col++) {
    const isLac = col === 0;
    const q: Rect = { x: x0 + col * (cw + gap), y: top, w: cw, h: r.h - pad - top };
    const color = isLac ? p.lacZ : p.trp;
    card(v, q, color);
    const name = v.tr(isLac ? 'v_lac' : 'v_trp');
    const sub = v.tr(isLac ? 'v_lacSub' : 'v_trpSub');
    label(v, name, q.x + q.w / 2, q.y + 18, { size: fit(v, name, 16, q.w - 16, 750), weight: 750, align: 'center' });
    label(v, sub, q.x + q.w / 2, q.y + 36, { size: fit(v, sub, 12.5, q.w - 16), align: 'center', color: v.th.muted });
    let y = q.y + head;
    ROWS.forEach((row, i) => {
      const h = (weights[i]! / sum) * H;
      const cx = q.x + q.w / 2;
      g.strokeStyle = withAlpha(v.th.text, 0.12);
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(q.x + 10, y);
      g.lineTo(q.x + q.w - 10, y);
      g.stroke();
      if (narrow && col === 0 && row !== 'r5') label(v, v.tr(row), q.x + 8, y + 10, { size: 11, weight: 700, color: v.th.muted });
      const mid = y + h / 2;
      const textY = y + h - 11;
      const m = isLac ? lac : trp;
      const hidden = v.hide && i > 0;
      const bottomText = (s: string, weight = 650): void => {
        label(v, s, cx, textY, { size: fit(v, s, 13, q.w - 14, weight), weight, align: 'center' });
      };
      if (hidden) label(v, '?', cx, mid, { size: 26, weight: 750, align: 'center', color: v.th.series[4] });
      else if (row === 'r1') {
        const s = Math.min(18, h * 0.22);
        const wob = v.still ? 0 : Math.sin(t * 1.5 + col) * 3;
        if (small) {
          if (isLac) disaccharide(v, cx, mid - 6 + wob, s * 0.62, true);
          else tryptophan(v, cx - 3, mid - 4 + wob, s * 0.75);
        } else {
          g.setLineDash([4, 4]);
          g.strokeStyle = v.th.muted;
          g.beginPath();
          g.arc(cx, mid - 6, s * 0.9, 0, Math.PI * 2);
          g.stroke();
          g.setLineDash([]);
        }
        bottomText(small ? `${v.tr(isLac ? 'v_allo' : 'v_trpm')} (${v.tr(isLac ? 'v_roleLac' : 'v_roleTrp')})` : `${v.tr(isLac ? 'v_allo' : 'v_trpm')}: ${v.tr('v_gone')}`);
      } else if (row === 'r2') {
        const rw = Math.min(78, q.w * 0.5, (h - 26) / 0.66);
        const active = isLac ? 1 - m.ligand : m.ligand;
        repressor(v, cx, y + (h - 22) / 2 + repressorHeight(rw) * 0.55, { w: rw, kind: isLac ? 'lac' : 'trp', active, ligand: m.ligand });
        bottomText(v.tr((isLac ? !small : small) ? 'v_active' : 'v_inactive'));
      } else if (row === 'r3') {
        const dw = Math.min(150, q.w - 24);
        const rw = Math.min(58, dw * 0.42, (h - 34) / 0.82);
        const dy = y + h - 36;
        roundRect(g, cx - dw / 2, dy, dw, 12, 5);
        g.fillStyle = p.dna;
        g.fill();
        roundRect(g, cx - rw * 0.62, dy - 1, rw * 1.24, 14, 5);
        g.fillStyle = p.operator;
        g.fill();
        for (const d of [-1, 1]) {
          g.fillStyle = mixColor(p.operator, '#000000', 0.55);
          g.fillRect(cx + d * rw * 0.22 - rw * 0.065, dy - 1, rw * 0.13, 5);
        }
        const k = m.dock;
        // abgehoben, aber innerhalb der eigenen Zeile
        const lift = (1 - k) * Math.max(6, h - 40 - repressorHeight(rw));
        // der freie Repressor schwimmt
        const bob = v.still ? 0 : (1 - k) * Math.sin(t * 2 + col) * 4;
        repressor(v, cx + (1 - k) * dw * 0.22 + bob, dy + 4 - lift + Math.abs(bob) * 0.5, { w: rw, kind: isLac ? 'lac' : 'trp', active: isLac ? 1 - m.ligand : m.ligand, ligand: m.ligand });
        bottomText(v.tr((isLac ? lacS.bound : trpS.bound) ? 'v_blocked' : 'v_free'));
      } else if (row === 'r4') {
        const val = isLac ? lacS.mrna : trpS.mrna;
        const bw = Math.min(150, q.w - 30);
        roundRect(g, cx - bw / 2, mid - 9, bw, 12, 6);
        g.fillStyle = withAlpha(v.th.text, 0.09);
        g.fill();
        roundRect(g, cx - bw / 2, mid - 9, Math.max(4, (bw * val) / 100), 12, 6);
        g.fillStyle = p.mrna;
        g.fill();
        bottomText(`${v.fmt.num(val, val % 1 ? 1 : 0)} %`);
      } else {
        const lines = v.tr(isLac ? 'v_ind' : 'v_rep').split('|');
        lines.forEach((l, k) => label(v, l, cx, mid + (k - (lines.length - 1) / 2) * 17, { size: fit(v, l, 13.5, q.w - 12, 700), weight: 700, align: 'center' }));
      }
      y += h;
    });
  }
  if (!narrow) {
    let y = top + head;
    ROWS.forEach((row, i) => {
      const h = (weights[i]! / sum) * H;
      label(v, v.tr(row), pad + 6, y + h / 2, { size: fit(v, v.tr(row), 13.5, lw - 12, 700), weight: 700 });
      y += h;
    });
  }
}
