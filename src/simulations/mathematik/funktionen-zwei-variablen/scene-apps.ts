/** Anwendungen: Wanderkarte, Zylindervolumen, Rechteck mit festem Umfang, Ausgleichsgerade. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { legend, text, type Message, type View } from './common';
import { dot, drawMap, axisLabels } from './map';
import { cylinder, DATA, hillHeight, PATH, PATH_LENGTH, pathSlope, rectArea, regression, squareSum, walk, type Box2, type Pt } from './model';
import { drawGraph } from './plot2d';
import { cols, eqv, frame, headline, hv, nf, rows, type Base } from './scene';
import { drawTable } from './table';

export type AppId = 'karte' | 'zylinder' | 'rechteck' | 'ausgleich';

export interface AppState {
  ap: AppId;
  /** Weg in Prozent */
  wk: number;
  zr: number;
  zh: number;
  ru: number;
  ra: number;
  am: number;
  ab: number;
}

/** Rechteckseite auf den möglichen Bereich begrenzen. */
export const side = (s: Pick<AppState, 'ra' | 'ru'>): number => Math.max(0.5, Math.min(s.ru / 2 - 0.5, s.ra));

export function appMessage(b: Base, s: AppState): Message {
  if (b.veiled) return { text: b.say('Rechne selbst: Welche Werte suchst du?', 'Calculate yourself: which values are you looking for?'), tone: 'info' };
  switch (s.ap) {
    case 'karte': {
      const d = (s.wk / 100) * PATH_LENGTH;
      const { p } = walk(d);
      const m = pathSlope(d);
      return {
        text: b.say(
          `Nach ${nf(b, d)} km bist du auf ${nf(b, hillHeight(p[0], p[1]), 0)} m Höhe. ${m < -0.5 ? `Der Weg fällt hier um ${nf(b, -m, 0)} %` : m < 0.5 ? 'Der Weg ist hier fast eben' : `Der Weg steigt hier um ${nf(b, m, 0)} %`}.`,
          `After ${nf(b, d)} km you are at ${nf(b, hillHeight(p[0], p[1]), 0)} m height. ${m < -0.5 ? `The path falls by ${nf(b, -m, 0)} % here` : m < 0.5 ? 'The path is almost level here' : `The path rises by ${nf(b, m, 0)} % here`}.`,
        ),
        tone: 'info',
      };
    }
    case 'zylinder': {
      const c = cylinder(s.zr, s.zh);
      return {
        text: b.say(
          `Radius 0,1 cm größer: V wächst um etwa ${nf(b, c.Vr * 0.1, 1)} cm³. Höhe 0,1 cm größer: um etwa ${nf(b, c.Vh * 0.1, 1)} cm³.`,
          `Radius 0.1 cm larger: V grows by about ${nf(b, c.Vr * 0.1, 1)} cm³. Height 0.1 cm larger: by about ${nf(b, c.Vh * 0.1, 1)} cm³.`,
        ),
        tone: 'info',
      };
    }
    case 'rechteck': {
      const a = side(s);
      const best = Math.abs(a - s.ru / 4) < 1e-9;
      return {
        text: best
          ? b.say('a = b: Das Quadrat hat bei festem Umfang den größten Flächeninhalt. Die Höhenlinie berührt dort die Nebenbedingung.', 'a = b: the square has the largest area for a fixed perimeter. There the contour line touches the constraint.')
          : b.say(`Auf der Geraden a + b = ${nf(b, s.ru / 2)} liegen alle Rechtecke mit Umfang ${nf(b, s.ru)}. Verschiebe a bis zur größten Fläche.`, `The line a + b = ${nf(b, s.ru / 2)} holds all rectangles with perimeter ${nf(b, s.ru)}. Move a to the largest area.`),
        tone: best ? 'ok' : 'info',
      };
    }
    default: {
      const S = squareSum(s.am, s.ab);
      const best = regression();
      const near = S - best.S < 0.005;
      return {
        text: near
          ? b.say(`Fehlerquadratsumme ${eqv(b, S, 3)}: Das ist das Minimum. Beide partiellen Ableitungen von S sind null.`, `Sum of squared errors ${eqv(b, S, 3)}: this is the minimum. Both partial derivatives of S are zero.`)
          : b.say(`Fehlerquadratsumme S ${eqv(b, S, 3)}. Verschiebe m und b, bis S so klein wie möglich ist.`, `Sum of squared errors S ${eqv(b, S, 3)}. Move m and b until S is as small as possible.`),
        tone: near ? 'ok' : 'info',
      };
    }
  }
}
export function appResult(b: Base, s: AppState): string {
  switch (s.ap) {
    case 'karte': {
      const d = (s.wk / 100) * PATH_LENGTH;
      const { p } = walk(d);
      return `${nf(b, hillHeight(p[0], p[1]), 0)} m, ${nf(b, pathSlope(d), 1)} %`;
    }
    case 'zylinder': {
      const c = cylinder(s.zr, s.zh);
      return `V = ${nf(b, c.V, 1)} cm³`;
    }
    case 'rechteck':
      return `A = ${nf(b, rectArea(side(s), s.ru))} cm²`;
    default:
      return `S = ${nf(b, squareSum(s.am, s.ab), 3)}; ${b.say('Minimum', 'minimum')}: m = ${nf(b, regression().m)}, b = ${nf(b, regression().b)}`;
  }
}

