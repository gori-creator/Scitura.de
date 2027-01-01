/** Zeichnungen: Haut unter der Lupe, Atmungsorgane, Gelege, Kaulquappe. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { label, measure, photo, type PanelView } from '../../../sim-core/bio';
import type { Cls, Tadpole } from './model';

const TAU = Math.PI * 2;
type G = CanvasRenderingContext2D;
/** feste Streuwerte, damit nichts flackert */
const rnd = (i: number): number => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const clip = (g: G, r: Rect, rad: number, draw: () => void): void => {
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, rad);
  g.clip();
  draw();
  g.restore();
};
const fillBox = (g: G, r: Rect, a: string, b: string): void => {
  const c = g.createLinearGradient(0, r.y, 0, r.y + r.h);
  c.addColorStop(0, a);
  c.addColorStop(1, b);
  g.fillStyle = c;
  g.fillRect(r.x, r.y, r.w, r.h);
};
const ell = (g: G, x: number, y: number, a: number, b: number, rot = 0): void => {
  g.beginPath();
  g.ellipse(x, y, a, b, rot, 0, TAU);
};

/** Beschriftung mit Linie zum Punkt */
export function pointer(v: PanelView, r: Rect, text: string, x0: number, y: number, tx: number, ty: number): void {
  const g = v.g;
  const w = measure(v, text, 13.5, 650) + 16;
  const x = Math.max(r.x + w / 2 + 6, Math.min(r.x + r.w - w / 2 - 6, x0));
  for (const [c, lw] of [[v.th.dark ? '#10161f' : '#ffffff', 4], [v.th.text, 1.6]] as const) {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(tx, ty);
    g.stroke();
  }
  ell(g, tx, ty, 3.5, 3.5);
  g.fillStyle = v.th.text;
  g.fill();
  // Schild, damit die Schrift auf jedem Grund lesbar ist
  roundRect(g, x - w / 2, y - 12, w, 24, 8);
  g.fillStyle = withAlpha(v.th.dark ? '#10161f' : '#ffffff', 0.9);
  g.fill();
  label(v, text, x, y, { size: 13.5, weight: 650, align: 'center' });
}

