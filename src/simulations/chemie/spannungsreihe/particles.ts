/**
 * Teilchen-Ausschnitte („Lupe“) der Versuche: Metalloberfläche mit Ionen der
 * Lösung bzw. Halogenmoleküle und Halogenid-Ionen. Die Abläufe laufen in
 * Schleifen (Phase 0–1) und zeigen den Elektronenübergang direkt vom
 * Reduktionsmittel zum Oxidationsmittel, ohne Draht.
 *
 * Modell, nicht maßstäblich: wenige Teilchen, Wassermoleküle und
 * Gegenionen weggelassen (wird in der Lupe dazugeschrieben).
 */
import { mixColor, subText, withAlpha } from '../../../sim-core';
import { atomColorsFor, drawIon, drawSphere, drawSphereShadow, labelColorOn, metalSurfaceColor, parseSpecies, redoxRoleColors, type ChemTheme } from '../../../sim-core/chem';
import { wrapLines, type Lang } from './util';

export interface Point {
  x: number;
  y: number;
}

/**
 * Ein Teilchen im Kernstil (Glossy 3D): Ionen mit Ladungsabzeichen (auch SO₄²⁻, NO₃⁻ …), Atome und
 * Moleküle als Kugel in der übergebenen Farbe (Metall- und Halogenfarben bleiben erhalten).
 * `ring` hebt die Rolle hervor (Oxidations- bzw. Reduktionsmittel).
 */
