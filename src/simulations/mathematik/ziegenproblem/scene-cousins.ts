/** „Verwandte Rätsel“: drei Schachteln (Bertrand) und drei Gefangene. */
import { roundRect, textOn, withAlpha, type Rect } from '../../../sim-core';
import { bertrand, BOXES } from './model';
import { card, fracText, label, mark, para, type View } from './ui';

export interface BoxState {
  drawn: { box: number; coin: 0 | 1 } | null;
  draws: number;
  gold: number;
  otherGold: number;
}

export interface PrisonState {
  last: { pardoned: number; named: 1 | 2 } | null;
  rounds: number;
  /** Runden, in denen die Wache „B“ nennt */
  saidB: number;
  a: number;
  c: number;
}

const NAMES = ['A', 'B', 'C'] as const;
const GOLD = '#f2b705';
const SILVER = '#c3cad3';

function coin(v: View, x: number, y: number, rad: number, gold: boolean, o: { hidden?: boolean; ring?: string } = {}): void {
  // Beim ersten Zeichnen kann die Bühne noch keine Größe haben
  if (rad < 1) return;
  const g = v.g;
  g.save();
  const grad = g.createRadialGradient(x - rad * 0.35, y - rad * 0.35, rad * 0.1, x, y, rad);
  if (o.hidden) {
    grad.addColorStop(0, '#8b8fa0');
    grad.addColorStop(1, '#4b4f5e');
  } else {
    grad.addColorStop(0, gold ? '#fff0b0' : '#ffffff');
    grad.addColorStop(0.55, gold ? GOLD : SILVER);
    grad.addColorStop(1, gold ? '#9a6b00' : '#7b8490');
  }
  g.fillStyle = grad;
  g.beginPath();
  g.arc(x, y, rad, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.3)';
  g.lineWidth = 1;
  g.beginPath();
  g.arc(x, y, rad * 0.72, 0, Math.PI * 2);
  g.stroke();
  if (o.ring) {
    g.strokeStyle = o.ring;
    g.lineWidth = 3;
    g.beginPath();
    g.arc(x, y, rad + 3, 0, Math.PI * 2);
    g.stroke();
  }
  g.restore();
  label(v, o.hidden ? '?' : gold ? 'G' : 'S', x, y + rad * 0.35, rad * 2, { size: Math.max(11, rad * 0.95), weight: 800, color: o.hidden ? '#ffffff' : '#2b2320', align: 'center' });
}

/** Schachtel in Schrägsicht mit zwei Münzfächern. */
function box(v: View, r: Rect, name: string, content: readonly [boolean, boolean], show: readonly [boolean, boolean], ring: readonly [boolean, boolean]): void {
  const g = v.g;
  const d = r.w * 0.1;
  const face = (pts: [number, number][], color: string) => {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fillStyle = color;
    g.fill();
  };
  const { x, y, w, h } = r;
  face([[x, y], [x + d, y - d], [x + w + d, y - d], [x + w, y]], '#c99758');
  face([[x + w, y], [x + w + d, y - d], [x + w + d, y + h - d], [x + w, y + h]], '#6f4a22');
  const front = g.createLinearGradient(0, y, 0, y + h);
  front.addColorStop(0, '#b07a3c');
  front.addColorStop(1, '#8a5a28');
  g.fillStyle = front;
  g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(30,18,8,0.75)';
  roundRect(g, x + 6, y + 6, w - 12, h - 26, 6);
  g.fill();
  const rad = Math.min((w - 24) / 4.4, (h - 38) / 2);
  for (const k of [0, 1]) coin(v, x + w * (k ? 0.7 : 0.3), y + 6 + (h - 26) / 2, rad, content[k]!, { hidden: !show[k], ring: ring[k] ? '#8ce99a' : undefined });
  label(v, name, x + w / 2, y + h - 6, w - 6, { size: 13, weight: 700, color: '#ffffff', align: 'center' });
}

