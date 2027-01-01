/** Bremsweg: halbes und ganzes Tempo nebeneinander, darunter die Parabel. */
import { drawImageDimmed, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { num } from '../../../sim-core/math';
import { cards, dot, label, line, paper, split, tag, type View } from '../../../sim-core/math-view';
import { carPosition, ruleOfThumb, stopping, type Ground } from './views';

/** Auto mit der Stoßstange bei x. */
export function carAt(v: View, img: HTMLImageElement | undefined, x: number, y: number, w: number): void {
  const g = v.g;
  if (img) {
    const h = (w * img.naturalHeight) / img.naturalWidth;
    drawImageDimmed(g, img, v.th.dark ? 0.86 : 1, x - w, y - h, w, h);
    return;
  }
  g.save();
  g.fillStyle = v.th.series[0]!;
  roundRect(g, x - w, y - w * 0.38, w, w * 0.28, 5);
  g.fill();
  g.fillStyle = v.th.text;
  for (const k of [0.2, 0.78]) {
    g.beginPath();
    g.arc(x - w * k, y - w * 0.1, w * 0.1, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** Eine Fahrspur mit Reaktionsweg (grau) und Bremsweg (farbig). */
export function lane(v: View, r: Rect, o: { title: string; react: number; brake: number; at: number; far: number; cw: number; car?: HTMLImageElement; ground: Ground; secret?: boolean; hideReact?: boolean }): void {
  const { g, th, lang } = v;
  const dark = th.dark;
  const y = r.y + r.h - 34;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.clip();
  const sky = g.createLinearGradient(0, r.y, 0, y);
  sky.addColorStop(0, dark ? '#152238' : '#bcdcf7');
  sky.addColorStop(1, dark ? '#24364f' : '#eef7fd');
  g.fillStyle = sky;
  g.fillRect(r.x, r.y, r.w, r.h);
  g.fillStyle = dark ? (o.ground === 'snow' ? '#8fa0b2' : '#2c4c3c') : o.ground === 'snow' ? '#f6f9fc' : '#a5cf92';
  g.fillRect(r.x, y - 22, r.w, r.h);
  g.fillStyle = o.ground === 'snow' ? (dark ? '#67788a' : '#c9d5e0') : o.ground === 'wet' ? (dark ? '#2b3644' : '#4f5d6f') : dark ? '#3a414c' : '#6d7480';
  g.fillRect(r.x, y - 10, r.w, 60);
  g.restore();
  const x0 = r.x + o.cw + 12;
  const X = (m: number) => x0 + (m / o.far) * (r.x + r.w - 14 - x0);
  line(v, x0, y - 10, x0, y + 24, '#ffffff', 2, [5, 4]);
  const bar = (a: number, b: number, color: string, text: string) => {
    g.fillStyle = color;
    g.fillRect(X(a), y + 6, Math.max(1, X(b) - X(a)), 14);
    if (X(b) - X(a) > 34) label(v, text, (X(a) + X(b)) / 2, y + 13.5, X(b) - X(a) - 4, { size: 12.5, weight: 750, align: 'center', color: '#ffffff' });
  };
  const now = Math.min(o.at, o.react + o.brake);
  const m = (k: number) => `${num(k, lang, 0)} m`;
  if (!o.hideReact) bar(0, Math.min(now, o.react), '#4b5563', o.secret ? '?' : m(o.react));
  if (now > o.react) bar(o.react, now, '#c2410c', o.secret ? '?' : m(o.brake));
  carAt(v, o.car, X(now), y + 3, o.cw);
  tag(v, o.title, r.x + 8, r.y + 15, r, { align: 'left', size: 14, weight: 750 });
}

export function drawBrake(v: View, W: number, H: number, s: { v: number; ground: Ground; t: number; secret: boolean; car?: HTMLImageElement }): void {
  const { th, say, lang, fmt } = v;
  const { scene, side, wide } = split(W, H, 0.62, 0.57);
  const full = stopping(s.v, s.ground);
  const half = stopping(s.v / 2, s.ground);
  const far = (full.react + full.brake) * 1.04;
  const box = { x: scene.x + 8, y: scene.y + 8, w: scene.w - 16, h: scene.h - 14 };
  const lh = Math.min(118, (box.h - 12) * 0.29);
  const cw = Math.min(lh * 1.05, box.w * 0.24);
  [s.v / 2, s.v].forEach((u, i) => {
    const st = i ? full : half;
    lane(v, { x: box.x, y: box.y + i * (lh + 6), w: box.w, h: lh }, { title: `${num(u, lang)} km/h`, react: st.react, brake: st.brake, at: s.t >= 1 ? Infinity : carPosition(u, s.ground, s.t * full.time), far, cw, car: s.car, ground: s.ground, secret: s.secret });
  });
  const gy = box.y + 2 * (lh + 6) + 2;
  const vMax = Math.max(60, s.v * 1.15);
  const br = (u: number) => stopping(u, s.ground).brake;
  const p = paper(v, { x: box.x + 2, y: gy, w: box.w - 4, h: box.y + box.h - gy }, [-vMax * 0.09, vMax], [-br(vMax) * 0.17, br(vMax) * 1.08], { xName: 'km/h', yName: say('Bremsweg in m', 'braking distance in m') });
  const c = th.series[1]!;
  p.curve(br, c, 3.5, 0);
  for (const u of [s.v / 2, s.v]) {
    line(v, p.X(u), p.Y(0), p.X(u), p.Y(br(u)), withAlpha(c, 0.7), 1.8, [5, 4]);
    dot(v, p.X(u), p.Y(br(u)), 6, c);
    tag(v, s.secret ? '? m' : `${num(br(u), lang, 0)} m`, p.X(u) - 10, p.Y(br(u)) - 12, p.r, { align: 'right', size: 14, color: c });
  }
  const m = (x: number) => (s.secret ? '= ? m' : `${fmt.rel(x, 1)} ${num(x, lang, 1)} m`);
  const dot1 = lang === 'en' ? '×' : '·';
  cards(v, side, [
    {
      title: say(`Anhalten aus ${num(s.v, lang)} km/h`, `Stopping from ${num(s.v, lang)} km/h`),
      accent: th.series[0]!,
      rows: [
        { text: say(`Reaktionsweg (1 s) ${m(full.react)}`, `Reaction distance (1 s) ${m(full.react)}`) },
        { text: say(`Bremsweg ${m(full.brake)}`, `Braking distance ${m(full.brake)}`), color: c },
        { text: say(`Anhalteweg ${m(full.react + full.brake)}`, `Stopping distance ${m(full.react + full.brake)}`), bold: true },
      ],
    },
    {
      title: say('Doppeltes Tempo', 'Twice the speed'),
      accent: c,
      rows: [{ text: s.secret ? say('Wievielmal so lang ist der Bremsweg?', 'How many times as long is the braking distance?') : say(`Der Bremsweg wird viermal so lang: 2² = 4. Der Reaktionsweg wird nur doppelt so lang.`, `The braking distance becomes four times as long: 2² = 4. The reaction distance only doubles.`) }],
    },
    {
      title: say('Faustformel der Fahrschule', 'Rule of thumb'),
      accent: th.muted,
      rows: [{ text: `(${num(s.v, lang)} : 10) ${dot1} (${num(s.v, lang)} : 10) = ${s.secret ? '?' : num(ruleOfThumb(s.v), lang, 2)} m`.replace(/ : /g, lang === 'en' ? ' ÷ ' : ' : ') }, ...(wide ? [{ text: say('Sie rechnet vorsichtig und gilt für die normale Bremsung.', 'It is cautious and applies to normal braking.'), muted: true }] : [])],
    },
  ]);
}
