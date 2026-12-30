/** Gemeinsames für die Ansichten: Artenbilder, Namensschilder, Pfeile, Wahlfelder. */
import { drawArrowHead, roundRect, textOn, withAlpha, type Rect } from '../../../sim-core';
import { fit, label, type PanelView } from '../../../sim-core/bio';
import { drawAlgae, drawBacteria, drawClover, drawHerbs, drawMeadowGrass, drawMushrooms, drawOak, drawReed, drawWorm } from './art-plants';
import { drawDeer, drawFox, drawVole, drawWoodMouse } from './art-beasts';
import { drawBlueTit, drawBuzzard, drawHeron, drawOwl, drawSparrowhawk, drawStork } from './art-birds';
import { drawCaterpillar, drawDaphnia, drawGrasshopper, drawPike, drawRoach, drawSnail, drawSpider } from './art-small';
import type { G } from './art-util';
import { level, type DecomposerId, type Habitat, type SpeciesId } from './model';
import { name } from './strings';

export type Organism = SpeciesId | DecomposerId;

export const ART: Record<Organism, (g: G) => void> = {
  eiche: drawOak,
  graeser: drawHerbs,
  raupe: drawCaterpillar,
  waldmaus: drawWoodMouse,
  reh: drawDeer,
  blaumeise: drawBlueTit,
  fuchs: drawFox,
  sperber: drawSparrowhawk,
  waldkauz: drawOwl,
  algen: drawAlgae,
  schilf: drawReed,
  wasserfloh: drawDaphnia,
  schnecke: drawSnail,
  rotauge: drawRoach,
  hecht: drawPike,
  graureiher: drawHeron,
  wgras: drawMeadowGrass,
  klee: drawClover,
  feldmaus: drawVole,
  heuschrecke: drawGrasshopper,
  spinne: drawSpider,
  bussard: drawBuzzard,
  storch: drawStork,
  regenwurm: drawWorm,
  pilze: drawMushrooms,
  bakterien: drawBacteria,
};

/** Farbe der Ernährungsstufe (1 = Produzenten); Destruenten: 0 */
export function levelColor(v: PanelView, lvl: number): string {
  return v.th.series[[5, 2, 3, 1, 4][lvl] ?? 0]!;
}
export const speciesColor = (v: PanelView, h: Habitat, s: SpeciesId): string => levelColor(v, level(h, s));

/** Lebewesen in ein Quadrat mit Seite `size` um (cx, cy): Foto, sonst Zeichnung */
export function drawOrganism(v: PanelView, id: Organism, cx: number, cy: number, size: number, o: { alpha?: number; bob?: number; glow?: boolean } = {}): void {
  const g = v.g;
  const bob = !v.still && o.bob !== undefined ? Math.sin(v.time * 1.7 + o.bob) * size * 0.012 : 0;
  g.save();
  if (o.alpha !== undefined) g.globalAlpha *= o.alpha;
  if (o.glow !== false) {
    // heller Schein, damit sich auch dunkle Tiere vom Hintergrund abheben
    const gr = g.createRadialGradient(cx, cy, size * 0.1, cx, cy, size * 0.62);
    gr.addColorStop(0, withAlpha(v.th.dark ? '#dfe8f2' : '#ffffff', v.th.dark ? 0.3 : 0.78));
    gr.addColorStop(0.65, withAlpha(v.th.dark ? '#dfe8f2' : '#ffffff', v.th.dark ? 0.18 : 0.45));
    gr.addColorStop(1, withAlpha('#ffffff', 0));
    g.fillStyle = gr;
    g.fillRect(cx - size * 0.66, cy - size * 0.66, size * 1.32, size * 1.32);
  }
  const img = v.image(id);
  if (img) {
    const k = Math.min(size / img.width, size / img.height);
    g.drawImage(img, cx - (img.width * k) / 2, cy - (img.height * k) / 2 + bob, img.width * k, img.height * k);
  } else {
    g.translate(cx - size / 2, cy - size / 2 + bob);
    g.scale(size / 100, size / 100);
    ART[id](g);
  }
  g.restore();
}

export interface PlateOptions {
  color?: string;
  dashed?: boolean;
  strong?: boolean;
  size?: number;
}

