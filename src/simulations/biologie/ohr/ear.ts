/**
 * Schnitt durch ein (rechtes) Ohr von vorn: Ohrmuschel links, Innenohr rechts. Gezeichnet
 * in Bild-Einheiten (0 bis 100 × 0 bis 72), nicht maßstäblich: Mittel- und Innenohr sind
 * vergrößert. Bewegungen sind stark übertrieben.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import type { PartId } from './model';

export const EAR_W = 100;
export const EAR_H = 72;

export interface EarPos {
  x: number;
  y: number;
  s: number;
}
export function fitEar(r: Rect): EarPos {
  const s = Math.min(r.w / EAR_W, r.h / EAR_H);
  return { s, x: r.x + (r.w - EAR_W * s) / 2, y: r.y + (r.h - EAR_H * s) / 2 };
}
export const at = (p: EarPos, x: number, y: number): { x: number; y: number } => ({ x: p.x + x * p.s, y: p.y + y * p.s });

/** Punkt am Teil (für Linien) und Platz der Nummer am Handy */
export const ANCHOR: Record<PartId, { a: [number, number]; dot: [number, number]; top: boolean }> = {
  ohrmuschel: { a: [9, 20], dot: [9, 20], top: true },
  gehoergang: { a: [37, 39], dot: [37, 39], top: false },
  trommelfell: { a: [52.6, 42.5], dot: [45, 54], top: false },
  hammer: { a: [56.6, 28], dot: [50, 17], top: true },
  amboss: { a: [61, 28], dot: [59, 13], top: true },
  steigbuegel: { a: [63.4, 36.2], dot: [55, 61], top: false },
  fenster: { a: [66.2, 40], dot: [65, 57], top: false },
  schnecke: { a: [84, 58], dot: [86, 59], top: false },
  nerv: { a: [94, 41], dot: [94, 41], top: true },
  bogen: { a: [76, 19], dot: [76, 19], top: true },
  trompete: { a: [66, 61], dot: [73, 68], top: false },
};

export function palette(v: PanelView) {
  const d = v.th.dark;
  const c = (light: string, dark: string) => (d ? dark : light);
  return {
    skin: c('#f2bd9c', '#c99274'),
    skinDeep: c('#dc9374', '#a66d55'),
    skinEdge: c('#b56d53', '#7c4c3c'),
    bone: c('#f1e2c4', '#8c7f68'),
    boneDot: c('#d4bd92', '#6b604d'),
    canal: c('#a8634d', '#5e3a30'),
    air: c('#fbeeea', '#33262a'),
    drum: c('#dfe6ee', '#b9c4d2'),
    drumEdge: c('#8593a6', '#e4ebf5'),
    ossicle: c('#f7e7b4', '#dcc98c'),
    ossicleEdge: c('#a98b3e', '#6f5c2a'),
    inner: c('#7fb9e6', '#4f8fc4'),
    innerEdge: c('#2f6f9f', '#a9d4f5'),
    innerLight: c('#cfe6f8', '#86b9e2'),
    nerve: c('#f0cd58', '#d6b445'),
    nerveEdge: c('#a78a22', '#6f5c17'),
    tube: c('#e4a08c', '#9c685a'),
    mark: v.th.series[1]!,
    wave: v.th.series[0]!,
  };
}
type Colors = ReturnType<typeof palette>;

export interface EarLook {
  mark?: PartId | null;
  /** Schwingung von Trommelfell und Knöchelchen, −1 bis 1 */
  push?: number;
  /** Stelle in der Schnecke, 0 = Anfang am Steigbügel, 1 = Spitze; dort leuchtet es */
  glow?: number | null;
  glowAmp?: number;
}

/** Punkt der Schneckenwindung, `u` 0 = Anfang am Steigbügel, 1 = Spitze */
export function spiral(u: number, cx = 80, cy = 50, r0 = 11, turns = 2.5): { x: number; y: number } {
  const a = Math.PI + u * turns * 2 * Math.PI;
  const rad = r0 * (1 - 0.86 * u);
  // die Windung läuft gegen den Uhrzeigersinn nach innen
  return { x: cx + Math.cos(a) * rad, y: cy - Math.sin(a) * rad };
}

