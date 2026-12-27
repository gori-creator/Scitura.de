/**
 * Übungsaufgaben „Leuchtmittel“: 12 Arten, die ersten sechs auf
 * grundlegendem, die anderen auf erhöhtem Niveau. Zahlen wechseln mit der
 * Aufgabennummer (reproduzierbar). Lösungen aus dem Modell.
 */
import { joinThousands } from '../../../sim-core';
import { rng } from './common';
import { co2PerYear, efficacy, energyPerYear, HC, LAMPS, LAMP_IDS, ledWavelength, phosphorLoss, photonEnergy, wienPeak, type LampId, type Localized } from './model';

export const TASK_COUNT = 12;

export interface QuizTask {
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

const L = (de: string, en: string): Localized => ({ de, en });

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
/** Text mit Zahlen in beiden Sprachen */
const T = (deText: (n: (v: number, d?: number) => string) => string, enText: (n: (v: number, d?: number) => string) => string): Localized => ({ de: deText(de), en: enText(en) });

const lampName = (id: LampId): Localized => L(LAMPS[id].name.de, LAMPS[id].name.en);

/** Lichtausbeute in lm/W aus Lichtstrom und Leistung */
export const efficacyOf = (lumen: number, watt: number): number => lumen / watt;
/** Eingesparte CO₂-Menge Glühlampe → LED in kg im Jahr */
export const co2Saved = (hours: number, g: number): number => co2PerYear('gluehlampe', hours, g) - co2PerYear('led', hours, g);
/** Eingesparte Energie Glühlampe → LED in kWh im Jahr */
export const energySaved = (hours: number): number => energyPerYear('gluehlampe', hours) - energyPerYear('led', hours);

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Zahlen von vorn) */
export function makeTask(n: number): QuizTask {
  const num = Math.max(1, Math.round(n));
  const kind = ((num - 1) % TASK_COUNT) + 1;
  const rand = rng(num * 71 + kind);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized): QuizTask => {
    const s = shuffled(opts, correct, rand);
    return { n: num, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): QuizTask => ({ n: num, kind, level, question, options: null, answer, tolerance, unit, solution });
  switch (kind) {
    case 1: {
      const id = pick(LAMP_IDS, rand);
      const k = LAMPS[id].kind;
      return choice(
        T((n) => `Wie erzeugt die ${LAMPS[id].name.de} ihr Licht?`, () => `How does the ${LAMPS[id].name.en} make its light?`),
        [
          L('Ein heißer Draht strahlt (Wärmestrahlung).', 'A hot wire radiates (thermal radiation).'),
          L('Ein Gas sendet UV-Licht, ein Leuchtstoff macht es sichtbar.', 'A gas emits UV light and a phosphor makes it visible.'),
          L('Elektronen fallen in einem Halbleiter über eine Bandlücke.', 'Electrons fall across a band gap in a semiconductor.'),
          L('Ein Stoff verbrennt mit heller Flamme.', 'A substance burns with a bright flame.'),
        ],
        k === 'thermal' ? 0 : k === 'gas' ? 1 : 2,
        k === 'thermal'
          ? L('Glühlampe und Halogenlampe sind Temperaturstrahler: Ein Wolframdraht glüht und sendet Licht und viel Infrarot aus.', 'Incandescent and halogen lamps are thermal radiators: a tungsten wire glows and emits light and a lot of infrared.')
          : k === 'gas'
            ? L('In der Leuchtstofflampe regen Elektronen Quecksilberatome an. Sie senden UV-Licht, der Leuchtstoff an der Wand macht daraus sichtbares Licht.', 'In the fluorescent lamp electrons excite mercury atoms. They emit UV light and the phosphor on the wall turns it into visible light.')
            : L('In der LED fallen Elektronen im p-n-Übergang über die Bandlücke und senden je ein Photon aus.', 'In the LED electrons fall across the band gap in the p-n junction and each emits a photon.'),
      );
    }
    case 2: {
      const most = rand() < 0.5;
      return choice(
        most ? L('Welche der vier Lampen hat die größte Lichtausbeute (lm/W)?', 'Which of the four lamps has the highest luminous efficacy (lm/W)?') : L('Welche der vier Lampen hat die kleinste Lichtausbeute (lm/W)?', 'Which of the four lamps has the lowest luminous efficacy (lm/W)?'),
        LAMP_IDS.map(lampName),
        most ? LAMP_IDS.indexOf('led') : LAMP_IDS.indexOf('gluehlampe'),
        most
          ? T((n) => `Bei gleicher Helligkeit (806 lm) braucht die LED nur 8 W: ${n(efficacy('led'), 0)} lm/W. Die Glühlampe schafft nur ${n(efficacy('gluehlampe'), 0)} lm/W.`, (n) => `At the same brightness (806 lm) the LED needs only 8 W: ${n(efficacy('led'), 0)} lm/W. The incandescent lamp manages only ${n(efficacy('gluehlampe'), 0)} lm/W.`)
          : T((n) => `Die Glühlampe braucht für 806 lm 60 W: nur ${n(efficacy('gluehlampe'), 0)} lm/W. Fast alles wird Wärme.`, (n) => `The incandescent lamp needs 60 W for 806 lm: only ${n(efficacy('gluehlampe'), 0)} lm/W. Almost everything becomes heat.`),
      );
    }
    case 3: {
      const id = pick(['gluehlampe', 'halogen'] as const, rand);
      return choice(
        T(() => `Warum wird eine ${LAMPS[id].name.de} im Betrieb sehr heiß?`, () => `Why does a ${LAMPS[id].name.en} get very hot in use?`),
        [
          L('Der größte Teil der Energie wird Wärmestrahlung (Infrarot), nur wenig wird sichtbares Licht.', 'Most of the energy becomes thermal radiation (infrared); only a little becomes visible light.'),
          L('Der Draht reibt an der Glaswand.', 'The wire rubs against the glass wall.'),
          L('Das Füllgas im Kolben verbrennt.', 'The fill gas in the bulb burns.'),
          L('Die Lampe sendet vor allem UV-Licht aus.', 'The lamp mainly emits UV light.'),
        ],
        0,
        L('Ein Draht, der bei etwa 2700 K glüht, strahlt hauptsächlich im Infraroten. Im Sichtbaren liegt nur ein kleiner Teil der Strahlung: bei 2700 K etwa ein Zwölftel, bei der Halogenlampe (3000 K) etwa ein Achtel.', 'A wire glowing at about 2700 K radiates mainly in the infrared. Only a small part of the radiation is visible: about a twelfth at 2700 K, about an eighth for the halogen lamp (3000 K).'),
      );
    }
    case 4:
      return choice(
        L('Welcher giftige Stoff steckt in Leuchtstofflampen und verlangt eine Entsorgung über die Sammelstelle?', 'Which poisonous substance is inside fluorescent lamps and requires disposal at a collection point?'),
        [L('Quecksilber', 'mercury'), L('Wolfram', 'tungsten'), L('Argon', 'argon'), L('Silicium', 'silicon')],
        0,
        L('Quecksilberatome senden in der Lampe das UV-Licht aus. Eine kaputte Lampe gehört nie in den Hausmüll; Raum lüften, Reste in ein Glas.', 'Mercury atoms emit the UV light in the lamp. A broken lamp never goes into household waste; ventilate the room, put the pieces into a jar.'),
      );
    case 5: {
      const id = pick(LAMP_IDS, rand);
      const hd = pick([2, 3, 4, 5, 6], rand);
      const a = energyPerYear(id, hd);
      const P = LAMPS[id].watt;
      return numeric(
        T((n) => `Die ${LAMPS[id].name.de} (806 lm) brennt ${n(hd)} Stunden am Tag, das ganze Jahr (365 Tage). Lies die Leistung in „Lampen vergleichen“ ab. Wie viel kWh braucht sie im Jahr?`, (n) => `The ${LAMPS[id].name.en} (806 lm) burns ${n(hd)} hours a day all year (365 days). Read the power in “Compare lamps”. How many kWh does it use in a year?`),
        a,
        Math.max(0.1, a * 0.01),
        'kWh',
        T((n) => `P = ${n(P)} W = ${n(P / 1000, 3)} kW. E = ${n(P / 1000, 3)} kW · ${n(hd)} h · 365 = ${n(a, 1)} kWh.`, (n) => `P = ${n(P)} W = ${n(P / 1000, 3)} kW. E = ${n(P / 1000, 3)} kW × ${n(hd)} h × 365 = ${n(a, 1)} kWh.`),
      );
    }
    case 6: {
      const larger = rand() < 0.5;
      return choice(
        larger ? L('Eine LED hat eine größere Bandlücke als eine andere. Welche Farbe sendet sie eher aus?', 'One LED has a larger band gap than another. Which colour does it tend to emit?') : L('Eine LED hat eine kleinere Bandlücke als eine andere. Welche Farbe sendet sie eher aus?', 'One LED has a smaller band gap than another. Which colour does it tend to emit?'),
        [L('blaueres Licht (kürzere Wellenlänge)', 'bluer light (shorter wavelength)'), L('röteres Licht (längere Wellenlänge)', 'redder light (longer wavelength)'), L('Die Farbe ändert sich nicht.', 'The colour does not change.'), L('Die Farbe kommt vom gefärbten Kunststoff.', 'The colour comes from the coloured plastic.')],
        larger ? 0 : 1,
        larger
          ? L('Das Photon hat die Energie E = E_g. Große Energie bedeutet kurze Wellenlänge, also blaueres Licht.', 'The photon has the energy E = E_g. Large energy means a short wavelength, so bluer light.')
          : L('Das Photon hat die Energie E = E_g. Kleine Energie bedeutet lange Wellenlänge, also röteres Licht.', 'The photon has the energy E = E_g. Small energy means a long wavelength, so redder light.'),
      );
    }
    case 7: {
      const t = pick([2400, 2700, 3000, 3500, 4000, 5000, 5800], rand);
      const a = wienPeak(t);
      return numeric(
        T((n) => `Ein heißer Körper hat die Temperatur ${n(t)} K. Bei welcher Wellenlänge liegt das Maximum seiner Strahlung? (λ_max = 2898 µm·K : T, Ergebnis in nm)`, (n) => `A hot body has a temperature of ${n(t)} K. At which wavelength is the maximum of its radiation? (λ_max = 2898 µm·K ÷ T, result in nm)`),
        a,
        Math.max(5, a * 0.01),
        'nm',
        T((n) => `λ_max = 2898 µm·K : ${n(t)} K = ${n(a / 1000, 3)} µm ≈ ${n(a, 0)} nm. ${a > 780 ? 'Das liegt im Infraroten.' : a >= 380 ? 'Das liegt im sichtbaren Bereich.' : 'Das liegt im UV.'}`, (n) => `λ_max = 2898 µm·K ÷ ${n(t)} K = ${n(a / 1000, 3)} µm ≈ ${n(a, 0)} nm. ${a > 780 ? 'That is in the infrared.' : a >= 380 ? 'That is in the visible range.' : 'That is in the UV.'}`),
      );
    }
    case 8: {
      const eg = pick([1.9, 2.0, 2.2, 2.4, 2.6, 2.8], rand);
      const a = ledWavelength(eg);
      return numeric(
        T((n) => `Eine LED hat die Bandlücke ${n(eg, 1)} eV. Welche Wellenlänge hat das Licht? (λ = 1240 eV·nm : E_g, Ergebnis in nm)`, (n) => `An LED has the band gap ${n(eg, 1)} eV. What wavelength does the light have? (λ = 1240 eV·nm ÷ E_g, result in nm)`),
        a,
        5,
        'nm',
        T((n) => `λ = ${n(HC, 0)} eV·nm : ${n(eg, 1)} eV ≈ ${n(a, 0)} nm.`, (n) => `λ = ${n(HC, 0)} eV·nm ÷ ${n(eg, 1)} eV ≈ ${n(a, 0)} nm.`),
      );
    }
    case 9: {
      const nm = pick([450, 470, 500, 520, 570, 600, 630, 660], rand);
      const a = photonEnergy(nm);
      return numeric(
        T((n) => `Eine LED soll Licht der Wellenlänge ${n(nm)} nm aussenden. Welche Bandlücke braucht der Halbleiter? (E_g = 1240 eV·nm : λ, Ergebnis in eV)`, (n) => `An LED is to emit light of wavelength ${n(nm)} nm. Which band gap does the semiconductor need? (E_g = 1240 eV·nm ÷ λ, result in eV)`),
        a,
        0.03,
        'eV',
        T((n) => `E_g = ${n(HC, 0)} eV·nm : ${n(nm)} nm ≈ ${n(a, 2)} eV.`, (n) => `E_g = ${n(HC, 0)} eV·nm ÷ ${n(nm)} nm ≈ ${n(a, 2)} eV.`),
      );
    }
    case 10: {
      // feste, realistische Paare (Lichtausbeute höchstens etwa 120 lm/W)
      const [lm, w] = pick([[470, 5], [470, 40], [806, 8], [806, 14], [806, 60], [1055, 10], [1055, 75], [1521, 13]] as const, rand);
      const a = efficacyOf(lm, w);
      return numeric(
        T((n) => `Eine Lampe gibt ${n(lm)} lm Lichtstrom ab und nimmt ${n(w)} W auf. Wie groß ist die Lichtausbeute in lm/W?`, (n) => `A lamp gives ${n(lm)} lm of luminous flux and uses ${n(w)} W. What is the luminous efficacy in lm/W?`),
        a,
        Math.max(0.2, a * 0.01),
        'lm/W',
        T((n) => `Lichtausbeute = Lichtstrom : Leistung = ${n(lm)} lm : ${n(w)} W ≈ ${n(a, 1)} lm/W.`, (n) => `Luminous efficacy = luminous flux ÷ power = ${n(lm)} lm ÷ ${n(w)} W ≈ ${n(a, 1)} lm/W.`),
      );
    }
    case 11: {
      const hd = pick([1, 2, 3, 4, 5, 6], rand);
      const g = pick([300, 380, 450, 550], rand);
      const a = co2Saved(hd, g);
      const e = energySaved(hd);
      return numeric(
        T((n) => `Eine Glühlampe (60 W) wird durch eine LED-Lampe (8 W) ersetzt, beide gleich hell. Sie brennt ${n(hd)} Stunden am Tag; der Strom setzt ${n(g)} g CO₂ je kWh frei. Wie viel kg CO₂ werden im Jahr eingespart?`, (n) => `An incandescent lamp (60 W) is replaced by an LED lamp (8 W), equally bright. It burns ${n(hd)} hours a day; the electricity releases ${n(g)} g of CO₂ per kWh. How many kg of CO₂ are saved per year?`),
        a,
        Math.max(0.1, a * 0.01),
        'kg',
        T((n) => `Ersparnis ${n(60 - 8)} W = 0,052 kW. E = 0,052 kW · ${n(hd)} h · 365 = ${n(e, 1)} kWh. CO₂ = ${n(e, 1)} kWh · ${n(g)} g/kWh ≈ ${n(a, 1)} kg.`, (n) => `Saving ${n(60 - 8)} W = 0.052 kW. E = 0.052 kW × ${n(hd)} h × 365 = ${n(e, 1)} kWh. CO₂ = ${n(e, 1)} kWh × ${n(g)} g/kWh ≈ ${n(a, 1)} kg.`),
      );
    }
    default: {
      const vis = pick([436, 546, 578, 611], rand);
      const a = phosphorLoss(254, vis);
      return numeric(
        T((n) => `Ein UV-Photon (254 nm) trifft den Leuchtstoff, der ein Photon von ${n(vis)} nm aussendet. Wie viel Energie bleibt als Wärme im Leuchtstoff? (E = 1240 eV·nm : λ, Ergebnis in eV)`, (n) => `A UV photon (254 nm) hits the phosphor, which emits a photon of ${n(vis)} nm. How much energy stays in the phosphor as heat? (E = 1240 eV·nm ÷ λ, result in eV)`),
        a,
        0.03,
        'eV',
        T((n) => `E(UV) = 1240 : 254 ≈ ${n(photonEnergy(254), 2)} eV. E(sichtbar) = 1240 : ${n(vis)} ≈ ${n(photonEnergy(vis), 2)} eV. Differenz ≈ ${n(a, 2)} eV wird Wärme.`, (n) => `E(UV) = 1240 ÷ 254 ≈ ${n(photonEnergy(254), 2)} eV. E(visible) = 1240 ÷ ${n(vis)} ≈ ${n(photonEnergy(vis), 2)} eV. Difference ≈ ${n(a, 2)} eV becomes heat.`),
      );
    }
  }
}

/** Antwort prüfen: Auswahl als Nummer, Zahl mit Toleranz */
export function checkTask(task: QuizTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  raw = joinThousands(raw, task.answer);
  let s = raw.trim().replace(/\s+/g, '').replace('−', '-').replace(',', '.');
  if (task.unit) s = s.replace(task.unit, '');
  s = s.replace(/(lm\/W|kWh|kg|nm|eV)$/i, '');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}