export function drawParticle(g: CanvasRenderingContext2D, t: ChemTheme, x: number, y: number, r: number, label: string, fill: string, ring?: string): void {
  const sp = parseSpecies(label);
  if (ring) {
    // Rolle (Oxidations-/Reduktionsmittel) als weicher Schein hinter dem Teilchen
    g.save();
    g.globalAlpha *= 0.55;
    g.fillStyle = ring;
    g.beginPath();
    g.arc(x, y, r + 3, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  if (sp && sp.kind === 'ion') {
    drawIon(g, { ion: sp.ion, charge: sp.charge, x, y, radius: r, colors: atomColorsFor(t), theme: t, label: r >= 9 });
  } else {
    drawSphereShadow(g, x, y, r, t.dark);
    drawSphere(g, x, y, r, fill, { dark: t.dark });
    // Zu kleine Kugeln ohne Beschriftung (unlesbar)
    if (label && r >= 8) subText(g, label, x, y + 0.5, { size: Math.max(8.5, r * 0.72), family: t.font, weight: 700, color: labelColorOn(fill, t), baseline: 'middle' });
  }
}

/** Elektron als kleiner oranger Punkt mit „e⁻“. */
export function drawElectron(g: CanvasRenderingContext2D, t: ChemTheme, x: number, y: number, r = 6): void {
  const c = redoxRoleColors(t).electron;
  g.save();
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.restore();
  subText(g, 'e⁻', x, y + 0.5, { size: r * 1.15, family: t.font, weight: 800, color: labelColorOn(c, t), baseline: 'middle' });
}

/** Lupe: runder Ausschnitt mit Rand, Verbindungslinien zur Quelle. Gibt eine Funktion zum Schließen des Ausschnitts zurück. */
export function beginLens(g: CanvasRenderingContext2D, t: ChemTheme, c: Point, radius: number, from: Point | null): () => void {
  if (from) {
    g.save();
    g.strokeStyle = withAlpha(t.muted, 0.55);
    g.setLineDash([4, 4]);
    g.lineWidth = 1.2;
    const a = Math.atan2(from.y - c.y, from.x - c.x);
    for (const s of [-1, 1]) {
      const p = { x: c.x + Math.cos(a + s * 0.7) * radius, y: c.y + Math.sin(a + s * 0.7) * radius };
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.lineTo(from.x, from.y);
      g.stroke();
    }
    g.restore();
    g.save();
    g.strokeStyle = t.series[3]!;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(from.x, from.y, 7, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  }
  g.save();
  g.fillStyle = t.dark ? mixColor(t.bg, '#ffffff', 0.04) : '#ffffff';
  g.beginPath();
  g.arc(c.x, c.y, radius, 0, Math.PI * 2);
  g.fill();
  g.clip();
  return () => {
    g.restore();
    g.save();
    g.strokeStyle = t.axis;
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(c.x, c.y, radius, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  };
}

const lerp = (a: number, b: number, s: number) => a + (b - a) * s;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
/** Teilphase: 0 vor `a`, 1 nach `b`, dazwischen weich. */
const sub = (phase: number, a: number, b: number) => {
  const s = clamp01((phase - a) / (b - a));
  return s * s * (3 - 2 * s);
};

export interface MetalLensOptions {
  theme: ChemTheme;
  lang: Lang;
  /** Symbol des Metalls (Streifen) */
  metal: string;
  /** Ion des Metalls in Lösung, z. B. „Zn²⁺“ */
  metalIon: string;
  /** Oxidationsmittel in Lösung, z. B. „Cu²⁺“ oder „H⁺“ */
  oxidant: string;
  /** Abgeschiedenes Metall (Symbol) oder Gas */
  product: { metal?: string; gas?: string };
  /** Zahl der Elektronen je Metallatom */
  zMetal: number;
  /** Zahl der Elektronen je Teilchen des Oxidationsmittels */
  zOx: number;
  /** Reagiert die Kombination? */
  reacts: boolean;
  /** Phase der Schleife 0–1 */
  phase: number;
  /** Läuft der Versuch? (sonst Ruhebild) */
  running: boolean;
}

/**
 * Lupe auf die Metalloberfläche. Reaktion: Ein Teilchen des
 * Oxidationsmittels kommt an die Oberfläche, Elektronen springen vom
 * Metallatom hinüber, das Metallion löst sich, das neue Atom bleibt als
 * Belag (oder zwei H-Atome bilden ein H₂-Molekül, das aufsteigt).
 * Keine Reaktion: Das Teilchen stößt an und wandert wieder weg.
 */
export function drawMetalLens(g: CanvasRenderingContext2D, c: Point, radius: number, o: MetalLensOptions): LensCaption {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = redoxRoleColors(t);
  const pr = radius * 0.13;
  const surfaceY = c.y + radius * 0.32;
  const metalCol = metalSurfaceColor(o.metal, t);
  const water = mixColor(t.series[5]!, t.bg, t.dark ? 0.8 : 0.9);
  // Lösung
  g.save();
  g.fillStyle = water;
  g.fillRect(c.x - radius, c.y - radius, radius * 2, surfaceY - (c.y - radius));
  g.restore();
  // Metallgitter (drei Reihen)
  const cols = Math.ceil((radius * 2) / (pr * 2.05)) + 1;
  const phase = o.running ? o.phase : 0;
  const leaving = o.reacts ? sub(phase, 0.45, 0.85) : 0;
  const electrons = o.reacts ? sub(phase, 0.3, 0.5) : 0;
  const centerCol = Math.floor(cols / 2);
  for (let row = 0; row < 3; row++) {
    for (let k = 0; k < cols; k++) {
      const x = c.x - radius + pr + k * pr * 2.05 + (row % 2) * pr;
      const y = surfaceY + pr + row * pr * 1.8;
      // Das Atom, das in Lösung geht (oberste Reihe, links der Mitte)
      if (row === 0 && k === centerCol - 1 && o.reacts && o.running && phase > 0.45) continue;
      drawParticle(g, t, x, y, pr, o.metal, metalCol);
    }
  }
  const atomX = c.x - radius + pr + (centerCol - 1) * pr * 2.05;
  const atomY = surfaceY + pr;
  const siteX = c.x - radius + pr + centerCol * pr * 2.05 + pr * 0.2;
  const siteY = surfaceY - pr * 0.9;
  const ionCol = mixColor(rc.cation, t.bg, 0.15);

  if (o.reacts && o.product.metal) {
    // Oxidationsmittel nähert sich und wird zum Atom des Belags
    const approach = sub(phase, 0, 0.3);
    const start = { x: c.x + radius * 0.35, y: c.y - radius * 0.55 };
    const x = lerp(start.x, siteX, approach);
    const y = lerp(start.y, siteY, approach);
    const became = sub(phase, 0.45, 0.6);
    const fill = became > 0.5 ? metalSurfaceColor(o.product.metal, t) : ionCol;
    drawParticle(g, t, x, y, pr, became > 0.5 ? o.product.metal : o.oxidant, fill, became > 0.5 ? undefined : rc.ox);
    // Elektronen springen vom Metallatom zum Ion
    if (electrons > 0 && electrons < 1) {
      const n = Math.min(3, o.zOx);
      for (let i = 0; i < n; i++) {
        const s = clamp01(electrons * 1.2 - i * 0.1);
        drawElectron(g, t, lerp(atomX, x, s), lerp(atomY - pr * 0.4, y, s) - Math.sin(s * Math.PI) * pr * 1.4 + i * 3, pr * 0.42);
      }
    }
    // Metallion verlässt die Oberfläche
    if (phase > 0.45) {
      drawParticle(g, t, lerp(atomX, c.x - radius * 0.45, leaving), lerp(atomY, c.y - radius * 0.6, leaving), pr * 0.92, o.metalIon, ionCol, rc.red);
    }
  } else if (o.reacts && o.product.gas) {
    // Zwei H⁺ (bzw. NO₃⁻ + H⁺, vereinfacht) nehmen Elektronen auf, Gas steigt auf
    const approach = sub(phase, 0, 0.3);
    const p1 = { x: lerp(c.x + radius * 0.45, siteX - pr * 0.4, approach), y: lerp(c.y - radius * 0.5, siteY, approach) };
    const p2 = { x: lerp(c.x + radius * 0.1, siteX + pr * 1.1, approach), y: lerp(c.y - radius * 0.7, siteY - pr * 0.2, approach) };
    const formed = sub(phase, 0.5, 0.6);
    const rise = sub(phase, 0.6, 1);
    if (formed < 0.5) {
      const ox = o.product.gas === 'NO' ? 'NO₃⁻' : o.oxidant;
      drawParticle(g, t, p1.x, p1.y, pr * 0.8, ox, ionCol, rc.ox);
      if (o.product.gas !== 'NO') drawParticle(g, t, p2.x, p2.y, pr * 0.8, ox, ionCol, rc.ox);
    } else {
      const gx = (p1.x + p2.x) / 2;
      const gy = lerp((p1.y + p2.y) / 2, c.y - radius * 0.95, rise);
      if (o.product.gas === 'NO') {
        g.save();
        g.strokeStyle = withAlpha(t.axis, 0.7);
        g.fillStyle = withAlpha(t.bg, 0.6);
        g.lineWidth = 1.2;
        g.beginPath();
        g.arc(gx, gy, pr * 1.5, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.restore();
        subText(g, 'NO', gx, gy + 0.5, { size: pr * 0.85, family: t.font, weight: 700, color: t.text, baseline: 'middle' });
      } else {
        // H₂: zwei H-Atome, die sich berühren
        const hc = atomColorsFor(t).h;
        for (const sgn of [-1, 1]) {
          drawSphereShadow(g, gx + sgn * pr * 0.62, gy, pr * 0.85, t.dark);
          drawSphere(g, gx + sgn * pr * 0.62, gy, pr * 0.85, hc, { dark: t.dark });
        }
      }
    }
    if (electrons > 0 && electrons < 1) {
      const n = Math.min(3, o.zOx);
      for (let i = 0; i < n; i++) {
        const target = i % 2 === 0 ? p1 : p2;
        const s = clamp01(electrons * 1.2 - i * 0.1);
        drawElectron(g, t, lerp(atomX, target.x, s), lerp(atomY - pr * 0.4, target.y, s) - Math.sin(s * Math.PI) * pr * 1.4, pr * 0.42);
      }
    }
    if (phase > 0.45) {
      drawParticle(g, t, lerp(atomX, c.x - radius * 0.45, leaving), lerp(atomY, c.y - radius * 0.6, leaving), pr * 0.92, o.metalIon, ionCol, rc.red);
    }
  } else {
    // Keine Reaktion: Ion stößt an und wandert zurück
    const there = o.running ? Math.sin(phase * Math.PI) : 0.3;
    const x = lerp(c.x + radius * 0.4, siteX, there);
    const y = lerp(c.y - radius * 0.55, siteY - pr * 0.3, there);
    drawParticle(g, t, x, y, pr, o.oxidant, ionCol, rc.ox);
    if (o.running && there > 0.85) {
      subText(g, de ? 'kein Übergang' : 'no transfer', x, y - pr * 1.9, { size: Math.max(10, pr * 0.8), family: t.font, weight: 700, color: t.muted, halo: t.bg, haloWidth: 3 });
    }
  }
  return {
    title: o.reacts ? (de ? `Teilchen: ${o.metal} gibt Elektronen direkt ab` : `Particles: ${o.metal} gives electrons directly`) : de ? 'Teilchenebene (Modell)' : 'Particle level (model)',
    note: de ? 'Modell: Wasser und Gegenionen nicht gezeigt' : 'Model: water and counter-ions not shown',
  };
}

export interface HalogenLensOptions {
  theme: ChemTheme;
  lang: Lang;
  /** Zugegebenes Halogen, z. B. „Cl“ */
  halogen: string;
  /** Halogenid der Lösung, z. B. „Br“ */
  halide: string;
  reacts: boolean;
  phase: number;
  running: boolean;
  /** Farben der Halogene (Molekül) und Halogenid-Ionen */
  colorOf: (element: string) => string;
}

/**
 * Lupe auf die Lösung: Ein Halogenmolekül X₂ trifft zwei Halogenid-Ionen Y⁻.
 * Reaktion: zwei Elektronen gehen von den Y⁻ zum X₂, es entstehen 2 X⁻ und Y₂.
 */
export function drawHalogenLens(g: CanvasRenderingContext2D, c: Point, radius: number, o: HalogenLensOptions): LensCaption {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = redoxRoleColors(t);
  const pr = radius * 0.12;
  const water = mixColor(t.series[5]!, t.bg, t.dark ? 0.8 : 0.9);
  g.save();
  g.fillStyle = water;
  g.fillRect(c.x - radius, c.y - radius, radius * 2, radius * 2);
  g.restore();
  const phase = o.running ? o.phase : 0;
  const approach = sub(phase, 0, 0.35);
  const transfer = o.reacts ? sub(phase, 0.35, 0.55) : 0;
  const part = o.reacts ? sub(phase, 0.55, 0.9) : 0;
  const bounce = !o.reacts && o.running ? Math.sin(phase * Math.PI) : 0;
  const mid = { x: c.x, y: c.y + radius * 0.05 };
  // X₂ kommt von oben links
  const xs = o.reacts ? approach : bounce * 0.85;
  const x2 = { x: lerp(c.x - radius * 0.5, mid.x - pr * 2.4, xs), y: lerp(c.y - radius * 0.45, mid.y, xs) };
  // Y⁻-Ionen rechts
  const y1 = { x: lerp(c.x + radius * 0.45, mid.x + pr * 1.1, xs), y: lerp(c.y - radius * 0.35, mid.y - pr * 1.2, xs) };
  const y2 = { x: lerp(c.x + radius * 0.5, mid.x + pr * 1.1, xs), y: lerp(c.y + radius * 0.4, mid.y + pr * 1.2, xs) };
  const halCol = o.colorOf(o.halogen);
  const ionCol = mixColor(rc.anion, t.bg, 0.2);
  if (!o.reacts || phase < 0.55) {
    // Molekül X₂ als zwei Kugeln
    drawParticle(g, t, x2.x - pr * 0.85, x2.y, pr, o.halogen, halCol, rc.ox);
    drawParticle(g, t, x2.x + pr * 0.85, x2.y, pr, o.halogen, halCol, rc.ox);
    drawParticle(g, t, y1.x, y1.y, pr * 1.1, `${o.halide}⁻`, ionCol, rc.red);
    drawParticle(g, t, y2.x, y2.y, pr * 1.1, `${o.halide}⁻`, ionCol, rc.red);
    if (transfer > 0 && transfer < 1) {
      for (const [from, to] of [
        [y1, { x: x2.x + pr * 0.85, y: x2.y }],
        [y2, { x: x2.x - pr * 0.85, y: x2.y }],
      ] as const) {
        drawElectron(g, t, lerp(from.x, to.x, transfer), lerp(from.y, to.y, transfer) - Math.sin(transfer * Math.PI) * pr * 1.6, pr * 0.42);
      }
    }
    if (!o.reacts && o.running && bounce > 0.8) {
      subText(g, de ? 'kein Übergang' : 'no transfer', mid.x, mid.y - pr * 3, { size: Math.max(10, pr * 0.8), family: t.font, weight: 700, color: t.muted, halo: t.bg, haloWidth: 3 });
    }
  } else {
    // Produkte: 2 X⁻ wandern nach links unten, Y₂ nach rechts oben
    const xa = { x: lerp(x2.x - pr * 0.85, c.x - radius * 0.55, part), y: lerp(x2.y, c.y + radius * 0.25, part) };
    const xb = { x: lerp(x2.x + pr * 0.85, c.x - radius * 0.2, part), y: lerp(x2.y, c.y + radius * 0.5, part) };
    drawParticle(g, t, xa.x, xa.y, pr * 1.1, `${o.halogen}⁻`, ionCol, rc.red);
    drawParticle(g, t, xb.x, xb.y, pr * 1.1, `${o.halogen}⁻`, ionCol, rc.red);
    const yc = { x: lerp(mid.x + pr * 1.1, c.x + radius * 0.4, part), y: lerp(mid.y, c.y - radius * 0.4, part) };
    const yCol = o.colorOf(o.halide);
    drawParticle(g, t, yc.x - pr * 0.85, yc.y, pr, o.halide, yCol, rc.ox);
    drawParticle(g, t, yc.x + pr * 0.85, yc.y, pr, o.halide, yCol, rc.ox);
  }
  return {
    title: o.reacts ? (de ? 'Teilchen: Elektronen gehen vom Halogenid zum Halogen' : 'Particles: electrons pass from halide to halogen') : de ? 'Teilchenebene (Modell)' : 'Particle level (model)',
    note: de ? 'Modell: K⁺ und Wasser nicht gezeigt' : 'Model: K⁺ and water not shown',
  };
}

/** Beschriftung einer Lupe: Titel über, Hinweis unter dem Kreis (außerhalb des Ausschnitts). */
export interface LensCaption {
  title: string;
  note: string;
}

export function drawLensCaption(g: CanvasRenderingContext2D, t: ChemTheme, c: Point, radius: number, cap: LensCaption, maxW: number): void {
  const size = Math.max(10.5, Math.min(12.5, radius * 0.1));
  const lh = size * 1.3;
  const top = wrapLines(g, cap.title, maxW, `700 ${size}px ${t.font}`);
  top.forEach((line, i) => subText(g, line, c.x, c.y - radius - 10 - (top.length - 1 - i) * lh, { size, family: t.font, weight: 700, color: t.text, halo: t.bg, haloWidth: 4 }));
  const bottom = wrapLines(g, cap.note, maxW, `500 ${size - 1}px ${t.font}`);
  bottom.forEach((line, i) => subText(g, line, c.x, c.y + radius + 13 + i * lh, { size: size - 1, family: t.font, weight: 500, color: t.muted, halo: t.bg, haloWidth: 4 }));
}
