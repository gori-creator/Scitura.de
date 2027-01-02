/** Gezeichnete Bauteile: Moleküle, Stäbchen, Lichtstrahlen. */
import { roundRect, withAlpha, mixColor, type Rect } from '../../../sim-core';
import { bioColors, drawChannel, drawOrganelle, label, measure, type PanelView } from '../../../sim-core/bio';

export const TAU = Math.PI * 2;

export const palette = (v: PanelView) => {
  const s = v.th.series;
  const base = v.th.dark ? '#10161f' : '#ffffff';
  return {
    base,
    rho: s[4]!,
    trans: s[3]!,
    pde: s[5]!,
    cgmp: s[2]!,
    gmp: v.th.muted,
    channel: bioColors(v.th).protein,
    glut: s[1]!,
    light: s[3]!,
    cell: mixColor(s[0]!, base, v.th.dark ? 0.62 : 0.72),
    cellEdge: mixColor(s[0]!, base, v.th.dark ? 0.2 : 0.35),
    disc: mixColor(s[4]!, base, v.th.dark ? 0.35 : 0.45),
  };
};

/** gewölbte Füllung: hell oben, dunkler unten */
export function body(v: PanelView, x: number, y: number, w: number, h: number, color: string): CanvasGradient {
  const gr = v.g.createLinearGradient(x, y, x, y + h);
  gr.addColorStop(0, mixColor(color, '#ffffff', v.th.dark ? 0.16 : 0.5));
  gr.addColorStop(0.55, color);
  gr.addColorStop(1, mixColor(color, '#000000', v.th.dark ? 0.3 : 0.14));
  return gr;
}

export function ball(v: PanelView, x: number, y: number, r: number, color: string, alpha = 1): void {
  const g = v.g;
  g.save();
  g.globalAlpha *= alpha;
  const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  gr.addColorStop(0, mixColor(color, '#ffffff', 0.55));
  gr.addColorStop(1, mixColor(color, '#000000', 0.08));
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  g.restore();
}

function shadow(v: PanelView, blur = 8, dy = 3): void {
  v.g.shadowColor = v.th.dark ? 'rgba(0,0,0,0.6)' : 'rgba(16,24,40,0.22)';
  v.g.shadowBlur = blur;
  v.g.shadowOffsetY = dy;
}

/** Durchgestrichen: ausgefallenes Glied */
export function cross(v: PanelView, x: number, y: number, r: number): void {
  const g = v.g;
  g.save();
  g.lineCap = 'round';
  for (const [w, c] of [
    [r * 0.42 + 3, v.th.dark ? '#10161f' : '#ffffff'],
    [r * 0.42, v.th.series[1]!],
  ] as const) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x - r, y - r);
    g.lineTo(x + r, y + r);
    g.moveTo(x + r, y - r);
    g.lineTo(x - r, y + r);
    g.stroke();
  }
  g.restore();
}

/** cGMP als Sechseck; `cut`: gespalten (GMP) */
export function drawCgmp(v: PanelView, x: number, y: number, r: number, cut = false, alpha = 1): void {
  const g = v.g;
  const p = palette(v);
  g.save();
  g.globalAlpha *= alpha;
  g.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + Math.PI / 6;
    g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  g.closePath();
  if (cut) {
    g.strokeStyle = p.gmp;
    g.lineWidth = Math.max(1, r * 0.28);
    g.setLineDash([r * 0.7, r * 0.5]);
    g.stroke();
  } else {
    g.fillStyle = body(v, x - r, y - r, 2 * r, 2 * r, p.cgmp);
    g.fill();
    g.strokeStyle = mixColor(p.cgmp, '#000000', 0.35);
    g.lineWidth = 1;
    g.stroke();
  }
  g.restore();
}

