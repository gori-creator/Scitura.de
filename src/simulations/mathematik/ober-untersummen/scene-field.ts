/** „Weg aus dem Tacho“ und „Fläche eines Sees“. */
import { drawImageDimmed, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { num } from '../../../sim-core/math';
import { cards, dot, head, line, paper, split, tag, type View } from '../../../sim-core/math-view';
import { breadth, DRIVE_TIME, estimate, LAKE, LAKE_AREA, measureLake, north, readings, south, speed, way, type DriveId, type DriveKind, type LakeKind } from './views';

export interface Pics {
  car?: HTMLImageElement;
  grass?: HTMLImageElement;
}

/** Straße mit Auto; `marks` sind Stellen in Anteilen der Strecke. */
export function road(v: View, r: Rect, at: number, car: HTMLImageElement | undefined): { X: (k: number) => number; y: number } {
  const { g, th } = v;
  const dark = th.dark;
  const y = r.y + r.h - 30;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.clip();
  const sky = g.createLinearGradient(0, r.y, 0, y);
  sky.addColorStop(0, dark ? '#152238' : '#bcdcf7');
  sky.addColorStop(1, dark ? '#24364f' : '#eef7fd');
  g.fillStyle = sky;
  g.fillRect(r.x, r.y, r.w, r.h);
  g.fillStyle = dark ? '#2c4c3c' : '#a5cf92';
  g.fillRect(r.x, y - 16, r.w, r.h);
  g.fillStyle = dark ? '#3a414c' : '#6d7480';
  g.fillRect(r.x, y - 8, r.w, 60);
  g.restore();
  const cw = Math.min(r.h * 0.95, r.w * 0.2);
  const X = (k: number) => r.x + cw + 10 + k * (r.w - cw - 24);
  const x = X(at);
  if (car) {
    const h = (cw * car.naturalHeight) / car.naturalWidth;
    drawImageDimmed(g, car, dark ? 0.86 : 1, x - cw, y + 4 - h, cw, h);
  } else {
    g.fillStyle = th.series[0]!;
    roundRect(g, x - cw, y - cw * 0.3, cw, cw * 0.26, 5);
    g.fill();
  }
  return { X, y };
}

export function drawDrive(v: View, W: number, H: number, s: { id: DriveId; dt: number; kind: DriveKind; t: number; secret: boolean; pics: Pics }): void {
  const { g, th, say, lang } = v;
  const { scene, side } = split(W, H, 0.64, 0.58);
  const box = { x: 8, y: 8, w: scene.w - 16, h: scene.h - 14 };
  const total = way(s.id, DRIVE_TIME);
  const now = s.t * DRIVE_TIME;
  const lane: Rect = { ...box, h: Math.min(112, box.h * 0.27) };
  const { X, y } = road(v, lane, way(s.id, now) / total, s.pics.car);
  const c = th.series[0]!;
  const gold = '#c2410c';
  g.fillStyle = gold;
  g.fillRect(X(0), y + 9, Math.max(1, X(way(s.id, now) / total) - X(0)), 9);
  tag(v, say(`${num(now, lang, 0)} s, ${s.secret ? '?' : num(way(s.id, now), lang, 0)} m`, `${num(now, lang, 0)} s, ${s.secret ? '?' : num(way(s.id, now), lang, 0)} m`), lane.x + 8, lane.y + 14, lane, { align: 'left', size: 13.5 });
  const top = Math.max(...readings(s.id, s.dt));
  const gy = lane.y + lane.h + 8;
  const p = paper(v, { x: box.x + 2, y: gy, w: box.w - 4, h: box.y + box.h - gy }, [-6, 66], [-top * 0.16, top * 1.16], { tick: undefined, xName: 't in s', yName: 'v in m/s' });
  const vs = readings(s.id, s.dt);
  p.clip(() => {
    for (let i = 0; i + 1 < vs.length; i++) {
      const [a, b] = [vs[i]!, vs[i + 1]!];
      const [h0, h1] = s.kind === 'trapez' ? [a, b] : s.kind === 'lower' ? [Math.min(a, b), Math.min(a, b)] : [Math.max(a, b), Math.max(a, b)];
      const on = now >= (i + 1) * s.dt - 1e-9;
      g.beginPath();
      g.moveTo(p.X(i * s.dt), p.Y(0));
      g.lineTo(p.X(i * s.dt), p.Y(h0));
      g.lineTo(p.X((i + 1) * s.dt), p.Y(h1));
      g.lineTo(p.X((i + 1) * s.dt), p.Y(0));
      g.closePath();
      g.fillStyle = withAlpha(c, on ? 0.34 : 0.08);
      g.fill();
      g.strokeStyle = c;
      g.lineWidth = 1.2;
      g.stroke();
    }
  });
  p.curve((t) => speed(s.id, t), withAlpha(th.text, 0.45), 2, 0, DRIVE_TIME, [5, 4]);
  vs.forEach((u, i) => dot(v, p.X(i * s.dt), p.Y(u), vs.length > 14 ? 3.5 : 5, th.series[1]!));
  if (s.t < 1) line(v, p.X(now), p.Y(0), p.X(now), p.Y(top * 1.08), th.series[3]!, 2);
  const e = (k: DriveKind) => `${s.secret ? '?' : num(estimate(s.id, s.dt, k), lang, 1)} m`;
  const names = { lower: say('Untersumme', 'Lower sum'), upper: say('Obersumme', 'Upper sum'), trapez: say('Trapezsumme', 'Trapezoidal sum') };
  const show = vs.length <= 7 ? vs : [...vs.slice(0, 5)];
  cards(v, side, [
    {
      title: say(`Alle ${s.dt} s auf den Tacho geschaut`, `Speedometer read every ${s.dt} s`),
      accent: th.series[1]!,
      rows: [{ text: `v: ${show.map((u) => num(u, lang)).join('; ')}${vs.length > 7 ? '; …' : ''} m/s` }, { text: say('Was dazwischen war, weiß man nicht genau.', 'What happened in between is not known exactly.'), muted: true, optional: true }],
    },
    {
      title: say('Weg = Tempo · Zeit, Stück für Stück', 'Distance = speed × time, piece by piece'),
      accent: c,
      rows: (['lower', 'trapez', 'upper'] as const).map((k) => ({ text: `${names[k]}: ${e(k)}`, bold: k === s.kind, color: k === s.kind ? c : undefined })),
    },
    { title: say('Wirklich gefahren', 'Actually driven'), accent: th.series[2]!, rows: [{ text: s.secret ? say('Zwischen welchen Werten liegt der Weg?', 'Between which values is the distance?') : say(`rund ${num(total, lang, 0)} m`, `about ${num(total, lang, 0)} m`), bold: true }, { text: say('Kürzere Abstände engen den Weg besser ein.', 'Shorter intervals narrow the distance down better.'), muted: true, optional: true }] },
  ]);
}

/** See von oben auf einer Wiese; X/Y rechnen Meter in Bildpunkte um. */
export function lakePicture(v: View, r: Rect, img: HTMLImageElement | undefined): { X: (x: number) => number; Y: (y: number) => number; k: number } {
  const { g, th } = v;
  const k = Math.min((r.w - 36) / LAKE, (r.h - 60) / 50);
  const x0 = r.x + (r.w - LAKE * k) / 2;
  const y0 = r.y + r.h / 2 + 3 * k;
  const X = (x: number) => x0 + x * k;
  const Y = (y: number) => y0 - y * k;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.clip();
  g.fillStyle = th.dark ? '#2c4c3c' : '#9cc787';
  g.fillRect(r.x, r.y, r.w, r.h);
  if (img) {
    const d = Math.min(260, r.w);
    for (let x = r.x; x < r.x + r.w; x += d) for (let y = r.y; y < r.y + r.h; y += d) drawImageDimmed(g, img, th.dark ? 0.55 : 1, x, y, d, d);
  }
  const path = () => {
    g.beginPath();
    for (let i = 0; i <= 100; i++) {
      const x = (LAKE / 2) * (1 - Math.cos((i * Math.PI) / 100));
      if (i) g.lineTo(X(x), Y(north(x)));
      else g.moveTo(X(x), Y(north(x)));
    }
    for (let i = 100; i >= 0; i--) {
      const x = (LAKE / 2) * (1 - Math.cos((i * Math.PI) / 100));
      g.lineTo(X(x), Y(south(x)));
    }
    g.closePath();
  };
  path();
  g.lineJoin = 'round';
  g.lineWidth = 12;
  g.strokeStyle = th.dark ? '#8d7a58' : '#e3cf9f';
  g.stroke();
  const water = g.createRadialGradient(X(LAKE / 2), Y(2), 4, X(LAKE / 2), Y(2), LAKE * k * 0.55);
  water.addColorStop(0, th.dark ? '#124a73' : '#2f86bd');
  water.addColorStop(1, th.dark ? '#22698f' : '#7cc4e4');
  g.fillStyle = water;
  g.fill();
  g.restore();
  return { X, Y, k };
}

export function drawLake(v: View, W: number, H: number, s: { n: number; kind: LakeKind; secret: boolean; pics: Pics }): void {
  const { g, th, say, lang } = v;
  const { scene, side, wide } = split(W, H, 0.64, 0.5);
  const box = { x: 8, y: 8, w: scene.w - 16, h: scene.h - 14 };
  const { X, Y, k } = lakePicture(v, box, s.pics.grass);
  const q = measureLake(s.n, s.kind);
  const dx = LAKE / s.n;
  const gold = '#ffd166';
  const mid = (x: number) => (north(x) + south(x)) / 2;
  for (let i = 0; i < s.n; i++) {
    g.beginPath();
    if (s.kind === 'mid') {
      const m = q.xs[i]!;
      const w = breadth(m);
      g.rect(X(i * dx), Y(mid(m) + w / 2), dx * k, w * k);
    } else {
      const [a, b] = [i * dx, (i + 1) * dx];
      g.moveTo(X(a), Y(north(a)));
      g.lineTo(X(b), Y(north(b)));
      g.lineTo(X(b), Y(south(b)));
      g.lineTo(X(a), Y(south(a)));
      g.closePath();
    }
    g.fillStyle = 'rgba(255,255,255,0.22)';
    g.fill();
    g.strokeStyle = '#ffffff';
    g.lineWidth = 1.6;
    g.stroke();
  }
  q.xs.forEach((x, i) => {
    const w = breadth(x);
    if (w < 1) return;
    const [a, b] = [Y(mid(x) + w / 2), Y(mid(x) - w / 2)];
    line(v, X(x), a + 2, X(x), b - 2, gold, 2.6);
    if (s.n <= 10) {
      head(v, X(x), a + 1, -Math.PI / 2, gold, 7);
      head(v, X(x), b - 1, Math.PI / 2, gold, 7);
    }
    if (s.n <= (wide ? 10 : 6)) tag(v, `${q.ws[i]}`, X(x), Y(mid(x)) + (i % 2 ? 14 : -14), box, { size: 13 });
  });
  const y = Y(-25.5);
  line(v, X(0), y, X(LAKE), y, '#ffffff', 2);
  head(v, X(0), y, Math.PI, '#ffffff', 8);
  head(v, X(LAKE), y, 0, '#ffffff', 8);
  tag(v, `${LAKE} m`, X(LAKE / 2), y, box, { size: 13 });
  const list = q.ws.length <= 9 ? q.ws : q.ws.slice(0, 7);
  const sum = q.area / dx;
  const pct = Math.abs(q.area / LAKE_AREA - 1) * 100;
  cards(v, side, [
    {
      title: say(`${s.n} Streifen, je ${num(dx, lang, 2)} m breit`, `${s.n} strips, each ${num(dx, lang, 2)} m wide`),
      accent: th.series[3]!,
      rows: [{ text: say(`Gemessen in m: ${list.join('; ')}${list.length < q.ws.length ? '; …' : ''}`, `Measured in m: ${list.join('; ')}${list.length < q.ws.length ? '; …' : ''}`) }, { text: s.kind === 'mid' ? say('Mittelsumme: eine Messung in der Mitte jedes Streifens', 'Midpoint sum: one measurement in the middle of each strip') : say('Trapezsumme: Messungen an den Rändern, die äußeren zählen halb', 'Trapezoidal sum: measurements at the edges, the outer ones count half'), muted: true, optional: !wide }],
    },
    { title: say('Fläche', 'Area'), accent: th.series[0]!, rows: [{ text: `A ≈ ${num(dx, lang, 2)} · ${s.secret ? '(… + …)' : num(sum, lang, 1)} ${s.secret ? '= ?' : `${v.fmt.rel(q.area, 0)} ${num(q.area, lang, 0)}`} m²`, bold: true }] },
    { title: say('Zum Vergleich', 'For comparison'), accent: th.series[2]!, rows: [{ text: s.secret ? say('Verdopple n. Ändert sich das Ergebnis noch stark?', 'Double n. Does the result still change much?') : say(`In Wirklichkeit rund ${num(LAKE_AREA, lang, 0)} m², Abweichung ${num(pct, lang, 1)} %.`, `In reality about ${num(LAKE_AREA, lang, 0)} m², off by ${num(pct, lang, 1)}%.`) }] },
  ]);
}
