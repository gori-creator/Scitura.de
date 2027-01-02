/**
 * Rechenwege als Textzeilen für die Karten: Messung in Lösung, Auswertung mit
 * Extrapolation, Mischversuch, Verbrennung und Energievergleich. Zahlen mit
 * Dezimalkomma (DE) über `formatNumber`; Formelzeichen in `subText`-Schreibweise
 * (Δ_{r}H, C_K).
 */
import { equationText, formulaText, type ChemTheme, type ExtrapolationResult } from '../../../sim-core/chem';
import {
  BOMB_C,
  C_WATER,
  combustionEnthalpy,
  equationOf,
  fuelMolarMass,
  heatingValue,
  solidMolarMass,
  type Batch,
  type BurnInput,
  type BurnResult,
  type Evaluation,
  type MixingInput,
  type MixingResult,
  type Reaction,
  type SolutionInput,
  type Vessel,
} from './model';
import { fixed, sig, tr, type Lang, type Step } from './util';

export interface PanelContext {
  theme: ChemTheme;
  lang: Lang;
  advanced: boolean;
}

/** kJ/mol mit Vorzeichen und einer Nachkommastelle. */
export function kjmol(v: number, lang: Lang): string {
  return `${fixed(v, 1, lang, true)} kJ/mol`;
}

/** Abweichung in Prozent (Betrag des Messwerts gegen Tabellenwert). */
export function deviationText(dev: number, lang: Lang): string {
  const pct = dev * 100;
  if (Math.abs(pct) < 0.5) return lang === 'de' ? 'stimmt mit dem Tabellenwert überein' : 'agrees with the table value';
  const amount = `${fixed(Math.abs(pct), 0, lang)} %`;
  return lang === 'de' ? (pct < 0 ? `${amount} kleiner (Betrag) als der Tabellenwert` : `${amount} größer (Betrag) als der Tabellenwert`) : pct < 0 ? `${amount} smaller (magnitude) than the table value` : `${amount} larger (magnitude) than the table value`;
}

/** Stoffmenge des begrenzenden Stoffs als Rechnung. */
export function amountLine(r: Reaction, x: SolutionInput, b: Batch, lang: Lang): string {
  const n = sig(b.n, lang, 3);
  switch (r.kind) {
    case 'mix':
      return `n = c · V = ${fixed(x.c, 2, lang)} mol/L · ${fixed(x.V / 1000, 3, lang)} L = ${n} mol`;
    case 'solid':
      return `n(${formulaText(r.solid ?? '')}) = m/M = ${fixed(x.ms, 2, lang)} g / ${fixed(solidMolarMass(r), 2, lang)} g/mol = ${n} mol`;
    case 'excess':
      // Zink begrenzt, wenn es nicht für alle Kupfer-Ionen reicht
      if (b.limiting.de === 'Zink') return `n(Zn) = m/M = ${fixed(x.ms, 2, lang)} g / ${fixed(solidMolarMass(r), 2, lang)} g/mol = ${n} mol`;
      return `n(Cu²⁺) = c · V = ${fixed(x.c, 2, lang)} mol/L · ${fixed(x.V / 1000, 3, lang)} L = ${n} mol`;
    case 'metal':
      // Säure begrenzt: 2 H⁺ je Mg
      if (b.limiting.de === 'Säure') return `n = n(H⁺)/2 = ${fixed(x.c, 2, lang)} mol/L · ${fixed(x.V / 1000, 3, lang)} L / 2 = ${n} mol`;
      return `n(Mg) = m/M = ${fixed(x.ms, 3, lang)} g / ${fixed(solidMolarMass(r), 2, lang)} g/mol = ${n} mol`;
  }
}

/** Masse der Lösung als Rechnung. */
export function massLine(r: Reaction, x: SolutionInput, b: Batch, lang: Lang): string {
  const de = lang === 'de';
  if (r.kind === 'mix') return de ? `m(Lösung) = ${fixed(x.V, 0, lang)} g + ${fixed(x.V, 0, lang)} g = ${fixed(b.mass, 0, lang)} g` : `m(solution) = ${fixed(x.V, 0, lang)} g + ${fixed(x.V, 0, lang)} g = ${fixed(b.mass, 0, lang)} g`;
  if (r.kind === 'solid') return de ? `m(Lösung) = ${fixed(x.mw, 0, lang)} g Wasser + ${fixed(x.ms, 2, lang)} g = ${fixed(b.mass, 1, lang)} g` : `m(solution) = ${fixed(x.mw, 0, lang)} g water + ${fixed(x.ms, 2, lang)} g = ${fixed(b.mass, 1, lang)} g`;
  return de ? `m(Lösung) = ${fixed(b.mass, 0, lang)} g (Metall nicht mitgerechnet)` : `m(solution) = ${fixed(b.mass, 0, lang)} g (metal not counted)`;
}

