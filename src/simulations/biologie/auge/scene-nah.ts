/** Ansicht „Nah und fern“: Gegenstand verschieben, Muskel, Fasern und Linse reagieren. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { at, drawEye, drawRay, fitEye, imagePoint, palette, rayPath, retinaX } from './eye';
import { accShape, D_MAX, D_MIN, focus, muscleShare, nearPoint } from './model';

export interface NahState {
  /** Abstand in cm */
  d: number;
  age: number;
  /** Naheinstellung, die gerade im Bild ist (gleitet nach) */
  acc: number;
}

/** Längen im Bild (Augen-mm): x-Lage des Gegenstands, logarithmisch */
const X_NEAR = -19;
/** Anteil 0 (nah) … 1 (fern) auf der logarithmischen Skala und umgekehrt */
const share = (d: number): number => Math.log(d / D_MIN) / Math.log(D_MAX / D_MIN);
const distanceOf = (k: number): number => Math.round(D_MIN * (D_MAX / D_MIN) ** Math.max(0, Math.min(1, k)));
/** Gezeichnete Höhe des Gegenstands (Augen-mm) */
const OBJ_H = 6;

export const distText = (v: PanelView, cm: number): string => (cm >= 100 ? `${v.fmt.num(cm / 100, cm % 100 ? 2 : 0)} m` : `${v.fmt.num(cm, cm < 20 && cm % 1 ? 1 : 0)} cm`);

/** Gegenstand als Foto (Buch nah, Baum fern), sonst gezeichnet; (x, y) = Fußpunkt, h = Höhe */
export function drawThing(v: PanelView, far: boolean, x: number, y: number, h: number): void {
  const g = v.g;
  const img = v.image(far ? 'tree' : 'book');
  if (img) {
    const w = (h * img.width) / img.height;
    g.drawImage(img, x - w / 2, y - h, w, h);
    return;
  }
  g.save();
  if (far) {
    g.fillStyle = '#8a5a34';
    g.fillRect(x - h * 0.05, y - h * 0.4, h * 0.1, h * 0.4);
    g.fillStyle = '#3f8f46';
    for (const [dx, dy, r] of [
      [0, -0.72, 0.28],
      [-0.2, -0.55, 0.2],
      [0.2, -0.55, 0.2],
    ] as const) {
      g.beginPath();
      g.arc(x + dx * h, y + dy * h, r * h, 0, 2 * Math.PI);
      g.fill();
    }
  } else {
    const w = h * 1.3;
    g.fillStyle = '#7a4a2a';
    roundRect(g, x - w / 2, y - h, w, h, h * 0.08);
    g.fill();
    g.fillStyle = '#f4efe2';
    g.fillRect(x - w * 0.45, y - h * 0.92, w * 0.42, h * 0.82);
    g.fillRect(x + w * 0.03, y - h * 0.92, w * 0.42, h * 0.82);
    g.strokeStyle = '#8d8a82';
    g.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      const yy = y - h * 0.8 + i * h * 0.11;
      g.beginPath();
      g.moveTo(x - w * 0.4, yy);
      g.lineTo(x - w * 0.08, yy);
      g.moveTo(x + w * 0.08, yy);
      g.lineTo(x + w * 0.4, yy);
      g.stroke();
    }
  }
  g.restore();
}

