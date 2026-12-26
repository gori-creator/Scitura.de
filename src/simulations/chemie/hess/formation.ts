/**
 * Ansicht „Bildungsenthalpien“: Niveauschema „über die Elemente“ – die
 * Elemente im Standardzustand liegen auf null, Edukte und Produkte auf der
 * Summe ihrer Bildungsenthalpien. Weg über die Elemente: Edukte zerlegen
 * (−Σ Edukte), Produkte bilden (+Σ Produkte); zusammen Δ_rH°.
 * Dazu Stoffkarten, Tabelle mit ν·Δ_fH° und der Rechenweg.
 */
import { drawCard, subText, withAlpha } from '../../../sim-core';
import { drawLevelDiagram, parseFormula, type EnthalpyArrow, type EnthalpyLevel } from '../../../sim-core/chem';
import { coefText, formationProducts, formationResult, species, speciesText, type FormationReaction, type Side } from './model';
import { drawSpeciesStrip } from './samples';
import { formationLines } from './texts';
import { drawLevelLabels, ownLevels, drawPanel, inset, num, splitX, splitY, type Box, type Lang } from './util';
import { textContext, type View } from './view';

export interface FormationState {
  reaction: FormationReaction;
  water: 'l' | 'g';
  /** Hervorgehobener Pfeil bzw. Tabellenteil: 'E', 'P', 'r' oder null. */
  focus: string | null;
}

/** Elemente im Standardzustand: Formel und Atome je Formeleinheit. */
const STANDARD: Record<string, [string, number]> = {
  H: ['H₂(g)', 2],
  O: ['O₂(g)', 2],
  N: ['N₂(g)', 2],
  Cl: ['Cl₂(g)', 2],
  Br: ['Br₂(l)', 2],
  C: ['C(s)', 1],
  S: ['S(s)', 1],
  Ca: ['Ca(s)', 1],
  Al: ['Al(s)', 1],
  Fe: ['Fe(s)', 1],
  Na: ['Na(s)', 1],
  K: ['K(s)', 1],
  Mg: ['Mg(s)', 1],
};

/**
 * Elemente, aus denen die Stoffe einer Seite bestehen (im Standardzustand),
 * z. B. CH₄ + 2 O₂ → „C(s) + 2 H₂(g) + 2 O₂(g)“. Null bei Ionen (Ladung).
 */
export function elementsText(side: Side, lang: Lang): string | null {
  const atoms: Record<string, number> = {};
  for (const [k, n] of side) {
    const f = parseFormula(species(k).formula);
    if (f.charge) return null;
    for (const [el, c] of Object.entries(f.atoms)) atoms[el] = (atoms[el] ?? 0) + c * n;
  }
  const parts: string[] = [];
  for (const [el, count] of Object.entries(atoms)) {
    const std = STANDARD[el];
    if (!std) return null;
    const c = coefText(count / std[1]);
    parts.push(`${c ? `${lang === 'en' ? c.replace(',', '.') : c} ` : ''}${std[0]}`);
  }
  return parts.join(' + ');
}