/** Q = (m·c + C_K)·ΔT als Rechnung. */
export function heatLine(mass: number, CK: number, dT: number, Q: number, lang: Lang): string {
  const ck = CK > 0 ? ` + ${fixed(CK, 0, lang)} J/K` : '';
  return `Q = (${fixed(mass, mass % 1 ? 1 : 0, lang)} g · ${fixed(C_WATER, 2, lang)} J/(g·K)${ck}) · ${fixed(dT, 2, lang, true)} K = ${fixed(Q, 2, lang, true)} kJ`;
}

/** Zeilen der Ansicht „Versuch“. */
export function runSteps(
  c: PanelContext,
  o: { reaction: Reaction; input: SolutionInput; batch: Batch; vessel: Vessel; useCK: boolean; phase: 'before' | 'running' | 'done'; ev: Evaluation | null; T0: number; Text: number; hide: boolean },
): Step[] {
  const { lang } = c;
  const de = lang === 'de';
  const t = c.theme;
  const r = o.reaction;
  const eq = equationText(equationOf(r.equation), { state: true });
  const steps: Step[] = [{ head: de ? 'Vorgang' : 'Process', text: eq }];
  steps.push({ head: de ? 'Stoffmenge (begrenzend)' : 'Amount (limiting)', text: amountLine(r, o.input, o.batch, lang) });
  if (c.advanced && o.batch.excess !== null) steps.push({ text: de ? `Begrenzend: ${tr(o.batch.limiting, lang)}` : `Limiting: ${tr(o.batch.limiting, lang)}`, color: t.muted });
  steps.push({ head: de ? 'Masse im Kalorimeter' : 'Mass in the calorimeter', text: massLine(r, o.input, o.batch, lang) });
  if (o.phase === 'before') {
    steps.push({ head: de ? 'Messung' : 'Measurement', text: de ? `Vorperiode: ϑ₀ = ${fixed(o.T0, 1, lang)} °C. Nach 2 min wird zugegeben.` : `Fore period: ϑ₀ = ${fixed(o.T0, 1, lang)} °C. The addition follows after 2 min.` });
    return steps;
  }
  const extreme = o.ev ? o.ev.dT >= 0 : true;
  steps.push({
    head: de ? 'Temperaturänderung (abgelesen)' : 'Temperature change (read off)',
    text: `ΔT = ϑ_${extreme ? 'max' : 'min'} − ϑ₀ = ${fixed(o.Text, 1, lang)} °C − ${fixed(o.T0, 1, lang)} °C = ${fixed(o.Text - o.T0, 1, lang, true)} K`,
    hidden: o.hide,
  });
  if (o.Text > 100) steps.push({ text: de ? 'In Wirklichkeit würde die Lösung sieden; das Modell rechnet ohne Sieden weiter.' : 'In reality the solution would boil; the model carries on without boiling.', color: t.muted, hidden: o.hide });
  if (!o.ev) return steps;
  const CK = o.useCK ? o.vessel.CK : 0;
  steps.push({ head: de ? `Wärme an Lösung${CK ? ' und Kalorimeter' : ''}` : `Heat to the solution${CK ? ' and calorimeter' : ''}`, text: heatLine(o.batch.mass, CK, o.ev.dT, o.ev.Q, lang), hidden: o.hide });
  steps.push({ head: de ? 'Molare Reaktionsenthalpie' : 'Molar enthalpy of reaction', text: `Δ_{r}H = −Q/n = ${kjmol(o.ev.dH, lang)}`, strong: true, color: o.ev.dH < 0 ? t.series[1] : t.series[0], hidden: o.hide });
  steps.push({
    text: o.ev.ref < 0 ? (de ? 'exotherm: Das System gibt Wärme an das Wasser ab.' : 'exothermic: the system releases heat to the water.') : de ? 'endotherm: Das System nimmt Wärme aus dem Wasser auf.' : 'endothermic: the system takes heat from the water.',
    color: t.muted,
    hidden: o.hide,
  });
  if (o.phase === 'done') steps.push({ head: de ? 'Tabellenwert' : 'Table value', text: `Δ_{r}H° = ${kjmol(o.ev.ref, lang)} – ${deviationText(o.ev.deviation, lang)}`, hidden: o.hide });
  if (!o.useCK && o.phase === 'done') steps.push({ text: de ? `Ohne C_K (${fixed(o.vessel.CK, 0, lang)} J/K) fehlt die Wärme, die das Gefäß aufnimmt.` : `Without C_K (${fixed(o.vessel.CK, 0, lang)} J/K) the heat absorbed by the vessel is missing.`, color: t.muted });
  return steps;
}