export function drawApps(v: View, r: Rect, s: AppState, b: Base): void {
  if (s.ap === 'karte') return drawCardMap(v, r, s, b);
  if (s.ap === 'zylinder') return drawCylinder(v, r, s, b);
  if (s.ap === 'rechteck') return drawRect(v, r, s, b);
  drawFit(v, r, s, b);
}

function drawCardMap(v: View, r: Rect, s: AppState, b: Base): void {
  const a = frame(v, r, b.say('Wanderkarte: die Höhe ist eine Funktion', 'Hiking map: height is a function'), '', appMessage(b, s), ['wanderschuhe', 'berg'], true);
  const [mapBox, prof] = v.compact ? rows(a.main, 0.52) : cols(a.main, 0.56);
  const box: Box2 = { x0: -2, x1: 2, y0: -2, y1: 2 };
  const map = drawMap(v, mapBox, { f: hillHeight, step: 50, digits: 0, avoid: PATH, names: ['x', 'y'], box });
  const g = v.g;
  g.save();
  g.strokeStyle = v.th.series[1]!;
  g.lineWidth = 3;
  g.setLineDash([7, 4]);
  g.lineJoin = 'round';
  g.beginPath();
  PATH.forEach((p, i) => {
    const q = map.px(p);
    if (i) g.lineTo(q[0], q[1]);
    else g.moveTo(q[0], q[1]);
  });
  g.stroke();
  g.restore();
  const d = (s.wk / 100) * PATH_LENGTH;
  dot(v, map.px(walk(d).p), v.th.text, 7);
  const lh = legend(v, prof.x + 4, prof.y, prof.w - 8, [
    { label: b.say('Wanderweg (Karte in km)', 'hiking path (map in km)'), color: v.th.series[1]!, dash: true },
    { label: b.say('Höhenlinien alle 50 m', 'contour lines every 50 m'), color: v.th.series[0]! },
  ]);
  drawGraph(v, { x: prof.x, y: prof.y + lh, w: prof.w, h: prof.h - lh }, {
    title: b.say('Höhenprofil (Höhe in m, Weg in km)', 'Height profile (m over km)'),
    x: [0, PATH_LENGTH],
    y: [150, 650],
    curves: [{ f: (x) => hillHeight(walk(x).p[0], walk(x).p[1]), color: v.th.series[1]! }],
    points: [{ p: [d, hillHeight(walk(d).p[0], walk(d).p[1])], color: v.th.text }],
    at: d,
    names: ['km', 'm'],
  });
}

