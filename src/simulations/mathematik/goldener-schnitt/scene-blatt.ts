/** Ansicht „Blattstellung“: Kerne oder Blätter im wählbaren Winkelschritt. */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, dot, footer, paragraph, panel, table, titleRow, veilCard, type Base, type Message, type View } from './common';
import { GOLDEN_ANGLE, isFibonacci, phyllotaxis, spacing, type Spacing } from './model';
import { drawTiles } from './tiles';

export type Leaf = 'kerne' | 'blaetter';

export interface LeafState {
  /** Winkel von Kern zu Kern in Grad */
  angle: number;
  count: number;
  form: Leaf;
  /** eine Spiralenschar einfärben */
  arms: boolean;
}

export const leafData = (s: LeafState): Spacing => spacing(Math.min(s.count, 250), s.angle);
export const isGoldenAngle = (angle: number): boolean => Math.abs(angle - GOLDEN_ANGLE) < 0.06;
/** Bruchteil der vollen Drehung (z. B. 90° = 1/4), falls der Winkel „glatt“ ist. */
export function simpleTurn(angle: number): { p: number; q: number } | null {
  for (let q = 2; q <= 12; q++) {
    const p = Math.round((angle * q) / 360);
    if (Math.abs((p * 360) / q - angle) < 1e-9) return { p, q };
  }
  return null;
}

export function leafMessage(b: Base, s: LeafState): Message {
  const t = simpleTurn(s.angle);
  if (b.veiled) return { text: b.say('Verändere den Winkel und beobachte, wie gleichmäßig die Fläche gefüllt ist.', 'Change the angle and watch how evenly the disc is filled.'), tone: 'info' };
  const leaves = s.form === 'blaetter';
  const [de, en] = leaves ? ['die Blätter', 'the leaves'] : ['die Kerne', 'the seeds'];
  if (t) return { text: b.say(`Bei ${b.fmt.num(s.angle, 2)}° liegen nach ${t.q} Schritten ${de} wieder übereinander: Es entstehen ${t.q} gerade Strahlen mit großen Lücken.`, `At ${b.fmt.num(s.angle, 2)}° ${en} repeat after ${t.q} steps: ${t.q} straight rays with wide gaps appear.`), tone: 'no' };
  if (isGoldenAngle(s.angle) && leaves) return { text: b.say('Beim goldenen Winkel liegt kein Blatt genau über einem anderen: So bekommt jedes Licht.', 'At the golden angle no leaf lies exactly above another: each one gets light.'), tone: 'ok' };
  if (isGoldenAngle(s.angle)) return { text: b.say('Beim goldenen Winkel füllen die Kerne die Scheibe sehr gleichmäßig. Die Anzahlen der Spiralen sind Fibonacci-Zahlen.', 'At the golden angle the seeds fill the disc very evenly. The spiral counts are Fibonacci numbers.'), tone: 'ok' };
  return { text: b.say('Schon kleine Änderungen des Winkels ändern das Muster stark: Es entstehen andere Spiralen und Lücken.', 'Small changes of the angle alter the pattern strongly: different spirals and gaps appear.'), tone: 'info' };
}

export function leafResult(b: Base, s: LeafState): string {
  const d = leafData(s);
  return b.say(`Spiralen außen: ${d.arms.join(' und ')}, kleinster Abstand ${b.fmt.fixed(d.min, 2)}`, `spirals outside: ${d.arms.join(' and ')}, smallest distance ${b.fmt.fixed(d.min, 2)}`);
}

export function drawLeaves(v: View, r: Rect, s: LeafState): void {
  const bottom = footer(v, r, leafMessage(v, s));
  titleRow(v, v.say(`Blattstellung: Winkel ${v.fmt.num(s.angle, 1)}°`, `Phyllotaxis: angle ${v.fmt.num(s.angle, 1)}°`), r.w);
  const a = areas(v, r, bottom);
  drawTiles(v, a.tiles, s.form === 'kerne' ? ['sonnenblume', 'gaense'] : ['sukkulente', 'romanesco']);
  const m = a.main;
  const infoH = v.compact ? 62 : 108;
  const disc: Rect = { x: m.x, y: m.y, w: m.w, h: m.h - infoH - 6 };
  figure(v, disc, s);
  info(v, { x: m.x, y: m.y + m.h - infoH, w: m.w, h: infoH }, s);
}

