/** Ansicht „Luftwiderstand“: Fahrt, Fallschirm und Körperform. */
import { withAlpha, type Rect } from '../../../sim-core';
import { fixed, chips, forceColor, layout, num, okColor, pressColor, q, text, title, values, warnColor, waterColor, type Message, type Row, type Tv, type View } from './common';
import { dotAt, hash } from './draw';
import { arrow, axes, bars, curve, dot, niceCeil, segment, ticks } from './graph';
import { BODIES, G, SHAPES, dragForce, dropHeight, ride, terminalSpeed, type BodyId } from './model';
import { drawTile, foot, type ImageKey } from './tiles';

export type DragTopic = 'fahrt' | 'fall' | 'form';
export const DRAG_TOPICS: readonly DragTopic[] = ['fahrt', 'fall', 'form'];

export interface DragState {
  topic: DragTopic;
  body: BodyId;
  /** Fahrgeschwindigkeit in km/h. */
  kmh: number;
  /** Gegenwind in km/h (negativ: Rückenwind). */
  wind: number;
  graph: 'kraft' | 'leistung';
  /** Vergleich mit doppelter Geschwindigkeit. */
  double: boolean;
  /** Masse beim Fallen in kg. */
  mass: number;
  /** Fläche des Fallschirms in m². */
  chute: number;
  /** Stirnfläche beim Formvergleich in m². */
  face: number;
  time: number;
  hidden: boolean;
}

export const BODY_PHOTO: Record<BodyId, ImageKey> = {
  aufrecht: 'fahrrad',
  renn: 'rennrad',
  auto: 'auto',
  lkw: 'lkw',
  schirm: 'fallschirm',
  kugel: 'fussball',
  platte: 'windkanal',
  strom: 'delfin',
};

export const DRAG_PHOTOS: Record<DragTopic, ImageKey[]> = {
  fahrt: ['rennrad', 'lkw', 'bus', 'windrad'],
  fall: ['fallschirm', 'feder', 'fussball', 'ballon'],
  form: ['windkanal', 'delfin', 'fisch', 'auto'],
};

export const rideValues = (s: DragState, factor = 1) => ride(s.body, (s.kmh * factor) / 3.6, s.wind / 3.6);

export function fallValues(s: DragState) {
  const b = BODIES.schirm;
  const v = terminalSpeed(s.mass, b.cw, s.chute);
  return { v, kmh: v * 3.6, height: dropHeight(v), weight: s.mass * G };
}

export const shapeForces = (s: DragState): number[] => SHAPES.map((id) => dragForce(BODIES[id].cw, s.face, s.kmh / 3.6));

export function dragMessage(t: Tv, s: DragState): Message {
  if (s.hidden) return { text: t.tr('hiddenHint'), tone: 'info' };
  if (s.topic === 'fall') return { text: t.tr('fallMsg'), tone: 'ok' };
  if (s.topic === 'form') return { text: t.tr('formMsg'), tone: 'ok' };
  if (s.double) return { text: t.tr('doubleMsg'), tone: 'no' };
  const w = rideValues(s);
  if (w.drag < 0) return { text: t.tr('tailMsg'), tone: 'info' };
  return { text: t.tr(w.drag > w.roll ? 'airWins' : 'rollWins'), tone: 'ok' };
}

