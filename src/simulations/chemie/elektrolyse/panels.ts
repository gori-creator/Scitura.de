/**
 * Texte der Seitenfelder: Teil- und Gesamtgleichungen, Rechenwege für die
 * Zersetzungsspannung, Bilanzen. Alles als Zeilen für `drawLinesCard`.
 */
import { formatNumber } from '../../../sim-core';
import { formatSci, type ChemTheme } from '../../../sim-core/chem';
import {
  gasRatio,
  gasVolumeMl,
  MOLAR_MASS,
  productMoles,
  type DecompositionFit,
  type ElectrodeReaction,
  type ElectrolysisResult,
  type Electrolyte,
  type RawCopper,
  type RefineState,
} from './model';
import { plainVolt, signedVolt, type Lang, type PanelLine } from './util';

export interface PanelContext {
  theme: ChemTheme;
  lang: Lang;
  advanced: boolean;
}

const num = (v: number, lang: Lang, d: number) => formatNumber(v, lang, { decimals: d, fixed: true });

/* ------------------------------------------------------------------ */
/* Gesamtgleichung aus zwei Teilgleichungen                            */
/* ------------------------------------------------------------------ */

type Species = Map<string, number>;

/** Teilgleichung als Stoffbilanz (Produkte positiv, Edukte negativ; Elektronen weggelassen). */
function halfBalance(r: ElectrodeReaction, pH: number): Species {
  const m: Species = new Map();
  const add = (s: string, n: number) => m.set(s, (m.get(s) ?? 0) + n);
  if (r.side === 'cathode') {
    if (r.key === 'metal') {
      add(r.equation.split(' + ')[0]!, -1);
      add(r.product, 1);
    } else if (pH < 7) {
      add('H⁺', -2);
      add('H₂', 1);
    } else {
      add('H₂O', -2);
      add('H₂', 1);
      add('OH⁻', 2);
    }
  } else if (r.key === 'halogen') {
    const ion = r.equation.split(' ')[1]!;
    add(ion, -2);
    add(r.product, 1);
  } else if (r.key === 'o2') {
    if (pH > 7) {
      add('OH⁻', -4);
      add('O₂', 1);
      add('H₂O', 2);
    } else {
      add('H₂O', -2);
      add('O₂', 1);
      add('H⁺', 4);
    }
  } else {
    // Auflösung der Anode: Das Anodenmetall ist ein anderer Stoff als der Belag
    add('Cu (Anode)', -1);
    add(r.product, 1);
  }
  return m;
}

/** Gesamtgleichung der Elektrolyse als Text, z. B. „Cu²⁺ + 2 Cl⁻ → Cu + Cl₂“. */
export function overallEquation(cath: ElectrodeReaction, an: ElectrodeReaction, pH: number, lang: Lang = 'de'): string {
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const lcm = (cath.z * an.z) / gcd(cath.z, an.z);
  const net: Species = new Map();
  for (const [r, k] of [[cath, lcm / cath.z], [an, lcm / an.z]] as const) for (const [s, n] of halfBalance(r, pH)) net.set(s, (net.get(s) ?? 0) + n * k);
  // H⁺ und OH⁻ auf derselben Seite bilden Wasser
  const h = net.get('H⁺') ?? 0;
  const oh = net.get('OH⁻') ?? 0;
  if (h * oh > 0) {
    const k = Math.sign(h) * Math.min(Math.abs(h), Math.abs(oh));
    net.set('H⁺', h - k);
    net.set('OH⁻', oh - k);
    net.set('H₂O', (net.get('H₂O') ?? 0) + k);
  }
  // Kupferanode → Kupferkathode: Kupfer wandert nur
  if ((net.get('Cu (Anode)') ?? 0) < 0 && (net.get('Cu²⁺') ?? 0) === 0) {
    return lang === 'de' ? 'Cu (Anode) → Cu (Kathode)' : 'Cu (anode) → Cu (cathode)';
  }
  const entries = [...net.entries()].filter(([, n]) => Math.abs(n) > 1e-9);
  const div = entries.reduce((d, [, n]) => gcd(d, Math.abs(Math.round(n))), 0) || 1;
  const term = ([s, n]: [string, number]) => {
    const c = Math.abs(Math.round(n)) / div;
    return `${c === 1 ? '' : `${c} `}${s}`;
  };
  const left = entries.filter(([, n]) => n < 0).map(term);
  const right = entries.filter(([, n]) => n > 0).map(term);
  return `${left.join(' + ')} → ${right.join(' + ')}`;
}

