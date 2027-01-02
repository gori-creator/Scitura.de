/** „Steigung in Prozent“ und „Einholen“. */
import { drawImageDimmed, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { num } from '../../../sim-core/math';
import { arc, cards, dot, label, line, paper, split, tag, type Row, type View } from '../../../sim-core/math-view';
import { chaseTime, meeting, type DataId, type RampObject } from './views';

export type Pics = Partial<Record<DataId | RampObject, HTMLImageElement>>;

/** Foto mit den Rädern auf (0|0) des gedrehten Systems, Vorderkante bei x = 0. */
function rider(v: View, img: HTMLImageElement | undefined, x: number, y: number, w: number, angle = 0): void {
  const { g, th } = v;
  g.save();
  g.translate(x, y);
  g.rotate(-angle);
  if (img) {
    const h = (w * img.naturalHeight) / img.naturalWidth;
    drawImageDimmed(g, img, th.dark ? 0.86 : 1, -w, -h + 1, w, h);
  } else {
    g.fillStyle = th.series[0]!;
    roundRect(g, -w, -w * 0.4, w, w * 0.36, 6);
    g.fill();
  }
  g.restore();
}

/** Verkehrszeichen „Steigung“ mit Prozentangabe. */
function sign(v: View, cx: number, cy: number, r: number, text: string): void {
  const { g, th } = v;
  const tri = (k: number) => {
    g.beginPath();
    for (let i = 0; i < 3; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3;
      g.lineTo(cx + r * k * Math.cos(a), cy + r * k * Math.sin(a));
    }
    g.closePath();
  };
  g.save();
  g.lineJoin = 'round';
  tri(1);
  g.fillStyle = '#ffffff';
  g.fill();
  g.strokeStyle = '#c8102e';
  g.lineWidth = r * 0.2;
  g.stroke();
  g.fillStyle = '#111827';
  g.beginPath();
  g.moveTo(cx - r * 0.5, cy + r * 0.36);
  g.lineTo(cx + r * 0.5, cy + r * 0.36);
  g.lineTo(cx + r * 0.5, cy + r * 0.12);
  g.closePath();
  g.fill();
  g.font = `800 ${Math.round(r * (text.length > 4 ? 0.25 : text.length > 3 ? 0.32 : 0.36))}px ${th.font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, cx, cy - r * 0.06);
  g.restore();
}

/** Himmel mit Boden in einem abgerundeten Kasten. */
function sky(v: View, r: Rect): void {
  const { g, th } = v;
  const grad = g.createLinearGradient(0, r.y, 0, r.y + r.h);
  grad.addColorStop(0, th.dark ? '#152238' : '#bcdcf7');
  grad.addColorStop(1, th.dark ? '#24364f' : '#eef7fd');
  g.fillStyle = grad;
  g.fillRect(r.x, r.y, r.w, r.h);
}

export function drawRamp(v: View, W: number, H: number, s: { p: number; ob: RampObject; k: number; secret: boolean; pics: Pics }): void {
  const { g, th, say, lang } = v;
  const { scene, side, wide } = split(W, H, 0.64, 0.5);
  const box: Rect = { x: 8, y: 8, w: scene.w - 16, h: scene.h - 14 };
  const m = s.p / 100;
  const angle = Math.atan(m);
  const gold = th.series[3]!;
  const green = th.dark ? '#2c4c3c' : '#a5cf92';
  // 100 m waagerecht; bei steilen Rampen begrenzt die Höhe den Maßstab
  const cw = Math.min(box.w * 0.25, box.h * 0.36);
  const run = Math.min(box.w - 120, (box.h - 74 - cw * 0.62) / Math.max(m, 0.01));
  // Flache Rampen stehen höher im Bild, damit wenig Himmel leer bleibt
  const base = box.y + box.h - 46 - Math.max(0, box.h - 120 - run * m - cw) * 0.3;
  const x0 = box.x + Math.max(20, (box.w - run) / 2 - 30);
  const P = (k: number): [number, number] => [x0 + run * k, base - run * k * m];
  g.save();
  roundRect(g, box.x, box.y, box.w, box.h, 12);
  g.clip();
  sky(v, box);
  g.fillStyle = th.dark ? '#23405a' : '#9fc3b4';
  for (const [a, b, c] of [[0.2, 0.34, 0.3], [0.62, 0.42, 0.42], [0.98, 0.3, 0.26]] as const) {
    g.beginPath();
    g.ellipse(box.x + box.w * a, base, box.w * b, box.h * c * 0.55, 0, Math.PI, 0);
    g.fill();
  }
  // Hang: unten flach, oben läuft er eben weiter
  const [tx, ty] = P(1);
  g.beginPath();
  g.moveTo(box.x, base);
  g.lineTo(x0, base);
  g.lineTo(tx, ty);
  g.lineTo(box.x + box.w, ty);
  g.lineTo(box.x + box.w, box.y + box.h);
  g.lineTo(box.x, box.y + box.h);
  g.closePath();
  g.fillStyle = green;
  g.fill();
  g.beginPath();
  g.moveTo(box.x, base);
  g.lineTo(x0, base);
  g.lineTo(tx, ty);
  g.lineTo(box.x + box.w, ty);
  g.strokeStyle = th.dark ? '#4b5563' : '#6d7480';
  g.lineWidth = 7;
  g.lineJoin = 'round';
  g.stroke();
  g.restore();
  line(v, x0, base + 4, tx, base + 4, gold, 3);
  if (m > 0) line(v, tx, base + 4, tx, ty, th.series[1]!, 3);
  tag(v, '100 m', (x0 + tx) / 2, base + 22, box, { size: 14, color: gold });
  tag(v, s.secret ? '? m' : `${num(s.p, lang)} m`, tx + 9, (base + ty) / 2, box, { align: 'left', size: 15, color: th.series[1] });
  if (s.p >= 20) {
    arc(v, x0, base + 2, 42, 0, angle, th.text, 2);
    tag(v, 'α', x0 + 56 * Math.cos(angle / 2), base - 56 * Math.sin(angle / 2), box, { size: 15 });
  }
  const k = Math.min(1, Math.max(0, s.k));
  // Vorderkante des Fahrzeugs; unten steht es noch auf dem ebenen Stück
  const [px, py] = P(k);
  const w = s.ob === 'chair' ? cw * 0.72 : cw;
  const back = Math.hypot(px - x0, py - base);
  rider(v, s.pics[s.ob], px, py - 3, w, back >= w ? angle : angle * (back / w));
  sign(v, box.x + 46, box.y + 50, Math.min(40, box.w * 0.1), `${num(s.p, lang)}${lang === 'de' ? ' ' : ''}%`);
  const deg = (angle * 180) / Math.PI;
  const note =
    s.p === 0
      ? say('Eben: m = 0.', 'Level: m = 0.')
      : s.p <= 6
        ? say('So flach sollten Rampen für Rollstühle sein: höchstens 6 %.', 'Ramps for wheelchairs should be this gentle: 6% at most.')
        : s.p <= 15
          ? say('Für eine Rollstuhlrampe zu steil. So steil sind viele Bergstraßen.', 'Too steep for a wheelchair ramp. Many mountain roads are this steep.')
          : s.p <= 35
            ? say('Sehr steil: Die steilsten Straßen der Welt haben rund 35 %.', 'Very steep: the steepest streets in the world have about 35%.')
            : s.p < 100
              ? say('Steiler als jede normale Straße.', 'Steeper than any ordinary road.')
              : say('100 % heißt: genauso hoch wie weit. Das sind 45°, nicht senkrecht.', '100% means: as high as it is far. That is 45°, not vertical.');
  const rows: Row[] = [
    { text: say(`Auf 100 m nach rechts geht es ${s.secret ? '?' : num(s.p, lang)} m hoch.`, `For every 100 m to the right it goes up ${s.secret ? '?' : num(s.p, lang)} m.`) },
    { text: `m = ${s.secret ? '? : 100 = ?' : `${num(s.p, lang)} : 100 = ${num(m, lang)}`}`, bold: true, color: th.series[0] },
  ];
  const way = m > 0 ? 1 / m : 0;
  cards(v, side, [
    { title: say(`Was heißt ${num(s.p, lang)} %?`, `What does ${num(s.p, lang)}% mean?`), accent: th.series[0]!, rows },
    {
      title: say('Die Gerade dazu', 'The line for it'),
      accent: th.series[2]!,
      rows: [
        { text: `y = ${s.secret ? '? · x' : m === 0 ? '0' : m === 1 ? 'x' : `${num(m, lang)}x`}`, bold: true },
        { text: s.secret ? 'α = ?' : `tan α = m, α ${v.fmt.rel(deg, 1)} ${num(deg, lang, 1)}°` },
        ...(m > 0 ? [{ text: s.secret ? say('Wie weit ist es für 1 m Höhe?', 'How far is it for a height of 1 m?') : say(`Für 1 m Höhe: 1 : ${num(m, lang)} ${v.fmt.rel(way, 1)} ${num(way, lang, 1)} m nach rechts`, `For a height of 1 m: 1 : ${num(m, lang)} ${v.fmt.rel(way, 1)} ${num(way, lang, 1)} m to the right`), optional: !wide }] : []),
      ],
    },
    { title: say('Zum Einordnen', 'To compare'), accent: gold, rows: [{ text: note }] },
  ]);
}

export function drawChase(v: View, W: number, H: number, s: { v1: number; v2: number; d: number; k: number | null; secret: boolean; pics: Pics }): void {
  const { g, th, say, lang } = v;
  const { scene, side } = split(W, H, 0.64, 0.62);
  const box: Rect = { x: 8, y: 8, w: scene.w - 16, h: scene.h - 14 };
  const T = chaseTime(s.v1, s.v2, s.d);
  const meet = meeting(s.v1, s.v2, s.d);
  const moving = s.k !== null;
  // In Ruhe: Startaufstellung; nach der Fahrt bleibt der Graph vollständig
  const t = moving ? s.k! * T : 0;
  const far = Math.max(s.v1 * T + s.d, s.v2 * T);
  const bc = th.series[1]!;
  const cc = th.series[0]!;
  const gold = th.series[3]!;
  const road: Rect = { ...box, h: Math.min(150, box.h * 0.36) };
  const lw = Math.min(road.w * 0.17, road.h * 0.66);
  const X = (m: number) => road.x + lw + 12 + (m / far) * (road.w - lw - 26);
  g.save();
  roundRect(g, road.x, road.y, road.w, road.h, 12);
  g.clip();
  sky(v, road);
  const top = road.y + road.h * 0.42;
  g.fillStyle = th.dark ? '#2c4c3c' : '#a5cf92';
  g.fillRect(road.x, top - 10, road.w, road.h);
  g.fillStyle = th.dark ? '#3a414c' : '#6d7480';
  g.fillRect(road.x, top, road.w, road.h - (top - road.y) - 6);
  g.restore();
  const y1 = top + (road.h * 0.58 - 6) * 0.4;
  const y2 = road.y + road.h - 14;
  line(v, road.x + 6, (y1 + y2) / 2 + 2, road.x + road.w - 6, (y1 + y2) / 2 + 2, 'rgba(255,255,255,0.7)', 2, [12, 9]);
  line(v, X(0), top, X(0), road.y + road.h - 7, '#ffffff', 2);
  const s1 = s.d + s.v1 * t;
  const s2 = s.v2 * t;
  rider(v, s.pics.bike, X(s1), y1, lw * 0.78);
  rider(v, s.pics.car, X(s2), y2, lw);
  tag(v, moving ? `${num(t, lang, 0)} s` : say('Start', 'Start'), road.x + road.w - 10, road.y + 15, road, { align: 'right', size: 14 });
  const gy = road.y + road.h + 6;
  const p = paper(v, { x: box.x, y: gy, w: box.w, h: box.y + box.h - gy }, [-T * 0.09, T * 1.06], [-far * 0.15, far * 1.1], { xName: 't in s', yName: say('Weg in m', 'distance in m') });
  p.curve((x) => s.v1 * x + s.d, withAlpha(bc, moving ? 0.3 : 1), 3, 0, T);
  p.curve((x) => s.v2 * x, withAlpha(cc, moving ? 0.3 : 1), 3, 0, T);
  if (moving) {
    p.curve((x) => s.v1 * x + s.d, bc, 3.4, 0, t);
    p.curve((x) => s.v2 * x, cc, 3.4, 0, t);
    dot(v, p.X(t), p.Y(s1), 6, bc);
    dot(v, p.X(t), p.Y(s2), 6, cc);
  }
  const at = T * 0.93;
  const apart = Math.abs(s.v1 * at + s.d - s.v2 * at) * p.sy > 30;
  const up = s.v1 * at + s.d > s.v2 * at;
  if (apart) {
    label(v, say('Fahrrad', 'Bicycle'), p.X(T * 0.97), p.Y(s.v1 * at + s.d) + (up ? -14 : 16), 90, { size: 13, weight: 750, color: bc, align: 'right' });
    label(v, say('Auto', 'Car'), p.X(T * 0.9), p.Y(s.v2 * at) + (up ? 20 : -12), 90, { size: 13, weight: 750, color: cc, align: 'right' });
  }
  if (meet && meet.t > 0 && meet.t <= T && !s.secret) {
    line(v, p.X(meet.t), p.Y(0), p.X(meet.t), p.Y(meet.s), gold, 1.8, [5, 4]);
    line(v, p.X(0), p.Y(meet.s), p.X(meet.t), p.Y(meet.s), gold, 1.8, [5, 4]);
    dot(v, p.X(meet.t), p.Y(meet.s), 6.5, gold);
  }
  const k = num(s.v2 - s.v1, lang);
  const solve: Row[] = s.secret
    ? [{ text: say('Nach wie vielen Sekunden? Und wo?', 'After how many seconds? And where?'), bold: true }]
    : meet && meet.t > 0
      ? [
          { text: `${num(s.v2, lang)}x = ${num(s.v1, lang)}x + ${num(s.d, lang)}` },
          { text: `${k === '1' ? '' : k}x = ${num(s.d, lang)}` },
          { text: `x ${v.fmt.rel(meet.t, 1)} ${num(meet.t, lang, 1)} s, y ${v.fmt.rel(meet.s, 0)} ${num(meet.s, lang, 0)} m`, bold: true, color: gold },
        ]
      : [{ text: meet ? say('Beide starten an derselben Stelle.', 'Both start at the same place.') : s.v1 === s.v2 ? say('Gleiches Tempo: Die Geraden sind parallel. Der Abstand bleibt.', 'Same speed: the lines are parallel. The gap stays.') : say('Das Auto ist langsamer und holt das Fahrrad nie ein.', 'The car is slower and never catches up.'), bold: true }];
  cards(v, side, [
    { title: say('Zwei Geraden', 'Two lines'), accent: cc, rows: [{ text: say(`Fahrrad: y = ${num(s.v1, lang)}x${s.d ? ` + ${num(s.d, lang)}` : ''}`, `Bicycle: y = ${num(s.v1, lang)}x${s.d ? ` + ${num(s.d, lang)}` : ''}`), color: bc, bold: true }, { text: say(`Auto: y = ${num(s.v2, lang)}x`, `Car: y = ${num(s.v2, lang)}x`), color: cc, bold: true }, { text: say('Das Tempo ist die Steigung, der Vorsprung der y-Achsenabschnitt.', 'The speed is the slope, the head start is the y-intercept.'), muted: true }] },
    { title: say('Wann holt das Auto das Fahrrad ein?', 'When does the car catch up?'), accent: gold, rows: solve },
  ]);
}
