/** Gezeichnete Körper: Zellen, IgE-Antikörper, Pollenkörner, Histamin. Formen und Farben sind Modell. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, label, type PanelView } from '../../../sim-core/bio';

export const TAU = Math.PI * 2;

export function palette(v: PanelView) {
  const [blue, red, green, orange, violet, teal] = v.th.series as [string, string, string, string, string, string];
  const base = v.th.dark ? '#141b26' : '#ffffff';
  return {
    base,
    mast: violet,
    ige: blue,
    pollen: mixColor(orange, '#f5c400', 0.65),
    allergen: mixColor(orange, '#f0b000', 0.5),
    histamine: red,
    plasma: teal,
    target: orange,
    block: green,
    tissue: mixColor(base, red, v.th.dark ? 0.16 : 0.1),
    epithel: mixColor(base, red, v.th.dark ? 0.34 : 0.26),
    epithelEdge: mixColor(base, red, v.th.dark ? 0.6 : 0.55),
    air: mixColor(base, blue, v.th.dark ? 0.16 : 0.1),
    skin: v.th.dark ? '#b98d72' : '#e9bd9d',
  };
}

const shade = (v: PanelView, c: string, t: number): string => mixColor(palette(v).base, c, t);

export function ball(v: PanelView, x: number, y: number, r: number, color: string): void {
  const g = v.g;
  const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
  gr.addColorStop(0, mixColor(color, '#ffffff', v.th.dark ? 0.35 : 0.6));
  gr.addColorStop(0.6, color);
  gr.addColorStop(1, mixColor(color, '#000000', 0.25));
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, Math.max(0.5, r), 0, TAU);
  g.fill();
}

/** Pollenkorn mit kleinen Stacheln */
export function pollen(v: PanelView, x: number, y: number, r: number, color = palette(v).pollen, spikes = 11): void {
  const g = v.g;
  g.save();
  g.strokeStyle = mixColor(color, '#000000', 0.2);
  g.lineWidth = Math.max(1, r * 0.17);
  g.lineCap = 'round';
  for (let i = 0; i < spikes; i++) {
    const a = (i / spikes) * TAU;
    g.beginPath();
    g.moveTo(x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85);
    g.lineTo(x + Math.cos(a) * r * 1.22, y + Math.sin(a) * r * 1.22);
    g.stroke();
  }
  g.restore();
  ball(v, x, y, r, color);
  if (r > 7) for (let i = 0; i < 5; i++) ball(v, x + Math.cos(i * 2.4) * r * 0.5, y + Math.sin(i * 2.4) * r * 0.5, r * 0.12, mixColor(color, '#000000', 0.18));
}

/** Eiweiß aus dem Pollen (das Allergen): kleiner Stern */
export function allergen(v: PanelView, x: number, y: number, r: number): void {
  const g = v.g;
  const c = palette(v).allergen;
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU - TAU / 4;
    const k = i % 2 ? r * 0.68 : r * 1.12;
    g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k, y + Math.sin(a) * k);
  }
  g.closePath();
  g.lineJoin = 'round';
  g.fillStyle = c;
  g.fill();
  g.strokeStyle = mixColor(c, '#000000', 0.3);
  g.lineWidth = Math.max(1, r * 0.18);
  g.stroke();
  ball(v, x, y, r * 0.5, mixColor(c, '#ffffff', 0.2));
}

/** IgE als Y; Fuß bei (x, y), zeigt in Richtung `a`, Länge `len`. Liefert die beiden Armspitzen. */
export function antibody(v: PanelView, x: number, y: number, a: number, len: number, color = palette(v).ige): [[number, number], [number, number]] {
  const g = v.g;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  const mx = x + dx * len * 0.52;
  const my = y + dy * len * 0.52;
  const w = len * 0.34;
  const tips = [-1, 1].map((s) => [x + dx * len - dy * w * s, y + dy * len + dx * w * s] as [number, number]) as [[number, number], [number, number]];
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const [width, col] of [
    [len * 0.2, mixColor(color, '#000000', 0.25)],
    [len * 0.13, color],
    [len * 0.035, mixColor(color, '#ffffff', 0.55)],
  ] as const) {
    g.strokeStyle = col;
    g.lineWidth = Math.max(1, width);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(mx, my);
    g.moveTo(tips[0][0], tips[0][1]);
    g.lineTo(mx, my);
    g.lineTo(tips[1][0], tips[1][1]);
    g.stroke();
  }
  g.restore();
  return tips;
}

function blob(g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, wob: number, phase = 0): void {
  g.beginPath();
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * TAU;
    const k = 1 + wob * (Math.sin(a * 7 + phase) + 0.45 * Math.sin(a * 11 - phase));
    g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k);
  }
  g.closePath();
}

