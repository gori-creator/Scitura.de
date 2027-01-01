/** Gezeichnete Blätter heimischer Bäume (schematisch) und einfache Ersatzbilder der Tiere. */
import { mixColor, withAlpha, type Rect } from '../../../sim-core';
import { photo, type PanelView } from '../../../sim-core/bio';
import type { Thing } from './model';

type P = [number, number];
const GREEN: Record<string, string> = { eiche: '#5f8f3a', ahorn: '#6fa03c', kastanie: '#4f8a3a', linde: '#74a845', birke: '#82ad44', buche: '#5a9440', fichte: '#2f6b46', kiefer: '#4b7f5e' };

/** rechte Blatthälfte als halbe Breite über die Länge (t = 0 Grund, 1 Spitze), Breite bezogen auf die Länge */
const HALF: Record<string, (t: number) => number> = {
  buche: (t) => 0.31 * Math.sin(Math.PI * t ** 0.86) ** 0.82 + 0.007 * Math.sin(t * 44),
  birke: (t) => (t < 0.28 ? 0.36 * Math.sin(((t / 0.28) * Math.PI) / 2) ** 0.8 : 0.36 * (1 - (t - 0.28) / 0.72) ** 1.12),
  blatt: (t) => 0.17 * Math.sin(Math.PI * t ** 1.7) ** 0.9 + 0.005,
};
/** rechte Hälfte als Punkte (Breite, Länge), vom Stiel zur Spitze; dazwischen eine weiche Kurve */
const OUTLINE: Record<string, readonly P[]> = {
  // herzförmig: beginnt in der Bucht am Stiel
  linde: [[0, 0], [0.07, -0.075], [0.2, -0.1], [0.34, -0.04], [0.43, 0.1], [0.44, 0.27], [0.37, 0.47], [0.25, 0.66], [0.12, 0.81], [0.05, 0.91], [0, 1.02]],
  // runde Lappen, kleine Öhrchen am Stiel, im oberen Drittel am breitesten
  eiche: [[0, 0.01], [0.045, -0.015], [0.085, 0.015], [0.075, 0.07], [0.06, 0.115], [0.11, 0.135], [0.18, 0.15], [0.205, 0.2], [0.17, 0.25], [0.1, 0.275], [0.085, 0.31], [0.13, 0.335], [0.24, 0.35], [0.285, 0.41], [0.25, 0.47], [0.15, 0.495], [0.125, 0.53], [0.17, 0.56], [0.29, 0.575], [0.34, 0.64], [0.3, 0.705], [0.19, 0.725], [0.16, 0.76], [0.2, 0.79], [0.255, 0.825], [0.25, 0.885], [0.18, 0.915], [0.13, 0.93], [0.115, 0.975], [0.06, 1.015], [0, 1.02]],
};
/** Lappen der Eiche (Breite, Länge): dorthin laufen die Seitenadern */
const LOBES: readonly P[] = [[0.16, 0.2], [0.23, 0.41], [0.28, 0.64], [0.2, 0.86]];
/** Zähne am Rand: Anzahl und Höhe */
const TEETH: Record<string, [number, number]> = { birke: [17, 0.03], blatt: [20, 0.014] };

