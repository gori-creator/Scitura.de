/** „Hat die Münze ein Gedächtnis?“: Würfe nach einer Kopf-Serie auszählen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { afterStreak } from './model';
import { drawStill } from './scene-table';
import { box, card, chip, coinMark, label, para, type View } from './ui';

export interface MemoryState {
  series: Uint8Array;
  shown: number;
  len: number;
  tip: '' | 'k' | 'z' | 'g';
  /** Aufgabenmodus: Zählung verdecken */
  veiled: boolean;
  nr: number;
}

export function drawMemory(v: View, w: number, h: number, s: MemoryState): void {
  const th = v.th;
  const g = v.g;
  const narrow = w < 700;
  const side = narrow ? w - 12 : Math.min(290, w * 0.34);
  const panelH = narrow ? Math.min(330, h * 0.5) : h - 12;
  const gridR: Rect = { x: 6, y: 6, w: narrow ? w - 12 : w - side - 18, h: narrow ? h - panelH - 16 : h - 12 };
  const panel: Rect = narrow ? { x: 6, y: gridR.y + gridR.h + 6, w: side, h: panelH } : { x: w - side - 6, y: 6, w: side, h: panelH };
  const known = s.tip !== '';
  const total = s.series.length;
  const shown = Math.min(total, s.shown);
  const stats = afterStreak(s.series, s.len, shown);

  const inner = card(v, gridR, v.say(`Münzreihe Nr. ${s.nr}: Was kommt nach ${s.len}-mal Kopf?`, `Coin series no. ${s.nr}: what follows ${s.len} heads?`));
  // Raster: so viele Würfe, wie gut lesbar hineinpassen
  const want = Math.min(total, narrow ? 140 : 300);
  let cell = Math.min(30, Math.sqrt((inner.w * (inner.h - 22)) / want));
  cell = Math.max(14, cell);
  while (cell > 14 && Math.floor(inner.w / cell) * Math.floor((inner.h - 22) / cell) < want) cell -= 0.5;
  const cols = Math.max(1, Math.floor(inner.w / cell));
  const rows = Math.max(1, Math.floor((inner.h - 22) / cell));
  const count = Math.min(total, cols * rows);
  const x0 = inner.x + (inner.w - cols * cell) / 2;
  const at = (i: number): [number, number] => [x0 + (i % cols) * cell + cell / 2, inner.y + Math.floor(i / cols) * cell + cell / 2];
  const marked = new Set(stats.positions);
  // Kopf-Serien vor markierten Stellen unterlegen
  for (const pos of stats.positions) {
    if (pos >= count) break;
    for (let i = pos - s.len; i < pos; i++) {
      const [x, y] = at(i);
      box(v, { x: x - cell / 2, y: y - cell / 2 + 1, w: cell, h: cell - 2 }, 0, withAlpha(th.series[0]!, 0.22));
    }
  }
  for (let i = 0; i < Math.min(count, shown); i++) {
    const [x, y] = at(i);
    const mark = marked.has(i);
    if (mark && !known) {
      g.save();
      g.beginPath();
      g.arc(x, y, cell * 0.4, 0, Math.PI * 2);
      g.fillStyle = th.bg;
      g.fill();
      g.restore();
      label(v, '?', x, y + cell * 0.18, cell, { size: Math.max(10, cell * 0.55), weight: 800, align: 'center' });
    } else coinMark(v, x, y, cell * 0.4, s.series[i] === 1, !mark);
    if (mark) {
      g.save();
      roundRect(g, x - cell / 2 + 1, y - cell / 2 + 1, cell - 2, cell - 2, 5);
      g.strokeStyle = th.text;
      g.lineWidth = 2;
      g.stroke();
      g.restore();
    }
  }
  const foot = narrow
    ? v.say(`Erste ${v.fmt.num(count, 0)} von ${v.fmt.num(total, 0)} · Rahmen: nach ${s.len}-mal Kopf`, `First ${v.fmt.num(count, 0)} of ${v.fmt.num(total, 0)} · framed: after ${s.len} heads`)
    : v.say(`Gezeigt: die ersten ${v.fmt.num(count, 0)} von ${v.fmt.num(total, 0)} Würfen · eingerahmt: nach ${s.len}-mal Kopf`, `Shown: the first ${v.fmt.num(count, 0)} of ${v.fmt.num(total, 0)} tosses · framed: after ${s.len} heads`);
  label(v, foot, inner.x + inner.w / 2, inner.y + inner.h - 4, inner.w, { size: 12, color: th.muted, align: 'center' });

  const p = card(v, panel, known ? v.say('Ausgezählt', 'Counted') : v.say('Erst tippen!', 'Guess first!'), th.series[2]!);
  let y = p.y;
  y += para(v, v.say(`Nach ${s.len}-mal Kopf kommt …`, `After ${s.len} heads comes …`), p.x, y, p.w, { size: 13.5, weight: 600 }) + 8;
  const opts: ['k' | 'z' | 'g', string][] = [
    ['k', v.say('eher Kopf', 'more heads')],
    ['z', v.say('eher Zahl', 'more tails')],
    ['g', v.say('beides gleich oft', 'both equally')],
  ];
  const bh = narrow ? 32 : 38;
  if (narrow) {
    const bw = (p.w - 12) / 3;
    opts.forEach(([id, t], i) => chip(v, { x: p.x + i * (bw + 6), y, w: bw, h: bh }, t, th.series[0]!, { active: s.tip === id, id: `tip:${id}` }));
    y += bh + 10;
  } else {
    for (const [id, t] of opts) {
      chip(v, { x: p.x, y, w: p.w, h: bh }, t, th.series[0]!, { active: s.tip === id, id: `tip:${id}` });
      y += bh + 7;
    }
    y += 8;
  }
  if (!known) {
    y += para(v, v.say('Die „?“ stehen direkt nach einer Kopf-Serie. Tippe, dann wird ausgezählt.', 'The “?” come right after a run of heads. Guess, then they are counted.'), p.x, y, p.w, { size: 13, color: th.muted, maxH: p.y + p.h - y }) + 12;
    const coins = [...Array.from({ length: s.len }, () => 0)];
    drawStill(v, { x: p.x, y, w: p.w, h: Math.min(150, p.y + p.h - y) }, { exp: 'coin', outcomes: coins }, v.say(`${s.len}-mal Kopf. Und jetzt?`, `${s.len} heads. What next?`));
    return;
  }
  const n = stats.positions.length;
  const rows_: [string, number, boolean][] = [
    [v.say('Kopf', 'heads'), stats.heads, true],
    [v.say('Zahl', 'tails'), stats.tails, false],
  ];
  label(v, v.say(`Gezählte Stellen: ${v.fmt.num(n, 0)}`, `Places counted: ${v.fmt.num(n, 0)}`), p.x, y + 12, p.w, { size: 13, weight: 700 });
  y += 22;
  for (const [name, k, head] of rows_) {
    const share = n ? k / n : 0;
    coinMark(v, p.x + 11, y + 12, 10, head);
    const bx = p.x + 28;
    const bw = p.w - 28;
    box(v, { x: bx, y, w: bw, h: 24 }, 6, withAlpha(th.muted, 0.14));
    if (!s.veiled) box(v, { x: bx, y, w: bw * share, h: 24 }, 6, withAlpha(head ? th.series[0]! : th.series[3]!, 0.45));
    label(v, s.veiled ? `${name}: ?` : `${name}: ${v.fmt.num(k, 0)}${n ? ` · ${v.fmt.num(share * 100, 1)} %` : ''}`, bx + 8, y + 17, bw - 14, { size: 13, weight: 700 });
    y += 30;
  }
  if (!s.veiled && y < p.y + p.h - 20)
    y += para(v, v.say('Das Ergebnis pendelt um 50 %. Die Münze weiß nicht, was vorher kam. Bei wenigen Stellen schwankt es stark.', 'The result hovers around 50 %. The coin does not know what came before. With few places it varies a lot.'), p.x, y + 4, p.w, { size: 13, weight: 500, maxH: p.y + p.h - y - 4 }) + 16;
  drawStill(v, { x: p.x, y, w: p.w, h: Math.min(150, p.y + p.h - y) }, { exp: 'coin', outcomes: Array.from({ length: s.len }, () => 0) }, v.say(`${s.len}-mal Kopf. Und jetzt?`, `${s.len} heads. What next?`));
}