/** plastischer Zellkörper */
export function cellBody(v: PanelView, x: number, y: number, rx: number, ry: number, color: string, wob = 0.015): void {
  const g = v.g;
  g.save();
  g.shadowColor = v.th.dark ? 'rgba(0,0,0,0.55)' : 'rgba(16,24,40,0.2)';
  g.shadowBlur = Math.min(16, rx * 0.3);
  g.shadowOffsetY = Math.min(6, rx * 0.1);
  blob(g, x, y, rx, ry, wob);
  const gr = g.createRadialGradient(x - rx * 0.4, y - ry * 0.45, rx * 0.08, x, y, Math.max(rx, ry) * 1.15);
  gr.addColorStop(0, shade(v, color, v.th.dark ? 0.28 : 0.1));
  gr.addColorStop(0.65, shade(v, color, v.th.dark ? 0.44 : 0.28));
  gr.addColorStop(1, shade(v, color, v.th.dark ? 0.68 : 0.56));
  g.fillStyle = gr;
  g.fill();
  g.restore();
  blob(g, x, y, rx, ry, wob);
  g.strokeStyle = shade(v, color, 0.92);
  g.lineWidth = Math.max(1.2, rx * 0.04);
  g.stroke();
}

export function nucleus(v: PanelView, x: number, y: number, rx: number, ry: number, color: string, rot = 0): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  const gr = g.createRadialGradient(-rx * 0.35, -ry * 0.4, rx * 0.05, 0, 0, Math.max(rx, ry) * 1.1);
  gr.addColorStop(0, shade(v, color, v.th.dark ? 0.66 : 0.5));
  gr.addColorStop(1, shade(v, color, v.th.dark ? 1 : 0.92));
  g.fillStyle = gr;
  g.beginPath();
  g.ellipse(0, 0, rx, ry, 0, 0, TAU);
  g.fill();
  g.restore();
}

/**
 * Mastzelle mit 10 Bläschen voller Histamin. `released` Bläschen sind entleert,
 * sie liegen auf der Seite `dir` und schütten nach außen aus (`burst` 0 bis 1).
 */
export function mastCell(v: PanelView, x: number, y: number, r: number, released: number, dir: number, burst = 1): void {
  const g = v.g;
  const p = palette(v);
  cellBody(v, x, y, r, r, p.mast);
  nucleus(v, x - Math.cos(dir) * r * 0.3, y - Math.sin(dir) * r * 0.3, r * 0.3, r * 0.25, p.mast, dir);
  // Bläschen: Winkel zur Ausschüttungsseite, die nächsten entleeren sich zuerst
  const spots: readonly (readonly [number, number])[] = [
    [0, 0.68], [0.55, 0.65], [-0.55, 0.65], [0.52, 0.31], [-0.52, 0.31], [1.15, 0.64], [-1.15, 0.64], [1.75, 0.6], [-1.75, 0.6], [2.45, 0.68],
  ];
  spots.forEach(([da, dist], i) => {
    const a = dir + da;
    const gx = x + Math.cos(a) * r * dist;
    const gy = y + Math.sin(a) * r * dist;
    const gr = r * 0.14;
    const empty = i < released;
    g.beginPath();
    g.arc(gx, gy, gr, 0, TAU);
    g.fillStyle = empty ? shade(v, p.mast, 0.08) : shade(v, p.mast, v.th.dark ? 0.75 : 0.58);
    g.fill();
    g.strokeStyle = shade(v, p.mast, 0.9);
    g.lineWidth = Math.max(1, r * 0.018);
    g.setLineDash(empty ? [3, 3] : []);
    g.stroke();
    g.setLineDash([]);
    if (!empty) for (let k = 0; k < 4; k++) ball(v, gx + Math.cos(k * 1.7 + i) * gr * 0.45, gy + Math.sin(k * 1.7 + i) * gr * 0.45, gr * 0.22, p.histamine);
    else
      for (let k = 0; k < 4; k++) {
        const out = r * (1.06 + 0.1 * k) + r * 0.04 * ((i + k) % 3);
        const b = a + (k - 1.5) * 0.12;
        const from = r * dist;
        const d = from + (out - from) * burst;
        ball(v, x + Math.cos(b) * d, y + Math.sin(b) * d, r * 0.032, p.histamine);
      }
  });
}

/** Winkel der vier Antikörperpaare, gemessen von der Ausschüttungsseite */
export const PAIR_ANGLES = [180, 122, -122, 66] as const;

