/**
 * Zeichenbausteine „Redoxreaktion als Elektronenübergang“:
 * Atome und Ionen im Schalenmodell, Elektronen, Versuche auf der Stoffebene,
 * Metallblech im Becherglas, Sulfat-Ion. Alle Farben aus dem Theme.
 */
import { roundRect, withAlpha } from '../../../sim-core';
import {
  atomColor,
  drawBeaker,
  drawGasBurner,
  drawGasJar,
  drawSphere,
  drawTestTube,
  ionChargeLabel,
  labelColorOn,
  metalSurfaceColor,
  mixColor,
  redoxRoleColors,
  type AtomColors,
  type ChemTheme,
} from '../../../sim-core/chem';
import type { Look, Reaction } from './model';

const TAU = Math.PI * 2;

/** Ladung als hochgestellter Text: 2+ → „²⁺“ */
export function chargeSup(charge: number): string {
  if (!charge) return '';
  const sup = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const n = Math.abs(charge);
  return `${n === 1 ? '' : sup[n]}${charge > 0 ? '⁺' : '⁻'}`;
}

/** Farbe eines Stoffes nach seinem Aussehen */
export function lookColor(look: Look, t: ChemTheme): string {
  const grey = mixColor(t.muted, t.bg, t.dark ? 0.1 : 0.3);
  switch (look) {
    case 'silver':
      return mixColor(grey, '#ffffff', 0.45);
    case 'grey':
      return mixColor(grey, '#000000', 0.15);
    case 'copper':
      return metalSurfaceColor('Cu', t);
    case 'yellowgreen':
      return mixColor(t.series[2]!, t.series[3]!, 0.45);
    case 'yellow':
      return mixColor(t.series[3]!, '#ffff00', 0.35);
    case 'colourless':
      return withAlpha(t.muted, 0.12);
    case 'white':
      return t.dark ? mixColor(t.text, t.bg, 0.08) : mixColor(t.bg, t.muted, 0.08);
    case 'black':
      return t.dark ? mixColor(t.bg, '#000000', 0.55) : mixColor(t.text, '#000000', 0.5);
    case 'brown':
      return mixColor(t.series[3]!, '#000000', 0.45);
    case 'paleyellow':
      return mixColor(mixColor(t.series[3]!, '#ffff00', 0.3), t.bg, 0.55);
  }
}

/* ------------------------------------------------------------------ */
/* Atome, Ionen, Elektronen                                            */
/* ------------------------------------------------------------------ */

export interface ShellAtomOptions {
  colors: AtomColors;
  theme: ChemTheme;
  font: string;
  /** Außenelektronen zeigen (null: keine Schale) */
  shell: number | null;
  /** Schale andeuten, auch wenn sie leer ist (Kation) */
  emptyShell?: boolean;
  alpha?: number;
  /** Ladungsplakette */
  badge?: boolean;
  /** Hervorhebung (Rollenfarbe) */
  ring?: string;
}

/** Elektronen-Punkt mit Glanz */
export function drawElectron(g: CanvasRenderingContext2D, x: number, y: number, r: number, t: ChemTheme, alpha = 1): void {
  const c = redoxRoleColors(t).electron;
  g.save();
  g.globalAlpha *= alpha;
  g.fillStyle = withAlpha(c, 0.25);
  g.beginPath();
  g.arc(x, y, r * 1.8, 0, TAU);
  g.fill();
  drawSphere(g, x, y, r, c, { dark: t.dark });
  g.restore();
}

/**
 * Atom oder Ion: Kugel mit Symbol, darum die Außenschale mit ihren Elektronen
 * (bei acht Elektronen paarweise). Rückgabe: Radius der Schale.
 */