/** Zeilen der Ansicht „Auswertung“: abgelesen gegen extrapoliert. */
export function evalSteps(c: PanelContext, o: { reaction: Reaction; batch: Batch; vessel: Vessel; fit: ExtrapolationResult | null; read: Evaluation | null; extr: Evaluation | null; postStart: number; hide: boolean }): Step[] {
  const { lang, theme: t } = c;
  const de = lang === 'de';
  if (!o.fit || !o.read || !o.extr) return [{ text: de ? 'Erst die ganze Messung aufnehmen (Abspielen), dann auswerten.' : 'First record the whole measurement (play), then evaluate.' }];
  const f = o.fit;
  const perMin = (b: number) => `${fixed(b * 60, 3, lang, true)} K/min`;
  return [
    { head: de ? 'Vorperiode (Gerade bis zur Zugabe)' : 'Fore period (line up to the addition)', text: de ? `Steigung ${perMin(f.pre.b)}, bei der Zugabe ${fixed(f.before, 2, lang)} °C` : `slope ${perMin(f.pre.b)}, at the addition ${fixed(f.before, 2, lang)} °C` },
    { head: de ? `Nachperiode (ab ${fixed(o.postStart / 60, 1, lang)} min)` : `After period (from ${fixed(o.postStart / 60, 1, lang)} min)`, text: de ? `Steigung ${perMin(f.post.b)}, zurückgerechnet ${fixed(f.after, 2, lang)} °C` : `slope ${perMin(f.post.b)}, extrapolated back ${fixed(f.after, 2, lang)} °C` },
    { head: de ? 'Abgelesen' : 'Read off', text: `ΔT = ${fixed(f.read, 2, lang, true)} K → Δ_{r}H = ${kjmol(o.read.dH, lang)}`, color: t.series[1], hidden: o.hide },
    { head: de ? 'Extrapoliert' : 'Extrapolated', text: `ΔT = ${fixed(f.dT, 2, lang, true)} K → Δ_{r}H = ${kjmol(o.extr.dH, lang)}`, color: t.series[3], strong: true, hidden: o.hide },
    { head: de ? 'Tabellenwert' : 'Table value', text: `Δ_{r}H° = ${kjmol(o.extr.ref, lang)}` },
    {
      text:
        Math.abs(f.dT) > Math.abs(f.read) + 0.02
          ? de
            ? 'Während der Reaktion geht schon Wärme verloren. Die Extrapolation rechnet diesen Verlust heraus.'
            : 'Heat is already lost while the reaction runs. The extrapolation removes this loss.'
          : Math.abs(f.dT) < Math.abs(f.read) - 0.02
            ? de
              ? 'Die Nachperiode beginnt zu früh: Die Reaktion läuft noch, die Gerade ist zu steil. Später beginnen lassen.'
              : 'The after period starts too early: the reaction is still running and the line is too steep. Start it later.'
            : de
            ? 'Kaum Wärmeverlust: Abgelesenes und extrapoliertes ΔT sind fast gleich.'
            : 'Hardly any heat loss: read-off and extrapolated ΔT are almost equal.',
      color: t.muted,
    },
  ];
}