function scene(v: PanelView, r: Rect, s: NahState, narrow: boolean, setD: (d: number) => void): void {
  const g = v.g;
  card(v, r);
  const axisH = 46;
  const inner: Rect = { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - axisH - 14 };
  const xFar = narrow ? -34 : -52;
  const front = -xFar + 5 - 13.5;
  const p = fitEye(inner, front, narrow ? 4.5 : 5, 27.5);
  const objectX = (d: number): number => X_NEAR + (xFar - X_NEAR) * share(d);
  const c = palette(v);
  const fx = focus(s.d, s.age);
  const len = 0;
  const xo = objectX(s.d);
  const obj = { x: xo, y: -OBJ_H / 2 };
  const retina = retinaX(0, len);
  // Bildweite: fehlende Brechkraft verschiebt das Bild nach hinten (übertrieben gezeichnet)
  const ix = retina + Math.min(6, fx.lack * 0.55);
  const img = imagePoint(obj, ix);

  clipTo(v, r, () => {
    drawEye(v, p, v.hide ? { len } : { acc: accShape(s.acc), muscle: muscleShare(fx), len });
    // Gegenstand, mittig auf der Achse
    const base = at(p, xo, OBJ_H / 2);
    drawThing(v, s.d > 100, base.x, base.y, OBJ_H * p.s);
    // im Aufgabenmodus ohne Strahlen und Netzhautbild
    if (v.hide) return;
    for (const h of [-2.1, 0, 2.1]) drawRay(v, p, rayPath({ from: obj, h }, img, len), c.ray, 1.7, v.still ? null : v.time);
    const mirror = { x: xo, y: OBJ_H / 2 };
    const img2 = imagePoint(mirror, ix);
    for (const h of [-1.6, 1.6]) drawRay(v, p, rayPath({ from: mirror, h }, img2, len), withAlpha(v.th.series[0]!, 0.8), 1.3, v.still ? null : v.time);
    // umgekehrtes Bild auf der Netzhaut
    const h = Math.min(8, Math.abs(imagePoint(obj, retina).y) * 2) * p.s;
    const q = at(p, retina - 0.3, 0);
    const blur = Math.min(8, fx.lack * 1.4) * p.s * 0.07;
    g.save();
    g.translate(q.x, q.y);
    g.scale(1, -1);
    const copies = blur > 0.3 ? [-2, -1, 0, 1, 2] : [0];
    for (const k of copies) {
      g.globalAlpha = copies.length > 1 ? 0.28 : 1;
      drawThing(v, s.d > 100, -h * 0.15 + k * blur * 0.5, h / 2 + k * blur, h);
    }
    g.restore();
  });
  const imgAt = at(p, retina, -13);
  if (!v.hide) label(v, v.tr('image'), Math.min(r.x + r.w - 8, imgAt.x + 50), Math.max(r.y + 14, imgAt.y), { size: 11.5, align: 'right', color: v.th.muted, halo: true });

  // Achse mit Abständen und Nahpunkt: fern links, nah rechts, über die ganze Karte
  const y = r.y + r.h - axisH + 10;
  const ax0 = r.x + 24;
  const ax1 = r.x + r.w - 24;
  const X = (d: number) => ax1 - (ax1 - ax0) * share(d);
  g.strokeStyle = v.th.muted;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(ax0, y);
  g.lineTo(ax1, y);
  g.stroke();
  const np = nearPoint(s.age);
  if (!v.hide) {
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(X(Math.max(D_MIN, np)), y);
    g.lineTo(ax1, y);
    g.stroke();
    const nx = Math.max(r.x + 40, Math.min(r.x + r.w - 40, X(np)));
    g.fillStyle = v.th.series[1]!;
    g.beginPath();
    g.moveTo(X(np), y - 2);
    g.lineTo(X(np) - 5, y - 10);
    g.lineTo(X(np) + 5, y - 10);
    g.fill();
    label(v, v.tr('nearMark'), nx, y - 17, { size: 11, align: 'center', halo: true });
  }
  for (const t of [10, 25, 50, 100, 200, 500]) {
    g.strokeStyle = v.th.muted;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(X(t), y - 3);
    g.lineTo(X(t), y + 3);
    g.stroke();
    label(v, distText(v, t), X(t), y + 13, { size: 11, align: 'center', color: v.th.muted });
  }
  // Griff
  g.fillStyle = v.th.series[0]!;
  g.beginPath();
  g.arc(X(s.d), y, 8, 0, 2 * Math.PI);
  g.fill();
  g.strokeStyle = v.th.dark ? '#0f1620' : '#ffffff';
  g.lineWidth = 2;
  g.stroke();
  const tx = Math.max(r.x + 30, Math.min(r.x + r.w - 30, X(s.d)));
  label(v, distText(v, s.d), tx, y + 27, { size: 13, weight: 750, align: 'center', color: v.th.series[0], halo: true });
  const base = at(p, xo, 0);
  const h = OBJ_H * p.s;
  v.grab('obj', { x: base.x - h * 0.7, y: base.y - h * 0.8, w: h * 1.4, h: h * 1.6 }, (px) => setD(distanceOf(((px - p.cx) / p.s - X_NEAR) / (xFar - X_NEAR))));
  v.grab('axis', { x: ax0 - 10, y: y - 14, w: ax1 - ax0 + 20, h: 30 }, (px) => setD(distanceOf((ax1 - px) / (ax1 - ax0))));
  label(v, v.tr('object'), Math.max(r.x + 40, Math.min(r.x + r.w - 40, base.x)), Math.max(r.y + 14, base.y - h / 2 - 12), { size: 11.5, align: 'center', color: v.th.muted, halo: true });
}

