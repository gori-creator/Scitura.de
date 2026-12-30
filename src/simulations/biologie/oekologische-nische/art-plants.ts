/** Gräser und Waldbäume, in Bildpunkten gezeichnet (Fuß bei (x, y), Höhe h). */
import { ell, lin, rad, rnd, type G } from './art-util';
import type { GrassId, TreeId } from './model';

const GRASS_TONE: Record<GrassId, { blade: string; stem: string; head: string; light: string }> = {
  glatthafer: { blade: '#5f9a3c', stem: '#8aa348', head: '#c9b35c', light: '#e8d98e' },
  trespe: { blade: '#7c9a48', stem: '#8f8a4a', head: '#a9704e', light: '#cf9a72' },
  fuchsschwanz: { blade: '#3f8a5c', stem: '#5f8f66', head: '#8f9f7a', light: '#c4cfae' },
};

function quad(g: G, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, color: string, width: number): void {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x0, y0);
  g.quadraticCurveTo(cx, cy, x1, y1);
  g.stroke();
}

/** Blütenstand an der Spitze eines Halms; Länge etwa `s` */
export function drawHead(g: G, id: GrassId, x: number, y: number, s: number, lean: number): void {
  const c = GRASS_TONE[id];
  g.save();
  g.translate(x, y);
  g.rotate(lean);
  if (id === 'fuchsschwanz') {
    // dichte weiche Ähre wie ein Fuchsschwanz
    ell(g, 0, -s * 0.5, s * 0.13, s * 0.52, lin(g, -s * 0.15, 0, s * 0.15, 0, [c.light, c.head, '#5e6e52']));
    for (let i = 0; i < 14; i++) {
      const t = -s * (0.06 + 0.9 * (i / 14));
      const side = i % 2 ? 1 : -1;
      quad(g, side * s * 0.1, t, side * s * 0.16, t - s * 0.04, side * s * 0.19, t - s * 0.1, c.light, Math.max(0.5, s * 0.015));
    }
  } else if (id === 'glatthafer') {
    // lockere Rispe mit hängenden Ährchen und langen Grannen
    quad(g, 0, 0, 0, -s * 0.6, s * 0.04, -s, c.stem, Math.max(0.6, s * 0.03));
    for (let i = 0; i < 6; i++) {
      const t = -s * (0.12 + 0.14 * i);
      const side = i % 2 ? 1 : -1;
      const ex = side * s * (0.28 - i * 0.025);
      const ey = t - s * 0.1;
      quad(g, 0, t, ex * 0.6, ey - s * 0.02, ex, ey, c.stem, Math.max(0.5, s * 0.018));
      ell(g, ex, ey + s * 0.06, s * 0.035, s * 0.09, c.head, side * 0.25);
      quad(g, ex, ey + s * 0.02, ex + side * s * 0.08, ey - s * 0.03, ex + side * s * 0.13, ey - s * 0.1, c.light, Math.max(0.4, s * 0.012));
    }
    ell(g, s * 0.04, -s * 1.03, s * 0.03, s * 0.08, c.head);
  } else {
    // aufrechte Rispe mit schmalen Ährchen
    quad(g, 0, 0, 0, -s * 0.5, 0, -s * 0.85, c.stem, Math.max(0.6, s * 0.03));
    for (let i = 0; i < 7; i++) {
      const t = -s * (0.1 + 0.12 * i);
      const side = i % 2 ? 1 : -1;
      const ex = i === 6 ? 0 : side * s * 0.1;
      const ey = t - s * 0.14;
      quad(g, 0, t, side * s * 0.06, t - s * 0.05, ex, ey, c.stem, Math.max(0.5, s * 0.018));
      ell(g, ex, ey - s * 0.07, s * 0.033, s * 0.13, i % 3 ? c.head : c.light, ex * (0.5 / s));
    }
  }
  g.restore();
}

/** Horst aus Blättern und Halmen; `sway` in Bildpunkten an der Spitze */
export function drawTuft(g: G, id: GrassId, x: number, y: number, h: number, sway: number, seed: number): void {
  if (h < 3) return;
  const c = GRASS_TONE[id];
  g.save();
  const spread = h * 0.28;
  for (let i = 0; i < 9; i++) {
    const t = (i / 8 - 0.5) * 2;
    const len = h * (0.35 + rnd(i, seed) * 0.3);
    quad(g, x + t * 3, y, x + t * spread * 0.45, y - len, x + t * spread + sway * 0.5, y - len * (0.82 - Math.abs(t) * 0.2), i % 2 ? c.blade : c.stem, Math.max(0.9, h * 0.022));
  }
  for (let i = 0; i < 4; i++) {
    const t = (i - 1.5) / 1.5;
    const stem = h * (0.62 + rnd(i, seed + 3) * 0.14);
    const tx = x + t * spread * 0.7 + sway;
    quad(g, x + t * 2, y, x + t * spread * 0.2, y - stem * 0.6, tx, y - stem, c.stem, Math.max(0.9, h * 0.016));
    drawHead(g, id, tx, y - stem, h * 0.3, t * 0.2 + sway / Math.max(30, h));
  }
  g.restore();
}

/* ---------- Bäume ---------- */

function trunk(g: G, x: number, y: number, h: number, wBase: number, wTop: number, colors: readonly string[], lean = 0): void {
  g.fillStyle = lin(g, x - wBase / 2, 0, x + wBase / 2, 0, colors);
  g.beginPath();
  g.moveTo(x - wBase * 0.8, y);
  g.quadraticCurveTo(x - wBase / 2, y - h * 0.08, x - wBase / 2, y - h * 0.2);
  g.lineTo(x - wTop / 2 + lean, y - h);
  g.lineTo(x + wTop / 2 + lean, y - h);
  g.lineTo(x + wBase / 2, y - h * 0.2);
  g.quadraticCurveTo(x + wBase / 2, y - h * 0.08, x + wBase * 0.8, y);
  g.closePath();
  g.fill();
}

