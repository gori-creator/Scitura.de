/**
 * Zeilen der Rechenkarten aller Ansichten (ohne Zeichnen, damit testbar).
 * Werte mit Dezimalkomma, echtem Minus und Vorzeichen; `hide` verdeckt das
 * Ergebnis für Aufgaben.
 */
import type { BornHaberStepId } from '../../../sim-core/chem';
import {
  balanceText,
  coefText,
  cycleHasDiamond,
  cycleValues,
  formationProducts,
  formationResult,
  heatingValues,
  ionText,
  saltCycle,
  sideText,
  species,
  speciesText,
  stepText,
  type BondReaction,
  type BondResult,
  type Cycle,
  type FormationReaction,
  type Puzzle,
  type PuzzleState,
  type Salt,
} from './model';
import { kj, num, tr, type Lang, type Line } from './util';

export interface TextContext {
  lang: Lang;
  /** Farben: Weg A, Weg B, exotherm, endotherm, Hervorhebung. */
  colors: { a: string; b: string; exo: string; endo: string; accent: string };
  hide: boolean;
}

const de = (c: TextContext) => c.lang === 'de';

/** „exotherm“ bzw. „endotherm“ zu einem ΔH. */
export function exoEndo(dH: number, lang: Lang): string {
  if (Math.abs(dH) < 1e-9) return lang === 'de' ? 'thermoneutral' : 'thermoneutral';
  return dH < 0 ? (lang === 'de' ? 'exotherm' : 'exothermic') : lang === 'de' ? 'endotherm' : 'endothermic';
}

/* ------------------------------------------------------------------ */
/* Wege                                                                */
/* ------------------------------------------------------------------ */

export function waysLines(c: TextContext, cy: Cycle): Line[] {
  const v = cycleValues(cy);
  const g = cycleHasDiamond(cy);
  const L = c.lang;
  const lines: Line[] = [
    {
      label: de(c) ? 'Weg A (direkt)' : 'Route A (direct)',
      text: stepText(cy.start, cy.end, L, g),
      color: c.colors.a,
    },
    {
      text: `Δ_{r}H_{A} = ${kj(v.direct, L)}`,
      color: c.colors.a,
      bold: true,
      hidden: c.hide,
    },
  ];
  if (cy.directNotMeasurable) lines.push({ text: tr(cy.directNotMeasurable, L), note: true });
  lines.push(
    {
      label: de(c) ? 'Weg B, Schritt 1' : 'Route B, step 1',
      text: `${stepText(cy.start, cy.mid, L, g)}   ${kj(v.step1, L)}`,
      color: c.colors.b,
    },
    {
      label: de(c) ? 'Weg B, Schritt 2' : 'Route B, step 2',
      text: `${stepText(cy.mid, cy.end, L, g)}   ${kj(v.step2, L)}`,
      color: c.colors.b,
    },
    {
      label: de(c) ? 'Summe Weg B' : 'Sum of route B',
      text: `Δ_{r}H_{B} = ${kj(v.step1, L)} + (${kj(v.step2, L)}) = ${kj(v.viaMid, L)}`,
      color: c.colors.b,
      bold: true,
      hidden: c.hide,
    },
    {
      text: de(c)
        ? `Beide Wege: ${kj(v.direct, L)} (${exoEndo(v.direct, L)}). Die Reaktionsenthalpie hängt nur vom Anfangs- und Endzustand ab.`
        : `Both routes: ${kj(v.direct, L)} (${exoEndo(v.direct, L)}). The enthalpy of reaction depends only on the initial and final states.`,
      hidden: c.hide,
    },
    { text: tr(cy.note, L), note: true },
  );
  return lines;
}

/** Laufende Summe beim Ablaufen eines Wegs. */
export function walkSum(cy: Cycle, route: 'a' | 'b', step: 0 | 1 | 2, frac: number): number {
  const v = cycleValues(cy);
  if (route === 'a') return v.direct * frac;
  return step === 1 ? v.step1 * frac : v.step1 + v.step2 * frac;
}

/* ------------------------------------------------------------------ */
/* Kombinieren                                                         */
/* ------------------------------------------------------------------ */