/** Rhodopsin: sieben Helices als Bündel, mit Retinal; `active`: Metarhodopsin II (Helices geöffnet, Retinal gestreckt) */
export function drawRhodopsin(v: PanelView, x: number, y: number, h: number, active = false): void {
  const g = v.g;
  const p = palette(v);
  const w = h * 0.135;
  g.save();
  shadow(v, h * 0.12, h * 0.04);
  const xs = [-3, -2, -1, 0, 1, 2, 3];
  for (const i of [0, 2, 4, 6, 1, 3, 5]) {
    const k = xs[i]!;
    const off = (i % 2 ? 0.07 : -0.05) * h;
    const spread = active ? 1.18 : 1;
    const cx = x + k * w * 0.82 * spread;
    g.save();
    g.translate(cx, y + off);
    g.rotate(active ? k * 0.05 : 0);
    roundRect(g, -w / 2, -h / 2, w, h, w / 2);
    g.fillStyle = body(v, -w / 2, -h / 2, w, h, mixColor(p.rho, p.base, i % 2 ? 0.28 : 0.05));
    g.fill();
    g.strokeStyle = mixColor(p.rho, '#000000', 0.35);
    g.lineWidth = 1;
    g.stroke();
    g.restore();
    g.shadowColor = 'transparent';
  }
  // Retinal: geknickt (11-cis) oder gestreckt (all-trans)
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.strokeStyle = p.light;
  g.lineWidth = Math.max(2, h * 0.07);
  g.beginPath();
  g.moveTo(x - h * 0.28, y + h * 0.04);
  if (active) g.lineTo(x + h * 0.3, y - h * 0.06);
  else {
    g.lineTo(x + h * 0.05, y + h * 0.02);
    g.lineTo(x + h * 0.14, y - h * 0.2);
  }
  g.stroke();
  g.restore();
}

/** Transducin: G-Protein mit α-, β- und γ-Untereinheit; `active`: α mit GTP löst sich ab */
export function drawTransducin(v: PanelView, x: number, y: number, r: number, active = false): void {
  const g = v.g;
  const p = palette(v);
  const blob = (bx: number, by: number, rx: number, ry: number, c: string) => {
    g.save();
    shadow(v, r * 0.4, r * 0.12);
    g.beginPath();
    g.ellipse(bx, by, rx, ry, -0.3, 0, TAU);
    g.fillStyle = body(v, bx - rx, by - ry, 2 * rx, 2 * ry, c);
    g.fill();
    g.strokeStyle = mixColor(c, '#000000', 0.35);
    g.lineWidth = 1;
    g.shadowColor = 'transparent';
    g.stroke();
    g.restore();
  };
  blob(x + r * 0.55, y + r * 0.05, r * 0.55, r * 0.55, mixColor(p.trans, p.base, 0.3));
  blob(x + r * 0.2, y + r * 0.55, r * 0.34, r * 0.3, mixColor(p.trans, p.base, 0.45));
  blob(x - r * (active ? 0.75 : 0.35), y + r * (active ? 0.28 : 0), r * 0.72, r * 0.62, p.trans);
}

/** Phosphodiesterase: zwei Hälften mit aktiven Taschen; `active`: Taschen offen */
export function drawPde(v: PanelView, x: number, y: number, r: number, active = false): void {
  const g = v.g;
  const p = palette(v);
  for (const side of [-1, 1]) {
    g.save();
    shadow(v, r * 0.4, r * 0.12);
    const cx = x + side * r * 0.55;
    const mouth = active ? 0.55 : 0.12;
    g.beginPath();
    const a = side > 0 ? -Math.PI / 2.4 : (-Math.PI * 1.4) / 2.4;
    g.arc(cx, y, r * 0.68, a + mouth, a - mouth + TAU);
    g.lineTo(cx, y);
    g.closePath();
    g.fillStyle = body(v, cx - r, y - r, 2 * r, 2 * r, p.pde);
    g.fill();
    g.shadowColor = 'transparent';
    g.strokeStyle = mixColor(p.pde, '#000000', 0.35);
    g.lineWidth = 1;
    g.stroke();
    g.restore();
  }
}

