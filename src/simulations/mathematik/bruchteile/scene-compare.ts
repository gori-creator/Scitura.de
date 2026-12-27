/** „Brüche vergleichen“: zwei gleich lange Leisten auf dem Holztisch. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { commonDenominator, compareFractions } from './model';
import { shadowOn, tag, type Block, type View } from './ui';

export interface CompareState {
  z: number;
  n: number;
  z2: number;
  n2: number;
  common: boolean;
}

export function drawCompare(v: View, area: Rect, s: CompareState): void {
  const g = v.g;
  const c = commonDenominator(s.z, s.n, s.z2, s.n2);
  const h = Math.min(96, area.h * 0.24);
  const gap = Math.min(90, area.h * 0.22);
  const top = area.y + (area.h - 2 * h - gap) / 2 + 6;
  const x = area.x + 24;
  const w = area.w - 48;
  const rows: [number, number, string][] = [
    [s.z, s.n, v.th.series[3]!],
    [s.z2, s.n2, v.th.series[0]!],
  ];
  rows.forEach(([z, n, color], row) => {
    const y = top + row * (h + gap);
    g.save();
    shadowOn(v, 12, 7);
    g.fillStyle = v.th.bg;
    roundRect(g, x - 6, y - 6, w + 12, h + 12, 10);
    g.fill();
    g.restore();
    const pw = w / n;
    for (let i = 0; i < n; i++) {
      roundRect(g, x + i * pw + 1.5, y, pw - 3, h, Math.min(7, pw / 4));
      g.fillStyle = i < z ? color : withAlpha(v.th.muted, 0.16);
      g.fill();
      if (i < z) {
        g.fillStyle = 'rgba(255,255,255,0.25)';
        g.fillRect(x + i * pw + 4, y + 5, pw - 8, h * 0.14);
      }
    }
    if (s.common && !v.veiled) {
      g.save();
      g.setLineDash([4, 4]);
      g.strokeStyle = withAlpha(v.th.text, 0.6);
      g.lineWidth = 1.4;
      for (let j = 1; j < c.n; j++) {
        if ((j * n) % c.n === 0) continue;
        g.beginPath();
        g.moveTo(x + (j * w) / c.n, y + 3);
        g.lineTo(x + (j * w) / c.n, y + h - 3);
        g.stroke();
      }
      g.restore();
    }
    const label = s.common && !v.veiled ? `${z}/${n} = ${(z * c.n) / n}/${c.n}` : `${z}/${n}`;
    tag(v, label, x + 46, y - 22, { size: 17, color });
  });
  // gestrichelte Marken am Ende der Anteile
  if (!v.veiled)
    rows.forEach(([z, n, color]) => {
      const xe = x + (w * Math.min(z, n)) / n;
      g.save();
      g.setLineDash([6, 5]);
      g.strokeStyle = color;
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(xe, top - 8);
      g.lineTo(xe, top + 2 * h + gap + 8);
      g.stroke();
      g.restore();
    });
  if (s.common && !v.veiled) tag(v, v.say(`Beide in ${c.n} gleich große Stücke`, `Both in ${c.n} equal pieces`), area.x + area.w / 2, top + 2 * h + gap + 30, { size: 13, maxW: area.w - 20 });
}

export function comparePanel(v: View, s: CompareState): Block[] {
  const cmp = compareFractions(s.z, s.n, s.z2, s.n2);
  const c = commonDenominator(s.z, s.n, s.z2, s.n2);
  const common = s.common && !v.veiled;
  const sign = v.veiled ? '?' : cmp > 0 ? '>' : cmp < 0 ? '<' : '=';
  const blocks: Block[] = [
    {
      t: 'eq',
      size: 50,
      tokens: [
        { z: String(common ? c.z1 : s.z), n: String(common ? c.n : s.n), color: v.th.series[3] },
        sign,
        { z: String(common ? c.z2 : s.z2), n: String(common ? c.n : s.n2), color: v.th.series[0] },
      ],
    },
  ];
  if (v.veiled) blocks.push({ t: 'text', text: v.say('Welcher Bruch ist größer?', 'Which fraction is bigger?'), size: 17, weight: 700 });
  else {
    const word = cmp > 0 ? v.say('ist größer als', 'is greater than') : cmp < 0 ? v.say('ist kleiner als', 'is less than') : v.say('ist genauso groß wie', 'is equal to');
    blocks.push({ t: 'text', text: `${s.z}/${s.n} ${word} ${s.z2}/${s.n2}`, size: 17, weight: 700 });
  }
  blocks.push({ t: 'text', text: v.say('Längere Farbe heißt: größerer Bruch.', 'Longer colour means: bigger fraction.'), size: 13.5, color: v.th.muted });
  return blocks;
}
