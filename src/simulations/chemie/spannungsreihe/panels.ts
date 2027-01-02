/**
 * Inhalte der Seitenfelder: Zeilen für die Textkarten der vier Ansichten
 * (gewählte Paare, Messung, Metall in Lösung, Halogene). Die Zeichnung
 * übernimmt `drawLinesCard` aus `util.ts`; hier steht nur, was dort steht.
 */
import type { GalvanicReaction, HalfCell } from '../../../sim-core/chem';
import { formatSci, redoxRoleColors, type ChemTheme } from '../../../sim-core/chem';
import {
  halogenColorName,
  halogenOption,
  measuredValue,
  pair,
  pairForms,
  predict,
  productIonTint,
  type HalogenKey,
  type HalogenResult,
  type MetalOption,
  type ReferenceKey,
  type SolutionOption,
  type TubeResult,
} from './model';
import { eqText, plainVolt, signedVolt, type Lang, type PanelLine } from './util';

export interface PanelContext {
  theme: ChemTheme;
  lang: Lang;
  /** Zustandsangaben in Gleichungen */
  states: boolean;
  /** Zahlenwerte verdeckt (Schalter „Zahlenwerte“ oder Aufgabenmodus) */
  hideValues: boolean;
  /** Vertieftes Niveau: ΔG° und K */
  advanced: boolean;
  /** Ganze Zahl mit deutschem Komma */
  num: (v: number, digits: number) => string;
}

/** Zeilen ΔG° und K (vertieft). */
function energyLines(c: PanelContext, z: number, dE0: number, hidden: boolean): PanelLine[] {
  if (!c.advanced) return [];
  const de = c.lang === 'de';
  const dG = (-z * 96485.33212 * dE0) / 1000;
  const K = Math.exp((z * 96485.33212 * dE0) / (8.314462618 * 298.15));
  return [
    {
      label: de ? 'Freie Standard-Reaktionsenthalpie und Gleichgewichtskonstante' : 'Standard Gibbs energy and equilibrium constant',
      text: `ΔᵣG° = −z·F·ΔE° = −${z} · ${c.num(96485, 0)} C/mol · ${plainVolt(dE0, c.lang)} = ${c.num(dG, 1)} kJ/mol · K = ${formatSci(K, c.lang, 2)}`,
      hidden,
    },
  ];
}

/** Gesamtgleichung (mit Überschrift), Teilgleichungen in je einer Zeile, vertieft ΔG° und K. */
function equationLines(c: PanelContext, reaction: GalvanicReaction, dE0: number, hidden: boolean): PanelLine[] {
  const de = c.lang === 'de';
  const rc = redoxRoleColors(c.theme);
  return [
    { label: de ? 'Reaktionsgleichung' : 'Equation', text: eqText(reaction.overall, c.states), color: rc.electron, bold: true, hidden },
    { text: `${de ? 'Oxidation' : 'Oxidation'}: ${eqText(reaction.oxidation, c.states)}`, color: rc.ox, hidden },
    { text: `${de ? 'Reduktion' : 'Reduction'}: ${eqText(reaction.reduction, c.states)}`, color: rc.red, hidden },
    ...energyLines(c, reaction.z, dE0, hidden || c.hideValues),
  ];
}

/* ------------------------------------------------------------------ */
/* Reihe                                                                */
/* ------------------------------------------------------------------ */

