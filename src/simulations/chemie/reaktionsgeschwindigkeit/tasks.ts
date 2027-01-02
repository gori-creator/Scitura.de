/**
 * 14 Aufgabenarten zur Reaktionsgeschwindigkeit: 1–7 Grundniveau, 8–14
 * erhöhtes Niveau. Rechenaufgaben mit wechselnden Zahlen (fester Zufall aus
 * der Aufgabennummer, damit geteilte Links dieselbe Aufgabe zeigen).
 */
import { expCurve, molarVolume, sampleAt, type Localized } from './model';
import { molarMass } from '../../../sim-core/chem';

const L = (de: string, en: string): Localized => ({ de, en });

export const TASK_COUNT = 14;

export interface RgTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Localized;
  options: Localized[] | null;
  answer: number;
  tolerance?: number;
  unit?: string;
  solution: Localized;
}

function rng(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

function shuffled<T>(items: readonly T[], correct: number, rand: () => number): { items: T[]; answer: number } {
  const idx = items.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [idx[i], idx[j]] = [idx[j]!, idx[i]!];
  }
  return { items: idx.map((i) => items[i]!), answer: idx.indexOf(correct) };
}

const pick = <T,>(items: readonly T[], rand: () => number): T => items[Math.floor(rand() * items.length) % items.length]!;

const de = (v: number, d = 0) => v.toFixed(d).replace('.', ',').replace('-', '−');
const en = (v: number, d = 0) => v.toFixed(d).replace('-', '−');
/** Hochgestellte Ziffern für Exponenten */
const sup = (n: number) => String(Math.round(n)).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);
/** Text mit Zahlen in beiden Sprachen */
const T = (deText: (n: (v: number, d?: number) => string) => string, enText: (n: (v: number, d?: number) => string) => string): Localized => ({ de: deText(de), en: enText(en) });

