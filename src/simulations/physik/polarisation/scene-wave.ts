/** Ansicht „Querwelle oder Längswelle?“: Welle am drehbaren Spalt, Kurve und Vergleich. */
import { withAlpha, type Rect } from '../../../sim-core';
import { axes, curve, dot } from './chart';
import { arrow, below, foot, grid, layout, path, tag, text, title, type Message, type Tv, type View } from './common';
import { amplitudeFactor, malus, slitPass } from './model';
import { hashAngle } from './scene-pol';

const DEG = Math.PI / 180;

export interface WaveState {
  kind: 'quer' | 'unpol' | 'laengs';
  /** Spaltwinkel gegen die Senkrechte */
  angle: number;
  t: number;
  hidden: boolean;
}

export function waveMessage(tv: Tv, s: WaveState): Message {
  return { tone: s.kind === 'laengs' ? 'no' : 'info', text: tv.tr(s.kind === 'laengs' ? 'waveLong' : s.kind === 'unpol' ? 'waveUnpol' : 'waveQuer') };
}

export function waveSummary(tv: Tv, s: WaveState): string {
  return tv.tr('waveSum', { p: s.hidden ? '?' : tv.fmt.num(100 * slitPass(s.kind, s.angle), 0) });
}

/** Welle im Schrägbild: x Laufrichtung, y nach oben, z in die Tiefe (schräg nach links unten). */
function wave(v: View, r: Rect, s: WaveState): void {
  const g = v.g;
  const th = v.th;
  const cy = r.y + r.h * 0.5;
  const amp = Math.min(r.h * 0.3, 70);
  const x0 = r.x + 36;
  const x1 = r.x + r.w - 24;
  const slitX = x0 + (x1 - x0) * 0.5;
  const P = (x: number, y: number, z: number): [number, number] => [x - 0.42 * z, cy - y + 0.26 * z];
  const k = (2 * Math.PI) / Math.max(70, (x1 - x0) / 4.5);
  const om = 4;
  const col = th.series[0]!;
  g.save();
  g.strokeStyle = withAlpha(th.muted, 0.6);
  g.lineWidth = 1;
  g.setLineDash([4, 4]);
  g.beginPath();
  g.moveTo(x0 - 10, cy);
  g.lineTo(x1, cy);
  g.stroke();
  g.restore();
  arrow(v, x1 - 26, cy, x1 + 14, cy, th.muted, 1.5);

  const R = Math.min(r.h * 0.42, amp * 1.3);
  const ring: [number, number][] = [];
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * 2 * Math.PI;
    ring.push(P(slitX, R * Math.cos(a), R * Math.sin(a)));
  }
  const c = Math.cos(s.angle * DEG);
  const sn = Math.sin(s.angle * DEG);

  const sample = (x: number) => {
    const phase = Math.sin(k * x - om * s.t);
    if (s.kind === 'laengs') return null;
    const behind = x > slitX;
    const psi = behind ? s.angle * DEG : s.kind === 'unpol' ? hashAngle(Math.floor((x - (om * s.t) / k) / 40), 0) : 0;
    const factor = behind ? (s.kind === 'unpol' ? Math.SQRT1_2 : amplitudeFactor(s.angle) * Math.sign(c || 1)) : 1;
    const e = phase * factor * amp;
    return P(x, e * Math.cos(psi), e * Math.sin(psi));
  };
  const draw = (from: number, to: number) => {
    if (s.kind === 'laengs') {
      // Verdichtungen und Verdünnungen in Laufrichtung, hinter dem Spalt unverändert
      for (let x = from; x <= to; x += 6) {
        const d = Math.sin(k * x - om * s.t);
        const xx = x + d * 8;
        g.strokeStyle = withAlpha(col, 0.35 + 0.45 * (d + 1) * 0.5);
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(xx, cy - amp * 0.65);
        g.lineTo(xx, cy + amp * 0.65);
        g.stroke();
      }
      return;
    }
    for (let x = from; x <= to; x += 9) {
      const tip = sample(x)!;
      g.strokeStyle = withAlpha(col, x < slitX ? 0.75 : 0.95);
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x, cy);
      g.lineTo(tip[0], tip[1]);
      g.stroke();
      g.beginPath();
      g.arc(tip[0], tip[1], 2.2, 0, Math.PI * 2);
      g.fillStyle = col;
      g.fill();
    }
  };
  draw(x0, slitX - 6);
  // Blende mit Spalt
  path(v, ring, th.text, 2);
  path(v, [P(slitX, -c * R, -sn * R), P(slitX, c * R, sn * R)], th.series[2]!, 6);
  draw(slitX + 8, x1 - 20);

  tag(v, `${v.tr('slit')} ${v.fmt.num(s.angle, 0)}°`, slitX, r.y + 12, th.series[2]!);
  text(v, v.tr('travel'), x1 + 14, cy + amp + 24, { size: 12, color: th.muted, align: 'right' });
}

export function drawWave(v: View, r: Rect, s: WaveState): void {
  title(v, v.tr(s.kind === 'laengs' ? 'waveTitleL' : 'waveTitleQ'), r.w);
  const L = layout(v, r, 0, v.compact ? { a: 0.27, b: 0.22 } : { a: 0.31, b: 0.26 });
  wave(v, L.a, s);
  const cQ = v.th.series[1]!;
  const cU = v.th.series[4]!;
  const cL = v.th.series[2]!;
  const a = axes(
    v,
    L.b,
    { min: 0, max: 180, label: v.tr('axisSlit'), ticks: [0, 45, 90, 135, 180] },
    { min: 0, max: 1.1, label: v.tr('axisPass'), ticks: [0, 0.5, 1] },
    [
      { label: v.tr('wShortQ'), color: cQ },
      { label: v.tr('wShortU'), color: cU, dash: true },
      { label: v.tr('wShortL'), color: cL },
    ],
  );
  if (!s.hidden) {
    curve(v, a, (u) => malus(u), 0, 180, cQ, s.kind === 'quer' ? 3 : 1.8);
    curve(v, a, () => 0.5, 0, 180, cU, s.kind === 'unpol' ? 3 : 1.8, [6, 4]);
    curve(v, a, () => 1, 0, 180, cL, s.kind === 'laengs' ? 3 : 1.8);
    dot(v, a.X(s.angle), a.Y(slitPass(s.kind, s.angle)), s.kind === 'quer' ? cQ : s.kind === 'unpol' ? cU : cL);
  }
  const pc = (x: number) => (s.hidden ? '?' : `${v.fmt.num(100 * x, 0)}\u00A0%`);
  const used = grid(v, L.t, [v.tr('colWave'), v.tr('colI'), v.tr('colE')], [
    { active: s.kind === 'quer', cells: [v.tr('wQuer'), pc(malus(s.angle)), pc(amplitudeFactor(s.angle))] },
    { active: s.kind === 'unpol', cells: [v.tr('wUnpol'), pc(0.5), '–'] },
    { active: s.kind === 'laengs', cells: [v.tr('wLong'), pc(1), pc(1)] },
  ]);
  foot(v, below(v, L, used), waveMessage(v, s), s.kind === 'laengs' ? ['speaker', 'fork'] : ['rope', 'antenna', 'radio']);
}
