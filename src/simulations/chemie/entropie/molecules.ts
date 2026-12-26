/**
 * Teilchenbilder für die Entropie: Gasteilchen aus Atomkugeln und die Bühne
 * „vorher / nachher“ einer Reaktion (Gas oben, Lösung, Flüssigkeit oder
 * Feststoff unten). Fotos der Feststoffe sind optional.
 */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { atomColorsFor, drawAtom, drawCrystalSolid, drawSpecies, type ChemTheme } from '../../../sim-core/chem';
import type { TermEntropy } from './model';

export type Photo = (CanvasImageSource & { width: number; height: number }) | null;

/** Atome eines Teilchens: Symbol, x, y (in Atomradien), Größenfaktor */
type Shape = readonly (readonly [string, number, number, number])[];
const H = 0.72;
export const SHAPES: Record<string, Shape> = {
  H2: [['H', -0.5, 0, H], ['H', 0.5, 0, H]],
  N2: [['N', -0.65, 0, 1], ['N', 0.65, 0, 1]],
  O2: [['O', -0.65, 0, 1], ['O', 0.65, 0, 1]],
  O3: [['O', -1.1, 0.4, 1], ['O', 1.1, 0.4, 1], ['O', 0, -0.3, 1]],
  NO: [['N', -0.65, 0, 1], ['O', 0.65, 0, 1]],
  NO2: [['O', -1.05, 0.5, 1], ['O', 1.05, 0.5, 1], ['N', 0, -0.2, 1]],
  N2O4: [['O', -1.6, -1.1, 1], ['O', -1.6, 1.1, 1], ['O', 1.6, -1.1, 1], ['O', 1.6, 1.1, 1], ['N', -0.75, 0, 1], ['N', 0.75, 0, 1]],
  H2O: [['H', -0.85, 0.65, H], ['H', 0.85, 0.65, H], ['O', 0, 0, 1]],
  CO2: [['O', -1.25, 0, 1], ['O', 1.25, 0, 1], ['C', 0, 0, 1]],
  SO2: [['O', -1.2, 0.6, 1], ['O', 1.2, 0.6, 1], ['S', 0, -0.1, 1.2]],
  SO3: [['O', 0, -1.4, 1], ['O', -1.2, 0.7, 1], ['O', 1.2, 0.7, 1], ['S', 0, 0, 1.2]],
  NH3: [['H', -0.95, 0.55, H], ['H', 0.95, 0.55, H], ['N', 0, -0.1, 1.05], ['H', 0, 0.95, H]],
  CH4: [['H', -0.95, -0.7, H], ['H', 0.95, -0.7, H], ['H', -0.95, 0.8, H], ['C', 0, 0, 1.1], ['H', 0.9, 0.85, H]],
  C2H6: [['H', -1.5, -0.95, H], ['H', -1.5, 0.95, H], ['H', 1.5, -0.95, H], ['H', 1.5, 0.95, H], ['H', -1.85, 0, H], ['H', 1.85, 0, H], ['C', -0.75, 0, 1.1], ['C', 0.75, 0, 1.1]],
  C3H8: [['H', -2.1, -0.6, H], ['H', -2, 0.9, H], ['H', 2.1, -0.6, H], ['H', 2, 0.9, H], ['H', -1.2, -0.9, H], ['H', 1.2, -0.9, H], ['H', -0.5, 1.2, H], ['H', 0.5, 1.2, H], ['C', -1.25, 0.15, 1.1], ['C', 1.25, 0.15, 1.1], ['C', 0, -0.3, 1.1]],
};

/** „N2O4(g)“ → „N2O4“ */
export const bare = (species: string) => species.replace(/\((s|l|g|aq)\)$/, '');

export function drawMol(g: CanvasRenderingContext2D, key: string, x: number, y: number, rad: number, ang: number, th: ChemTheme): boolean {
  const shape = SHAPES[key];
  if (!shape) return false;
  const colors = atomColorsFor(th);
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  for (const [symbol, dx, dy, k] of shape) drawAtom(g, { symbol, x: x + (dx * c - dy * s) * rad, y: y + (dx * s + dy * c) * rad, radius: rad * k, scale: 1, colors, theme: th, label: false });
  return true;
}

