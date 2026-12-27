/** „100 Türen“: eine wählen, 98 öffnen sich nacheinander. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawDoor, drawPrize } from './doors';
import { MANY } from './model';
import { fontOf, label, mark, wrap, type View } from './ui';

export interface HundredState {
  chosen: number;
  car: number;
  remaining: number;
  /** wie viele der 98 Türen schon offen sind */
  opened: number;
  final: number;
  tally: { n: number; stay: number; switch: number };
}

export const gridOf = (w: number, h: number): { cols: number; rows: number } => (w / h > 1.15 ? { cols: 20, rows: 5 } : { cols: 10, rows: 10 });

/** Reihenfolge, in der die 98 Ziegentüren aufgehen (ohne gewählte und verbleibende). */
export const openOrder = (chosen: number, remaining: number): number[] => Array.from({ length: MANY }, (_, i) => i).filter((i) => i !== chosen && i !== remaining);

export function drawHundred(v: View, w: number, h: number, s: HundredState): void {
  const g = v.g;
  const th = v.th;
  // Hintergrund: dunkle Bühne
  const bg = g.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#2a1640');
  bg.addColorStop(1, '#160d26');
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  const picked = s.chosen >= 0;
  const ready = picked && s.opened >= MANY - 2;
  const done = s.final >= 0;
  const msg = !picked
    ? v.say('Hinter einer von 100 Türen steht das Auto. Wähle eine Tür!', 'The car is behind one of 100 doors. Pick a door!')
    : !ready
      ? v.say(`Die Moderation öffnet Ziegentüren: ${s.opened} von 98.`, `The host opens goat doors: ${s.opened} of 98.`)
      : !done
        ? v.say(`Nur Tür ${s.chosen + 1} und Tür ${s.remaining + 1} sind noch zu. Bleiben oder wechseln?`, `Only door ${s.chosen + 1} and door ${s.remaining + 1} are still closed. Stay or switch?`)
        : s.final === s.car
          ? v.say(`✓ Gewonnen! Das Auto stand hinter Tür ${s.car + 1}.`, `✓ You win! The car was behind door ${s.car + 1}.`)
          : v.say(`✗ Ziege. Das Auto stand hinter Tür ${s.car + 1}.`, `✗ Goat. The car was behind door ${s.car + 1}.`);
  const size = v.compact ? 14 : 17;
  const lines = wrap(v, msg, w - 24, size, 700);
  lines.forEach((l, i) => label(v, l, w / 2, 24 + i * size * 1.35, w - 16, { size, weight: 700, color: done ? (s.final === s.car ? '#8ce99a' : '#ffc9c9') : '#ffffff', align: 'center' }));
  const top = 24 + Math.max(v.compact ? 2 : 1, lines.length) * size * 1.35 + 2;
  const footer = v.compact ? 104 : 86;
  const { cols, rows } = gridOf(w, h);
  const cw = (w - 12) / cols;
  const ch = (h - top - footer) / rows;
  const dw = Math.min(cw * 0.74, (ch * 0.84) / 1.45);
  const dh = dw * 1.45;
  const order = picked ? openOrder(s.chosen, s.remaining) : [];
  const openSet = new Set(order.slice(0, s.opened));
  const gx = 6;
  for (let i = 0; i < MANY; i++) {
    const cx = gx + (i % cols) * cw + cw / 2;
    const cy = top + Math.floor(i / cols) * ch + ch / 2;
    const rect: Rect = { x: cx - dw / 2, y: cy - dh / 2 + 1, w: dw, h: dh };
    const isOpen = openSet.has(i) || (done && (i === s.chosen || i === s.remaining));
    const chosen = i === s.chosen;
    const other = ready && i === s.remaining;
    const frame = done && i === s.final ? (i === s.car ? th.series[2]! : th.series[1]!) : chosen ? '#74c0fc' : other ? '#8ce99a' : v.hovered === `h:${i}` ? '#ffffff' : null;
    if (isOpen) {
      g.fillStyle = 'rgba(255,240,215,0.2)';
      g.fillRect(rect.x, rect.y, dw, dh);
      g.strokeStyle = 'rgba(230,185,74,0.55)';
      g.lineWidth = 1;
      g.strokeRect(rect.x, rect.y, dw, dh);
      if (i === s.car) drawPrize(v, 'car', { x: cx - cw * 0.48, y: rect.y, w: cw * 0.96, h: dh });
      else drawPrize(v, 'goat', rect);
      if (frame) {
        g.strokeStyle = frame;
        g.lineWidth = 2.5;
        g.strokeRect(rect.x - 2, rect.y - 2, dw + 4, dh + 4);
      }
    } else drawDoor(v, rect, { open: 0, prize: 'goat', number: i + 1, frame, small: true });
    if (done && i === s.final) mark(v, rect.x + dw, rect.y, Math.max(6, dw * 0.25), i === s.car);
    v.hit(`h:${i}`, { x: cx - cw / 2, y: cy - ch / 2, w: cw, h: ch }, `${v.say('Tür', 'Door')} ${i + 1}${chosen ? v.say(' – deine Wahl', ' – your choice') : ''}`, picked && !done && i !== s.chosen && i !== s.remaining);
  }
  // Fußzeile: die beiden Chancen als Streifen
  const fy = h - footer + 8;
  g.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(g, 8, fy, w - 16, footer - 14, 10);
  g.fill();
  const barX = 18;
  const barW = w - 36;
  if (ready && !v.veiled) {
    const first = Math.max(3, barW / MANY);
    g.fillStyle = '#74c0fc';
    g.fillRect(barX, fy + 24, first, 14);
    g.fillStyle = '#8ce99a';
    g.fillRect(barX + first + 2, fy + 24, barW - first - 2, 14);
    label(v, v.say('Bleiben: 1/100', 'Stay: 1/100'), barX, fy + 18, barW * 0.45, { size: 13, weight: 700, color: '#a5d8ff' });
    label(v, v.say('Wechseln: 99/100', 'Switch: 99/100'), barX + barW, fy + 18, barW * 0.55, { size: 13, weight: 700, color: '#b2f2bb', align: 'right' });
  } else {
    g.fillStyle = withAlpha('#ffffff', 0.14);
    g.fillRect(barX, fy + 24, barW, 14);
    label(v, ready ? v.say('Bleiben: ?   Wechseln: ?', 'Stay: ?   Switch: ?') : v.say('Wie groß ist die Chance deiner ersten Wahl?', 'What is the chance of your first choice?'), w / 2, fy + 18, barW, { size: 13, weight: 700, color: '#ffffff', align: 'center' });
  }
  const t = s.tally;
  const text = t.n
    ? v.say(`${v.fmt.num(t.n, 0)} Runden: Bleiben ${v.fmt.num(t.stay, 0)} Siege, Wechseln ${v.fmt.num(t.switch, 0)} Siege`, `${v.fmt.num(t.n, 0)} rounds: staying ${v.fmt.num(t.stay, 0)} wins, switching ${v.fmt.num(t.switch, 0)} wins`)
    : v.say('„Viele Runden“ spielt 1000-mal beide Strategien.', '“Many rounds” plays both strategies 1000 times.');
  g.font = fontOf(v, 13, 600);
  wrap(v, text, barW, 13, 600).forEach((l, i) => label(v, l, w / 2, fy + 58 + i * 17, barW, { size: 13, weight: 600, color: t.n ? '#ffffff' : '#cfc7dd', align: 'center' }));
}