export function pairPanelLines(c: PanelContext, a: HalfCell | null, b: HalfCell | null, hideReaction: boolean): PanelLine[] {
  const de = c.lang === 'de';
  const out: PanelLine[] = [];
  if (!a || !b) {
    out.push({ text: de ? 'Tippe zwei Redoxpaare auf der Leiter an.' : 'Tap two redox couples on the ladder.', color: c.theme.muted });
    return out;
  }
  const hi = a.E0 >= b.E0 ? a : b;
  const lo = hi === a ? b : a;
  const fh = pairForms(hi);
  const fl = pairForms(lo);
  const v = (x: number) => (c.hideValues ? '?' : signedVolt(x, c.lang));
  out.push({ label: de ? 'Gewählte Redoxpaare' : 'Chosen couples', text: `${hi.couple}: E° = ${v(hi.E0)} · ${lo.couple}: E° = ${v(lo.E0)}` });
  if (a.id === b.id || Math.abs(hi.E0 - lo.E0) < 1e-9) {
    out.push({ text: de ? 'Gleiches Potenzial: Es läuft keine Reaktion freiwillig ab.' : 'Same potential: no reaction runs on its own.', color: c.theme.muted });
    return out;
  }
  const p = predict(hi, lo);
  out.push({
    label: de ? 'Rollen' : 'Roles',
    text: de ? `Oxidationsmittel: ${fh.ox} (oben links) · Reduktionsmittel: ${fl.red} (unten rechts)` : `Oxidising agent: ${fh.ox} (upper left) · reducing agent: ${fl.red} (lower right)`,
    hidden: hideReaction,
  });
  out.push(...equationLines(c, p.reaction, p.dE0, hideReaction).slice(0, 3));
  out.push({
    label: 'ΔE°',
    text: `ΔE° = E°(${fh.ox}/${fh.red}) − E°(${fl.ox}/${fl.red}) = ${v(hi.E0)} − (${v(lo.E0)}) = ${c.hideValues ? '?' : plainVolt(p.dE0, c.lang)}`,
    hidden: hideReaction,
  });
  out.push({
    text: de ? `Umgekehrt (${fl.ox} mit ${fh.red}) läuft nichts ab: ΔE° wäre negativ.` : `The reverse (${fl.ox} with ${fh.red}) does not run: ΔE° would be negative.`,
    color: c.theme.muted,
    hidden: hideReaction,
  });
  out.push(...energyLines(c, p.reaction.z, p.dE0, hideReaction || c.hideValues));
  return out;
}

/* ------------------------------------------------------------------ */
/* Messen                                                               */
/* ------------------------------------------------------------------ */

export function measurePanelLines(c: PanelContext, cell: string, reference: ReferenceKey, hideValue: boolean): PanelLine[] {
  const de = c.lang === 'de';
  const v = measuredValue(cell, reference);
  const pc = pair(cell);
  const pr = pair(reference);
  const fc = pairForms(pc);
  const out: PanelLine[] = [];
  const shown = hideValue ? '?' : signedVolt(v, c.lang);
  out.push({ label: de ? 'Anzeige' : 'Reading', text: `U = ${shown}`, bold: true });
  if (Math.abs(v) < 1e-9) {
    out.push({ text: de ? 'Gleiche Halbzellen: keine Spannung.' : 'Identical half-cells: no voltage.', color: c.theme.muted });
  } else {
    out.push({
      label: de ? 'Deutung' : 'Meaning',
      text:
        v < 0
          ? de
            ? `Negativ: Die Messhalbzelle ${pc.couple} ist der Minuspol. ${fc.red} gibt leichter Elektronen ab als ${pairForms(pr).red}.`
            : `Negative: the test half-cell ${pc.couple} is the negative pole. ${fc.red} gives up electrons more easily than ${pairForms(pr).red}.`
          : de
            ? `Positiv: Der Bezug ${pr.couple} ist der Minuspol; ${fc.ox} nimmt leichter Elektronen auf als ${pairForms(pr).ox}.`
            : `Positive: the reference ${pr.couple} is the negative pole; ${fc.ox} accepts electrons more easily than ${pairForms(pr).ox}.`,
      hidden: hideValue,
    });
  }
  if (reference === 'h') {
    out.push({
      label: de ? 'Standardpotenzial' : 'Standard potential',
      text: de ? `Gegen die Standard-Wasserstoff-Halbzelle gemessen: E°(${pc.couple}) = ${shown}` : `Measured against the standard hydrogen half-cell: E°(${pc.couple}) = ${shown}`,
      hidden: hideValue,
    });
  } else {
    const e0 = hideValue ? '?' : signedVolt(pc.E0, c.lang);
    out.push({
      label: de ? 'Umrechnen auf Wasserstoff' : 'Converting to hydrogen',
      text: de
        ? `E° = Anzeige + E°(Cu²⁺/Cu) = ${shown} + 0,34 V = ${e0}. Der Bezug verschiebt nur die Null.`
        : `E° = reading + E°(Cu²⁺/Cu) = ${shown} + 0.34 V = ${e0}. The reference only shifts the zero.`,
      hidden: hideValue,
    });
  }
  out.push({
    text: de ? 'Standardbedingungen: 1 mol/L, 1 bar, 25 °C. Die Null legt die Wasserstoff-Halbzelle fest – eine Vereinbarung.' : 'Standard conditions: 1 mol/L, 1 bar, 25 °C. The hydrogen half-cell defines zero – a convention.',
    color: c.theme.muted,
  });
  return out;
}

