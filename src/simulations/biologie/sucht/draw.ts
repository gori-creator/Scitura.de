/** Plastische Zeichnungen „Wie Sucht entsteht“: Lampe, Päckchen, Lautsprecher, Auge, Automat, Handy, Tasse, Baum. */
import { mixColor, roundRect, withAlpha } from '../../../sim-core';
import { label, type PanelView } from '../../../sim-core/bio';

export const TAU = Math.PI * 2;
export const light = (c: string, k = 0.45): string => mixColor(c, '#ffffff', k);
export const shade = (c: string, k = 0.4): string => mixColor(c, '#000000', k);

export function groundShadow(v: PanelView, x: number, y: number, rx: number): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.ellipse(x, y, rx, Math.max(2, rx * 0.14), 0, 0, TAU);
  g.fillStyle = withAlpha('#000000', v.th.dark ? 0.35 : 0.14);
  g.fill();
  g.restore();
}

export function ball(v: PanelView, x: number, y: number, r: number, color: string): void {
  const g = v.g;
  const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
  gr.addColorStop(0, light(color, 0.6));
  gr.addColorStop(0.55, color);
  gr.addColorStop(1, shade(color, 0.35));
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fillStyle = gr;
  g.fill();
}

function box(v: PanelView, x: number, y: number, w: number, h: number, color: string, radius = 6): void {
  const g = v.g;
  const gr = g.createLinearGradient(x, 0, x + w, 0);
  gr.addColorStop(0, light(color, 0.25));
  gr.addColorStop(0.6, color);
  gr.addColorStop(1, shade(color, 0.3));
  roundRect(g, x, y, w, h, radius);
  g.fillStyle = gr;
  g.fill();
}

/** leuchtende Lampe als Signal; `s` = Höhe */
export function lamp(v: PanelView, cx: number, cy: number, s: number): void {
  const g = v.g;
  const col = v.th.series[3]!;
  const r = s * 0.3;
  const y = cy - s * 0.16;
  const glow = g.createRadialGradient(cx, y, r * 0.6, cx, y, r * 2);
  glow.addColorStop(0, withAlpha(col, 0.5));
  glow.addColorStop(1, withAlpha(col, 0));
  g.fillStyle = glow;
  g.beginPath();
  g.arc(cx, y, r * 2, 0, TAU);
  g.fill();
  ball(v, cx, y, r, light(col, 0.15));
  box(v, cx - r * 0.5, y + r * 0.85, r, s * 0.16, '#8a93a3', 4);
  box(v, cx - r * 0.85, y + r * 0.85 + s * 0.15, r * 1.7, s * 0.12, '#6c7688', 5);
  groundShadow(v, cx, cy + s * 0.45, r * 1.2);
}

/** Päckchen mit Schleife und Fragezeichen: die Belohnung ist noch offen */
export function parcel(v: PanelView, cx: number, cy: number, s: number): void {
  const g = v.g;
  const col = v.th.series[4]!;
  const w = s * 0.78;
  const h = s * 0.52;
  const x = cx - w / 2;
  const y = cy - h / 2 + s * 0.13;
  groundShadow(v, cx, y + h + s * 0.03, w * 0.62);
  box(v, x, y, w, h, col, 6);
  box(v, x - s * 0.04, y - s * 0.1, w + s * 0.08, s * 0.14, light(col, 0.12), 5);
  const band = v.th.series[3]!;
  box(v, cx - s * 0.06, y - s * 0.1, s * 0.12, h + s * 0.1, band, 2);
  g.strokeStyle = shade(band, 0.1);
  g.lineWidth = s * 0.05;
  for (const d of [-1, 1]) {
    g.beginPath();
    g.ellipse(cx + d * s * 0.11, y - s * 0.16, s * 0.11, s * 0.055, d * -0.5, 0, TAU);
    g.stroke();
  }
  ball(v, cx, y - s * 0.11, s * 0.05, band);
  ball(v, cx, y + h * 0.52, s * 0.13, '#eef1f7');
  label(v, '?', cx, y + h * 0.53, { size: s * 0.18, weight: 750, align: 'center', color: '#27304a' });
}