/** Niveaus und Pfeile „über die Elemente“ (ohne Zeichnen, testbar). */
export function formationDiagram(v: Pick<View, 'lang' | 'colors' | 'hide'>, s: FormationState): { levels: EnthalpyLevel[]; arrows: EnthalpyArrow[] } {
  const r = s.reaction;
  const res = formationResult(r, s.water);
  const prods = formationProducts(r, s.water);
  const de = v.lang === 'de';
  const el = elementsText(r.reactants, v.lang);
  const levels: EnthalpyLevel[] = [
    {
      id: 'E',
      H: res.sumE,
      label: sideTextShort(r.reactants, v.lang),
      x0: 0.02,
      x1: 0.56,
      strong: true,
      color: v.colors.a,
    },
    {
      id: 'P',
      H: res.sumP,
      label: sideTextShort(prods, v.lang),
      x0: 0.44,
      x1: 0.98,
      strong: true,
      color: v.colors.b,
    },
    {
      id: 'el',
      H: 0,
      label: el ?? (de ? 'Elemente' : 'elements'),
      x0: 0.08,
      x1: 0.92,
    },
  ];
  // Liegen Elemente und eine Seite fast gleich hoch (z. B. NH₃), Beschriftungen trennen
  const span = Math.max(Math.abs(res.sumE), Math.abs(res.sumP), Math.abs(res.dH), 1);
  if (Math.abs(res.sumE) / span < 0.1) levels[0]!.labelLeft = false;
  // Edukte unter den Elementen: der Pfeil „zerlegen“ beginnt über der Linie, die Beschriftung kommt darunter
  if (res.sumE < 0) levels[0]!.labelBelow = true;
  if (Math.abs(res.sumE) / span < 0.1 && Math.abs(res.sumP) / span > 0.1) levels[2]!.x0 = 0.6;
  const arrows: EnthalpyArrow[] = [
    {
      id: 'E',
      from: 'E',
      to: 'el',
      x: 0.12,
      label: de ? 'zerlegen' : 'decompose',
      color: v.colors.a,
      highlight: s.focus === 'E',
      labelLeft: false,
    },
    {
      id: 'P',
      from: 'el',
      to: 'P',
      x: 0.88,
      label: de ? 'bilden' : 'form',
      color: v.colors.b,
      highlight: s.focus === 'P',
      labelLeft: true,
    },
    {
      id: 'r',
      from: 'E',
      to: 'P',
      x: 0.5,
      label: 'Δ_{r}H°',
      color: res.dH < 0 ? v.colors.exo : v.colors.endo,
      highlight: s.focus === 'r',
      hideValue: v.hide,
      // links vom Pfeil: rechts steht schon „bilden“, schmal lagen beide Beschriftungen übereinander
      labelLeft: true,
    },
  ];
  return { levels, arrows };
}

function sideTextShort(side: Side, lang: Lang): string {
  return side.map(([k, n]) => `${coefText(n) ? `${lang === 'en' ? coefText(n).replace(',', '.') : coefText(n)} ` : ''}${speciesText(k, lang)}`).join(' + ');
}

/** Tabelle ν, Δ_fH°, ν·Δ_fH° (Edukte und Produkte getrennt, mit Summen). */
function drawTable(v: View, b: Box, s: FormationState): void {
  const { g, t } = v;
  const de = v.lang === 'de';
  const res = formationResult(s.reaction, s.water);
  drawCard(g, b, t);
  const size = Math.max(10.5, Math.min(12.5, b.w / 30));
  const cols = [b.x + 12, b.x + b.w * 0.46, b.x + b.w * 0.7, b.x + b.w - 12];
  const head = (text: string, x: number, align: CanvasTextAlign) =>
    subText(g, text, x, b.y + 16, {
      size: size - 0.5,
      family: t.font,
      weight: 600,
      color: t.muted,
      align,
      baseline: 'middle',
    });
  head(de ? 'Stoff' : 'Substance', cols[0]!, 'left');
  head('ν', cols[1]!, 'center');
  head('Δ_{f}H° (kJ/mol)', cols[2]!, 'center');
  head('ν·Δ_{f}H°', cols[3]!, 'right');
  const rows = [...res.rows.filter((r) => r.side === 'E'), null, ...res.rows.filter((r) => r.side === 'P'), null];
  const lh = Math.min(size * 1.7, (b.h - 30) / (rows.length + 0.5));
  let y = b.y + 32 + lh / 2;
  let side: 'E' | 'P' = 'E';
  for (const row of rows) {
    if (y > b.y + b.h - 4) break;
    if (!row) {
      const sum = side === 'E' ? res.sumE : res.sumP;
      const col = side === 'E' ? v.colors.a : v.colors.b;
      g.strokeStyle = withAlpha(t.muted, 0.4);
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(b.x + 10, y - lh / 2);
      g.lineTo(b.x + b.w - 10, y - lh / 2);
      g.stroke();
      subText(g, de ? (side === 'E' ? 'Σ Edukte' : 'Σ Produkte') : side === 'E' ? 'Σ reactants' : 'Σ products', cols[0]!, y, {
        size,
        family: t.font,
        weight: 700,
        color: col,
        align: 'left',
        baseline: 'middle',
      });
      subText(g, num(sum, v.lang), cols[3]!, y, {
        size,
        family: t.font,
        weight: 700,
        color: col,
        align: 'right',
        baseline: 'middle',
      });
      side = 'P';
      y += lh * 1.15;
      continue;
    }
    const focus = s.focus === row.side;
    if (focus) {
      g.fillStyle = withAlpha(row.side === 'E' ? v.colors.a : v.colors.b, t.dark ? 0.16 : 0.08);
      g.fillRect(b.x + 6, y - lh / 2, b.w - 12, lh);
    }
    const color = row.dHf === 0 ? t.muted : t.text;
    subText(g, speciesText(row.key, v.lang), cols[0]!, y, {
      size,
      family: t.font,
      weight: 600,
      color,
      align: 'left',
      baseline: 'middle',
    });
    subText(g, coefText(row.nu) || '1', cols[1]!, y, {
      size,
      family: t.font,
      weight: 600,
      color,
      align: 'center',
      baseline: 'middle',
    });
    subText(g, num(row.dHf, v.lang), cols[2]!, y, {
      size,
      family: t.font,
      weight: 600,
      color,
      align: 'center',
      baseline: 'middle',
    });
    subText(g, num(row.term, v.lang), cols[3]!, y, {
      size,
      family: t.font,
      weight: 600,
      color,
      align: 'right',
      baseline: 'middle',
    });
    y += lh;
  }
}