export function drawShellAtom(g: CanvasRenderingContext2D, x: number, y: number, r: number, sym: string, charge: number, o: ShellAtomOptions): number {
  const t = o.theme;
  const col = atomColor(o.colors, sym);
  // Schale im Abstand SHELL_GAP (wie im Modell), damit die Abstandsprüfung des Modells für das Bild gilt
  const ringR = r * 1.32 + 1.5;
  g.save();
  if (o.alpha !== undefined) g.globalAlpha *= o.alpha;
  if (o.ring) {
    g.fillStyle = withAlpha(o.ring, 0.16);
    g.beginPath();
    g.arc(x, y, ringR + 6, 0, TAU);
    g.fill();
  }
  drawSphere(g, x, y, r, col, { dark: t.dark });
  // Symbol in der Kugel; Ladung innen, wenn Platz ist, sonst rechts oben außen
  const full = `${sym}${chargeSup(charge)}`;
  let size = Math.max(10, Math.min(r * 0.72, 22));
  g.font = `700 ${size}px ${o.font}`;
  const inside = g.measureText(full).width <= r * 1.75;
  const text = inside ? full : sym;
  const w = g.measureText(text).width;
  if (w > r * 1.75) size = Math.max(8, (size * r * 1.75) / w);
  g.font = `700 ${size}px ${o.font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = labelColorOn(col, t);
  g.fillText(text, x, y + 1);
  if (!inside && charge) {
    g.font = `800 ${Math.max(10, size * 0.95)}px ${o.font}`;
    g.textAlign = 'left';
    g.fillStyle = charge > 0 ? redoxRoleColors(t).ox : redoxRoleColors(t).red;
    g.fillText(ionChargeLabel(charge), x + r * 0.72, y - r * 0.95);
  }
  // Schale
  const n = o.shell;
  if (n !== null && (n > 0 || o.emptyShell)) {
    g.strokeStyle = withAlpha(t.text, n > 0 ? 0.35 : 0.18);
    g.lineWidth = 1.2;
    g.setLineDash([3, 4]);
    g.beginPath();
    g.arc(x, y, ringR, 0, TAU);
    g.stroke();
    g.setLineDash([]);
    const er = Math.max(2.6, Math.min(4.5, r * 0.14));
    for (const a of shellAngles(n)) drawElectron(g, x + Math.cos(a) * ringR, y + Math.sin(a) * ringR, er, t);
  }
  g.restore();
  return ringR;
}

/** Winkel der Außenelektronen: erst einzeln auf vier Plätze (oben, rechts, unten, links), dann paarweise */
export function shellAngles(n: number): number[] {
  const base = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
  const out: number[] = [];
  const k = Math.min(8, Math.max(0, n));
  for (let i = 0; i < k; i++) {
    const slot = base[i % 4]!;
    if (k <= 4) out.push(slot);
    else {
      const paired = i < 4 ? i < k - 4 : true;
      out.push(paired ? slot + (i < 4 ? -0.22 : 0.22) : slot);
    }
  }
  return out;
}

/** Sulfat-Ion: S in der Mitte, vier O */
export function drawSulfate(g: CanvasRenderingContext2D, x: number, y: number, r: number, colors: AtomColors, t: ChemTheme, alpha = 1): void {
  g.save();
  g.globalAlpha *= alpha;
  const o = atomColor(colors, 'O');
  const s = atomColor(colors, 'S');
  const d = r * 0.95;
  for (const [dx, dy] of [
    [-1, -0.7],
    [1, -0.7],
    [-0.8, 0.85],
    [0.8, 0.85],
  ] as const)
    drawSphere(g, x + dx * d, y + dy * d, r * 0.55, o, { dark: t.dark });
  drawSphere(g, x, y, r * 0.62, s, { dark: t.dark });
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Pfeile und Plaketten                                                */
/* ------------------------------------------------------------------ */

/** gebogener Pfeil von a nach b (Bogen nach oben um lift px) */
export function drawCurvedArrow(g: CanvasRenderingContext2D, ax: number, ay: number, bx: number, by: number, lift: number, color: string, width = 2): void {
  const mx = (ax + bx) / 2;
  const my = Math.min(ay, by) - lift;
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = width;
  g.beginPath();
  g.moveTo(ax, ay);
  g.quadraticCurveTo(mx, my, bx, by);
  g.stroke();
  const ang = Math.atan2(by - my, bx - mx);
  const hl = 6 + width * 2;
  g.beginPath();
  g.moveTo(bx, by);
  g.lineTo(bx - Math.cos(ang - 0.45) * hl, by - Math.sin(ang - 0.45) * hl);
  g.lineTo(bx - Math.cos(ang + 0.45) * hl, by - Math.sin(ang + 0.45) * hl);
  g.closePath();
  g.fill();
  g.restore();
}

/** Plus-/Minus-Knopf im Bild */
export function drawStepButton(g: CanvasRenderingContext2D, x: number, y: number, s: number, sign: '+' | '−', t: ChemTheme, enabled: boolean, font: string): void {
  g.save();
  g.globalAlpha *= enabled ? 1 : 0.35;
  g.fillStyle = withAlpha(t.series[0]!, t.dark ? 0.3 : 0.14);
  g.strokeStyle = withAlpha(t.series[0]!, 0.7);
  g.lineWidth = 1.5;
  roundRect(g, x, y, s, s, s * 0.3);
  g.fill();
  g.stroke();
  g.fillStyle = t.text;
  g.font = `700 ${s * 0.62}px ${font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(sign, x + s / 2, y + s / 2 + 1);
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Versuche auf der Stoffebene                                          */
/* ------------------------------------------------------------------ */

/** Leuchten einer Reaktion (Flamme, Glut) */
function glow(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, strength: number): void {
  if (strength <= 0.01) return;
  g.save();
  const grad = g.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, withAlpha('#ffffff', 0.9 * strength));
  grad.addColorStop(0.25, withAlpha(color, 0.85 * strength));
  grad.addColorStop(1, withAlpha(color, 0));
  g.fillStyle = grad;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  g.restore();
}

/** Flammenzunge (flackernd über time) */
function tongue(g: CanvasRenderingContext2D, x: number, y: number, h: number, w: number, color: string, time: number, strength: number): void {
  if (strength <= 0.01) return;
  const fl = 1 + Math.sin(time * 17) * 0.08 + Math.sin(time * 29 + 1) * 0.05;
  const hh = h * strength * fl;
  g.save();
  const grad = g.createLinearGradient(x, y, x, y - hh);
  grad.addColorStop(0, withAlpha('#ffffff', 0.9));
  grad.addColorStop(0.35, withAlpha(color, 0.9));
  grad.addColorStop(1, withAlpha(color, 0));
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(x - w / 2, y);
  g.quadraticCurveTo(x - w * 0.6, y - hh * 0.5, x + Math.sin(time * 11) * w * 0.15, y - hh);
  g.quadraticCurveTo(x + w * 0.6, y - hh * 0.5, x + w / 2, y);
  g.closePath();
  g.fill();
  g.restore();
}

/** Rauch: einige weiche Wolken in der Produktfarbe */
function smoke(g: CanvasRenderingContext2D, x: number, y: number, w: number, color: string, strength: number, time: number): void {
  if (strength <= 0.01) return;
  g.save();
  for (let i = 0; i < 6; i++) {
    const u = (time * 0.25 + i / 6) % 1;
    const cx = x + Math.sin(i * 2.1 + time * 0.7) * w * 0.25;
    const cy = y - u * w * 0.9;
    g.fillStyle = withAlpha(color, 0.45 * strength * (1 - u));
    g.beginPath();
    g.arc(cx, cy, w * (0.1 + u * 0.16), 0, TAU);
    g.fill();
  }
  g.restore();
}

/** Stoffprobe als kleines Häufchen bzw. Stück */
function heap(g: CanvasRenderingContext2D, x: number, y: number, w: number, color: string, t: ChemTheme): void {
  g.save();
  g.fillStyle = color;
  g.strokeStyle = withAlpha(t.text, 0.3);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x - w / 2, y);
  g.quadraticCurveTo(x - w * 0.25, y - w * 0.42, x, y - w * 0.45);
  g.quadraticCurveTo(x + w * 0.25, y - w * 0.42, x + w / 2, y);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}

