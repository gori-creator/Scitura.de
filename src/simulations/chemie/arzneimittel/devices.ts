/**
 * Gezeichnete Bausteine der Simulation „Arzneimittel“: Zeitleiste mit
 * Kacheln, Strukturformeln (Skelettformel mit markierten Gruppen), Becherglas
 * im Wasserbad mit ausfallenden Kristallen, Reagenzgläser mit Eisen(III)-
 * chlorid, Tablette, Rindenstreifen, Enzym mit Tasche, Membran mit Teilchen.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { buildMolecule, drawBeaker, drawSmallCharge, drawSphere, drawMolecule, drawTestTube, fitMolecule, mixColor, moleculeLayout, type Molecule } from '../../../sim-core/chem';
import { GROUP_ORDER, groupColor, hash, label, legendItem, measure, paper, part, wrap, type GroupId, type View } from './common';

/* ------------------------------------------------------------------ */
/* Farben der Stoffe (aus dem Thema gemischt)                          */
/* ------------------------------------------------------------------ */

/** weiße Kristalle und Tabletten */
export const whiteColor = (v: View): string => mixColor(v.th.dark ? v.th.text : v.th.bg, v.th.muted, v.th.dark ? 0.1 : 0.04);
/** Weidenrinde: graubraun */
export const barkColor = (v: View): string => mixColor(mixColor(v.th.muted, v.th.series[3]!, 0.45), v.th.bg, v.th.dark ? 0.1 : 0.2);
/** farblose Lösung im Reagenzglas */
export const clearColor = (v: View): string => mixColor(v.th.bg, v.th.series[0]!, v.th.dark ? 0.16 : 0.07);
/** Wasserbad */
export const bathColor = (v: View): string => mixColor(v.th.series[0]!, v.th.bg, v.th.dark ? 0.7 : 0.8);
/** Eisen(III)-chlorid-Lösung: blassgelb */
export const feColor = (v: View): string => mixColor(v.th.series[3]!, v.th.bg, v.th.dark ? 0.62 : 0.78);
/** Lösung mit Eisen(III)-chlorid und Violettfärbung 0…1 */
export const probeColor = (v: View, intensity: number): string => mixColor(feColor(v), mixColor(v.th.series[4]!, v.th.text, v.th.dark ? 0.05 : 0.25), Math.max(0, Math.min(1, intensity)) * 0.95);

/* ------------------------------------------------------------------ */
/* Zeitleiste                                                          */
/* ------------------------------------------------------------------ */

export interface TimelineItem {
  id: string;
  title: string;
  /** Jahr oder Zeitraum unter dem Titel */
  sub: string;
  /** Kurzform des Titels, wenn die Kachel sehr schmal ist */
  short?: string;
  sel: boolean;
  /** Foto-Schlüssel */
  image?: string;
  /** gezeichnetes Bild für den Fall ohne Foto */
  icon: (box: Rect) => void;
}

