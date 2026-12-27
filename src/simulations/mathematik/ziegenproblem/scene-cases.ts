/** „Alle Fälle“: Das Auto steht hinter Tür 1, 2 oder … n, gewählt ist Tür 1. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawDoor } from './doors';
import { card, label, mark, para, type View } from './ui';

export const CASE_STEPS = 4;

/** Die bei diesem Fall geschlossene zweite Tür (bei Auto = Tür 1 ist jede andere möglich; gezeigt wird Tür 2). */
export const caseRemaining = (car: number): number => (car === 0 ? 1 : car);

export function stepText(v: View, step: number, n: number): string {
  const open = n - 2;
  return [
    v.say(`Du wählst Tür 1. Das Auto steht gleich wahrscheinlich hinter jeder der ${n} Türen: ${n} Fälle.`, `You pick door 1. The car is equally likely behind each of the ${n} doors: ${n} cases.`),
    v.say(`Die Moderation öffnet ${open} Tür${open > 1 ? 'en' : ''} mit Ziege, nie deine und nie die mit dem Auto.`, `The host opens ${open} door${open > 1 ? 's' : ''} with a goat, never yours and never the one with the car.`),
    v.say('Bleiben: Du behältst Tür 1. In welchen Fällen gewinnst du?', 'Staying: you keep door 1. In which cases do you win?'),
    v.say('Wechseln: Du nimmst die andere geschlossene Tür. Und jetzt?', 'Switching: you take the other closed door. And now?'),
    v.veiled
      ? v.say('Zähle selbst: In wie vielen Fällen gewinnt Bleiben, in wie vielen Wechseln?', 'Count yourself: in how many cases does staying win, and switching?')
      : v.say(`Gezählt: Bleiben gewinnt in 1 von ${n} Fällen, Wechseln in ${n - 1} von ${n} Fällen.`, `Counted: staying wins in 1 of ${n} cases, switching in ${n - 1} of ${n} cases.`),
  ][step]!;
}