export function dragRows(t: Tv, s: DragState): Row[] {
  const h = s.hidden;
  if (s.topic === 'fall') {
    const w = fallValues(s);
    return [
      { label: t.tr('rowMass'), value: q(t, s.mass, 'kg') },
      { label: t.tr('rowWeight'), value: q(t, w.weight, 'N') },
      { label: t.tr('rowChute'), value: q(t, s.chute, 'm²') },
      { label: t.tr('rowCw'), value: num(t, BODIES.schirm.cw) },
      { label: t.tr('rowTerminal'), value: q(t, w.v, 'm/s', h), strong: true },
      { label: t.tr('rowTerminalKmh'), value: q(t, w.kmh, 'km/h', h) },
      { label: t.tr('rowDropHeight'), value: q(t, w.height, 'm', h) },
    ];
  }
  if (s.topic === 'form') {
    const f = shapeForces(s);
    return [
      ...SHAPES.map((id, i) => ({ label: `${t.tr(`body_${id}`)} (c_W ${fixed(t, BODIES[id].cw, 2)})`, value: q(t, f[i]!, 'N', h) })),
      { label: t.tr('rowFace'), value: q(t, s.face, 'm²') },
      { label: t.tr('rowRatio'), value: h ? '?' : f[2]! > 0 ? t.tr('timesAsMuch', { f: num(t, f[0]! / f[2]!, 2) }) : '–', strong: true },
    ];
  }
  const b = BODIES[s.body];
  const w = rideValues(s);
  const rows: Row[] = [
    { label: t.tr('rowCwA'), value: q(t, b.cw * b.a, 'm²') },
    { label: t.tr('rowAir'), value: q(t, w.drag, 'N', h), strong: true },
    { label: t.tr('rowRoll'), value: q(t, w.roll, 'N', h) },
    { label: t.tr('rowPower'), value: q(t, w.power, 'W', h), strong: true },
  ];
  if (s.double) {
    const d = rideValues(s, 2);
    rows.push({ label: t.tr('rowAir2'), value: q(t, d.drag, 'N', h) });
    rows.push({ label: t.tr('rowPower2'), value: q(t, d.power, 'W', h), strong: true });
  }
  return rows;
}

/** Fahrzeug als Foto mit Fahrtwind-Streifen und Kraftpfeilen darunter. */
function rideScene(v: View, r: Rect, s: DragState): void {
  const th = v.th;
  const key = BODY_PHOTO[s.body];
  const w = rideValues(s);
  const picW = Math.min(r.w * 0.62, 240);
  const pic: Rect = { x: r.x + (r.w - picW) / 2, y: r.y + 4, w: picW, h: r.h - 50 };
  drawTile(v, pic, key, '');
  const air = Math.max(-1, Math.min(1, w.vRel / 40));
  for (let i = 0; i < 16; i++) {
    const t = (hash(i) + s.time * air * 1.2) % 1;
    const tt = t < 0 ? t + 1 : t;
    const y = r.y + 24 + hash(i, 3) * Math.max(10, r.h - 76); // die Zeile mit dem Tempo bleibt frei
    const side = i % 2 ? [r.x, pic.x - 6] : [pic.x + pic.w + 6, r.x + r.w];
    const x = side[1]! - tt * (side[1]! - side[0]!);
    if (side[1]! - side[0]! > 20 && !s.hidden) segment(v, x, y, Math.min(side[1]!, x + 6 + Math.abs(air) * 20), y, withAlpha(waterColor(v), 0.8), 2);
  }
  const mid = r.x + r.w / 2;
  const yA = r.y + r.h - 24;
  if (!s.hidden) {
    const max = r.w * 0.4;
    const scale = max / Math.max(Math.abs(w.drag), w.roll, 1);
    // Luftwiderstand gegen die Fahrtrichtung (Fahrt nach rechts)
    if (Math.abs(w.drag) * scale > 2) arrow(v, mid, yA, mid - w.drag * scale, yA, waterColor(v), 5);
    if (w.roll * scale > 2) arrow(v, mid, yA + 12, mid - w.roll * scale, yA + 12, pressColor(v), 4);
  }
  text(v, v.tr('arrowDrag'), r.x + r.w, yA - 4, { size: 12, color: waterColor(v), weight: 700, align: 'right' });
  text(v, v.tr('arrowRoll'), r.x + r.w, yA + 14, { size: 12, color: pressColor(v), weight: 700, align: 'right' });
  text(v, `${v.fmt.num(s.kmh)} km/h →`, r.x, r.y + 12, { size: 12, color: th.muted, weight: 700 });
}