function simple(v: PanelView, id: string, base: P, tip: P, color: string, stalk: number): void {
  const g = v.g;
  const dx = tip[0] - base[0];
  const dy = tip[1] - base[1];
  const L = Math.hypot(dx, dy);
  const ux = dx / L;
  const uy = dy / L;
  const M = (t: number, w: number): P => [base[0] + ux * t * L - uy * w * L, base[1] + uy * t * L + ux * w * L];
  const n = 160;
  const side = (s: 1 | -1): P[] => {
    const out: P[] = [];
    const pts = OUTLINE[id];
    if (pts) {
      // weiche Kurve durch feste Punkte, Zähne (Linde) senkrecht zum Rand
      const at = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))]!;
      const q = (u: number): P => {
        const i = Math.min(pts.length - 2, Math.floor(u));
        const e = u - i;
        const c = (j: 0 | 1) => 0.5 * (2 * at(i)[j] + (at(i + 1)[j] - at(i - 1)[j]) * e + (2 * at(i - 1)[j] - 5 * at(i)[j] + 4 * at(i + 1)[j] - at(i + 2)[j]) * e * e + (3 * at(i)[j] - at(i - 1)[j] - 3 * at(i + 1)[j] + at(i + 2)[j]) * e ** 3);
        return [c(0), c(1)];
      };
      const N = pts.length - 1;
      for (let i = 0; i <= n; i++) {
        const u = (i / n) * N;
        const [w, t] = q(u);
        const [w2, t2] = q(Math.min(N, u + 0.01));
        const [w1, t1] = q(Math.max(0, u - 0.01));
        const len = Math.hypot(w2 - w1, t2 - t1) || 1;
        const z = id === 'linde' && u > 0.9 && u < N - 0.4 ? 0.024 * (((u * 3.1) % 1) - 0.3) : 0;
        out.push(M(t - ((w2 - w1) / len) * z, s * Math.max(0, w + ((t2 - t1) / len) * z)));
      }
      return out;
    }
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      let w = HALF[id]!(t);
      const z = TEETH[id];
      if (z && t > 0.06 && t < 0.97) w += z[1] * (((t * z[0]) % 1) - 0.3) * (id === 'birke' ? 1 + 0.6 * Math.sin(t * 40) : 1);
      out.push(M(t, s * Math.max(0, w)));
    }
    return out;
  };
  const a = side(1);
  const b = side(-1).reverse();
  g.save();
  g.lineJoin = 'round';
  g.lineCap = 'round';
  const dark = mixColor(color, '#1d2e12', 0.45);
  if (stalk) {
    g.beginPath();
    g.moveTo(...base);
    g.lineTo(base[0] - ux * stalk * L, base[1] - uy * stalk * L);
    g.strokeStyle = mixColor('#8a6a3a', color, 0.35);
    g.lineWidth = Math.max(2, L * 0.02);
    g.stroke();
  }
  g.beginPath();
  for (const p of [...a, ...b]) g.lineTo(...p);
  g.closePath();
  const gr = g.createLinearGradient(...M(0.5, -0.4), ...M(0.5, 0.4));
  gr.addColorStop(0, mixColor(color, '#ffffff', 0.22));
  gr.addColorStop(0.5, color);
  gr.addColorStop(1, mixColor(color, '#16300f', 0.2));
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = dark;
  g.lineWidth = Math.max(1, L * 0.008);
  g.stroke();
  // Adern
  g.strokeStyle = withAlpha(mixColor(color, '#f4ffd8', 0.65), 0.85);
  g.lineWidth = Math.max(1, L * 0.011);
  g.beginPath();
  g.moveTo(...base);
  g.lineTo(...M(0.95, 0));
  g.stroke();
  g.lineWidth = Math.max(0.7, L * 0.006);
  const even = Array.from({ length: 7 }, (_, i) => Math.min(0.97, 0.23 + i * 0.115));
  /** Breite der Linde auf Höhe t (obere Kante des Umrisses) */
  const heart = (t: number): number => {
    const o = OUTLINE.linde!;
    const k = Math.max(4, o.findIndex((q, i) => i > 4 && q[1] >= t));
    const [w0, t0] = o[k - 1]!;
    const [w1, t1] = o[k]!;
    return w0 + ((w1 - w0) * (t - t0)) / (t1 - t0);
  };
  const ends: readonly P[] = id === 'eiche' ? LOBES : even.map((e) => [0.84 * (id === 'linde' ? heart(e) : HALF[id]!(e)), e]);
  for (const [w, e] of ends)
    for (const s of [1, -1]) {
      g.beginPath();
      g.moveTo(...M(e - 0.13, 0));
      g.quadraticCurveTo(...M(e - 0.08, s * w * 0.6), ...M(e, s * w));
      g.stroke();
    }
  g.restore();
}

/** Ahorn: fünf spitze Lappen um den Ansatz des Stiels */
const MAPLE: readonly P[] = [[0, 0.02], [0.13, 0.06], [0.3, 0.05], [0.34, -0.03], [0.46, -0.06], [0.36, -0.14], [0.35, -0.2], [0.47, -0.27], [0.49, -0.36], [0.62, -0.45], [0.49, -0.47], [0.44, -0.54], [0.34, -0.5], [0.19, -0.44], [0.2, -0.56], [0.27, -0.66], [0.19, -0.7], [0.14, -0.82], [0.07, -0.85], [0, -1]];
function maple(v: PanelView, r: Rect): void {
  const g = v.g;
  const k = Math.min(r.w / 1.28, r.h / 1.32);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2 + k * 0.38;
  const c = GREEN.ahorn!;
  const all = [...MAPLE, ...[...MAPLE].reverse().map(([x, y]): P => [-x, y])].map(([x, y]): P => [cx + x * k, cy + y * k]);
  g.save();
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(cx, cy);
  g.quadraticCurveTo(cx + k * 0.02, cy + k * 0.16, cx + k * 0.06, cy + k * 0.3);
  g.strokeStyle = '#a0593c';
  g.lineWidth = Math.max(2, k * 0.025);
  g.stroke();
  g.beginPath();
  for (const p of all) g.lineTo(...p);
  g.closePath();
  const gr = g.createLinearGradient(cx - k * 0.5, cy - k, cx + k * 0.5, cy);
  gr.addColorStop(0, mixColor(c, '#ffffff', 0.25));
  gr.addColorStop(0.55, c);
  gr.addColorStop(1, mixColor(c, '#16300f', 0.2));
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = mixColor(c, '#1d2e12', 0.45);
  g.lineWidth = Math.max(1, k * 0.01);
  g.stroke();
  g.strokeStyle = withAlpha(mixColor(c, '#f4ffd8', 0.65), 0.85);
  for (const [x, y] of [[0, -0.95], [0.57, -0.43], [-0.57, -0.43], [0.42, -0.06], [-0.42, -0.06]] as const) {
    g.lineWidth = Math.max(1, k * 0.011);
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + x * k, cy + y * k);
    g.stroke();
  }
  g.restore();
}