/** Namensschild, mittig bei (cx, cy) */
export function plate(v: PanelView, text: string, cx: number, cy: number, maxW: number, o: PlateOptions = {}): Rect {
  const g = v.g;
  const base = o.size ?? 13;
  const size = fit(v, text, base, maxW - 10, 650);
  g.font = `650 ${size}px ${v.th.font}`;
  const w = Math.min(maxW, g.measureText(text).width + 14);
  const h = 20;
  const r: Rect = { x: cx - w / 2, y: cy - h / 2, w, h };
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.fillStyle = withAlpha(v.th.bg, 0.92);
  g.fill();
  if (o.color && o.strong) {
    g.fillStyle = o.color;
    g.fill();
  } else if (o.color) {
    g.fillStyle = withAlpha(o.color, 0.2);
    g.fill();
  }
  g.save();
  if (o.dashed) g.setLineDash([3, 3]);
  g.strokeStyle = o.color ?? withAlpha(v.th.text, 0.25);
  g.lineWidth = o.color ? 1.8 : 1;
  g.stroke();
  g.restore();
  label(v, text, cx, cy + 0.5, { size, weight: 650, align: 'center', color: o.color && o.strong ? textOn(o.color, v.th) : v.th.text });
  return r;
}

export interface Pt {
  x: number;
  y: number;
}

/** Punkt auf der kubischen Kurve */
export function bezier(a: Pt, b: Pt, c: Pt, d: Pt, t: number): Pt {
  const u = 1 - t;
  return {
    x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
    y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y,
  };
}

/** Kontrollpunkte eines weichen Pfeils: senkrecht oder waagerecht heraus */
export function curvePoints(a: Pt, d: Pt, vertical: boolean): [Pt, Pt, Pt, Pt] {
  const dy = (d.y - a.y) * 0.55;
  const dx = (d.x - a.x) * 0.55;
  return vertical ? [a, { x: a.x, y: a.y + dy }, { x: d.x, y: d.y - dy }, d] : [a, { x: a.x + dx, y: a.y }, { x: d.x - dx, y: d.y }, d];
}

export interface ArrowOptions {
  color: string;
  vertical?: boolean;
  width?: number;
  dash?: number[];
  /** Punkte fließen in Pfeilrichtung */
  flow?: boolean;
  alpha?: number;
}

export function arrow(v: PanelView, from: Pt, to: Pt, o: ArrowOptions): Pt {
  const g = v.g;
  const [a, b, c, d] = curvePoints(from, to, o.vertical ?? true);
  const w = o.width ?? 2.6;
  const ang = Math.atan2(d.y - c.y, d.x - c.x) || Math.atan2(d.y - a.y, d.x - a.x);
  const head = 9 + w;
  const end = { x: d.x - Math.cos(ang) * head * 0.7, y: d.y - Math.sin(ang) * head * 0.7 };
  g.save();
  g.globalAlpha *= o.alpha ?? 1;
  const path = () => {
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.bezierCurveTo(b.x, b.y, c.x, c.y, end.x, end.y);
  };
  g.lineCap = 'round';
  path();
  g.strokeStyle = withAlpha(v.th.bg, 0.85);
  g.lineWidth = w + 3.5;
  g.stroke();
  g.setLineDash(o.dash ?? []);
  path();
  g.strokeStyle = o.color;
  g.lineWidth = w;
  g.stroke();
  g.setLineDash([]);
  drawArrowHead(g, d.x, d.y, ang, head, o.color);
  if (o.flow && !v.still) {
    for (let i = 0; i < 2; i++) {
      const p = bezier(a, b, c, d, (v.time * 0.45 + i / 2) % 1);
      g.beginPath();
      g.arc(p.x, p.y, w * 0.9, 0, Math.PI * 2);
      g.fillStyle = v.th.bg;
      g.fill();
      g.beginPath();
      g.arc(p.x, p.y, w * 0.6, 0, Math.PI * 2);
      g.fillStyle = o.color;
      g.fill();
    }
  }
  g.restore();
  return bezier(a, b, c, d, 0.5);
}

export interface TabItem {
  id: string;
  text: string;
}

/** Reihe von Wahlfeldern; meldet Tippflächen `id` an */
export function tabs(v: PanelView, r: Rect, items: readonly TabItem[], active: string, accent: string): void {
  const g = v.g;
  const gap = 6;
  const w = (r.w - (items.length - 1) * gap) / items.length;
  items.forEach((it, i) => {
    const q: Rect = { x: r.x + i * (w + gap), y: r.y, w, h: r.h };
    const on = it.id === active;
    roundRect(g, q.x, q.y, q.w, q.h, 9);
    g.fillStyle = on ? accent : withAlpha(v.th.bg, 0.94);
    g.fill();
    g.strokeStyle = on ? accent : withAlpha(v.th.text, 0.22);
    g.lineWidth = 1.2;
    g.stroke();
    const size = fit(v, it.text, 14, q.w - 10, 650);
    label(v, it.text, q.x + q.w / 2, q.y + q.h / 2 + 0.5, { size, weight: 650, align: 'center', color: on ? textOn(accent, v.th) : v.th.text });
    v.hit(it.id, q, it.text);
  });
}

export const speciesName = (v: PanelView, s: Organism): string => name(s, v.lang);