/** Verbrennungslöffel: Stiel von oben, Schälchen unten */
function spoon(g: CanvasRenderingContext2D, x: number, top: number, bottom: number, t: ChemTheme): void {
  g.save();
  g.strokeStyle = mixColor(t.muted, t.text, 0.3);
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(x, top);
  g.lineTo(x, bottom - 6);
  g.stroke();
  g.lineWidth = 3;
  g.beginPath();
  g.arc(x, bottom - 8, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  g.stroke();
  g.restore();
}

export interface ExperimentState {
  /** Szenenfortschritt 0 … 2 */
  s: number;
  time: number;
  /** Foto des Bunsenbrenners oder null */
  burner?: (CanvasImageSource & { width: number; height: number }) | null;
}

/**
 * Versuch zur Reaktion in einem Rechteck: vorher Ausgangsstoffe, während der Reaktion
 * Licht bzw. Glut, danach das Produkt in seiner Farbe.
 */
export function drawExperiment(g: CanvasRenderingContext2D, rect: { x: number; y: number; w: number; h: number }, rx: Reaction, st: ExperimentState, t: ChemTheme): void {
  const s = st.s;
  const react = s <= 0.02 ? 0 : s < 1.6 ? Math.min(1, s / 0.3) * Math.min(1, (1.6 - s) / 0.4) : 0;
  const done = Math.max(0, Math.min(1, (s - 0.4) / 1.2));
  const prod = lookColor(rx.looks.product, t);
  const metal = lookColor(rx.looks.metal, t);
  const cx = rect.x + rect.w / 2;
  const base = rect.y + rect.h - 6;
  const H = Math.min(rect.h - 12, rect.w * 1.25);
  const flameCol = rx.metal === 'Na' ? mixColor(t.series[3]!, '#ffff00', 0.4) : rx.metal === 'Cu' ? mixColor(t.series[2]!, t.series[5]!, 0.4) : mixColor(t.series[3]!, '#ffffff', 0.5);
  g.save();
  // Unterlage
  g.fillStyle = withAlpha(t.text, t.dark ? 0.12 : 0.08);
  roundRect(g, rect.x + 6, base - 3, rect.w - 12, 6, 3);
  g.fill();
  if (rx.setup === 'jar') {
    const jh = H * 0.9;
    const gasA = (1 - done) * 0.55;
    const geo = drawGasJar(g, { x: cx, y: base, h: jh, w: jh * 0.48, theme: t, gas: lookColor(rx.looks.nonmetal, t), gasAlpha: gasA, cover: false });
    const bottom = geo.inner.bottom;
    spoon(g, cx, geo.top - jh * 0.12, bottom - jh * 0.3, t);
    const py = bottom - jh * 0.3 - 8;
    heap(g, cx, py, 16, mixColor(metal, prod, done), t);
    glow(g, cx, py - 4, jh * 0.32, flameCol, react);
    smoke(g, cx, py - 8, jh * 0.4, prod, react, st.time);
    // Belag am Boden
    g.fillStyle = withAlpha(prod, 0.85 * done);
    g.fillRect(geo.inner.left + 2, bottom - 5, geo.inner.right - geo.inner.left - 4, 4);
  } else if (rx.setup === 'spoon') {
    spoon(g, cx, base - H * 0.95, base - H * 0.35, t);
    const py = base - H * 0.35 - 8;
    heap(g, cx, py, 18, mixColor(metal, prod, done), t);
    tongue(g, cx, py - 4, H * 0.45, 26, flameCol, st.time, react);
    smoke(g, cx, py - H * 0.3, H * 0.35, prod, react * 0.7, st.time);
  } else if (rx.setup === 'ribbon') {
    // Tiegelzange mit Magnesiumband über einer feuerfesten Platte
    const y0 = base - H * 0.55;
    g.strokeStyle = mixColor(t.muted, t.text, 0.25);
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(rect.x + rect.w * 0.1, y0 - H * 0.25);
    g.lineTo(cx - 8, y0);
    g.stroke();
    const burnt = done;
    const len = rect.w * 0.34;
    g.lineWidth = 4;
    g.strokeStyle = metal;
    g.beginPath();
    g.moveTo(cx - 8, y0);
    g.lineTo(cx - 8 + len * (1 - burnt), y0 + len * 0.35 * (1 - burnt));
    g.stroke();
    // Asche fällt auf die Platte
    heap(g, cx + len * 0.4, base - 4, 26 * done + 2, prod, t);
    const tip = { x: cx - 8 + len * (1 - burnt), y: y0 + len * 0.35 * (1 - burnt) };
    glow(g, tip.x, tip.y, H * 0.45, mixColor(t.series[5]!, '#ffffff', 0.7), react);
  } else if (rx.setup === 'tube') {
    const th = H * 0.85;
    const geo = drawTestTube(g, { x: cx, y: base - 10, h: th, w: th * 0.2, theme: t });
    const hw = geo.halfWidth;
    const fillTop = base - 10 - th * 0.35;
    // Gemisch: grau-gelb, von unten nach oben schwarz
    const front = base - 10 - th * 0.35 * done;
    g.save();
    g.beginPath();
    g.rect(cx - hw, fillTop, hw * 2, base - 10 - fillTop);
    g.clip();
    g.fillStyle = mixColor(metal, lookColor('yellow', t), 0.4);
    g.fillRect(cx - hw, fillTop, hw * 2, base - 10 - fillTop);
    g.fillStyle = prod;
    g.fillRect(cx - hw, front, hw * 2, base - 10 - front);
    g.restore();
    glow(g, cx, front, hw * 3.2, mixColor(t.series[1]!, t.series[3]!, 0.5), react);
  } else if (rx.setup === 'flame') {
    const bh = H * 0.42;
    const geo = drawGasBurner(g, { x: cx, y: base, h: bh, theme: t, air: 1, flame: bh * 0.95, time: st.time, hose: 0, image: st.burner });
    const fy = geo.hottest;
    if (rx.metal === 'Cu') {
      // Kupferblech in der Flamme, läuft schwarz an
      const w = rect.w * 0.42;
      g.fillStyle = mixColor(metal, prod, done);
      g.strokeStyle = withAlpha(t.text, 0.4);
      g.lineWidth = 1;
      roundRect(g, cx - w * 0.2, fy - 4, w, 8, 2);
      g.fill();
      g.stroke();
      g.strokeStyle = mixColor(t.muted, t.text, 0.25);
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(cx + w * 0.8, fy);
      g.lineTo(rect.x + rect.w - 8, fy - H * 0.2);
      g.stroke();
    } else {
      // Aluminiumpulver: Funken über der Flamme
      for (let i = 0; i < 18; i++) {
        const u = (st.time * 0.8 + i / 18) % 1;
        const a = -Math.PI / 2 + Math.sin(i * 3.7) * 0.9;
        const d = u * H * 0.45;
        const sx = cx + Math.cos(a) * d;
        const sy = fy - 10 + Math.sin(a) * d;
        g.fillStyle = withAlpha(mixColor(t.series[3]!, '#ffffff', 0.6), react * (1 - u));
        g.beginPath();
        g.arc(sx, sy, 2.2, 0, TAU);
        g.fill();
      }
      heap(g, cx + rect.w * 0.3, base - 4, 22 * done + 2, prod, t);
      heap(g, cx - rect.w * 0.3, base - 4, 22 * (1 - done) + 2, metal, t);
    }
    glow(g, cx, fy, H * 0.3, flameCol, react * 0.8);
  } else {
    // feuerfeste Platte mit Gemisch
    const pw = rect.w * 0.7;
    g.fillStyle = mixColor(t.muted, t.bg, 0.55);
    roundRect(g, cx - pw / 2, base - 10, pw, 8, 2);
    g.fill();
    const mix = mixColor(metal, lookColor('yellow', t), 0.45);
    heap(g, cx, base - 10, 50, mixColor(mix, prod, done), t);
    glow(g, cx, base - 26, H * 0.55, mixColor(t.series[3]!, '#ffffff', 0.4), react);
    smoke(g, cx, base - 30, H * 0.45, prod, react * 0.8, st.time);
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Metall in Salzlösung                                                */
/* ------------------------------------------------------------------ */

export interface BeakerState {
  metal: 'Zn' | 'Fe' | 'Cu';
  /** Lösungsfarbe */
  liquid: string;
  /** Belag 0 … 1 */
  coating: number;
  coatingColor: string;
}

/** Becherglas mit Metallblech (Eisen: Nagel); gibt Rechteck des eingetauchten Teils zurück */
export function drawBeakerWithStrip(g: CanvasRenderingContext2D, x: number, y: number, h: number, st: BeakerState, t: ChemTheme): { x: number; y: number; w: number; h: number } {
  const level = 0.72;
  drawBeaker(g, { x, y, h, theme: t, level, liquid: st.liquid, marks: true });
  const liquidTop = y - h * 0.8 * level;
  const metal = metalSurfaceColor(st.metal, t);
  const nail = st.metal === 'Fe';
  const w = nail ? h * 0.07 : h * 0.2;
  const top = y - h * 1.08;
  const bottom = y - h * 0.1;
  const sx = x - w / 2;
  g.save();
  g.fillStyle = metal;
  g.strokeStyle = withAlpha(t.text, 0.45);
  g.lineWidth = 1;
  if (nail) {
    // Nagelkopf und Spitze
    roundRect(g, sx - w * 0.6, top - 4, w * 2.2, 5, 2);
    g.fill();
    g.beginPath();
    g.moveTo(sx, top);
    g.lineTo(sx + w, top);
    g.lineTo(sx + w, bottom - w);
    g.lineTo(x, bottom + w * 0.6);
    g.lineTo(sx, bottom - w);
    g.closePath();
    g.fill();
    g.stroke();
  } else {
    roundRect(g, sx, top, w, bottom - top, 2);
    g.fill();
    g.stroke();
  }
  // Glanzstreifen
  g.fillStyle = withAlpha('#ffffff', t.dark ? 0.15 : 0.35);
  g.fillRect(sx + w * 0.18, top + 4, Math.max(1.5, w * 0.12), (bottom - top) * 0.8);
  // Belag im eingetauchten Teil: Flecken, die zusammenwachsen
  if (st.coating > 0.005) {
    g.save();
    g.beginPath();
    g.rect(sx, liquidTop, w, bottom - liquidTop + (nail ? w * 0.6 : 0));
    g.clip();
    const n = 40;
    for (let i = 0; i < n; i++) {
      const u = ((i * 37) % n) / n;
      if (u > st.coating * 1.15) continue;
      const px = sx + ((i * 0.618) % 1) * w;
      const py = liquidTop + ((i * 0.381 + 0.13) % 1) * (bottom - liquidTop);
      g.fillStyle = withAlpha(st.coatingColor, 0.85);
      g.beginPath();
      g.arc(px, py, 1.5 + st.coating * Math.min(w * 0.3, 6), 0, TAU);
      g.fill();
    }
    g.restore();
  }
  g.restore();
  return { x: sx, y: liquidTop, w, h: bottom - liquidTop };
}