const rnd = (k: number) => {
  const v = Math.sin(k * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Teilchen eines Gases gleichmäßig, aber unregelmäßig in ein Rechteck setzen */
export function scatterGas(g: CanvasRenderingContext2D, r: Rect, keys: readonly string[], rad: number, th: ChemTheme): void {
  const n = keys.length;
  if (!n) return;
  const cols = Math.max(1, Math.round(Math.sqrt((n * r.w) / Math.max(1, r.h))));
  const rows = Math.ceil(n / cols);
  // feste Mischung der Sorten
  const order = keys.map((k, i) => ({ k, o: rnd(i + 5) })).sort((a, b) => a.o - b.o);
  order.forEach(({ k }, i) => {
    const row = Math.floor(i / cols);
    const inRow = row === rows - 1 ? n - cols * (rows - 1) : cols;
    const cw = r.w / inRow;
    const ch = r.h / rows;
    const x = r.x + cw * ((i % cols) + 0.5) + (rnd(i * 3 + 1) - 0.5) * Math.max(0, cw - rad * 5);
    const y = r.y + ch * (row + 0.5) + (rnd(i * 5 + 2) - 0.5) * Math.max(0, ch - rad * 5);
    drawMol(g, k, x, y, rad, rnd(i * 7 + 3) * 6.28, th);
  });
}

/** Glaskasten mit Glanz */
export function glassBox(g: CanvasRenderingContext2D, r: Rect, th: ChemTheme): void {
  const lg = g.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
  lg.addColorStop(0, th.dark ? '#22324a' : '#ffffff');
  lg.addColorStop(1, th.dark ? '#121b2a' : '#dce8f4');
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.fillStyle = lg;
  g.fill();
  g.strokeStyle = th.dark ? '#7d8da3' : '#8794a6';
  g.lineWidth = 2.5;
  g.stroke();
}

/** Zahl der gezeichneten Teilchen je Formelumsatz (für vorher und nachher gleich) */
export function copies(a: readonly TermEntropy[], b: readonly TermEntropy[]): number {
  const gas = (ts: readonly TermEntropy[]) => ts.reduce((s, t) => s + (t.state === 'g' ? t.coef : 0), 0);
  const top = Math.max(gas(a), gas(b), 1);
  return Math.max(1, Math.min(4, Math.floor(12 / top)));
}

/** Eine Seite der Reaktion: Gasteilchen oben, übrige Stoffe unten im Glaskasten */
export function drawSide(g: CanvasRenderingContext2D, r: Rect, terms: readonly TermEntropy[], m: number, th: ChemTheme, photo: (species: string) => Photo): void {
  g.save();
  glassBox(g, r, th);
  roundRect(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 8);
  g.clip();
  const gas = terms.filter((t) => t.state === 'g');
  const liquid = terms.filter((t) => t.state === 'l');
  const ions = terms.filter((t) => t.state === 'aq');
  const solid = terms.filter((t) => t.state === 's');
  const rad = Math.max(3, Math.min(6.5, r.w * 0.034, r.h * 0.05));
  let floor = r.y + r.h - 4;
  if (liquid.length || ions.length) {
    const h = r.h * (ions.length ? 0.72 : gas.length || solid.length ? 0.34 : 0.55);
    const top = r.y + r.h - h;
    const lg = g.createLinearGradient(0, top, 0, r.y + r.h);
    lg.addColorStop(0, withAlpha('#7cc0ee', th.dark ? 0.35 : 0.42));
    lg.addColorStop(1, withAlpha('#3f8fd0', th.dark ? 0.5 : 0.5));
    g.fillStyle = lg;
    g.fillRect(r.x, top, r.w, h);
    const area: Rect = { x: r.x + 6, y: top + 5, w: r.w - 12, h: h - 10 };
    if (ions.length) {
      // Sorten abwechselnd, damit sie gemischt liegen
      const list = Array.from({ length: 4 }, () => ions.flatMap((t) => Array<string>(t.coef).fill(t.label.replace(/\(aq\)$/, '')))).flat();
      const cols = Math.max(2, Math.round(Math.sqrt((list.length * area.w) / area.h)));
      const rows = Math.ceil(list.length / cols);
      list.forEach((label, i) => {
        const x = area.x + (area.w * ((i % cols) + 0.5)) / cols + (rnd(i * 4) - 0.5) * 8;
        const y = area.y + (area.h * (Math.floor(i / cols) + 0.5)) / rows + (rnd(i * 6) - 0.5) * 8;
        const radius = Math.min(14, area.w / cols / 2.6, area.h / rows / 2.4);
        drawSpecies(g, { label, x, y, radius, colors: atomColorsFor(th), theme: th, showLabel: radius >= 11, shadow: false });
      });
    } else scatterGas(g, area, liquid.flatMap((t) => Array<string>(Math.min(12, t.coef * m * 2)).fill(bare(t.species))), rad * 0.85, th);
    floor = top - 3;
  }
  if (solid.length) {
    const h = Math.min(r.h * (gas.length ? 0.42 : 0.62), (r.w / solid.length) * 0.95);
    const slot = r.w / solid.length;
    const base = liquid.length ? r.y + r.h - 4 : floor;
    solid.forEach((t, i) => {
      const box: Rect = { x: r.x + slot * i + 4, y: base - h, w: slot - 8, h };
      const img = photo(t.species);
      if (img) drawImageFit(g, img, box);
      else {
        // ohne Foto: Häufchen heller Kristalle
        const s = Math.min(box.w, box.h) * 0.34;
        const cx = box.x + box.w / 2;
        for (const [dx, dy, yaw] of [[-0.75, 0, 0.5], [0.75, 0, 0.9], [0, -0.55, 0.2]] as const) drawCrystalSolid(g, { kind: 'cube', x: cx + dx * s, y: base - s * 0.6 + dy * s, size: s, theme: th, color: th.dark ? '#d5dce5' : '#eef1f5', yaw });
      }
    });
    floor = Math.min(floor, base - h * 0.85);
  }
  if (gas.length) scatterGas(g, { x: r.x + 8, y: r.y + 24, w: r.w - 16, h: Math.max(10, floor - r.y - 28) }, gas.flatMap((t) => Array<string>(t.coef * m).fill(bare(t.species))), rad, th);
  g.restore();
}