export function drawCases(v: View, r: Rect, n: number, step: number): void {
  const g = v.g;
  const th = v.th;
  const inner = card(v, r, v.say('Alle Fälle: du wählst immer Tür 1', 'All cases: you always pick door 1'));
  let y = inner.y;
  y += Math.max(v.compact ? 58 : 38, para(v, stepText(v, step, n), inner.x, y, inner.w, { size: v.compact ? 13.5 : 15, weight: 600 })) + 8;
  const resultW = v.compact ? 58 : 100;
  const nameW = v.compact ? 0 : 118;
  const tableW = Math.min(inner.w - nameW - 2 * resultW - 6, n * 74);
  const colW = tableW / n;
  const total = nameW + tableW + 2 * resultW;
  const x0 = inner.x + (inner.w - total) / 2;
  const dx = x0 + nameW;
  const head = 22;
  const foot = 30;
  const rowH = Math.min(112, (inner.y + inner.h - y - head - foot) / n);
  const dw = Math.min(colW - 10, (rowH - 8) / 1.6, 62);
  const dh = dw * 1.6;
  const blockH = head + rowH * n + foot;
  y += Math.max(0, (inner.y + inner.h - y - blockH) / 2);
  for (let c = 0; c < n; c++) label(v, v.compact ? String(c + 1) : v.say(`Tür ${c + 1}`, `Door ${c + 1}`), dx + colW * (c + 0.5), y + 14, colW - 2, { size: 12, weight: 700, color: c === 0 ? th.series[0]! : th.muted, align: 'center' });
  const rx = (k: number) => dx + tableW + resultW * (k + 0.5);
  label(v, v.say('Bleiben', 'Stay'), rx(0), y + 14, resultW - 3, { size: 12.5, weight: 700, color: th.series[1]!, align: 'center' });
  label(v, v.say('Wechseln', 'Switch'), rx(1), y + 14, resultW - 3, { size: 12.5, weight: 700, color: th.series[0]!, align: 'center' });
  y += head;
  for (let car = 0; car < n; car++) {
    const top = y + car * rowH;
    if (car % 2 === 0) {
      g.fillStyle = withAlpha(th.text, th.dark ? 0.07 : 0.04);
      g.fillRect(x0, top, total, rowH);
    }
    if (!v.compact) label(v, v.say(`Auto: Tür ${car + 1}`, `Car: door ${car + 1}`), x0 + 6, top + rowH / 2 + 4, nameW - 8, { size: 13, weight: 600 });
    const rest = caseRemaining(car);
    for (let d = 0; d < n; d++) {
      const open = step >= 1 && d !== 0 && d !== rest;
      const dy = top + (rowH - dh) / 2 + 2;
      const x = dx + colW * d + (colW - dw) / 2;
      const chosen = (step === 2 && d === 0) || (step === 3 && d === rest) || (step < 2 && d === 0);
      const frame = chosen ? (step === 3 ? th.series[0]! : step === 2 ? th.series[1]! : th.series[0]!) : null;
      // Vor dem Öffnen und in geschlossenen Türen zeigt ein kleines Autozeichen den Fall
      drawDoor(v, { x, y: dy, w: dw, h: dh }, { open: open ? 1 : 0, prize: d === car ? 'car' : 'goat', number: d + 1, frame, small: true });
      if (!open && d === car) badge(v, x + dw / 2, dy + dh * 0.72, Math.min(dw * 0.9, 40));
    }
    const stay = car === 0;
    for (const k of [0, 1]) {
      const shown = step >= 2 + k;
      const size = Math.min(12, rowH * 0.32);
      if (!shown) label(v, '·', rx(k), top + rowH / 2 + 4, resultW, { size: 16, color: th.muted, align: 'center' });
      else if (v.veiled) label(v, '?', rx(k), top + rowH / 2 + 5, resultW, { size: 16, weight: 700, align: 'center' });
      else mark(v, rx(k), top + rowH / 2, size, k === 0 ? stay : !stay);
    }
  }
  const fy = y + n * rowH + 20;
  if (step >= CASE_STEPS) {
    label(v, v.say('Siege', 'Wins'), v.compact ? dx + tableW - 6 : x0 + 6, fy, nameW || tableW, { size: 14, weight: 700, align: v.compact ? 'right' : 'left' });
    [1, n - 1].forEach((wins, k) => label(v, v.veiled ? '?' : v.say(`${wins} von ${n}`, `${wins} of ${n}`), rx(k), fy, resultW - 2, { size: 14, weight: 800, color: th.series[k === 0 ? 1 : 0]!, align: 'center' }));
  } else label(v, v.say('Auto-Zeichen: dort steht das Auto.', 'Car symbol: the car is there.'), x0 + total / 2, fy, total, { size: 12, color: th.muted, align: 'center' });
}

/** Kleines Auto-Schild auf der Tür. */
function badge(v: View, cx: number, cy: number, w: number): void {
  const g = v.g;
  g.save();
  g.fillStyle = '#ffffff';
  roundRect(g, cx - w / 2, cy - w * 0.3, w, w * 0.6, w * 0.12);
  g.fill();
  g.translate(cx, cy + w * 0.06);
  g.scale(w / 100, w / 100);
  g.fillStyle = v.th.dark ? '#c92a2a' : v.th.series[1]!;
  g.beginPath();
  g.moveTo(-42, 8);
  g.lineTo(-40, -4);
  g.lineTo(-24, -7);
  g.lineTo(-12, -21);
  g.lineTo(16, -21);
  g.lineTo(28, -7);
  g.lineTo(42, -4);
  g.lineTo(43, 8);
  g.closePath();
  g.fill();
  g.fillStyle = '#20252c';
  for (const x of [-24, 24]) {
    g.beginPath();
    g.arc(x, 10, 10, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}
