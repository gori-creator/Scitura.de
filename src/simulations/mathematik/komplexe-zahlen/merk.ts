/**
 * Kleine Merkbilder unter der Textkarte: feste Beispielzeichnungen (Schema) je
 * Ansicht. Sie benutzen bewusst nicht die Zahlen der Aufgabe und verraten so nichts.
 */
import { drawCard, roundRect, subText, withAlpha, type Rect } from '../../../sim-core';
import { abs, add, c, conj, mapZ, neg, polarDeg, type C, type MapKind } from './model';

export interface MerkTheme {
  dark: boolean;
  bg: string;
  text: string;
  muted: string;
  grid: string;
  font: string;
  series: readonly string[];
}

export interface Merk {
  title: string;
  caption: string;
  paint: (g: CanvasRenderingContext2D, r: Rect, t: MerkTheme) => void;
}

/** Zeichnet die Merkkarte in `r` (Überschrift, Bild, ein Satz darunter). */
export function drawMerk(g: CanvasRenderingContext2D, t: MerkTheme, r: Rect, m: Merk): void {
  drawCard(g, r, t);
  const fit = (s: string, weight: number, size: number) => {
    let z = size;
    g.font = `${weight} ${z}px ${t.font}`;
    while (z > 12 && g.measureText(s).width > r.w - 24) g.font = `${weight} ${(z -= 0.5)}px ${t.font}`;
    return z;
  };
  g.save();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  fit(m.title, 700, 13);
  g.fillStyle = t.text;
  g.fillText(m.title, r.x + r.w / 2, r.y + 18);
  fit(m.caption, 500, 12.5);
  g.fillStyle = t.muted;
  g.fillText(m.caption, r.x + r.w / 2, r.y + r.h - 15);
  g.restore();
  m.paint(g, { x: r.x + 10, y: r.y + 32, w: r.w - 20, h: r.h - 60 }, t);
}

/** Abbildung Zahlenebene → Zeichenfläche; `ext` ist der größte darzustellende Betrag. */
function frame(g: CanvasRenderingContext2D, r: Rect, t: MerkTheme, box: [number, number, number, number]) {
  const [x0, x1, y0, y1] = box;
  const s = Math.min(r.w / (x1 - x0), r.h / (y1 - y0));
  const ox = r.x + r.w / 2 - ((x0 + x1) / 2) * s;
  const oy = r.y + r.h / 2 + ((y0 + y1) / 2) * s;
  const P = (z: C): [number, number] => [ox + z.re * s, oy - z.im * s];
  const path = (pts: readonly C[], col: string, width = 2, dash: number[] = []) => {
    g.save();
    g.strokeStyle = col;
    g.lineWidth = width;
    g.setLineDash(dash);
    g.beginPath();
    pts.forEach((z, i) => (i ? g.lineTo(...P(z)) : g.moveTo(...P(z))));
    g.stroke();
    g.restore();
  };
  const axes = () => {
    path([c(x0, 0), c(x1, 0)], t.grid, 1.2);
    path([c(0, y0), c(0, y1)], t.grid, 1.2);
  };
  const arrow = (from: C, to: C, col: string, dash: number[] = []) => {
    const [ax, ay] = P(from);
    const [bx, by] = P(to);
    const a = Math.atan2(by - ay, bx - ax);
    path([from, to], col, 2.4, dash);
    g.save();
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(bx, by);
    g.lineTo(bx - 9 * Math.cos(a - 0.4), by - 9 * Math.sin(a - 0.4));
    g.lineTo(bx - 9 * Math.cos(a + 0.4), by - 9 * Math.sin(a + 0.4));
    g.fill();
    g.restore();
  };
  const dot = (z: C, col: string) => {
    g.save();
    g.fillStyle = col;
    g.beginPath();
    g.arc(...P(z), 4.5, 0, 2 * Math.PI);
    g.fill();
    g.restore();
  };
  /** Beschriftung mit Versatz in Pixeln, bleibt innerhalb der Fläche. */
  const label = (z: C, s2: string, col: string, dx = 0, dy = 0) => {
    const [px, py] = P(z);
    g.save();
    g.font = `700 12px ${t.font}`;
    const w = g.measureText(s2).width;
    const x = Math.min(r.x + r.w - w / 2, Math.max(r.x + w / 2, px + dx));
    const y = Math.min(r.y + r.h - 7, Math.max(r.y + 7, py + dy));
    g.restore();
    subText(g, s2, x, y, { size: 12, family: t.font, weight: 700, color: col, align: 'center' });
  };
  const arc = (rad: number, from: number, to: number, col: string) => {
    const pts: C[] = [];
    const n = Math.ceil(Math.abs(to - from) / 6);
    for (let i = 0; i <= n; i++) pts.push(polarDeg(rad, from + ((to - from) * i) / n));
    path(pts, col, 1.8);
  };
  return { P, path, axes, arrow, dot, label, arc, s };
}