function drawCylinder(v: View, r: Rect, s: AppState, b: Base): void {
  const a = frame(v, r, b.say('Zylinder: Volumen aus zwei Größen', 'Cylinder: volume from two quantities'), '', appMessage(b, s), ['dose', 'messbecher'], true);
  const rest = headline(v, a.main, ['$V(r, h) = π·r^{2}·h$', '$V_{r} = 2π·r·h$     $V_{h} = π·r^{2}$'], 15);
  const [shape, data] = v.compact ? rows(rest, 0.45) : cols(rest, 0.4);
  // Zylinder maßstäblich (Radius bis 6 cm, Höhe bis 12 cm)
  const k = Math.min((shape.w - 80) / 12, (shape.h - 50) / 14);
  const rx = s.zr * k;
  const ry = rx * 0.3;
  const hh = s.zh * k;
  const cx = shape.x + shape.w / 2 - 14;
  const base = shape.y + shape.h - ry - 20;
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(v.th.series[0]!, 0.25);
  g.strokeStyle = v.th.series[0]!;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(cx - rx, base - hh);
  g.lineTo(cx - rx, base);
  g.ellipse(cx, base, rx, ry, 0, Math.PI, 0, true);
  g.lineTo(cx + rx, base - hh);
  g.fill();
  g.stroke();
  g.beginPath();
  g.ellipse(cx, base - hh, rx, ry, 0, 0, Math.PI * 2);
  g.fillStyle = withAlpha(v.th.series[0]!, 0.4);
  g.fill();
  g.stroke();
  g.setLineDash([4, 3]);
  g.strokeStyle = v.th.text;
  g.beginPath();
  g.moveTo(cx, base - hh);
  g.lineTo(cx + rx, base - hh);
  g.stroke();
  g.restore();
  text(v, `r = ${nf(b, s.zr, 1)} cm`, cx, base - hh - ry - 8, { size: 13, weight: 700, align: 'center' });
  text(v, `h = ${nf(b, s.zh, 1)} cm`, cx + rx + 8, base - hh / 2, { size: 13, weight: 700, base: 'middle' });

  const c = cylinder(s.zr, s.zh);
  const [mapBox, tab] = rows(data, v.compact ? 0.56 : 0.66);
  const box: Box2 = { x0: 1, x1: 6, y0: 1, y1: 12 };
  const map = drawMap(v, mapBox, { f: (x, y) => Math.PI * x * x * y, box, step: 200, digits: 0, equal: false, avoid: [[s.zr, s.zh]], names: ['r', 'h'] });
  dot(v, map.px([s.zr, s.zh]), v.th.series[1]!, 7);
  v.pick(map.plot, (x, y) => {
    const [px, py] = map.world(x, y);
    return { zr: Math.round(px * 10) / 10, zh: Math.round(py * 2) / 2 };
  });
  drawTable(v, tab, {
    head: [b.say('Größe', 'quantity'), b.say('Wert', 'value'), b.say('Einheit', 'unit')],
    widths: [1.3, 1, 0.8],
    rows: [
      ['V', b.veiled ? '?' : b.fmt.fixed(c.V, 1), 'cm³'],
      ['$V_{r}$', b.veiled ? '?' : b.fmt.fixed(c.Vr, 1), 'cm²'],
      ['$V_{h}$', b.veiled ? '?' : b.fmt.fixed(c.Vh, 1), 'cm²'],
    ],
  });
}

function drawRect(v: View, r: Rect, s: AppState, b: Base): void {
  const a = frame(v, r, b.say('Rechteck mit festem Umfang', 'Rectangle with fixed perimeter'), '', appMessage(b, s), null, true);
  const x = side(s);
  const y = s.ru / 2 - x;
  const rest = headline(v, a.main, [`$A(a, b) = a·b$,   ${b.say('Umfang', 'perimeter')} $U = 2a + 2b = ${nf(b, s.ru)}$`], 15);
  const [shape, mapBox] = v.compact ? rows(rest, 0.36) : cols(rest, 0.45);
  const k = Math.min((shape.w - 90) / (s.ru / 2), (shape.h - 60) / (s.ru / 2));
  const w = x * k;
  const h = y * k;
  const px = shape.x + (shape.w - w) / 2 - 20;
  const py = shape.y + (shape.h - h) / 2;
  const g = v.g;
  g.save();
  roundRect(g, px, py, w, h, 4);
  g.fillStyle = withAlpha(v.th.series[2]!, 0.28);
  g.fill();
  g.strokeStyle = v.th.series[2]!;
  g.lineWidth = 2.5;
  g.stroke();
  g.restore();
  text(v, `a = ${nf(b, x)} cm`, px + w / 2, py - 9, { size: 13, weight: 700, align: 'center' });
  text(v, `b = ${nf(b, y)} cm`, px + w + 8, py + h / 2, { size: 13, weight: 700, base: 'middle' });
  text(v, `A ${eqv(b, x * y)} cm²`, px + w / 2, py + h + 18, { size: 14, weight: 700, align: 'center' });
  const M = s.ru / 2;
  const box: Box2 = { x0: 0, x1: M, y0: 0, y1: M };
  const lh = legend(v, mapBox.x + 4, mapBox.y, mapBox.w - 8, [
    { label: `a + b = ${nf(b, M)}`, color: v.th.series[3]! },
    { label: b.say('Linien gleicher Fläche', 'lines of equal area'), color: v.th.series[0]! },
    { label: b.say('Fläche in P', 'area at P'), color: v.th.text },
  ]);
  const map = drawMap(v, { x: mapBox.x, y: mapBox.y + lh, w: mapBox.w, h: mapBox.h - lh }, { f: (p, q) => p * q, box, step: Math.max(2, Math.round((M * M) / 20)), mark: x * y, digits: 1, avoid: [[x, y], ...Array.from({ length: 21 }, (_, i): [number, number] => [(M * i) / 20, M - (M * i) / 20])], names: ['a', 'b'] });
  const g2 = v.g;
  g2.save();
  g2.strokeStyle = v.th.series[3]!;
  g2.lineWidth = 3.5;
  g2.beginPath();
  g2.moveTo(...map.px([0, M]));
  g2.lineTo(...map.px([M, 0]));
  g2.stroke();
  g2.restore();
  dot(v, map.px([x, y]), v.th.text, 7);
  v.pick(map.plot, (mx, my) => {
    const [wa, wb] = map.world(mx, my);
    return { ra: Math.round(Math.max(0.5, Math.min(M - 0.5, (wa - wb + M) / 2)) * 2) / 2 };
  });
}