export function combineLines(c: TextContext, pz: Puzzle, st: PuzzleState, factors: readonly number[]): Line[] {
  const L = c.lang;
  const lines: Line[] = [];
  const used = factors.map((f, i) => ({ f, i })).filter((x) => x.f !== 0);
  if (!used.length) {
    lines.push({
      text: de(c)
        ? 'Wähle für jede Gleichung einen Faktor: umkehren (−), vervielfachen (2, ½) oder weglassen (0).'
        : 'Choose a factor for each equation: reverse (−), multiply (2, ½) or leave out (0).',
    });
  } else {
    const terms = used.map(({ f, i }) => `${f === 1 ? '' : `${num(f, L, f === 0.5 || f === -0.5 ? 1 : 0)} · `}(${kj(pz.given[i]!.dH, L)})`);
    lines.push({
      label: de(c) ? 'ΔH der Summe' : 'ΔH of the sum',
      text: `${terms.join(' + ')} = ${kj(st.sum.dH, L)}`,
      bold: true,
      hidden: c.hide && st.solved,
    });
  }
  if (st.solved) {
    lines.push({
      text: de(c) ? `Passt! Die Summe ist die Zielgleichung: Δ_{r}H = ${kj(st.sum.dH, L)}` : `It fits! The sum is the target equation: Δ_{r}H = ${kj(st.sum.dH, L)}`,
      color: c.colors.accent,
      bold: true,
      hidden: c.hide,
    });
    lines.push({ text: tr(pz.meaning, L), note: true });
  } else if (st.reversed) {
    lines.push({
      text: de(c) ? 'Fast: Die Summe ist genau die umgekehrte Zielgleichung. Alle Faktoren umdrehen!' : 'Almost: the sum is exactly the reversed target equation. Flip all factors!',
      color: c.colors.endo,
    });
  } else if (used.length) {
    lines.push({
      label: de(c) ? 'Summe bisher' : 'Sum so far',
      text: Object.keys(st.sum.species).length ? balanceText(st.sum.species, L) : de(c) ? '(alles gekürzt)' : '(everything cancelled)',
    });
    lines.push({
      text: de(c) ? 'Noch nicht das Ziel: Teilchen, die nicht in der Zielgleichung stehen, müssen sich wegkürzen.' : 'Not the target yet: species that are not in the target equation must cancel out.',
      note: true,
    });
  }
  return lines;
}

/* ------------------------------------------------------------------ */
/* Bildungsenthalpien                                                  */
/* ------------------------------------------------------------------ */

export function formationLines(c: TextContext, r: FormationReaction, water: 'l' | 'g'): Line[] {
  const L = c.lang;
  const res = formationResult(r, water);
  const prods = formationProducts(r, water);
  const term = (k: string, n: number) => `${coefText(n) ? `${coefText(n)} · ` : ''}(${num(species(k).dHf, L)})`;
  const lines: Line[] = [
    {
      label: de(c) ? 'Reaktion' : 'Reaction',
      text: `${sideText(r.reactants, L)} → ${sideText(prods, L)}`,
    },
    {
      label: 'Σ ν·Δ_{f}H°(' + (de(c) ? 'Produkte' : 'products') + ')',
      text: `${prods.map(([k, n]) => term(k, n)).join(' + ')} = ${kj(res.sumP, L)}`,
      color: c.colors.b,
    },
    {
      label: 'Σ ν·Δ_{f}H°(' + (de(c) ? 'Edukte' : 'reactants') + ')',
      text: `${r.reactants.map(([k, n]) => term(k, n)).join(' + ')} = ${kj(res.sumE, L)}`,
      color: c.colors.a,
    },
    {
      label: de(c) ? 'Produkte minus Edukte' : 'Products minus reactants',
      text: `Δ_{r}H° = ${kj(res.sumP, L)} − (${kj(res.sumE, L)}) = ${kj(res.dH, L)}`,
      bold: true,
      color: res.dH < 0 ? c.colors.exo : c.colors.endo,
      hidden: c.hide,
    },
  ];
  const zeros = [...r.reactants, ...prods].filter(([k]) => species(k).dHf === 0).map(([k]) => speciesText(k, L));
  if (zeros.length)
    lines.push({
      text: de(c) ? `Elemente im Standardzustand (${[...new Set(zeros)].join(', ')}): Δ_{f}H° = 0` : `Elements in their standard state (${[...new Set(zeros)].join(', ')}): Δ_{f}H° = 0`,
      note: true,
    });
  const hv = heatingValues(r);
  if (hv && res.M !== null) {
    const fuelName = species(r.fuel!).name[L];
    lines.push({
      label: de(c) ? `Je Gramm ${fuelName} (M = ${num(res.M, L, 2)} g/mol)` : `Per gram of ${fuelName} (M = ${num(res.M, L, 2)} g/mol)`,
      text: de(c)
        ? `Brennwert (Wasser flüssig) ${num(hv.gross, L, 1)} kJ/g · Heizwert (Wasser als Dampf) ${num(hv.net, L, 1)} kJ/g`
        : `Gross value (liquid water) ${num(hv.gross, L, 1)} kJ/g · net value (water as steam) ${num(hv.net, L, 1)} kJ/g`,
      hidden: c.hide,
    });
  }
  lines.push({
    label: de(c) ? 'Anwendung' : 'Use',
    text: tr(r.use, L),
    note: true,
  });
  return lines;
}