/* ------------------------------------------------------------------ */
/* Versuch                                                             */
/* ------------------------------------------------------------------ */

export interface RunState {
  U: number;
  I: number;
  /** Geflossene Ladung in C. */
  Q: number;
  /** Elektrolyse läuft (Strom > 0). */
  running: boolean;
  /** Netzgerät abgeklemmt, Voltmeter misst die Gegenspannung. */
  disconnected: boolean;
}

/** Beobachtung an einer Elektrode in Alltagssprache. */
export function observation(r: ElectrodeReaction, lang: Lang): string {
  const de = lang === 'de';
  switch (r.product) {
    case 'Cu':
      return de ? 'roter Kupferbelag' : 'red copper coating';
    case 'Zn':
      return de ? 'graue, nadelige Zinkkristalle' : 'grey needle-like zinc crystals';
    case 'H₂':
      return de ? 'farblose Gasbläschen (Wasserstoff)' : 'colourless gas bubbles (hydrogen)';
    case 'O₂':
      return de ? 'farblose Gasbläschen (Sauerstoff)' : 'colourless gas bubbles (oxygen)';
    case 'Cl₂':
      return de ? 'Bläschen, gelbgrünes Gas, stechender Geruch (Chlor)' : 'bubbles, yellow-green gas, pungent smell (chlorine)';
    case 'Br₂':
      return de ? 'orangebraune Schlieren (Brom)' : 'orange-brown streaks (bromine)';
    case 'I₂':
      return de ? 'braune Schlieren (Iod)' : 'brown streaks (iodine)';
    default:
      return de ? 'die Elektrode löst sich langsam auf' : 'the electrode slowly dissolves';
  }
}

