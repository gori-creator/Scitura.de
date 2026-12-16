/**
 * Gezeichnete Bausteine des Periodensystems: Schalenmodell, Kästchenschema,
 * Ionen-Vergleich und die Familien-Experimente (Alkalimetall in Wasser,
 * Flammenfärbung, Halogene in Ampullen, Gasentladungsröhren der Edelgase).
 * Farben nur aus Theme und Paletten des Chemie-Kerns.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawBeaker, liquidColor, mixColor, type ChemTheme, type ElementPalette } from '../../../sim-core/chem';
import type { OrbitalBox } from './model';

/** Helle Farbe des Themes (für Glanzlichter): im Hellmodus der Hintergrund, im Dunkelmodus die Schrift. */
const lightOf = (th: ChemTheme) => (th.dark ? th.text : th.bg);

/* ------------------------------------------------------------------ */
/* Schalenmodell                                                       */
/* ------------------------------------------------------------------ */

export interface ShellOptions {
  cx: number;
  cy: number;
  /** Radius der äußersten Schale */
  r: number;
  shells: number[];
  /** Beschriftung im Kern, z. B. „11+“ */
  nucleus: string;
  theme: ChemTheme;
  /** Farbe der Valenzelektronen (äußerste Schale) */
  valence: string;
  /** Elektronen in Paaren an vier Stellen (Lewis-nah) statt gleichmäßig verteilt */
  pairs?: boolean;
  /** Rotation der Elektronen (Animation, Bogenmaß) */
  phase?: number;
  /** Ladung des Teilchens als Schild oben rechts (Ionen) */
  charge?: string;
}