/** Lautsprecher mit Wellen; `wave` 0..1 verschiebt die Wellen */
export function speaker(v: PanelView, cx: number, cy: number, s: number, wave: number): void {
  const g = v.g;
  const x = cx - s * 0.5;
  groundShadow(v, cx - s * 0.2, cy + s * 0.48, s * 0.36);
  box(v, x, cy - s * 0.42, s * 0.52, s * 0.86, '#56627a', s * 0.08);
  for (const [dy, r] of [
    [-0.21, 0.1],
    [0.15, 0.18],
  ] as const) {
    ball(v, x + s * 0.26, cy + dy * s, r * s, '#262d3b');
    ball(v, x + s * 0.26, cy + dy * s, r * s * 0.45, '#8c97ad');
  }
  g.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const r = s * (0.15 + 0.14 * (i + wave));
    g.strokeStyle = withAlpha(v.th.series[0]!, 0.85 - 0.22 * (i + wave));
    g.lineWidth = s * 0.035;
    g.beginPath();
    g.arc(x + s * 0.55, cy, r, -0.75, 0.75);
    g.stroke();
  }
}

/** Auge, das sich je nach Stärke der Reaktion weit oder nur wenig öffnet; `null`: verdeckt */
export function eye(v: PanelView, cx: number, cy: number, w: number, open: number | null): void {
  const g = v.g;
  // Lid und Braue folgen der Stärke der Antwort
  const h = w * (open === null ? 0.24 : 0.04 + 0.34 * open);
  const skin = '#d7a583';
  const shape = () => {
    g.beginPath();
    g.moveTo(cx - w / 2, cy);
    g.quadraticCurveTo(cx, cy - h * 2, cx + w / 2, cy);
    g.quadraticCurveTo(cx, cy + h * 1.5, cx - w / 2, cy);
    g.closePath();
  };
  shape();
  const gr = g.createLinearGradient(0, cy - h, 0, cy + h);
  gr.addColorStop(0, '#dfe4ee');
  gr.addColorStop(0.5, '#ffffff');
  g.fillStyle = gr;
  g.fill();
  g.save();
  shape();
  g.clip();
  ball(v, cx, cy - h * 0.1, w * 0.17, '#4d7fb8');
  ball(v, cx, cy - h * 0.1, w * (0.055 + 0.03 * (open ?? 0.5)), '#101623');
  ball(v, cx - w * 0.05, cy - h * 0.1 - w * 0.05, w * 0.025, '#ffffff');
  g.restore();
  shape();
  g.strokeStyle = shade(skin, 0.4);
  g.lineWidth = Math.max(2, w * 0.022);
  g.stroke();
  // Braue hebt sich bei starker Reaktion
  const lift = h + w * (0.07 + 0.1 * (open ?? 0.5));
  g.beginPath();
  const arch = w * (0.03 + 0.1 * (open ?? 0.5));
  g.moveTo(cx - w * 0.44, cy - lift + arch * 0.6);
  g.quadraticCurveTo(cx, cy - lift - arch, cx + w * 0.44, cy - lift + arch * 0.6);
  g.strokeStyle = '#6b4a33';
  g.lineWidth = Math.max(3, w * 0.055);
  g.lineCap = 'round';
  g.stroke();
}

/** Foto, in die Fläche eingepasst und mittig; sonst Ersatzzeichnung */
export function photoAt(v: PanelView, key: string, cx: number, cy: number, w: number, h: number, fallback: () => void): void {
  const img = v.image(key);
  if (!img) {
    fallback();
    return;
  }
  const k = Math.min(w / img.width, h / img.height);
  v.g.drawImage(img, cx - (img.width * k) / 2, cy - (img.height * k) / 2, img.width * k, img.height * k);
}

/** gezeichneter Glücksspielautomat mit leeren Walzen (keine Zeichen, keine Bewegung) */
export function machine(v: PanelView, cx: number, cy: number, s: number): void {
  const red = v.th.series[1]!;
  const w = s * 0.62;
  const x = cx - w / 2 - s * 0.05;
  groundShadow(v, cx, cy + s * 0.5, w * 0.62);
  box(v, x, cy - s * 0.46, w, s * 0.94, shade(red, 0.15), s * 0.1);
  box(v, x + s * 0.06, cy - s * 0.2, w - s * 0.12, s * 0.28, '#c9ced8', 6);
  for (let i = 0; i < 3; i++) box(v, x + s * 0.085 + i * ((w - s * 0.17) / 3), cy - s * 0.17, (w - s * 0.17) / 3 - s * 0.012, s * 0.22, '#f3f4f7', 4);
  box(v, x + s * 0.12, cy + s * 0.26, w - s * 0.24, s * 0.09, '#252b37', 4);
  box(v, x + w + s * 0.035, cy - s * 0.26, s * 0.03, s * 0.3, '#a9b1bf', 3);
  box(v, x + w - 2, cy - s * 0.01, s * 0.07, s * 0.07, '#8d96a6', 3);
  ball(v, x + w + s * 0.05, cy - s * 0.28, s * 0.055, red);
}