export function experimentLines(pc: PanelContext, e: Electrolyte, res: ElectrolysisResult, pH: number, st: RunState, hideProducts: boolean, hideValues: boolean): PanelLine[] {
  const { lang } = pc;
  const de = lang === 'de';
  const lines: PanelLine[] = [];
  if (st.disconnected) {
    lines.push({ label: de ? 'Netzgerät abgeklemmt' : 'Power supply disconnected', text: de ? 'Die entstandenen Stoffe bilden eine galvanische Zelle; das Voltmeter misst ihre Spannung (Gegenspannung).' : 'The products form a galvanic cell; the voltmeter measures its voltage (back voltage).' });
    lines.push({ text: `U = ${plainVolt(res.Urev, lang)}`, bold: true, hidden: hideValues || st.Q <= 0 });
    if (st.Q <= 0) lines.push({ text: de ? 'Noch nichts entstanden: keine Spannung.' : 'Nothing formed yet: no voltage.' });
    return lines;
  }
  const flowing = st.I > 1e-6;
  if (!flowing) {
    lines.push({
      label: de ? 'Kein Strom' : 'No current',
      text: e.key === 'water'
        ? de
          ? 'Reines Wasser enthält fast keine Ionen und leitet praktisch nicht.'
          : 'Pure water contains almost no ions and hardly conducts.'
        : de
          ? `Unter der Zersetzungsspannung${hideValues ? '' : ` (etwa ${plainVolt(res.Uz, lang, 1)})`} fließt kaum Strom, es entsteht nichts.`
          : `Below the decomposition voltage${hideValues ? '' : ` (about ${plainVolt(res.Uz, lang, 1)})`} hardly any current flows; nothing forms.`,
    });
  }
  lines.push({ label: de ? 'Minuspol (Kathode): Reduktion' : 'Negative pole (cathode): reduction', text: `${res.atCathode.equation}${res.alsoCathode ? ` (${de ? 'auch' : 'also'} ${res.alsoCathode.product})` : ''}`, hidden: hideProducts });
  lines.push({ label: de ? 'Pluspol (Anode): Oxidation' : 'Positive pole (anode): oxidation', text: `${res.atAnode.equation}${res.alsoAnode ? ` (${de ? 'auch' : 'also'} ${res.alsoAnode.product})` : ''}`, hidden: hideProducts });
  lines.push({ label: de ? 'Gesamt' : 'Overall', text: overallEquation(res.atCathode, res.atAnode, pH, lang), bold: true, hidden: hideProducts });
  if (flowing || st.Q > 0) {
    lines.push({
      label: de ? 'Beobachtung' : 'Observation',
      text: de
        ? `Minuspol: ${observation(res.atCathode, lang)}; Pluspol: ${observation(res.atAnode, lang)}.`
        : `Negative pole: ${observation(res.atCathode, lang)}; positive pole: ${observation(res.atAnode, lang)}.`,
      hidden: hideProducts,
    });
  }
  if (res.alsoAnode || res.alsoCathode) {
    lines.push({
      text: de
        ? `Zwei Reaktionen liegen dicht beieinander (unter 0,1 V): Es entsteht überwiegend ${res.alsoAnode ? res.atAnode.product : res.atCathode.product}, daneben ${(res.alsoAnode ?? res.alsoCathode)!.product}.`
        : `Two reactions are close together (less than 0.1 V): mainly ${res.alsoAnode ? res.atAnode.product : res.atCathode.product} forms, with some ${(res.alsoAnode ?? res.alsoCathode)!.product}.`,
      color: pc.theme.muted,
      hidden: hideProducts,
    });
  }
  if (st.Q > 0) {
    const nC = productMoles(res.atCathode, st.Q);
    const nA = productMoles(res.atAnode, st.Q);
    const amount = (r: ElectrodeReaction, n: number) => {
      if (r.gas === 'H2' || r.gas === 'O2' || r.gas === 'Cl2') return `${num(gasVolumeMl(n), lang, 1)} mL ${r.product}`;
      const M = MOLAR_MASS[r.product];
      return M ? `${num(n * M * 1000, lang, 0)} mg ${r.product}` : `${formatSci(n, lang, 2)} mol ${r.product}`;
    };
    lines.push({
      label: de ? `Bisher (Ladung ${num(st.Q, lang, 0)} C)` : `So far (charge ${num(st.Q, lang, 0)} C)`,
      text: `${amount(res.atCathode, nC)} · ${amount(res.atAnode, nA)}`,
      hidden: hideProducts || hideValues,
    });
  }
  if (pc.advanced) {
    lines.push({
      label: de ? 'Zersetzungsspannung (beim aktuellen Strom)' : 'Decomposition voltage (at the present current)',
      text: `U_Z = ${plainVolt(res.Urev, lang)} + η = ${plainVolt(res.Uz, lang)}`,
      hidden: hideValues || hideProducts,
    });
  }
  lines.push({
    text: de ? 'Anode = Oxidation, auch hier; bei der Elektrolyse ist sie der Pluspol (in der galvanischen Zelle der Minuspol).' : 'Anode = oxidation here too; in electrolysis it is the positive pole (in a galvanic cell the negative pole).',
    color: pc.theme.muted,
  });
  return lines;
}

/* ------------------------------------------------------------------ */
/* Wasserzerlegung                                                     */
/* ------------------------------------------------------------------ */