/** Schalenmodell (Bohr): Kern, Kreise je Schale, Elektronen als Punkte; äußerste Schale farbig. */
export function drawShells(g: CanvasRenderingContext2D, o: ShellOptions): void {
  const th = o.theme;
  const n = Math.max(1, o.shells.length);
  const rn = Math.max(9, o.r * (n > 4 ? 0.16 : 0.22));
  g.save();
  // Schalen
  for (let i = 0; i < n; i++) {
    const rr = rn + ((o.r - rn) * (i + 1)) / n;
    g.beginPath();
    g.arc(o.cx, o.cy, rr, 0, Math.PI * 2);
    g.strokeStyle = withAlpha(th.muted, i === n - 1 ? 0.75 : 0.45);
    g.lineWidth = i === n - 1 ? 1.6 : 1.1;
    g.stroke();
  }
  // Kern
  const grad = g.createRadialGradient(o.cx - rn * 0.35, o.cy - rn * 0.35, rn * 0.1, o.cx, o.cy, rn);
  grad.addColorStop(0, mixColor(th.series[1]!, lightOf(th), 0.45));
  grad.addColorStop(1, th.series[1]!);
  g.beginPath();
  g.arc(o.cx, o.cy, rn, 0, Math.PI * 2);
  g.fillStyle = grad;
  g.fill();
  g.fillStyle = th.dark ? th.text : th.bg;
  g.font = `700 ${Math.max(11, Math.min(rn * 0.85, 16))}px ${th.font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(o.nucleus, o.cx, o.cy + 0.5);
  // Elektronen
  const outer = o.shells.length - 1;
  o.shells.forEach((count, i) => {
    const rr = rn + ((o.r - rn) * (i + 1)) / n;
    const dot = Math.max(2.2, Math.min(4.5, o.r * 0.045, (Math.PI * rr) / Math.max(count, 1) / 1.6));
    const color = i === outer ? o.valence : th.series[0]!;
    const angles: number[] = [];
    if (o.pairs && i === outer && count <= 8) {
      // vier Positionen (oben, rechts, unten, links), erst einzeln, dann Paare
      const slots = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
      const per = [0, 0, 0, 0];
      for (let k = 0; k < count; k++) per[k % 4]! += 1;
      per.forEach((m, s) => {
        if (m === 1) angles.push(slots[s]!);
        if (m === 2) angles.push(slots[s]! - 0.17, slots[s]! + 0.17);
      });
    } else {
      for (let k = 0; k < count; k++) angles.push(-Math.PI / 2 + (2 * Math.PI * k) / count + (o.phase ?? 0) * (1 + i * 0.15));
    }
    for (const a of angles) {
      g.beginPath();
      g.arc(o.cx + rr * Math.cos(a), o.cy + rr * Math.sin(a), dot, 0, Math.PI * 2);
      g.fillStyle = color;
      g.fill();
      g.lineWidth = 1;
      g.strokeStyle = th.bg;
      g.stroke();
    }
  });
  if (o.charge) {
    const bx = o.cx + o.r * 0.78;
    const by = o.cy - o.r * 0.82;
    g.font = `800 ${Math.max(12, o.r * 0.2)}px ${th.font}`;
    const w = g.measureText(o.charge).width + 10;
    roundRect(g, bx - w / 2, by - 11, w, 22, 11);
    g.fillStyle = withAlpha(th.series[1]!, 0.16);
    g.fill();
    g.fillStyle = th.series[1]!;
    g.fillText(o.charge, bx, by + 0.5);
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Kästchenschema                                                      */
/* ------------------------------------------------------------------ */

/**
 * Kästchenschema: je Unterschale eine Zeile, nach Energie von unten nach oben,
 * Pfeile ↑ und ↓ für die Elektronen. Zeigt höchstens so viele Zeilen, wie in
 * das Rechteck passen (die obersten, also zuletzt besetzten).
 */
export function drawOrbitalBoxes(g: CanvasRenderingContext2D, r: Rect, boxes: OrbitalBox[], energyOrder: string[], th: ChemTheme, highlight: string | null): void {
  const sorted = boxes.slice().sort((a, b) => energyOrder.indexOf(a.label) - energyOrder.indexOf(b.label));
  const rowH = Math.max(20, Math.min(30, r.h / Math.max(sorted.length, 4)));
  const maxRows = Math.max(1, Math.floor((r.h - 6) / rowH));
  const shown = sorted.slice(Math.max(0, sorted.length - maxRows));
  const box = Math.min(rowH - 6, (r.w - 50) / 7.5);
  g.save();
  g.font = `600 ${Math.max(11, Math.min(14, box * 0.6))}px ${th.font}`;
  g.textBaseline = 'middle';
  // Block senkrecht mittig
  const bottom = r.y + Math.min(r.h, (r.h + shown.length * rowH) / 2);
  shown.forEach((o, i) => {
    const y = bottom - (i + 0.5) * rowH;
    // Unterschalen gleicher Art untereinander einrücken (s links, f rechts nur bei Platz)
    const x0 = r.x + 40;
    g.textAlign = 'right';
    g.fillStyle = o.label === highlight ? th.series[1]! : th.muted;
    g.fillText(o.label, x0 - 8, y);
    o.boxes.forEach((b, k) => {
      const bx = x0 + k * (box + 2);
      g.strokeStyle = o.label === highlight ? th.series[1]! : withAlpha(th.text, 0.6);
      g.lineWidth = 1.3;
      g.strokeRect(bx + 0.5, y - box / 2 + 0.5, box, box);
      g.fillStyle = th.text;
      g.textAlign = 'center';
      const ar = (dx: number, up: boolean) => {
        const ax = bx + box / 2 + dx;
        const top = y - box * 0.34;
        const bot = y + box * 0.34;
        g.beginPath();
        g.moveTo(ax, up ? bot : top);
        g.lineTo(ax, up ? top : bot);
        g.strokeStyle = th.series[0]!;
        g.lineWidth = 1.8;
        g.stroke();
        g.beginPath();
        const tip = up ? top : bot;
        const d = up ? 1 : -1;
        g.moveTo(ax, tip);
        g.lineTo(ax - box * 0.13, tip + d * box * 0.18);
        g.lineTo(ax + box * 0.13, tip + d * box * 0.18);
        g.closePath();
        g.fillStyle = th.series[0]!;
        g.fill();
      };
      if (b >= 1) ar(b === 2 ? -box * 0.16 : 0, true);
      if (b === 2) ar(box * 0.16, false);
    });
  });
  if (shown.length < sorted.length) {
    g.fillStyle = th.muted;
    g.textAlign = 'left';
    g.fillText('⋮', r.x + 30, bottom - shown.length * rowH - 4);
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Familien-Experimente                                                */
/* ------------------------------------------------------------------ */

/** Pseudozufall für Blasen und Funken (gleiches Bild bei gleichem Index). */
const hash = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export interface WaterReactionOptions {
  r: Rect;
  th: ChemTheme;
  /** Reaktivität 0 … 1 (0 = keine Reaktion) */
  intensity: number;
  /** Zeit in s (Animation) */
  time: number;
  /** Farbe der Flamme auf dem Wasser (Kalium: lila), null = keine */
  flame: string | null;
  /** Indikatorfarbe der alkalischen Lösung (Phenolphthalein rosa), Anteil wächst mit der Zeit */
  indicator: string;
  /** Metall schwimmt (Dichte < 1) */
  floats: boolean;
  /** Beschriftung des Metalls */
  label: string;
}

/** Glasschale mit Wasser und Phenolphthalein, darin ein Stück Metall, das mit Wasser reagiert. */
export function drawWaterReaction(g: CanvasRenderingContext2D, o: WaterReactionOptions): void {
  const { r, th } = o;
  const h = Math.min(r.h * 0.62, r.w * 0.55);
  const cx = r.x + r.w / 2;
  const bottom = r.y + r.h * 0.94;
  const water = liquidColor(th);
  // rosa Färbung breitet sich aus, je reaktiver desto schneller
  const spread = o.intensity <= 0 ? 0 : Math.min(1, (o.time * (0.15 + o.intensity)) / 3);
  const liquid = mixColor(water, o.indicator, 0.75 * spread);
  drawBeaker(g, { x: cx, y: bottom, h, theme: th, level: 0.7, liquid, marks: false });
  const hw = h * 0.39;
  const surf = bottom - h * 0.8 * 0.7;
  // Bewegung des Metallstücks auf der Oberfläche
  const amp = hw * 0.55 * Math.min(1, o.intensity * 1.4);
  const t = o.time * (0.8 + o.intensity * 3.5);
  const mx = cx + amp * Math.sin(t * 0.9) * Math.cos(t * 0.37);
  const size = Math.max(7, h * 0.07 * (1 - 0.3 * Math.min(1, o.time * o.intensity * 0.12)));
  const my = o.floats ? surf - size * 0.35 : bottom - size - 3;
  g.save();
  // Blasen (Wasserstoff)
  const nb = Math.round(4 + o.intensity * 22);
  if (o.intensity > 0) {
    for (let i = 0; i < nb; i++) {
      const life = (o.time * (0.6 + o.intensity * 1.6) + hash(i)) % 1;
      const bx = mx + (hash(i + 7) - 0.5) * size * 3;
      const by = (o.floats ? surf : my) - life * (o.floats ? h * 0.18 : h * 0.45);
      g.beginPath();
      g.arc(bx, by, 1.5 + hash(i + 3) * 2.5, 0, Math.PI * 2);
      g.strokeStyle = withAlpha(th.text, 0.45 * (1 - life));
      g.lineWidth = 1;
      g.stroke();
    }
  }
  // Metall: kleine Kugel (schmilzt bei Na, K durch die Reaktionswärme)
  const metal = mixColor(th.muted, lightOf(th), 0.35);
  const grad = g.createRadialGradient(mx - size * 0.3, my - size * 0.3, 1, mx, my, size);
  grad.addColorStop(0, lightOf(th));
  grad.addColorStop(1, metal);
  g.beginPath();
  g.arc(mx, my, size, 0, Math.PI * 2);
  g.fillStyle = grad;
  g.fill();
  g.strokeStyle = withAlpha(th.text, 0.4);
  g.lineWidth = 1;
  g.stroke();
  // Flamme
  if (o.flame) {
    const fl = size * (2.2 + 0.4 * Math.sin(o.time * 17));
    const fg = g.createRadialGradient(mx, my - fl * 0.4, 1, mx, my - fl * 0.4, fl);
    fg.addColorStop(0, withAlpha(mixColor(o.flame, lightOf(th), 0.4), 0.95));
    fg.addColorStop(1, withAlpha(o.flame, 0));
    g.beginPath();
    g.ellipse(mx, my - fl * 0.5, fl * 0.55, fl, 0, 0, Math.PI * 2);
    g.fillStyle = fg;
    g.fill();
  }
  // sehr heftig: Spritzer
  if (o.intensity > 0.75) {
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (hash(i + 20) - 0.5) * 2.4;
      const len = size * (1.5 + hash(i + 40) * 2.5) * (0.6 + 0.4 * Math.sin(o.time * 9 + i));
      g.beginPath();
      g.moveTo(mx + Math.cos(a) * size, my + Math.sin(a) * size);
      g.lineTo(mx + Math.cos(a) * (size + len), my + Math.sin(a) * (size + len));
      g.strokeStyle = withAlpha(th.series[3]!, 0.75);
      g.lineWidth = 2;
      g.stroke();
    }
  }
  g.fillStyle = th.text;
  g.font = `700 13px ${th.font}`;
  g.textAlign = 'center';
  g.textBaseline = 'bottom';
  g.fillText(o.label, cx, bottom - h - 6);
  g.restore();
}

/** Brennerflamme mit Magnesiastäbchen; Flammenfarbe des Elements (oder blau = ohne Salz). */
export function drawFlame(g: CanvasRenderingContext2D, r: Rect, th: ChemTheme, color: string | null, time: number, label: string): void {
  const cx = r.x + r.w / 2;
  const base = r.y + r.h * 0.9;
  const bw = Math.min(r.w * 0.22, 40);
  const fh = Math.min(r.h * 0.55, r.w * 1.1);
  g.save();
  // Brennerrohr
  const tube = mixColor(th.muted, th.bg, 0.25);
  g.fillStyle = tube;
  g.fillRect(cx - bw * 0.22, base - r.h * 0.22, bw * 0.44, r.h * 0.22);
  roundRect(g, cx - bw * 0.6, base - 4, bw * 1.2, 10, 3);
  g.fill();
  const top = base - r.h * 0.22;
  // innerer blauer Kegel
  const blue = mixColor(th.series[0]!, lightOf(th), 0.25);
  const flick = 1 + 0.04 * Math.sin(time * 23) + 0.03 * Math.sin(time * 37);
  g.beginPath();
  g.moveTo(cx - bw * 0.2, top);
  g.quadraticCurveTo(cx, top - fh * 0.5 * flick, cx + bw * 0.2, top);
  g.fillStyle = withAlpha(blue, 0.85);
  g.fill();
  // äußere Flamme in der Elementfarbe
  const outer = color ?? mixColor(th.series[0]!, th.bg, 0.4);
  const fg = g.createLinearGradient(cx, top, cx, top - fh);
  fg.addColorStop(0, withAlpha(outer, 0.85));
  fg.addColorStop(0.6, withAlpha(outer, 0.55));
  fg.addColorStop(1, withAlpha(outer, 0));
  g.beginPath();
  g.moveTo(cx - bw * 0.32, top);
  g.bezierCurveTo(cx - bw * 0.55, top - fh * 0.45, cx - bw * 0.1, top - fh * 0.75 * flick, cx, top - fh * flick);
  g.bezierCurveTo(cx + bw * 0.1, top - fh * 0.75 * flick, cx + bw * 0.55, top - fh * 0.45, cx + bw * 0.32, top);
  g.closePath();
  g.fillStyle = fg;
  g.fill();
  // Magnesiastäbchen mit Salzprobe
  if (color) {
    g.strokeStyle = mixColor(th.muted, lightOf(th), 0.5);
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(cx + r.w * 0.38, top - fh * 0.15);
    g.lineTo(cx + bw * 0.05, top - fh * 0.32);
    g.stroke();
  }
  g.fillStyle = th.text;
  g.font = `700 13px ${th.font}`;
  g.textAlign = 'center';
  g.textBaseline = 'top';
  g.fillText(label, cx, base + 10);
  g.restore();
}

export interface AmpouleItem {
  symbol: string;
  /** Farbe des Stoffs */
  color: string;
  /** Farbe des Dampfes darüber (Iod violett), null = gleich */
  vapor: string | null;
  state: 'gas' | 'liquid' | 'solid' | 'unknown';
  label: string;
  /** kürzere Angabe, wenn der Platz nicht reicht */
  shortLabel?: string;
  selected: boolean;
  /** Foto der Ampulle (sonst gezeichnet) */
  photo?: HTMLImageElement | null;
}

/** Zustandsangabe unter der Ampulle; Schrift wird kleiner, wenn der Platz nicht reicht (schmale Ansicht). */
function fitLabel(g: CanvasRenderingContext2D, th: ChemTheme, text: string, short: string | undefined, cx: number, y: number, maxW: number): void {
  let size = 11;
  g.font = `500 ${size}px ${th.font}`;
  while (size > 9 && g.measureText(text).width > maxW) {
    size -= 0.5;
    g.font = `500 ${size}px ${th.font}`;
  }
  g.fillText(short && g.measureText(text).width > maxW ? short : text, cx, y);
}

/** Verschlossene Glasampullen nebeneinander: Gas (ganz gefüllt, durchscheinend), Flüssigkeit mit Dampf, Feststoff mit Dampf. */
export function drawAmpoules(g: CanvasRenderingContext2D, r: Rect, th: ChemTheme, items: AmpouleItem[]): void {
  const n = items.length;
  const slot = r.w / n;
  const w = Math.min(slot * 0.5, 46);
  const h = Math.min(r.h * 0.72, w * 3.4);
  const bottom = r.y + r.h * 0.82;
  g.save();
  items.forEach((it, i) => {
    const cx = r.x + slot * (i + 0.5);
    const x = cx - w / 2;
    const y = bottom - h;
    if (it.photo && it.photo.width > 0) {
      // Foto der Ampulle; die Auswahl zeigt ein Rahmen dahinter
      const pw = (h * it.photo.width) / it.photo.height;
      if (it.selected) {
        g.save();
        roundRect(g, cx - pw / 2 - 5, y - 5, pw + 10, h + 10, 8);
        g.fillStyle = withAlpha(th.text, th.dark ? 0.14 : 0.08);
        g.fill();
        g.strokeStyle = withAlpha(th.text, 0.9);
        g.lineWidth = 2;
        g.stroke();
        g.restore();
      }
      g.drawImage(it.photo, cx - pw / 2, y, pw, h);
      g.fillStyle = it.selected ? th.text : th.muted;
      g.font = `${it.selected ? 800 : 600} 13px ${th.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'top';
      g.fillText(it.symbol + '₂', cx, bottom + 12);
      fitLabel(g, th, it.label, it.shortLabel, cx, bottom + 28, slot - 8);
      return;
    }
    // Inhalt
    g.save();
    roundRect(g, x, y + w * 0.35, w, h - w * 0.35, w / 2);
    g.clip();
    if (it.state === 'gas') {
      g.fillStyle = withAlpha(it.color, 0.55);
      g.fillRect(x, y, w, h);
    } else {
      g.fillStyle = withAlpha(it.vapor ?? it.color, 0.32);
      g.fillRect(x, y, w, h);
      const level = it.state === 'liquid' ? 0.3 : 0.16;
      g.fillStyle = it.color;
      if (it.state === 'solid') {
        // Kristalle
        for (let k = 0; k < 7; k++) {
          const kx = x + w * (0.15 + 0.7 * hash(k + i * 11));
          const ky = bottom - h * level * hash(k + 5 + i * 3) - 3;
          g.beginPath();
          g.moveTo(kx, ky - 5);
          g.lineTo(kx + 5, ky);
          g.lineTo(kx, ky + 5);
          g.lineTo(kx - 5, ky);
          g.closePath();
          g.fill();
        }
        g.fillRect(x, bottom - h * level * 0.45, w, h);
      } else g.fillRect(x, bottom - h * level, w, h);
    }
    g.restore();
    // Glas
    g.strokeStyle = withAlpha(th.text, it.selected ? 0.95 : 0.55);
    g.lineWidth = it.selected ? 2.4 : 1.4;
    roundRect(g, x, y + w * 0.35, w, h - w * 0.35, w / 2);
    g.stroke();
    // zugeschmolzene Spitze
    g.beginPath();
    g.moveTo(cx - w * 0.18, y + w * 0.38);
    g.lineTo(cx - w * 0.08, y);
    g.lineTo(cx + w * 0.08, y);
    g.lineTo(cx + w * 0.18, y + w * 0.38);
    g.stroke();
    // Glanz
    g.strokeStyle = withAlpha(lightOf(th), 0.6);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x + w * 0.22, y + w * 0.7);
    g.lineTo(x + w * 0.22, bottom - w * 0.6);
    g.stroke();
    g.fillStyle = it.selected ? th.text : th.muted;
    g.font = `${it.selected ? 800 : 600} 13px ${th.font}`;
    g.textAlign = 'center';
    g.textBaseline = 'top';
    g.fillText(it.symbol + '₂', cx, bottom + 6);
    fitLabel(g, th, it.label, it.shortLabel, cx, bottom + 22, slot - 8);
  });
  g.restore();
}