/** Zeichnet die Ansicht „Bildungsenthalpien“. */
export function renderFormation(v: View, area: Box, s: FormationState): void {
  const { g, t } = v;
  const narrow = area.w / area.h < 1.2;
  let diagram: Box;
  let strip: Box;
  let table: Box | null = null;
  let card: Box;
  if (narrow) {
    const [top, rest] = splitY(area, 0.4);
    diagram = top;
    const [st, cd] = splitY(rest, 0.22);
    strip = st;
    card = cd;
  } else {
    const [left, right] = splitX(area, 0.5, 10);
    const [d, tb] = splitY(left, 0.6);
    diagram = d;
    table = tb;
    const [st, cd] = splitY(right, 0.25);
    strip = st;
    card = cd;
  }
  drawCard(g, diagram, t);
  subText(g, s.reaction.title[v.lang], diagram.x + 12, diagram.y + 18, {
    size: 13.5,
    family: t.font,
    weight: 700,
    color: t.text,
    align: 'left',
    baseline: 'middle',
  });
  const inner: Box = {
    x: diagram.x + 6,
    y: diagram.y + 32,
    w: diagram.w - 12,
    h: diagram.h - 38,
  };
  const diag = formationDiagram(v, s);
  // Sind die Edukte selbst Elemente, gibt es nichts zu zerlegen: kein Pfeil der Länge null, Name nur einmal
  const zero = Math.abs(formationResult(s.reaction, s.water).sumE) < 0.05;
  const levels = zero ? diag.levels.filter((l) => l.id !== 'el').concat(diag.levels.filter((l) => l.id === 'el').map((l) => ({ ...l, label: '' }))) : diag.levels;
  const arrows = zero ? diag.arrows.filter((a) => a.id !== 'E') : diag.arrows;
  const res = drawLevelDiagram(g, inner, {
    theme: t,
    lang: v.lang,
    levels: ownLevels(levels),
    arrows,
    zeroLabel: '',
    minGap: 40,
    scaleNote: v.lang === 'de' ? 'nicht maßstäblich' : 'not to scale',
  });
  drawLevelLabels(g, t, levels, res, arrows, inner);
  for (const a of res.arrows) {
    const label = a.id === 'E' ? (v.lang === 'de' ? 'Edukte zerlegen' : 'decompose reactants') : a.id === 'P' ? (v.lang === 'de' ? 'Produkte bilden' : 'form products') : 'Δ_rH°';
    v.hits.push({
      id: `arrow:${a.id}`,
      label,
      rect: { x: a.x - 14, y: a.y0, w: 28, h: Math.max(16, a.y1 - a.y0) },
    });
  }
  drawSpeciesStrip(g, t, inset(strip, 2), s.reaction.reactants, formationProducts(s.reaction, s.water), v.img, v.lang, (n) => coefText(n));
  if (table && table.h > 80) drawTable(v, table, s);
  drawPanel(g, t, card, v.lang === 'de' ? 'Produkte minus Edukte' : 'Products minus reactants', formationLines(textContext(v), s.reaction, s.water), v.colors.b, v.compact);
}