export function phone(v: PanelView, cx: number, cy: number, s: number): void {
  const w = s * 0.5;
  box(v, cx - w / 2, cy - s / 2, w, s, '#2c3445', s * 0.09);
  box(v, cx - w * 0.43, cy - s * 0.43, w * 0.86, s * 0.84, '#101623', s * 0.04);
}

export function cup(v: PanelView, cx: number, cy: number, s: number): void {
  const g = v.g;
  groundShadow(v, cx, cy + s * 0.34, s * 0.46);
  g.strokeStyle = '#c9ced8';
  g.lineWidth = s * 0.08;
  g.beginPath();
  g.arc(cx + s * 0.3, cy, s * 0.15, -1.4, 1.7);
  g.stroke();
  box(v, cx - s * 0.32, cy - s * 0.2, s * 0.62, s * 0.52, '#e8ebf1', s * 0.14);
  g.beginPath();
  g.ellipse(cx - s * 0.01, cy - s * 0.19, s * 0.31, s * 0.09, 0, 0, TAU);
  g.fillStyle = '#4a2f1d';
  g.fill();
  g.strokeStyle = '#f4f6fa';
  g.lineWidth = s * 0.03;
  g.stroke();
}

export function tree(v: PanelView, x: number, y: number, s: number): void {
  const green = mixColor(v.th.series[2]!, '#3f6b2a', 0.5);
  groundShadow(v, x, y, s * 0.36);
  box(v, x - s * 0.06, y - s * 0.45, s * 0.12, s * 0.45, '#7a5737', 3);
  for (const [dx, dy, r] of [
    [-0.19, -0.52, 0.22],
    [0.2, -0.55, 0.21],
    [0, -0.74, 0.27],
    [0.02, -0.5, 0.2],
  ] as const)
    ball(v, x + dx * s, y + dy * s, r * s, green);
}

export function ashtray(v: PanelView, cx: number, cy: number, s: number): void {
  const g = v.g;
  groundShadow(v, cx, cy + s * 0.22, s * 0.5);
  for (const [dy, rx, col] of [
    [0.08, 0.48, '#9aa6b5'],
    [-0.06, 0.48, '#c8d2de'],
    [-0.04, 0.36, '#8894a4'],
  ] as const) {
    g.beginPath();
    g.ellipse(cx, cy + dy * s, rx * s, rx * s * 0.45, 0, 0, TAU);
    g.fillStyle = col;
    g.fill();
  }
  box(v, cx - s * 0.18, cy - s * 0.1, s * 0.3, s * 0.07, '#e8e4dc', 3);
  box(v, cx + s * 0.08, cy - s * 0.1, s * 0.12, s * 0.07, '#c98a45', 3);
}

export function glass(v: PanelView, cx: number, cy: number, s: number): void {
  groundShadow(v, cx, cy + s * 0.46, s * 0.28);
  box(v, cx - s * 0.23, cy - s * 0.3, s * 0.46, s * 0.75, '#d9951f', s * 0.06);
  box(v, cx - s * 0.25, cy - s * 0.42, s * 0.5, s * 0.16, '#f6f1e4', s * 0.07);
}

export function bench(v: PanelView, x: number, y: number, w: number): void {
  const wood = '#a4723f';
  groundShadow(v, x, y, w * 0.6);
  for (const dx of [-0.42, 0.34]) box(v, x + dx * w, y - w * 0.5, w * 0.08, w * 0.5, '#5b6272', 2);
  box(v, x - w / 2, y - w * 0.58, w, w * 0.13, wood, 3);
  box(v, x - w / 2, y - w * 0.4, w, w * 0.12, light(wood, 0.1), 3);
  box(v, x - w / 2, y - w * 0.26, w, w * 0.11, shade(wood, 0.15), 3);
}