/** Zeilen der Ansicht „Kalorimeterkonstante“. */
export function mixSteps(c: PanelContext, o: { input: MixingInput; result: MixingResult; vessel: Vessel; done: boolean; hide: boolean }): Step[] {
  const { lang, theme: t } = c;
  const de = lang === 'de';
  const x = o.input;
  const r = o.result;
  const steps: Step[] = [
    { head: de ? 'Warmes Wasser' : 'Warm water', text: `m₁ = ${fixed(x.m1, 0, lang)} g, ϑ₁ = ${fixed(x.T1, 1, lang)} °C`, color: t.series[1] },
    { head: de ? 'Kaltes Wasser im Kalorimeter' : 'Cold water in the calorimeter', text: `m₂ = ${fixed(x.m2, 0, lang)} g, ϑ₂ = ${fixed(x.T2, 1, lang)} °C`, color: t.series[0] },
    { head: de ? 'Ohne Kalorimeter erwartet' : 'Expected without calorimeter', text: `ϑ_M = (m₁ϑ₁ + m₂ϑ₂)/(m₁ + m₂) = ${fixed(r.ideal, 2, lang)} °C` },
  ];
  if (!o.done) {
    steps.push({ text: de ? 'Abspielen: Das warme Wasser wird in das Kalorimeter gegossen.' : 'Play: the warm water is poured into the calorimeter.', color: t.muted });
    return steps;
  }
  steps.push({ head: de ? 'Gemessen' : 'Measured', text: `ϑ_M = ${fixed(r.measured, 1, lang)} °C`, strong: true });
  steps.push({ head: de ? 'Wärmebilanz' : 'Heat balance', text: de ? `abgegeben ${fixed(r.released, 0, lang)} J, vom kalten Wasser aufgenommen ${fixed(r.absorbed, 0, lang)} J` : `released ${fixed(r.released, 0, lang)} J, absorbed by the cold water ${fixed(r.absorbed, 0, lang)} J`, hidden: o.hide });
  steps.push({ head: de ? 'Kalorimeterkonstante' : 'Calorimeter constant', text: `C_K = m₁·c·(ϑ₁ − ϑ_M)/(ϑ_M − ϑ₂) − m₂·c = ${fixed(r.CK, 1, lang)} J/K`, strong: true, color: t.series[3], hidden: o.hide });
  if (c.advanced) steps.push({ text: de ? `Modellwert des Gefäßes: ${fixed(o.vessel.CK, 0, lang)} J/K. Schon 0,1 K Ablesefehler bei ϑ_M ändern C_K um etwa ${fixed(sensitivity(x, r), 0, lang)} J/K.` : `Model value of the vessel: ${fixed(o.vessel.CK, 0, lang)} J/K. A reading error of just 0.1 K in ϑ_M changes C_K by about ${fixed(sensitivity(x, r), 0, lang)} J/K.`, color: t.muted });
  return steps;
}

/** Änderung von C_K, wenn ϑ_M um 0,1 K falsch abgelesen wird (J/K). */
export function sensitivity(x: MixingInput, r: MixingResult): number {
  const ck = (Tm: number) => (x.m1 * C_WATER * (x.T1 - Tm)) / (Tm - x.T2) - x.m2 * C_WATER;
  return Math.abs(ck(r.measured + 0.1) - r.CK);
}

