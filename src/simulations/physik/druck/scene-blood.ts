/** Ansicht „Blutdruck im Körper“: Blutsäule über und unter dem Herzen. */
import { drawPerson, drawPersonPhoto, withAlpha, type Rect } from '../../../sim-core';
import { BLOOD_RHO, BODY_POINTS, bloodPressureAt, G, MMHG } from './model';
import { banner, box, chips, dot, layout, nf, say, segment, tag, values, type View } from './common';
import { hbars } from './graph';
import { photos, picture } from './tiles';

export interface BloodState {
  bsys: number;
  bmh: number;
  lying: boolean;
  t: number;
}

function scene(v: View, r: Rect, s: BloodState): void {
  const g = v.g;
  const th = v.th;
  box(v, r);
  const cx = r.x + r.w * 0.36;
  const pxPerM = Math.min((r.h - 20) / 1.9, s.lying ? (r.w - 20) / 1.8 : Infinity);
  const heartY = s.lying ? r.y + r.h / 2 : r.y + 10 + 0.56 * pxPerM;
  const Y = (m: number) => heartY - m * pxPerM;
  const centre = s.lying ? r.x + r.w * 0.5 : cx;
  g.save();
  if (s.lying) {
    g.translate(centre, heartY);
    g.rotate(-Math.PI / 2);
    g.translate(-centre, -heartY);
  }
  const armUp = s.bmh > 20 && !s.lying;
  const body = v.image(armUp ? 'bodyArm' : 'body');
  const shot = armUp ? { top: 118, bottom: 997, hx: 266, hy: 345 } : { top: 25, bottom: 998, hx: 268, hy: 275 };
  let heart: [number, number] = [centre + 0.04 * pxPerM, heartY];
  let armAt: ((m: number) => [number, number]) | null = null;
  if (body) {
    const bh = 1.75 * pxPerM;
    const scale = bh / (shot.bottom - shot.top);
    const map = drawPersonPhoto(g, body, { x: centre, footY: heartY + (shot.bottom - shot.hy) * scale, h: bh, top: shot.top, bottom: shot.bottom, footX: 256, dpr: v.dpr, veil: th.dark ? withAlpha(th.bg, 0.25) : undefined });
    heart = map(shot.hx, shot.hy);
    if (armUp)
      armAt = (m) => {
        const iy = shot.hy - (m * pxPerM) / scale;
        return map(iy < 200 ? 155 : 155 + (iy - 200) * 0.2, iy);
      };
  } else drawPerson(g, th, centre, Y(-1.28), 1.75 * pxPerM, { shirt: th.series[0]! });
  g.strokeStyle = withAlpha(th.series[1]!, 0.85);
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(heart[0], heart[1], 12 + Math.sin(s.t * 7) * 1.5, 0, Math.PI * 2);
  g.stroke();
  g.restore();
  if (s.lying) {
    tag(v, say(v, 'Kopf, Herz und Füße auf gleicher Höhe', 'head, heart and feet at the same level'), r.x + r.w / 2, r.y + 16, r.x + 2, r.x + r.w - 2);
    return;
  }
  const my = Y(s.bmh / 100);
  segment(v, centre - 0.3 * pxPerM, my, centre + 0.42 * pxPerM, my, th.series[3]!, 2, [4, 4]);
  const at = armAt ? armAt(s.bmh / 100) : ([centre + 0.42 * pxPerM, my] as [number, number]);
  dot(v, at[0], at[1], th.series[3]!, 6);
  tag(v, say(v, 'Herz', 'heart'), centre - 0.42 * pxPerM, heartY, r.x + 2, r.x + r.w, th.series[1]!);
  const mx = centre + 0.42 * pxPerM + 8;
  if (r.x + r.w - mx > 110) picture(v, { x: mx, y: my - 54 < r.y + 2 ? my + 18 : my - 54, w: 56, h: 40 }, 'cuff');
  tag(v, `${v.hidden ? '?' : nf(v, bloodPressureAt(s.bsys, -s.bmh / 100))}\u00a0mmHg`, mx + 46, Math.max(r.y + 14, my), mx, r.x + r.w - 2, th.series[3]!);
}

const rowsOf = (v: View, s: BloodState): [string, number][] => [
  [say(v, 'Kopf (45\u00a0cm über dem Herzen)', 'head (45\u00a0cm above the heart)'), s.lying ? 0 : BODY_POINTS.head],
  [say(v, 'Herz', 'heart'), 0],
  [say(v, 'Füße (128\u00a0cm darunter)', 'feet (128\u00a0cm below)'), s.lying ? 0 : BODY_POINTS.feet],
  [say(v, 'Messstelle', 'measuring point'), s.lying ? 0 : s.bmh / 100],
];

function chart(v: View, r: Rect, s: BloodState): void {
  const th = v.th;
  box(v, r);
  const colors = [th.series[0]!, th.series[1]!, th.series[0]!, th.series[3]!];
  const bars = rowsOf(v, s).map(([label, m], i) => {
    const p = bloodPressureAt(s.bsys, -m);
    return { label, value: v.hidden ? 0 : p, text: `${v.hidden ? '?' : nf(v, p)}\u00a0mmHg`, color: withAlpha(colors[i]!, 0.8) };
  });
  hbars(v, { x: r.x + 10, y: r.y + 10, w: r.w - 20, h: r.h - 14 }, bars, (x) => x / 280, 56);
}

export function drawBlood(v: View, rect: Rect, s: BloodState): void {
  chips(v, rect.x + 8, rect.y + 6, rect.w - 16, [
    { id: 'bliegt-0', label: say(v, 'stehen', 'standing'), active: !s.lying },
    { id: 'bliegt-1', label: say(v, 'liegen', 'lying'), active: s.lying },
  ]);
  const l = layout(v, rect, 38, { a: 0.37, b: 0.28, t: 0.14 });
  scene(v, l.a, s);
  chart(v, l.b, s);
  const feet = bloodPressureAt(s.bsys, s.lying ? 0 : -BODY_POINTS.feet);
  const q = (x: string) => (v.hidden ? '?' : x);
  values(v, l.t, [
    { label: say(v, 'Druck am Herzen', 'pressure at the heart'), value: `${nf(v, s.bsys)}\u00a0mmHg`, strong: true },
    { label: say(v, 'Blutsäule bis zu den Füßen ρ · g · h', 'blood column to the feet ρ · g · h'), value: s.lying ? '0\u00a0mmHg' : `${q(nf(v, (BLOOD_RHO * G * -BODY_POINTS.feet) / MMHG))}\u00a0mmHg` },
    { label: say(v, 'Druck an den Füßen', 'pressure at the feet'), value: `${q(nf(v, feet))}\u00a0mmHg` },
  ]);
  const msg = banner(v, l.foot.x, l.foot.y, l.foot.w, {
    tone: 'info',
    text: say(
      v,
      'Blutdruck wird als Überdruck gegenüber der Luft gemessen, am Oberarm auf Herzhöhe. Vereinfachtes Modell ohne Strömung und Gefäßwände.',
      'Blood pressure is measured as pressure above the surrounding air, at the upper arm at heart level. Simplified model without flow and vessel walls.',
    ),
  });
  photos(v, { x: l.foot.x, y: l.foot.y + msg + 5, w: l.foot.w, h: l.foot.h - msg - 5 }, ['cuff', 'drip']);
}