/** Kanal, offen oder zu (Öffnung 0 bis 1), mit gebundenem cGMP an der Innenseite, wenn offen */
export function drawGate(v: PanelView, x: number, y: number, w: number, h: number, open: number): void {
  drawChannel(v.g, v.th, x, y, { width: w, height: h, open, color: palette(v).channel });
  if (open > 0.5) for (const s of [-1, 1]) drawCgmp(v, x + s * w * 0.36, y + h * 0.56, w * 0.13);
}

/** wellenförmiger Lichtstrahl mit Pfeilspitze */
export function ray(v: PanelView, x0: number, y0: number, x1: number, y1: number, alpha = 1, phase = 0): void {
  const g = v.g;
  const len = Math.hypot(x1 - x0, y1 - y0);
  const a = Math.atan2(y1 - y0, x1 - x0);
  g.save();
  g.translate(x0, y0);
  g.rotate(a);
  g.globalAlpha *= alpha;
  g.strokeStyle = palette(v).light;
  g.fillStyle = palette(v).light;
  g.lineWidth = 2.4;
  g.lineCap = 'round';
  g.beginPath();
  for (let i = 0; i <= 40; i++) {
    const s = (i / 40) * (len - 9);
    const y = Math.sin(s * 0.45 - phase) * 4 * Math.min(1, (len - 9 - s) / 8);
    g[i ? 'lineTo' : 'moveTo'](s, y);
  }
  g.stroke();
  g.beginPath();
  g.moveTo(len, 0);
  g.lineTo(len - 10, -5.5);
  g.lineTo(len - 10, 5.5);
  g.closePath();
  g.fill();
  g.restore();
}

/** Bezeichnung mit Führungslinie; die Schrift bleibt innerhalb von `box` */
export function tag(v: PanelView, box: Rect, text: string, tx: number, ty: number, px: number, py: number): void {
  const g = v.g;
  const size = 12.5;
  const w = measure(v, text, size);
  const x = Math.max(box.x + 4 + w / 2, Math.min(box.x + box.w - 4 - w / 2, tx));
  g.save();
  g.strokeStyle = withAlpha(v.th.muted, 0.7);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x, ty + (py > ty ? 8 : -8));
  g.lineTo(px, py);
  g.stroke();
  g.restore();
  label(v, text, x, ty, { size, align: 'center', halo: true });
}

/**
 * Stäbchen, waagerecht: Außenglied mit Scheibchen, Verbindungsstück, Innenglied mit
 * Mitochondrien, Zellkörper mit Kern, Synapse. `light` 0 (dunkel) bis 1.
 */