function path(g: CanvasRenderingContext2D, d: readonly (readonly number[])[], close = true): void {
  g.beginPath();
  for (const c of d) {
    if (c.length === 2) {
      if (c === d[0]) g.moveTo(c[0]!, c[1]!);
      else g.lineTo(c[0]!, c[1]!);
    } else g.bezierCurveTo(c[0]!, c[1]!, c[2]!, c[3]!, c[4]!, c[5]!);
  }
  if (close) g.closePath();
}

/** Rohr mit Rand: dicker Strich in Randfarbe, darüber die Füllfarbe */
function tube(g: CanvasRenderingContext2D, d: readonly (readonly number[])[], w: number, fill: string, edge: string): void {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  path(g, d, false);
  g.strokeStyle = edge;
  g.lineWidth = w + 0.7;
  g.stroke();
  g.strokeStyle = fill;
  g.lineWidth = w;
  g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.28)';
  g.lineWidth = w * 0.25;
  g.stroke();
}

function blob(g: CanvasRenderingContext2D, fill: string, edge: string, w = 0.4): void {
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = edge;
  g.lineWidth = w;
  g.stroke();
}

function bone(g: CanvasRenderingContext2D, c: Colors): void {
  path(g, [[25, 12], [34, 3, 52, 8, 62, 5], [78, 0, 97, 8, 98, 24], [100, 40, 99, 58, 90, 64], [84, 70, 74, 64, 66, 60], [56, 55, 42, 52, 34, 53], [28, 54, 25, 50, 25, 46]]);
  blob(g, c.bone, c.boneDot, 0.5);
  g.save();
  g.clip();
  g.fillStyle = c.boneDot;
  // feste Streuung für die Knochenbälkchen
  for (let i = 0; i < 260; i++) {
    const x = 26 + ((i * 37.7) % 73);
    const y = 4 + ((i * 23.3 + (i % 7) * 3.1) % 63);
    g.beginPath();
    g.ellipse(x, y, 0.45 + (i % 3) * 0.2, 0.3 + (i % 2) * 0.2, i, 0, 2 * Math.PI);
    g.fill();
  }
  g.restore();
}

function pinna(g: CanvasRenderingContext2D, c: Colors, on: boolean): void {
  const gr = g.createLinearGradient(3, 8, 28, 64);
  const base = on ? c.mark : c.skin;
  gr.addColorStop(0, mixColor(base, '#ffffff', 0.22));
  gr.addColorStop(1, mixColor(base, '#000000', 0.1));
  path(g, [[27, 33], [29, 18, 26, 6, 17, 5], [7, 4, 1, 14, 2, 27], [3, 40, 9, 45, 10, 55], [11, 67, 20, 70, 24, 62], [27, 56, 24, 50, 28, 45]]);
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = c.skinEdge;
  g.lineWidth = 0.6;
  g.stroke();
  g.lineCap = 'round';
  // Rand der Muschel (Helix) und innere Leiste
  const line = (d: readonly (readonly number[])[], w: number, color: string) => {
    path(g, d, false);
    g.strokeStyle = color;
    g.lineWidth = w;
    g.stroke();
  };
  const shade = on ? mixColor(c.mark, '#000000', 0.25) : c.skinDeep;
  line([[23, 27], [25, 16, 21, 9.5, 15.5, 9.5], [8.5, 9.5, 5.5, 17, 6.5, 27], [7.5, 37, 13, 42, 14, 52]], 2.6, shade);
  line([[19, 16], [12, 20, 11.5, 28, 16, 34], [19.5, 38, 14.5, 44, 18, 50], [19, 52, 22, 53, 23, 50]], 2.2, shade);
  line([[17, 17], [19, 22, 22, 25, 22.5, 30]], 1.6, shade);
}