/* ---------- Haut ---------- */
/** zeichnet den Ausschnitt und gibt zwei Zeigepunkte zurück */
export function skin(v: PanelView, r: Rect, c: Cls): readonly [readonly [number, number], readonly [number, number]] {
  const g = v.g;
  const P = (a: number, b: number): readonly [number, number] => [r.x + r.w * a, r.y + r.h * b];
  const s = Math.min(r.w, r.h);
  clip(g, r, 12, () => {
    if (c === 'f') {
      fillBox(g, r, '#b98d3f', '#d9c48a');
      const d = s / 4.6;
      const rows = Math.ceil(r.h / (d * 0.62)) + 1;
      const cols = Math.ceil(r.w / d) + 2;
      for (let i = cols; i >= -1; i--)
        for (let j = 0; j <= rows; j++) {
          const x = r.x + (i + 0.2) * d * 0.8;
          const y = r.y + (j + (i % 2 ? 0.5 : 0)) * d * 0.9;
          const q = g.createRadialGradient(x - d * 0.2, y, d * 0.05, x, y, d * 0.75);
          q.addColorStop(0, '#f2e6bb');
          q.addColorStop(0.7, '#c9a558');
          q.addColorStop(1, '#8a6427');
          g.fillStyle = q;
          ell(g, x, y, d * 0.72, d * 0.56);
          g.fill();
          g.strokeStyle = 'rgba(90,60,20,0.55)';
          g.lineWidth = 1.4;
          g.stroke();
          // Wachstumsringe
          g.strokeStyle = 'rgba(110,78,30,0.25)';
          g.lineWidth = 1;
          for (const k of [0.3, 0.5]) {
            ell(g, x, y, d * k, d * k * 0.78);
            g.stroke();
          }
          if (rnd(i * 31 + j) > 0.8) {
            g.fillStyle = rnd(i + j * 7) > 0.5 ? 'rgba(40,28,18,0.75)' : 'rgba(190,48,40,0.75)';
            ell(g, x, y, d * 0.24, d * 0.2);
            g.fill();
          }
        }
      const sh = g.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
      sh.addColorStop(0.2, 'rgba(255,255,255,0)');
      sh.addColorStop(0.4, 'rgba(230,248,255,0.5)');
      sh.addColorStop(0.52, 'rgba(255,255,255,0.05)');
      sh.addColorStop(0.75, 'rgba(220,244,255,0.32)');
      sh.addColorStop(0.9, 'rgba(255,255,255,0)');
      g.fillStyle = sh;
      g.fillRect(r.x, r.y, r.w, r.h);
    } else if (c === 'a') {
      fillBox(g, r, '#9c8246', '#77683a');
      for (let i = 0; i < 15; i++) {
        g.fillStyle = `rgba(58,44,22,${0.35 + rnd(i) * 0.3})`;
        ell(g, r.x + rnd(i + 40) * r.w, r.y + rnd(i + 80) * r.h, s * (0.05 + rnd(i + 9) * 0.09), s * (0.04 + rnd(i + 5) * 0.06), rnd(i) * 3);
        g.fill();
      }
      // Drüsen: kleine Höcker mit Öffnung
      for (let i = 0; i < 46; i++) {
        const x = r.x + rnd(i + 200) * r.w;
        const y = r.y + rnd(i + 300) * r.h;
        if (Math.hypot(x - P(0.7, 0.5)[0], y - P(0.7, 0.5)[1]) < s * 0.08) continue;
        const d = s * (0.022 + rnd(i) * 0.014);
        g.fillStyle = 'rgba(214,190,126,0.75)';
        ell(g, x, y, d, d * 0.85);
        g.fill();
        g.fillStyle = 'rgba(50,38,18,0.8)';
        ell(g, x, y, d * 0.3, d * 0.3);
        g.fill();
      }
      // Wasserfilm
      for (let i = 0; i < 16; i++) {
        const x = r.x + rnd(i + 500) * r.w;
        const y = r.y + rnd(i + 600) * r.h;
        const d = s * (0.03 + rnd(i + 2) * 0.045);
        g.fillStyle = 'rgba(190,226,240,0.35)';
        ell(g, x, y, d * 1.25, d);
        g.fill();
        g.fillStyle = 'rgba(255,255,255,0.85)';
        ell(g, x - d * 0.4, y - d * 0.35, d * 0.28, d * 0.18, -0.5);
        g.fill();
      }
      g.fillStyle = '#d9bf80';
      ell(g, ...P(0.34, 0.62), s * 0.045, s * 0.04);
      g.fill();
      g.fillStyle = '#33260f';
      ell(g, ...P(0.34, 0.62), s * 0.014, s * 0.014);
      g.fill();
    } else if (c === 'r') {
      fillBox(g, r, '#3c4a24', '#4d5a2c');
      const d = s / 4.4;
      for (let j = -1; j * d * 0.72 < r.h + d; j++)
        for (let i = -1; i * d < r.w + d; i++) {
          const x = r.x + (i + (j % 2 ? 0.5 : 0)) * d;
          const y = r.y + j * d * 0.72;
          const k = rnd(i * 17 + j * 3);
          const q = g.createLinearGradient(x, y - d / 2, x, y + d / 2);
          q.addColorStop(0, k > 0.72 ? '#8a6a3a' : '#9dbb4c');
          q.addColorStop(1, k > 0.72 ? '#5a4122' : '#62802c');
          g.fillStyle = q;
          g.beginPath();
          for (let a = 0; a < 6; a++) {
            const t = (a * Math.PI) / 3 + Math.PI / 6;
            g.lineTo(x + Math.cos(t) * d * 0.53, y + Math.sin(t) * d * 0.45);
          }
          g.closePath();
          g.fill();
          g.strokeStyle = 'rgba(232,242,190,0.45)';
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(x - d * 0.3, y);
          g.lineTo(x + d * 0.3, y);
          g.stroke();
        }
    } else if (c === 'v') {
      fillBox(g, r, v.th.dark ? '#2b3a4c' : '#dbe9f3', v.th.dark ? '#22303f' : '#eef5f9');
      // eine Schwungfeder, schräg
      g.save();
      const len = Math.hypot(r.w, r.h) * 0.92;
      g.translate(r.x + r.w * 0.08, r.y + r.h * 0.9);
      g.rotate(-Math.atan2(r.h * 0.8, r.w * 0.86));
      const half = s * 0.25;
      const n = 90;
      const edge = (t: number): number => half * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.12) / 0.88)) ** 0.8) ** 0.55;
      for (const side of [-1, 1] as const) {
        const k = side > 0 ? 1 : 0.6;
        g.save();
        g.beginPath();
        g.moveTo(0.12 * len, 0);
        for (let i = 0; i <= 80; i++) {
          const t = 0.12 + (0.88 * i) / 80;
          g.lineTo(t * len, side * k * edge(t));
        }
        g.closePath();
        g.fillStyle = '#33363c';
        g.fill();
        g.clip();
        g.strokeStyle = '#4d5159';
        g.lineWidth = (len / n) * 0.5;
        for (let i = 0; i < n; i++) {
          const x = (i / n) * len;
          g.beginPath();
          g.moveTo(x, 0);
          g.quadraticCurveTo(x + half * 0.3, side * half * 0.5, x + half * 0.9, side * half * 1.1);
          g.stroke();
        }
        g.restore();
      }
      // flaumiger Ansatz
      g.strokeStyle = '#8f939b';
      g.lineWidth = 1.2;
      for (let i = 0; i < 26; i++) {
        const x = len * (0.1 + 0.05 * rnd(i));
        g.beginPath();
        g.moveTo(x, 0);
        g.quadraticCurveTo(x + 8, (rnd(i + 7) - 0.5) * half * 1.2, x + 18 + rnd(i) * 14, (rnd(i + 3) - 0.5) * half * 1.8);
        g.stroke();
      }
      g.fillStyle = '#e9e2cf';
      g.beginPath();
      g.moveTo(0, -s * 0.014);
      g.lineTo(len, -1);
      g.lineTo(len, 1);
      g.lineTo(0, s * 0.014);
      g.closePath();
      g.fill();
      g.strokeStyle = '#9a8f74';
      g.lineWidth = 1;
      g.stroke();
      g.restore();
    } else {
      const y = r.y + r.h * 0.6;
      fillBox(g, r, v.th.dark ? '#2b3a4c' : '#e3eef5', v.th.dark ? '#33424f' : '#f5f8fa');
      const q = g.createLinearGradient(0, y, 0, r.y + r.h);
      q.addColorStop(0, '#f1c9ae');
      q.addColorStop(0.3, '#e8ab8c');
      q.addColorStop(1, '#f3dd9c');
      g.fillStyle = q;
      g.fillRect(r.x, y, r.w, r.y + r.h - y);
      g.fillStyle = '#dba283';
      g.fillRect(r.x, y, r.w, Math.max(3, s * 0.018));
      const n = Math.max(7, Math.round(r.w / (s * 0.11)));
      for (let i = 0; i < n; i++) {
        const x = r.x + ((i + 0.5) / n) * r.w;
        const deep = y + r.h * 0.2;
        const len = r.h * (0.42 + rnd(i) * 0.14);
        g.fillStyle = '#c98363';
        g.beginPath();
        g.ellipse(x - 2, (y + deep) / 2 + 3, s * 0.022, (deep - y) / 2 + 6, 0.06, 0, TAU);
        g.fill();
        g.fillStyle = '#8d4a33';
        ell(g, x - 4, deep, s * 0.026, s * 0.026);
        g.fill();
        g.strokeStyle = i % 3 ? '#a8622c' : '#7d451d';
        g.lineWidth = s * 0.016;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x - 4, deep);
        g.quadraticCurveTo(x, y - len * 0.5, x + s * 0.13, y - len);
        g.stroke();
      }
    }
  });
  if (c === 'f') return [P(0.3, 0.5), P(0.62, 0.42)];
  if (c === 'a') return [P(0.34, 0.62), P(0.7, 0.5)];
  if (c === 'r') {
    const d = s / 4.4;
    return [
      [r.x + d * 1.5, r.y + d * 0.72 * 3],
      [r.x + d * (Math.floor((r.w * 0.66) / d) + 0.5), r.y + d * 0.72 * 2 + d * 0.36 * 0],
    ];
  }
  if (c === 'v') return [P(0.44, 0.515), P(0.7, 0.42)];
  const n = Math.max(7, Math.round(r.w / (s * 0.11)));
  return [
    [r.x + (2.5 / n) * r.w + s * 0.03, r.y + r.h * 0.38],
    [r.x + (Math.floor(n * 0.68) + 0.5) * (r.w / n) - 4, r.y + r.h * 0.8],
  ];
}