/** Aufgabe Nummer n (nach 14 beginnt die Reihe mit neuen Zahlen von vorn) */
export function makeTask(n: number): RgTask {
  const nn = Math.max(1, Math.round(n));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const rand = rng(nn * 41 + kind);
  const level: 'basic' | 'advanced' = kind <= 7 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized): RgTask => {
    const s = shuffled(opts, correct, rand);
    return { n: nn, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): RgTask => ({ n: nn, kind, level, question, options: null, answer, tolerance, unit, solution });
  switch (kind) {
    case 1: {
      const c = pick([0.5, 1, 1.5, 2], rand);
      const setup = { exp: 'mg' as const, c, T: 20, grain: 'grob' as const, m: 0.05 };
      const curve = expCurve(setup, 120, 240);
      const t1 = pick([10, 20], rand);
      const t2 = t1 + pick([10, 20], rand);
      const v1 = Math.round(sampleAt(curve, t1, (p) => p.x) * 10) / 10;
      const v2 = Math.round(sampleAt(curve, t2, (p) => p.x) * 10) / 10;
      const ans = (v2 - v1) / (t2 - t1);
      return numeric(
        T((f) => `Magnesium reagiert mit Salzsäure. Im Kolbenprober stehen nach ${f(t1)} s ${f(v1, 1)} mL und nach ${f(t2)} s ${f(v2, 1)} mL Wasserstoff. Wie groß ist die mittlere Geschwindigkeit der Gasbildung in diesem Abschnitt (in mL/s)?`, (f) => `Magnesium reacts with hydrochloric acid. The gas syringe shows ${f(v1, 1)} mL of hydrogen after ${f(t1)} s and ${f(v2, 1)} mL after ${f(t2)} s. What is the mean rate of gas formation in this interval (in mL/s)?`),
        ans,
        Math.max(0.02, ans * 0.03),
        'mL/s',
        T((f) => `v = ΔV/Δt = (${f(v2, 1)} − ${f(v1, 1)}) mL / (${f(t2)} − ${f(t1)}) s = ${f(ans, 2)} mL/s.`, (f) => `v = ΔV/Δt = (${f(v2, 1)} − ${f(v1, 1)}) mL / (${f(t2)} − ${f(t1)}) s = ${f(ans, 2)} mL/s.`),
      );
    }
    case 2:
      return choice(
        L('Die Kurve des Gasvolumens wird mit der Zeit immer flacher. Warum?', 'The gas volume curve becomes flatter and flatter over time. Why?'),
        [
          L('Die Edukte werden verbraucht: Es gibt weniger Zusammenstöße je Sekunde.', 'The reactants are used up: there are fewer collisions per second.'),
          L('Die Temperatur sinkt, weil Gas entweicht.', 'The temperature drops because gas escapes.'),
          L('Das entstandene Gas bremst die Teilchen ab.', 'The gas that has formed slows the particles down.'),
          L('Die Aktivierungsenergie steigt während der Reaktion.', 'The activation energy rises during the reaction.'),
        ],
        0,
        L('Mit abnehmender Konzentration bzw. kleiner werdendem Magnesium sinkt die Zahl der Zusammenstöße je Zeit. Die Geschwindigkeit ist am Anfang am größten und nimmt dann ab.', 'As the concentration falls and the magnesium shrinks, there are fewer collisions per unit time. The rate is highest at the start and then decreases.'),
      );
    case 3:
      return choice(
        L('Zwei Versuche mit Magnesium und Salzsäure (Säure im Überschuss): In Versuch B entsteht am Ende doppelt so viel Wasserstoff wie in A. Was wurde in B geändert?', 'Two experiments with magnesium and hydrochloric acid (acid in excess): experiment B finally gives twice as much hydrogen as A. What was changed in B?'),
        [L('doppelte Masse Magnesium', 'twice the mass of magnesium'), L('doppelte Konzentration der Salzsäure', 'twice the concentration of the acid'), L('Temperatur um 20 K höher', 'temperature 20 K higher'), L('Magnesiumpulver statt Band', 'magnesium powder instead of ribbon')],
        0,
        L('Die Menge an Wasserstoff hängt nur vom begrenzenden Stoff ab, hier dem Magnesium. Konzentration, Temperatur und Zerteilungsgrad ändern nur, wie schnell das Endvolumen erreicht wird.', 'The amount of hydrogen depends only on the limiting reactant, here magnesium. Concentration, temperature and particle size only change how fast the final volume is reached.'),
      );
    case 4: {
      const m = pick([0.02, 0.03, 0.04, 0.06, 0.07, 0.08], rand);
      const c = pick([1, 2], rand);
      const n = m / molarMass('Mg');
      const V = n * molarVolume() * 1000;
      return numeric(
        T((f) => `${f(m, 2)} g Magnesium reagieren vollständig mit Salzsäure (c = ${f(c)} mol/L, im Überschuss). Welches Volumen Wasserstoff entsteht bei 20 °C und 1013 hPa (V_m = 24,06 L/mol)? Angabe in mL.`, (f) => `${f(m, 2)} g of magnesium react completely with hydrochloric acid (c = ${f(c)} mol/L, in excess). What volume of hydrogen forms at 20 °C and 1013 hPa (V_m = 24.06 L/mol)? Give it in mL.`),
        V,
        Math.max(0.5, V * 0.02),
        'mL',
        T((f) => `n(Mg) = ${f(m, 2)} g / 24,31 g/mol = ${f(n * 1000, 3)} mmol = n(H₂). V = n · V_m = ${f(V, 1)} mL. Die Konzentration der Säure spielt für das Endvolumen keine Rolle.`, (f) => `n(Mg) = ${f(m, 2)} g / 24.31 g/mol = ${f(n * 1000, 3)} mmol = n(H₂). V = n · V_m = ${f(V, 1)} mL. The acid concentration does not affect the final volume.`),
      );
    }
    case 5: {
      const t0 = pick([80, 120, 160, 240], rand);
      const dT = pick([10, 20, 30], rand);
      const ans = t0 / Math.pow(2, dT / 10);
      return numeric(
        T((f) => `Bei 20 °C dauert eine Reaktion ${f(t0)} s. Nach der RGT-Regel verdoppelt sich die Geschwindigkeit je 10 K. Wie lange dauert sie bei ${f(20 + dT)} °C (in s)?`, (f) => `At 20 °C a reaction takes ${f(t0)} s. By the 10-degree rule the rate doubles for every 10 K. How long does it take at ${f(20 + dT)} °C (in s)?`),
        ans,
        Math.max(0.5, ans * 0.02),
        's',
        T((f) => `${f(dT)} K sind ${f(dT / 10)} ${dT === 10 ? 'Schritt' : 'Schritte'} von 10 K: Geschwindigkeit · 2${sup(dT / 10)} = · ${f(Math.pow(2, dT / 10))}; Zeit ${f(t0)} s / ${f(Math.pow(2, dT / 10))} = ${f(ans, 1)} s.`, (f) => `${f(dT)} K ${dT === 10 ? 'is' : 'are'} ${f(dT / 10)} ${dT === 10 ? 'step' : 'steps'} of 10 K: rate · 2${sup(dT / 10)} = · ${f(Math.pow(2, dT / 10))}; time ${f(t0)} s / ${f(Math.pow(2, dT / 10))} = ${f(ans, 1)} s.`),
      );
    }
    case 6:
      return choice(
        L('Marmorpulver reagiert mit Salzsäure viel schneller als ein Marmorstück gleicher Masse. Warum?', 'Marble powder reacts with hydrochloric acid much faster than a piece of marble of the same mass. Why?'),
        [
          L('Mehr Teilchen liegen an der Oberfläche und können von Säureteilchen getroffen werden.', 'More particles lie at the surface where acid particles can hit them.'),
          L('Im Pulver ist mehr Calciumcarbonat enthalten.', 'The powder contains more calcium carbonate.'),
          L('Das Pulver hat eine höhere Temperatur.', 'The powder has a higher temperature.'),
          L('Pulver senkt die Aktivierungsenergie wie ein Katalysator.', 'Powder lowers the activation energy like a catalyst.'),
        ],
        0,
        L('Nur Teilchen an der Oberfläche des Feststoffs können getroffen werden. Zerkleinern vergrößert die Oberfläche: mehr Zusammenstöße je Sekunde. Die Masse und damit die Endmenge CO₂ bleiben gleich.', 'Only particles at the surface of the solid can be hit. Crushing increases the surface area: more collisions per second. The mass, and so the final amount of CO₂, stays the same.'),
      );
    case 7:
      return choice(
        L('Du willst zeigen, wie die Temperatur die Reaktion von Marmor mit Salzsäure beeinflusst. Welcher Vergleich ist aussagekräftig?', 'You want to show how temperature affects the reaction of marble with hydrochloric acid. Which comparison is meaningful?'),
        [
          L('A: 20 °C, 1 mol/L, Stücke – B: 40 °C, 1 mol/L, Stücke', 'A: 20 °C, 1 mol/L, chips – B: 40 °C, 1 mol/L, chips'),
          L('A: 20 °C, 1 mol/L, Stücke – B: 40 °C, 2 mol/L, Stücke', 'A: 20 °C, 1 mol/L, chips – B: 40 °C, 2 mol/L, chips'),
          L('A: 20 °C, 1 mol/L, Stücke – B: 40 °C, 1 mol/L, Pulver', 'A: 20 °C, 1 mol/L, chips – B: 40 °C, 1 mol/L, powder'),
          L('A: 20 °C, 2 mol/L, Pulver – B: 40 °C, 1 mol/L, Stücke', 'A: 20 °C, 2 mol/L, powder – B: 40 °C, 1 mol/L, chips'),
        ],
        0,
        L('Nur ein Faktor darf sich ändern (Variablenkontrolle). Sonst lässt sich nicht sagen, welcher Faktor die schnellere Reaktion bewirkt hat.', 'Only one factor may change (control of variables). Otherwise you cannot tell which factor caused the faster reaction.'),
      );
    case 8: {
      const x = pick([0.012, 0.018, 0.024, 0.031, 0.036], rand);
      const target = pick(['NO2', 'O2'] as const, rand);
      const ans = target === 'NO2' ? 2 * x : x / 2;
      const f = target === 'NO2' ? 'NO₂' : 'O₂';
      return numeric(
        T((n) => `2 N₂O₅ → 4 NO₂ + O₂. In einem Zeitabschnitt nimmt c(N₂O₅) um ${n(x, 3)} mol/(L·min) ab. Wie schnell nimmt c(${f}) zu (in mol/(L·min))?`, (n) => `2 N₂O₅ → 4 NO₂ + O₂. In an interval c(N₂O₅) falls by ${n(x, 3)} mol/(L·min). How fast does c(${f}) rise (in mol/(L·min))?`),
        ans,
        Math.max(0.0005, ans * 0.02),
        'mol/(L·min)',
        T((n) => `Je 2 mol N₂O₅ entstehen 4 mol NO₂ und 1 mol O₂. Δc(${f})/Δt = ${target === 'NO2' ? '4/2' : '1/2'} · ${n(x, 3)} = ${n(ans, 4)} mol/(L·min). Die Reaktionsgeschwindigkeit (1/ν)·Δc/Δt = ${n(x / 2, 4)} mol/(L·min) ist für alle Stoffe gleich.`, (n) => `For every 2 mol N₂O₅, 4 mol NO₂ and 1 mol O₂ form. Δc(${f})/Δt = ${target === 'NO2' ? '4/2' : '1/2'} · ${n(x, 3)} = ${n(ans, 4)} mol/(L·min). The rate of reaction (1/ν)·Δc/Δt = ${n(x / 2, 4)} mol/(L·min) is the same for all species.`),
      );
    }
    case 9: {
      const order = pick([0, 1, 2], rand);
      const fc = pick([2, 3], rand);
      const fv = Math.pow(fc, order);
      return choice(
        T((n) => `Anfangsgeschwindigkeitsmethode: Wird c(A) auf das ${n(fc)}-Fache erhöht (alles andere gleich), ändert sich v₀ um den Faktor ${n(fv)}. Welche Ordnung hat die Reaktion bezüglich A?`, (n) => `Method of initial rates: when c(A) is multiplied by ${n(fc)} (everything else the same), v₀ changes by a factor of ${n(fv)}. What is the order with respect to A?`),
        [0, 1, 2, 3].map((o) => L(`Ordnung ${o}`, `order ${o}`)),
        order,
        T((n) => `${n(fc)}^a = ${n(fv)} → a = ${n(order)}.`, (n) => `${n(fc)}^a = ${n(fv)} → a = ${n(order)}.`),
      );
    }
    case 10: {
      const cE = pick([0.01, 0.02, 0.04], rand);
      const cO = pick([0.01, 0.02, 0.05], rand);
      const k = pick([5.4, 6.6, 7.2], rand);
      const v0 = k * cE * cO;
      return numeric(
        T((n) => `Esterverseifung: v = k · c(Ester) · c(OH⁻). Gemessen: v₀ = ${n(v0 * 1000, v0 >= 0.01 ? 1 : 2)} · 10⁻³ mol/(L·min) bei c(Ester) = ${n(cE, 2)} mol/L und c(OH⁻) = ${n(cO, 2)} mol/L. Berechne k in L/(mol·min).`, (n) => `Saponification: v = k · c(ester) · c(OH⁻). Measured: v₀ = ${n(v0 * 1000, v0 >= 0.01 ? 1 : 2)} · 10⁻³ mol/(L·min) at c(ester) = ${n(cE, 2)} mol/L and c(OH⁻) = ${n(cO, 2)} mol/L. Calculate k in L/(mol·min).`),
        k,
        k * 0.02,
        'L/(mol·min)',
        T((n) => `k = v₀ / (c(Ester) · c(OH⁻)) = ${n(v0, 6)} / (${n(cE, 2)} · ${n(cO, 2)}) = ${n(k, 1)} L/(mol·min).`, (n) => `k = v₀ / (c(ester) · c(OH⁻)) = ${n(v0, 6)} / (${n(cE, 2)} · ${n(cO, 2)}) = ${n(k, 1)} L/(mol·min).`),
      );
    }
    case 11: {
      const k = pick([0.0372, 0.0231, 0.0693, 0.0139], rand);
      const ans = Math.LN2 / k;
      return numeric(
        T((n) => `Eine Reaktion 1. Ordnung hat k = ${n(k, 4)} min⁻¹. Wie groß ist die Halbwertszeit (in min)?`, (n) => `A first-order reaction has k = ${n(k, 4)} min⁻¹. What is its half-life (in min)?`),
        ans,
        ans * 0.02,
        'min',
        T((n) => `t½ = ln 2 / k = 0,693 / ${n(k, 4)} min⁻¹ = ${n(ans, 1)} min. Bei 1. Ordnung hängt t½ nicht von c₀ ab.`, (n) => `t½ = ln 2 / k = 0.693 / ${n(k, 4)} min⁻¹ = ${n(ans, 1)} min. For first order, t½ does not depend on c₀.`),
      );
    }
    case 12: {
      const c0 = pick([0.8, 1.2, 1.6, 2.4], rand);
      const h = pick([2, 3, 4], rand);
      const th = pick([10, 15, 20], rand);
      const ans = c0 / Math.pow(2, h);
      return numeric(
        T((n) => `Reaktion 1. Ordnung, t½ = ${n(th)} min, c₀ = ${n(c0, 1)} mol/L. Wie groß ist c nach ${n(h * th)} min (in mol/L)?`, (n) => `First-order reaction, t½ = ${n(th)} min, c₀ = ${n(c0, 1)} mol/L. What is c after ${n(h * th)} min (in mol/L)?`),
        ans,
        Math.max(0.002, ans * 0.02),
        'mol/L',
        T((n) => `${n(h * th)} min sind ${n(h)} Halbwertszeiten: c = ${n(c0, 1)} / 2${sup(h)} = ${n(ans, 3)} mol/L.`, (n) => `${n(h * th)} min are ${n(h)} half-lives: c = ${n(c0, 1)} / 2${sup(h)} = ${n(ans, 3)} mol/L.`),
      );
    }
    case 13: {
      const kindPlot = pick([0, 1, 2], rand);
      const name = [L('c gegen t', 'c against t'), L('ln c gegen t', 'ln c against t'), L('1/c gegen t', '1/c against t')][kindPlot]!;
      return choice(
        { de: `Bei einer Reaktion mit nur einem Edukt ergibt die Auftragung ${name.de} eine Gerade. Welche Ordnung hat die Reaktion?`, en: `For a reaction with a single reactant, the plot of ${name.en} is a straight line. What is the order of the reaction?` },
        [L('0. Ordnung', 'zero order'), L('1. Ordnung', 'first order'), L('2. Ordnung', 'second order'), L('Das lässt sich daraus nicht sagen.', 'This cannot be told from it.')],
        kindPlot,
        L('c gegen t linear: 0. Ordnung (c = c₀ − k·t). ln c gegen t linear: 1. Ordnung (ln c = ln c₀ − k·t). 1/c gegen t linear: 2. Ordnung (1/c = 1/c₀ + k·t).', 'c against t linear: zero order (c = c₀ − k·t). ln c against t linear: first order (ln c = ln c₀ − k·t). 1/c against t linear: second order (1/c = 1/c₀ + k·t).'),
      );
    }
    default: {
      const a = pick([1, 2], rand);
      const b = pick([0, 1, 2], rand);
      const ans = Math.pow(2, a + b);
      return numeric(
        T((n) => `Für eine Reaktion gilt v = k · c(A)${a === 1 ? '' : '²'} · c(B)${b === 0 ? '⁰' : b === 1 ? '' : '²'}. Um welchen Faktor ändert sich v₀, wenn c(A) und c(B) beide verdoppelt werden?`, (n) => `A reaction follows v = k · c(A)${a === 1 ? '' : '²'} · c(B)${b === 0 ? '⁰' : b === 1 ? '' : '²'}. By what factor does v₀ change if c(A) and c(B) are both doubled?`),
        ans,
        0.01,
        '',
        T((n) => `Faktor = 2${sup(a)} · 2${sup(b)} = 2${sup(a + b)} = ${n(ans)}.`, (n) => `Factor = 2${sup(a)} · 2${sup(b)} = 2${sup(a + b)} = ${n(ans)}.`),
      );
    }
  }
}

/** Antwort prüfen: Nummer der Auswahl oder Zahl (Komma oder Punkt, Einheit darf dabeistehen) */
export function checkTask(task: RgTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  let s = raw.trim().replace(/\s+/g, '').replace('−', '-').replace(',', '.');
  if (task.unit) s = s.replace(task.unit.replace(/\s+/g, ''), '');
  s = s.replace(/(mL\/s|mL|mol\/L|min|s)$/i, '');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}