/** Zeitleiste mit Kacheln und Pfeilen dazwischen; Kachel antippbar. */
export function drawTimeline(v: View, r: Rect, items: TimelineItem[], accent: string): void {
  const g = v.g;
  const n = items.length;
  const arrow = r.w < 480 ? 14 : 26;
  const tw = (r.w - arrow * (n - 1)) / n;
  items.forEach((it, i) => {
    const t: Rect = { x: r.x + i * (tw + arrow), y: r.y, w: tw, h: r.h };
    g.save();
    roundRect(g, t.x, t.y, t.w, t.h, 10);
    g.fillStyle = it.sel ? withAlpha(accent, v.th.dark ? 0.26 : 0.12) : paper(v);
    g.fill();
    g.strokeStyle = it.sel ? accent : withAlpha(v.th.text, 0.16);
    g.lineWidth = it.sel ? 2.4 : 1;
    g.stroke();
    g.restore();
    const compact = t.h < 96 && t.w >= 170;
    const side = compact ? Math.min(t.h - 12, t.w * 0.3) : Math.min(t.w - 16, t.h - 48);
    const box: Rect = compact ? { x: t.x + 6, y: t.y + 6, w: side, h: side } : { x: t.x + (t.w - side) / 2, y: t.y + 6, w: side, h: side };
    const img = it.image ? v.image(it.image) : null;
    if (img && img.width > 0) {
      const s = Math.min(box.w / img.width, box.h / img.height);
      g.drawImage(img, box.x + (box.w - img.width * s) / 2, box.y + (box.h - img.height * s) / 2, img.width * s, img.height * s);
    } else it.icon(box);
    const tx = compact ? box.x + box.w + 8 : t.x + t.w / 2;
    const room = compact ? t.x + t.w - 8 - tx : t.w - 10;
    const align: CanvasTextAlign = compact ? 'left' : 'center';
    let size = 13.5;
    let title = it.title;
    while (size > 11 && measure(v, title, size, 700) > room) size -= 0.5;
    if (it.short && Math.max(...title.split(/\s+/).map((wd) => measure(v, wd, size, 700))) > room) {
      title = it.short;
      size = 13.5;
    }
    const lines = measure(v, title, size, 700) > room ? wrap(v, title, room, size, 700).slice(0, 2) : [title];
    const lh = size * 1.18;
    const y0 = compact ? t.y + t.h / 2 - (lines.length * lh) / 2 - 7 : t.y + t.h - 14 - (lines.length - 1) * lh - 13;
    lines.forEach((ln, k) => label(v, ln, tx, y0 + lh * (k + 0.5) + (compact ? 0 : 0), { size, weight: it.sel ? 700 : 600, align }));
    const subY = compact ? y0 + lines.length * lh + 10 : t.y + t.h - 11;
    if (measure(v, it.sub, 11.5) <= room && (compact || t.h >= 100)) label(v, it.sub, tx, subY, { size: 11.5, color: v.th.muted, align });
    v.hit(`tile:${it.id}`, t, `${it.title} ${it.sub}`);
    if (i < n - 1) {
      const ax = t.x + t.w + 3;
      const ay = t.y + t.h / 2;
      g.save();
      g.strokeStyle = withAlpha(v.th.text, 0.5);
      g.lineWidth = 2;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(ax, ay);
      g.lineTo(ax + arrow - 6, ay);
      g.moveTo(ax + arrow - 12, ay - 5);
      g.lineTo(ax + arrow - 6, ay);
      g.lineTo(ax + arrow - 12, ay + 5);
      g.stroke();
      g.restore();
    }
  });
}

/* ------------------------------------------------------------------ */
/* Strukturformeln                                                     */
/* ------------------------------------------------------------------ */

export type MolId = 'salicylic' | 'ass';

const HX = Math.sqrt(3) / 2;
const ringPos = (k: number): [number, number] => [Math.cos(-Math.PI / 2 + (k * Math.PI) / 3), Math.sin(-Math.PI / 2 + (k * Math.PI) / 3)];
const RING_BONDS: [number, number, 1 | 2][] = [[0, 1, 2], [1, 2, 1], [2, 3, 2], [3, 4, 1], [4, 5, 2], [5, 0, 1]];

/** Salicylsäure: Ring (0–5), Carboxygruppe (6–8), phenolische OH-Gruppe (9) */
const SALICYLIC = buildMolecule({
  id: 'salicylic-acid',
  name: { de: 'Salicylsäure', en: 'Salicylic acid' },
  formula: 'C_7H_6O_3',
  atoms: [
    ...Array.from({ length: 6 }, (_, k): ['C', number, number] => ['C', ringPos(k)[0], ringPos(k)[1]]),
    ['C', 2 * HX, -1],
    ['O', 2 * HX, -2],
    ['O', 3 * HX, -0.5],
    ['O', 2 * HX, 1],
  ],
  bonds: [...RING_BONDS, [1, 6], [6, 7, 2], [6, 8], [2, 9]],
});

/** Acetylsalicylsäure: wie oben, aber Estergruppe (9–11) und Methyl (12) statt OH */
const ASS_MOL = buildMolecule({
  id: 'acetylsalicylic-acid',
  name: { de: 'Acetylsalicylsäure', en: 'Acetylsalicylic acid' },
  formula: 'C_9H_8O_4',
  atoms: [
    ...Array.from({ length: 6 }, (_, k): ['C', number, number] => ['C', ringPos(k)[0], ringPos(k)[1]]),
    ['C', 2 * HX, -1],
    ['O', 2 * HX, -2],
    ['O', 3 * HX, -0.5],
    ['O', 2 * HX, 1],
    ['C', 2 * HX, 2],
    ['O', 3 * HX, 2.5],
    ['C', HX, 2.5],
  ],
  bonds: [...RING_BONDS, [1, 6], [6, 7, 2], [6, 8], [2, 9], [9, 10], [10, 11, 2], [10, 12]],
});