/** IgE auf der Mastzelle: `count` Antikörper (je zwei ein Paar), `linked` Paare halten ein Allergen */
export function receptorsIgE(v: PanelView, x: number, y: number, r: number, dir: number, count: number, linked: number): void {
  const len = r * 0.36;
  const ra = r * 0.11;
  const delta = Math.asin(Math.min(0.9, (len * 0.34 + ra * 0.75) / (r + len)));
  for (let i = 0; i < count; i++) {
    const c = dir + (PAIR_ANGLES[i >> 1]! * Math.PI) / 180;
    const a = c + (i % 2 ? delta : -delta);
    antibody(v, x + Math.cos(a) * r * 0.99, y + Math.sin(a) * r * 0.99, a, len);
  }
  for (let i = 0; i < linked; i++) {
    const c = dir + (PAIR_ANGLES[i]! * Math.PI) / 180;
    const d = (r + len) * 1.01;
    allergen(v, x + Math.cos(c) * d, y + Math.sin(c) * d, ra);
  }
}

/** Karte, Inhalt wird auf sie beschnitten */
export function inside(v: PanelView, r: Rect, draw: () => void, accent?: string): void {
  const g = v.g;
  card(v, r, accent);
  g.save();
  roundRect(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 11);
  g.clip();
  draw();
  g.restore();
}

/** Foto in weißem Rahmen (füllt ihn); Ersatz zeichnet `draw` */
export function framed(v: PanelView, key: string, r: Rect, draw: (r: Rect) => void, fit: 'cover' | 'contain' = 'contain', caption = ''): void {
  const g = v.g;
  const img = v.image(key);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.clip();
  g.fillStyle = v.th.dark ? '#2a3546' : '#eef1f7';
  g.fillRect(r.x, r.y, r.w, r.h);
  if (img) {
    const k = (fit === 'cover' ? Math.max(r.w / img.width, r.h / img.height) : Math.min(r.w / img.width, r.h / img.height) * 0.94);
    g.drawImage(img, r.x + (r.w - img.width * k) / 2, r.y + (r.h - img.height * k) / 2, img.width * k, img.height * k);
  } else draw(r);
  g.restore();
  g.strokeStyle = withAlpha(v.th.text, 0.16);
  g.lineWidth = 1;
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.stroke();
  if (caption) label(v, caption, r.x + r.w / 2, r.y + r.h + 10, { size: 11.5, align: 'center', color: v.th.muted });
}