/** alles zeichnen; `p` aus `fitEar` */
export function drawEar(v: PanelView, p: EarPos, o: EarLook = {}): void {
  const g = v.g;
  const c = palette(v);
  const mark = o.mark ?? null;
  const col = (id: PartId, base: string) => (mark === id ? c.mark : base);
  const push = (o.push ?? 0) * 0.9;
  g.save();
  g.translate(p.x, p.y);
  g.scale(p.s, p.s);
  g.lineJoin = 'round';

  bone(g, c);

  // Ohrtrompete
  tube(g, [[59, 47], [61, 55, 66, 60, 71, 69]], mark === 'trompete' ? 4.6 : 4, col('trompete', c.tube), c.skinEdge);

  // Paukenhöhle (Luft)
  g.beginPath();
  g.ellipse(59, 36, 9.4, 14.5, 0, 0, 2 * Math.PI);
  blob(g, c.air, c.skinEdge, 0.4);

  // Gehörgang: Haut und Luftraum
  path(g, [[22, 30], [30, 29, 36, 37, 50.5, 29.5], [55.8, 46.5], [42, 50, 32, 44, 22, 47]]);
  blob(g, col('gehoergang', c.skinDeep), c.skinEdge, 0.5);
  path(g, [[22, 33], [30, 32, 37, 40, 51, 32], [54.8, 44], [42, 47, 32, 41, 22, 44]]);
  g.fillStyle = mark === 'gehoergang' ? mixColor(c.mark, c.air, 0.5) : c.canal;
  g.fill();

  pinna(g, c, mark === 'ohrmuschel');
  // Eingang
  g.beginPath();
  g.ellipse(22.5, 38.5, 2.6, 6, 0, 0, 2 * Math.PI);
  g.fillStyle = mark === 'gehoergang' ? mixColor(c.mark, c.air, 0.5) : c.canal;
  g.fill();

  // Hörnerv
  const nerve = (d: readonly (readonly number[])[], w: number) => tube(g, d, w, col('nerv', c.nerve), c.nerveEdge);
  nerve([[73, 38], [82, 36, 90, 37, 99, 37.5]], 2.6);
  nerve([[81, 49], [86, 42, 92, 41, 99, 42]], 3.2);

  // Bogengänge
  const canal = col('bogen', c.inner);
  tube(g, [[68, 34], [58, 8, 78, 5, 71.5, 34]], 2.2, canal, c.innerEdge);
  tube(g, [[70, 35], [74, 11, 95, 17, 73, 38]], 2.2, canal, c.innerEdge);
  tube(g, [[72, 37], [91, 22, 95, 41, 72.5, 42]], 2.2, canal, c.innerEdge);
  for (const [x, y] of [[68.4, 32.5], [71.6, 33.6], [73.6, 36.2]] as const) {
    g.beginPath();
    g.arc(x, y, 1.9, 0, 2 * Math.PI);
    blob(g, canal, c.innerEdge, 0.35);
  }

  // Vorhof
  g.beginPath();
  g.ellipse(70, 39.5, 4.4, 6.2, 0, 0, 2 * Math.PI);
  blob(g, c.inner, c.innerEdge);

  // Hörschnecke
  const snail = col('schnecke', c.inner);
  const pts = Array.from({ length: 120 }, (_, i) => spiral(i / 119));
  g.beginPath();
  g.arc(80, 50, 11.2, 0, 2 * Math.PI);
  g.fillStyle = withAlpha(c.innerLight, 0.55);
  g.fill();
  const stroke = (from: number, to: number, w: number, color: string) => {
    g.beginPath();
    for (let i = from; i <= to; i++) {
      if (i === from) g.moveTo(pts[i]!.x, pts[i]!.y);
      else g.lineTo(pts[i]!.x, pts[i]!.y);
    }
    g.strokeStyle = color;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.stroke();
  };
  tube(g, [[70, 43], [69, 45, 69, 47, 69, 50]], 3.6, snail, c.innerEdge);
  // erst alle Ränder, dann alle Füllungen, damit keine Nähte entstehen
  for (const [extra, color] of [[0.7, c.innerEdge], [0, snail]] as const)
    for (let i = 0; i < 119; i += 6) stroke(i, Math.min(119, i + 7), 3.8 - (i / 119) * 2.2 + extra, color);
  stroke(0, 119, 0.5, c.innerLight);

  // rundes Fenster
  g.beginPath();
  g.ellipse(68.2, 46.3, 0.8, 1.8, 0.3, 0, 2 * Math.PI);
  blob(g, c.drum, c.drumEdge, 0.3);

  // ovales Fenster
  g.beginPath();
  g.ellipse(66.1 + push * 0.35, 39, 0.9, 3.6, 0, 0, 2 * Math.PI);
  blob(g, col('fenster', c.drum), c.drumEdge, 0.35);

  // Trommelfell (Kegel, Spitze nach innen)
  g.beginPath();
  g.moveTo(50.6, 29.6);
  g.quadraticCurveTo(53 + push, 37, 53.4 + push, 39.5);
  g.quadraticCurveTo(54 + push, 42.5, 55.6, 46.4);
  g.strokeStyle = c.drumEdge;
  g.lineWidth = mark === 'trommelfell' ? 2.4 : 1.6;
  g.lineCap = 'round';
  g.stroke();
  g.strokeStyle = col('trommelfell', c.drum);
  g.lineWidth = mark === 'trommelfell' ? 1.6 : 0.9;
  g.stroke();

  // Gehörknöchelchen
  g.save();
  g.translate(push, 0);
  const ham = col('hammer', c.ossicle);
  const anv = col('amboss', c.ossicle);
  const sti = col('steigbuegel', c.ossicle);
  // Amboss: Körper und langer Fortsatz
  path(g, [[58.4, 25.6], [60, 22.6, 64.6, 24, 64, 27], [63.6, 28.8, 63, 29, 62.6, 30], [62.4, 32, 62.4, 34, 62.6, 36.6], [62.4, 38, 61, 37.8, 61, 36.6], [60.8, 33.5, 60.4, 31.5, 59.6, 30], [58, 29, 57.6, 27, 58.4, 25.6]]);
  blob(g, anv, c.ossicleEdge, 0.4);
  // Hammer: Kopf und Stiel zum Trommelfell
  path(g, [[54.4, 26], [55, 22.6, 59.6, 23, 59.4, 26.4], [59.3, 28.4, 57.6, 29, 57, 30], [55.8, 33, 55, 36.5, 54.2, 39.8], [53.8, 40.8, 52.6, 40.4, 52.9, 39], [53.6, 35.5, 54.2, 32.5, 55.2, 29.6], [54.6, 28.6, 54.2, 27.4, 54.4, 26]]);
  blob(g, ham, c.ossicleEdge, 0.4);
  // Steigbügel
  g.lineCap = 'round';
  const arms = () => {
    g.beginPath();
    g.moveTo(61.8, 37);
    g.bezierCurveTo(62.5, 34.6, 64, 35, 65, 36.3);
    g.moveTo(61.8, 37);
    g.bezierCurveTo(62.5, 40.4, 64, 40.8, 65, 41.2);
  };
  arms();
  g.strokeStyle = c.ossicleEdge;
  g.lineWidth = mark === 'steigbuegel' ? 2 : 1.5;
  g.stroke();
  g.strokeStyle = sti;
  g.lineWidth = mark === 'steigbuegel' ? 1.3 : 0.85;
  g.stroke();
  g.beginPath();
  g.rect(64.7, 35.4, 1, 6.6);
  blob(g, sti, c.ossicleEdge, 0.35);
  g.restore();

  if (o.glow !== null && o.glow !== undefined) {
    const q = spiral(o.glow);
    const a = o.glowAmp ?? 1;
    const gr = g.createRadialGradient(q.x, q.y, 0.3, q.x, q.y, 4.5);
    gr.addColorStop(0, withAlpha(c.mark, 0.95 * a));
    gr.addColorStop(1, withAlpha(c.mark, 0));
    g.fillStyle = gr;
    g.beginPath();
    g.arc(q.x, q.y, 4.5, 0, 2 * Math.PI);
    g.fill();
  }
  g.restore();
}