export function drawRod(v: PanelView, box: Rect, light: number, labels: boolean, secret = false): void {
  const g = v.g;
  const p = palette(v);
  const H = Math.max(10, Math.min(box.h - (labels ? 54 : 8), box.w * 0.2, 96));
  const W = box.w - 8;
  const X = (u: number) => box.x + 4 + u * W;
  const cy = box.y + box.h / 2 + (labels ? 4 : 0);
  const outline = (color: string) => {
    g.strokeStyle = color;
    g.lineWidth = 1.6;
    g.stroke();
  };
  const part = (x0: number, x1: number, h: number, radius: number, fill: string) => {
    g.save();
    shadow(v, 10, 4);
    roundRect(g, x0, cy - h / 2, x1 - x0, h, radius);
    g.fillStyle = body(v, x0, cy - h / 2, x1 - x0, h, fill);
    g.fill();
    g.shadowColor = 'transparent';
    outline(p.cellEdge);
    g.restore();
  };
  // Verbindungsstück und Fortsatz zur Synapse
  part(X(0.38), X(0.48), H * 0.18, H * 0.09, p.cell);
  part(X(0.64), X(0.9), H * 0.14, H * 0.07, p.cell);
  // Außenglied
  const oh = H * 0.62;
  part(X(0), X(0.4), oh, oh * 0.35, p.cell);
  const step = Math.max(6, oh * 0.14);
  const dx = X(0.015);
  const nd = Math.floor((X(0.385) - dx) / step);
  for (let i = 0; i < nd; i++) {
    const x = dx + i * step;
    roundRect(g, x, cy - oh / 2 + 5, step * 0.62, oh - 10, step * 0.31);
    g.fillStyle = body(v, x, cy - oh / 2, step, oh, p.disc);
    g.fill();
  }
  // Innenglied
  part(X(0.45), X(0.66), H * 0.7, H * 0.3, p.cell);
  const mr = Math.min(H * 0.13, W * 0.022);
  for (let i = 0; i < 3; i++) {
    const x = X(0.49 + i * 0.065);
    drawOrganelle(g, v.th, 'mitochondrion', x, cy + (i % 2 ? 1 : -1) * H * 0.13, mr);
  }
  // Zellkörper mit Kern
  const nr = H * 0.4;
  const nx = X(0.755);
  g.save();
  shadow(v, 10, 4);
  g.beginPath();
  g.ellipse(nx, cy, Math.max(nr, W * 0.045), nr, 0, 0, TAU);
  g.fillStyle = body(v, nx - nr, cy - nr, 2 * nr, 2 * nr, p.cell);
  g.fill();
  g.shadowColor = 'transparent';
  outline(p.cellEdge);
  g.restore();
  ball(v, nx, cy, nr * 0.62, bioColors(v.th).nucleus);
  // Synapse
  const sr = H * 0.32;
  const sx = X(0.9);
  g.save();
  shadow(v, 10, 4);
  g.beginPath();
  g.ellipse(sx, cy, Math.max(sr, W * 0.035), sr, 0, 0, TAU);
  g.fillStyle = body(v, sx - sr, cy - sr, 2 * sr, 2 * sr, p.cell);
  g.fill();
  g.shadowColor = 'transparent';
  outline(p.cellEdge);
  g.restore();
  for (const [ax, ay] of [[-0.45, -0.3], [0.05, -0.5], [0.4, -0.1], [-0.1, 0.25], [0.35, 0.4]] as const) ball(v, sx + ax * sr, cy + ay * sr, sr * 0.17, p.glut);
  // nachgeschaltete Zelle
  const bx = X(0.975);
  g.save();
  g.beginPath();
  g.moveTo(bx + W * 0.02, cy - H * 0.35);
  g.quadraticCurveTo(bx - W * 0.015, cy, bx + W * 0.02, cy + H * 0.35);
  g.lineWidth = Math.max(5, H * 0.1);
  g.lineCap = 'round';
  g.strokeStyle = mixColor(v.th.series[2]!, p.base, 0.35);
  g.stroke();
  g.restore();
  const released = secret ? 0 : Math.round(6 - 4 * light);
  for (let i = 0; i < released; i++) ball(v, X(0.945) + (i % 2) * 5, cy - H * 0.18 + i * (H * 0.36) / 5, 2.4, p.glut);
  // Licht
  if (light > 0.05) {
    const top = labels ? cy - H / 2 - 22 : box.y + 2;
    for (let i = 0; i < 4; i++) ray(v, X(0.035 + i * 0.09) - 14, top - 14, X(0.06 + i * 0.09), cy - oh / 2 - 2, light, v.still ? 0 : v.time * 8);
  }
  if (!labels) return;
  const above = cy - H / 2 - 14;
  const below = cy + H / 2 + 16;
  const narrow = box.w < 540;
  tag(v, box, narrow ? (v.lang === 'de' ? 'Außenglied' : 'outer segment') : v.lang === 'de' ? 'Außenglied mit Scheibchen' : 'outer segment with discs', X(0.2), below, X(0.2), cy + oh / 2);
  tag(v, box, v.lang === 'de' ? 'Innenglied' : 'inner segment', X(0.54), above, X(0.56), cy - H * 0.35);
  tag(v, box, v.lang === 'de' ? 'Zellkern' : 'nucleus', X(0.755), below, X(0.755), cy + nr * 0.6);
  tag(v, box, v.lang === 'de' ? 'Synapse' : 'synapse', X(0.9), above, X(0.9), cy - sr);
}