function drawFit(v: View, r: Rect, s: AppState, b: Base): void {
  const a = frame(v, r, b.say('Ausgleichsgerade: ein Minimum suchen', 'Line of best fit: finding a minimum'), '', appMessage(b, s), null, true);
  const rest = headline(v, a.main, ['$S(m, b) = (y_{1} − m·x_{1} − b)^{2} + … + (y_{5} − m·x_{5} − b)^{2}$'], 14);
  const [plot, mapSide] = v.compact ? rows(rest, 0.48) : cols(rest, 0.5);
  const box: Box2 = { x0: 0, x1: 6, y0: 0, y1: 6 };
  const lh = legend(v, plot.x + 4, plot.y, plot.w - 8, [
    { label: `y = ${nf(b, s.am)}·x ${s.ab < 0 ? '−' : '+'} ${nf(b, Math.abs(s.ab))}`, color: v.th.series[1]! },
    { label: b.say('Fehlerquadrate', 'squared errors'), color: v.th.series[3]! },
  ]);
  const inner: Rect = { x: plot.x + 34, y: plot.y + lh + 8, w: Math.max(40, plot.w - 46), h: Math.max(40, plot.h - lh - 40) };
  const k = Math.min(inner.w, inner.h) / 6;
  const area: Rect = { x: inner.x + (inner.w - 6 * k) / 2, y: inner.y, w: 6 * k, h: 6 * k };
  const P = (p: Pt): Pt => [area.x + p[0] * k, area.y + area.h - p[1] * k];
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(area.x, area.y, area.w, area.h);
  g.clip();
  for (const [x, y] of DATA) {
    const yy = s.am * x + s.ab;
    const size = Math.abs(y - yy) * k;
    g.fillStyle = withAlpha(v.th.series[3]!, 0.3);
    g.strokeStyle = v.th.series[3]!;
    g.lineWidth = 1.5;
    g.beginPath();
    g.rect(P([x, 0])[0], P([0, Math.max(y, yy)])[1], size, size);
    g.fill();
    g.stroke();
  }
  g.strokeStyle = v.th.series[1]!;
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(...P([0, s.ab]));
  g.lineTo(...P([6, 6 * s.am + s.ab]));
  g.stroke();
  g.restore();
  for (const p of DATA) dot(v, P(p), v.th.text, 5);
  axisLabels(v, area, box, ['x', 'y']);
  const [mapBox, tab] = rows(mapSide, 0.66);
  const best = regression();
  const mbox: Box2 = { x0: 0, x1: 2, y0: -1, y1: 2 };
  const map = drawMap(v, mapBox, { f: (m, q) => squareSum(m, q), box: mbox, levels: [1, 2, 5, 10, 20, 40], equal: false, digits: 0, avoid: [[s.am, s.ab]], names: ['m', 'b'] });
  dot(v, map.px([s.am, s.ab]), v.th.series[1]!, 7);
  if (!b.veiled) dot(v, map.px([best.m, best.b]), v.th.series[2]!, 6, true);
  v.pick(map.plot, (x, y) => {
    const [m, q] = map.world(x, y);
    return { am: Math.round(m * 20) / 20, ab: Math.round(q * 20) / 20 };
  });
  drawTable(v, tab, {
    head: ['', 'm', 'b', 'S'],
    widths: [1.4, 1, 1, 1],
    rows: [
      [b.say('deine Gerade', 'your line'), b.fmt.fixed(s.am, 2), b.fmt.fixed(s.ab, 2), hv(b, squareSum(s.am, s.ab), 3)],
      [b.say('beste Gerade', 'best line'), b.veiled ? '?' : b.fmt.fixed(best.m, 2), b.veiled ? '?' : b.fmt.fixed(best.b, 2), b.veiled ? '?' : b.fmt.fixed(best.S, 3)],
    ],
  });
}
