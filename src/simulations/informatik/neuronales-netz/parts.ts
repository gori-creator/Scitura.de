/** Gemeinsame Teile der Ansichten: Farben, Meldung, Zeichen, Netzbild, Karte der Ausgaben und Fehlerkurve. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { Network } from '../../../sim-core/info';
import { measure, paragraph, text, wrap, type View } from './common';
import type { PointSet } from './data';
import { outputAt, STOPS } from './model';

export type Tv = Pick<View, 'tr' | 'lang' | 'fmt'>;
export type Tone = 'info' | 'ok' | 'no';
export interface Message {
  text: string;
  tone: Tone;
}
type HasTheme = Pick<View, 'th'>;
export const mainColor = (v: HasTheme): string => v.th.series[0]!;
export const badColor = (v: HasTheme): string => v.th.series[1]!;
export const okColor = (v: HasTheme): string => v.th.series[2]!;
/** Farbe der Ausgabe 1 (Raute) und 0 (Kreis). */
export const outColor = (v: HasTheme, out: number): string => v.th.series[out ? 3 : 0]!;

/** Farbige Meldung mit Zeichen; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, m: Message, minH = 0): number {
  const col = m.tone === 'ok' ? okColor(v) : m.tone === 'no' ? badColor(v) : mainColor(v);
  const label = (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '') + m.text;
  let size = v.compact ? 13 : 14;
  if (wrap(v, label, w - 20, size, 600).length * size * 1.4 > minH && v.compact) size = 12;
  const lh = Math.round(size * 1.4);
  const lines = wrap(v, label, w - 20, size, 600).length;
  const h = Math.max(minH, lines * lh + 10);
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(x, y + 6, 3, h - 12);
  g.restore();
  paragraph(v, label, x + 11, y + (h - lines * lh) / 2, w - 20, { size, weight: 600 });
  return h;
}
export function titleRow(v: View, s: string, w: number, right = ''): void {
  text(v, s, 8, 21, { size: v.compact ? 14 : 16, weight: 700 });
  if (right) text(v, right, w - 8, 21, { size: 12.5, weight: 600, align: 'right', color: v.th.muted });
}
/** Heller Kasten als Untergrund. */
export function panel(v: View, r: Rect): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.05 : 0.025);
  g.fill();
  g.restore();
}

/** Zeichen einer Ausgabe: Raute für 1, Kreis für 0; hohl = gewünschte, aber nicht erreichte Ausgabe. */
export function marker(v: View, out: number, x: number, y: number, r: number, o: { hollow?: boolean } = {}): void {
  const g = v.g;
  const col = outColor(v, out);
  g.save();
  g.beginPath();
  if (out) {
    const d = r * 1.25;
    g.moveTo(x, y - d);
    g.lineTo(x + d, y);
    g.lineTo(x, y + d);
    g.lineTo(x - d, y);
    g.closePath();
  } else g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = o.hollow ? v.th.bg : col;
  g.fill();
  g.strokeStyle = o.hollow ? col : v.th.bg;
  g.lineWidth = o.hollow ? 2 : 1;
  g.stroke();
  g.restore();
}
/** Legende der beiden Gruppen (Soll); gibt die Breite zurück. */
export function setLegend(v: View, set: PointSet, x: number, y: number): number {
  let cx = x;
  for (const t of [1, 0] as const) {
    marker(v, t, cx + 6, y, 5);
    const name = (t ? set.one : set.zero)[v.lang];
    text(v, name, cx + 17, y + 0.5, { size: 12, weight: 500, base: 'middle' });
    cx += 17 + measure(v, name, 12, 500) + 12;
  }
  return cx - x;
}

/* ------------------------------------------------------------------ */
/* Netzbild                                                             */
/* ------------------------------------------------------------------ */