/* ------------------------------------------------------------------ */
/* Bindungen                                                           */
/* ------------------------------------------------------------------ */

/** „C=O“ → „C=O“, „N#N“ → „N≡N“, „C-H“ → „C–H“. */
export function bondLabel(key: string): string {
  return key.replace('#', '≡').replace('-', '–');
}

export function countsText(counts: Record<string, number>, lang: Lang, values: Readonly<Record<string, number>>): string {
  return Object.entries(counts)
    .filter(([, n]) => n !== 0)
    .map(([k, n]) => `${num(n, lang, 0)} · ${bondLabel(k)} (${num(values[k] ?? NaN, lang, 0)})`)
    .join(' + ');
}

export function bondLines(c: TextContext, r: BondReaction, res: BondResult, values: Readonly<Record<string, number>>): Line[] {
  const L = c.lang;
  const eqText = `${r.reactants.map(([, k, n]) => `${coefText(n) ? `${coefText(n)} ` : ''}${species(k).text}`).join(' + ')} → ${r.products.map(([, k, n]) => `${coefText(n) ? `${coefText(n)} ` : ''}${species(k).text}`).join(' + ')}`;
  const dev = res.deviation;
  const lines: Line[] = [
    {
      label: de(c) ? 'Reaktion (alle Stoffe gasförmig)' : 'Reaction (all substances gaseous)',
      text: eqText,
    },
    {
      label: de(c) ? 'Bindungen spalten (Energie zuführen)' : 'Breaking bonds (energy in)',
      text: `${countsText(res.broken, L, values)} = ${kj(res.estimate.broken, L, 0)}`,
      color: c.colors.endo,
    },
    {
      label: de(c) ? 'Bindungen bilden (Energie wird frei)' : 'Forming bonds (energy out)',
      text: `${countsText(res.formed, L, values)} = ${kj(-res.estimate.formed, L, 0)}`,
      color: c.colors.exo,
    },
    {
      label: de(c) ? 'Abschätzung' : 'Estimate',
      text: `Δ_{r}H ≈ ${num(res.estimate.broken, L, 0)} − ${num(res.estimate.formed, L, 0)} = ${kj(res.estimate.dH, L, 0)}`,
      bold: true,
      hidden: c.hide,
    },
    {
      label: de(c) ? 'Aus Bildungsenthalpien' : 'From enthalpies of formation',
      text: `Δ_{r}H° = ${kj(res.exact, L)}`,
      hidden: c.hide,
    },
  ];
  const a = Math.abs(dev);
  lines.push({
    text:
      a < 3
        ? r.key === 'h2o'
          ? de(c)
            ? 'Fast gleich: Der Mittelwert für O–H ist aus den beiden Bindungen im Wassermolekül gebildet.'
            : 'Almost equal: the mean value for O–H comes from the two bonds in the water molecule.'
        : de(c)
          ? 'Fast gleich: In zweiatomigen Molekülen sind die Mittelwerte zugleich die echten Bindungsenthalpien.'
          : 'Almost equal: for diatomic molecules the mean values are the actual bond enthalpies.'
        : de(c)
          ? `Abweichung ${kj(dev, L, 1)}: Mittlere Bindungsenthalpien sind Durchschnittswerte aus vielen Molekülen.${r.key === 'ch4' ? ' Die C=O-Bindung in CO₂ ist deutlich stärker (≈ 804 statt 743 kJ/mol).' : ''}`
          : `Deviation ${kj(dev, L, 1)}: mean bond enthalpies are averages over many molecules.${r.key === 'ch4' ? ' The C=O bond in CO₂ is much stronger (≈ 804 instead of 743 kJ/mol).' : ''}`,
    note: true,
    hidden: c.hide,
  });
  return lines;
}

/* ------------------------------------------------------------------ */
/* Born-Haber                                                          */
/* ------------------------------------------------------------------ */

