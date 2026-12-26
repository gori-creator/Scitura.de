/** Ansicht „Heißluftballon“: warme Luft ist leichter, die Tragkraft über der Innentemperatur. */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { fx, layout, nf, say, segment, text, values, type View } from './common';
import { axes, curve, point } from './graph';
import { airDensity, balloonLift } from './physics';
import { footer, picture } from './tiles';

export interface BalloonState {
  vol: number;
  out: number;
  inside: number;
  load: number;
  /** Animationszeit (s). */
  time: number;
}

export function drawBalloon(v: View, r: Rect, s: BalloonState): void {
  const L = layout(v, r, 0, { a: 0.34, b: 0.27, t: 0.17 });
  const lift = balloonLift(s.vol, s.out, s.inside);
  const net = lift - s.load;
  drawScene(v, L.a, s, net);

  const max = Math.max(balloonLift(s.vol, s.out, 120), s.load) * 1.15;
  const ax = axes(v, L.b, { xMin: 15, xMax: 120, yMin: Math.min(0, balloonLift(s.vol, s.out, 15)), yMax: max, xLabel: say(v, 'Innentemperatur in °C', 'temperature inside in °C'), yLabel: say(v, 'Tragkraft in kg', 'lift in kg'), yDigits: 0 });
  segment(v, ax.plot.x, ax.Y(s.load), ax.plot.x + ax.plot.w, ax.Y(s.load), v.th.series[1]!, 2, [6, 5]);
  curve(v, ax, (t) => balloonLift(s.vol, s.out, t), 15, 120, v.th.series[2]!);
  text(v, say(v, 'gestrichelt: Last', 'dashed: load'), ax.plot.x + ax.plot.w - 4, ax.plot.y + 12, { size: 12, color: v.th.series[1]!, align: 'right' });
  point(v, ax, s.inside, lift, v.th.series[2]!);

  values(v, L.t, [
    { label: say(v, `Luftdichte außen (${nf(v, s.out)} °C)`, `air density outside (${nf(v, s.out)} °C)`), value: `${fx(v, airDensity(s.out), 3)}\u00a0kg/m³` },
    { label: say(v, `Luftdichte innen (${nf(v, s.inside)} °C)`, `air density inside (${nf(v, s.inside)} °C)`), value: `${fx(v, airDensity(s.inside), 3)}\u00a0kg/m³` },
    { label: say(v, `Tragkraft bei ${nf(v, s.vol)} m³`, `lift with ${nf(v, s.vol)} m³`), value: `${v.hidden ? '?' : fx(v, lift, 0)}\u00a0kg`, strong: true },
    { label: say(v, 'zu tragen (Hülle, Korb, Personen)', 'to be carried (envelope, basket, people)'), value: `${nf(v, s.load)}\u00a0kg` },
  ]);
  footer(
    v,
    L.foot,
    v.hidden
      ? { text: say(v, 'Steigt der Ballon? Vergleiche die Dichten.', 'Does the balloon rise? Compare the densities.'), tone: 'info' }
      : net > 0
        ? { text: say(v, 'Der Ballon steigt: Die warme Luft innen ist leichter als die kalte Luft, die er verdrängt. Trockene Luft, Normaldruck.', 'The balloon rises: the warm air inside is lighter than the cool air it displaces. Dry air, standard pressure.'), tone: 'ok' }
        : { text: say(v, 'Der Ballon bleibt am Boden: Der Unterschied der Luftdichten reicht für diese Last nicht.', 'The balloon stays on the ground: the difference in density is not enough for this load.'), tone: 'no' },
    ['rubber', 'balloon'],
  );
}

function drawScene(v: View, r: Rect, s: BalloonState, net: number): void {
  const g = v.g;
  const th = v.th;
  const ground = r.y + r.h - 14;
  const rise = net > 0 ? Math.min(1, s.time * (0.1 + Math.min(net, 400) / 1000)) : 0;
  const bh = Math.min(r.h * 0.5, 190);
  const bw = bh * 0.8;
  const cx = r.x + r.w / 2;
  const basket = 40;
  const by = ground - basket - bh / 2 - rise * Math.max(0, ground - basket - bh - (r.y + 34));
  const sky = v.image('sky');
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.clip();
  if (sky) {
    const k = Math.max(r.w / sky.naturalWidth, r.h / sky.naturalHeight);
    g.drawImage(sky, r.x + (r.w - sky.naturalWidth * k) / 2, r.y + r.h - sky.naturalHeight * k, sky.naturalWidth * k, sky.naturalHeight * k);
    if (th.dark) {
      g.fillStyle = withAlpha(th.bg, 0.45);
      g.fillRect(r.x, r.y, r.w, r.h);
    }
  } else {
    g.fillStyle = withAlpha(th.series[0]!, 0.12);
    g.fillRect(r.x, r.y, r.w, r.h);
    g.fillStyle = withAlpha(th.series[2]!, 0.3);
    g.fillRect(r.x, ground, r.w, 14);
  }
  g.restore();
  const box: Rect = { x: cx - bw / 2 - 8, y: by - bh / 2, w: bw + 16, h: bh + basket };
  const balloon = v.image('balloon');
  if (balloon) drawImageFit(g, balloon, box);
  else picture(v, box, 'balloon');
  // Schild oben links
  const label = v.hidden ? say(v, 'Steigt er?', 'Does it rise?') : net > 0 ? say(v, 'Er steigt.', 'It rises.') : say(v, 'Er bleibt am Boden.', 'It stays down.');
  g.fillStyle = withAlpha(th.bg, 0.9);
  roundRect(g, r.x + 8, r.y + 8, 150, 46, 8);
  g.fill();
  text(v, label, r.x + 16, r.y + 26, { size: 13, weight: 700 });
  text(v, say(v, `innen ${nf(v, s.inside)} °C`, `inside ${nf(v, s.inside)} °C`), r.x + 16, r.y + 46, { size: 13, color: th.muted });
}