const O = c(0);

/** Rechenarten: Addieren/Subtrahieren als Pfeilkette, Mal/Geteilt als Drehstreckung. */
export function opMerk(op: string, title: string, caption: string): Merk {
  return {
    title,
    caption,
    paint: (g, r, t) => {
      const [cz, cw, cr] = [t.series[0]!, t.series[1]!, t.series[4]!];
      if (op === 'add' || op === 'sub') {
        const z = c(1.9, 0.5);
        const w = c(0.5, 1.3);
        const v = op === 'add' ? w : neg(w);
        const sum = add(z, v);
        const f = frame(g, r, t, [-0.6, 2.8, op === 'add' ? -0.25 : -1.1, op === 'add' ? 2.1 : 1.5]);
        f.axes();
        f.arrow(O, z, cz);
        if (op === 'sub') f.arrow(O, w, withAlpha(cw, 0.45));
        f.arrow(z, sum, cw, [5, 4]);
        f.arrow(O, sum, cr);
        f.label(z, 'z', cz, 12, 6);
        f.label(op === 'add' ? add(z, c(w.re / 2, w.im / 2)) : add(z, c(v.re / 2, v.im / 2)), op === 'add' ? 'w' : '−w', cw, 16, 0);
        f.label(sum, op === 'add' ? 'z + w' : 'z − w', cr, -6, op === 'add' ? -10 : 12);
        return;
      }
      if (op === 'conj') {
        const z = c(1.5, 1);
        const f = frame(g, r, t, [-0.4, 2.2, -1.2, 1.2]);
        f.axes();
        f.path([z, conj(z)], t.muted, 1.4, [4, 4]);
        f.arrow(O, z, cz);
        f.arrow(O, conj(z), cr);
        f.label(z, 'z', cz, 14, 0);
        f.label(conj(z), 'z̄', cr, 14, 0);
        return;
      }
      if (op === 'pow') {
        const pts = [1, 2, 3, 4].map((n) => polarDeg(1.17 ** n, 35 * n));
        const f = frame(g, r, t, [-1.8, 1.7, -0.2, 1.9]);
        f.axes();
        const spiral: C[] = [];
        for (let i = 0; i <= 80; i++) spiral.push(polarDeg(1.17 ** (i / 20), (35 * i) / 20));
        f.path(spiral, t.muted, 1.3, [4, 4]);
        pts.forEach((q, i) => {
          f.arrow(O, q, i ? cr : cz);
          f.label(q, ['z', 'z²', 'z³', 'z⁴'][i]!, i ? cr : cz, i < 2 ? 13 : -8, i < 2 ? -2 : -11);
        });
        return;
      }
      // Mal: Winkel addieren; Geteilt: Winkel abziehen
      const big = polarDeg(2.1, 70);
      const w = polarDeg(1.4, 40);
      const small = polarDeg(1.5, 30);
      const [a, res] = op === 'mul' ? [small, big] : [big, small];
      const f = frame(g, r, t, [-0.5, 2.1, -0.15, 2.15]);
      f.axes();
      f.arrow(O, a, cz);
      f.arrow(O, w, cw);
      f.arrow(O, res, cr);
      f.arc(0.55, 0, 30, op === 'mul' ? cz : cr);
      f.arc(0.8, 30, 70, cw);
      f.label(a, 'z', cz, 11, -3);
      f.label(w, 'w', cw, 13, -2);
      f.label(res, op === 'mul' ? 'z · w' : 'z : w', cr, op === 'mul' ? -18 : 18, op === 'mul' ? 2 : 6);
    },
  };
}

/** Besondere Winkel: 1, i, −1, −i auf dem Einheitskreis. */
export function circleMerk(title: string, caption: string): Merk {
  return {
    title,
    caption,
    paint: (g, r, t) => {
      const f = frame(g, r, t, [-2.1, 2.1, -1.4, 1.4]);
      f.axes();
      f.arc(1, 0, 360, t.muted);
      f.arc(0.45, 0, 90, t.series[3]!);
      const names = ['1 = 0°', 'i = 90°', '−1 = 180°', '−i = 270°'];
      names.forEach((n, i) => {
        const q = polarDeg(1, 90 * i);
        f.dot(q, t.series[0]!);
        f.label(q, n, t.text, [30, 30, -36, 34][i]!, [-10, -9, -10, 8][i]!);
      });
    },
  };
}