/** Zweig mit Nadeln: einzeln rundum (Fichte) oder lang zu zweit (Kiefer) */
function twig(v: PanelView, r: Rect, pine: boolean): void {
  const g = v.g;
  const k = Math.min(r.w, r.h * 1.05);
  const cx = r.x + r.w / 2;
  const y0 = r.y + r.h / 2 + k * 0.44;
  const y1 = y0 - k * (pine ? 0.56 : 0.78);
  const c = GREEN[pine ? 'kiefer' : 'fichte']!;
  g.save();
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(cx - k * 0.03, y0);
  g.quadraticCurveTo(cx + k * 0.02, (y0 + y1) / 2, cx, y1);
  g.strokeStyle = '#8a5f3a';
  g.lineWidth = Math.max(3, k * 0.035);
  g.stroke();
  const line = (x: number, y: number, a: number, len: number, w: number, col: string) => {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.sin(a) * len, y - Math.cos(a) * len);
    g.strokeStyle = col;
    g.lineWidth = w;
    g.stroke();
  };
  const n = pine ? 6 : 24;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const y = y0 - k * 0.1 - (y0 - k * 0.1 - y1) * t;
    for (const s of [-1, 1]) {
      const col = mixColor(c, i % 2 ? '#ffffff' : '#0d2a1c', 0.14);
      if (pine) {
        const a = s * (1.15 - t * 0.75);
        g.beginPath();
        g.arc(cx + s * k * 0.018, y, k * 0.016, 0, Math.PI * 2);
        g.fillStyle = '#8a5f3a';
        g.fill();
        for (const q of [-0.09, 0.09]) line(cx + s * k * 0.018, y, a + q, k * 0.4, Math.max(1.6, k * 0.016), col);
      } else line(cx, y, s * (1.25 - t * 0.8), k * (0.2 - t * 0.05), Math.max(1.6, k * 0.018), col);
    }
  }
  g.restore();
}

export function leaf(v: PanelView, r: Rect, id: string): void {
  if (id === 'ahorn') return maple(v, r);
  if (id === 'fichte' || id === 'kiefer') return twig(v, r, id === 'kiefer');
  const cx = r.x + r.w / 2;
  if (id === 'kastanie') {
    const k = Math.min(r.w / 1.25, r.h / 1.08);
    const c: P = [cx, r.y + r.h / 2 + k * 0.18];
    const g = v.g;
    g.beginPath();
    g.moveTo(...c);
    g.lineTo(cx + k * 0.02, c[1] + k * 0.34);
    g.strokeStyle = '#8f8a46';
    g.lineWidth = Math.max(2, k * 0.025);
    g.lineCap = 'round';
    g.stroke();
    for (const [a, l] of [[-1.95, 0.36], [1.95, 0.36], [-1.28, 0.5], [1.28, 0.5], [-0.63, 0.62], [0.63, 0.62], [0, 0.68]] as const) simple(v, 'blatt', c, [c[0] + Math.sin(a) * l * k, c[1] - Math.cos(a) * l * k], GREEN.kastanie!, 0);
    return;
  }
  const wide = { buche: 0.66, birke: 0.78, linde: 0.95, eiche: 0.72 }[id] ?? 0.7;
  const L = Math.min(r.w / wide, r.h / 1.2);
  const y = r.y + r.h / 2 + L * 0.42;
  simple(v, id, [cx, y], [cx, y - L], GREEN[id]!, id === 'eiche' ? 0.06 : 0.18);
}

const TREES = ['eiche', 'ahorn', 'kastanie', 'linde', 'birke', 'buche', 'fichte', 'kiefer'];
const LEGS: Record<string, number> = { honigbiene: 3, schmetterling: 3, heuschrecke: 3, marienkaefer: 3, ameise: 3, spinne: 4, katze: 2, hund: 2, amsel: 1, singdrossel: 1, grasfrosch: 2, zauneidechse: 2 };
/** Foto oder gezeichnetes Blatt; solange ein Foto fehlt, ein einfacher Umriss */
export function picture(v: PanelView, r: Rect, id: Thing | string): void {
  if (TREES.includes(id)) return leaf(v, r, id);
  if (photo(v, id, r)) return;
  const g = v.g;
  const k = Math.min(r.w, r.h);
  const x = r.x + r.w / 2;
  const y = r.y + r.h / 2;
  g.save();
  g.strokeStyle = v.th.muted;
  g.fillStyle = v.th.muted;
  g.lineWidth = Math.max(1.5, k * 0.03);
  g.lineCap = 'round';
  for (let i = 0; i < (LEGS[id] ?? 0); i++) {
    const q = x - k * 0.16 + (i + 0.5) * ((k * 0.32) / LEGS[id]!);
    g.beginPath();
    g.moveTo(q, y);
    g.lineTo(q - k * 0.04, y + k * 0.28);
    g.stroke();
  }
  g.beginPath();
  g.ellipse(x - k * 0.04, y, k * 0.28, k * 0.13, 0, 0, Math.PI * 2);
  g.ellipse(x + k * 0.27, y - k * 0.07, k * 0.09, k * 0.08, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}
