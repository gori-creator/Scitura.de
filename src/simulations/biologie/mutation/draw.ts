/** Fotos mit gezeichneter Ersatzgrafik: Früchte, Löwenzahn, Blutzellen, Falter, Creme, Hantel; dazu Kaninchen, Arm, Hortensie. */
import { roundRect, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { label, type PanelView } from '../../../sim-core/bio';

const TAU = Math.PI * 2;
/** sichtbarer Ausschnitt der Fotos (x, y, Breite, Höhe) */
const CROP: Record<string, readonly [number, number, number, number]> = {
  gartenerdbeere: [60, 16, 264, 353],
  walderdbeere: [49, 16, 286, 353],
  kulturbanane: [18, 16, 349, 353],
  wildbanane: [19, 16, 346, 353],
  'loewenzahn-berg': [16, 115, 353, 155],
  'loewenzahn-tal': [16, 16, 353, 353],
  'erythrozyt-rund': [16, 46, 353, 292],
  'erythrozyt-sichel': [16, 21, 353, 343],
  tagpfauenauge: [16, 65, 353, 254],
  hantel: [42, 16, 428, 353],
  sonnencreme: [6, 6, 258, 544],
};

/** Foto (sichtbarer Teil) mit der Höhe `h`, unten mittig bei (x, y); ohne Bild die Zeichnung. Gibt die Breite zurück. */
export function art(v: PanelView, key: string, x: number, y: number, h: number, alpha = 1): number {
  const c = CROP[key]!;
  const w = (h * c[2]) / c[3];
  const img = v.image(key);
  const g = v.g;
  g.save();
  g.globalAlpha *= alpha;
  if (img) g.drawImage(img, c[0], c[1], c[2], c[3], x - w / 2, y - h, w, h);
  else {
    g.translate(x - w / 2, y - h);
    FALLBACK[key]!(g, w, h);
  }
  g.restore();
  return w;
}
export const widthOf = (key: string, h: number): number => (h * CROP[key]![2]) / CROP[key]![3];

type Draw = (g: CanvasRenderingContext2D, w: number, h: number) => void;

function ball(g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, light: string, dark: string): void {
  const gr = g.createRadialGradient(x - rx * 0.35, y - ry * 0.4, Math.min(rx, ry) * 0.1, x, y, Math.max(rx, ry));
  gr.addColorStop(0, light);
  gr.addColorStop(1, dark);
  g.fillStyle = gr;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, TAU);
  g.fill();
}

function leaf(g: CanvasRenderingContext2D, x: number, y: number, len: number, angle: number, wide: number): void {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  const gr = g.createLinearGradient(0, -wide, 0, wide);
  gr.addColorStop(0, '#6fae4a');
  gr.addColorStop(1, '#3f7a2d');
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(len * 0.5, -wide, len, 0);
  g.quadraticCurveTo(len * 0.5, wide, 0, 0);
  g.fill();
  g.strokeStyle = '#d5e8b9';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(len * 0.08, 0);
  g.lineTo(len * 0.9, 0);
  g.stroke();
  g.restore();
}

function berry(wild: boolean): Draw {
  return (g, w, h) => {
    const cx = w / 2;
    const gr = g.createRadialGradient(cx - w * 0.2, h * 0.38, w * 0.05, cx, h * 0.55, h * 0.55);
    gr.addColorStop(0, '#ff6a55');
    gr.addColorStop(1, '#a81413');
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(cx, h);
    g.bezierCurveTo(w * 0.15, h * 0.8, 0, h * 0.5, w * 0.1, h * 0.3);
    g.bezierCurveTo(w * 0.25, h * 0.15, w * 0.75, h * 0.15, w * 0.9, h * 0.3);
    g.bezierCurveTo(w, h * 0.5, w * 0.85, h * 0.8, cx, h);
    g.fill();
    g.fillStyle = '#f2cf5c';
    for (let r = 0; r < 5; r++)
      for (let i = 0; i < 5 - Math.floor(r / 2); i++) {
        const n = 5 - Math.floor(r / 2);
        ball(g, cx + ((i - (n - 1) / 2) * w * (0.7 - r * 0.08)) / n, h * (0.38 + r * 0.11), w * 0.022, w * 0.032, '#ffe48a', '#b98a1d');
      }
    for (let i = 0; i < 6; i++) leaf(g, cx, h * 0.23, w * 0.4, Math.PI * (0.02 + i * 0.19) + (i > 2 ? 0 : 0) - (i % 2 ? 0.05 : 0) - Math.PI * 0.02 + (i < 3 ? -0.1 : 0.1), w * 0.07);
    g.strokeStyle = '#5c8f36';
    g.lineWidth = w * (wild ? 0.05 : 0.07);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(cx, h * 0.23);
    g.quadraticCurveTo(cx + w * 0.02, h * 0.1, cx + w * 0.14, h * 0.03);
    g.stroke();
  };
}

