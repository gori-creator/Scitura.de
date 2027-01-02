/** Gewebe im Schnitt: Wurzel, Stängel, Blatt, Baumstamm. Reihenfolge der Teile wie in `PARTS`. */
import { seededRandom, withAlpha, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { clipBox, disc, TAU, type Ctx } from './draw';
import type { Cut } from './model';
import { PARTS } from './names';

type Hit = (i: number, r: Rect) => void;
function ring(g: Ctx, x: number, y: number, r1: number, r0: number, color: string): void {
  g.beginPath();
  g.arc(x, y, r1, 0, TAU);
  if (r0 > 0) g.arc(x, y, r0, 0, TAU, true);
  g.fillStyle = color;
  g.fill('evenodd');
}
/** runde Zellen in einem Kreisring */
function cells(g: Ctx, x: number, y: number, r1: number, r0: number, size: number, color: string, seed: number): void {
  const rnd = seededRandom(seed);
  g.strokeStyle = withAlpha('#3f5a2c', 0.4);
  g.lineWidth = 1;
  for (let r = r0 + size * 0.55; r < r1 - size * 0.3; r += size * 0.94) {
    const n = Math.max(1, Math.floor((TAU * r) / size));
    for (let i = 0; i < n; i++) {
      const a = ((i + rnd() * 0.3) / n) * TAU;
      g.beginPath();
      g.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, size * (0.42 + rnd() * 0.08), 0, TAU);
      g.fillStyle = color;
      g.fill();
      g.stroke();
    }
  }
}
const at = (x: number, y: number, s: number): Rect => ({ x: x - s, y: y - s, w: 2 * s, h: 2 * s });