function fallScene(v: View, r: Rect, s: DragState): void {
  const w = fallValues(s);
  const picW = Math.min(r.w * 0.5, 190);
  drawTile(v, { x: r.x + (r.w - picW) / 2, y: r.y + 4, w: picW, h: r.h - 8 }, 'fallschirm', '');
  const mid = r.x + r.w / 2;
  const x = r.x + r.w / 2 + picW / 2 + 22;
  const L = Math.min(52, r.h * 0.34);
  arrow(v, x, r.y + r.h / 2, x, r.y + r.h / 2 + L, warnColor(v), 4);
  text(v, 'F_G', x + 8, r.y + r.h / 2 + L - 4, { size: 14, weight: 700, color: warnColor(v) });
  if (!s.hidden) {
    arrow(v, x, r.y + r.h / 2, x, r.y + r.h / 2 - L, waterColor(v), 4);
    text(v, 'F_W', x + 8, r.y + r.h / 2 - L + 12, { size: 14, weight: 700, color: waterColor(v) });
    // Vorbeiziehende Luft: je schneller, desto rascher
    for (let i = 0; i < 12; i++) {
      const t = (hash(i) - s.time * w.v * 0.08) % 1;
      const y = r.y + (t < 0 ? t + 1 : t) * r.h;
      const xx = r.x + 10 + hash(i, 5) * Math.max(10, mid - picW / 2 - r.x - 20);
      dotAt(v, xx, y, 2.4, withAlpha(waterColor(v), 0.8));
    }
  }
}

function formScene(v: View, r: Rect, s: DragState): void {
  const th = v.th;
  const g = v.g;
  const forces = shapeForces(s);
  const rowH = r.h / 3;
  const size = Math.min(rowH * 0.34, 22);
  SHAPES.forEach((id, i) => {
    const y = r.y + rowH * i + rowH / 2;
    const x = r.x + r.w * 0.62;
    g.save();
    g.fillStyle = withAlpha(th.text, 0.25);
    g.strokeStyle = th.text;
    g.lineWidth = 2;
    g.beginPath();
    if (id === 'platte') g.rect(x - 3, y - size, 6, size * 2);
    else if (id === 'kugel') g.arc(x, y, size, 0, Math.PI * 2);
    else {
      g.moveTo(x - size, y);
      g.bezierCurveTo(x - size, y - size * 1.35, x + size * 0.4, y - size, x + size * 2.4, y);
      g.bezierCurveTo(x + size * 0.4, y + size, x - size, y + size * 1.35, x - size, y);
    }
    g.fill();
    g.stroke();
    g.restore();
    text(v, v.tr(`body_${id}`), r.x + 2, y + 4, { size: 12.5, color: th.muted });
    if (!s.hidden) {
      const len = Math.max(6, (forces[i]! / Math.max(forces[0]!, 1e-9)) * r.w * 0.28);
      arrow(v, x - size - 6 - len, y, x - size - 6, y, waterColor(v), 4);
    }
    // Wirbel hinter Platte und Kugel
    if (!s.hidden && id !== 'strom') {
      g.save();
      g.strokeStyle = withAlpha(warnColor(v), 0.8);
      g.lineWidth = 1.5;
      for (let k = 0; k < (id === 'platte' ? 3 : 2); k++) {
        g.beginPath();
        const rad = 5 + k * 2;
        g.arc(x + size + 10 + k * 17, y + (k % 2 ? 7 : -7), rad, s.time * 5 + k, s.time * 5 + k + Math.PI * 1.5);
        g.stroke();
      }
      g.restore();
    }
  });
}

