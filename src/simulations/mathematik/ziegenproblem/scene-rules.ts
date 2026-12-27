/** „Regeln ändern“: Einheitsquadrat der Fälle, gefragte Bedingung und Simulation. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { counts, ruleChance, ruleCells, type Rule, type RuleCell, type RuleTally } from './model';
import { card, fracText, label, para, wrap, type View } from './ui';

export function ruleName(v: View, rule: Rule): string {
  return {
    knows: v.say('Weiß Bescheid, öffnet immer eine Ziege', 'Knows, always opens a goat'),
    random: v.say('Öffnet zufällig', 'Opens at random'),
    mean: v.say('Gemein: Wechsel nur, wenn du auf dem Auto stehst', 'Mean: offers a switch only if you have the car'),
    nice: v.say('Freundlich: Wechsel nur, wenn du auf einer Ziege stehst', 'Kind: offers a switch only if you have a goat'),
    lazy: v.say('Faul: nimmt, wenn möglich, die rechte Tür', 'Lazy: takes the right door if possible'),
  }[rule];
}

export function ruleQuestion(v: View, rule: Rule): string {
  return {
    knows: v.say('Gefragt: Wie oft gewinnt Wechseln, wenn die Moderation eine Ziege geöffnet hat?', 'Asked: how often does switching win once the host has opened a goat?'),
    random: v.say('Gefragt: Wie oft gewinnt Wechseln, wenn zufällig eine Ziege zu sehen war? Spiele mit dem Auto zählen nicht.', 'Asked: how often does switching win when a goat happened to be shown? Games showing the car do not count.'),
    mean: v.say('Gefragt: Wie oft gewinnt Wechseln, wenn der Wechsel angeboten wird?', 'Asked: how often does switching win when the switch is offered?'),
    nice: v.say('Gefragt: Wie oft gewinnt Wechseln, wenn der Wechsel angeboten wird?', 'Asked: how often does switching win when the switch is offered?'),
    lazy: v.say('Gefragt: Wie oft gewinnt Wechseln, wenn Tür 3 (rechts) offen ist, und wenn Tür 2 offen ist?', 'Asked: how often does switching win when door 3 (right) is open, and when door 2 is open?'),
  }[rule];
}

const cellColor = (v: View, c: RuleCell): string => (!counts(c) ? v.th.muted : c.car === 0 ? v.th.series[1]! : v.th.series[0]!);

function square(v: View, r: Rect, rule: Rule): void {
  const g = v.g;
  const th = v.th;
  const cells = ruleCells(rule);
  const colW = r.w / 3;
  for (let car = 0; car < 3; car++) {
    let y = r.y;
    for (const c of cells.filter((x) => x.car === car)) {
      const h = (r.h * c.sixths) / 2;
      const x = r.x + car * colW;
      const on = counts(c);
      const color = v.veiled ? th.muted : cellColor(v, c);
      g.fillStyle = withAlpha(color, v.veiled ? 0.12 : on ? 0.75 : 0.18);
      g.fillRect(x, y, colW, h);
      if (!on && !v.veiled) {
        // nicht gezählt: schraffiert
        g.save();
        g.beginPath();
        g.rect(x, y, colW, h);
        g.clip();
        g.strokeStyle = withAlpha(th.muted, 0.55);
        g.lineWidth = 1.5;
        g.beginPath();
        for (let k = -h; k < colW; k += 10) {
          g.moveTo(x + k, y + h);
          g.lineTo(x + k + h, y);
        }
        g.stroke();
        g.restore();
      }
      g.strokeStyle = th.bg;
      g.lineWidth = 2.5;
      g.strokeRect(x, y, colW, h);
      const line1 = c.opened === null ? v.say('kein Angebot', 'no offer') : v.say(`öffnet Tür ${c.opened + 1}`, `opens door ${c.opened + 1}`);
      const line2 = v.veiled ? '?' : !c.valid ? v.say('Auto! zählt nicht', 'car! ignored') : c.opened === null ? v.say('zählt nicht', 'ignored') : c.car === 0 ? v.say('Bleiben gewinnt', 'stay wins') : v.say('Wechseln gewinnt', 'switch wins');
      const all = [...wrap(v, line1, colW - 8, 12, 700), ...wrap(v, line2, colW - 8, 11.5), c.sixths === 2 ? '1/3' : '1/6'];
      const lh = Math.min(15, (h - 4) / all.length);
      // Lesbarkeit: helle Unterlage
      const tw = colW - 8;
      const bh = all.length * lh + 6;
      g.fillStyle = withAlpha(th.bg, 0.86);
      roundRect(g, x + 4, y + (h - bh) / 2, tw, bh, 6);
      g.fill();
      all.forEach((t, i) => label(v, t, x + colW / 2, y + (h - bh) / 2 + 3 + (i + 0.78) * lh, tw - 4, { size: i === 0 ? 12 : 11.5, weight: i === 0 ? 700 : 500, align: 'center' }));
      y += h;
    }
  }
  g.strokeStyle = th.axis;
  g.lineWidth = 1.5;
  g.strokeRect(r.x, r.y, r.w, r.h);
  for (let car = 0; car < 3; car++) label(v, v.say(`Auto: Tür ${car + 1}`, `car: door ${car + 1}`), r.x + colW * (car + 0.5), r.y - 8, colW - 3, { size: 12.5, weight: 700, align: 'center' });
}

export function drawRules(v: View, r: Rect, rule: Rule, t: RuleTally): void {
  const th = v.th;
  const g = v.g;
  const wide = r.w >= 600;
  const left: Rect = wide ? { x: r.x, y: r.y, w: Math.min(r.w * 0.52, r.h + 40), h: r.h } : { x: r.x, y: r.y, w: r.w, h: Math.round(r.h * 0.48) };
  const right: Rect = wide ? { x: left.x + left.w + 8, y: r.y, w: r.w - left.w - 8, h: r.h } : { x: r.x, y: r.y + left.h + 8, w: r.w, h: r.h - left.h - 8 };
  const a = card(v, left, v.say('Alle Fälle als Fläche (du wählst Tür 1)', 'All cases as area (you pick door 1)'));
  const side = Math.min(a.w - 8, a.h - 26);
  const sw = wide ? side : a.w - 8;
  square(v, { x: a.x + (a.w - sw) / 2, y: a.y + 22, w: sw, h: Math.min(a.h - 26, side + 30) }, rule);

  const b = card(v, right, ruleName(v, rule).split(':')[0]!);
  let y = b.y;
  y += para(v, ruleQuestion(v, rule), b.x, y, b.w, { size: v.compact ? 13 : 14, weight: 600, maxLines: 5 }) + 8;
  const rows: { name: string; value: string; sim: string }[] = [];
  const share = (w: number, n: number) => (n ? `${v.fmt.fixed((w / n) * 100, 1)} %` : '–');
  const percent = (f: { num: number; den: number }) => `${v.fmt.rel((f.num / f.den) * 100, 1)} ${v.fmt.num((f.num / f.den) * 100, 1)} %`;
  const push = (name: string, f: { num: number; den: number }, w: number, n: number) => rows.push({ name, value: v.veiled ? '?' : `${fracText(f)} ${f.num && f.num !== f.den ? percent(f) : ''}`.trim(), sim: v.veiled ? '?' : `${share(w, n)} (${v.fmt.num(w, 0)}/${v.fmt.num(n, 0)})` });
  if (rule === 'lazy') {
    push(v.say('Wechseln, Tür 3 offen', 'Switch, door 3 open'), ruleChance(rule, 2).switch, t.byDoor[1].w, t.byDoor[1].n);
    push(v.say('Wechseln, Tür 2 offen', 'Switch, door 2 open'), ruleChance(rule, 1).switch, t.byDoor[0].w, t.byDoor[0].n);
    push(v.say('Wechseln insgesamt', 'Switch overall'), ruleChance(rule).switch, t.switchWins, t.counted);
  } else {
    push(v.say('Wechseln gewinnt', 'Switching wins'), ruleChance(rule).switch, t.switchWins, t.counted);
    push(v.say('Bleiben gewinnt', 'Staying wins'), ruleChance(rule).stay, t.counted - t.switchWins, t.counted);
  }
  const room = b.y + b.h - y;
  const rowH = Math.min(wide ? 92 : 46, (room - 36) / rows.length);
  for (const row of rows) {
    g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.14 : 0.08);
    roundRect(g, b.x, y, b.w, rowH - 5, 8);
    g.fill();
    label(v, row.name, b.x + 8, y + (rowH - 5) / 2 - 3, b.w * 0.55, { size: 12.5, weight: 700 });
    label(v, row.value, b.x + b.w - 8, y + (rowH - 5) / 2 - 3, b.w * 0.42, { size: wide ? 19 : 15, weight: 800, align: 'right' });
    label(v, `${v.say('Simulation', 'Simulation')}: ${row.sim}`, b.x + 8, y + (rowH - 5) / 2 + 13, b.w - 16, { size: 12, color: th.muted });
    y += rowH;
  }
  const note = v.say(`${v.fmt.num(t.games, 0)} Spiele simuliert, ${v.fmt.num(t.counted, 0)} zählen.`, `${v.fmt.num(t.games, 0)} games simulated, ${v.fmt.num(t.counted, 0)} count.`);
  y += para(v, note, b.x, y + 2, b.w, { size: 12.5, color: th.muted }) + 6;
  const hint = rule === 'lazy' && !v.veiled ? v.say('Über alle Spiele bleibt es 2/3. Die geöffnete Tür verrät aber mehr.', 'Over all games it stays 2/3. But the opened door tells you more.') : rule === 'mean' && !v.veiled ? v.say('Das Angebot selbst ist eine Information: Hier verliert, wer wechselt.', 'The offer itself is information: here switching always loses.') : '';
  if (hint && b.y + b.h - y > 34) para(v, hint, b.x, y, b.w, { size: 12.5, weight: 600, maxLines: 3 });
}