export const MOLS: Record<MolId, Molecule> = { salicylic: SALICYLIC, ass: ASS_MOL };

/** Atomnummern der markierten Gruppen je Molekül (Reihenfolge der Linie) */
const GROUPS: Record<MolId, Partial<Record<GroupId, number[]>>> = {
  salicylic: { ring: [0, 1, 2, 3, 4, 5], carboxy: [7, 6, 8], phenol: [9] },
  ass: { ring: [0, 1, 2, 3, 4, 5], carboxy: [7, 6, 8], ester: [11, 10, 9] },
};

/** Gruppen, die im Molekül vorkommen (für die Legende) */
export const groupsOf = (id: MolId): GroupId[] => GROUP_ORDER.filter((gId) => GROUPS[id][gId]);

/**
 * Skelettformel in ein Rechteck: erst die farbigen Streifen hinter den
 * Gruppen, darüber die Formel. Gibt die Bindungslänge zurück.
 */
export function drawStructure(v: View, box: Rect, id: MolId, o: { groups?: boolean; maxBond?: number } = {}): number {
  const mol = MOLS[id];
  const g = v.g;
  const bond = fitMolecule(mol, 'skeletal', box.w, box.h, o.maxBond ?? 46);
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  if (o.groups !== false) {
    const P = moleculeLayout(mol, { style: 'skeletal', cx, cy, bond });
    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (const gid of groupsOf(id)) {
      const idx = GROUPS[id][gid]!;
      const col = groupColor(v, gid);
      g.beginPath();
      idx.forEach((a, i) => (i === 0 ? g.moveTo(P[a]!.x, P[a]!.y) : g.lineTo(P[a]!.x, P[a]!.y)));
      if (gid === 'ring') g.closePath();
      g.strokeStyle = withAlpha(col, v.th.dark ? 0.34 : 0.26);
      g.lineWidth = bond * (gid === 'ring' ? 0.62 : 0.7);
      g.stroke();
      if (gid === 'ring') {
        g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.14);
        g.fill();
      } else if (idx.length === 1) {
        g.beginPath();
        g.arc(P[idx[0]!]!.x, P[idx[0]!]!.y, bond * 0.36, 0, Math.PI * 2);
        g.fillStyle = withAlpha(col, v.th.dark ? 0.34 : 0.26);
        g.fill();
      }
    }
    g.restore();
  }
  drawMolecule(g, mol, { style: 'skeletal', cx, cy, bond, colors: v.colors, theme: v.th, colorLabels: true });
  return bond;
}

/** Legende der Gruppen in einer Zeile oder zwei Zeilen; gibt die Höhe zurück */
export function drawGroupLegend(v: View, r: Rect, id: MolId, names: Record<GroupId, string>): number {
  let x = r.x;
  let y = r.y + 8;
  for (const gid of groupsOf(id)) {
    const w = 15 + measure(v, names[gid], 12) + 14;
    if (x + w > r.x + r.w + 4 && x > r.x) {
      x = r.x;
      y += 19;
    }
    x += legendItem(v, x, y, groupColor(v, gid), names[gid], 'box');
  }
  return y - r.y + 12;
}

/* ------------------------------------------------------------------ */
/* Ersatzgrafiken für Fotos                                            */
/* ------------------------------------------------------------------ */

/** Rindenstreifen (gebogene Bänder, graubraun, mit Rillen) */
export function drawBark(v: View, b: Rect): void {
  const g = v.g;
  const s = Math.min(b.w, b.h);
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const len = s * 0.66;
  const thick = s * 0.13;
  const bend = s * 0.14;
  [-1, 0, 1].forEach((k) => {
    g.save();
    g.translate(cx + k * s * 0.04, cy + k * s * 0.24);
    g.rotate(k * 0.1 - 0.05);
    g.beginPath();
    g.moveTo(-len / 2, bend * 0.3);
    g.quadraticCurveTo(0, -bend, len / 2, bend * 0.3);
    g.lineTo(len / 2, bend * 0.3 + thick);
    g.quadraticCurveTo(0, -bend + thick, -len / 2, bend * 0.3 + thick);
    g.closePath();
    g.fillStyle = barkColor(v);
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.4);
    g.lineWidth = 1;
    g.stroke();
    g.strokeStyle = withAlpha(v.th.text, 0.22);
    for (let q = -2; q <= 2; q++) {
      const x = q * len * 0.17;
      // obere Kante des Bandes an dieser Stelle (Parabel durch die drei Punkte)
      const top = bend * 0.3 - (bend * 1.3 * (1 - ((2 * x) / len) ** 2)) / 2;
      g.beginPath();
      g.moveTo(x, top + 2);
      g.lineTo(x + 2, top + thick - 1);
      g.stroke();
    }
    g.restore();
  });
}