/* ---------- Atmung ---------- */
const o2 = (g: G, x: number, y: number, r: number, a = 1): void => {
  g.globalAlpha = a;
  g.fillStyle = '#3f8fe0';
  ell(g, x, y, r, r);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.75)';
  ell(g, x - r * 0.3, y - r * 0.3, r * 0.3, r * 0.3);
  g.fill();
  g.globalAlpha = 1;
};
const PINK = '#e58d8d';
const DEEP = '#b9474d';

/** Atmungsorgan; gibt zwei Zeigepunkte zurück */
type Points = readonly [readonly [number, number], readonly [number, number]];
export function organ(v: PanelView, r: Rect, c: Cls): Points {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.clip();
  const p = drawOrgan(v, r, c);
  g.restore();
  return p;
}
function drawOrgan(v: PanelView, r: Rect, c: Cls): Points {
  const g = v.g;
  const t = v.still ? 0.3 : v.time;
  const s = Math.min(r.w * 0.8, r.h);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const X = (a: number): number => cx + a * s;
  const Y = (b: number): number => cy + b * s;
  const breath = (1 - Math.cos(t * 1.7)) / 2;
  const tube = (pts: readonly (readonly [number, number])[], w: number, col: string): void => {
    g.strokeStyle = col;
    g.lineWidth = w * s;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    pts.forEach(([a, b], i) => (i ? g.lineTo(X(a), Y(b)) : g.moveTo(X(a), Y(b))));
    g.stroke();
  };
  const rings = (x: number, y0: number, y1: number, w: number): void => {
    g.strokeStyle = '#8fa3b5';
    g.lineWidth = 2;
    for (let y = y0; y < y1; y += 0.035) {
      g.beginPath();
      g.moveTo(X(x - w / 2), Y(y));
      g.lineTo(X(x + w / 2), Y(y));
      g.stroke();
    }
  };
  if (c === 'f') {
    clip(g, r, 12, () => fillBox(g, r, v.th.dark ? '#1c4058' : '#cdeaf6', v.th.dark ? '#173447' : '#a5d6ea'));
    // Kopf mit offenem Maul nach links
    g.beginPath();
    g.moveTo(X(-0.52), Y(-0.06));
    g.bezierCurveTo(X(-0.35), Y(-0.32), X(0.05), Y(-0.42), X(0.56), Y(-0.36));
    g.lineTo(X(0.56), Y(0.36));
    g.bezierCurveTo(X(0.1), Y(0.42), X(-0.3), Y(0.32), X(-0.48), Y(0.12));
    g.lineTo(X(-0.28), Y(0.03));
    g.closePath();
    const q = g.createLinearGradient(0, Y(-0.4), 0, Y(0.4));
    q.addColorStop(0, '#8d7440');
    q.addColorStop(0.55, '#cfab5b');
    q.addColorStop(1, '#f0e0b0');
    g.fillStyle = q;
    g.fill();
    g.strokeStyle = '#5b4722';
    g.lineWidth = 2;
    g.stroke();
    // Kiemenhöhle
    g.fillStyle = '#7d2f33';
    ell(g, X(0.14), Y(0.05), s * 0.19, s * 0.25);
    g.fill();
    for (let k = 0; k < 4; k++) {
      const x = 0.03 + k * 0.075;
      for (let i = 0; i < 17; i++) {
        const a = -1.15 + (2.3 * i) / 16;
        const bx = x - 0.05 + Math.cos(a) * 0.07;
        const by = 0.05 + Math.sin(a) * 0.19;
        g.strokeStyle = '#f0676b';
        g.lineWidth = s * 0.012;
        g.beginPath();
        g.moveTo(X(bx), Y(by));
        g.lineTo(X(bx + 0.06), Y(by + Math.sin(a) * 0.03));
        g.stroke();
      }
      g.strokeStyle = '#f6ddd4';
      g.lineWidth = s * 0.016;
      g.beginPath();
      g.ellipse(X(x - 0.05), Y(0.05), s * 0.07, s * 0.19, 0, -1.2, 1.2);
      g.stroke();
    }
    // Auge
    g.fillStyle = '#f3e7b8';
    ell(g, X(-0.2), Y(-0.13), s * 0.05, s * 0.05);
    g.fill();
    g.fillStyle = '#15120c';
    ell(g, X(-0.2), Y(-0.13), s * 0.028, s * 0.028);
    g.fill();
    // Wasser mit Sauerstoff: an den Kiemen verschwindet ein Teil
    for (let i = 0; i < 18; i++) {
      const u = (t * 0.16 + i / 18) % 1;
      const lane = (rnd(i) - 0.5) * 2;
      const x = -0.72 + u * 1.25;
      const y = x < -0.3 ? 0.05 + lane * 0.1 : x < 0.3 ? 0.05 + lane * 0.05 + lane * 0.11 * Math.min(1, (x + 0.3) * 3) : 0.05 + lane * 0.16 + (x - 0.3) * 0.5;
      const fade = x > 0.12 && i % 3 ? Math.max(0, 1 - (x - 0.12) * 9) : 1;
      if (fade > 0) o2(g, X(x), Y(y), s * 0.016, fade);
    }
    return [
      [X(0.2), Y(-0.1)],
      [X(-0.6), Y(0.05)],
    ];
  }
  clip(g, r, 12, () => fillBox(g, r, v.th.dark ? '#22303f' : '#e6f0f6', v.th.dark ? '#1d2936' : '#f4f8fa'));
  const sac = (x: number, y: number, a: number, b: number, rot: number, grow: number): void => {
    const q = g.createRadialGradient(X(x), Y(y), 2, X(x), Y(y), b * s * 1.2);
    q.addColorStop(0, '#f8c9c4');
    q.addColorStop(1, PINK);
    g.fillStyle = q;
    ell(g, X(x), Y(y), a * s * grow, b * s * grow, rot);
    g.fill();
    g.strokeStyle = DEEP;
    g.lineWidth = 2.5;
    g.stroke();
  };
  const grow = 0.93 + 0.12 * breath;
  if (c === 'a') {
    // Körperumriss des Frosches von oben
    g.fillStyle = '#a99152';
    g.strokeStyle = '#5d4d24';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(X(0), Y(-0.47));
    g.bezierCurveTo(X(0.22), Y(-0.44), X(0.2), Y(-0.2), X(0.3), Y(0));
    g.bezierCurveTo(X(0.4), Y(0.25), X(0.22), Y(0.46), X(0), Y(0.46));
    g.bezierCurveTo(X(-0.22), Y(0.46), X(-0.4), Y(0.25), X(-0.3), Y(0));
    g.bezierCurveTo(X(-0.2), Y(-0.2), X(-0.22), Y(-0.44), X(0), Y(-0.47));
    g.fill();
    g.stroke();
    for (const d of [-1, 1]) {
      g.fillStyle = '#e0c04e';
      ell(g, X(d * 0.13), Y(-0.32), s * 0.045, s * 0.045);
      g.fill();
      g.fillStyle = '#15120c';
      ell(g, X(d * 0.13), Y(-0.32), s * 0.026, s * 0.02);
      g.fill();
    }
    tube([[0, -0.24], [0, -0.14]], 0.05, '#e0d2b4');
    tube([[0, -0.14], [-0.1, -0.06]], 0.035, '#e0d2b4');
    tube([[0, -0.14], [0.1, -0.06]], 0.035, '#e0d2b4');
    sac(-0.13, 0.1, 0.09, 0.19, 0.12, grow);
    sac(0.13, 0.1, 0.09, 0.19, -0.12, grow);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU + 0.2;
      const u = (t * 0.3 + rnd(i)) % 1;
      const d = 1.5 - u * 0.62;
      o2(g, X(Math.cos(a) * 0.34 * d), Y(0.1 + Math.sin(a) * 0.36 * d), s * 0.016, u > 0.85 ? (1 - u) / 0.15 : 1);
    }
    return [
      [X(-0.13), Y(0.1)],
      [X(0.32), Y(0.12)],
    ];
  }
  if (c === 'r') {
    tube([[0, -0.46], [0, -0.2]], 0.07, '#e0d2b4');
    rings(0, -0.45, -0.21, 0.07);
    tube([[0, -0.2], [-0.17, -0.08]], 0.05, '#e0d2b4');
    tube([[0, -0.2], [0.17, -0.08]], 0.05, '#e0d2b4');
    for (const d of [-1, 1]) {
      sac(d * 0.2, 0.15, 0.16, 0.29, 0, grow);
      // Falten ragen von der Wand nach innen
      g.strokeStyle = DEEP;
      g.lineWidth = s * 0.011;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU;
        g.beginPath();
        g.moveTo(X(d * 0.2 + Math.cos(a) * 0.16 * grow), Y(0.15 + Math.sin(a) * 0.29 * grow));
        g.lineTo(X(d * 0.2 + Math.cos(a) * 0.1 * grow), Y(0.15 + Math.sin(a) * 0.2 * grow));
        g.stroke();
      }
    }
    for (let i = 0; i < 8; i++) {
      const u = (t * 0.27 + i / 8) % 1;
      const d = i % 2 ? 1 : -1;
      const a = Math.min(1, u * 2);
      const b = Math.max(0, u * 2 - 1);
      o2(g, X(d * 0.2 * b), Y(-0.46 + a * 0.28 + b * 0.3), s * 0.017);
    }
    return [
      [X(-0.31), Y(0.18)],
      [X(0), Y(-0.34)],
    ];
  }
  if (c === 'v') {
    const air = (x: number, y: number, a: number, b: number, k: number): void => {
      g.fillStyle = v.th.dark ? 'rgba(150,200,230,0.35)' : 'rgba(130,190,225,0.42)';
      ell(g, X(x), Y(y), a * s * k, b * s * k);
      g.fill();
      g.strokeStyle = '#5c9dc4';
      g.lineWidth = 2;
      g.stroke();
    };
    const k = 0.84 + 0.24 * breath;
    air(-0.33, -0.05, 0.13, 0.17, k);
    air(0.36, 0.12, 0.19, 0.2, k);
    air(-0.28, 0.24, 0.13, 0.11, k);
    tube([[-0.55, -0.42], [-0.3, -0.3], [0, -0.2], [0.3, 0]], 0.05, '#e0d2b4');
    // starre Lunge mit feinen Röhren
    g.fillStyle = PINK;
    roundRect(g, X(-0.2), Y(-0.12), 0.38 * s, 0.24 * s, 0.07 * s);
    g.fill();
    g.strokeStyle = DEEP;
    g.lineWidth = 2.5;
    g.stroke();
    g.lineWidth = s * 0.01;
    for (let i = 1; i < 8; i++) {
      g.beginPath();
      g.moveTo(X(-0.17), Y(-0.12 + i * 0.03));
      g.lineTo(X(0.15), Y(-0.12 + i * 0.03));
      g.stroke();
    }
    // Weg: Luftröhre, hinterer Luftsack, Lunge, vorderer Luftsack, hinaus
    const way: readonly (readonly [number, number])[] = [[-0.55, -0.42], [0, -0.2], [0.34, 0.08], [0.16, 0.02], [-0.18, 0.02], [-0.33, -0.05], [-0.34, -0.3], [-0.6, -0.36]];
    for (let i = 0; i < 14; i++) {
      const u = ((t * 0.09 + i / 14) % 1) * (way.length - 1);
      const j = Math.floor(u);
      const [p, q] = [way[j]!, way[j + 1]!];
      const f = u - j;
      if (i % 2 && u > 3.5) continue; // dieser Anteil ist ins Blut übergegangen
      o2(g, X(p[0] + (q[0] - p[0]) * f), Y(p[1] + (q[1] - p[1]) * f), s * 0.017);
    }
    return [
      [X(-0.05), Y(0.09)],
      [X(0.4), Y(0.2)],
    ];
  }
  tube([[0, -0.47], [0, -0.22]], 0.07, '#e0d2b4');
  rings(0, -0.46, -0.23, 0.07);
  for (const d of [-1, 1]) {
    g.fillStyle = withAlpha(PINK, 0.35);
    g.beginPath();
    g.moveTo(X(d * 0.08), Y(-0.24));
    g.bezierCurveTo(X(d * 0.3 * grow), Y(-0.34 * grow), X(d * 0.46 * grow), Y(0.1), X(d * 0.4 * grow), Y(0.42 * grow));
    g.bezierCurveTo(X(d * 0.3), Y(0.36), X(d * 0.14), Y(0.34), X(d * 0.07), Y(0.24));
    g.closePath();
    g.fill();
    g.strokeStyle = DEEP;
    g.lineWidth = 2.5;
    g.stroke();
    const ends: [number, number][] = [[0.15, -0.14], [0.29, -0.08], [0.2, 0.04], [0.35, 0.08], [0.16, 0.18], [0.29, 0.22], [0.37, 0.3]];
    for (const [x, y] of ends) {
      tube([[0, -0.22], [d * 0.1, -0.06], [d * x, y]], 0.014, '#e0d2b4');
    }
    for (const [x, y] of ends)
      for (let i = 0; i < 7; i++) {
        const a = (i / 6) * TAU;
        const q = i === 6 ? 0 : 0.032 * grow;
        g.fillStyle = '#f19a98';
        ell(g, X(d * x + Math.cos(a) * q), Y(y + Math.sin(a) * q), s * 0.021 * grow, s * 0.021 * grow);
        g.fill();
        g.strokeStyle = DEEP;
        g.lineWidth = 1;
        g.stroke();
      }
  }
  for (let i = 0; i < 8; i++) {
    const u = (t * 0.27 + i / 8) % 1;
    const d = i % 2 ? 1 : -1;
    const a = Math.min(1, u * 2);
    const b = Math.max(0, u * 2 - 1);
    o2(g, X(d * 0.16 * b), Y(-0.47 + a * 0.25 + b * 0.24), s * 0.017);
  }
  return [
    [X(-0.35), Y(0.08)],
    [X(0), Y(-0.35)],
  ];
}