export function drawBoxes(v: View, r: Rect, s: BoxState): void {
  const th = v.th;
  const stacked = r.w < 600;
  const topH = stacked ? r.h * 0.5 : r.h * 0.56;
  const a = card(v, { x: r.x, y: r.y, w: r.w, h: topH }, v.say('Drei Schachteln: Gold-Gold, Gold-Silber, Silber-Silber', 'Three boxes: gold-gold, gold-silver, silver-silver'));
  const msg = !s.drawn
    ? v.say('Wähle eine Schachtel. Du ziehst blind eine Münze.', 'Pick a box. You draw one coin without looking.')
    : BOXES[s.drawn.box]![s.drawn.coin]
      ? v.say('Gold! Wie wahrscheinlich ist die andere Münze auch Gold?', 'Gold! How likely is it that the other coin is gold too?')
      : v.say('Silber. Gefragt ist nur der Fall mit Gold: Zieh noch einmal.', 'Silver. Only the gold case is asked: draw again.');
  const used = para(v, msg, a.x, a.y, a.w, { size: v.compact ? 13 : 15, weight: 600, maxLines: 3 });
  const bw = Math.min(150, (a.w - 56) / 3);
  const bh = Math.min(bw * 0.92, a.h - used - 30);
  const gap = Math.min(40, (a.w - 3 * bw) / 4);
  const x0 = a.x + (a.w - 3 * bw - 2 * gap) / 2 - 6;
  const y = a.y + used + (a.h - used - bh) / 2 + 6;
  BOXES.forEach((content, i) => {
    const rect: Rect = { x: x0 + i * (bw + gap), y, w: bw, h: bh };
    const mine = s.drawn?.box === i;
    const show: [boolean, boolean] = [mine && s.drawn!.coin === 0, mine && s.drawn!.coin === 1];
    box(v, rect, v.say(`Schachtel ${i + 1}`, `Box ${i + 1}`), mine ? content : [false, false], show, show);
    v.hit(`box:${i}`, { x: rect.x, y: rect.y - 12, w: rect.w + 12, h: rect.h + 12 }, v.say(`Aus Schachtel ${i + 1} eine Münze ziehen`, `Draw a coin from box ${i + 1}`));
  });
  // Auszählen: die sechs gleich wahrscheinlichen Münzen
  const c = card(v, { x: r.x, y: r.y + topH + 8, w: r.w, h: r.h - topH - 8 }, v.say('Auszählen: 6 gleich wahrscheinliche Münzen', 'Counting: 6 equally likely coins'));
  const n = 6;
  const slot = c.w / n;
  const rad = Math.min(slot * 0.28, (c.h - 112) / 4, 22);
  const cy = c.y + rad + 4;
  let i = 0;
  for (let b = 0; b < 3; b++)
    for (let k = 0; k < 2; k++) {
      const x = c.x + slot * (i + 0.5);
      const gold = BOXES[b]![k]!;
      coin(v, x, cy, rad, gold, {});
      const other = BOXES[b]![1 - k]!;
      label(v, slot < 72 ? v.say(`Nr. ${b + 1}`, `no. ${b + 1}`) : v.say(`Schachtel ${b + 1}`, `box ${b + 1}`), x, cy + rad + 15, slot - 3, { size: 11.5, color: th.muted, align: 'center' });
      if (gold) {
        coin(v, x, cy + rad + 24 + rad * 0.7, rad * 0.65, other, { hidden: v.veiled });
        if (!v.veiled) mark(v, x + rad * 0.9, cy + rad + 24 + rad * 1.2, Math.max(6, rad * 0.38), other);
      }
      i++;
    }
  const f = bertrand();
  const t1 = v.veiled
    ? v.say('Zähle: Bei wie vielen der Goldmünzen ist die andere auch Gold?', 'Count: for how many gold coins is the other one gold too?')
    : v.say(`Von 3 Goldmünzen liegt bei 2 eine Goldmünze daneben: ${fracText(f)}.`, `Of 3 gold coins, 2 have a gold coin next to them: ${fracText(f)}.`);
  const t2 = s.gold ? v.say(`Gespielt: ${v.fmt.num(s.gold, 0)}-mal Gold gezogen, ${v.fmt.num(s.otherGold, 0)}-mal war auch die andere Gold.`, `Played: drew gold ${v.fmt.num(s.gold, 0)} times, the other was gold ${v.fmt.num(s.otherGold, 0)} times.`) : v.say('Unter jeder Goldmünze: ihre Nachbarin.', 'Below each gold coin: its neighbour.');
  const ty = cy + rad * 2.6 + 34;
  const used2 = para(v, t1, c.x, Math.min(ty, c.y + c.h - 40), c.w, { size: 13, weight: 700, align: 'center', maxLines: 2 });
  para(v, v.veiled && s.gold ? '' : t2, c.x, Math.min(ty, c.y + c.h - 40) + used2 + 2, c.w, { size: 12.5, color: th.muted, align: 'center', maxLines: 2 });
}

/** Zelle mit Gitterstäben und Namensschild. */
function cell(v: View, r: Rect, name: string, note: string, state: 'none' | 'free' | 'out', asking: boolean): void {
  const g = v.g;
  const th = v.th;
  const wall = g.createLinearGradient(0, r.y, 0, r.y + r.h);
  wall.addColorStop(0, '#5a6072');
  wall.addColorStop(1, '#3a3f4e');
  g.fillStyle = wall;
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fill();
  const inner: Rect = { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - 34 };
  g.fillStyle = state === 'free' ? '#fff3bf' : '#1d202a';
  g.fillRect(inner.x, inner.y, inner.w, inner.h);
  if (state !== 'free') {
    for (let i = 1; i < 6; i++) {
      const x = inner.x + (inner.w * i) / 6;
      const bar = g.createLinearGradient(x - 3, 0, x + 3, 0);
      bar.addColorStop(0, '#6c7383');
      bar.addColorStop(0.45, '#e3e7ee');
      bar.addColorStop(1, '#5b6170');
      g.fillStyle = bar;
      g.fillRect(x - 3, inner.y, 6, inner.h);
    }
    g.fillStyle = '#8c93a3';
    g.fillRect(inner.x, inner.y + inner.h * 0.55, inner.w, 5);
  } else {
    g.strokeStyle = '#e09b00';
    g.lineWidth = 3;
    g.strokeRect(inner.x, inner.y, inner.w, inner.h);
    label(v, v.say('frei', 'free'), inner.x + inner.w / 2, inner.y + inner.h / 2 + 7, inner.w - 6, { size: 20, weight: 800, color: '#6b4e00', align: 'center' });
  }
  // Schild
  const s = Math.min(34, r.w * 0.3);
  g.fillStyle = asking ? th.series[0]! : '#ffffff';
  roundRect(g, r.x + r.w / 2 - s / 2, inner.y + 6, s, s, 6);
  g.fill();
  label(v, name, r.x + r.w / 2, inner.y + 6 + s * 0.72, s, { size: s * 0.6, weight: 800, color: asking ? textOn(th.series[0]!, th) : '#20232c', align: 'center' });
  if (note) label(v, note, r.x + r.w / 2, r.y + r.h - 9, r.w - 8, { size: 12.5, weight: 700, color: '#ffffff', align: 'center' });
}