/** sel −1: nichts hervorgehoben */
export function drawCut(v: PanelView, r: Rect, org: Cut, sel: number, hit: Hit): void {
  const g = v.g;
  const P = PARTS[org];
  const x = r.x + r.w / 2;
  const y = r.y + r.h / 2;
  const R = Math.min(r.w, r.h) / 2 - 6;
  const part = (i: number, draw: (c: string) => void): void => {
    g.save();
    g.globalAlpha = sel < 0 || sel === i ? 1 : 0.28;
    draw(P[i]!.color);
    g.restore();
  };
  const spokes = (n: number, turn: number, d: number): [number, number][] => Array.from({ length: n }, (_, i) => [x + Math.cos(turn + (i / n) * TAU) * d, y + Math.sin(turn + (i / n) * TAU) * d]);
  if (org === 'wurzel') {
    const B = R * 0.74;
    part(0, (c) => {
      const rnd = seededRandom(4);
      g.strokeStyle = v.th.dark ? c : '#b59f6a';
      g.lineWidth = Math.max(2, R * 0.016);
      g.lineCap = 'round';
      for (let i = 0; i < 44; i++) {
        const a = (i / 44) * TAU;
        const len = R * (0.14 + rnd() * 0.11);
        g.beginPath();
        g.moveTo(x + Math.cos(a) * B, y + Math.sin(a) * B);
        g.quadraticCurveTo(x + Math.cos(a + 0.04) * (B + len * 0.6), y + Math.sin(a + 0.04) * (B + len * 0.6), x + Math.cos(a + (rnd() - 0.5) * 0.12) * (B + len), y + Math.sin(a + (rnd() - 0.5) * 0.12) * (B + len));
        g.stroke();
      }
      ring(g, x, y, B, B * 0.94, '#c4ac74');
    });
    part(1, (c) => {
      ring(g, x, y, B * 0.94, B * 0.44, '#d3c08c');
      cells(g, x, y, B * 0.94, B * 0.44, R * 0.1, c, 7);
    });
    part(2, (c) => {
      ring(g, x, y, B * 0.45, B * 0.385, c);
      g.strokeStyle = '#5b4022';
      g.lineWidth = 1.5;
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * TAU;
        g.beginPath();
        g.moveTo(x + Math.cos(a) * B * 0.385, y + Math.sin(a) * B * 0.385);
        g.lineTo(x + Math.cos(a) * B * 0.45, y + Math.sin(a) * B * 0.45);
        g.stroke();
      }
    });
    ring(g, x, y, B * 0.385, 0, '#efe7c9');
    part(3, (c) => spokes(4, TAU / 8, B * 0.25).forEach(([a, b]) => {
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]]) disc(g, a + dx! * B * 0.05, b + dy! * B * 0.05, B * 0.036, c);
    }));
    part(4, (c) => {
      const tube = (a: number, b: number, s: number): void => {
        disc(g, a, b, s, c);
        disc(g, a, b, s * 0.62, '#dcebfb');
      };
      tube(x, y, B * 0.085);
      for (const k of [1, 2]) spokes(4, 0, B * (0.05 + k * 0.1)).forEach(([a, b]) => tube(a, b, B * (0.075 - k * 0.013)));
    });
    hit(0, { x: x - R, y: y - R, w: 2 * R, h: 2 * R });
    hit(1, at(x, y, B * 0.68));
    hit(2, at(x, y, B * 0.42));
    hit(3, at(x, y, B * 0.3));
    hit(4, { x: x - B * 0.33, y: y - B * 0.09, w: B * 0.66, h: B * 0.18 });
    hit(4, { x: x - B * 0.09, y: y - B * 0.33, w: B * 0.18, h: B * 0.66 });
  } else if (org === 'spross') {
    part(0, (c) => ring(g, x, y, R, R * 0.94, c));
    part(1, (c) => {
      ring(g, x, y, R * 0.94, R * 0.44, '#8fbd6b');
      cells(g, x, y, R * 0.94, R * 0.44, R * 0.1, c, 3);
    });
    part(5, (c) => {
      ring(g, x, y, R * 0.47, 0, '#cfdba6');
      cells(g, x, y, R * 0.47, 0, R * 0.13, c, 5);
    });
    const n = 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + 0.2;
      g.save();
      g.translate(x, y);
      g.rotate(a);
      const w = R * 0.13;
      part(4, (c) => {
        g.beginPath();
        g.ellipse(R * 0.54, 0, R * 0.14, w, 0, 0, TAU);
        g.fillStyle = withAlpha(c, 0.45);
        g.fill();
        for (const [px, py, s] of [[0.47, 0, 0.032], [0.53, -0.06, 0.036], [0.53, 0.05, 0.036], [0.6, -0.055, 0.03], [0.6, 0.05, 0.03], [0.59, 0, 0.028]] as const) {
          disc(g, px * R, py * R, s * R, c);
          disc(g, px * R, py * R, s * R * 0.6, '#dcebfb');
        }
      });
      part(3, (c) => {
        g.fillStyle = c;
        g.fillRect(R * 0.655, -w * 0.98, R * 0.028, w * 1.96);
      });
      part(2, (c) => {
        g.beginPath();
        g.ellipse(R * 0.685, 0, R * 0.12, w * 0.95, 0, -Math.PI / 2, Math.PI / 2);
        g.fillStyle = c;
        g.fill();
        for (const [px, py] of [[0.72, -0.06], [0.73, 0], [0.72, 0.06], [0.765, -0.02], [0.765, 0.035]] as const) disc(g, px * R, py * R, R * 0.016, '#fbe3c2');
      });
      g.restore();
    }
    hit(0, { x: x - R, y: y - R, w: 2 * R, h: 2 * R });
    hit(1, at(x, y, R * 0.68));
    hit(5, at(x, y, R * 0.38));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + 0.2;
      const on = (d: number, s: number) => at(x + Math.cos(a) * R * d, y + Math.sin(a) * R * d, R * s);
      hit(4, on(0.53, 0.1));
      hit(2, on(0.76, 0.07));
      hit(3, on(0.67, 0.035));
    }
  } else if (org === 'blatt') {
    const q: Rect = { x: r.x + 4, y: r.y + r.h * 0.06, w: r.w - 8, h: r.h * 0.88 };
    const Y = (k: number) => q.y + k * q.h;
    clipBox(v, q, () => {
      g.fillStyle = v.th.dark ? '#24405a' : '#dcedf7';
      g.fillRect(q.x, q.y, q.w, q.h);
      const cw = q.w / Math.round(q.w / Math.min(34, q.h * 0.13));
      part(0, (c) => {
        g.fillStyle = '#c9b65a';
        g.fillRect(q.x, Y(0.03), q.w, q.h * 0.025);
        for (let a = q.x; a < q.x + q.w - 1; a += cw * 1.3) {
          g.fillStyle = c;
          g.strokeStyle = '#7f9a58';
          g.lineWidth = 1.5;
          g.fillRect(a, Y(0.055), cw * 1.3, q.h * 0.085);
          g.strokeRect(a, Y(0.055), cw * 1.3, q.h * 0.085);
        }
      });
      part(1, (c) => {
        for (let a = q.x; a < q.x + q.w - 1; a += cw) {
          g.beginPath();
          g.ellipse(a + cw / 2, Y(0.3), cw * 0.44, q.h * 0.155, 0, 0, TAU);
          g.fillStyle = '#b9dc92';
          g.fill();
          g.strokeStyle = '#4c7a34';
          g.lineWidth = 1.5;
          g.stroke();
          for (let k = 0; k < 7; k++) disc(g, a + cw * (k % 2 ? 0.68 : 0.32), Y(0.19 + k * 0.037), cw * 0.13, c);
        }
      });
      part(2, (c) => {
        const rnd = seededRandom(12);
        for (let row = 0; row < 4; row++)
          for (let a = q.x + (row % 2) * cw * 0.7; a < q.x + q.w; a += cw * 1.45) {
            if (rnd() < 0.16) continue;
            const s = cw * (0.44 + rnd() * 0.16);
            const px = a + (rnd() - 0.5) * 8;
            const py = Y(0.51 + row * 0.1);
            g.beginPath();
            g.ellipse(px, py, s * 1.15, s * 0.85, rnd() * 3, 0, TAU);
            g.fillStyle = c;
            g.fill();
            g.strokeStyle = '#4c7a34';
            g.lineWidth = 1.5;
            g.stroke();
            for (let k = 0; k < 3; k++) disc(g, px + Math.cos(k * 2.1) * s * 0.5, py + Math.sin(k * 2.1) * s * 0.4, cw * 0.09, '#3f8a34');
          }
      });
      const vx = q.x + q.w * 0.3;
      const s = Math.min(q.h * 0.14, q.w * 0.14);
      part(3, (c) => {
        disc(g, vx, Y(0.6), s * 1.15, '#d3e6b4');
        g.beginPath();
        g.arc(vx, Y(0.6), s, Math.PI, 0);
        g.fillStyle = withAlpha(c, 0.55);
        g.fill();
        for (let k = 0; k < 5; k++) {
          disc(g, vx + (k - 2) * s * 0.35, Y(0.6) - s * (k % 2 ? 0.55 : 0.28), s * 0.17, c);
          disc(g, vx + (k - 2) * s * 0.35, Y(0.6) - s * (k % 2 ? 0.55 : 0.28), s * 0.1, '#dcebfb');
        }
        g.beginPath();
        g.arc(vx, Y(0.6), s, 0, Math.PI);
        g.fillStyle = '#e08a2c';
        g.fill();
      });
      const sx = q.x + q.w * 0.7;
      const gap = cw * 0.9;
      part(0, (c) => {
        for (let a = q.x; a < q.x + q.w - 1; a += cw * 1.3) {
          if (a + cw * 1.3 > sx - gap && a < sx + gap) continue;
          g.fillStyle = c;
          g.strokeStyle = '#7f9a58';
          g.lineWidth = 1.5;
          g.fillRect(a, Y(0.88), cw * 1.3, q.h * 0.075);
          g.strokeRect(a, Y(0.88), cw * 1.3, q.h * 0.075);
        }
      });
      part(4, (c) => {
        g.fillStyle = v.th.dark ? '#24405a' : '#dcedf7';
        g.fillRect(sx - gap * 0.9, Y(0.85), gap * 1.8, q.h * 0.11);
        for (const k of [-1, 1]) {
          g.beginPath();
          g.ellipse(sx + k * gap * 0.62, Y(0.915), gap * 0.4, q.h * 0.05, k * 0.25, 0, TAU);
          g.fillStyle = '#9fd274';
          g.fill();
          g.strokeStyle = c;
          g.lineWidth = 2.5;
          g.stroke();
          disc(g, sx + k * gap * 0.62, Y(0.915), gap * 0.12, c);
        }
        const t = v.still ? 0.4 : v.time;
        for (let k = 0; k < 4; k++) disc(g, sx + Math.sin(k * 2 + t) * 4, Y(0.86 + ((k * 0.25 + t * 0.2) % 1) * 0.14), 2.8, '#4a90d0');
      });
    });
    hit(0, { x: q.x, y: Y(0), w: q.w, h: q.h * 0.15 });
    hit(1, { x: q.x, y: Y(0.15), w: q.w, h: q.h * 0.3 });
    hit(2, { x: q.x, y: Y(0.45), w: q.w, h: q.h * 0.42 });
    hit(0, { x: q.x, y: Y(0.87), w: q.w, h: q.h * 0.13 });
    hit(3, at(q.x + q.w * 0.3, Y(0.6), Math.min(q.h * 0.14, q.w * 0.14) * 1.1));
    hit(4, { x: q.x + q.w * 0.7 - 34, y: Y(0.8), w: 68, h: q.h * 0.2 });
  } else {
    const img = v.image('baumscheibe');
    if (img) g.drawImage(img, x - R * 1.08, y - R * 1.12, R * 2.24, R * 2.24);
    const edge: readonly [number, number][] = [
      [1, 0.9],
      [0.9, 0.865],
      [0.865, 0.845],
      [0.845, 0],
    ];
    if (sel >= 0) {
      const [b, a] = edge[sel]!;
      // alles andere abdunkeln
      ring(g, x, y, R * 1.06, b * R, withAlpha(v.th.dark ? '#131b28' : '#ffffff', 0.72));
      if (a > 0) ring(g, x, y, a * R, 0, withAlpha(v.th.dark ? '#131b28' : '#ffffff', 0.72));
      ring(g, x, y, b * R, a * R, withAlpha(P[sel]!.color, sel === 3 ? 0.12 : 0.6));
    }
    edge.forEach(([b], i) => hit(i, at(x, y, b * R * (i === 0 ? 1 : i === 3 ? 0.66 : 0.72))));
    for (const k of [-1, 1]) hit(1, { x: x + k * R * 0.885 - 9, y: y - R * 0.3, w: 18, h: R * 0.6 });
  }
}