/** Laubpolster: dunkler Grund, darüber viele Blätter mit Licht von links oben */
function foliage(g: G, cx: number, cy: number, rx: number, ry: number, tones: readonly [string, string, string], seed: number, leaves = 46): void {
  ell(g, cx, cy, rx, ry, rad(g, cx, cy, Math.max(rx, ry), [tones[1], tones[1], tones[0]]));
  for (let i = 0; i < leaves; i++) {
    const a = rnd(i, seed) * Math.PI * 2;
    const d = Math.sqrt(rnd(i, seed + 1));
    const px = cx + Math.cos(a) * d * rx * 1.04;
    const py = cy + Math.sin(a) * d * ry * 1.04;
    const lit = (px - cx) / rx + (py - cy) / ry < -0.35;
    ell(g, px, py, rx * 0.13, rx * 0.085, lit ? tones[2] : i % 3 ? tones[1] : tones[0], a);
  }
}

export function drawTreeArt(g: G, id: TreeId, x: number, y: number, h: number, seed = 1): void {
  const s = h / 100;
  g.save();
  if (id === 'buche') {
    // glatter grauer Stamm, dichte hohe Krone
    trunk(g, x, y, 56 * s, 9 * s, 6 * s, ['#8f969a', '#c3c8c9', '#7d8387']);
    const t: [string, string, string] = ['#2e6a2c', '#478a38', '#78b350'];
    foliage(g, x - 17 * s, y - 54 * s, 19 * s, 17 * s, t, seed);
    foliage(g, x + 18 * s, y - 56 * s, 19 * s, 18 * s, t, seed + 2);
    foliage(g, x - 8 * s, y - 70 * s, 22 * s, 20 * s, t, seed + 4);
    foliage(g, x + 8 * s, y - 80 * s, 21 * s, 19 * s, t, seed + 6);
    foliage(g, x + 2 * s, y - 58 * s, 18 * s, 15 * s, t, seed + 8);
  } else if (id === 'eiche') {
    // dicker knorriger Stamm, ausladende Krone
    trunk(g, x, y, 42 * s, 15 * s, 9 * s, ['#5d4632', '#8a6b4b', '#47331f']);
    for (const [dx, dy] of [[-30, -58], [28, -60], [-10, -72], [12, -68]] as const) quad(g, x, y - 34 * s, x + dx * s * 0.3, y - 50 * s, x + dx * s, y + dy * s, '#6b5139', 3.6 * s);
    const t: [string, string, string] = ['#3d641f', '#5c8a2c', '#8fb445'];
    foliage(g, x - 29 * s, y - 56 * s, 19 * s, 14 * s, t, seed);
    foliage(g, x + 29 * s, y - 58 * s, 19 * s, 15 * s, t, seed + 2);
    foliage(g, x - 16 * s, y - 73 * s, 21 * s, 16 * s, t, seed + 4);
    foliage(g, x + 15 * s, y - 75 * s, 22 * s, 17 * s, t, seed + 6);
    foliage(g, x, y - 60 * s, 19 * s, 13 * s, t, seed + 8);
  } else if (id === 'kiefer') {
    // langer Stamm, oben fuchsrot, schirmförmige Krone
    trunk(g, x, y, 82 * s, 8 * s, 4 * s, ['#6d4a34', '#a8714a', '#543624'], 2 * s);
    g.fillStyle = 'rgba(232,140,70,0.55)';
    g.fillRect(x - 2.2 * s + 1.4 * s, y - 76 * s, 4 * s, 26 * s);
    const t: [string, string, string] = ['#1f4a37', '#2f6448', '#59896a'];
    for (const [dx, dy, rx, ry, k] of [[-17, -62, 14, 6.5, 1], [18, -68, 15, 7, 2], [-13, -77, 17, 8, 3], [12, -83, 18, 8.5, 4], [1, -91, 14, 8, 5]] as const) {
      quad(g, x + 1 * s, y + (dy + 9) * s, x + dx * s * 0.5, y + (dy + 3) * s, x + dx * s, y + dy * s, '#6d4a34', 1.8 * s);
      foliage(g, x + dx * s, y + dy * s, rx * s, ry * s, t, seed + k, 40);
    }
  } else {
    // Erle: mehrere schlanke dunkle Stämme, schmale Krone, kleine Zapfen
    for (const [dx, lean] of [[-7, -9], [0, 1], [7, 10]] as const) trunk(g, x + dx * s, y, (dx ? 56 : 74) * s, 5.5 * s, 2.5 * s, ['#3b342c', '#6a6156', '#2e2822'], lean * s);
    const t: [string, string, string] = ['#1f4b2a', '#2f6638', '#57904a'];
    foliage(g, x - 16 * s, y - 52 * s, 12 * s, 15 * s, t, seed);
    foliage(g, x + 17 * s, y - 55 * s, 12 * s, 15 * s, t, seed + 2);
    foliage(g, x - 7 * s, y - 68 * s, 14 * s, 18 * s, t, seed + 4);
    foliage(g, x + 6 * s, y - 75 * s, 13 * s, 17 * s, t, seed + 6);
    foliage(g, x + 1 * s, y - 86 * s, 9 * s, 12 * s, t, seed + 8);
    for (let i = 0; i < 9; i++) ell(g, x + (rnd(i, 21) - 0.5) * 40 * s, y - (45 + rnd(i, 22) * 40) * s, 1.3 * s, 1.8 * s, '#3a2a1a');
  }
  g.restore();
}