/** Name einer Born-Haber-Stufe. */
export function stepName(id: BornHaberStepId, s: Salt, lang: Lang): string {
  const D = lang === 'de';
  const metal = species(s.metalKey).name[lang];
  switch (id) {
    case 'atomize-metal':
      return D ? `${metal} verdampfen (Sublimation)` : `Vaporising ${metal.toLowerCase()} (sublimation)`;
    case 'atomize-nonmetal':
      return s.nonmetal === 'O' ? (D ? '½ O₂ spalten' : 'Splitting ½ O₂') : D ? `${s.anions === 1 ? '½ ' : ''}Cl₂ spalten` : `Splitting ${s.anions === 1 ? '½ ' : ''}Cl₂`;
    case 'ionize-1':
      return D ? '1. Ionisierung' : '1st ionisation';
    case 'ionize-2':
      return D ? '2. Ionisierung' : '2nd ionisation';
    case 'affinity-1':
      return D ? 'Elektronenaufnahme (1. EA)' : 'Electron gain (1st EA)';
    case 'affinity-2':
      return D ? '2. Elektron aufnehmen (Richtwert)' : '2nd electron gain (estimate)';
    case 'lattice':
      return D ? 'Gitterbildung' : 'Lattice formation';
  }
}

/** Gleichung einer Born-Haber-Stufe (Unicode). */
export function stepEquation(id: BornHaberStepId, s: Salt): string {
  const M = s.metal;
  const X = s.nonmetal;
  const n = s.anions;
  const nX = n === 1 ? '' : `${n} `;
  const half = X === 'O' ? '½ O₂(g)' : n === 1 ? '½ Cl₂(g)' : 'Cl₂(g)';
  const cat1 = ionText(M, 1, 1);
  const cat = ionText(M, s.cationCharge, 1);
  const an1 = ionText(X, 1, -1);
  const an = ionText(X, s.anionCharge, -1);
  switch (id) {
    case 'atomize-metal':
      return `${M}(s) → ${M}(g)`;
    case 'atomize-nonmetal':
      return `${half} → ${nX}${X}(g)`;
    case 'ionize-1':
      return `${M}(g) → ${cat1}(g) + e⁻`;
    case 'ionize-2':
      return `${cat1}(g) → ${cat}(g) + e⁻`;
    case 'affinity-1':
      return `${nX}${X}(g) + ${nX}e⁻ → ${nX}${an1}(g)`;
    case 'affinity-2':
      return `${an1}(g) + e⁻ → ${an}(g)`;
    case 'lattice':
      return `${cat}(g) + ${nX}${an}(g) → ${species(s.saltKey).text}`;
  }
}

/** Formelzeichen der Gitterenthalpie. */
export function latticeSymbol(lang: Lang): string {
  return lang === 'de' ? 'Δ_{G}H' : 'Δ_{latt}H';
}

export function bornHaberLines(c: TextContext, s: Salt, revealed: number): Line[] {
  const L = c.lang;
  const cyc = saltCycle(s);
  const UG = latticeSymbol(L);
  const lines: Line[] = [
    {
      label: de(c) ? 'Bildung aus den Elementen' : 'Formation from the elements',
      text: `Δ_{f}H°(${species(s.saltKey).text}) = ${kj(species(s.saltKey).dHf, L)}`,
    },
  ];
  cyc.steps.forEach((st, i) => {
    if (i >= revealed) return;
    const lattice = st.id === 'lattice';
    lines.push({
      label: stepName(st.id, s, L),
      text: `${stepEquation(st.id, s)}   ${lattice ? `${UG} = ${kj(st.dH, L)}` : kj(st.dH, L)}`,
      color: st.dH < 0 ? c.colors.exo : c.colors.endo,
      bold: lattice,
      hidden: lattice && c.hide,
    });
  });
  if (revealed >= cyc.steps.length) {
    const sumGas = cyc.steps.filter((x) => x.id !== 'lattice').reduce((a, x) => a + x.dH, 0);
    lines.push({
      label: de(c) ? 'Gitterenthalpie als Rest' : 'Lattice enthalpy as the remainder',
      text: `${UG} = ${num(species(s.saltKey).dHf, L)} − (${num(sumGas, L)}) = ${kj(cyc.lattice, L)}`,
      bold: true,
      hidden: c.hide,
    });
    lines.push({
      text: de(c)
        ? `Ionen bilden kostet insgesamt ${kj(sumGas, L)}; erst die Gitterbildung macht die Reaktion exotherm. Schmelztemperatur ${num(s.melting, L, 0)} °C.`
        : `Forming the ions costs ${kj(sumGas, L)} in total; only lattice formation makes the reaction exothermic. Melting point ${num(s.melting, L, 0)} °C.`,
      note: true,
      hidden: c.hide,
    });
  } else {
    lines.push({
      text: de(c) ? 'Abspielen: Stufe für Stufe vom Element zum Ionengitter.' : 'Play: step by step from the elements to the ionic lattice.',
      note: true,
    });
  }
  return lines;
}