/** Zeilen der Ansicht „Verbrennung“. */
export function burnSteps(c: PanelContext, o: { input: BurnInput; result: BurnResult; done: boolean; hide: boolean }): Step[] {
  const { lang, theme: t } = c;
  const de = lang === 'de';
  const f = o.input.fuel;
  const r = o.result;
  const bomb = o.input.setup === 'bomb';
  const steps: Step[] = [
    { head: de ? 'Verbrennung' : 'Combustion', text: equationText(equationOf(f.equation), { state: true }) },
    { head: de ? 'Verbrannte Stoffmenge' : 'Amount burnt', text: `n = m/M = ${fixed(o.input.mb, 2, lang)} g / ${fixed(fuelMolarMass(f), 2, lang)} g/mol = ${sig(r.n, lang, 3)} mol` },
  ];
  if (!o.done) {
    steps.push({ text: bomb ? (de ? 'Abspielen: Die Probe wird gezündet.' : 'Play: the sample is ignited.') : de ? 'Abspielen: Der Brenner brennt, bis die eingestellte Masse verbrannt ist.' : 'Play: the burner burns until the set mass is used up.', color: t.muted });
    return steps;
  }
  steps.push({ head: de ? 'Temperaturänderung' : 'Temperature change', text: `ΔT = ${fixed(r.dTread, bomb ? 3 : 1, lang, true)} K` });
  steps.push({
    head: de ? 'Aufgenommene Wärme' : 'Heat absorbed',
    text: bomb ? `Q = C · ΔT = ${fixed(BOMB_C, 1, lang)} kJ/K · ${fixed(r.dTread, 3, lang)} K = ${fixed(r.Qmeasured, 2, lang)} kJ` : `Q = m · c · ΔT = ${fixed(o.input.mw, 0, lang)} g · ${fixed(C_WATER, 2, lang)} J/(g·K) · ${fixed(r.dTread, 1, lang)} K = ${fixed(r.Qmeasured, 2, lang)} kJ`,
    hidden: o.hide,
  });
  steps.push({ head: de ? 'Gemessene Verbrennungsenthalpie' : 'Measured enthalpy of combustion', text: `Δ_{c}H = −Q/n = ${kjmol(r.dHmeasured, lang)}`, strong: true, color: t.series[1], hidden: o.hide });
  steps.push({ head: de ? 'Brennwert (gemessen)' : 'Energy value (measured)', text: `${fixed(r.valueMeasured, 1, lang)} kJ/g`, hidden: o.hide });
  steps.push({ head: de ? 'Tabellenwert' : 'Table value', text: `Δ_{c}H° = ${kjmol(combustionEnthalpy(f), lang)} (${fixed(heatingValue(f), 2, lang)} kJ/g)` });
  if (!bomb)
    steps.push({
      head: de ? 'Wirkungsgrad' : 'Efficiency',
      text: de ? `η = Q / (|Δ_{c}H°| · n) = ${fixed(r.etaMeasured * 100, 0, lang)} % – der Rest erwärmt Luft, Dose und Stativ.` : `η = Q / (|Δ_{c}H°| · n) = ${fixed(r.etaMeasured * 100, 0, lang)} % – the rest heats the air, can and stand.`,
      color: t.series[3],
      hidden: o.hide,
    });
  else steps.push({ text: de ? 'In der geschlossenen Bombe geht fast keine Wärme verloren.' : 'Hardly any heat escapes from the closed bomb.', color: t.muted });
  return steps;
}

/** Zeilen der Ansicht „Energie“ für einen gewählten Vorgang. */
export function energySteps(c: PanelContext, o: { name: string; equation: string; divide: number; perMol: number; perGram: number | null; use?: string; hide: boolean }): Step[] {
  const { lang, theme: t } = c;
  const de = lang === 'de';
  const exo = o.perMol < 0;
  const steps: Step[] = [
    { head: o.name, text: equationText(equationOf(o.equation), { state: true }) + (o.divide > 1 ? (de ? `  (÷ ${o.divide})` : `  (÷ ${o.divide})`) : '') },
    { head: de ? 'Reaktionsenthalpie' : 'Enthalpy of reaction', text: `Δ_{r}H° = ${kjmol(o.perMol, lang)}${o.perGram !== null ? ` = ${fixed(o.perGram, 2, lang, true)} kJ/g` : ''}`, strong: true, color: exo ? t.series[1] : t.series[0], hidden: o.hide },
    {
      text: exo
        ? de
          ? 'Exotherm: Die Produkte liegen energetisch tiefer. Das System gibt Wärme an die Umgebung ab – die Umgebung wird warm, Δ_{r}H < 0.'
          : 'Exothermic: the products lie lower in energy. The system releases heat to the surroundings – the surroundings get warm, Δ_{r}H < 0.'
        : de
          ? 'Endotherm: Die Produkte liegen energetisch höher. Das System nimmt Wärme aus der Umgebung auf – die Umgebung kühlt ab, Δ_{r}H > 0.'
          : 'Endothermic: the products lie higher in energy. The system takes heat from the surroundings – the surroundings cool down, Δ_{r}H > 0.',
      color: t.muted,
    },
  ];
  if (o.use) steps.push({ head: de ? 'Anwendung' : 'Application', text: o.use });
  if (!exo) steps.push({ text: de ? 'Der Vorgang läuft trotzdem von selbst ab – warum, zeigt die Entropie.' : 'The process still runs by itself – entropy explains why.', color: t.muted });
  return steps;
}