/** gezeichnete Ersatzbilder */
export const sketch = {
  grass(v: PanelView, r: Rect): void {
    const g = v.g;
    const base = r.y + r.h * 0.94;
    const c = v.th.series[2]!;
    g.save();
    g.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const x = r.x + r.w * (0.3 + i * 0.1);
      const top = r.y + r.h * (0.14 + ((i * 7) % 5) * 0.06);
      const bend = (i - 2) * r.w * 0.07;
      g.strokeStyle = mixColor(c, '#000000', 0.1);
      g.lineWidth = Math.max(1.2, r.w * 0.025);
      g.beginPath();
      g.moveTo(x, base);
      g.quadraticCurveTo(x, top + r.h * 0.3, x + bend, top);
      g.stroke();
      for (let k = 0; k < 6; k++) ball(v, x + bend - bend * k * 0.07 + (k % 2 ? 1 : -1) * r.w * 0.025, top + k * r.h * 0.05, Math.max(1.2, r.w * 0.035), '#c9b458');
    }
    g.restore();
  },
  herb(v: PanelView, r: Rect): void {
    const g = v.g;
    const cx = r.x + r.w / 2;
    const base = r.y + r.h * 0.94;
    const c = mixColor(v.th.series[2]!, '#8a7b3c', 0.35);
    g.save();
    g.lineCap = 'round';
    g.strokeStyle = c;
    g.lineWidth = Math.max(1.4, r.w * 0.035);
    g.beginPath();
    g.moveTo(cx, base);
    g.lineTo(cx, r.y + r.h * 0.1);
    g.stroke();
    for (let i = 0; i < 5; i++) {
      const y = base - r.h * (0.18 + i * 0.14);
      for (const s of [-1, 1]) {
        const ex = cx + s * r.w * (0.32 - i * 0.04);
        const ey = y - r.h * 0.14;
        g.lineWidth = Math.max(1, r.w * 0.022);
        g.beginPath();
        g.moveTo(cx, y);
        g.quadraticCurveTo(cx + s * r.w * 0.16, y - r.h * 0.02, ex, ey);
        g.stroke();
        for (let k = 0; k < 3; k++) ball(v, ex - s * k * r.w * 0.06, ey + k * r.h * 0.035, Math.max(1.2, r.w * 0.032), '#b59a3e');
      }
    }
    g.restore();
  },
  catkin(v: PanelView, r: Rect): void {
    const g = v.g;
    g.strokeStyle = '#7a5a3c';
    g.lineWidth = Math.max(2, r.w * 0.04);
    g.beginPath();
    g.moveTo(r.x + r.w * 0.12, r.y + r.h * 0.22);
    g.lineTo(r.x + r.w * 0.88, r.y + r.h * 0.18);
    g.stroke();
    for (const [fx, len] of [
      [0.35, 0.6],
      [0.6, 0.5],
    ] as const)
      for (let i = 0; i < 9; i++) ball(v, r.x + r.w * fx, r.y + r.h * (0.26 + (i / 9) * len), Math.max(1.5, r.w * 0.055), '#c9b93c');
  },
  mite(v: PanelView, r: Rect): void {
    const g = v.g;
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    const s = Math.min(r.w, r.h);
    g.strokeStyle = '#8d8576';
    g.lineWidth = Math.max(1.5, s * 0.05);
    for (let i = 0; i < 4; i++)
      for (const side of [-1, 1]) {
        g.beginPath();
        g.moveTo(cx, cy);
        g.quadraticCurveTo(cx + side * s * 0.34, cy - s * 0.2 + i * s * 0.14, cx + side * s * 0.4, cy - s * 0.22 + i * s * 0.18);
        g.stroke();
      }
    ball(v, cx, cy, s * 0.24, '#b9b09c');
  },
  cat(v: PanelView, r: Rect): void {
    const g = v.g;
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h * 0.56;
    const s = Math.min(r.w, r.h);
    g.fillStyle = '#8d8a86';
    for (const side of [-1, 1]) {
      g.beginPath();
      g.moveTo(cx + side * s * 0.28, cy - s * 0.1);
      g.lineTo(cx + side * s * 0.24, cy - s * 0.4);
      g.lineTo(cx + side * s * 0.06, cy - s * 0.24);
      g.fill();
    }
    ball(v, cx, cy, s * 0.29, '#9a9691');
    ball(v, cx - s * 0.1, cy - s * 0.04, s * 0.04, '#33402a');
    ball(v, cx + s * 0.1, cy - s * 0.04, s * 0.04, '#33402a');
    ball(v, cx, cy + s * 0.07, s * 0.035, '#c9817c');
  },
  nuts(v: PanelView, r: Rect, peanut = false): void {
    const g = v.g;
    const s = Math.min(r.w, r.h);
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    if (peanut)
      for (const [dx, dy, rot] of [
        [-0.12, -0.1, 0.4],
        [0.1, 0.14, -0.3],
      ] as const) {
        g.save();
        g.translate(cx + dx * s, cy + dy * s);
        g.rotate(rot);
        ball(v, -s * 0.13, 0, s * 0.14, '#c79b5d');
        ball(v, s * 0.13, 0, s * 0.15, '#c79b5d');
        g.restore();
      }
    else for (const [dx, dy] of [[-0.18, 0.08], [0.18, 0.08], [0, -0.17]] as const) ball(v, cx + dx * s, cy + dy * s, s * 0.2, '#a5733f');
  },
  pen(v: PanelView, r: Rect): void {
    const g = v.g;
    const w = Math.min(r.w * 0.34, r.h * 0.2);
    const cx = r.x + r.w / 2;
    const y = r.y + r.h * 0.06;
    const h = r.h * 0.88;
    const part = (y0: number, hh: number, c: string) => {
      const gr = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
      gr.addColorStop(0, mixColor(c, '#000000', 0.2));
      gr.addColorStop(0.4, mixColor(c, '#ffffff', 0.45));
      gr.addColorStop(1, mixColor(c, '#000000', 0.25));
      g.fillStyle = gr;
      roundRect(g, cx - w / 2, y0, w, hh, w * 0.22);
      g.fill();
    };
    part(y, h * 0.16, '#2c6fd6');
    part(y + h * 0.14, h * 0.7, '#dfe3ea');
    part(y + h * 0.82, h * 0.18, '#ee7a1f');
  },
  spray(v: PanelView, r: Rect): void {
    const g = v.g;
    const s = Math.min(r.w, r.h);
    const cx = r.x + r.w / 2;
    const b = r.y + r.h * 0.94;
    g.fillStyle = '#c9ced8';
    roundRect(g, cx - s * 0.17, b - s * 0.46, s * 0.34, s * 0.46, s * 0.06);
    g.fill();
    roundRect(g, cx - s * 0.1, b - s * 0.62, s * 0.2, s * 0.18, s * 0.03);
    g.fill();
    roundRect(g, cx - s * 0.04, b - s * 0.86, s * 0.08, s * 0.26, s * 0.03);
    g.fill();
  },
  wasp(v: PanelView, r: Rect): void {
    const s = Math.min(r.w, r.h);
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    ball(v, cx - s * 0.28, cy, s * 0.11, '#3a3326');
    ball(v, cx - s * 0.08, cy, s * 0.13, '#3a3326');
    ball(v, cx + s * 0.2, cy + s * 0.04, s * 0.2, '#e6b800');
    v.g.fillStyle = '#2a2418';
    v.g.fillRect(cx + s * 0.16, cy - s * 0.14, s * 0.06, s * 0.36);
  },
};