/** Häufchen weißer Kristallnadeln auf einem Uhrglas (Ersatz für das Foto) */
export function drawCrystalHeap(v: View, b: Rect, amount = 1): void {
  const g = v.g;
  const cx = b.x + b.w / 2;
  const base = b.y + b.h * 0.78;
  const w = b.w * 0.86;
  g.save();
  g.beginPath();
  g.ellipse(cx, base + 2, w / 2, b.h * 0.1, 0, 0, Math.PI);
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1.6;
  g.stroke();
  g.fillStyle = withAlpha(v.th.series[0]!, 0.1);
  g.fill();
  const n = Math.round(46 * Math.max(0.15, amount));
  g.strokeStyle = whiteColor(v);
  g.lineWidth = 1.8;
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = hash(i * 1.7) * Math.PI - Math.PI;
    const rr = hash(i * 3.9) * w * 0.4 * (0.4 + 0.6 * amount);
    const x = cx + Math.cos(a) * rr;
    const y = base - Math.abs(Math.sin(a)) * rr * 0.55 - 1;
    const ang = hash(i * 5.3) * Math.PI;
    const len = 6 + hash(i * 7.7) * 7;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(ang) * len, y - Math.abs(Math.sin(ang)) * len);
    g.stroke();
  }
  g.strokeStyle = withAlpha(v.th.text, 0.28);
  g.lineWidth = 0.8;
  for (let i = 0; i < n; i += 3) {
    const a = hash(i * 1.7) * Math.PI - Math.PI;
    const rr = hash(i * 3.9) * w * 0.4 * (0.4 + 0.6 * amount);
    const x = cx + Math.cos(a) * rr;
    const y = base - Math.abs(Math.sin(a)) * rr * 0.55 - 1;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(hash(i * 5.3) * Math.PI) * 6, y - 4);
    g.stroke();
  }
  g.restore();
}

/** Tablette: Foto, sonst weiße Scheibe mit Bruchrille */
export function drawPill(v: View, b: Rect, imageKey = 'tablette'): void {
  const img = v.image(imageKey);
  if (img && img.width > 0) {
    const s = Math.min(b.w / img.width, b.h / img.height);
    v.g.drawImage(img, b.x + (b.w - img.width * s) / 2, b.y + (b.h - img.height * s) / 2, img.width * s, img.height * s);
    return;
  }
  const g = v.g;
  const rx = Math.min(b.w / 2, b.h * 0.8);
  const ry = Math.min(b.h / 2, rx * 0.6);
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  g.save();
  g.beginPath();
  g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  g.fillStyle = whiteColor(v);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1.4;
  g.stroke();
  g.beginPath();
  g.moveTo(cx - rx * 0.7, cy);
  g.lineTo(cx + rx * 0.7, cy);
  g.strokeStyle = withAlpha(v.th.text, 0.25);
  g.stroke();
  g.restore();
}

/** Kleines Bild für die Zeitleiste: Rinde, Salicylsäure (Struktur) oder ASS (Kristalle) */
export function drawTileIcon(v: View, kind: 'bark' | 'salicylic' | 'ass', box: Rect): void {
  if (kind === 'bark') drawBark(v, box);
  else if (kind === 'ass') drawCrystalHeap(v, box, 0.8);
  else {
    const pad = box.w * 0.04;
    drawStructure(v, { x: box.x + pad, y: box.y + pad, w: box.w - 2 * pad, h: box.h - 2 * pad }, 'salicylic', { groups: false, maxBond: 30 });
  }
}

/* ------------------------------------------------------------------ */
/* Versuch: Becherglas im Wasserbad                                    */
/* ------------------------------------------------------------------ */

export interface FlaskResult {
  /** Mitte des Bodens der Innenfläche */
  bottom: number;
  /** Oberfläche der Lösung (y) */
  surface: number;
  hw: number;
}