/** Lage der zwei Lösungen je nach Vorzeichen von D; `active` hebt einen Fall hervor. */
export function discMerk(title: string, caption: string, active: number | null): Merk {
  return {
    title,
    caption,
    paint: (g, r, t) => {
      const w = r.w / 3;
      const sets: C[][] = [[c(-0.6), c(0.6)], [c(0.3)], [c(0.3, 0.7), c(0.3, -0.7)]];
      sets.forEach((pts, i) => {
        const cell = { x: r.x + i * w + 3, y: r.y, w: w - 6, h: r.h };
        if (active === i) {
          g.save();
          g.fillStyle = withAlpha(t.series[4]!, t.dark ? 0.2 : 0.1);
          roundRect(g, cell.x, cell.y, cell.w, cell.h, 8);
          g.fill();
          g.restore();
        }
        const f = frame(g, { x: cell.x + 4, y: cell.y + 4, w: cell.w - 8, h: cell.h - 24 }, t, [-1, 1, -1, 1]);
        f.axes();
        for (const q of pts) f.dot(q, active === null || active === i ? t.series[4]! : t.muted);
        subText(g, ['D > 0', 'D = 0', 'D < 0'][i]!, cell.x + cell.w / 2, cell.y + cell.h - 10, { size: 12, family: t.font, weight: 700, color: active === i ? t.text : t.muted, align: 'center' });
      });
    },
  };
}

/** n-te Wurzeln als regelmäßiges n-Eck. */
export function polygonMerk(n: number, title: string, caption: string): Merk {
  return {
    title,
    caption,
    paint: (g, r, t) => {
      const f = frame(g, r, t, [-1.3, 1.3, -1.15, 1.15]);
      f.axes();
      f.arc(1, 0, 360, t.muted);
      const pts = Array.from({ length: n }, (_, i) => polarDeg(1, 15 + (360 * i) / n));
      f.path([...pts, pts[0]!], t.series[4]!, 2);
      for (const q of pts) f.dot(q, t.series[4]!);
    },
  };
}

/** Matrix: ihre Spalten sind die Bilder von 1 und i. */
export function matrixMerk(title: string, caption: string): Merk {
  return {
    title,
    caption,
    paint: (g, r, t) => {
      const z = polarDeg(1.6, 30);
      const iz = polarDeg(1.6, 120);
      const f = frame(g, r, t, [-1.5, 2, -0.25, 2.4]);
      f.axes();
      f.path([O, z, add(z, iz), iz, O], withAlpha(t.series[0]!, 0.6), 1.4, [4, 4]);
      f.arrow(O, c(1), t.muted);
      f.arrow(O, c(0, 1), t.muted);
      f.arrow(O, z, t.series[2]!);
      f.arrow(O, iz, t.series[1]!);
      f.label(c(1), '1', t.muted, -2, 11);
      f.label(c(0, 1), 'i', t.muted, 9, -4);
      f.label(z, 'z = a + bi', t.series[2]!, 6, -12);
      f.label(iz, 'i · z', t.series[1]!, -20, -2);
    },
  };
}

/** Vorher/nachher: ein Beispielkreis und -punkt unter f. */
export function mapMerk(kind: MapKind, w: C, title: string, caption: string): Merk {
  return {
    title,
    caption,
    paint: (g, r, t) => {
      const z = kind === 'exp' ? c(0.5, 0.9) : polarDeg(kind === 'sq' || kind === 'inv' ? 1.35 : 1.25, 40);
      const rad = abs(z);
      const circle = Array.from({ length: 73 }, (_, i) => polarDeg(rad, i * 5));
      const half = (r.w - 24) / 2;
      const panel = (x: number, pts: C[], q: C, col: string, name: string) => {
        const ext = Math.max(1.1, ...pts.map(abs), abs(q)) * 1.12;
        const box = { x, y: r.y, w: half, h: r.h - 18 };
        const f = frame(g, box, t, [-ext, ext, -ext, ext]);
        f.axes();
        f.path(pts, withAlpha(col, 0.55), 1.6);
        f.arrow(O, q, col);
        subText(g, name, x + half / 2, r.y + r.h - 8, { size: 12, family: t.font, weight: 700, color: col, align: 'center' });
      };
      const img = circle.map((q) => mapZ(kind, q, w)).filter((q): q is C => !!q);
      panel(r.x, circle, z, t.series[0]!, 'z');
      panel(r.x + half + 24, img, mapZ(kind, z, w) ?? z, t.series[4]!, 'f(z)');
      subText(g, '→', r.x + r.w / 2, r.y + (r.h - 18) / 2, { size: 18, family: t.font, weight: 700, color: t.muted, align: 'center' });
    },
  };
}

