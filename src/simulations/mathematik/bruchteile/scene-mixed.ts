/** „Mehr als ein Ganzes“: Pizzen füllen sich nacheinander, darunter der Zahlenstrahl. */
import { withAlpha, type Rect } from '../../../sim-core';
import { plate, sliceAngle, wedge } from './food';
import { inset, tiles } from './layout';
import { mixed } from './model';
import { tag, write, type Block, type View } from './ui';
import { parts } from './words';

export const MIXED_WHOLES = 4;

export interface MixedState {
  m: number;
  n: number;
  /** Fortschritt des Füllens (0…1) */
  fill: number;
}

export function drawMixed(v: View, area: Rect, s: MixedState): void {
  const g = v.g;
  const { m, n } = s;
  const a = inset(area, 12);
  const count = Math.max(1, Math.ceil(m / n));
  const top: Rect = { x: a.x, y: a.y, w: a.w, h: a.h * 0.68 };
  const full = s.fill * m;
  tiles(top, count, 1, 12).forEach((t, w) => {
    const R = t.w / 2;
    const cx = t.x + R;
    const cy = t.y + R;
    plate(v, cx, cy, R);
    for (let j = 0; j < n; j++) {
      const i = w * n + j;
      if (i < full) {
        const pop = Math.min(1, full - i);
        const mid = (sliceAngle(j, n) + sliceAngle(j + 1, n)) / 2;
        const off = (1 - pop) * R * 0.3;
        wedge(v, cx + Math.cos(mid) * off, cy + Math.sin(mid) * off, R * 0.84, j, n);
      } else {
        g.save();
        g.setLineDash([5, 5]);
        g.strokeStyle = 'rgba(90,100,120,0.55)';
        g.lineWidth = 1.5;
        g.beginPath();
        if (n > 1) g.moveTo(cx, cy);
        g.arc(cx, cy, R * 0.84, sliceAngle(j, n), sliceAngle(j + 1, n));
        g.closePath();
        g.stroke();
        g.restore();
      }
    }
  });
  // Zahlenstrahl auf einem Papierstreifen
  const y = a.y + a.h * 0.83;
  const x0 = a.x + 20;
  const unit = (a.w - 40) / count;
  g.save();
  g.fillStyle = withAlpha(v.th.bg, 0.94);
  g.fillRect(a.x, y - 36, a.w, 74);
  g.restore();
  g.fillStyle = withAlpha(v.th.series[3]!, 0.75);
  g.fillRect(x0, y - 11, (unit * Math.min(full, m)) / n, 9);
  g.strokeStyle = v.th.axis;
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(x0 - 8, y);
  g.lineTo(x0 + count * unit + 12, y);
  g.stroke();
  for (let j = 0; j <= count * n; j++) {
    const x = x0 + (j * unit) / n;
    const whole = j % n === 0;
    g.lineWidth = whole ? 3 : 1.5;
    g.beginPath();
    g.moveTo(x, y - (whole ? 11 : 6));
    g.lineTo(x, y + (whole ? 11 : 6));
    g.stroke();
    if (whole) write(v, String(j / n), x, y + 24, { size: 18, weight: 800 });
  }
  const xm = x0 + (unit * m) / n;
  g.fillStyle = v.th.series[3]!;
  g.beginPath();
  g.moveTo(xm, y - 12);
  g.lineTo(xm - 8, y - 24);
  g.lineTo(xm + 8, y - 24);
  g.fill();
  if (!v.veiled) tag(v, `${m}/${n}`, Math.min(a.x + a.w - 24, Math.max(a.x + 24, xm)), y - 40, { size: 14, color: v.th.series[3] });
}

export function mixedPanel(v: View, s: MixedState): Block[] {
  const { m, n } = s;
  const say = v.say;
  const x = mixed(m, n);
  const tokens: (string | { z: string; n: string; color?: string })[] = [{ z: v.veiled ? '?' : String(m), n: String(n), color: v.th.series[3] }, '='];
  if (v.veiled) tokens.push('?');
  else {
    if (x.whole || !x.rest) tokens.push(String(x.whole));
    if (x.rest) tokens.push({ z: String(x.rest), n: String(n) });
  }
  const blocks: Block[] = [{ t: 'eq', tokens, size: 52 }];
  if (v.veiled) {
    blocks.push({ t: 'text', text: say('Wie viel ist das? Zähle die Stücke.', 'How much is that? Count the slices.'), size: 16, weight: 700 });
    return blocks;
  }
  const wholes = x.whole === 1 ? say('1 Ganzes', '1 whole') : say(`${x.whole} Ganze`, `${x.whole} wholes`);
  blocks.push({ t: 'text', text: parts(m, n, v.lang), size: 17, weight: 700 });
  if (m > n) {
    blocks.push({ t: 'text', text: x.rest ? `= ${wholes} ${say('und', 'and')} ${parts(x.rest, n, v.lang)}` : `= ${wholes}`, size: 16 });
    blocks.push({ t: 'text', text: say(`${m} : ${n} = ${x.whole} Rest ${x.rest}`, `${m} ÷ ${n} = ${x.whole} remainder ${x.rest}`), size: 15, color: v.th.muted });
    blocks.push({ t: 'text', text: say('Mehr als ein Ganzes!', 'More than one whole!'), size: 15, weight: 700, color: v.th.series[2] });
  } else blocks.push({ t: 'text', text: m === n ? say('Genau ein Ganzes.', 'Exactly one whole.') : say('Weniger als ein Ganzes.', 'Less than one whole.'), size: 15 });
  return blocks;
}