function banana(seeds: boolean): Draw {
  return (g, w, h) => {
    const path = (k: number) => {
      g.beginPath();
      g.moveTo(w * 0.08, h * 0.08);
      g.bezierCurveTo(w * (0.05 + k * 0.1), h * (0.75 - k * 0.1), w * 0.45, h * (1.02 - k * 0.14), w * 0.96, h * 0.86);
      g.bezierCurveTo(w * (0.85 - k * 0.1), h * (0.55 + k * 0.1), w * (0.55 - k * 0.1), h * (0.35 + k * 0.08), w * 0.25, h * 0.04);
      g.closePath();
    };
    path(0);
    g.fillStyle = '#e8bd3c';
    g.fill();
    path(1);
    g.fillStyle = '#f6e7b8';
    g.fill();
    if (seeds) {
      for (const [x, y] of [
        [0.22, 0.28], [0.3, 0.42], [0.2, 0.48], [0.34, 0.6], [0.47, 0.64], [0.43, 0.5], [0.6, 0.72], [0.72, 0.78], [0.32, 0.25], [0.53, 0.58], [0.82, 0.83],
      ] as const)
        ball(g, w * x, h * y, w * 0.04, h * 0.03, '#5a4a3c', '#17110c');
    } else {
      g.strokeStyle = '#d9c27a';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(w * 0.17, h * 0.14);
      g.quadraticCurveTo(w * 0.3, h * 0.75, w * 0.88, h * 0.82);
      g.stroke();
    }
    g.fillStyle = '#6b5420';
    g.fillRect(w * 0.06, 0, w * 0.1, h * 0.08);
  };
}

function flower(g: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  g.fillStyle = '#f2b705';
  for (let i = 0; i < 18; i++) {
    g.beginPath();
    g.ellipse(x + Math.cos((i * TAU) / 18) * r * 0.6, y + Math.sin((i * TAU) / 18) * r * 0.35, r * 0.45, r * 0.13, (i * TAU) / 18, 0, TAU);
    g.fill();
  }
  ball(g, x, y, r * 0.55, r * 0.35, '#ffe45c', '#e59b05');
}
const dandelion =
  (mountain: boolean): Draw =>
  (g, w, h) => {
    const base = h * (mountain ? 0.92 : 0.98);
    const angles = mountain ? [-3.05, -2.85, -2.6, -0.55, -0.3, -0.1, -2.35, -0.8] : [-2.5, -2.15, -1.9, -1.35, -1.05, -0.7];
    angles.forEach((a, i) => leaf(g, w / 2, base, mountain ? w * (0.42 + (i % 3) * 0.03) : h * (0.55 + (i % 3) * 0.07), a, mountain ? w * 0.05 : w * 0.085));
    g.strokeStyle = '#8fb35a';
    g.lineWidth = Math.max(2, w * 0.022);
    g.beginPath();
    g.moveTo(w / 2, base);
    const top = mountain ? h * 0.3 : h * 0.11;
    g.lineTo(w / 2, top);
    g.stroke();
    flower(g, w / 2, top, mountain ? w * 0.11 : w * 0.16);
  };