/* ---------- Gelege ---------- */
export function clutch(v: PanelView, r: Rect, c: Cls): void {
  const g = v.g;
  const X = (a: number): number => r.x + r.w * a;
  const Y = (b: number): number => r.y + r.h * b;
  const s = Math.min(r.w * 0.7, r.h);
  clip(g, r, 12, () => {
    if (c === 'f' || c === 'a') fillBox(g, r, v.th.dark ? '#1d4a5e' : '#c4e6ee', v.th.dark ? '#17384a' : '#8cc4d3');
    if (c === 'f') {
      for (let i = 0; i < 90; i++) {
        const d = s * (0.04 + rnd(i) * 0.05);
        const x = X(rnd(i + 11));
        const y = Y(0.7 + 0.34 * rnd(i + 50)) + Math.abs(x - X(0.5)) * -0.12;
        g.fillStyle = ['#9a948a', '#b9b1a3', '#7f7c78', '#c4b596'][i % 4]!;
        ell(g, x, y, d * 1.25, d * 0.85, rnd(i) * 2);
        g.fill();
      }
      for (let i = 0; i < 70; i++) {
        const a = rnd(i + 700) * TAU;
        const q = Math.sqrt(rnd(i + 800));
        const x = X(0.5) + Math.cos(a) * q * s * 0.33;
        const y = Y(0.72) + Math.sin(a) * q * s * 0.11;
        const d = s * 0.026;
        const k = g.createRadialGradient(x - d * 0.3, y - d * 0.3, 1, x, y, d);
        k.addColorStop(0, '#ffe3b0');
        k.addColorStop(1, '#e8832d');
        g.fillStyle = k;
        ell(g, x, y, d, d);
        g.fill();
      }
      photo(v, 'forelle', { x: X(0.5) - s * 0.46, y: Y(0.06), w: s * 0.92, h: s * 0.52 });
    } else if (c === 'a') {
      for (let i = 0; i < 170; i++) {
        const a = rnd(i + 20) * TAU;
        const q = Math.sqrt(rnd(i + 90));
        const x = X(0.5) + Math.cos(a) * q * Math.min(r.w * 0.42, s * 0.9);
        const y = Y(0.52) + Math.sin(a) * q * s * 0.36;
        const d = s * 0.055;
        g.fillStyle = 'rgba(235,248,250,0.34)';
        ell(g, x, y, d, d);
        g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.5)';
        g.lineWidth = 1;
        g.stroke();
        g.fillStyle = '#1d1a16';
        ell(g, x, y, d * 0.33, d * 0.33);
        g.fill();
      }
    } else if (c === 'r') {
      fillBox(g, r, v.th.dark ? '#6b5836' : '#ecd9ab', v.th.dark ? '#4f4027' : '#d2b67c');
      for (let i = 0; i < 160; i++) {
        g.fillStyle = i % 2 ? 'rgba(120,90,40,0.3)' : 'rgba(255,246,214,0.35)';
        ell(g, X(rnd(i)), Y(rnd(i + 400)), 2, 1.6);
        g.fill();
      }
      g.fillStyle = 'rgba(84,60,26,0.5)';
      ell(g, X(0.5), Y(0.6), s * 0.47, s * 0.27);
      g.fill();
      const at = [[-0.28, 0], [-0.1, -0.1], [0.1, -0.12], [0.28, -0.02], [-0.18, 0.12], [0.01, 0.03], [0.2, 0.11], [0.02, 0.17]];
      at.forEach(([x, y], i) => egg(g, X(0.5) + x! * s, Y(0.59) + y! * s, s * 0.095, s * 0.06, rnd(i) * 1.2 - 0.6, '#fffdf4', '#d9ccac'));
    } else if (c === 'v') {
      fillBox(g, r, v.th.dark ? '#2e4232' : '#d3e5c6', v.th.dark ? '#26362a' : '#b7d0a5');
      const nest = (a: number, b: number, n: number, off: number): void => {
        for (let i = 0; i < n; i++) {
          const w = (i / n) * TAU + rnd(i + off) * 0.3;
          const k = a + rnd(i + off + 9) * (b - a);
          g.strokeStyle = ['#7a5a34', '#9b7748', '#5f4426', '#b08f5d'][i % 4]!;
          g.lineWidth = s * 0.011;
          g.beginPath();
          g.ellipse(X(0.5) + (rnd(i) - 0.5) * 8, Y(0.56) + (rnd(i + 2) - 0.5) * 8, s * k, s * k * 0.68, 0, w, w + 0.9);
          g.stroke();
        }
      };
      g.fillStyle = '#4d3820';
      ell(g, X(0.5), Y(0.56), s * 0.5, s * 0.34);
      g.fill();
      nest(0.34, 0.52, 260, 0);
      g.fillStyle = '#3a2a17';
      ell(g, X(0.5), Y(0.57), s * 0.33, s * 0.21);
      g.fill();
      const at = [[-0.13, -0.05], [0.07, -0.08], [-0.05, 0.08], [0.15, 0.05]];
      at.forEach(([x, y], i) => {
        const ex = X(0.5) + x! * s;
        const ey = Y(0.57) + y! * s;
        egg(g, ex, ey, s * 0.115, s * 0.082, i * 0.7 - 0.8, '#a9d8cf', '#6ba79d');
        g.fillStyle = 'rgba(120,76,48,0.6)';
        for (let k = 0; k < 26; k++) {
          const a = rnd(k + i * 50) * TAU;
          const q = Math.sqrt(rnd(k + i * 50 + 20)) * 0.07;
          ell(g, ex + Math.cos(a) * q * s, ey + Math.sin(a) * q * s, s * 0.006, s * 0.005);
          g.fill();
        }
      });
    } else {
      fillBox(g, r, v.th.dark ? '#26384a' : '#dcecf5', v.th.dark ? '#2c4054' : '#eef6fa');
      g.fillStyle = v.th.dark ? '#4a4a2c' : '#cdbf86';
      g.fillRect(r.x, Y(0.7), r.w, r.h * 0.3);
      const big = Math.min(r.h * 0.72, r.w * 0.42);
      photo(v, 'igel', { x: X(0.03), y: Y(0.84) - big, w: big, h: big });
      const w = Math.min((r.w * 0.97 - big - 8) / 5.2, big * 0.36);
      for (let i = 0; i < 5; i++) {
        const q: Rect = { x: X(0.03) + big + 4 + i * (w + 2), y: Y(0.84) - w + (i % 2) * 5 + 2, w, h: w };
        if (!photo(v, 'igeljunge', q)) photo(v, 'igel', q);
      }
    }
  });
}
function egg(g: G, x: number, y: number, a: number, b: number, rot: number, hi: string, lo: string): void {
  const q = g.createRadialGradient(x - a * 0.3, y - b * 0.4, 1, x, y, a * 1.05);
  q.addColorStop(0, hi);
  q.addColorStop(1, lo);
  g.fillStyle = q;
  ell(g, x, y, a, b, rot);
  g.fill();
}