export function waterLines(pc: PanelContext, e: Electrolyte, res: ElectrolysisResult, vH2: number, vO2: number, I: number, hideValues: boolean, hideTask = false): PanelLine[] {
  const { lang } = pc;
  const de = lang === 'de';
  const lines: PanelLine[] = [];
  if (e.key === 'water') {
    lines.push({
      hidden: hideTask,
      label: de ? 'Reines Wasser' : 'Pure water',
      text: de ? 'Kaum Ionen, kaum Strom: Es bilden sich fast keine Gase. Ein Elektrolyt (Na₂SO₄, H₂SO₄) macht das Wasser leitfähig und wird selbst nicht verbraucht.' : 'Hardly any ions, hardly any current: almost no gas forms. An electrolyte (Na₂SO₄, H₂SO₄) makes the water conductive and is not used up itself.',
    });
  }
  lines.push({ label: de ? 'Minuspol (Kathode)' : 'Negative pole (cathode)', text: res.atCathode.equation, hidden: hideTask });
  lines.push({ label: de ? 'Pluspol (Anode)' : 'Positive pole (anode)', text: res.atAnode.equation, hidden: hideTask });
  lines.push({ label: de ? 'Gesamt' : 'Overall', text: '2 H₂O → 2 H₂ + O₂', bold: true, hidden: hideTask });
  const ratio = gasRatio(res.atCathode, res.atAnode);
  lines.push({
    label: de ? 'Volumenverhältnis' : 'Volume ratio',
    text: de
      ? `Für 4 Elektronen entstehen 2 H₂, aber nur 1 O₂: V(H₂) : V(O₂) = ${ratio ?? 2} : 1${vO2 > 0.05 ? ` (gemessen ${num(vH2, lang, 1)} : ${num(vO2, lang, 1)} mL)` : ''}`
      : `4 electrons give 2 H₂ but only 1 O₂: V(H₂) : V(O₂) = ${ratio ?? 2} : 1${vO2 > 0.05 ? ` (measured ${num(vH2, lang, 1)} : ${num(vO2, lang, 1)} mL)` : ''}`,
    hidden: hideValues,
  });
  lines.push({
    hidden: hideTask,
    label: de ? 'Nachweise' : 'Tests',
    text: de ? 'Wasserstoff: Knallgasprobe (Ploppen). Sauerstoff: Glimmspan glüht hell auf.' : 'Hydrogen: squeaky pop test. Oxygen: a glowing splint relights.',
  });
  if (e.key === 'na2so4') {
    lines.push({
      label: de ? 'Indikator' : 'Indicator',
      text: de ? 'Am Minuspol entstehen OH⁻-Ionen (basisch, blau-violett), am Pluspol H⁺-Ionen (sauer, rot).' : 'OH⁻ ions form at the negative pole (alkaline, blue-violet), H⁺ ions at the positive pole (acidic, red).',
    });
  }
  if (pc.advanced) lines.push({ label: de ? 'Zersetzungsspannung' : 'Decomposition voltage', text: `${plainVolt(res.Urev, lang)} + η = ${plainVolt(res.Uz, lang)} (I = ${num(I * 1000, lang, 0)} mA)`, hidden: hideValues });
  return lines;
}

/* ------------------------------------------------------------------ */
/* Zersetzungsspannung                                                 */
/* ------------------------------------------------------------------ */

