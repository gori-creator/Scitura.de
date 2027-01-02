/**
 * Teilchen-Lupe der Elektrolyse (Modell, nicht maßstäblich): links die
 * Kathode (Minuspol), rechts die Anode (Pluspol), dazwischen die Lösung.
 *
 * - Kationen wandern zur Kathode, Anionen zur Anode; ohne Strom bewegen sie
 *   sich nur ungeordnet.
 * - Elektronen fließen nur im Draht: Sie kommen am Minuspol in die Kathode und
 *   verlassen die Anode zum Pluspol.
 * - An den Oberflächen entstehen die Produkte (Metallatome als Belag,
 *   Gasmoleküle als Bläschen, gelöste Halogene als farbige Paare).
 */
import { drawArrowHead, drawCard, subText, withAlpha } from '../../../sim-core';
import { atomColorsFor, drawSpecies, drawSphere, ionColor, metalSurfaceColor, mixColor, redoxRoleColors, type ChemTheme, type IndicatorPalette } from '../../../sim-core/chem';
import { hash01 } from './apparatus';
import type { ElectrodeReaction } from './model';
import type { Box, Lang } from './util';

export interface LensOptions {
  theme: ChemTheme;
  lang: Lang;
  pal: IndicatorPalette;
  /** Ion-Beschriftungen in der Lösung (auch nicht reagierende wie Na⁺, SO₄²⁻). */
  cation: string;
  anion: string;
  atCathode: ElectrodeReaction;
  atAnode: ElectrodeReaction;
  /** Strom (0 = aus); bestimmt die Wanderungsgeschwindigkeit, 0–1. */
  flow: number;
  time: number;
  /** Produkte verdecken (Vorhersage offen). */
  hideProducts: boolean;
  /** Unterschrift weglassen: Sie nennt in der Aufgabe schon die Lösung. */
  hideNote?: boolean;
  /** Anteil der schon entstandenen Produkte 0–1 (Belagdicke). */
  progress: number;
}

/** Farbe eines Produkts in der Lupe. */
export function productColor(product: string, t: ChemTheme, pal: IndicatorPalette): string {
  if (product === 'Cu' || product === 'Zn' || product === 'Na') return metalSurfaceColor(product, t);
  if (product === 'Cl₂') return mixColor(pal.yellow, pal.green, 0.45);
  if (product === 'Br₂') return mixColor(pal.orange, pal.red, 0.45);
  if (product === 'I₂') return mixColor(pal.orange, t.text, 0.45);
  if (product === 'Cu²⁺') return ionColor(atomColorsFor(t), 'Cu', 2);
  return mixColor(t.bg, t.text, 0.25);
}