/* ------------------------------------------------------------------ */
/* Metall in Lösung                                                     */
/* ------------------------------------------------------------------ */

/** Was man im Reagenzglas sieht (qualitativ, Schulbeobachtung). */
export function metalObservation(m: MetalOption, s: SolutionOption, r: TubeResult, lang: Lang): string {
  const de = lang === 'de';
  if (r.outcome === 'same') return de ? 'Keine Veränderung: Das Metall steht in der Lösung seiner eigenen Ionen.' : 'No change: the metal is in a solution of its own ions.';
  if (r.outcome === 'none') return de ? 'Keine Veränderung: Der Streifen bleibt blank, die Lösung behält ihre Farbe.' : 'No change: the strip stays shiny and the solution keeps its colour.';
  if (r.outcome === 'inhibited')
    return de
      ? 'Kaum etwas zu sehen: Nur sehr wenige Bläschen. Blei überzieht sich mit schwer löslichem Bleichlorid, außerdem ist die Wasserstoff-Abscheidung an Blei gehemmt.'
      : 'Hardly anything visible: only very few bubbles. Lead becomes coated with poorly soluble lead chloride, and hydrogen evolution on lead is inhibited.';
  const parts: string[] = [];
  if (s.product.metal) {
    const dep =
      s.product.metal === 'Ag'
        ? de
          ? 'Am Streifen wachsen glitzernde Silberkristalle („Silberbäumchen“)'
          : 'Glittering silver crystals grow on the strip (“silver tree”)'
        : s.product.metal === 'Cu'
          ? de
            ? 'Der Streifen überzieht sich mit rotbraunem Kupfer'
            : 'The strip becomes coated with red-brown copper'
          : de
            ? `Der Streifen überzieht sich mit dunklem ${s.product.metal}-Belag`
            : `The strip becomes coated with a dark ${s.product.metal} deposit`;
    parts.push(dep);
  }
  if (s.product.gas === 'H₂') parts.push(de ? 'Gasbläschen (Wasserstoff) steigen auf, der Streifen löst sich langsam' : 'gas bubbles (hydrogen) rise and the strip slowly dissolves');
  if (s.product.gas === 'NO') parts.push(de ? 'farbloses Gas (NO) entsteht, über der Öffnung braun (NO₂ mit Luft)' : 'a colourless gas (NO) forms, brown above the opening (NO₂ with air)');
  if (s.tint === 'blue' && productIonTint(m) !== 'blue') parts.push(de ? 'die blaue Farbe verblasst' : 'the blue colour fades');
  if (productIonTint(m) === 'blue') parts.push(de ? 'die Lösung färbt sich blau (Cu²⁺)' : 'the solution turns blue (Cu²⁺)');
  if (productIonTint(m) === 'paleGreen') parts.push(de ? 'die Lösung wird blassgrün (Fe²⁺)' : 'the solution turns pale green (Fe²⁺)');
  const text = parts.join(de ? '; ' : '; ');
  return text.charAt(0).toUpperCase() + text.slice(1) + '.';
}

