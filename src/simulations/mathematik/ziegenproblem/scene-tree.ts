/** „Baumdiagramm: Warum?“: erste Wahl → Moderation → Ergebnis mit der gewählten Strategie. */
import { roundRect, withAlpha } from '../../../sim-core';
import { drawPrize } from './doors';
import { fontOf, label, wrap, type View } from './ui';

export function drawTree(v: View, w: number, h: number, n: number, sw: boolean): void {
  const g = v.g;
  const th = v.th;
  const narrow = w < 560;
  const fs = narrow ? 12 : 14;
  const q = (s: string) => (v.veiled ? '?' : s);
  // Positionen: breit von links nach rechts, schmal von oben nach unten
  const P = narrow
    ? {
        start: [w / 2, h * 0.17] as const,
        car: [w * 0.27, h * 0.31] as const,
        goat: [w * 0.73, h * 0.31] as const,
        hostCar: [w * 0.27, h * 0.49] as const,
        hostGoat: [w * 0.73, h * 0.49] as const,
        endCar: [w * 0.27, h * 0.68] as const,
        endGoat: [w * 0.73, h * 0.68] as const,
      }
    : {
        start: [w * 0.08, h * 0.5] as const,
        car: [w * 0.31, h * 0.33] as const,
        goat: [w * 0.31, h * 0.67] as const,
        hostCar: [w * 0.59, h * 0.33] as const,
        hostGoat: [w * 0.59, h * 0.67] as const,
        endCar: [w * 0.86, h * 0.33] as const,
        endGoat: [w * 0.86, h * 0.67] as const,
      };
  const maxW = narrow ? w * 0.42 : w * 0.21;
  const node = (pos: readonly [number, number], text: string, color: string, strong = false) => {
    const [cx, cy] = pos;
    const weight = strong ? 800 : 700;
    const lines = wrap(v, text, maxW - 16, fs, weight);
    g.font = fontOf(v, fs, weight);
    const tw = Math.max(...lines.map((l) => g.measureText(l).width)) + 18;
    const bh = lines.length * fs * 1.3 + fs * 0.9;
    // erst deckend hinterlegen, damit die Linien nicht durch die Kästchen laufen
    g.fillStyle = th.bg;
    roundRect(g, cx - tw / 2, cy - bh / 2, tw, bh, 9);
    g.fill();
    g.fillStyle = withAlpha(color, strong ? 0.28 : 0.14);
    g.fill();
    g.strokeStyle = color;
    g.lineWidth = strong ? 2.5 : 1.5;
    g.stroke();
    lines.forEach((l, i) => label(v, l, cx, cy + (i - (lines.length - 1) / 2) * fs * 1.3 + fs * 0.36, maxW, { size: fs, weight, align: 'center' }));
  };
  const edge = (a: readonly [number, number], b: readonly [number, number], text: string, on: boolean) => {
    g.strokeStyle = on ? th.series[0]! : withAlpha(th.muted, 0.6);
    g.lineWidth = on ? 4.5 : 1.8;
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
    g.stroke();
    if (!text) return;
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2;
    g.font = fontOf(v, fs + 1, 800);
    const tw = g.measureText(text).width + 12;
    g.fillStyle = th.bg;
    roundRect(g, mx - tw / 2, my - fs * 0.8, tw, fs * 1.6, 6);
    g.fill();
    label(v, text, mx, my + fs * 0.38, tw, { size: fs + 1, weight: 800, color: on ? th.series[0]! : th.muted, align: 'center' });
  };
  const carWins = !sw;
  const goatWins = sw;
  edge(P.start, P.car, q(`1/${n}`), carWins);
  edge(P.start, P.goat, q(`${n - 1}/${n}`), goatWins);
  edge(P.car, P.hostCar, q('1'), carWins);
  edge(P.goat, P.hostGoat, q('1'), goatWins);
  edge(P.hostCar, P.endCar, '', carWins);
  edge(P.hostGoat, P.endGoat, '', goatWins);
  node(P.start, v.say('Start', 'Start'), th.muted);
  node(P.car, v.say('Auto gewählt', 'car chosen'), th.series[3]!);
  node(P.goat, v.say('Ziege gewählt', 'goat chosen'), th.series[3]!);
  node(P.hostCar, v.say(`öffnet ${n - 2} Ziegentür${n > 3 ? 'en' : ''}`, `opens ${n - 2} goat door${n > 3 ? 's' : ''}`), th.muted);
  node(P.hostGoat, v.say('öffnet die anderen Ziegentüren', 'opens the other goat doors'), th.muted);
  const win = (b: boolean) => (v.veiled ? '?' : b ? v.say('Auto!', 'Car!') : v.say('Ziege', 'Goat'));
  node(P.endCar, win(carWins), v.veiled ? th.muted : carWins ? th.series[2]! : th.series[1]!, !v.veiled && carWins);
  node(P.endGoat, win(goatWins), v.veiled ? th.muted : goatWins ? th.series[2]! : th.series[1]!, !v.veiled && goatWins);
  // Preisbilder unter den Endknoten
  if (!v.veiled) {
    const size = Math.min(narrow ? 66 : 92, narrow ? h * 0.1 : h * 0.17);
    for (const [pos, won] of [
      [P.endCar, carWins],
      [P.endGoat, goatWins],
    ] as const)
      drawPrize(v, won ? 'car' : 'goat', { x: pos[0] - size * 0.75, y: pos[1] + 18, w: size * 1.5, h: size });
  }
  const strategy = v.say(sw ? 'Wechseln' : 'Bleiben', sw ? 'Switch' : 'Stay');
  const frac = sw ? `${n - 1}/${n}` : `1/${n}`;
  const value = sw ? (n - 1) / n : 1 / n;
  const percent = `${v.fmt.rel(value * 100, 1)} ${v.fmt.num(value * 100, 1)} %`;
  label(v, `${strategy}: P(${v.say('Auto', 'car')}) = ${v.veiled ? '?' : `${frac} ${percent}`}`, w / 2, h - 16, w - 20, { size: fs + 4, weight: 800, align: 'center' });
  const note = v.say(
    'Die Moderation öffnet immer nur Ziegentüren. Wer zuerst eine Ziege gewählt hat, landet beim Wechseln sicher beim Auto.',
    'The host only ever opens goat doors. If you first picked a goat, switching surely takes you to the car.',
  );
  const lines = wrap(v, v.veiled ? v.say('Wie wahrscheinlich führt der markierte Weg zum Auto?', 'How likely does the highlighted path lead to the car?') : note, Math.min(w - 30, 760), fs);
  lines.forEach((l, i) => label(v, l, w / 2, 22 + i * (fs + 5), w - 20, { size: fs, color: th.muted, align: 'center' }));
}
