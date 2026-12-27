/** „Fair oder gezinkt?“: Säulen der sechs Augenzahlen mit erwarteter Linie. */
import { withAlpha, type Rect } from '../../../sim-core';
import { detectChance, faceCounts, funnelHalfWidth, LOADED_SIX, type SecretDie, type Strength } from './model';
import { drawStill } from './scene-table';
import { box, card, chart, chip, drawDie, glue, label, line, para, type View } from './ui';

export interface FairState {
  die: SecretDie;
  total: number;
  shown: number;
  guess: '' | 'f' | 'z';
  strength: Strength;
  veiled: boolean;
  nr: number;
}

export function drawFair(v: View, w: number, h: number, s: FairState): void {
  const th = v.th;
  const g = v.g;
  const narrow = w < 700;
  const side = narrow ? w - 12 : Math.min(290, w * 0.34);
  const panelH = narrow ? Math.min(330, h * 0.5) : h - 12;
  const left: Rect = { x: 6, y: 6, w: narrow ? w - 12 : w - side - 18, h: narrow ? h - panelH - 16 : h - 12 };
  const panel: Rect = narrow ? { x: 6, y: left.y + left.h + 6, w: side, h: panelH } : { x: w - side - 6, y: 6, w: side, h: panelH };
  const n = Math.min(s.total, s.shown);
  const counts = faceCounts(s.die.throws, n);
  const reveal = s.guess !== '' && !s.veiled;

  const inner = card(v, left, v.say(`Würfel Nr. ${s.nr}: ${v.fmt.num(n, 0)} Würfe`, `Die no. ${s.nr}: ${v.fmt.num(n, 0)} throws`));
  const legend = para(v, v.say('Linie: erwartet bei fairem Würfel (1 : 6). Grau: übliche Schwankung.', 'Line: expected for a fair die (1 ÷ 6). Grey: usual variation.'), inner.x, inner.y - 2, inner.w, { size: 12, color: th.muted });
  const dieSize = Math.max(16, Math.min(40, inner.w / 9));
  const band = n ? funnelHalfWidth(1 / 6, n) : 0;
  const rel = counts.map((c) => (n ? c / n : 0));
  const max = Math.max(0.4, Math.ceil(Math.max(...rel, 1 / 6 + band) * 10 + 0.5) / 10);
  const area: Rect = { x: inner.x, y: inner.y + legend + 8, w: inner.w, h: Math.max(30, inner.h - legend - dieSize - 34) };
  const a = chart(v, area, { x: [0, 6], y: [0, Math.min(1, max)], xTicks: [], yTicks: [0, 0.1, 0.2, 0.3, 0.4, 0.6, 0.8, 1].filter((t) => t <= max + 1e-9), yFmt: (y) => `${v.fmt.num(y * 100, 0)} %`, left: 40 });
  if (n) box(v, { x: a.plot.x, y: a.Y(Math.min(max, 1 / 6 + band)), w: a.plot.w, h: a.Y(Math.max(0, 1 / 6 - band)) - a.Y(Math.min(max, 1 / 6 + band)) }, 0, withAlpha(th.muted, 0.2));
  const slot = a.plot.w / 6;
  for (let i = 0; i < 6; i++) {
    const x = a.plot.x + slot * i + slot * 0.18;
    const bw = slot * 0.64;
    const top = a.Y(rel[i]!);
    box(v, { x, y: top, w: bw, h: a.Y(0) - top }, 4, th.series[i === 5 ? 1 : 0]!);
    drawDie(v, x + bw / 2, a.Y(0) + dieSize / 2 + 5, dieSize, i + 1);
    if (n) {
      const t = v.fmt.num(counts[i]!, 0);
      const ty = Math.min(top, a.Y(1 / 6)) - 5;
      g.save();
      g.font = `700 13px ${th.font}`;
      const tw = g.measureText(t).width;
      g.restore();
      box(v, { x: x + bw / 2 - tw / 2 - 3, y: ty - 12, w: tw + 6, h: 15 }, 4, th.bg);
      label(v, t, x + bw / 2, ty, slot, { size: 13, weight: 700, align: 'center' });
    }
  }
  line(v, a, [[0, 1 / 6], [6, 1 / 6]], th.series[2]!, 2.5, [7, 5]);

  const p = card(v, panel, v.say('Dein Urteil', 'Your verdict'), th.series[2]!);
  let y = p.y;
  y += para(v, v.say(`Der Würfel ist fair oder zugunsten der Sechs gezinkt (dann Sechs mit ${v.fmt.num(LOADED_SIX[s.strength] * 100, 0)} %, die Eins seltener).`, `The die is either fair or loaded towards the six (then a six with ${v.fmt.num(LOADED_SIX[s.strength] * 100, 0)} %, the one rarer).`), p.x, y, p.w, { size: 13 }) + 8;
  const bw = (p.w - 8) / 2;
  chip(v, { x: p.x, y, w: bw, h: 36 }, v.say('Fair', 'Fair'), th.series[0]!, { active: s.guess === 'f', id: 'die:f' });
  chip(v, { x: p.x + bw + 8, y, w: bw, h: 36 }, v.say('Gezinkt', 'Loaded'), th.series[0]!, { active: s.guess === 'z', id: 'die:z' });
  y += 46;
  if (!reveal) {
    y += para(v, v.say('Entscheide nach 30 Würfen, dann nach 300 und 3000. Änderst du deine Meinung?', 'Decide after 30 throws, then after 300 and 3000. Do you change your mind?'), p.x, y, p.w, { size: 13, color: th.muted, maxH: p.y + p.h - y }) + 14;
    drawStill(v, { x: p.x, y, w: p.w, h: Math.min(190, p.y + p.h - y) }, { exp: 'die', outcomes: [5] }, v.say('Fair oder gezinkt?', 'Fair or loaded?'));
    return;
  }
  const right = (s.guess === 'z') === s.die.loaded;
  const verdict = `${right ? '✓' : '✗'} ${s.die.loaded ? v.say('Er war gezinkt.', 'It was loaded.') : v.say('Er war fair.', 'It was fair.')}`;
  y += para(v, verdict, p.x, y, p.w, { size: 15, weight: 800, color: right ? th.series[2]! : th.series[1]! }) + 6;
  y += para(v, v.say('So oft fällt die gezinkte Sechs oben aus dem grauen Band:', 'How often a loaded six rises above the grey band:'), p.x, y, p.w, { size: 12.5 }) + 4;
  for (const m of [30, 300, 3000]) {
    const c = detectChance(s.strength, m);
    const pct = c > 0.995 ? '> 99 %' : `≈ ${v.fmt.num(c * 100, 0)} %`;
    box(v, { x: p.x, y, w: p.w, h: 20 }, 5, withAlpha(th.muted, 0.14));
    box(v, { x: p.x, y, w: p.w * c, h: 20 }, 5, withAlpha(th.series[4]!, 0.4));
    label(v, glue(`${v.fmt.num(m, 0)} ${v.say('Würfe', 'throws')}: ${pct}`), p.x + 8, y + 14.5, p.w - 12, { size: 12.5, weight: 700 });
    y += 24;
  }
  drawStill(v, { x: p.x, y: y + 10, w: p.w, h: Math.min(150, p.y + p.h - y - 10) }, { exp: 'die', outcomes: [5] }, s.die.loaded ? v.say('Dieser war gezinkt.', 'This one was loaded.') : v.say('Dieser war fair.', 'This one was fair.'));
}