/** Punktmengen: was der Ausdruck in der Ungleichung misst. */
export function setMerk(kind: string, title: string, caption: string): Merk {
  return {
    title,
    caption,
    paint: (g, r, t) => {
      const [col, hi] = [t.series[0]!, t.series[3]!];
      const f = frame(g, r, t, [-0.4, 3, -0.3, 1.9]);
      f.axes();
      const a = c(0.7, 0.5);
      const z = c(2.3, 1.4);
      if (kind === 'half') {
        f.path([z, c(z.re)], t.muted, 1.4, [4, 4]);
        f.path([O, c(z.re)], hi, 3);
        f.dot(z, col);
        f.label(z, 'z', col, 12, -4);
        f.label(c(z.re / 2), 'Re(z)', hi, 0, -10);
        return;
      }
      if (kind === 'bisect') {
        const b = c(2.4, 0.3);
        const d = c(b.re - a.re, b.im - a.im);
        const mid = c((a.re + b.re) / 2, (a.im + b.im) / 2);
        const q = c(mid.re - d.im * 0.55, mid.im + d.re * 0.55);
        f.path([a, q, b], hi, 2);
        for (const [pt, n, dx] of [[a, 'a', -11], [b, 'b', 11], [q, 'z', 12]] as const) {
          f.dot(pt, col);
          f.label(pt, n, col, dx, -3);
        }
        return;
      }
      if (kind === 'sector') {
        f.path([a, c(3, a.im)], t.muted, 1.4, [4, 4]);
        const phi = (Math.atan2(z.im - a.im, z.re - a.re) * 180) / Math.PI;
        f.path(Array.from({ length: 13 }, (_, i) => add(a, polarDeg(0.65, (phi * i) / 12))), hi, 2);
      }
      f.path([a, z], hi, 2.4);
      f.dot(a, col);
      f.dot(z, col);
      f.label(a, 'a', col, -11, 0);
      f.label(z, 'z', col, 12, -4);
      f.label(c((a.re + z.re) / 2, (a.im + z.im) / 2), kind === 'sector' ? 'arg(z − a)' : '|z − a|', hi, kind === 'sector' ? 34 : -22, kind === 'sector' ? 8 : -10);
    },
  };
}

/** |zₙ| je Schritt als Balken mit der Fluchtgrenze 2. */
export function orbitMerk(values: number[], title: string, caption: string): Merk {
  return {
    title,
    caption,
    paint: (g, r, t) => {
      const top = 2.6;
      const bx = r.x + 16;
      const bw = (r.w - 16) / values.length;
      const h = r.h - 8;
      const Y = (v: number) => r.y + 4 + h - (Math.min(v, top) / top) * h;
      g.save();
      values.forEach((v, i) => {
        g.fillStyle = v > 2 ? t.series[1]! : t.series[0]!;
        g.fillRect(bx + i * bw + bw * 0.15, Y(v), Math.max(1.5, bw * 0.7), Y(0) - Y(v));
      });
      g.strokeStyle = t.muted;
      g.setLineDash([5, 4]);
      g.beginPath();
      g.moveTo(bx, Y(2));
      g.lineTo(r.x + r.w, Y(2));
      g.stroke();
      g.setLineDash([]);
      g.beginPath();
      g.moveTo(bx, Y(0));
      g.lineTo(r.x + r.w, Y(0));
      g.stroke();
      g.restore();
      for (const v of [0, 2]) subText(g, String(v), r.x + 8, Y(v), { size: 12, family: t.font, weight: 600, color: t.muted, align: 'center' });
    },
  };
}

/** Farbschlüssel der Gebietsfärbung: Farbton = Winkel des Funktionswerts. */
export function wheelMerk(title: string, caption: string): Merk {
  return {
    title,
    caption,
    paint: (g, r, t) => {
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2;
      const R = Math.max(14, Math.min(r.h / 2 - 16, r.w / 2 - 40));
      g.save();
      for (let d = 0; d < 360; d += 4) {
        g.fillStyle = `hsl(${d} ${t.dark ? 55 : 60}% 55%)`;
        g.beginPath();
        g.moveTo(cx, cy);
        g.arc(cx, cy, R, (-(d + 5) * Math.PI) / 180, (-d * Math.PI) / 180);
        g.fill();
      }
      g.restore();
      const pos: [string, number, number][] = [['0°', R + 16, 0], ['90°', 0, -R - 9], ['180°', -R - 20, 0], ['270°', 0, R + 9]];
      for (const [s, dx, dy] of pos) subText(g, s, cx + dx, cy + dy, { size: 12, family: t.font, weight: 600, color: t.text, align: 'center' });
    },
  };
}
