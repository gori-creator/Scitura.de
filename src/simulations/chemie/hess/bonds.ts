/**
 * Ansicht „Bindungen“ (vertieft): Strukturformeln der Edukte, die freien
 * Atome und die Produkte in einer Reihe; darunter das Niveauschema mit dem
 * Atome-Niveau oben (Bindungen spalten: Energie zuführen, Bindungen bilden:
 * Energie wird frei). Abspielen spaltet erst alle Bindungen, dann entstehen
 * die neuen. Rechts die Bindungsbilanz und der Vergleich mit dem Wert aus
 * Bildungsenthalpien.
 */
import { drawArrowHead, drawCard, subText } from '../../../sim-core';
import {
  atomColor,
  drawLevelDiagram,
  drawMolecule,
  drawSphere,
  elementCounts,
  fitMolecule,
  lightness,
  MEAN_BOND_ENTHALPY,
  moleculeById,
  type EnthalpyArrow,
  type EnthalpyLevel,
} from '../../../sim-core/chem';
import { bondPhase, bondResult, coefText, species, type BondReaction } from './model';
import { bondLines } from './texts';
import { drawLevelLabels, ownLevels, drawPanel, splitX, splitY, type Box } from './util';
import { textContext, type View } from './view';

export interface BondsState {
  reaction: BondReaction;
  /** Abspielen: 0 … 1 spalten, 1 … 2 bilden; 0 = ruhig, alles gezeigt. */
  u: number;
  focus: string | null;
}

/** Freie Atome aller Edukte (mit Koeffizienten), z. B. { H: 2, Cl: 2 }. */
export function freeAtoms(r: BondReaction): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [id, , n] of r.reactants) {
    const m = moleculeById(id);
    if (!m) continue;
    for (const [el, c] of Object.entries(elementCounts(m))) out[el] = (out[el] ?? 0) + c * n;
  }
  return out;
}

/** Niveaus und Pfeile: Edukte (0), Atome (+Σ gespalten), Produkte (Δ_rH). */
export function bondsDiagram(v: Pick<View, 'lang' | 'colors' | 'hide'>, s: BondsState): { levels: EnthalpyLevel[]; arrows: EnthalpyArrow[] } {
  const res = bondResult(s.reaction);
  const de = v.lang === 'de';
  const ph = s.u > 0 ? bondPhase(s.u) : { breaking: 1, forming: 1 };
  const atoms = Object.entries(freeAtoms(s.reaction))
    .map(([el, n]) => `${n === 1 ? '' : `${n} `}${el}`)
    .join(' + ');
  const levels: EnthalpyLevel[] = [
    {
      id: 'E',
      H: 0,
      label: de ? 'Edukte' : 'Reactants',
      x0: 0.02,
      x1: 0.56,
      strong: true,
      color: v.colors.a,
    },
    {
      id: 'A',
      H: res.estimate.broken,
      label: `${de ? 'freie Atome' : 'free atoms'}: ${atoms}`,
      x0: 0.02,
      x1: 0.98,
    },
    {
      id: 'P',
      H: res.estimate.dH,
      label: de ? 'Produkte' : 'Products',
      x0: 0.44,
      x1: 0.98,
      strong: true,
      color: v.colors.b,
    },
  ];
  const arrows: EnthalpyArrow[] = [
    {
      id: 'break',
      from: 'E',
      to: 'A',
      x: 0.16,
      label: de ? 'spalten' : 'break',
      color: v.colors.endo,
      progress: ph.breaking,
      highlight: s.focus === 'break',
    },
    {
      id: 'form',
      from: 'A',
      to: 'P',
      x: 0.84,
      label: de ? 'bilden' : 'form',
      color: v.colors.exo,
      progress: ph.forming,
      highlight: s.focus === 'form',
      labelLeft: true,
    },
    {
      id: 'r',
      from: 'E',
      to: 'P',
      x: 0.5,
      label: 'Δ_{r}H ≈',
      color: res.estimate.dH < 0 ? v.colors.exo : v.colors.endo,
      progress: ph.forming >= 1 ? 1 : 0,
      highlight: s.focus === 'r',
      hideValue: v.hide,
      // links vom Pfeil ist unter der Edukt-Linie frei; rechts steht „Produkte“
      labelLeft: true,
    },
  ];
  return { levels, arrows };
}

/** Moleküle einer Seite nebeneinander (mit Koeffizient); gibt die rechte Kante zurück. */
function drawMolecules(v: View, items: readonly (readonly [string, string, number])[], x: number, y: number, w: number, h: number, alpha: number): void {
  const { g, t } = v;
  // schmale Spalte: Moleküle untereinander, sonst würden die Formeln winzig
  const stacked = items.length > 1 && w / items.length < 90;
  const slot = stacked ? w : w / items.length;
  const fullH = h;
  if (stacked) h = fullH / items.length;
  const y0 = y;
  items.forEach(([id, , n], i) => {
    const m = moleculeById(id);
    if (!m) return;
    const cx = x + (stacked ? 0 : slot * i) + slot / 2;
    y = stacked ? y0 + h * i : y0;
    const coef = coefText(n);
    const labelW = coef ? 22 : 0;
    const bond = fitMolecule(m, 'lewis', slot - labelW - 10, h - 24, 46);
    g.save();
    g.globalAlpha *= alpha;
    drawMolecule(g, m, {
      style: 'lewis',
      cx: cx + labelW / 2,
      cy: y + (h - 18) / 2,
      bond,
      colors: v.atoms,
      theme: t,
      colorLabels: true,
    });
    if (coef)
      subText(g, coef, cx - (slot - labelW) / 2 + 4, y + (h - 18) / 2, {
        size: 15,
        family: t.font,
        weight: 700,
        color: t.text,
        align: 'left',
        baseline: 'middle',
      });
    subText(g, species(items[i]![1]).text, cx, y + h - (stacked ? 16 : 8), {
      size: 11,
      family: t.font,
      weight: 600,
      color: t.muted,
      align: 'center',
      baseline: 'middle',
    });
    g.restore();
  });
}

