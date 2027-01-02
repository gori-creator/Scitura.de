/** Plastische Modelle: Bakterium, Virus, Wirtszelle, kleine Stäbchen, Lupen. Alle Formen sind Modelle. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, label, type PanelView } from '../../../sim-core/bio';
import type { Part } from './names';

export const TAU = Math.PI * 2;

/** Farben der Modelle */
export function palette(v: PanelView) {
  const c = bioColors(v.th);
  const base = v.th.dark ? '#10161f' : '#ffffff';
  const [blue, red, green, orange, violet, teal] = v.th.series as [string, string, string, string, string, string];
  return {
    base,
    wall: c.wall,
    membrane: c.membrane,
    plasma: mixColor(base, green, v.th.dark ? 0.24 : 0.2),
    plasmaIn: mixColor(base, green, v.th.dark ? 0.14 : 0.09),
    dna: violet,
    plasmid: red,
    ribosome: c.ribosome,
    flagellum: mixColor(orange, base, 0.15),
    spike: red,
    envelope: orange,
    capsid: teal,
    genome: violet,
    sens: mixColor(blue, base, v.th.dark ? 0.1 : 0.05),
    resist: red,
    cell: mixColor(base, blue, v.th.dark ? 0.2 : 0.14),
    cellEdge: mixColor(blue, base, 0.3),
    nucleus: mixColor(base, violet, v.th.dark ? 0.45 : 0.38),
    good: green,
    bad: red,
  };
}

/** Kugelverlauf */
export function ball(v: PanelView, x: number, y: number, r: number, color: string): void {
  const g = v.g;
  const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
  gr.addColorStop(0, mixColor(color, '#ffffff', v.th.dark ? 0.35 : 0.55));
  gr.addColorStop(0.6, color);
  gr.addColorStop(1, mixColor(color, '#000000', 0.22));
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, Math.max(0.5, r), 0, TAU);
  g.fill();
}

function shadow(v: PanelView, x: number, y: number, w: number, h: number): void {
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha('#000000', v.th.dark ? 0.35 : 0.13);
  g.beginPath();
  g.ellipse(x, y, w, h, 0, 0, TAU);
  g.fill();
  g.restore();
}

/** Stäbchen mit Rundung; `angle` Drehung, `split` 0 bis 1 Einschnürung bei der Teilung */
export function rod(v: PanelView, x: number, y: number, len: number, h: number, angle: number, color: string, o: { split?: number; ring?: string; alpha?: number } = {}): void {
  const g = v.g;
  const split = o.split ?? 0;
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.globalAlpha *= o.alpha ?? 1;
  const parts = split >= 1 ? 2 : 1;
  for (let i = 0; i < parts; i++) {
    const w = parts === 2 ? len / 2 - h * 0.12 : len;
    const ox = parts === 2 ? (i ? len / 4 : -len / 4) : 0;
    const gr = g.createLinearGradient(0, -h / 2, 0, h / 2);
    gr.addColorStop(0, mixColor(color, '#ffffff', 0.4));
    gr.addColorStop(0.55, color);
    gr.addColorStop(1, mixColor(color, '#000000', 0.25));
    g.fillStyle = gr;
    g.beginPath();
    const x0 = ox - w / 2;
    if (parts === 1 && split > 0) {
      const waist = (h / 2) * (1 - split * 0.9);
      g.moveTo(x0 + h / 2, -h / 2);
      g.bezierCurveTo(-h * 0.35, -h / 2, -h * 0.25, -waist, 0, -waist);
      g.bezierCurveTo(h * 0.25, -waist, h * 0.35, -h / 2, w / 2 - h / 2, -h / 2);
      g.arc(w / 2 - h / 2, 0, h / 2, -TAU / 4, TAU / 4);
      g.bezierCurveTo(h * 0.35, h / 2, h * 0.25, waist, 0, waist);
      g.bezierCurveTo(-h * 0.25, waist, -h * 0.35, h / 2, x0 + h / 2, h / 2);
      g.arc(x0 + h / 2, 0, h / 2, TAU / 4, (TAU * 3) / 4);
    } else {
      g.moveTo(x0 + h / 2, -h / 2);
      g.lineTo(x0 + w - h / 2, -h / 2);
      g.arc(x0 + w - h / 2, 0, h / 2, -TAU / 4, TAU / 4);
      g.lineTo(x0 + h / 2, h / 2);
      g.arc(x0 + h / 2, 0, h / 2, TAU / 4, (TAU * 3) / 4);
    }
    g.closePath();
    g.fill();
    if (o.ring) {
      g.strokeStyle = o.ring;
      g.lineWidth = Math.max(1, h * 0.14);
      g.stroke();
    }
  }
  g.restore();
}