const redCell =
  (sickle: boolean): Draw =>
  (g, w, h) => {
    if (!sickle) {
      ball(g, w / 2, h / 2, w / 2, h / 2, '#f0685c', '#8e0f14');
      ball(g, w / 2, h * 0.46, w * 0.22, h * 0.2, '#b32a2a', '#d8453c');
      return;
    }
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#e0524a');
    gr.addColorStop(1, '#8e0f14');
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(w * 0.86, 0);
    g.bezierCurveTo(w * 1.12, h * 0.7, w * 0.55, h * 1.15, 0, h * 0.66);
    g.bezierCurveTo(w * 0.4, h * 0.82, w * 0.86, h * 0.55, w * 0.86, 0);
    g.fill();
  };

const butterfly: Draw = (g, w, h) => {
  for (const s of [-1, 1]) {
    g.save();
    g.translate(w / 2, h * 0.45);
    g.scale(s, 1);
    ball(g, w * 0.26, -h * 0.17, w * 0.25, h * 0.27, '#c9542a', '#7c2512');
    ball(g, w * 0.19, h * 0.22, w * 0.18, h * 0.25, '#b9481f', '#6d2210');
    for (const [x, y, r] of [
      [0.36, -0.24, 0.07], [0.22, 0.25, 0.055],
    ] as const) {
      ball(g, w * x, h * y, w * r, w * r, '#f5dfa0', '#c9a24a');
      ball(g, w * x, h * y, w * r * 0.62, w * r * 0.62, '#6b8fd8', '#15204a');
    }
    g.restore();
  }
  ball(g, w / 2, h * 0.5, w * 0.03, h * 0.34, '#6a4a34', '#221509');
  g.strokeStyle = '#221509';
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(w / 2, h * 0.2);
  g.lineTo(w * 0.4, 0);
  g.moveTo(w / 2, h * 0.2);
  g.lineTo(w * 0.6, 0);
  g.stroke();
};

const cream: Draw = (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, 0);
  gr.addColorStop(0, '#f08c2a');
  gr.addColorStop(0.35, '#ffc15c');
  gr.addColorStop(1, '#d96f14');
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(0, h * 0.02);
  g.lineTo(w, h * 0.02);
  g.lineTo(w * 0.82, h * 0.84);
  g.lineTo(w * 0.18, h * 0.84);
  g.closePath();
  g.fill();
  roundRect(g, w * 0.22, h * 0.84, w * 0.56, h * 0.16, 4);
  g.fillStyle = '#f4f5f8';
  g.fill();
};

const dumbbell: Draw = (g, w, h) => {
  const y = h * 0.55;
  const bar = g.createLinearGradient(0, y - h * 0.06, 0, y + h * 0.06);
  bar.addColorStop(0, '#eef1f6');
  bar.addColorStop(1, '#78818f');
  g.fillStyle = bar;
  g.fillRect(w * 0.12, y - h * 0.06, w * 0.76, h * 0.12);
  for (const x of [0.05, 0.17, 0.72, 0.84]) {
    roundRect(g, w * x, y - h * (x === 0.17 || x === 0.72 ? 0.4 : 0.3), w * 0.11, h * (x === 0.17 || x === 0.72 ? 0.8 : 0.6), 6);
    g.fillStyle = '#3a414d';
    g.fill();
  }
};

const FALLBACK: Record<string, Draw> = {
  gartenerdbeere: berry(false),
  walderdbeere: berry(true),
  kulturbanane: banana(false),
  wildbanane: banana(true),
  'loewenzahn-berg': dandelion(true),
  'loewenzahn-tal': dandelion(false),
  'erythrozyt-rund': redCell(false),
  'erythrozyt-sichel': redCell(true),
  tagpfauenauge: butterfly,
  sonnencreme: cream,
  hantel: dumbbell,
};

/** Maßstabsstrich mit Beschriftung, linker Anfang (x, y) */
export function scaleBar(v: PanelView, x: number, y: number, px: number, text: string): void {
  const g = v.g;
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x, y - 4);
  g.lineTo(x, y + 4);
  g.moveTo(x, y);
  g.lineTo(x + px, y);
  g.moveTo(x + px, y - 4);
  g.lineTo(x + px, y + 4);
  g.stroke();
  g.restore();
  label(v, text, x + px + 6, y, { size: 12, color: v.th.muted });
}