function states(v: PanelView, r: Rect, s: NahState): void {
  card(v, r, v.th.series[2]!);
  clipTo(v, r, () => {
    let y = cardTitle(v, r, v.tr('nahTitle'), v.th.series[2]!);
    const fx = focus(s.d, s.age);
    const level = (a: number) => (a > 0.45 ? 'on' : a < 0.07 ? 'off' : 'mid');
    const pull = level(muscleShare(fx));
    const round = level(accShape(fx.applied));
    const rows: [string, string][] = [
      [v.tr('muscle'), v.tr(`muscle_${pull}`)],
      [v.tr('fibres'), v.tr(`fibres_${pull === 'on' ? 'off' : pull === 'off' ? 'on' : 'mid'}`)],
      [v.tr('lens'), v.tr(`lens_${round}`)],
    ];
    const lh = Math.min(27, Math.max(19, (r.y + r.h - y - 36) / 4.6));
    for (const [k, val] of rows) {
      label(v, k, r.x + 14, y + lh / 2, { size: 13.5, color: v.th.muted });
      const t = v.hide ? '?' : val;
      label(v, t, r.x + r.w - 14, y + lh / 2, { size: fit(v, t, 14, r.w * 0.52, 700), weight: 700, align: 'right' });
      y += lh;
    }
    y += 4;
    const msg = v.hide ? v.tr('nah_hidden') : v.tr(fx.sharp ? 'sharp' : 'tooClose');
    paragraph(v, msg, r.x + 14, y, r.w - 28, { size: 13.5, weight: 650, color: fx.sharp || v.hide ? v.th.text : v.th.series[1], maxH: r.y + r.h - y - 6 });
  });
}

function power(v: PanelView, r: Rect, s: NahState): void {
  const g = v.g;
  card(v, r, v.th.series[0]!);
  clipTo(v, r, () => {
    let y = cardTitle(v, r, v.tr('powerTitle'), v.th.series[0]!);
    const fx = focus(s.d, s.age);
    const scale = 20;
    const w = r.w - 28;
    const bar = (title: string, value: number, color: string, hide: boolean) => {
      label(v, title, r.x + 14, y + 7, { size: fit(v, title, 12.5, w - 70), color: v.th.muted });
      label(v, hide ? '?' : `${v.fmt.num(value, value < 10 && value % 1 ? 1 : 0)} ${v.tr('dpt')}`, r.x + r.w - 14, y + 7, { size: 13.5, weight: 700, align: 'right' });
      const by = y + 17;
      roundRect(g, r.x + 14, by, w, 12, 6);
      g.fillStyle = withAlpha(v.th.text, 0.1);
      g.fill();
      if (!hide) {
        roundRect(g, r.x + 14, by, Math.max(2, (w * Math.min(scale, value)) / scale), 12, 6);
        g.fillStyle = color;
        g.fill();
      }
      y += 40;
    };
    bar(v.tr('needBar'), fx.need, fx.sharp ? v.th.series[0]! : v.th.series[1]!, v.hide);
    bar(v.tr('maxBar', { a: s.age }), fx.max, v.th.series[2]!, v.hide);
    if (y + 18 < r.y + r.h) label(v, v.hide ? v.tr('nearPoint', { d: '?' }) : v.tr('nearPoint', { d: distText(v, Math.round(nearPoint(s.age) * 10) / 10) }), r.x + 14, y + 6, { size: 13.5, weight: 700 });
    y += 22;
    if (y + 16 < r.y + r.h) paragraph(v, v.tr('lengthsNote'), r.x + 14, y, w, { size: 11.5, color: v.th.muted, maxH: r.y + r.h - y - 4 });
  });
}

export function drawNah(v: PanelView, r: Rect, s: NahState, setD: (d: number) => void): void {
  const f = frame(r);
  const { pad, gap } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  if (f.narrow) {
    const top = Math.round(H * 0.45);
    scene(v, { x: pad, y: pad, w: full, h: top }, s, true, setD);
    const a = Math.round((H - top - 2 * gap) * 0.46);
    states(v, { x: pad, y: pad + top + gap, w: full, h: a }, s);
    power(v, { x: pad, y: pad + top + a + 2 * gap, w: full, h: H - top - a - 2 * gap }, s);
    return;
  }
  const top = Math.round(H * 0.64);
  scene(v, { x: pad, y: pad, w: full, h: top }, s, false, setD);
  const w = (full - gap) / 2;
  states(v, { x: pad, y: pad + top + gap, w, h: H - top - gap }, s);
  power(v, { x: pad + w + gap, y: pad + top + gap, w, h: H - top - gap }, s);
}
