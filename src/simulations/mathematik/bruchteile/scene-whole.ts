/** „Das Ganze finden“: ein Bruchteil ist gegeben, das Ganze wird ergänzt. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chocoPiece, marble, plate, sliceAngle, wedge } from './food';
import { inset, tiles } from './layout';
import { tag, write, type Block, type View } from './ui';

export type WholeKind = 'schoko' | 'menge' | 'pizza';

export interface WholeState {
  kind: WholeKind;
  z: number;
  n: number;
  /** Stücke bzw. Murmeln je Teil */
  each: number;
  /** 0: gegeben, 1: in z gleiche Teile zerlegt, 2: ergänzt */
  step: number;
  grow: number;
}

export function drawWhole(v: View, area: Rect, s: WholeState): void {
  const g = v.g;
  const { z, n, each } = s;
  const a = inset(area, 14);
  const fig: Rect = { x: a.x, y: a.y + 34, w: a.w, h: a.h - 72 };
  const step = v.veiled ? Math.min(1, s.step) : s.step;
  const shown = step === 2 ? n : z;
  const alpha = (i: number) => (i < z ? 1 : Math.min(1, Math.max(0, s.grow * (n - z) - (i - z))));
  tag(v, step === 2 ? v.say('Das ist das Ganze.', 'This is the whole.') : v.say(`Das sind ${z}/${n} vom Ganzen.`, `This is ${z}/${n} of the whole.`), a.x + a.w / 2, a.y + 14, { size: 16, maxW: a.w });
  if (s.kind === 'pizza') {
    const R = Math.min(fig.w, fig.h) / 2;
    const cx = fig.x + fig.w / 2;
    const cy = fig.y + fig.h / 2;
    plate(v, cx, cy, R);
    for (let j = 0; j < n; j++) {
      if (j < shown) {
        g.save();
        g.globalAlpha = alpha(j);
        const mid = (sliceAngle(j, n) + sliceAngle(j + 1, n)) / 2;
        const off = step === 1 ? R * 0.05 : 0;
        wedge(v, cx + Math.cos(mid) * off, cy + Math.sin(mid) * off, R * 0.84, j, n, { outline: step >= 1 ? '#ffffff' : undefined });
        g.restore();
        if (step >= 1 && n <= 8) tag(v, `1/${n}`, cx + Math.cos(mid) * R * 0.55, cy + Math.sin(mid) * R * 0.55, { size: 12 });
      } else if (step >= 1) {
        g.save();
        g.setLineDash([6, 5]);
        g.strokeStyle = v.th.series[0]!;
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(cx, cy);
        g.arc(cx, cy, R * 0.84, sliceAngle(j, n), sliceAngle(j + 1, n));
        g.closePath();
        g.stroke();
        g.restore();
      }
    }
  } else {
    // n Spalten mit je `each` Dingen: eine Spalte ist 1/n
    const cw = Math.min(fig.w / n, 70, (fig.h - 40) / each * 1.15);
    const ch = Math.min((fig.h - 40) / each, cw * 1.1);
    const gap = step === 0 ? 0 : Math.min(8, (fig.w - cw * n) / Math.max(1, n - 1));
    const total = cw * n + gap * (n - 1);
    const x0 = fig.x + (fig.w - total) / 2;
    const y0 = fig.y + (fig.h - ch * each - 30) / 2;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * (cw + gap);
      if (i < shown) {
        g.save();
        g.globalAlpha = alpha(i);
        const dy = i >= z ? (1 - alpha(i)) * -20 : 0;
        for (let j = 0; j < each; j++) {
          if (s.kind === 'schoko') chocoPiece(v, { x, y: y0 + j * ch + dy, w: cw, h: ch });
          else marble(v, x + cw / 2, y0 + (j + 0.5) * ch + dy, Math.min(cw, ch) * 0.4, v.th.series[i < z ? 0 : 3]!);
        }
        g.restore();
      } else if (step >= 1) {
        g.save();
        g.setLineDash([6, 5]);
        g.strokeStyle = v.th.series[0]!;
        g.lineWidth = 2;
        g.fillStyle = withAlpha(v.th.bg, 0.45);
        roundRect(g, x + 2, y0, cw - 4, ch * each, 6);
        g.fill();
        g.stroke();
        g.restore();
        write(v, '?', x + cw / 2, y0 + (ch * each) / 2, { size: 22, weight: 800, color: v.th.series[0] });
      }
      if (step >= 1 && i < shown && cw > 24) tag(v, `1/${n}`, x + cw / 2, y0 + ch * each + 18, { size: 12, maxW: cw + 4 });
    }
  }
  const count = s.kind === 'pizza' ? '' : s.kind === 'menge' ? v.say('Murmeln', 'marbles') : v.say('Stücke', 'pieces');
  if (count) {
    const have = step === 2 ? n * each : z * each;
    tag(v, `${have} ${count}`, a.x + a.w / 2, a.y + a.h - 12, { size: 17 });
  }
}

export function wholePanel(v: View, s: WholeState): Block[] {
  const { z, n, each } = s;
  const say = v.say;
  const step = v.veiled ? Math.min(1, s.step) : s.step;
  const noun = s.kind === 'menge' ? say('Murmeln', 'marbles') : say('Stücke', 'pieces');
  const pizza = s.kind === 'pizza';
  const blocks: Block[] = [{ t: 'eq', size: 42, tokens: [{ z: String(z), n: String(n), color: v.th.series[3] }, say('sind', 'are'), pizza ? say('das hier', 'this') : `${z * each} ${noun}`] }];
  if (step === 0) blocks.push({ t: 'text', text: say('Wie groß ist das Ganze?', 'How big is the whole?'), size: 18, weight: 700 }, { t: 'text', text: say('Tippe auf „Weiter“.', 'Tap “Next”.'), size: 14, color: v.th.muted });
  if (step >= 1) {
    blocks.push({ t: 'text', text: say(`1. Teile in ${z} gleiche Teile. Jeder Teil ist 1/${n}.`, `1. Split into ${z} equal parts. Each part is 1/${n}.`), size: 15.5, weight: 700 });
    if (!pizza) blocks.push({ t: 'text', text: `${z * each} ${say(':', '÷')} ${z} = ${v.veiled ? '?' : each}`, size: 16 });
  }
  if (step === 2) {
    blocks.push({ t: 'text', text: say(`2. Das Ganze hat ${n} solche Teile.`, `2. The whole has ${n} such parts.`), size: 15.5, weight: 700 });
    if (!pizza) blocks.push({ t: 'text', text: `${each} ${say('·', '×')} ${n} = ${each * n} ${noun}`, size: 20, weight: 800, color: v.th.series[3] });
  }
  if (v.veiled) blocks.push({ t: 'text', text: say('Wie viele sind es zusammen?', 'How many are there in total?'), size: 15, weight: 700 });
  return blocks;
}