/** Sitzendes Kaninchen von der Seite (Blick nach rechts), Fuß unten bei (x, y), Höhe h */
export function rabbit(v: PanelView, x: number, y: number, h: number, albino: boolean): void {
  const g = v.g;
  const light = albino ? '#ffffff' : '#c09a6e';
  const dark = albino ? '#cfd3dc' : '#6d4c30';
  g.save();
  g.translate(x, y);
  g.scale(h / 100, h / 100);
  softShadow(g, v.th.dark, 8, 3);
  ball(g, -10, -30, 38, 30, light, dark);
  g.shadowColor = 'transparent';
  ball(g, -46, -28, 9, 9, light, dark);
  for (const [dx, a] of [
    [16, -0.28],
    [28, 0.12],
  ] as const) {
    g.save();
    g.translate(dx, -66);
    g.rotate(a);
    ball(g, 0, -18, 7, 23, light, dark);
    ball(g, 0, -17, 3.4, 17, '#f3b6bb', '#d98a92');
    g.restore();
  }
  ball(g, 24, -55, 21, 19, light, dark);
  ball(g, -18, -18, 22, 19, light, dark);
  ball(g, 6, -4, 20, 6, light, dark);
  ball(g, 27, -6, 12, 6, light, dark);
  ball(g, 31, -59, 3.6, 3.8, albino ? '#ff9a9f' : '#5a3b24', albino ? '#b3202e' : '#160d06');
  ball(g, 44, -52, 2.6, 2.2, '#f0a0a8', '#c96f79');
  g.strokeStyle = withAlpha(albino ? '#6d7480' : '#2d1d10', 0.6);
  g.lineWidth = 0.8;
  for (const d of [-5, 0, 5]) {
    g.beginPath();
    g.moveTo(40, -49);
    g.lineTo(58, -49 + d);
    g.stroke();
  }
  g.restore();
}

