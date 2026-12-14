/**
 * Zeichenbausteine „Boden und Dünger“: Auswahlkacheln, Bodensymbole, Ionen als
 * Kugeln mit Ladung, Hinweisband, Balken. Farben nur über das Theme.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { atomColor, drawSphere, drawSphereShadow, ionChargeLabel, labelColorOn, mixColor } from '../../../sim-core/chem';
import { label, measure, type View } from './common';
import { IONS, type IonId, type SoilId } from './model';

/* ------------------------------------------------------------------ */
/* Farben                                                              */
/* ------------------------------------------------------------------ */

/** Farbe der Bodenart (aus Theme-Reihen gemischt) */
export function soilColor(v: View, id: SoilId): string {
  const t = v.th;
  if (id === 'sand') return mixColor(t.series[3]!, '#ffffff', 0.5);
  if (id === 'lehm') return mixColor(t.series[3]!, t.muted, 0.55);
  if (id === 'ton') return mixColor(t.series[1]!, t.series[3]!, 0.5);
  return mixColor(t.muted, t.text, 0.5);
}

/** Wasser (Bodenlösung, Becherglas) */
export const waterColor = (v: View): string => mixColor(v.th.series[0]!, v.th.bg, v.th.dark ? 0.72 : 0.82);

/* ------------------------------------------------------------------ */
/* Auswahlkacheln                                                      */
/* ------------------------------------------------------------------ */

export interface TileItem {
  id: string;
  text: string;
  sel: boolean;
  /** Foto-Schlüssel */
  image?: string;
  /** gezeichnetes Symbol in das Rechteck */
  icon?: (box: Rect) => void;
}

/** Kachelreihe oder -raster (`cols` Spalten). */
export function drawTiles(v: View, r: Rect, items: TileItem[], accent: string, cols = items.length): void {
  const g = v.g;
  const n = items.length;
  const gap = 8;
  const rows = Math.ceil(n / cols);
  const tw = (r.w - gap * (cols - 1)) / cols;
  const th = (r.h - gap * (rows - 1)) / rows;
  items.forEach((it, i) => {
    const t: Rect = { x: r.x + (i % cols) * (tw + gap), y: r.y + Math.floor(i / cols) * (th + gap), w: tw, h: th };
    g.save();
    roundRect(g, t.x, t.y, t.w, t.h, 10);
    g.fillStyle = it.sel ? withAlpha(accent, v.th.dark ? 0.26 : 0.12) : v.th.dark ? '#141b26' : '#ffffff';
    g.fill();
    g.strokeStyle = it.sel ? accent : withAlpha(v.th.text, 0.16);
    g.lineWidth = it.sel ? 2.4 : 1;
    g.stroke();
    g.restore();
    let size = 13;
    while (size > 12 && measure(v, it.text, size, 700) > t.w - 8) size -= 0.5;
    const compact = th < 64;
    const iconBox: Rect = compact ? { x: t.x + 6, y: t.y + 5, w: Math.min(th - 10, 44), h: th - 10 } : { x: t.x + 6, y: t.y + 5, w: t.w - 12, h: t.h - 26 };
    const img = it.image ? v.image(it.image) : null;
    if (iconBox.h > 14 && iconBox.w > 14) {
      if (img && img.width > 0) {
        const s = Math.min(iconBox.w / img.width, iconBox.h / img.height);
        g.drawImage(img, iconBox.x + (iconBox.w - img.width * s) / 2, iconBox.y + (iconBox.h - img.height * s) / 2, img.width * s, img.height * s);
      } else if (it.icon) it.icon(iconBox);
    }
    const weight = it.sel ? 700 : 500;
    if (compact) label(v, it.text, iconBox.x + iconBox.w + 8, t.y + t.h / 2, { size, weight });
    else label(v, it.text, t.x + t.w / 2, t.y + t.h - 12, { size, align: 'center', weight });
    v.hit(it.id, t, it.text);
  });
}