export interface NetLook {
  /** Werte je Schicht (mit Eingabe); ohne Werte bleiben die Kreise leer. */
  values?: readonly (readonly number[])[];
  /** Gewähltes Neuron: Schicht (0 = erste versteckte) und Nummer. */
  selected?: readonly [number, number] | null;
  /** Nur diese Verbindung hervorheben: Schicht, Neuron, Eingang. */
  edge?: readonly [number, number, number];
  tap?: boolean;
  hidden?: boolean;
}
/** Name eines Neurons, z. B. „Neuron 2“, „Neuron 1.3“ oder „Ausgabe“. */
export function neuronName(v: Tv, sizes: readonly number[], layer: number, j: number): string {
  if (layer === sizes.length - 2) return v.tr('outNeuron');
  return v.tr('neuron', { n: sizes.length > 3 ? `${layer + 1}.${j + 1}` : j + 1 });
}
/** Netz mit allen Verbindungen: dick = großer Betrag, gestrichelt = negativ. */
export function drawNet(v: View, r: Rect, sizes: readonly number[], net: Network | null, look: NetLook = {}): void {
  const g = v.g;
  const most = Math.max(...sizes);
  const rad = Math.max(7, Math.min(22, (r.h / most) * 0.4, r.w / sizes.length / 3.2));
  const px = (k: number) => r.x + rad + 2 + (k * (r.w - 2 * rad - 4)) / (sizes.length - 1);
  const gap = (n: number) => Math.min(rad * 3.4, (r.h - 2 * rad) / Math.max(1, n - 1));
  const py = (k: number, j: number) => r.y + r.h / 2 + (j - (sizes[k]! - 1) / 2) * gap(sizes[k]!);
  const sel = look.selected;
  for (let k = 0; k + 1 < sizes.length; k++)
    for (let j = 0; j < sizes[k + 1]!; j++)
      for (let i = 0; i < sizes[k]!; i++) {
        const w = net ? net.w[k]![j]![i]! : 0;
        const { edge } = look;
        const on = edge ? edge[0] === k && edge[1] === j && edge[2] === i : !sel || (sel[0] === k && sel[1] === j);
        const col = !net ? v.th.muted : w < 0 ? badColor(v) : okColor(v);
        g.save();
        g.strokeStyle = withAlpha(col, on ? 0.9 : 0.22);
        g.lineWidth = net ? Math.max(0.8, Math.min(5.5, Math.abs(w) * 1.1)) : 1.2;
        g.setLineDash(net && w < 0 ? [5, 4] : []);
        g.beginPath();
        g.moveTo(px(k) + rad, py(k, i));
        g.lineTo(px(k + 1) - rad, py(k + 1, j));
        g.stroke();
        g.restore();
      }
  sizes.forEach((n, k) => {
    for (let j = 0; j < n; j++) {
      const x = px(k);
      const y = py(k, j);
      const a = look.values?.[k]?.[j];
      const chosen = sel && k === sel[0] + 1 && j === sel[1];
      g.save();
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      g.fillStyle = v.th.bg;
      g.fill();
      if (a !== undefined && !(look.hidden && k > 0)) {
        g.fillStyle = withAlpha(outColor(v, a >= (k === sizes.length - 1 ? 0.5 : 0) ? 1 : 0), 0.1 + 0.4 * Math.min(1, Math.abs(k === sizes.length - 1 ? 2 * a - 1 : a)));
        g.fill();
      }
      g.strokeStyle = chosen ? mainColor(v) : withAlpha(v.th.text, 0.55);
      g.lineWidth = chosen ? 3.5 : 1.4;
      g.stroke();
      g.restore();
      const label = k === 0 && a === undefined ? `x${j ? '₂' : '₁'}` : a === undefined ? '' : look.hidden && k > 0 ? '?' : v.fmt.num(a, 2);
      if (label && rad >= 14) text(v, label, x, y + 0.5, { size: rad >= 18 ? 12.5 : 11, weight: 700, align: 'center', base: 'middle' });
      if (k === 0 && a !== undefined && rad >= 14) text(v, `x${j ? '₂' : '₁'}`, x, y - rad - 5, { size: 12, weight: 700, align: 'center', color: v.th.muted });
      if (look.tap && k > 0) {
        const h = Math.max(46, Math.min(2 * rad + 8, gap(n)));
        const name = neuronName(v, sizes, k - 1, j);
        v.hit(`neu-${k - 1}.${j}`, { x: x - Math.max(23, rad + 4), y: y - h / 2, w: Math.max(46, 2 * rad + 8), h }, a === undefined || look.hidden ? name : `${name}: ${v.fmt.num(a, 2)}`);
      }
    }
  });
}