/* ---------- Kaulquappe ---------- */
/** Seitenansicht, Kopf nach links; (x, y) Körpermitte, s Länge mit Schwanz */
export function drawTadpole(v: PanelView, x: number, y: number, s: number, q: Tadpole): void {
  const g = v.g;
  const L0 = s * q.size;
  const b = L0 * 0.17;
  const wag = v.still ? 0.3 : Math.sin(v.time * 7) * (0.35 + 0.65 * q.tail);
  const end = x + b + L0 * 0.62 * q.tail;
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (q.tail > 0.02) {
    const m = (x + b * 0.6 + end) / 2;
    const fin = b * 0.95 * (0.4 + 0.6 * q.tail);
    // Flossensaum
    g.fillStyle = 'rgba(160,140,92,0.55)';
    g.beginPath();
    g.moveTo(x + b * 0.5, y - b * 0.55);
    g.quadraticCurveTo(m, y - fin * 1.25 + wag * b * 0.3, end, y + wag * b * 0.8);
    g.quadraticCurveTo(m, y + fin * 1.25 + wag * b * 0.3, x + b * 0.5, y + b * 0.55);
    g.fill();
    // Muskelstrang, läuft spitz aus
    const tip = end - b * 0.25;
    const yTip = y + wag * b * 0.7;
    const yMid = y + wag * b * 0.25;
    g.fillStyle = '#4f4225';
    g.beginPath();
    g.moveTo(x + b * 0.5, y - b * 0.38);
    g.quadraticCurveTo(m, yMid - b * 0.24, tip, yTip);
    g.quadraticCurveTo(m, yMid + b * 0.24, x + b * 0.5, y + b * 0.38);
    g.fill();
  }
  const leg = (px: number, k: number, back: boolean): void => {
    if (k <= 0) return;
    const l = b * (back ? 1.55 : 0.95) * k;
    g.strokeStyle = '#6b5a31';
    g.lineWidth = b * (back ? 0.25 : 0.2) * (0.5 + 0.5 * k);
    g.beginPath();
    g.moveTo(px, y + b * 0.55);
    if (back) {
      g.lineTo(px - l * 0.45, y + b * 0.55 + l * 0.42);
      g.lineTo(px + l * 0.35, y + b * 0.55 + l * 0.72);
      g.lineTo(px - l * 0.2, y + b * 0.55 + l * 0.95);
    } else {
      g.lineTo(px + l * 0.25, y + b * 0.55 + l * 0.5);
      g.lineTo(px - l * 0.2, y + b * 0.55 + l * 0.95);
    }
    g.stroke();
  };
  leg(x + b * 0.95, q.hind, true);
  const body = g.createRadialGradient(x - b * 0.3, y - b * 0.5, 1, x, y, b * 1.5);
  body.addColorStop(0, '#9b8350');
  body.addColorStop(1, '#3d331d');
  g.fillStyle = body;
  ell(g, x, y, b * (1.25 + 0.15 * (1 - q.tail)), b * (0.95 - 0.12 * q.fore));
  g.fill();
  leg(x - b * 0.25, q.fore, false);
  if (q.gills > 0) {
    g.strokeStyle = '#d2605c';
    g.lineWidth = Math.max(1.5, b * 0.09);
    for (let i = 0; i < 5; i++) {
      const a = -1.2 + i * 0.35;
      const l = b * 0.95 * q.gills;
      g.beginPath();
      g.moveTo(x - b * 0.35, y);
      g.quadraticCurveTo(x - b * 0.1, y + Math.sin(a) * l * 0.4 - l * 0.2, x + Math.cos(a) * l * 0.7, y + Math.sin(a) * l * 1.1);
      g.stroke();
    }
  }
  g.fillStyle = '#e7cd6a';
  ell(g, x - b * 0.72, y - b * 0.3, b * 0.2, b * 0.2);
  g.fill();
  g.fillStyle = '#111';
  ell(g, x - b * 0.74, y - b * 0.3, b * 0.11, b * 0.11);
  g.fill();
  g.strokeStyle = '#1d180c';
  g.lineWidth = Math.max(1.2, b * 0.06);
  g.beginPath();
  g.moveTo(x - b * 1.18, y + b * 0.18);
  g.quadraticCurveTo(x - b * 0.95, y + b * 0.34, x - b * 0.7, y + b * 0.26);
  g.stroke();
  g.restore();
}