/** Freie Atome als Kugeln (Elementfarben) in einem lockeren Haufen. */
function drawAtoms(v: View, atoms: Record<string, number>, b: Box, alpha: number): void {
  const { g, t } = v;
  const list: string[] = [];
  for (const [el, n] of Object.entries(atoms)) for (let i = 0; i < n; i++) list.push(el);
  const cols = Math.ceil(Math.sqrt(list.length * (b.w / Math.max(1, b.h))));
  const rows = Math.ceil(list.length / cols);
  const cell = Math.min(b.w / cols, (b.h - 16) / rows);
  const r = Math.min(13, cell * 0.36);
  g.save();
  g.globalAlpha *= alpha;
  list.forEach((el, i) => {
    const cx = b.x + (b.w - cols * cell) / 2 + (i % cols) * cell + cell / 2 + ((i * 7) % 5) - 2;
    const cy = b.y + (b.h - 16 - rows * cell) / 2 + Math.floor(i / cols) * cell + cell / 2 + ((i * 11) % 5) - 2;
    const color = atomColor(v.atoms, el);
    drawSphere(g, cx, cy, r, color, { dark: t.dark });
    // Symbol hell auf dunklen Kugeln, dunkel auf hellen
    subText(g, el, cx, cy, {
      size: Math.max(9, r * 0.85),
      family: t.font,
      weight: 700,
      color: lightness(color) > 0.6 ? (t.dark ? t.bg : t.text) : t.dark ? t.text : t.bg,
      align: 'center',
      baseline: 'middle',
    });
  });
  g.restore();
  subText(g, v.lang === 'de' ? 'freie Atome' : 'free atoms', b.x + b.w / 2, b.y + b.h - 8, {
    size: 11,
    family: t.font,
    weight: 600,
    color: t.muted,
    align: 'center',
    baseline: 'middle',
  });
}

/** Zeichnet die Ansicht „Bindungen“. */
export function renderBonds(v: View, area: Box, s: BondsState): void {
  const { g, t } = v;
  const narrow = area.w / area.h < 1.2;
  const r = s.reaction;
  const res = bondResult(r);
  const [band, rest] = splitY(area, 0.34);
  // Reihe: Edukte → Atome → Produkte
  drawCard(g, band, t);
  subText(g, r.title[v.lang], band.x + 12, band.y + 17, {
    size: 13.5,
    family: t.font,
    weight: 700,
    color: t.text,
    align: 'left',
    baseline: 'middle',
  });
  const inner: Box = {
    x: band.x + 8,
    y: band.y + 28,
    w: band.w - 16,
    h: band.h - 32,
  };
  const ph = s.u > 0 ? bondPhase(s.u) : null;
  const arrowW = 30;
  const third = (inner.w - 2 * arrowW) / 3;
  const aE = ph ? 1 - 0.75 * ph.breaking : 1;
  const aA = ph ? Math.max(0.15, ph.breaking * (1 - 0.75 * ph.forming)) : 1;
  const aP = ph ? 0.15 + 0.85 * ph.forming : 1;
  drawMolecules(v, r.reactants, inner.x, inner.y, third, inner.h, aE);
  drawAtoms(v, freeAtoms(r), { x: inner.x + third + arrowW, y: inner.y, w: third, h: inner.h }, aA);
  drawMolecules(v, r.products, inner.x + 2 * third + 2 * arrowW, inner.y, third, inner.h, aP);
  for (const [k, col] of [
    [0, v.colors.endo],
    [1, v.colors.exo],
  ] as const) {
    const x0 = inner.x + third * (k + 1) + arrowW * k + 4;
    const yy = inner.y + (inner.h - 18) / 2;
    g.strokeStyle = col;
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(x0, yy);
    g.lineTo(x0 + arrowW - 12, yy);
    g.stroke();
    drawArrowHead(g, x0 + arrowW - 6, yy, 0, 8, col);
  }
  // Niveauschema und Rechenkarte
  const [diag, card] = narrow ? splitY(rest, 0.58) : splitX(rest, 0.5, 10);
  drawCard(g, diag, t);
  const inn: Box = {
    x: diag.x + 6,
    y: diag.y + 12,
    w: diag.w - 12,
    h: diag.h - 18,
  };
  const { levels, arrows } = bondsDiagram(v, s);
  const d = drawLevelDiagram(g, inn, {
    theme: t,
    lang: v.lang,
    levels: ownLevels(levels),
    arrows,
    decimals: 0,
    minGap: 34,
    scaleNote: v.lang === 'de' ? 'nicht maßstäblich' : 'not to scale',
  });
  drawLevelLabels(g, t, levels, d, arrows, inn);
  for (const a of d.arrows)
    v.hits.push({
      id: `arrow:${a.id}`,
      label: a.id,
      rect: { x: a.x - 14, y: a.y0, w: 28, h: Math.max(16, a.y1 - a.y0) },
    });
  drawPanel(g, t, card, v.lang === 'de' ? 'Bindungsbilanz' : 'Bond balance', bondLines(textContext(v), r, res, MEAN_BOND_ENTHALPY), v.colors.endo, v.compact);
}