export function curveLines(pc: PanelContext, res: ElectrolysisResult, pH: number, fit: DecompositionFit | null, hideResult: boolean, hideTask = false): PanelLine[] {
  const { lang } = pc;
  const de = lang === 'de';
  const lines: PanelLine[] = [];
  lines.push({ label: de ? 'Vorgang' : 'Process', text: overallEquation(res.atCathode, res.atAnode, pH, lang) });
  lines.push({
    label: de ? 'Messen' : 'Measure',
    text: de ? 'Spannung schrittweise erhöhen und Messwerte eintragen. Die Gerade durch den steilen Teil schneidet die U-Achse bei der Zersetzungsspannung.' : 'Raise the voltage step by step and record values. The line through the steep part crosses the U axis at the decomposition voltage.',
  });
  if (fit) {
    lines.push({ label: de ? `Ausgleichsgerade (${fit.n} Punkte)` : `Best-fit line (${fit.n} points)`, text: `U_Z ≈ ${plainVolt(fit.Uz, lang)}`, bold: true, hidden: hideResult });
  } else {
    lines.push({ text: de ? 'Noch zu wenige Punkte im steilen Teil (mindestens zwei).' : 'Not enough points in the steep part yet (at least two).', color: pc.theme.muted });
  }
  lines.push({
    label: de ? 'Gegenspannung (ohne Überspannung)' : 'Back voltage (without overpotential)',
    text: `E(${res.atAnode.product}) − E(${res.atCathode.product}) = ${signedVolt(res.atAnode.Erev, lang)} − (${signedVolt(res.atCathode.Erev, lang)}) = ${plainVolt(res.Urev, lang)}`,
    hidden: hideResult,
  });
  lines.push({
    hidden: hideTask,
    text: de
      ? 'Warum mehr? Die Produkte bilden eine galvanische Zelle, die gegen das Netzgerät arbeitet; dazu kommen Überspannung an den Elektroden und der Widerstand der Lösung.'
      : 'Why more? The products form a galvanic cell that works against the power supply; overpotential at the electrodes and the resistance of the solution add to it.',
    color: pc.theme.muted,
  });
  return lines;
}

/* ------------------------------------------------------------------ */
/* Abscheidung                                                         */
/* ------------------------------------------------------------------ */

export function competitionLines(pc: PanelContext, res: ElectrolysisResult, pH: number, withEta: boolean, hide: boolean): PanelLine[] {
  const { lang } = pc;
  const de = lang === 'de';
  const lines: PanelLine[] = [];
  lines.push({
    label: de ? 'Regel' : 'Rule',
    text: de
      ? 'Kathode: Es reagiert, was sich am leichtesten reduzieren lässt (höchstes Abscheidungspotenzial). Anode: was sich am leichtesten oxidieren lässt (tiefstes).'
      : 'Cathode: whatever is most easily reduced reacts (highest deposition potential). Anode: whatever is most easily oxidised (lowest).',
  });
  lines.push({ label: de ? 'Kathode' : 'Cathode', text: `${res.atCathode.equation}${res.alsoCathode ? (de ? ` (daneben ${res.alsoCathode.product})` : ` (with some ${res.alsoCathode.product})`) : ''}`, hidden: hide });
  lines.push({ label: de ? 'Anode' : 'Anode', text: `${res.atAnode.equation}${res.alsoAnode ? (de ? ` (daneben ${res.alsoAnode.product})` : ` (with some ${res.alsoAnode.product})`) : ''}`, hidden: hide });
  lines.push({ label: de ? 'Gesamt' : 'Overall', text: overallEquation(res.atCathode, res.atAnode, pH, lang), bold: true, hidden: hide });
  const U = withEta ? res.Uz : res.Urev;
  lines.push({
    label: de ? 'Zersetzungsspannung' : 'Decomposition voltage',
    text: withEta
      ? `U_Z = ${signedVolt(res.atAnode.Edep, lang)} − (${signedVolt(res.atCathode.Edep, lang)}) = ${plainVolt(U, lang)} (${de ? 'davon Überspannung' : 'overpotential'} ${plainVolt(res.etaSum, lang)})`
      : `U_Z = ${signedVolt(res.atAnode.Erev, lang)} − (${signedVolt(res.atCathode.Erev, lang)}) = ${plainVolt(U, lang)}`,
    hidden: hide,
  });
  return lines;
}

/* ------------------------------------------------------------------ */
/* Raffination                                                         */
/* ------------------------------------------------------------------ */