/** Pfad der Bakterienform (liegendes Stäbchen) */
function capsule(g: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number): void {
  roundRect(g, cx - w / 2, cy - h / 2, w, h, h / 2);
}

export type Anchors = Partial<Record<Part, [number, number]>>;

/** Bakterium im Längsschnitt; `w` Länge der Zelle ohne Geißel (`w` = 2,3·`h` etwa). Liefert Ankerpunkte der Teile. */
export function drawBacterium(v: PanelView, cx: number, cy: number, w: number, h: number, on: Part | null): Anchors {
  const g = v.g;
  const p = palette(v);
  const hi = v.th.series[4]!;
  const t = v.still ? 0 : v.time;
  const wall = Math.max(4, h * 0.09);
  const left = cx - w / 2;
  const tail = w * 0.4;
  shadow(v, cx, cy + h * 0.62, w * 0.48, h * 0.1);
  const flag = (width: number, color: string) => {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(left + 2, cy);
    for (let i = 1; i <= 30; i++) {
      const u = i / 30;
      g.lineTo(left - u * tail, cy + Math.sin(u * 13 - t * 7) * h * 0.17 * Math.min(1, u * 3));
    }
    g.stroke();
  };
  g.save();
  if (on === 'geissel') flag(Math.max(9, h * 0.15), withAlpha(hi, 0.55));
  flag(Math.max(3, h * 0.045), p.flagellum);
  g.restore();
  // Zellwand
  let gr = g.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
  gr.addColorStop(0, mixColor(p.wall, '#ffffff', 0.45));
  gr.addColorStop(0.5, p.wall);
  gr.addColorStop(1, mixColor(p.wall, '#000000', 0.3));
  capsule(g, cx, cy, w, h);
  g.fillStyle = gr;
  g.fill();
  // Zellmembran
  capsule(g, cx, cy, w - 2 * wall, h - 2 * wall);
  g.fillStyle = p.membrane;
  g.fill();
  // Zellplasma, innen mit Tiefe
  const inW = w - 2 * wall - Math.max(5, h * 0.09);
  const inH = h - 2 * wall - Math.max(5, h * 0.09);
  gr = g.createLinearGradient(0, cy - inH / 2, 0, cy + inH / 2);
  gr.addColorStop(0, mixColor(p.plasma, '#000000', v.th.dark ? 0.25 : 0.1));
  gr.addColorStop(0.35, p.plasmaIn);
  gr.addColorStop(1, p.plasma);
  capsule(g, cx, cy, inW, inH);
  g.fillStyle = gr;
  g.fill();
  if (on === 'wand' || on === 'membran' || on === 'plasma') {
    g.save();
    g.strokeStyle = hi;
    g.lineWidth = on === 'plasma' ? 3 : Math.max(4, wall * 0.75);
    if (on === 'plasma') capsule(g, cx, cy, inW, inH);
    else if (on === 'wand') capsule(g, cx, cy, w - wall, h - wall);
    else capsule(g, cx, cy, w - 2 * wall - h * 0.03, h - 2 * wall - h * 0.03);
    g.stroke();
    if (on === 'plasma') {
      capsule(g, cx, cy, inW, inH);
      g.fillStyle = withAlpha(hi, 0.22);
      g.fill();
    }
    g.restore();
  }
  // Ribosomen
  const ribo: [number, number][] = [];
  for (let i = 0; i < 34; i++) {
    const u = ((i * 0.6180339) % 1) * 0.86 - 0.43;
    const q = ((i * 0.7548776) % 1) * 0.78 - 0.39;
    if (Math.abs(u - 0.0) < 0.2 && Math.abs(q) < 0.3) continue;
    ribo.push([cx + u * inW * (Math.abs(q) > 0.25 ? 0.86 : 1), cy + q * inH]);
  }
  const rr = Math.max(2, h * 0.026);
  for (const [x, y] of ribo) {
    if (on === 'ribosom') ball(v, x, y, rr * 2.1, withAlpha(hi, 0.5));
    ball(v, x, y, rr, p.ribosome);
  }
  // Erbgut: ein verknäuelter Ring
  const dna = (width: number, color: string) => {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineJoin = 'round';
    g.beginPath();
    for (let i = 0; i <= 160; i++) {
      const a = (i / 160) * TAU;
      const k = 1 + 0.28 * Math.sin(a * 7) + 0.14 * Math.sin(a * 13 + 1);
      const x = cx + Math.cos(a) * inW * 0.17 * k + Math.sin(a * 5) * inW * 0.02;
      const y = cy + Math.sin(a) * inH * 0.24 * k;
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.closePath();
    g.stroke();
  };
  g.save();
  if (on === 'dna') dna(Math.max(8, h * 0.1), withAlpha(hi, 0.5));
  dna(Math.max(1.8, h * 0.024), p.dna);
  g.restore();
  const plx = cx + inW * 0.31;
  const ply = cy + inH * 0.12;
  g.save();
  for (const [width, color] of [
    ...(on === 'plasmid' ? ([[Math.max(9, h * 0.11), withAlpha(hi, 0.5)]] as const) : []),
    [Math.max(2, h * 0.03), p.plasmid],
  ] as const) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.arc(plx, ply, inH * 0.11, 0, TAU);
    g.stroke();
  }
  g.restore();
  // Glanz oben
  g.save();
  g.strokeStyle = withAlpha('#ffffff', v.th.dark ? 0.18 : 0.6);
  g.lineWidth = Math.max(2, h * 0.03);
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(left + h * 0.45, cy - h / 2 + wall * 0.4);
  g.lineTo(left + w - h * 0.45, cy - h / 2 + wall * 0.4);
  g.stroke();
  g.restore();
  return {
    geissel: [left - tail * 0.5, cy + Math.sin(0.5 * 13 - t * 7) * h * 0.17],
    wand: [cx - w * 0.27, cy - h / 2 + wall / 2],
    membran: [cx + w * 0.03, cy - h / 2 + wall + 2],
    plasma: [cx - w * 0.28, cy + h * 0.2],
    dna: [cx, cy + inH * 0.22],
    plasmid: [plx, ply],
    ribosom: ribo.reduce((best, q) => (Math.hypot(q[0] - cx - inW * 0.26, q[1] - cy + inH * 0.25) < Math.hypot(best[0] - cx - inW * 0.26, best[1] - cy + inH * 0.25) ? q : best)),
  };
}

