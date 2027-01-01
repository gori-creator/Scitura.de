/** Wann holt das Auto das Fahrrad ein? Straße oben, Weg-Zeit-Graph darunter. */
import { drawImageDimmed, type Rect } from '../../../sim-core';
import { fracText, isExactDecimal, value } from './model';
import { bikeAt, carAt, meeting, tripSpan, type Trip } from './steps';
import { cards, dot, line, paper, split, tag, type Card, type View } from './ui';

export interface RideImages {
  bike?: HTMLImageElement;
  car?: HTMLImageElement;
}

/** Fahrzeug mit den Rädern auf der Linie y; `left` dreht es um. */
export function vehicle(v: View, img: HTMLImageElement | undefined, x: number, y: number, w: number, color: string, left = false): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  if (left) g.scale(-1, 1);
  if (img) {
    const h = (w * img.naturalHeight) / img.naturalWidth;
    drawImageDimmed(g, img, v.th.dark ? 0.86 : 1, -w / 2, -h, w, h);
  } else {
    g.fillStyle = color;
    g.beginPath();
    g.roundRect(-w / 2, -w * 0.34, w, w * 0.24, 5);
    g.fill();
    g.fillStyle = v.th.text;
    for (const sx of [-0.3, 0.3]) {
      g.beginPath();
      g.arc(sx * w, -w * 0.1, w * 0.1, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
}

/** Straße mit Himmel und Wiese; gibt die Höhe der Fahrbahnmitte zurück. */
export function road(v: View, r: Rect): number {
  const { g, th } = v;
  const dark = th.dark;
  const base = r.y + r.h - Math.min(38, r.h * 0.34);
  g.save();
  g.beginPath();
  g.roundRect(r.x, r.y, r.w, r.h, 12);
  g.clip();
  const sky = g.createLinearGradient(0, r.y, 0, base);
  sky.addColorStop(0, dark ? '#152238' : '#bcdcf7');
  sky.addColorStop(1, dark ? '#24364f' : '#eef7fd');
  g.fillStyle = sky;
  g.fillRect(r.x, r.y, r.w, r.h);
  g.fillStyle = dark ? '#2c4c3c' : '#a5cf92';
  g.beginPath();
  g.moveTo(r.x, r.y + r.h);
  for (let px = 0; px <= r.w; px += 8) g.lineTo(r.x + px, base - 12 - r.h * 0.07 * (1 + Math.sin(px / 70)));
  g.lineTo(r.x + r.w, r.y + r.h);
  g.fill();
  g.fillStyle = dark ? '#3a414c' : '#6d7480';
  g.fillRect(r.x, base - 10, r.w, 16);
  g.restore();
  line(v, r.x + 8, base - 2, r.x + r.w - 8, base - 2, '#f4f4f0', 1.5, [12, 10]);
  return base;
}

export function drawMeet(v: View, W: number, H: number, s: { trip: Trip; min: number; secret: boolean; images: RideImages }): void {
  const { th, say, fmt, lang } = v;
  const { scene, side, wide } = split(W, H, 0.62, 0.64);
  const t = s.trip;
  const span = tripSpan(t);
  const h = Math.min(span, s.min / 60);
  const m = meeting(t);
  const far = t.toward ? t.gap : Math.max(bikeAt(t, span), carAt(t, span));
  const cb = th.series[2]!;
  const cc = th.series[1]!;
  const box = { x: scene.x + 8, y: scene.y + 8, w: scene.w - 16, h: scene.h - 12 };
  const roadR = { ...box, h: Math.round(Math.min(130, box.h * (wide ? 0.32 : 0.34))) };
  const y = road(v, roadR);
  const pad = 42;
  const X = (km: number) => roadR.x + pad + (km / far) * (roadR.w - 2 * pad);
  const tick = [1, 2, 5, 10, 20, 50, 100].find((q) => far / q <= (wide ? 8 : 5)) ?? 200;
  for (let km = 0; km <= far + 1e-9; km += tick) {
    line(v, X(km), y + 7, X(km), y + 12, '#ffffff', 2);
    tag(v, `${fmt.num(km)} km`, X(km), y + 21, roadR, { size: 11.5, weight: 600 });
  }
  const bw = Math.min(62, roadR.h * 0.6);
  vehicle(v, s.images.bike, X(bikeAt(t, h)), y - 5, bw, cb);
  vehicle(v, s.images.car, X(carAt(t, h)), y + 4, bw * 1.5, cc, t.toward);

  const graph = { x: box.x, y: roadR.y + roadR.h + 8, w: box.w, h: box.h - roadR.h - 8 };
  const p = paper(v, graph, [-span * 0.1, span * 1.06], [-far * 0.14, far * 1.12], { xName: say('Zeit x in h', 'time x in h'), yName: say('Ort y in km', 'position y in km') });
  const fb = (x: number) => bikeAt(t, x);
  const fc = (x: number) => carAt(t, x);
  p.curve(fb, cb, 3.5, 0);
  p.curve(fc, cc, 3.5, 0);
  p.clip(() => line(v, p.X(h), p.Y(0), p.X(h), p.Y(Math.max(fb(h), fc(h))), th.muted, 1.5, [4, 4]));
  if (m && !s.secret) {
    const mx = value(m.h);
    const my = value(m.km);
    const gold = th.series[3]!;
    line(v, p.X(mx), p.Y(my), p.X(mx), p.Y(0), gold, 2, [5, 4]);
    line(v, p.X(mx), p.Y(my), p.X(0), p.Y(my), gold, 2, [5, 4]);
    dot(v, p.X(mx), p.Y(my), 7, gold);
    tag(v, say('Treffpunkt S', 'Meeting point S'), p.X(mx) + (t.toward ? 0 : -12), p.Y(my) - 18, p.r, { align: t.toward ? 'center' : 'right', color: gold, size: 14 });
  }
  dot(v, p.X(h), p.Y(fb(h)), 6, cb);
  dot(v, p.X(h), p.Y(fc(h)), 6, cc);

  const n = (x: number) => fmt.num(x, 2);
  const bikeTerm = t.toward ? `${n(t.bike)}x` : `${n(t.bike)}x + ${n(t.gap)}`;
  const carTerm = t.toward ? `−${n(t.car)}x + ${n(t.gap)}` : `${n(t.car)}x`;
  const list: Card[] = [
    {
      title: say('Zwei Geraden', 'Two lines'),
      accent: cb,
      rows: [
        { text: `${say('Fahrrad', 'Bike')}: y = ${bikeTerm}`, bold: true, color: cb },
        { text: `${say('Auto', 'Car')}: y = ${carTerm}`, bold: true, color: cc },
        { text: say('Steigung: Geschwindigkeit in km/h. y-Achsenabschnitt: Ort beim Start.', 'Slope: speed in km/h. y-intercept: position at the start.'), muted: true, optional: true },
      ],
    },
  ];
  if (!m) list.push({ title: say('Kein Treffpunkt', 'No meeting point'), accent: th.series[3]!, rows: [{ text: say('Das Auto ist nicht schneller. Der Abstand wird nicht kleiner.', 'The car is not faster. The gap does not shrink.') }] });
  else if (s.secret) list.push({ title: say('Wann treffen sie sich?', 'When do they meet?'), accent: th.series[3]!, rows: [{ text: `${carTerm} = ${bikeTerm}`, bold: true }, { text: 'x = ?, y = ?', big: true }] });
  else {
    const min = value(m.h) * 60;
    const xt = `${fracText(m.h, lang)} h`;
    const k = t.toward ? t.bike + t.car : t.car - t.bike;
    const yt = isExactDecimal(m.km) ? `= ${fracText(m.km, lang)}` : `≈ ${fmt.num(value(m.km), 1)}`;
    list.push({
      title: say('Gleichsetzen', 'Equate'),
      accent: th.series[3]!,
      rows: [
        { text: t.toward ? `${bikeTerm} = ${carTerm}` : `${carTerm} = ${bikeTerm}` },
        { text: `${n(k)}x = ${n(t.gap)}` },
        { text: `x = ${xt} ${fmt.rel(min, 0)} ${fmt.num(min, 0)} min`, bold: true, color: th.series[3]! },
        { text: `y ${yt} km`, bold: true, color: th.series[3]! },
      ],
    });
  }
  const b = fb(h);
  const c = fc(h);
  const apart = Math.abs(b - c);
  // Am Handy steht das unter dem Bild
  if (wide)
    list.push({
    title: say(`Jetzt: nach ${fmt.num(h * 60, 0)} min`, `Now: after ${fmt.num(h * 60, 0)} min`),
    accent: th.muted,
    rows: [
      { text: say(`Fahrrad bei ${fmt.num(b, 1)} km, Auto bei ${fmt.num(c, 1)} km`, `bike at ${fmt.num(b, 1)} km, car at ${fmt.num(c, 1)} km`) },
      { text: say(`Abstand ${fmt.num(apart, 1)} km`, `distance ${fmt.num(apart, 1)} km`), muted: true, optional: true },
    ],
  });
  cards(v, side, list);
}