export function drawPrisoners(v: View, r: Rect, s: PrisonState): void {
  const th = v.th;
  const topH = r.h * (r.w < 600 ? 0.5 : 0.55);
  const a = card(v, { x: r.x, y: r.y, w: r.w, h: topH }, v.say('Drei Gefangene: einer wird begnadigt', 'Three prisoners: one is pardoned'));
  const l = s.last;
  const msg = l
    ? v.say(`A fragt die Wache: Wer von B und C kommt nicht frei? Antwort: ${NAMES[l.named]}.`, `A asks the guard: which of B and C will not go free? Answer: ${NAMES[l.named]}.`)
    : v.say('A fragt die Wache nach einem von B und C, der nicht freikommt. Die Wache lügt nie. Starte eine Runde.', 'A asks the guard to name one of B and C who will not go free. The guard never lies. Start a round.');
  const used = para(v, msg, a.x, a.y, a.w, { size: v.compact ? 13 : 15, weight: 600, maxLines: 4 });
  const cw = Math.min(150, (a.w - 24) / 3);
  const ch = Math.min(cw * 1.15, a.h - used - 12);
  const x0 = a.x + (a.w - 3 * cw - 24) / 2;
  const y = a.y + used + (a.h - used - ch) / 2 + 2;
  for (let i = 0; i < 3; i++) {
    const note = l ? (l.named === i ? v.say('nicht frei', 'stays') : i === 0 ? v.say('du fragst', 'you ask') : '') : i === 0 ? v.say('du fragst', 'you ask') : '';
    cell(v, { x: x0 + i * (cw + 12), y, w: cw, h: ch }, NAMES[i]!, note, 'none', i === 0);
  }
  const c = card(v, { x: r.x, y: r.y + topH + 8, w: r.w, h: r.h - topH - 8 }, v.say('Auszählen: „Die Wache nennt B“', 'Counting: “the guard names B”'));
  const rows: [string, string, number, boolean][] = [
    [v.say('A frei, Wache sagt B', 'A free, guard says B'), '1/3 · 1/2 = 1/6', 1, true],
    [v.say('A frei, Wache sagt C', 'A free, guard says C'), '1/3 · 1/2 = 1/6', 1, false],
    [v.say('B frei, Wache sagt C', 'B free, guard says C'), '1/3', 2, false],
    [v.say('C frei, Wache sagt B', 'C free, guard says B'), '1/3', 2, true],
  ];
  const rowH = Math.min(24, (c.h - 56) / 4);
  let ry = c.y;
  for (const [name, p, , counted] of rows) {
    v.g.fillStyle = withAlpha(counted ? th.series[2]! : th.muted, counted ? 0.2 : 0.07);
    v.g.fillRect(c.x, ry, c.w, rowH - 2);
    label(v, name, c.x + 6, ry + rowH / 2 + 3, c.w * 0.62, { size: 12.5, weight: counted ? 700 : 400 });
    label(v, p, c.x + c.w - 6, ry + rowH / 2 + 3, c.w * 0.36, { size: 12.5, weight: counted ? 700 : 400, align: 'right' });
    ry += rowH;
  }
  const t1 = v.veiled
    ? v.say('Wie wahrscheinlich ist jetzt A frei, wie wahrscheinlich C?', 'How likely is it now that A goes free, and C?')
    : v.say('Nennt die Wache B: A frei mit 1/3, C frei mit 2/3.', 'If the guard names B: A goes free with 1/3, C with 2/3.');
  const u = para(v, t1, c.x, ry + 4, c.w, { size: 13, weight: 700, align: 'center', maxLines: 2 });
  if (s.saidB && !v.veiled) para(v, v.say(`Gespielt: ${v.fmt.num(s.saidB, 0)}-mal „B“: A ${v.fmt.num(s.a, 0)}-mal frei, C ${v.fmt.num(s.c, 0)}-mal.`, `Played: “B” ${v.fmt.num(s.saidB, 0)} times: A free ${v.fmt.num(s.a, 0)}, C ${v.fmt.num(s.c, 0)}.`), c.x, ry + 6 + u, c.w, { size: 12.5, color: th.muted, align: 'center', maxLines: 2 });
}