/**
 * Becherglas im Wasserbad (großes Becherglas außen). `crystals` 0…1: Menge
 * ausgefallener Kristalle am Boden, `falling` 0…1: Fortschritt des
 * Ausfallens (Kristalle sinken).
 */
export function drawBathBeaker(v: View, cx: number, base: number, h: number, o: { crystals: number; falling: number | null; time: number; hot: boolean }): FlaskResult {
  const g = v.g;
  drawBeaker(g, { x: cx, y: base, h, theme: v.th, level: 0.78, liquid: bathColor(v), marks: false });
  const ih = h * 0.62;
  const iy = base - h * 0.14;
  drawBeaker(g, { x: cx, y: iy, h: ih, theme: v.th, level: 0.5, liquid: withAlpha(mixColor(v.th.bg, v.th.series[3]!, 0.05), 0.5), marks: false });
  const hw = ih * 0.39;
  const surface = iy - ih * 0.8 * 0.5;
  g.save();
  g.beginPath();
  g.rect(cx - hw + 3, surface, 2 * hw - 6, iy - surface - 3);
  g.clip();
  const n = Math.round(60 * o.crystals);
  g.strokeStyle = whiteColor(v);
  g.lineWidth = 2;
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const tx = cx - hw * 0.8 + hash(i * 2.3) * hw * 1.6;
    const floor = iy - 5 - hash(i * 4.1) * ih * 0.1 * o.crystals;
    const start = surface + 6 + hash(i * 6.7) * 8;
    const fall = o.falling === null ? 1 : part(o.falling, hash(i * 9.1) * 0.5, 0.5 + hash(i * 9.1) * 0.5);
    const y = o.falling === null ? floor : start + (floor - start) * fall;
    const ang = hash(i * 5.3) * Math.PI;
    g.beginPath();
    g.moveTo(tx, y);
    g.lineTo(tx + Math.cos(ang) * 6, y - Math.abs(Math.sin(ang)) * 6);
    g.stroke();
  }
  g.restore();
  // Wärme: wellige Linien im Wasserbad
  if (o.hot) {
    g.save();
    g.strokeStyle = withAlpha(v.th.series[1]!, 0.5);
    g.lineWidth = 1.6;
    g.lineCap = 'round';
    for (let k = -1; k <= 1; k++) {
      const x0 = cx + k * hw * 0.8;
      g.beginPath();
      for (let s = 0; s <= 8; s++) {
        const yy = base - 6 - s * (h * 0.04);
        const xx = x0 + Math.sin(s * 1.1 + (v.still ? 0 : o.time * 2.4) + k) * 3;
        if (s === 0) g.moveTo(xx, yy);
        else g.lineTo(xx, yy);
      }
      g.stroke();
    }
    g.restore();
  }
  return { bottom: iy, surface, hw };
}