/** Teich im Querschnitt mit Pflanzen; gibt die Wasserhöhe zurück */
export function pond(v: PanelView, r: Rect, level: number): number {
  const g = v.g;
  const y = r.y + r.h * level;
  fillBox(g, r, v.th.dark ? '#23384b' : '#dcecf5', v.th.dark ? '#2b4357' : '#eff7fb');
  const q = g.createLinearGradient(0, y, 0, r.y + r.h);
  q.addColorStop(0, v.th.dark ? '#2b6679' : '#a8dbe4');
  q.addColorStop(1, v.th.dark ? '#173c49' : '#5fa6b4');
  g.fillStyle = q;
  g.fillRect(r.x, y, r.w, r.h);
  g.fillStyle = 'rgba(255,255,255,0.5)';
  g.fillRect(r.x, y, r.w, 2);
  for (let i = 0; i < 7; i++) {
    const x = r.x + r.w * (0.05 + 0.15 * i + 0.04 * rnd(i));
    const h = r.h * (0.16 + 0.2 * rnd(i + 3));
    g.strokeStyle = withAlpha('#3f7d3c', 0.8);
    g.lineWidth = 4;
    g.lineCap = 'round';
    const w = v.still ? 0 : Math.sin(v.time + i) * 5;
    g.beginPath();
    g.moveTo(x, r.y + r.h);
    g.quadraticCurveTo(x + 6, r.y + r.h - h / 2, x + w, r.y + r.h - h);
    g.stroke();
  }
  g.fillStyle = '#6d5c3c';
  g.beginPath();
  g.ellipse(r.x + r.w / 2, r.y + r.h + 8, r.w * 0.7, 20, 0, 0, TAU);
  g.fill();
  return y;
}
