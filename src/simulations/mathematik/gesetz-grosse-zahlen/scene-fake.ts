/** „Echt oder ausgedacht?“: zwei Folgen von 50 Münzwürfen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { PAIR_LENGTH, probRunAtLeast, runStats, type Pair } from './model';
import { box, card, chip, coinMark, label, para, type View } from './ui';

export interface FakeState {
  pair: Pair;
  guess: '' | 'a' | 'b';
  veiled: boolean;
  nr: number;
}

export function drawFake(v: View, w: number, h: number, s: FakeState): void {
  const th = v.th;
  const narrow = w < 700;
  const reveal = s.guess !== '' && !s.veiled;
  const infoH = narrow ? Math.min(210, h * 0.32) : Math.min(190, h * 0.36);
  const each = (h - infoH - 24) / 2;
  (['a', 'b'] as const).forEach((id, idx) => {
    const series = s.pair[id];
    const r: Rect = { x: 6, y: 6 + idx * (each + 6), w: w - 12, h: each };
    const real = s.pair.real === id;
    const name = id.toUpperCase();
    const title = reveal ? `${v.say('Folge', 'Sequence')} ${name}: ${real ? v.say('echt geworfen', 'really tossed') : v.say('ausgedacht', 'made up')}` : `${v.say('Folge', 'Sequence')} ${name}`;
    const inner = card(v, r, title, reveal ? (real ? th.series[2]! : th.series[1]!) : th.series[0]!);
    const chipW = narrow ? 108 : 130;
    chip(v, { x: r.x + r.w - chipW - 8, y: r.y + 6, w: chipW, h: 26 }, v.say(`${name} ist echt`, `${name} is real`), th.series[0]!, { active: s.guess === id, id: `real:${id}` });
    const stats = runStats(series);
    const foot = reveal ? 18 : 0;
    const perRow = narrow ? 10 : 25;
    const rows = PAIR_LENGTH / perRow;
    const cell = Math.max(2, Math.min(inner.w / perRow, (inner.h - foot - 2) / rows));
    const x0 = inner.x + (inner.w - cell * perRow) / 2;
    const y0 = inner.y + (inner.h - foot - cell * rows) / 2 + 2;
    for (let i = 0; i < PAIR_LENGTH; i++) {
      const x = x0 + (i % perRow) * cell;
      const y = y0 + Math.floor(i / perRow) * cell;
      if (reveal && i >= stats.start && i < stats.start + stats.longest) box(v, { x, y, w: cell, h: cell }, 0, withAlpha(th.series[4]!, 0.45));
      coinMark(v, x + cell / 2, y + cell / 2, cell * 0.4, series[i] === 1);
    }
    if (reveal)
      label(v, v.say(`Längste Serie: ${stats.longest} · Wechsel: ${stats.changes} von 49`, `Longest run: ${stats.longest} · changes: ${stats.changes} of 49`), r.x + r.w / 2, inner.y + inner.h - 2, inner.w, { size: 13, weight: 700, align: 'center' });
  });

  const r: Rect = { x: 6, y: h - infoH - 6, w: w - 12, h: infoH };
  const inner = card(v, r, reveal ? v.say('So sieht echter Zufall aus', 'What real chance looks like') : v.say('Welche Folge wurde wirklich geworfen?', 'Which sequence was really tossed?'), th.series[2]!);
  if (!reveal) {
    para(v, v.say('Eine Folge ist mit dem Zufall geworfen, die andere hat sich jemand ausgedacht. Tippe auf „A ist echt“ oder „B ist echt“.', 'One sequence was tossed by chance, someone made up the other one. Tap “A is real” or “B is real”.'), inner.x, inner.y, inner.w, { size: 14, maxH: inner.h });
    return;
  }
  const right = s.guess === s.pair.real;
  const realRun = runStats(s.pair[s.pair.real]).longest;
  const madeRun = runStats(s.pair[s.pair.real === 'a' ? 'b' : 'a']).longest;
  const five = v.fmt.num(probRunAtLeast(PAIR_LENGTH, 5) * 100, 0);
  let y = inner.y;
  y += para(v, right ? v.say('✓ Richtig geraten!', '✓ Good guess!') : v.say('✗ Diesmal daneben.', '✗ Not this time.'), inner.x, y, inner.w, { size: 14, weight: 800, color: right ? th.series[2]! : th.series[1]! }) + 3;
  const text = v.say(
    `Echter Zufall hat lange Serien: In etwa ${five} % der Folgen mit 50 Würfen kommen mindestens 5 Gleiche hintereinander. Im Mittel gibt es 24,5 Wechsel. Ausgedachte Folgen wechseln zu oft.`,
    `Real chance has long runs: about ${five} % of sequences with 50 tosses contain at least 5 equal results in a row. On average there are 24.5 changes. Made-up sequences change too often.`,
  );
  const odd = realRun <= madeRun ? v.say(' Hier täuscht die längste Serie: Auch Echtes kann brav aussehen.', ' Here the longest run misleads: real results can look tame too.') : '';
  para(v, text + odd, inner.x, y, inner.w, { size: 13.5, maxH: inner.y + inner.h - y });
}