/** Reagenzglas mit Probe; `liquid` Farbe der Lösung, `drop` 0…1 fallender Eisen(III)-chlorid-Tropfen, `solidWhite` Bodensatz */
export function drawFeTube(v: View, cx: number, base: number, h: number, liquid: string, drop: number | null, solidWhite = false): number {
  const geo = drawTestTube(v.g, { x: cx, y: base, h, theme: v.th, level: 0.55, liquid });
  const g = v.g;
  if (solidWhite && geo.halfWidth > 2) {
    g.save();
    g.fillStyle = whiteColor(v);
    g.beginPath();
    g.ellipse(cx, base - h * 0.05, geo.halfWidth * 0.7, h * 0.025, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  if (drop !== null && drop > 0 && drop < 1) {
    const y = geo.top - 26 + (geo.surface - geo.top + 26) * drop;
    g.save();
    g.fillStyle = withAlpha(mixColor(v.th.series[3]!, v.th.text, 0.1), 0.9);
    g.beginPath();
    g.ellipse(cx, y, 3.2, 4.4, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  return geo.surface;
}

/* ------------------------------------------------------------------ */
/* Enzym mit Tasche                                                    */
/* ------------------------------------------------------------------ */

export interface EnzymeGeo {
  /** Eingang der Tasche (oben, Mitte) */
  pocket: Rect;
  body: Rect;
}

/**
 * Cyclooxygenase als Form mit Tasche (Schlüssel-Schloss-Bild). `blocked`:
 * zeichnet das Fähnchen (Acetylgruppe) vor der Tasche.
 */
export function drawEnzyme(v: View, b: Rect, o: { blocked: boolean; tint: string; name: string }): EnzymeGeo {
  const g = v.g;
  const bw = b.w;
  const bh = b.h;
  const pw = bw * 0.26;
  const pd = bh * 0.5;
  const px = b.x + bw * 0.5 - pw / 2;
  const top = b.y;
  g.save();
  g.beginPath();
  g.moveTo(b.x + bw * 0.04, top + bh * 0.2);
  g.bezierCurveTo(b.x + bw * 0.02, top - bh * 0.02, px - bw * 0.1, top + bh * 0.02, px, top + bh * 0.04);
  g.lineTo(px, top + pd * 0.95);
  g.quadraticCurveTo(px, top + pd, px + pw * 0.5, top + pd);
  g.quadraticCurveTo(px + pw, top + pd, px + pw, top + pd * 0.95);
  g.lineTo(px + pw, top + bh * 0.04);
  g.bezierCurveTo(px + pw + bw * 0.1, top + bh * 0.02, b.x + bw * 0.98, top - bh * 0.02, b.x + bw * 0.96, top + bh * 0.22);
  g.bezierCurveTo(b.x + bw * 1.0, top + bh * 0.7, b.x + bw * 0.86, top + bh, b.x + bw * 0.5, top + bh);
  g.bezierCurveTo(b.x + bw * 0.12, top + bh, b.x + bw * 0.0, top + bh * 0.7, b.x + bw * 0.04, top + bh * 0.2);
  g.closePath();
  // räumlich: Schatten und Verlauf von hell (oben links) nach kräftig (unten)
  g.save();
  g.shadowColor = withAlpha('#000000', v.th.dark ? 0.55 : 0.22);
  g.shadowBlur = 14;
  g.shadowOffsetY = 6;
  g.fillStyle = v.th.bg;
  g.fill();
  g.restore();
  const body = g.createRadialGradient(b.x + bw * 0.28, top + bh * 0.2, bw * 0.04, b.x + bw * 0.5, top + bh * 0.45, bw * 0.62);
  body.addColorStop(0, mixColor(o.tint, v.th.bg, v.th.dark ? 0.55 : 0.86));
  body.addColorStop(0.55, mixColor(o.tint, v.th.bg, v.th.dark ? 0.5 : 0.7));
  body.addColorStop(1, mixColor(o.tint, v.th.bg, v.th.dark ? 0.3 : 0.45));
  g.fillStyle = body;
  g.fill();
  g.strokeStyle = o.tint;
  g.lineWidth = 2.2;
  g.stroke();
  // Faltung angedeutet
  g.strokeStyle = withAlpha(o.tint, 0.4);
  g.lineWidth = 1.4;
  for (let k = 0; k < 3; k++) {
    const yy = top + pd + bh * 0.1 + k * bh * 0.1;
    g.beginPath();
    g.moveTo(b.x + bw * 0.14, yy);
    g.quadraticCurveTo(b.x + bw * 0.3, yy - bh * 0.05, b.x + bw * 0.5, yy);
    g.quadraticCurveTo(b.x + bw * 0.7, yy + bh * 0.05, b.x + bw * 0.86, yy);
    g.stroke();
  }
  g.restore();
  label(v, o.name, b.x + bw / 2, top + bh - 12, { size: 12.5, weight: 650, align: 'center' });
  const pocket: Rect = { x: px, y: top, w: pw, h: pd };
  if (o.blocked) {
    // Acetylgruppe als Fähnchen, das die Tasche verschließt
    const fx = px + pw / 2;
    const fy = top + pd * 0.2;
    g.save();
    g.fillStyle = v.th.series[1]!;
    g.strokeStyle = v.th.text;
    g.lineWidth = 1.4;
    roundRect(g, px - 3, fy, pw + 6, pd * 0.26, 4);
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(fx, fy - 2);
    g.lineTo(fx, fy - bh * 0.2);
    g.stroke();
    g.beginPath();
    g.moveTo(fx, fy - bh * 0.2);
    g.lineTo(fx + pw * 0.8, fy - bh * 0.15);
    g.lineTo(fx, fy - bh * 0.1);
    g.closePath();
    g.fillStyle = v.th.series[1]!;
    g.fill();
    g.stroke();
    g.restore();
  }
  return { pocket, body: b };
}

/** Passendes Teilchen (Arachidonsäure) mit Zickzack-Kette; sitzt in der Tasche oder schwebt darüber */
export function drawSubstrate(v: View, pocket: Rect, lift: number, color: string): Rect {
  const g = v.g;
  const w = pocket.w * 0.78;
  const h = pocket.h * 0.9;
  const x = pocket.x + (pocket.w - w) / 2;
  const y = pocket.y + pocket.h * 0.05 - lift;
  g.save();
  roundRect(g, x, y, w, h, Math.min(8, w / 2));
  g.fillStyle = withAlpha(color, v.th.dark ? 0.55 : 0.4);
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.stroke();
  g.beginPath();
  const steps = 6;
  for (let i = 0; i <= steps; i++) {
    const yy = y + 6 + (h - 12) * (i / steps);
    const xx = x + w / 2 + (i % 2 ? 1 : -1) * w * 0.2;
    if (i === 0) g.moveTo(xx, yy);
    else g.lineTo(xx, yy);
  }
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.5;
  g.lineJoin = 'round';
  g.stroke();
  g.restore();
  return { x, y, w, h };
}

/** ASS-Teilchen (Kette mit Acetylgruppe) als kleines Symbol */
export function drawAssBall(v: View, x: number, y: number, r: number, withFlag = true): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.5 : 0.3);
  g.fill();
  g.strokeStyle = v.th.series[0]!;
  g.lineWidth = 1.8;
  g.stroke();
  if (withFlag) {
    g.beginPath();
    g.arc(x + r * 0.9, y - r * 0.9, r * 0.38, 0, Math.PI * 2);
    g.fillStyle = v.th.series[1]!;
    g.fill();
    g.strokeStyle = v.th.text;
    g.lineWidth = 1;
    g.stroke();
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Membran mit Teilchen                                                */
/* ------------------------------------------------------------------ */

/**
 * Teilchenbild: 100 Teilchen in einer Lösung (links), Membran (Mitte), Seite
 * dahinter (rechts). Ungeladene sind gefüllt, geladene tragen ein Minus.
 * Ungeladene gehen durch die Membran (Pfeile), geladene prallen ab.
 */
export function drawMembraneView(v: View, r: Rect, o: { uncharged: number; total: number; time: number }): void {
  const g = v.g;
  const memW = Math.max(14, r.w * 0.07);
  const memX = r.x + r.w * 0.58;
  const leftW = memX - r.x - 4;
  const sol = withAlpha(v.th.series[0]!, v.th.dark ? 0.12 : 0.07);
  g.save();
  g.fillStyle = sol;
  g.fillRect(r.x, r.y, leftW, r.h);
  g.fillStyle = withAlpha(v.th.series[2]!, v.th.dark ? 0.12 : 0.06);
  g.fillRect(memX + memW, r.y, r.x + r.w - memX - memW, r.h);
  // Membran: Doppelschicht aus Kugeln mit Poren-Lücken
  const rad = memW / 2 - 1;
  const rows = Math.floor(r.h / (rad * 2.1));
  for (let i = 0; i < rows; i++) {
    const yy = r.y + rad + i * ((r.h - 2 * rad) / Math.max(1, rows - 1));
    for (const xx of [memX + rad + 1, memX + memW - rad - 1]) drawSphere(g, xx, yy, rad, v.th.series[3]!, { dark: v.th.dark, alpha: 0.8 });
  }
  g.restore();
  // Teilchen links: 10 × n Raster mit Versatz
  const cols = Math.max(6, Math.round(Math.sqrt((o.total * leftW) / r.h)));
  const rowsN = Math.ceil(o.total / cols);
  const cw = (leftW - 14) / cols;
  const ch = (r.h - 14) / rowsN;
  const pr = Math.max(3.2, Math.min(cw, ch) * 0.34);
  // welche der Teilchen ungeladen sind: gleichmäßig verteilt
  const flags: boolean[] = Array.from({ length: o.total }, () => false);
  const order = Array.from({ length: o.total }, (_, i) => i).sort((a, b) => hash(a * 3.3 + 1) - hash(b * 3.3 + 1));
  for (let i = 0; i < Math.min(o.total, o.uncharged); i++) flags[order[i]!] = true;
  for (let i = 0; i < o.total; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const wob = v.still ? 0 : 1;
    const x = r.x + 7 + (col + 0.5) * cw + Math.sin(o.time * (1.1 + hash(i) * 0.9) + i) * 2.2 * wob;
    const y = r.y + 7 + (row + 0.5) * ch + Math.cos(o.time * (1.0 + hash(i + 5) * 0.9) + i * 2) * 2.2 * wob;
    // Teilchen im Kern-Stil Glossy 3D: ungeladen blau, geladen rot mit Minus
    if (flags[i]) drawSphere(g, x, y, pr, v.th.series[0]!, { dark: v.th.dark });
    else {
      drawSphere(g, x, y, pr, v.th.series[1]!, { dark: v.th.dark });
      drawSmallCharge(g, x, y, pr, -1, v.th);
    }
  }
  // Pfeile der ungeladenen Teilchen durch die Membran (nur wenn welche da sind)
  if (o.uncharged > 0) {
    const n = Math.min(4, Math.max(1, Math.round(o.uncharged / 25)));
    g.save();
    g.strokeStyle = v.th.series[2]!;
    g.fillStyle = v.th.series[2]!;
    g.lineWidth = 2.2;
    g.lineCap = 'round';
    for (let k = 0; k < n; k++) {
      const y = r.y + r.h * ((k + 0.7) / (n + 0.4));
      const shift = v.still ? 0 : ((o.time * 18 + k * 20) % 20) - 10;
      g.beginPath();
      g.moveTo(memX - 26 + shift, y);
      g.lineTo(memX + memW + 22 + shift * 0.4, y);
      g.stroke();
      g.beginPath();
      g.moveTo(memX + memW + 22 + shift * 0.4, y);
      g.lineTo(memX + memW + 14 + shift * 0.4, y - 5);
      g.lineTo(memX + memW + 14 + shift * 0.4, y + 5);
      g.closePath();
      g.fill();
    }
    g.restore();
  }
}

/* ------------------------------------------------------------------ */
/* Orte im Körper (Symbole für die Zeitleiste)                         */
/* ------------------------------------------------------------------ */

/** Kleines Symbol für Magen, Dünndarm oder Blut */
export function drawSiteIcon(v: View, kind: 'magen' | 'darm' | 'blut', b: Rect): void {
  const g = v.g;
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const s = Math.min(b.w, b.h);
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (kind === 'magen') {
    g.beginPath();
    g.moveTo(cx - s * 0.3, cy - s * 0.38);
    g.bezierCurveTo(cx - s * 0.05, cy - s * 0.42, cx + s * 0.1, cy - s * 0.1, cx + s * 0.3, cy - s * 0.05);
    g.bezierCurveTo(cx + s * 0.6, cy, cx + s * 0.45, cy + s * 0.5, cx, cy + s * 0.42);
    g.bezierCurveTo(cx - s * 0.4, cy + s * 0.4, cx - s * 0.5, cy + s * 0.05, cx - s * 0.3, cy - s * 0.38);
    g.closePath();
    g.fillStyle = withAlpha(v.th.series[1]!, v.th.dark ? 0.3 : 0.2);
    g.fill();
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 2;
    g.stroke();
  } else if (kind === 'darm') {
    g.beginPath();
    g.moveTo(cx - s * 0.42, cy - s * 0.25);
    for (let i = 0; i < 3; i++) {
      const xx = cx - s * 0.42 + (i + 1) * s * 0.28;
      g.quadraticCurveTo(xx - s * 0.14, cy - s * 0.25 + (i % 2 ? -1 : 1) * s * 0.45, xx, cy - s * 0.02 + (i % 2 ? -0.1 : 0.1) * s);
    }
    g.strokeStyle = v.th.series[3]!;
    g.lineWidth = Math.max(4, s * 0.16);
    g.stroke();
    g.strokeStyle = withAlpha(v.th.bg, 0.55);
    g.lineWidth = Math.max(1.4, s * 0.04);
    g.stroke();
  } else {
    g.beginPath();
    g.moveTo(cx, cy - s * 0.42);
    g.bezierCurveTo(cx + s * 0.4, cy + s * 0.05, cx + s * 0.34, cy + s * 0.42, cx, cy + s * 0.42);
    g.bezierCurveTo(cx - s * 0.34, cy + s * 0.42, cx - s * 0.4, cy + s * 0.05, cx, cy - s * 0.42);
    g.closePath();
    g.fillStyle = withAlpha(v.th.series[1]!, v.th.dark ? 0.55 : 0.75);
    g.fill();
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 1.8;
    g.stroke();
  }
  g.restore();
}