function graph(v: View, r: Rect, s: DragState): void {
  if (s.topic === 'form') {
    const f = shapeForces(s);
    bars(v, { x: r.x, y: r.y + 4, w: r.w, h: Math.min(r.h, 140) }, v.tr('barsDrag'), SHAPES.map((id, i) => ({ label: v.tr(`body_${id}`), value: s.hidden ? 0 : f[i]!, text: s.hidden ? '?' : `${num(v, f[i]!)} N`, color: waterColor(v) })));
    return;
  }
  if (s.topic === 'fall') {
    const w = fallValues(s);
    const xMax = niceCeil(Math.max(10, w.v * 1.6));
    const F = (x: number) => dragForce(BODIES.schirm.cw, s.chute, x);
    const yMax = niceCeil(w.weight * 2);
    const a = axes(v, r, { xMin: 0, xMax, yMin: 0, yMax, xTicks: ticks(xMax), yTicks: ticks(yMax), xLabel: v.tr('axisVfall'), yLabel: v.tr('axisForce'), format: (x) => v.fmt.num(x) });
    if (s.hidden) return;
    segment(v, a.plot.x, a.Y(w.weight), a.plot.x + a.plot.w, a.Y(w.weight), warnColor(v), 2, [6, 4]);
    curve(v, a, F, 0, xMax, waterColor(v));
    dot(v, a.X(w.v), a.Y(w.weight), okColor(v), 5);
    text(v, 'F_G', a.plot.x + 4, a.Y(w.weight) - 5, { size: 12, weight: 700, color: warnColor(v) });
    return;
  }
  const xMax = niceCeil(Math.max(20, s.kmh * (s.double ? 2.2 : 1.5)));
  const power = s.graph === 'leistung';
  const f = (kmh: number) => {
    const w = ride(s.body, kmh / 3.6, s.wind / 3.6);
    return power ? w.power : w.force;
  };
  const fa = (kmh: number) => {
    const w = ride(s.body, kmh / 3.6, s.wind / 3.6);
    return power ? w.drag * (kmh / 3.6) : w.drag;
  };
  // Luft nach oben für die Beschriftung der beiden Kurven
  const yMax = niceCeil(1.4 * Math.max(1, f(xMax), f(xMax / 500)));
  const yMin = Math.min(0, f(0), fa(0));
  const a = axes(v, r, { xMin: 0, xMax, yMin: yMin < 0 ? -niceCeil(-yMin) : 0, yMax, xTicks: ticks(xMax), yTicks: yMin < 0 ? [-niceCeil(-yMin), 0, yMax] : ticks(yMax), xLabel: v.tr('axisKmh'), yLabel: v.tr(power ? 'axisPower' : 'axisForce'), format: (x) => v.fmt.num(x) });
  if (s.hidden) return;
  // knapp über 0 beginnen: im Stand gibt es keinen Rollwiderstand (Sprung bei v = 0)
  curve(v, a, f, xMax / 500, xMax, forceColor(v));
  curve(v, a, fa, 0, xMax, waterColor(v), 2, [5, 4]);
  dot(v, a.X(s.kmh), a.Y(f(s.kmh)), forceColor(v));
  if (s.double) dot(v, a.X(2 * s.kmh), a.Y(f(2 * s.kmh)), pressColor(v), 5);
  text(v, v.tr('totalShort'), a.plot.x + 6, a.plot.y + 12, { size: 12, weight: 700, color: forceColor(v) });
  text(v, v.tr('airOnly'), a.plot.x + 6, a.plot.y + 28, { size: 12, weight: 700, color: waterColor(v) });
}

export function drawDrag(v: View, r: Rect, s: DragState): void {
  title(v, v.tr(`dragTitle_${s.topic}`), r.w);
  const h = chips(v, r.x + 8, 30, r.w - 16, DRAG_TOPICS.map((k) => ({ id: `wt-${k}`, label: v.tr(`wt_${k}`), active: s.topic === k })));
  const l = layout(v, r, h + 4, { a: 0.26, b: 0.25, t: 0.23, wide: 0.6, body: 0.68 });
  if (s.topic === 'fahrt') rideScene(v, l.a, s);
  else if (s.topic === 'fall') fallScene(v, l.a, s);
  else formScene(v, l.a, s);
  graph(v, l.b, s);
  values(v, l.t, dragRows(v, s));
  foot(v, l.foot, dragMessage(v, s), DRAG_PHOTOS[s.topic]);
}