export interface TubeItem {
  symbol: string;
  color: string | null;
  label: string;
  selected: boolean;
  /** Foto der leuchtenden Röhre (sonst gezeichnet) */
  photo?: HTMLImageElement | null;
}

/** Gasentladungsröhren: leuchtende Säulen in den Edelgasfarben (Radon ohne Röhre). */
export function drawTubes(g: CanvasRenderingContext2D, r: Rect, th: ChemTheme, items: TubeItem[], time: number): void {
  const n = items.length;
  const slot = r.w / n;
  const top = r.y + r.h * 0.1;
  // Röhre so hoch, dass Symbol (13 px unter der Röhre) noch im dunklen Kasten steht
  const h = Math.max(24, Math.min(r.h * 0.66, r.y + r.h - 6 - 34 - top));
  // mit Fotos daneben ist die gezeichnete Röhre (Neon) so schlank wie auf den Fotos
  const w = items.some((it) => it.photo && it.photo.width > 0) ? Math.min(slot * 0.36, h * 0.05) : Math.min(slot * 0.36, 26);
  g.save();
  // dunkler Hintergrund, damit das Leuchten sichtbar ist; reicht bis unter das Symbol
  roundRect(g, r.x + 4, r.y + 2, r.w - 8, Math.max(h + r.h * 0.16, top + h + 32 - r.y), 10);
  g.fillStyle = mixColor(th.bg, th.dark ? th.bg : th.text, th.dark ? 0 : 0.85);
  g.fill();
  items.forEach((it, i) => {
    const cx = r.x + slot * (i + 0.5);
    const x = cx - w / 2;
    if (it.photo && it.photo.width > 0 && it.color) {
      // Foto (Rand links und rechts beschnitten); darüber ein schwaches, pulsierendes Leuchten
      const H = h + 14;
      const sx = it.photo.width * 0.16;
      const sw = it.photo.width - 2 * sx;
      const pw = (H * sw) / it.photo.height;
      g.drawImage(it.photo, sx, 0, sw, it.photo.height, cx - pw / 2, top - 7, pw, H);
      const pulse = 0.5 + 0.5 * Math.sin(time * 6 + i * 1.7);
      const glow = g.createRadialGradient(cx, top + h / 2, pw * 0.1, cx, top + h / 2, h * 0.55);
      glow.addColorStop(0, withAlpha(it.color, 0.16 * pulse));
      glow.addColorStop(1, withAlpha(it.color, 0));
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = glow;
      g.fillRect(cx - slot / 2, top - 6, slot, h + 12);
      g.restore();
      if (it.selected) {
        g.strokeStyle = withAlpha(th.dark ? th.text : th.bg, 0.9);
        g.lineWidth = 2;
        roundRect(g, cx - pw / 2 - 2, top - 9, pw + 4, H + 4, 4);
        g.stroke();
      }
    } else if (it.color) {
      const pulse = 0.85 + 0.15 * Math.sin(time * 6 + i * 1.7);
      const glow = g.createRadialGradient(cx, top + h / 2, w * 0.2, cx, top + h / 2, h * 0.6);
      glow.addColorStop(0, withAlpha(it.color, 0.5 * pulse));
      glow.addColorStop(1, withAlpha(it.color, 0));
      g.fillStyle = glow;
      g.fillRect(cx - slot / 2, top - 6, slot, h + 12);
      roundRect(g, x, top, w, h, w / 2);
      const core = g.createLinearGradient(x, 0, x + w, 0);
      core.addColorStop(0, withAlpha(it.color, 0.75));
      core.addColorStop(0.5, mixColor(it.color, th.dark ? th.text : th.bg, 0.55));
      core.addColorStop(1, withAlpha(it.color, 0.75));
      g.fillStyle = core;
      g.fill();
    } else {
      roundRect(g, x, top, w, h, w / 2);
      g.setLineDash([4, 3]);
      g.strokeStyle = withAlpha(th.dark ? th.muted : th.bg, 0.7);
      g.lineWidth = 1.2;
      g.stroke();
      g.setLineDash([]);
    }
    // Elektroden (beim Foto Teil des Bildes)
    if (!(it.photo && it.photo.width > 0 && it.color)) {
      g.fillStyle = mixColor(th.muted, th.bg, 0.2);
      g.fillRect(cx - w * 0.3, top - 7, w * 0.6, 7);
      g.fillRect(cx - w * 0.3, top + h, w * 0.6, 7);
    }
    g.fillStyle = it.selected ? (th.dark ? th.text : th.bg) : withAlpha(th.dark ? th.text : th.bg, 0.7);
    g.font = `${it.selected ? 800 : 600} 13px ${th.font}`;
    g.textAlign = 'center';
    g.textBaseline = 'top';
    g.fillText(it.symbol, cx, top + h + 10);
  });
  g.restore();
}

/** Farben der Halogene als Stoff (aus der Periodensystem-Palette). */
export function halogenColors(p: ElementPalette, symbol: string): { color: string; vapor: string | null } | null {
  if (symbol === 'F') return { color: p['hal-f'], vapor: null };
  if (symbol === 'Cl') return { color: p['hal-cl'], vapor: null };
  if (symbol === 'Br') return { color: p['hal-br'], vapor: p['hal-br'] };
  if (symbol === 'I') return { color: p['hal-i'], vapor: p['hal-i-vapor'] };
  return null;
}