/** Lupe in einer Karte; gibt Unterschriftszeilen zurück, die darunter Platz finden. */
export function drawElectrolysisLens(g: CanvasRenderingContext2D, box: Box, o: LensOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const roles = redoxRoleColors(t);
  drawCard(g, box, t);
  subText(g, de ? 'Teilchen-Lupe (Modell)' : 'Particle lens (model)', box.x + 14, box.y + 18, { size: 13.5, family: t.font, weight: 700, color: t.text, align: 'left', baseline: 'middle' });
  const inner = { x: box.x + 14, y: box.y + 40, w: box.w - 28, h: box.h - 40 - 46 };
  if (inner.h < 60) return;
  const ew = Math.max(12, inner.w * 0.07);
  const left = inner.x + ew;
  const right = inner.x + inner.w - ew;
  g.save();
  // Lösung
  g.fillStyle = withAlpha(mixColor(t.series[0]!, t.bg, 0.8), t.dark ? 0.35 : 0.5);
  g.fillRect(left, inner.y, right - left, inner.h);
  // Elektroden
  const elec = (x: number, sign: '−' | '+', col: string, label: string) => {
    g.fillStyle = mixColor(t.text, t.bg, t.dark ? 0.45 : 0.3);
    g.fillRect(x - ew / 2, inner.y - 6, ew, inner.h + 6);
    subText(g, sign, x, inner.y + 12, { size: 16, family: t.font, weight: 800, color: col, baseline: 'middle', halo: t.bg, haloWidth: 3 });
    subText(g, label, x, inner.y + inner.h + 12, { size: 11, family: t.font, weight: 700, color: col, baseline: 'middle' });
  };
  elec(inner.x + ew / 2, '−', roles.red, de ? 'Kathode' : 'Cathode');
  elec(inner.x + inner.w - ew / 2, '+', roles.ox, de ? 'Anode' : 'Anode');

  // Ionen: Kationen nach links, Anionen nach rechts (bei Strom)
  const span = right - left - 24;
  const n = Math.max(5, Math.min(9, Math.round(inner.h / 26)));
  const r = Math.max(7, Math.min(11, inner.h / 16));
  const colors = atomColorsFor(t);
  const drawIon = (x: number, y: number, text: string, col: string) => {
    // Kernstil: Kugel mit Glanz, Ladungsabzeichen, mehratomige Ionen als Kugelgruppe
    if (drawSpecies(g, { label: text, x, y, radius: r, colors, theme: t })) return;
    g.fillStyle = withAlpha(col, 0.22);
    g.strokeStyle = col;
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    subText(g, text, x, y, { size: Math.max(7.5, r * 0.8), family: t.font, weight: 700, color: t.text, baseline: 'middle' });
  };
  for (let i = 0; i < n; i++) {
    const y = inner.y + 22 + ((inner.h - 40) * (i + 0.5)) / n;
    for (const kind of ['cat', 'an'] as const) {
      const seed = i * 7 + (kind === 'cat' ? 1 : 4);
      const phase = hash01(seed);
      const dir = kind === 'cat' ? -1 : 1;
      const travel = o.flow > 0 ? (o.time * 22 * (0.5 + o.flow)) / span : 0;
      let f = (phase + dir * travel) % 1;
      if (f < 0) f += 1;
      const jitter = Math.sin(o.time * (1.3 + hash01(seed + 2)) + seed) * 6;
      const x = left + 12 + f * span + jitter * 0.6;
      const yy = y + (kind === 'cat' ? -6 : 6) + Math.cos(o.time * 1.7 + seed) * 3;
      drawIon(x, yy, kind === 'cat' ? o.cation : o.anion, kind === 'cat' ? roles.cation : roles.anion);
    }
  }
  // Produkte an den Oberflächen
  if (!o.hideProducts && o.progress > 0) {
    const prod = (r0: ElectrodeReaction, x: number, side: 1 | -1) => {
      const col = productColor(r0.product, t, o.pal);
      const k = Math.min(1, o.progress);
      if (r0.key === 'metal') {
        // Atomlage auf der Kathode
        const rows = Math.max(1, Math.round(1 + 2 * k));
        for (let j = 0; j < rows; j++)
          for (let yy = inner.y + 8; yy < inner.y + inner.h - 4; yy += 9) {
            drawSphere(g, x + side * (ew / 2 + 4 + j * 8), yy + (j % 2) * 4, 4.2, col, { dark: t.dark });
          }
      } else if (r0.key === 'dissolve') {
        // Kupferatome verlassen die Anode als Ionen
        for (let j = 0; j < 4; j++) {
          const ph = (o.time * 0.5 + j / 4) % 1;
          drawIon(x + side * (ew / 2 + 8 + ph * 40), inner.y + 20 + j * ((inner.h - 40) / 4), r0.product, roles.cation);
        }
      } else {
        // Gas- bzw. Halogenmoleküle als Paare; Gase steigen auf
        const rising = r0.gas === 'H2' || r0.gas === 'O2' || r0.gas === 'Cl2';
        for (let j = 0; j < 4; j++) {
          const ph = (o.time * (rising ? 0.35 : 0.12) + j / 4) % 1;
          const yy = rising ? inner.y + inner.h - 8 - ph * (inner.h - 16) : inner.y + 16 + j * ((inner.h - 32) / 4);
          const xx = x + side * (ew / 2 + 10 + (rising ? 0 : ph * 30));
          const label = r0.product;
          if (!drawSpecies(g, { label, x: xx, y: yy, radius: 5, colors, theme: t, shadow: false })) {
            g.fillStyle = withAlpha(col, 0.9);
            g.strokeStyle = withAlpha(t.text, 0.4);
            g.lineWidth = 1;
            for (const dx of [-4, 4]) {
              g.beginPath();
              g.arc(xx + dx, yy, 5, 0, Math.PI * 2);
              g.fill();
              g.stroke();
            }
          }
        }
        subText(g, r0.product, x + side * (ew / 2 + 26), inner.y + 14, { size: 11, family: t.font, weight: 800, color: t.text, baseline: 'middle', halo: t.bg, haloWidth: 3 });
      }
    };
    prod(o.atCathode, inner.x + ew / 2, 1);
    prod(o.atAnode, inner.x + inner.w - ew / 2, -1);
  }
  // Elektronen im Draht (über den Elektroden)
  if (o.flow > 0) {
    for (const [x, dir] of [[inner.x + ew / 2, 1], [inner.x + inner.w - ew / 2, -1]] as const) {
      for (let j = 0; j < 3; j++) {
        const ph = (o.time * 0.8 + j / 3) % 1;
        // Kathode: Elektronen kommen von oben herein; Anode: gehen nach oben hinaus
        // (im oberen Stück der Elektrode, unter dem Polzeichen)
        const y = dir === 1 ? inner.y + 24 + ph * 30 : inner.y + 56 - ph * 30;
        g.fillStyle = roles.electron;
        g.beginPath();
        g.arc(x, y, Math.min(4, ew * 0.3), 0, Math.PI * 2);
        g.fill();
      }
      drawArrowHead(g, x, dir === 1 ? inner.y + 60 : inner.y + 22, dir === 1 ? Math.PI / 2 : -Math.PI / 2, 6, roles.electron);
    }
  }
  g.restore();
  // Unterschrift
  if (o.hideNote) return;
  const cap = o.flow > 0
    ? de
      ? 'Ionen wandern in der Lösung, Elektronen nur im Draht.'
      : 'Ions move in the solution, electrons only in the wire.'
    : de
      ? 'Kein Strom: Ionen bewegen sich ungeordnet.'
      : 'No current: ions move randomly.';
  let capSize = 11;
  for (; capSize > 8; capSize -= 0.5) {
    g.font = `600 ${capSize}px ${t.font}`;
    if (g.measureText(cap).width <= box.w - 20) break;
  }
  subText(g, cap, box.x + box.w / 2, box.y + box.h - 12, { size: capSize, family: t.font, weight: 600, color: t.muted, baseline: 'middle' });
}