/** Virus mit Hülle im Schnitt; `r` Radius der Hülle ohne Stacheln */
export function drawVirus(v: PanelView, cx: number, cy: number, r: number, on: Part | null, o: { spikes?: boolean; shadow?: boolean } = {}): Anchors {
  const g = v.g;
  const p = palette(v);
  const hi = v.th.series[4]!;
  if (o.shadow !== false) shadow(v, cx, cy + r * 1.45, r * 0.9, r * 0.14);
  const n = 14;
  const spin = v.still ? 0 : v.time * 0.12;
  if (o.spikes !== false)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + spin - TAU / 4;
      const x = cx + Math.cos(a) * r * 1.28;
      const y = cy + Math.sin(a) * r * 1.28;
      if (on === 'spikes') ball(v, x, y, r * 0.19, withAlpha(hi, 0.55));
      g.strokeStyle = mixColor(p.spike, '#000000', 0.1);
      g.lineWidth = Math.max(1.5, r * 0.07);
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r * 0.95, cy + Math.sin(a) * r * 0.95);
      g.lineTo(x, y);
      g.stroke();
      ball(v, x, y, r * 0.11, p.spike);
    }
  ball(v, cx, cy, r, p.envelope);
  g.beginPath();
  g.arc(cx, cy, r * 0.82, 0, TAU);
  g.fillStyle = mixColor(p.envelope, p.base, 0.78);
  g.fill();
  if (on === 'huelle') {
    g.strokeStyle = hi;
    g.lineWidth = Math.max(3, r * 0.13);
    g.beginPath();
    g.arc(cx, cy, r * 0.91, 0, TAU);
    g.stroke();
  }
  drawCapsid(v, cx, cy, r * 0.6, on);
  return { spikes: [cx + r * 1.28 * Math.cos(spin - TAU / 4), cy + r * 1.28 * Math.sin(spin - TAU / 4)], huelle: [cx - r * 0.91, cy], kapsid: [cx + r * 0.52, cy - r * 0.28], genom: [cx, cy + r * 0.12] };
}