export function refineLines(pc: PanelContext, raw: RawCopper, st: RefineState, hide: boolean, hideTask = false): PanelLine[] {
  const { lang } = pc;
  const de = lang === 'de';
  const g = (v: number, d = 2) => `${num(v, lang, d)} g`;
  const mg = (v: number) => `${num(v * 1000, lang, 1)} mg`;
  const lines: PanelLine[] = [];
  lines.push({ label: de ? 'Anode (Rohkupfer, Pluspol)' : 'Anode (crude copper, positive pole)', text: de ? 'Cu → Cu²⁺ + 2 e⁻; ebenso Zn, Fe, Ni (unedler)' : 'Cu → Cu²⁺ + 2 e⁻; likewise Zn, Fe, Ni (less noble)', hidden: hideTask });
  lines.push({ label: de ? 'Kathode (Reinkupfer, Minuspol)' : 'Cathode (pure copper, negative pole)', text: de ? 'Cu²⁺ + 2 e⁻ → Cu; Zn²⁺, Fe²⁺, Ni²⁺ bleiben gelöst' : 'Cu²⁺ + 2 e⁻ → Cu; Zn²⁺, Fe²⁺, Ni²⁺ stay dissolved', hidden: hideTask });
  const pct = (v: number) => `${num(v * 100, lang, 1)} %`;
  lines.push({ label: de ? 'Rohkupfer' : 'Crude copper', text: `Zn ${pct(raw.zn)} · Fe ${pct(raw.fe)} · Ni ${pct(raw.ni)} · Ag ${pct(raw.ag)} · Au ${pct(raw.au)}` });
  if (st.Q > 0) {
    lines.push({ label: de ? `Bilanz nach ${num(st.Q / 3600, lang, 1)} Ah` : `Balance after ${num(st.Q / 3600, lang, 1)} Ah`, text: de ? `Anode −${g(st.anodeLoss)}, Kathode +${g(st.cathodeCu)} reines Kupfer` : `anode −${g(st.anodeLoss)}, cathode +${g(st.cathodeCu)} pure copper`, bold: true, hidden: hide });
    lines.push({ text: de ? `Anodenschlamm: Ag ${mg(st.slime.ag)}, Au ${mg(st.slime.au)}` : `Anode slime: Ag ${mg(st.slime.ag)}, Au ${mg(st.slime.au)}`, hidden: hide });
    lines.push({ text: de ? `In Lösung: Zn²⁺ ${formatSci(st.ions.zn, lang, 2)} mol, Fe²⁺ ${formatSci(st.ions.fe, lang, 2)} mol, Ni²⁺ ${formatSci(st.ions.ni, lang, 2)} mol` : `In solution: Zn²⁺ ${formatSci(st.ions.zn, lang, 2)} mol, Fe²⁺ ${formatSci(st.ions.fe, lang, 2)} mol, Ni²⁺ ${formatSci(st.ions.ni, lang, 2)} mol`, hidden: hide });
    if (st.dCu < -1e-9)
      lines.push({
        text: de ? `Cu²⁺ in der Lösung nimmt um ${formatSci(-st.dCu, lang, 2)} mol ab: Die Fremdmetalle verbrauchen Ladung, ihre Ionen ersetzen Cu²⁺. Der Elektrolyt muss erneuert werden.` : `Cu²⁺ in the solution decreases by ${formatSci(-st.dCu, lang, 2)} mol: the impurities use up charge and their ions replace Cu²⁺. The electrolyte has to be renewed.`,
        color: pc.theme.muted,
        hidden: hide,
      });
  } else {
    lines.push({ text: de ? 'Abspielen: Die Anode löst sich, die Kathode wächst.' : 'Play: the anode dissolves, the cathode grows.', color: pc.theme.muted });
  }
  lines.push({ text: de ? 'Kleine Spannung (etwa 0,3 V): Sie reicht, um Kupfer umzulagern, aber nicht, um Zn²⁺, Fe²⁺ oder Ni²⁺ abzuscheiden.' : 'Small voltage (about 0.3 V): enough to move copper, but not to deposit Zn²⁺, Fe²⁺ or Ni²⁺.', hidden: hideTask });
  return lines;
}