/** Angewinkelter Arm: Schulter links, Faust oben rechts; `muscle` 0 bis 1 macht den Oberarm dicker, `tan` die Hautfarbe dunkler */
export function arm(v: PanelView, x: number, y: number, w: number, muscle: number, tan: number, sleeve = true): void {
  const g = v.g;
  const skin = mix('#f2c7a5', '#b87a4e', tan);
  const shade = mix('#d89c78', '#8a5330', tan);
  g.save();
  g.translate(x, y);
  g.scale(w / 100, w / 100);
  softShadow(g, v.th.dark, 7, 3);
  const gr = g.createLinearGradient(0, -50, 0, 10);
  gr.addColorStop(0, skin);
  gr.addColorStop(1, shade);
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(0, -18);
  // Oberarm mit Bizeps
  g.bezierCurveTo(16, -24 - muscle * 26, 42, -24 - muscle * 26, 55, -14);
  // Unterarm nach oben zur Faust
  g.bezierCurveTo(60, -30, 66, -46, 70, -58);
  g.bezierCurveTo(66, -74, 78, -82, 88, -76);
  g.bezierCurveTo(97, -70, 94, -58, 87, -55);
  g.bezierCurveTo(88, -34, 84, -8, 72, 6);
  g.bezierCurveTo(60, 16, 20, 12 + muscle * 4, 0, 10);
  g.closePath();
  g.fill();
  g.shadowColor = 'transparent';
  g.strokeStyle = withAlpha(shade, 0.9);
  g.lineWidth = 1.2;
  for (const dy of [-71, -66, -61]) {
    g.beginPath();
    g.moveTo(74, dy);
    g.quadraticCurveTo(83, dy - 3, 91, dy);
    g.stroke();
  }
  if (sleeve) {
    roundRect(g, -6, -24, 22, 40, 6);
    g.fillStyle = v.th.series[0]!;
    g.fill();
  }
  g.restore();
}
function mix(a: string, b: string, t: number): string {
  const p = (c: string, i: number) => parseInt(c.slice(1 + 2 * i, 3 + 2 * i), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t)).join(',')})`;
}

/** Hortensie im Topf: viele kleine Blüten als Kugel; Fuß bei (x, y) */
export function hydrangea(v: PanelView, x: number, y: number, h: number, blue: boolean): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.scale(h / 100, h / 100);
  softShadow(g, v.th.dark, 8, 3);
  g.fillStyle = '#b56a43';
  g.beginPath();
  g.moveTo(-22, -26);
  g.lineTo(22, -26);
  g.lineTo(15, 0);
  g.lineTo(-15, 0);
  g.closePath();
  g.fill();
  g.shadowColor = 'transparent';
  roundRect(g, -25, -31, 50, 7, 3);
  g.fillStyle = '#c97c52';
  g.fill();
  for (const [a, l] of [
    [-2.6, 34], [-0.55, 34], [-2.1, 30], [-1.05, 30],
  ] as const)
    leaf(g, 0, -30, l, a, 11);
  const colors = blue ? ['#9db8f5', '#3a5bc4'] : ['#f7b9d6', '#cf4d8a'];
  for (const [bx, by, br] of [
    [-16, -58, 19], [17, -58, 19], [0, -76, 22],
  ] as const) {
    for (let i = 0; i < 22; i++) {
      const a = i * 2.4;
      const d = br * Math.sqrt(i / 22);
      const px = bx + Math.cos(a) * d;
      const py = by + Math.sin(a) * d;
      for (let k = 0; k < 4; k++) ball(g, px + Math.cos(a + k * 1.57) * 2.8, py + Math.sin(a + k * 1.57) * 2.8, 3, 3, colors[0]!, colors[1]!);
      ball(g, px, py, 1.3, 1.3, '#fff6c8', '#d8c26a');
    }
  }
  g.restore();
}

/** Weiche Landschaft: Tal (grüne Wiese, milder Himmel) oder Gebirge (Berge, Geröll) */
export function landscape(v: PanelView, r: Rect, mountain: boolean): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.clip();
  const sky = g.createLinearGradient(0, r.y, 0, r.y + r.h);
  sky.addColorStop(0, v.th.dark ? (mountain ? '#16284a' : '#17324a') : mountain ? '#8dbbee' : '#b8e0f4');
  sky.addColorStop(1, v.th.dark ? '#27405a' : '#e9f6fb');
  g.fillStyle = sky;
  g.fillRect(r.x, r.y, r.w, r.h);
  const base = r.y + r.h * 0.74;
  const ridge = (pts: readonly (readonly [number, number])[], color: string) => {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(r.x, r.y + r.h);
    for (const [fx, fy] of pts) g.lineTo(r.x + fx * r.w, r.y + fy * r.h);
    g.lineTo(r.x + r.w, r.y + r.h);
    g.closePath();
    g.fill();
  };
  if (mountain) {
    ridge([[0, 0.6], [0.24, 0.22], [0.4, 0.5], [0.66, 0.1], [0.84, 0.42], [1, 0.3]], v.th.dark ? '#4a5568' : '#9aa5b8');
    ridge([[0.18, 0.76], [0.24, 0.22], [0.32, 0.37], [0.27, 0.35], [0.22, 0.38]], v.th.dark ? '#a9b4c6' : '#f4f7fb');
    ridge([[0.58, 0.28], [0.66, 0.1], [0.74, 0.25], [0.68, 0.22]], v.th.dark ? '#a9b4c6' : '#f4f7fb');
    ridge([[0, 0.7], [0.3, 0.66], [0.6, 0.76], [1, 0.68]], v.th.dark ? '#46523f' : '#9aa77a');
  } else {
    ridge([[0, 0.58], [0.25, 0.48], [0.5, 0.6], [0.75, 0.5], [1, 0.56]], v.th.dark ? '#2f4b3a' : '#a9d08a');
    ridge([[0, 0.72], [0.4, 0.68], [0.7, 0.75], [1, 0.7]], v.th.dark ? '#2d4a28' : '#78b355');
  }
  g.fillStyle = v.th.dark ? (mountain ? '#4a4338' : '#33261a') : mountain ? '#b7a78c' : '#8c6a47';
  g.fillRect(r.x, Math.max(base + r.h * 0.12, r.y + r.h * 0.9), r.w, r.h);
  g.restore();
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.15);
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.stroke();
  g.restore();
}