/** Kapsid (Sechseck aus Proteinkugeln) mit Erbgutfaden; `genome` false: noch leer */
export function drawCapsid(v: PanelView, cx: number, cy: number, r: number, on: Part | null = null, genome = true): void {
  const g = v.g;
  const p = palette(v);
  const hi = v.th.series[4]!;
  const pt = (i: number): [number, number] => {
    const a = (i / 6) * TAU - TAU / 4;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  };
  const path = () => {
    g.beginPath();
    for (let i = 0; i < 6; i++) g[i ? 'lineTo' : 'moveTo'](...pt(i));
    g.closePath();
  };
  path();
  g.fillStyle = mixColor(p.capsid, p.base, 0.62);
  g.fill();
  if (on === 'kapsid') {
    path();
    g.strokeStyle = hi;
    g.lineWidth = Math.max(6, r * 0.34);
    g.lineJoin = 'round';
    g.stroke();
  }
  if (r > 7)
    for (let i = 0; i < 6; i++)
      for (let k = 0; k < 3; k++) {
        const [x0, y0] = pt(i);
        const [x1, y1] = pt(i + 1);
        ball(v, x0 + ((x1 - x0) * k) / 3, y0 + ((y1 - y0) * k) / 3, r * 0.17, p.capsid);
      }
  else {
    path();
    g.strokeStyle = p.capsid;
    g.lineWidth = Math.max(1.5, r * 0.3);
    g.stroke();
  }
  if (genome) drawGenome(v, cx, cy, r * 0.55, on === 'genom');
}

export function drawGenome(v: PanelView, cx: number, cy: number, r: number, on = false): void {
  const g = v.g;
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const [width, color] of [...(on ? ([[Math.max(8, r * 0.55), withAlpha(v.th.series[4]!, 0.55)]] as const) : []), [Math.max(1.4, r * 0.14), palette(v).genome]] as const) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const x = cx + Math.sin(u * TAU * 2.5) * r * (0.55 + 0.4 * Math.sin(u * 4));
      const y = cy - r + 2 * r * u;
      g[i ? 'lineTo' : 'moveTo'](x, y);
    }
    g.stroke();
  }
  g.restore();
}

/** Karte mit dezentem Hintergrund, Inhalt wird auf die Karte beschnitten */
export function inside(v: PanelView, r: Rect, draw: () => void): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 11);
  g.clip();
  draw();
  g.restore();
}

/** Bild in Rahmen (füllt ihn) mit Bildunterschrift darunter; Ersatz zeichnet `draw` */
export function thumbPhoto(v: PanelView, key: string, r: Rect, caption: string, draw: (r: Rect) => void, fit: 'cover' | 'contain' = 'cover'): void {
  const g = v.g;
  const img = v.image(key);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.clip();
  g.fillStyle = v.th.dark ? '#232d3c' : '#eef1f7';
  g.fillRect(r.x, r.y, r.w, r.h);
  if (img) {
    const k = (fit === 'cover' ? Math.max : Math.min)(r.w / img.width, r.h / img.height) * (fit === 'cover' ? 1 : 0.94);
    g.drawImage(img, r.x + (r.w - img.width * k) / 2, r.y + (r.h - img.height * k) / 2, img.width * k, img.height * k);
    if (v.th.dark) {
      g.fillStyle = withAlpha(v.th.bg, 0.2);
      g.fillRect(r.x, r.y, r.w, r.h);
    }
  } else draw(r);
  g.restore();
  g.strokeStyle = withAlpha(v.th.text, 0.18);
  g.lineWidth = 1;
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.stroke();
  if (caption) label(v, caption, r.x + r.w / 2, r.y + r.h + 10, { size: 11, align: 'center', color: v.th.muted });
}
