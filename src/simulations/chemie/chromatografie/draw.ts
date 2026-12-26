/**
 * Zeichenteile der Chromatografie: Papierbogen mit Flecken, Kammer,
 * Dünnschichtplatte, Gaschromatograf, Filzstifte (Ersatzgrafiken).
 * Farben nur aus dem Theme und den Indikatorfarben (`IndicatorPalette`).
 */
import { roundRect, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { beakerProfile, drawSphere, drawVessel, glassColors, liquidColor, mixColor, type ChemTheme, type IndicatorPalette } from '../../../sim-core/chem';
import { DYES, PAPER, SAMPLES, type DyeId, type LaneId, type Spot } from './model';

export type Img = (CanvasImageSource & { width: number; height: number }) | null;

/** Farbe eines Farbstoffs aus den Indikatorfarben des Themes */
export function dyeColor(id: DyeId, pal: IndicatorPalette): string {
  const c = DYES[id].color;
  const base = pal[c.base];
  return c.mix ? mixColor(base, pal[c.mix], c.share ?? 0.5) : base;
}

/** Mischfarbe einer Probe (für den Auftragspunkt und die Filzstiftspitze) */
export function laneColor(lane: LaneId, pal: IndicatorPalette, t: ChemTheme): string {
  if (lane === 'leer') return t.muted;
  const parts = SAMPLES[lane].parts;
  let col = dyeColor(parts[0]!.dye, pal);
  let total = parts[0]!.amount;
  for (const p of parts.slice(1)) {
    total += p.amount;
    col = mixColor(col, dyeColor(p.dye, pal), p.amount / total);
  }
  // mehrere Farbstoffe zusammen wirken dunkel
  return parts.length >= 3 ? mixColor(col, '#1a1a1a', 0.55) : col;
}

/** Papierfarbe (hell, im Dunkelmodus leicht gedämpft) */
export function paperColor(t: ChemTheme): string {
  return t.dark ? '#e4e1d8' : '#fbfaf6';
}

export interface PaperGeometry {
  rect: Rect;
  /** px je cm */
  s: number;
  /** y-Pixel einer Höhe in cm über der Unterkante */
  y: (cm: number) => number;
  /** x-Mitte der Bahn i */
  laneX: (i: number) => number;
}

export function paperGeometry(rect: Rect, lanes: number): PaperGeometry {
  const s = rect.h / PAPER.length;
  return {
    rect,
    s,
    y: (cm) => rect.y + rect.h - cm * s,
    laneX: (i) => rect.x + (rect.w * (i + 0.5)) / lanes,
  };
}

export interface PaperOptions {
  theme: ChemTheme;
  pal: IndicatorPalette;
  lanes: readonly LaneId[];
  /** Flecke je Bahn */
  spots: readonly (readonly Spot[])[];
  /** Front über der Startlinie in cm (0 = noch nicht gestartet) */
  front: number;
  /** Fließmittelstand in cm über der Unterkante (nur für die nasse Zone) */
  liquid: number;
  /** Probe wäscht aus (Startlinie unter dem Fließmittel), 0 … 1 */
  washOut?: number;
  /** Frontlinie mit Bleistift markiert */
  frontMark?: boolean;
  /** Bahnbeschriftung unten (Nummer) */
  numbers?: boolean;
  /** markierter Fleck */
  selected?: { lane: number; index: number } | null;
}

/** Papierbogen mit Startlinie, nasser Zone, Flecken */
export function drawPaper(g: CanvasRenderingContext2D, geo: PaperGeometry, o: PaperOptions): void {
  const t = o.theme;
  const r = geo.rect;
  g.save();
  softShadow(g, t.dark, 6, 2);
  g.fillStyle = paperColor(t);
  g.fillRect(r.x, r.y, r.w, r.h);
  g.restore();
  g.save();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  g.clip();
  // nasse Zone bis zur Front (leicht bläulich, oben ein feiner Rand)
  const wetTop = PAPER.start + o.front;
  if (o.front > 0 || o.liquid > 0) {
    const top = geo.y(Math.max(o.liquid, o.front > 0 ? wetTop : 0));
    const wet = mixColor(paperColor(t), t.series[5]!, t.dark ? 0.18 : 0.12);
    g.fillStyle = wet;
    g.fillRect(r.x, top, r.w, r.y + r.h - top);
    if (o.front > 0) {
      g.strokeStyle = withAlpha(t.series[5]!, 0.45);
      g.lineWidth = 1.2;
      g.beginPath();
      for (let x = r.x; x <= r.x + r.w; x += 4) {
        const yy = top + Math.sin(x * 0.21) * 0.8;
        if (x === r.x) g.moveTo(x, yy);
        else g.lineTo(x, yy);
      }
      g.stroke();
    }
  }
  // Startlinie (Bleistift)
  const ys = geo.y(PAPER.start);
  g.strokeStyle = withAlpha('#3a3a3a', 0.65);
  g.lineWidth = 1;
  g.setLineDash([]);
  g.beginPath();
  g.moveTo(r.x + 6, ys);
  g.lineTo(r.x + r.w - 6, ys);
  g.stroke();
  // Frontmarkierung (Bleistift, gestrichelt)
  if (o.frontMark && o.front > 0) {
    const yf = geo.y(wetTop);
    g.setLineDash([5, 4]);
    g.beginPath();
    g.moveTo(r.x + 6, yf);
    g.lineTo(r.x + r.w - 6, yf);
    g.stroke();
    g.setLineDash([]);
  }
  // Flecke
  o.lanes.forEach((lane, i) => {
    if (lane === 'leer') return;
    const x = geo.laneX(i);
    const spots = o.spots[i] ?? [];
    const wash = o.washOut ?? 0;
    if (!spots.length || o.front <= 0) {
      // Auftragspunkt (noch nicht gelaufen bzw. ausgewaschen)
      const a = 1 - wash;
      if (a > 0.02) blob(g, x, ys, geo.s * 0.28, geo.s * 0.22, laneColor(lane, o.pal, t), 0.95 * a);
      return;
    }
    spots.forEach((sp, k) => {
      const yy = geo.y(PAPER.start + sp.z);
      const ry = Math.max(geo.s * 0.16, geo.s * 1.6 * sp.sigma);
      const rx = Math.max(geo.s * 0.3, geo.s * (0.32 + sp.sigma * 0.9));
      // weiter gewanderte, breitere Flecke werden blasser (gleiche Menge auf größerer Fläche)
      const alpha = Math.min(0.95, 0.35 + (0.55 * sp.amount * 0.18) / Math.max(0.12, sp.sigma));
      blob(g, x, yy, rx, ry, dyeColor(sp.dye, o.pal), alpha);
      if (o.selected && o.selected.lane === i && o.selected.index === k) {
        g.strokeStyle = t.text;
        g.lineWidth = 1.6;
        g.setLineDash([3, 3]);
        g.beginPath();
        g.ellipse(x, yy, rx + 4, ry + 4, 0, 0, Math.PI * 2);
        g.stroke();
        g.setLineDash([]);
      }
    });
  });
  g.restore();
  // Rand
  g.strokeStyle = withAlpha(t.text, 0.25);
  g.lineWidth = 1;
  g.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
  if (o.numbers)
    o.lanes.forEach((lane, i) => {
      g.fillStyle = withAlpha('#3a3a3a', lane === 'leer' ? 0.3 : 0.75);
      g.font = `600 ${Math.max(10, geo.s * 0.32)}px system-ui, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(String(i + 1), geo.laneX(i), geo.y(PAPER.start * 0.45));
    });
}

/** Weicher Farbfleck mit dunklerem Rand (Kaffeerand-Effekt) */
export function blob(g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, color: string, alpha: number): void {
  rx = Math.max(0.5, rx);
  ry = Math.max(0.5, ry);
  g.save();
  g.translate(x, y);
  g.scale(1, ry / rx);
  const grad = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  grad.addColorStop(0, withAlpha(color, alpha * 0.75));
  grad.addColorStop(0.75, withAlpha(color, alpha));
  grad.addColorStop(1, withAlpha(color, 0));
  g.fillStyle = grad;
  g.beginPath();
  g.arc(0, 0, rx, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/**
 * Chromatografiekammer (Glastrog mit Deckplatte), Papier hängt an einem
 * Glasstab. Gibt die Fläche zurück, in der das Papier zu zeichnen ist.
 */
export function chamberGeometry(x: number, floor: number, w: number, h: number): { glass: Rect; paper: Rect; rodY: number } {
  const glass = { x: x - w / 2, y: floor - h, w, h };
  const paperH = h * 0.86;
  const paperW = Math.min(w * 0.78, paperH * 1.05);
  const paper = { x: x - paperW / 2, y: floor - paperH - h * 0.03, w: paperW, h: paperH };
  return { glass, paper, rodY: paper.y - 4 };
}

/** Glas (vor dem Papier) mit Fließmittel und Deckplatte */
export function drawChamberGlass(g: CanvasRenderingContext2D, o: { x: number; floor: number; w: number; h: number; theme: ChemTheme; liquidPx: number; tint?: string | null }): void {
  const t = o.theme;
  const liquid = o.tint ? mixColor(liquidColor(t), o.tint, 0.35) : liquidColor(t);
  drawVessel(g, beakerProfile(o.h, o.w), { x: o.x, y: o.floor, theme: t, fillHeight: o.liquidPx, liquid: withAlpha(liquid, 0.55), rim: true });
  // Deckplatte
  const c = glassColors(t);
  g.save();
  g.fillStyle = withAlpha(c.tint, t.dark ? 0.45 : 0.6);
  g.strokeStyle = c.edge;
  g.lineWidth = 1;
  roundRect(g, o.x - o.w / 2 - 8, o.floor - o.h - 7, o.w + 16, 7, 2);
  g.fill();
  g.stroke();
  g.restore();
}

/** Glasstab mit zwei Klammern, an dem das Papier hängt */
export function drawRod(g: CanvasRenderingContext2D, paper: Rect, rodY: number, t: ChemTheme): void {
  const c = glassColors(t);
  g.save();
  g.strokeStyle = c.edge;
  g.lineWidth = 5;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(paper.x - 22, rodY);
  g.lineTo(paper.x + paper.w + 22, rodY);
  g.stroke();
  g.strokeStyle = c.shine;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(paper.x - 20, rodY - 1);
  g.lineTo(paper.x + paper.w + 20, rodY - 1);
  g.stroke();
  for (const fx of [0.15, 0.85]) {
    const cx = paper.x + paper.w * fx;
    g.fillStyle = mixColor(t.muted, t.bg, 0.2);
    roundRect(g, cx - 7, rodY - 5, 14, 14, 2);
    g.fill();
  }
  g.restore();
}

/** Lineal (Zentimeter, Millimeterstriche) senkrecht neben dem Papier */
export function drawRuler(g: CanvasRenderingContext2D, o: { x: number; y0: number; s: number; cm: number; theme: ChemTheme; lang: 'de' | 'en' }): void {
  const t = o.theme;
  const w = Math.max(26, o.s * 0.75);
  const top = o.y0 - o.cm * o.s;
  g.save();
  softShadow(g, t.dark, 4, 1);
  g.fillStyle = t.dark ? mixColor(t.bg, '#ffffff', 0.12) : mixColor('#fff6d8', t.bg, 0.25);
  roundRect(g, o.x - w, top - 8, w, o.cm * o.s + 16, 3);
  g.fill();
  g.restore();
  g.save();
  g.strokeStyle = t.text;
  g.fillStyle = t.text;
  g.font = `600 ${Math.max(9.5, Math.min(12, o.s * 0.3))}px ${t.font}`;
  g.textAlign = 'right';
  g.textBaseline = 'middle';
  for (let mm = 0; mm <= o.cm * 10; mm++) {
    const y = o.y0 - (mm / 10) * o.s;
    const len = mm % 10 === 0 ? w * 0.45 : mm % 5 === 0 ? w * 0.3 : w * 0.18;
    if (o.s < 22 && mm % 5 !== 0) continue;
    g.lineWidth = mm % 10 === 0 ? 1.2 : 0.7;
    g.beginPath();
    g.moveTo(o.x, y);
    g.lineTo(o.x - len, y);
    g.stroke();
    if (mm % 10 === 0) g.fillText(String(mm / 10), o.x - w * 0.52, y);
  }
  g.textAlign = 'center';
  g.fillText('cm', o.x - w / 2, top - 16);
  g.restore();
}

/** Ersatzgrafik Filzstifte (wenn das Foto fehlt) */
export function drawPens(g: CanvasRenderingContext2D, o: { x: number; y: number; w: number; colors: readonly string[]; theme: ChemTheme }): void {
  const t = o.theme;
  const n = o.colors.length;
  const pw = o.w / Math.max(1, n);
  o.colors.forEach((col, i) => {
    const x = o.x + i * pw;
    const len = pw * 4.2;
    g.save();
    g.translate(x + pw / 2, o.y);
    g.rotate(-0.08 + i * 0.05);
    softShadow(g, t.dark, 3, 1);
    // Schaft
    g.fillStyle = t.dark ? '#d8dbe0' : '#f4f5f7';
    roundRect(g, -pw * 0.32, -len, pw * 0.64, len * 0.82, pw * 0.2);
    g.fill();
    g.restore();
    g.save();
    g.translate(x + pw / 2, o.y);
    g.rotate(-0.08 + i * 0.05);
    // Kappe in Stiftfarbe
    g.fillStyle = col;
    roundRect(g, -pw * 0.36, -len * 0.18, pw * 0.72, len * 0.2, pw * 0.2);
    g.fill();
    g.fillStyle = withAlpha('#ffffff', 0.35);
    g.fillRect(-pw * 0.22, -len * 0.16, pw * 0.1, len * 0.15);
    g.restore();
  });
}

/** Dünnschichtplatte (Glas mit weißer Kieselgelschicht) */
export function drawTlcPlate(g: CanvasRenderingContext2D, r: Rect, t: ChemTheme): void {
  const c = glassColors(t);
  g.save();
  softShadow(g, t.dark, 6, 2);
  g.fillStyle = withAlpha(c.tint, 0.7);
  g.fillRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8);
  g.restore();
  g.fillStyle = t.dark ? '#e9e9e4' : '#ffffff';
  g.fillRect(r.x, r.y, r.w, r.h);
  // feine Körnung
  g.save();
  g.fillStyle = withAlpha('#808080', 0.08);
  for (let i = 0; i < 260; i++) {
    const u = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const v = (Math.sin(i * 78.233) * 12345.678) % 1;
    g.fillRect(r.x + Math.abs(u) * r.w, r.y + Math.abs(v) * r.h, 1.2, 1.2);
  }
  g.restore();
}

/** Ersatzgrafik Gaschromatograf: Gehäuse, Ofenfenster mit Säulenwendel, Injektor, Detektor */
export function drawGcDevice(g: CanvasRenderingContext2D, r: Rect, o: { theme: ChemTheme; tempC: number; time: number; running: boolean; image: Img }): { inlet: { x: number; y: number }; outlet: { x: number; y: number } } {
  const t = o.theme;
  const inlet = { x: r.x + r.w * 0.3, y: r.y + r.h * 0.06 };
  const outlet = { x: r.x + r.w * 0.72, y: r.y + r.h * 0.06 };
  // Lage der Ofentür (Anteile von r), ohne Foto die gezeichnete Fläche
  let win = { x: r.x + r.w * 0.12, y: r.y + r.h * 0.26, w: r.w * 0.76, h: r.h * 0.56 };
  if (o.image) {
    // Rand ohne Gerät abschneiden (Gerät im Foto 900 × 600 bei x 117–783, y 13–586)
    const kx = o.image.width / 900;
    const ky = o.image.height / 600;
    const sc = Math.min(r.w / 666, r.h / 573);
    const ix = r.x + (r.w - 666 * sc) / 2;
    const iy = r.y + r.h - 573 * sc;
    g.save();
    if (t.dark) g.globalAlpha = 0.85;
    g.drawImage(o.image, 117 * kx, 13 * ky, 666 * kx, 573 * ky, ix, iy, 666 * sc, 573 * sc);
    g.restore();
    // Fenster in die Ofentür (im Foto x 176–616, y 176–541)
    win = { x: ix + (195 - 117) * sc, y: iy + (196 - 13) * sc, w: 402 * sc, h: 326 * sc };
  } else {
    g.save();
    softShadow(g, t.dark, 10, 3);
    g.fillStyle = t.dark ? mixColor(t.bg, '#ffffff', 0.16) : '#e9ecef';
    roundRect(g, r.x, r.y + r.h * 0.12, r.w, r.h * 0.88, 8);
    g.fill();
    g.restore();
    g.strokeStyle = withAlpha(t.text, 0.25);
    g.lineWidth = 1;
    roundRect(g, r.x, r.y + r.h * 0.12, r.w, r.h * 0.88, 8);
    g.stroke();
    // Injektor und Detektor oben
    g.fillStyle = mixColor(t.muted, t.bg, 0.25);
    g.fillRect(inlet.x - 8, r.y + r.h * 0.04, 16, r.h * 0.09);
    g.fillRect(outlet.x - 10, r.y + r.h * 0.04, 20, r.h * 0.09);
  }
  // Ofenfenster mit Säulenwendel (immer gezeichnet: Wärme und Fluss ändern sich)
  const hot = Math.max(0, Math.min(1, (o.tempC - 60) / 140));
  g.save();
  g.fillStyle = mixColor(t.dark ? '#1d1a18' : '#2a2522', '#a33a12', hot * 0.55);
  roundRect(g, win.x, win.y, win.w, win.h, 6);
  g.fill();
  const cx = win.x + win.w / 2;
  const cy = win.y + win.h / 2;
  const R = Math.min(win.w, win.h) * 0.36;
  g.strokeStyle = '#c7b48a';
  g.lineWidth = 1.6;
  for (let k = 0; k < 7; k++) {
    g.beginPath();
    g.ellipse(cx + (k - 3) * 2.2, cy, R, R * 0.92, 0, 0, Math.PI * 2);
    g.stroke();
  }
  if (o.running) {
    // kleine Gasportion läuft auf der Wendel
    const a = o.time * 3;
    drawSphere(g, cx + R * Math.cos(a), cy + R * 0.92 * Math.sin(a), 3, o.theme.series[3]!, { dark: o.theme.dark });
  }
  g.restore();
  return { inlet, outlet };
}