/* ------------------------------------------------------------------ */
/* Karte der Ausgaben                                                   */
/* ------------------------------------------------------------------ */

export interface MapLook {
  rows: PointSet['train'];
  /** Netz; `null` zeigt nur die Punkte. */
  net: Network | null;
  mini?: boolean;
  /** Frei gewählte Stelle. */
  mark?: readonly number[] | null;
  tap?: boolean;
  /** Punkte mit falscher Beschriftung kennzeichnen. */
  flipped?: readonly number[];
  /** Falsch eingeordnete Punkte einkreisen. */
  rings?: boolean;
}
/** Farbiger Hintergrund = Ausgabe des Netzes, Linie = Ausgabe 0,5, darauf die Punkte. */
export function drawMap(v: View, r: Rect, set: PointSet, look: MapLook): void {
  const g = v.g;
  const th = v.th;
  const m = look.mini;
  const p: Rect = m ? r : { x: r.x + 28, y: r.y + 18, w: r.w - 34, h: r.h - 50 };
  const [lo, hi] = [-0.04, 1.04];
  const px = (x: number) => p.x + ((x - lo) / (hi - lo)) * p.w;
  const py = (y: number) => p.y + p.h - ((y - lo) / (hi - lo)) * p.h;
  g.save();
  g.beginPath();
  g.rect(p.x, p.y, p.w, p.h);
  g.clip();
  const { net } = look;
  if (net) {
    const n = m ? 22 : 34;
    const at = (i: number) => lo + (i / n) * (hi - lo);
    // Werte an den Gitterecken; Felder nehmen den Mittelwert, die Grenzlinie wird dazwischen berechnet
    const z = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => outputAt(net, [at(i), at(j)])));
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const a = (z[i]![j]! + z[i + 1]![j]! + z[i]![j + 1]! + z[i + 1]![j + 1]!) / 4;
        const x0 = Math.round(px(at(i)));
        const y0 = Math.round(py(at(j + 1)));
        g.fillStyle = withAlpha(outColor(v, a >= 0.5 ? 1 : 0), (th.dark ? 0.12 : 0.06) + Math.abs(a - 0.5) * (th.dark ? 0.55 : 0.45));
        g.fillRect(x0, y0, Math.round(px(at(i + 1))) - x0, Math.round(py(at(j))) - y0);
      }
    g.strokeStyle = withAlpha(th.text, 0.9);
    g.lineWidth = m ? 1.6 : 2.2;
    g.beginPath();
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const c = [
          [at(i), at(j), z[i]![j]!],
          [at(i + 1), at(j), z[i + 1]![j]!],
          [at(i + 1), at(j + 1), z[i + 1]![j + 1]!],
          [at(i), at(j + 1), z[i]![j + 1]!],
        ] as const;
        const cut: [number, number][] = [];
        c.forEach(([x, y, a], k) => {
          const [x2, y2, b] = c[(k + 1) % 4]!;
          if (a >= 0.5 === b >= 0.5) return;
          const t = (0.5 - a) / (b - a);
          cut.push([px(x + t * (x2 - x)), py(y + t * (y2 - y))]);
        });
        for (let k = 0; k + 1 < cut.length; k += 2) {
          g.moveTo(...cut[k]!);
          g.lineTo(...cut[k + 1]!);
        }
      }
    g.stroke();
  }
  g.restore();
  g.save();
  g.strokeStyle = withAlpha(th.text, 0.6);
  g.lineWidth = 1.2;
  g.strokeRect(p.x, p.y, p.w, p.h);
  g.restore();
  if (!m) {
    for (const t of [0, 0.5, 1]) {
      text(v, v.fmt.num(t, 1), px(t), p.y + p.h + 14, { size: 11.5, align: 'center', color: th.muted });
      text(v, v.fmt.num(t, 1), p.x - 4, py(t) + 0.5, { size: 11.5, align: 'right', base: 'middle', color: th.muted });
    }
    text(v, `${set.inputs[0][v.lang]} x₁ →`, p.x + p.w, p.y + p.h + 29, { size: 12, weight: 600, align: 'right', color: th.muted });
    text(v, `↑ ${set.inputs[1][v.lang]} x₂`, r.x, r.y + 11, { size: 12, weight: 600, color: th.muted });
  }
  const size = m ? 3 : 5;
  look.rows.forEach((q, i) => {
    const x = px(q.x[0]!);
    const y = py(q.x[1]!);
    marker(v, q.t, x, y, size);
    const ring = (col: string, rad: number, dash: number[]) => {
      g.save();
      g.strokeStyle = col;
      g.lineWidth = m ? 1.4 : 2;
      g.setLineDash(dash);
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    };
    if (look.flipped?.includes(i)) {
      g.save();
      g.strokeStyle = withAlpha(th.text, 0.9);
      g.lineWidth = 1.6;
      g.strokeRect(x - size - 4, y - size - 4, 2 * size + 8, 2 * size + 8);
      g.restore();
    }
    if (look.rings && net && (outputAt(net, q.x) >= 0.5 ? 1 : 0) !== q.t) ring(badColor(v), size + 4, []);
    if (look.tap) v.hit(`pt-${i}`, { x: x - 23, y: y - 23, w: 46, h: 46 }, v.tr('point', { a: v.fmt.num(q.x[0]!, 2), b: v.fmt.num(q.x[1]!, 2), t: (q.t ? set.one : set.zero)[v.lang] }));
  });
  if (look.mark) {
    const x = px(look.mark[0]!);
    const y = py(look.mark[1]!);
    g.save();
    for (const [w, c] of [
      [5, th.bg],
      [2.4, th.text],
    ] as const) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.arc(x, y, 9, 0, Math.PI * 2);
      g.moveTo(x - 15, y);
      g.lineTo(x - 5, y);
      g.moveTo(x + 5, y);
      g.lineTo(x + 15, y);
      g.moveTo(x, y - 15);
      g.lineTo(x, y - 5);
      g.moveTo(x, y + 5);
      g.lineTo(x, y + 15);
      g.stroke();
    }
    g.restore();
  }
}