export function metalPanelLines(c: PanelContext, m: MetalOption, s: SolutionOption, r: TubeResult, hideResult: boolean, observed: boolean): PanelLine[] {
  const de = c.lang === 'de';
  const metalPair = pair(m.cell);
  const solPair = pair(s.cell);
  const v = (x: number) => (c.hideValues ? '?' : signedVolt(x, c.lang));
  const out: PanelLine[] = [];
  out.push({
    label: de ? 'Beobachtung' : 'Observation',
    text: observed ? metalObservation(m, s, r, c.lang) : de ? 'Abspielen startet den Versuch.' : 'Play starts the experiment.',
    bold: observed,
    hidden: hideResult,
  });
  if (r.outcome === 'same') return out;
  out.push({
    label: de ? 'Vergleich in der Reihe' : 'Comparison in the series',
    text:
      r.outcome === 'none'
        ? de
          ? `E°(${solPair.couple}) = ${v(solPair.E0)} liegt unter E°(${metalPair.couple}) = ${v(metalPair.E0)}: ${pairForms(solPair).ox} kann ${m.symbol} nicht oxidieren.`
          : `E°(${solPair.couple}) = ${v(solPair.E0)} is below E°(${metalPair.couple}) = ${v(metalPair.E0)}: ${pairForms(solPair).ox} cannot oxidise ${m.symbol}.`
        : de
          ? `E°(${solPair.couple}) = ${v(solPair.E0)} liegt über E°(${metalPair.couple}) = ${v(metalPair.E0)}: ${pairForms(solPair).ox} oxidiert ${m.symbol}.`
          : `E°(${solPair.couple}) = ${v(solPair.E0)} is above E°(${metalPair.couple}) = ${v(metalPair.E0)}: ${pairForms(solPair).ox} oxidises ${m.symbol}.`,
    hidden: hideResult,
  });
  out.push({ text: `ΔE° = ${c.hideValues ? '?' : plainVolt(r.dE0, c.lang)}`, bold: true, hidden: hideResult });
  if (r.prediction) out.push(...equationLines(c, r.prediction.reaction, r.dE0, hideResult));
  if (r.outcome === 'inhibited' || m.key === 'pb') {
    out.push({
      text: de ? 'Die Reihe sagt nur, ob eine Reaktion möglich ist, nicht wie schnell sie abläuft.' : 'The series only says whether a reaction is possible, not how fast it runs.',
      color: c.theme.muted,
      hidden: hideResult,
    });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Halogene                                                             */
/* ------------------------------------------------------------------ */

export function halogenObservation(halogen: HalogenKey, r: HalogenResult, heptane: boolean, lang: Lang): string {
  const de = lang === 'de';
  const name = (k: HalogenKey) => (de ? { cl2: 'Chlor', br2: 'Brom', i2: 'Iod' } : { cl2: 'chlorine', br2: 'bromine', i2: 'iodine' })[k];
  const water = halogenColorName(r.free, false)[lang];
  const hep = halogenColorName(r.free, true)[lang];
  if (r.outcome === 'same') return de ? `Keine Reaktion (gleiches Halogen); die Lösung ist ${water}.` : `No reaction (same halogen); the solution is ${water}.`;
  if (r.outcome === 'none') {
    const base = de ? `Keine Reaktion: Die Farbe bleibt die des ${name(halogen)}wassers (${water}).` : `No reaction: the colour stays that of the ${name(halogen)} water (${water}).`;
    return heptane ? `${base} ${de ? `Heptanphase: ${hep}.` : `Heptane layer: ${hep}.`}` : base;
  }
  const base = de ? `Die Lösung färbt sich ${water}: Es entsteht ${name(r.free)}.` : `The solution turns ${water}: ${name(r.free)} forms.`;
  return heptane ? `${base} ${de ? `Beim Ausschütteln färbt sich die Heptanphase ${hep}.` : `On shaking, the heptane layer turns ${hep}.`}` : base;
}

export function halogenPanelLines(c: PanelContext, halogen: HalogenKey, halide: HalogenKey, r: HalogenResult, heptane: boolean, hideResult: boolean, observed: boolean): PanelLine[] {
  const de = c.lang === 'de';
  const hx = pair(halogen);
  const hy = pair(halide);
  const v = (x: number) => (c.hideValues ? '?' : signedVolt(x, c.lang));
  const out: PanelLine[] = [];
  out.push({
    label: de ? 'Beobachtung' : 'Observation',
    text: observed ? halogenObservation(halogen, r, heptane, c.lang) : de ? 'Abspielen: Halogenwasser zutropfen' + (heptane ? ', dann mit Heptan ausschütteln.' : '.') : 'Play: add the halogen water' + (heptane ? ', then shake with heptane.' : '.'),
    bold: observed,
    hidden: hideResult,
  });
  if (r.outcome === 'same') return out;
  out.push({
    label: de ? 'Vergleich in der Reihe' : 'Comparison in the series',
    text: de
      ? `E°(${hx.couple}) = ${v(hx.E0)} ${r.outcome === 'reacts' ? '>' : '<'} E°(${hy.couple}) = ${v(hy.E0)}`
      : `E°(${hx.couple}) = ${v(hx.E0)} ${r.outcome === 'reacts' ? '>' : '<'} E°(${hy.couple}) = ${v(hy.E0)}`,
    hidden: hideResult,
  });
  out.push({ text: `ΔE° = ${c.hideValues ? '?' : plainVolt(r.dE0, c.lang)}`, bold: true, hidden: hideResult });
  if (r.prediction) out.push(...equationLines(c, r.prediction.reaction, r.dE0, hideResult)); else {
    const hal = halogenOption(halogen);
    out.push({
      text: de ? `${hal.formula} ist ein schwächeres Oxidationsmittel als ${pairForms(hy).ox}; es kann ${pairForms(hy).red} nicht oxidieren.` : `${hal.formula} is a weaker oxidising agent than ${pairForms(hy).ox}; it cannot oxidise ${pairForms(hy).red}.`,
      color: c.theme.muted,
      hidden: hideResult,
    });
  }
  if (heptane) {
    out.push({
      text: de ? 'Heptan löst die Halogene viel besser als Wasser und mischt sich nicht mit Wasser – die Farbe zeigt, welches Halogen frei vorliegt.' : 'Heptane dissolves the halogens much better than water and does not mix with it – the colour shows which halogen is free.',
      color: c.theme.muted,
    });
  }
  return out;
}

/** Rückmeldung zur Vorhersage (nach dem Versuch). */
export function predictionFeedback(pred: 'yes' | 'no', reacts: boolean, lang: Lang): { text: string; right: boolean } {
  const de = lang === 'de';
  const right = (pred === 'yes') === reacts;
  if (right) return { right, text: de ? 'Vorhersage richtig.' : 'Prediction correct.' };
  return {
    right,
    text: reacts
      ? de
        ? 'Nicht ganz: Es reagiert. Die oxidierte Form oben links reagiert mit der reduzierten Form unten rechts.'
        : 'Not quite: it reacts. The oxidised form upper left reacts with the reduced form lower right.'
      : de
        ? 'Nicht ganz: Es reagiert nicht. Das Oxidationsmittel steht in der Reihe tiefer als das Paar des Reduktionsmittels.'
        : 'Not quite: no reaction. The oxidising agent is lower in the series than the couple of the reducing agent.',
  };
}