/** Bodensymbol: Häufchen mit Körnern (Größe der Körner je Bodenart) */
export function drawSoilIcon(v: View, id: SoilId, b: Rect): void {
  const g = v.g;
  const cx = b.x + b.w / 2;
  const base = b.y + b.h - 2;
  const w = Math.min(b.w, b.h * 1.6) * 0.92;
  const h = w * 0.55;
  const col = soilColor(v, id);
  g.save();
  g.beginPath();
  g.moveTo(cx - w / 2, base);
  g.quadraticCurveTo(cx - w * 0.28, base - h * 1.15, cx, base - h);
  g.quadraticCurveTo(cx + w * 0.28, base - h * 1.15, cx + w / 2, base);
  g.closePath();
  g.fillStyle = col;
  g.fill();
  g.strokeStyle = withAlpha(mixColor(col, '#000000', 0.5), 0.6);
  g.lineWidth = 1;
  g.stroke();
  g.clip();
  // Körner: Sand grob und hell, Ton fein, Wald mit Nadeln
  const dark = mixColor(col, '#000000', 0.35);
  const light = mixColor(col, '#ffffff', 0.4);
  const n = id === 'ton' ? 40 : 22;
  let seed = id.length * 31 + 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < n; i++) {
    const x = cx - w / 2 + rnd() * w;
    const y = base - rnd() * h;
    const r = id === 'sand' ? 1.8 + rnd() * 1.4 : id === 'ton' ? 0.8 : 1.2 + rnd();
    g.fillStyle = i % 2 ? dark : light;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  if (id === 'wald') {
    g.strokeStyle = mixColor(v.th.series[2]!, '#000000', 0.2);
    g.lineWidth = 1.4;
    for (let i = 0; i < 6; i++) {
      const x = cx - w * 0.35 + rnd() * w * 0.7;
      const y = base - h * (0.2 + rnd() * 0.6);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 7, y - 3);
      g.stroke();
    }
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Ionen                                                               */
/* ------------------------------------------------------------------ */

/** Kurzbeschriftung auf der Kugel */
const ION_TEXT: Record<IonId, string> = { Al: 'Al', H: 'H₃O', Ca: 'Ca', Mg: 'Mg', K: 'K', NH4: 'NH₄', Na: 'Na', NO3: 'NO₃', Cl: 'Cl' };
/** Elementsymbol für die Farbe aus den Kern-Farben */
const ION_COLOR_SYMBOL: Record<IonId, string> = { Al: 'Al', H: 'H', Ca: 'Ca', Mg: 'Mg', K: 'K', NH4: 'N', Na: 'Na', NO3: 'O', Cl: 'Cl' };

export const ionColor = (v: View, id: IonId): string => {
  // Calcium/Magnesium und Kalium/Natrium sind im Kern jeweils gleichfarbig: leicht abdunkeln bzw. aufhellen
  const base = atomColor(v.colors, ION_COLOR_SYMBOL[id]);
  if (id === 'Mg') return mixColor(base, '#000000', 0.25);
  if (id === 'Cl') return mixColor(base, v.th.series[5]!, 0.65);
  if (id === 'Na') return mixColor(base, '#ffffff', 0.3);
  return base;
};

export const ionText = (id: IonId): string => ION_TEXT[id];

/** Ion als Kugel mit Beschriftung und Ladungszeichen; `pulse` hebt es hervor (Nitrat). */
export function drawIon(v: View, id: IonId, x: number, y: number, r: number, o: { alpha?: number; ring?: boolean } = {}): void {
  const g = v.g;
  const col = ionColor(v, id);
  const a = o.alpha ?? 1;
  if (a <= 0.01) return;
  g.save();
  g.globalAlpha *= a;
  drawSphereShadow(g, x, y, r, v.th.dark);
  drawSphere(g, x, y, r, col, { dark: v.th.dark });
  if (o.ring) {
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(x, y, r + 3, 0, Math.PI * 2);
    g.stroke();
  }
  const text = ION_TEXT[id];
  let size = 12;
  while (size > 11 && measure(v, text, size, 650) > 2 * r - 3) size -= 0.5;
  label(v, text, x, y + 0.5, { size, weight: 650, color: labelColorOn(col, v.th), align: 'center' });
  g.restore();
  // Ladung als kleines Zeichen oben rechts (Text, kein Kreis, bleibt lesbar)
  const z = IONS[id].charge;
  g.save();
  g.globalAlpha *= a;
  const cs = Math.max(9, Math.min(13, r * 0.8));
  const cl = ionChargeLabel(z);
  const cw = measure(v, cl, cs, 800) + 6;
  const fill = z > 0 ? v.th.series[0]! : v.th.series[1]!;
  roundRect(g, x + r * 0.55 - cw / 2 + 2, y - r - cs * 0.15 - 3, cw, cs + 4, (cs + 4) / 2);
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = v.th.bg;
  g.lineWidth = 1.3;
  g.stroke();
  label(v, cl, x + r * 0.55 + 2, y - r - cs * 0.15 - 3 + (cs + 4) / 2 + 0.5, { size: cs, weight: 800, color: labelColorOn(fill, v.th), align: 'center' });
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Hinweise und Balken                                                 */
/* ------------------------------------------------------------------ */

/** Warnhinweis mit Dreieck; gibt die Höhe zurück */
export function safetyNote(v: View, x: number, y: number, w: number, text: string): number {
  const g = v.g;
  const h = 24;
  g.save();
  roundRect(g, x, y, w, h, 6);
  g.fillStyle = withAlpha(v.th.series[3]!, v.th.dark ? 0.2 : 0.12);
  g.fill();
  g.strokeStyle = withAlpha(v.th.series[3]!, 0.6);
  g.lineWidth = 1;
  g.stroke();
  const cx = x + 13;
  const cy = y + h / 2;
  g.beginPath();
  g.moveTo(cx, cy - 7);
  g.lineTo(cx + 7, cy + 5);
  g.lineTo(cx - 7, cy + 5);
  g.closePath();
  g.strokeStyle = v.th.series[3]!;
  g.lineWidth = 1.6;
  g.stroke();
  g.restore();
  label(v, '!', cx, cy + 0.5, { size: 9, align: 'center', weight: 800, color: v.th.series[3] });
  let s = 12;
  while (s > 11 && measure(v, text, s, 600) > w - 30) s -= 0.5;
  label(v, text, x + 25, cy, { size: s, weight: 600 });
  return h;
}

/** waagrechter Balken mit Beschriftung; frac 0…1, optional Markierung `mark` (0…1) */
export function bar(v: View, r: Rect, frac: number, color: string, text: string, mark?: number, textAtEnd = false): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 4);
  g.fillStyle = withAlpha(v.th.text, 0.06);
  g.fill();
  const w = Math.max(0, Math.min(1, frac)) * r.w;
  if (w > 1) {
    roundRect(g, r.x, r.y, w, r.h, 4);
    g.fillStyle = withAlpha(color, 0.65);
    g.fill();
  }
  if (mark !== undefined) {
    const x = r.x + Math.max(0, Math.min(1, mark)) * r.w;
    g.strokeStyle = v.th.text;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x, r.y - 3);
    g.lineTo(x, r.y + r.h + 3);
    g.stroke();
  }
  g.restore();
  if (textAtEnd) {
    // Text am Ende des gefüllten Teils (innen, rechtsbündig), bei kurzem Balken dahinter
    const tw = measure(v, text, 13, 700);
    const end = r.x + Math.max(0, Math.min(1, frac)) * r.w;
    const markX = mark === undefined ? null : r.x + Math.max(0, Math.min(1, mark)) * r.w;
    const free = (x0: number) => markX === null || x0 + tw < markX - 4 || x0 > markX + 4;
    // Kandidaten: innen am Ende, hinter dem Balken, rechts vom Strich
    const cands = [end - 7 - tw, end + 7, (markX ?? end) + 7, r.x + 6];
    const x0 = cands.find((c) => c >= r.x + 2 && c + tw <= r.x + r.w - 2 && free(c)) ?? cands[2]!;
    label(v, text, x0, r.y + r.h / 2, { size: 13, weight: 700, halo: true, align: 'left' });
    return;
  }
  label(v, text, r.x + 6, r.y + r.h / 2, { size: 12, weight: 650, halo: true });
}