/* ------------------------------------------------------------------ */
/* Fehlerkurve                                                          */
/* ------------------------------------------------------------------ */

export interface CurveLook {
  train: readonly number[];
  test?: readonly number[] | null;
  /** Bis zu dieser Epoche zeichnen. */
  epoch: number;
  /** Rechtes Ende der Achse. */
  end: number;
  /** Achse mit gleich breiten Spalten je Halt (0, 10, 30, 100 …), antippbar. */
  stops?: boolean;
  hidden?: boolean;
  /** Epoche mit dem kleinsten Testfehler. */
  best?: number | null;
  mini?: boolean;
}
const TOP = 0.52;
export function drawCurve(v: View, r: Rect, look: CurveLook): void {
  const g = v.g;
  const th = v.th;
  const m = look.mini;
  const p: Rect = m ? { x: r.x + 2, y: r.y + 2, w: r.w - 4, h: r.h - 4 } : { x: r.x + 30, y: r.y + 18, w: r.w - 36, h: r.h - 34 };
  const last = STOPS.length - 1;
  const px = (e: number) => {
    if (!look.stops) return p.x + (e / look.end) * p.w;
    let i = STOPS.findIndex((s) => s >= e);
    if (i < 0) i = last;
    const pos = i ? i - 1 + (e - STOPS[i - 1]!) / (STOPS[i]! - STOPS[i - 1]!) : 0;
    return p.x + ((pos + 0.5) / STOPS.length) * p.w;
  };
  const py = (e: number) => p.y + p.h - (Math.min(e, TOP) / TOP) * p.h;
  g.save();
  if (look.stops) {
    const w = p.w / STOPS.length;
    STOPS.forEach((s, i) => {
      if (s === look.epoch) {
        g.fillStyle = withAlpha(mainColor(v), th.dark ? 0.24 : 0.12);
        g.fillRect(p.x + i * w, p.y, w, p.h);
      }
      text(v, v.fmt.num(s), p.x + (i + 0.5) * w, p.y + p.h + 14, { size: 11.5, align: 'center', weight: s === look.epoch ? 700 : 400, color: th.muted });
      // Schmal wären die Spalten zu eng für den Finger; dort gibt es eigene Knöpfe
      if (!v.compact) v.hit(`stop-${s}`, { x: p.x + i * w, y: p.y, w, h: p.h + 16 }, v.tr('epoch', { n: v.fmt.num(s) }));
    });
  }
  g.strokeStyle = withAlpha(th.text, 0.14);
  g.lineWidth = 1;
  if (!m)
    for (const e of [0, 0.2, 0.4]) {
      g.beginPath();
      g.moveTo(p.x, py(e));
      g.lineTo(p.x + p.w, py(e));
      g.stroke();
      text(v, v.fmt.num(e, 1), p.x - 4, py(e) + 0.5, { size: 11, align: 'right', base: 'middle', color: th.muted });
    }
  g.strokeStyle = withAlpha(th.text, 0.55);
  g.beginPath();
  g.moveTo(p.x, p.y);
  g.lineTo(p.x, p.y + p.h);
  g.lineTo(p.x + p.w, p.y + p.h);
  g.stroke();
  g.restore();
  if (look.hidden) {
    text(v, '?', p.x + p.w / 2, p.y + p.h / 2, { size: 20, weight: 700, align: 'center', base: 'middle', color: th.muted });
    return;
  }
  const line = (list: readonly number[], col: string, dash: number[]) => {
    g.save();
    g.strokeStyle = col;
    g.lineWidth = m ? 2 : 2.4;
    g.setLineDash(dash);
    g.lineJoin = 'round';
    g.beginPath();
    for (let e = 0; e <= look.epoch; e++) {
      if (e) g.lineTo(px(e), py(list[e]!));
      else g.moveTo(px(e), py(list[e]!));
    }
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = col;
    g.beginPath();
    g.arc(px(look.epoch), py(list[look.epoch]!), m ? 2.5 : 4, 0, Math.PI * 2);
    g.fill();
    g.restore();
  };
  if (look.best !== undefined && look.best !== null) {
    const x = px(look.best);
    g.save();
    g.strokeStyle = okColor(v);
    g.setLineDash([3, 3]);
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x, p.y);
    g.lineTo(x, p.y + p.h);
    g.stroke();
    g.restore();
  }
  if (look.test) line(look.test, badColor(v), [6, 4]);
  line(look.train, mainColor(v), []);
  if (m) return;
  let x = p.x + p.w;
  for (const [key, col, dash] of [...(look.test ? [['lineTest', badColor(v), [6, 4]] as const] : []), ['lineTrain', mainColor(v), []] as const]) {
    const s = v.tr(key);
    const w = measure(v, s, 12, 600);
    text(v, s, x, r.y + 11, { size: 12, weight: 600, align: 'right' });
    g.save();
    g.strokeStyle = col;
    g.lineWidth = 2.4;
    g.setLineDash([...dash]);
    g.beginPath();
    g.moveTo(x - w - 26, r.y + 7);
    g.lineTo(x - w - 5, r.y + 7);
    g.stroke();
    g.restore();
    x -= w + 38;
  }
  text(v, v.tr('errAxis'), r.x, r.y + 11, { size: 12, weight: 600, color: th.muted });
}