function figure(v: View, r: Rect, s: LeafState): void {
  const th = v.th;
  const R = Math.min(r.w, r.h) / 2 - 6;
  if (R < 40) return;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const d = leafData(s);
  const pts = phyllotaxis(s.count, s.angle);
  const scale = (R - 8) / Math.sqrt(s.count);
  const arm = d.arms[0] ?? 0;
  if (s.form === 'blaetter') {
    // jüngste Blätter (kleine k) liegen innen und oben
    const count = Math.min(s.count, 60);
    for (let k = count; k >= 1; k--) {
      const a = (k * s.angle * Math.PI) / 180;
      const len = (R - 6) * (0.3 + 0.7 * Math.sqrt(k / count));
      const wid = Math.max(8, len * 0.2);
      v.g.save();
      v.g.translate(cx, cy);
      v.g.rotate(a);
      v.g.beginPath();
      v.g.moveTo(0, 0);
      v.g.quadraticCurveTo(len * 0.55, -wid, len, 0);
      v.g.quadraticCurveTo(len * 0.55, wid, 0, 0);
      v.g.fillStyle = s.arms && arm && k % arm === 0 ? th.series[1]! : th.series[2]!;
      v.g.globalAlpha = 0.55 + 0.35 * (1 - k / count);
      v.g.fill();
      v.g.globalAlpha = 1;
      v.g.strokeStyle = withAlpha(th.text, 0.45);
      v.g.lineWidth = 1;
      v.g.stroke();
      v.g.restore();
    }
    return;
  }
  const rad = Math.max(1.8, Math.min(9, scale * 0.62));
  pts.forEach(([x, y], i) => {
    const k = i + 1;
    const hi = s.arms && arm > 0 && k % arm === 0;
    dot(v, cx + x * scale, cy + y * scale, rad, hi ? th.series[1]! : th.series[3]!);
  });
}

function info(v: View, r: Rect, s: LeafState): void {
  if (v.veiled) {
    veilCard(v, r);
    return;
  }
  const d = leafData(s);
  if (v.compact) {
    panel(v, r, 0.035);
    const arms = d.arms.map((n) => `${n}${isFibonacci(n) ? ' (Fibonacci)' : ''}`).join(', ');
    let y = r.y + 4;
    y += paragraph(v, v.say(`Spiralen außen: ${arms}`, `spirals outside: ${arms}`), r.x + 8, y, r.w - 16, { size: 12.5, weight: 700 });
    y += paragraph(v, v.say(`kleinster Abstand: ${v.fmt.fixed(d.min, 2)}`, `smallest distance: ${v.fmt.fixed(d.min, 2)}`), r.x + 8, y, r.w - 16, { size: 12.5 });
    if (s.arms && d.arms[0]) paragraph(v, v.say(`Rot: jeder ${d.arms[0]}. Kern`, `red: every seed number divisible by ${d.arms[0]}`), r.x + 8, y, r.w - 16, { size: 12.5 });
    return;
  }
  const angles = [90, 135, 137.5, 144];
  table(
    v,
    r,
    [
      { head: v.say('Winkel', 'angle'), cells: [...angles.map((a) => `${v.fmt.num(a, 1)}°`), v.say('jetzt', 'now')] },
      { head: v.say('Spiralen außen', 'spirals outside'), cells: [...angles.map((a) => spacing(Math.min(s.count, 250), a).arms.join(', ')), d.arms.join(', ')] },
      { head: v.say('kleinster Abstand', 'smallest distance'), cells: [...angles.map((a) => v.fmt.fixed(spacing(Math.min(s.count, 250), a).min, 2)), v.fmt.fixed(d.min, 2)] },
    ],
    4,
    16,
  );
}
