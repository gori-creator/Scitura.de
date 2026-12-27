/**
 * Übungsaufgaben „Halbleiter und Solarzelle“: 12 Arten, die ersten sechs auf
 * grundlegendem, die anderen auf erhöhtem Niveau. Zahlen wechseln mit der
 * Aufgabennummer (reproduzierbar). Rechenwerte wie im Modell.
 */
import { seededRandom, joinThousands } from '../../../sim-core';
import { cutoffWavelength, lightCurrent, MATERIALS, openCircuitVoltage, photonEnergy, photonSplit, thermalVoltage, type Localized } from './model';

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

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Zahlen von vorn) */
export function makeTask(n: number): QuizTask {
  const num = Math.max(1, Math.round(n));
  const kind = ((num - 1) % TASK_COUNT) + 1;
  const rand = seededRandom(num * 67 + kind);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized): QuizTask => {
    const s = shuffled(opts, correct, rand);
    return { n: num, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): QuizTask => ({ n: num, kind, level, question, options: null, answer, tolerance, unit, solution });
  switch (kind) {
    case 1: {
      const semi = pick(['si', 'ge'] as const, rand);
      const ins = pick(['quarz', 'diamant'] as const, rand);
      const nm = (id: 'cu' | 'si' | 'ge' | 'quarz' | 'diamant') => MATERIALS[id].name;
      const row = (a: 'cu' | 'si' | 'ge' | 'quarz' | 'diamant', b: 'cu' | 'si' | 'ge' | 'quarz' | 'diamant', c: 'cu' | 'si' | 'ge' | 'quarz' | 'diamant'): Localized =>
        L(`Leiter: ${nm(a).de} · Halbleiter: ${nm(b).de} · Isolator: ${nm(c).de}`, `conductor: ${nm(a).en} · semiconductor: ${nm(b).en} · insulator: ${nm(c).en}`);
      return choice(
        L(`Welche Zuordnung stimmt für ${nm('cu').de}, ${nm(semi).de} und ${nm(ins).de}?`, `Which assignment is right for ${nm('cu').en}, ${nm(semi).en} and ${nm(ins).en}?`),
        [row('cu', semi, ins), row(semi, 'cu', ins), row(ins, semi, 'cu'), row('cu', ins, semi)],
        0,
        L(
          `Im Metall (${nm('cu').de}) überlappen die Bänder: viele freie Elektronen, ein Leiter. Bei ${nm(semi).de} ist die Bandlücke klein (${de(MATERIALS[semi].gap, 2)} eV): ein Halbleiter. Bei ${nm(ins).de} ist sie sehr groß (über 4 eV): ein Isolator.`,
          `In the metal (${nm('cu').en}) the bands overlap: many free electrons, a conductor. ${nm(semi).en} has a small band gap (${en(MATERIALS[semi].gap, 2)} eV): a semiconductor. ${nm(ins).en} has a very wide one (above 4 eV): an insulator.`,
        ),
      );
    }
    case 2: {
      const semi = pick([L('Silicium', 'silicon'), L('Germanium', 'germanium')], rand);
      const opt = (a: string, b: string, ea: string, eb: string) => L(`${semi.de} ${a}, Kupfer ${b}`, `${semi.en} ${ea}, copper ${eb}`);
      return choice(
        L(`Wie ändert sich die Leitfähigkeit beim Erwärmen von ${semi.de} und von Kupfer?`, `How does the conductivity of ${semi.en} and of copper change on heating?`),
        [opt('steigt', 'sinkt', 'rises', 'falls'), opt('sinkt', 'steigt', 'falls', 'rises'), opt('steigt', 'steigt', 'rises', 'rises'), opt('sinkt', 'sinkt', 'falls', 'falls')],
        0,
        L(
          `Im Halbleiter springen beim Erwärmen mehr Elektronen über die Bandlücke: mehr Ladungsträger, die Leitfähigkeit steigt. Im Metall stoßen die Elektronen öfter an die schwingenden Atomrümpfe: Die Leitfähigkeit sinkt.`,
          `In the semiconductor more electrons jump across the band gap on heating: more charge carriers, the conductivity rises. In the metal the electrons collide more often with the vibrating atomic cores: the conductivity falls.`,
        ),
      );
    }
    case 3: {
      const phos = rand() < 0.5;
      return choice(
        phos
          ? L('Phosphor hat fünf Valenzelektronen, Silicium vier. Welcher Typ entsteht, wenn man Silicium mit Phosphor dotiert?', 'Phosphorus has five valence electrons, silicon four. Which type forms when silicon is doped with phosphorus?')
          : L('Bor hat drei Valenzelektronen, Silicium vier. Welcher Typ entsteht, wenn man Silicium mit Bor dotiert?', 'Boron has three valence electrons, silicon four. Which type forms when silicon is doped with boron?'),
        [L('n-Typ: freie Elektronen', 'n type: free electrons'), L('p-Typ: Löcher', 'p type: holes'), L('ein Isolator', 'an insulator'), L('ein Metall', 'a metal')],
        phos ? 0 : 1,
        phos
          ? L('Vier Valenzelektronen des Phosphors gehen in Bindungen, das fünfte bleibt übrig und ist frei beweglich: n-Typ (n wie negativ).', 'Four valence electrons of phosphorus go into bonds, the fifth is left over and free to move: n type (n for negative).')
          : L('Dem Bor fehlt ein Elektron für die vierte Bindung: Es entsteht ein Loch, das wie eine positive Ladung wandert: p-Typ (p wie positiv).', 'Boron lacks one electron for the fourth bond: a hole forms that moves like a positive charge: p type (p for positive).'),
      );
    }
    case 4: {
      const nType = rand() < 0.5;
      return choice(
        nType ? L('Ist ein mit Phosphor dotierter (n-)Kristall negativ geladen?', 'Is a crystal doped with phosphorus (n type) negatively charged?') : L('Ist ein mit Bor dotierter (p-)Kristall positiv geladen?', 'Is a crystal doped with boron (p type) positively charged?'),
        [
          nType ? L('Nein, er ist neutral: Der Phosphor-Kern hat auch ein Proton mehr.', 'No, it is neutral: the phosphorus nucleus has one more proton too.') : L('Nein, er ist neutral: Der Atomrumpf des Bors hat auch eine positive Ladung weniger.', 'No, it is neutral: the atomic core of boron has one positive charge fewer too.'),
          nType ? L('Ja, wegen der freien Elektronen.', 'Yes, because of the free electrons.') : L('Ja, wegen der Löcher.', 'Yes, because of the holes.'),
          nType ? L('Nein, er ist positiv geladen.', 'No, it is positively charged.') : L('Nein, er ist negativ geladen.', 'No, it is negatively charged.'),
          L('Das hängt von der Temperatur ab.', 'That depends on the temperature.'),
        ],
        0,
        nType
          ? L('Jedes Phosphor-Atom bringt ein Elektron und ein Proton mehr mit als ein Silicium-Atom: Die Ladungsbilanz bleibt null. Die freien Elektronen machen den Kristall leitfähig, nicht geladen.', 'Each phosphorus atom brings one electron and one proton more than a silicon atom: the charge balance stays zero. The free electrons make the crystal conduct, not charged.')
          : L('Bor hat ein Valenzelektron weniger als Silicium, sein Atomrumpf aber auch eine positive Ladung weniger (+3 statt +4): Die Ladungsbilanz bleibt null. Wandert das Loch weg, bleibt ein fest eingebautes Bor-Ion (−) zurück; Loch (+) und Ion (−) gleichen sich aus.', 'Boron has one valence electron fewer than silicon, but its atomic core also has one positive charge fewer (+3 instead of +4): the charge balance stays zero. When the hole moves away, a fixed boron ion (−) stays behind; hole (+) and ion (−) balance each other.'),
      );
    }
    case 5: {
      const ir = pick([200, 300, 400, 500, 600, 700, 800, 900, 1000], rand);
      const cs = { irradiance: ir, celsius: 25 };
      if (num % 2 === 1) {
        const a = lightCurrent(cs);
        return numeric(
          T((x) => `Stelle in der Ansicht „Solarzelle“ ${x(ir)} W/m² und 25 °C ein (Zelle 100 cm²). Lies den Kurzschlussstrom ab (Punkt der Kurve bei U = 0). Wie groß ist er?`, (x) => `In the “Solar cell” view set ${x(ir)} W/m² and 25 °C (cell 100 cm²). Read off the short-circuit current (the point of the curve at U = 0). How large is it?`),
          a,
          0.05,
          'A',
          T((x) => `Der Strom ist zur Lichtstärke proportional: 4,00 A bei 1000 W/m², also ${x(ir)}/1000 · 4,00 A = ${x(a, 2)} A.`, (x) => `The current is proportional to the light intensity: 4.00 A at 1000 W/m², so ${x(ir)}/1000 × 4.00 A = ${x(a, 2)} A.`),
        );
      }
      const a = openCircuitVoltage(cs);
      return numeric(
        T((x) => `Stelle in der Ansicht „Solarzelle“ ${x(ir)} W/m² und 25 °C ein. Lies die Leerlaufspannung ab (Punkt der Kurve bei I = 0, offener Stromkreis). Wie groß ist sie in Volt?`, (x) => `In the “Solar cell” view set ${x(ir)} W/m² and 25 °C. Read off the open-circuit voltage (the point of the curve at I = 0, open circuit). How large is it in volts?`),
        a,
        0.01,
        'V',
        T((x) => `Die Leerlaufspannung hängt nur schwach von der Lichtstärke ab (logarithmisch): bei ${x(ir)} W/m² etwa ${x(a, 3)} V, bei 1000 W/m² 0,680 V.`, (x) => `The open-circuit voltage depends only weakly on the light intensity (logarithmically): about ${x(a, 3)} V at ${x(ir)} W/m², 0.680 V at 1000 W/m².`),
      );
    }
    case 6: {
      const quarter = rand() < 0.5;
      const fac = quarter ? L('ein Viertel', 'a quarter') : L('die Hälfte', 'half');
      const part = quarter ? L('auf ein Viertel', 'to a quarter') : L('auf die Hälfte', 'to half');
      return choice(
        L(`Die Lichtstärke sinkt ${part.de}. Was passiert mit der Solarzelle?`, `The light intensity drops ${part.en}. What happens to the solar cell?`),
        [
          L(`Der Strom sinkt auf ${fac.de}, die Spannung sinkt nur wenig.`, `The current drops to ${fac.en}, the voltage drops only a little.`),
          L(`Strom und Spannung sinken beide auf ${fac.de}.`, `Current and voltage both drop to ${fac.en}.`),
          L(`Der Strom bleibt gleich, die Spannung sinkt auf ${fac.de}.`, `The current stays the same, the voltage drops to ${fac.en}.`),
          L('Es ändert sich nichts.', 'Nothing changes.'),
        ],
        0,
        L('Weniger Licht bedeutet weniger Photonen, also weniger Elektron-Loch-Paare: Der Strom ist zur Lichtstärke proportional. Die Spannung hängt nur logarithmisch davon ab und sinkt nur um etwa 18 mV je Halbierung.', 'Less light means fewer photons, so fewer electron-hole pairs: the current is proportional to the light intensity. The voltage depends on it only logarithmically and drops by only about 18 mV per halving.'),
      );
    }
    case 7: {
      const gap = pick([0.66, 1.12, 1.42, 1.8, 2.0, 2.5, 3.26], rand);
      const a = cutoffWavelength(gap);
      return numeric(
        T((x) => `Ein Halbleiter hat die Bandlücke ${x(gap, 2)} eV. Bis zu welcher Wellenlänge kann Licht Elektronen anregen (Grenzwellenlänge)? (h · c = 1239,84 eV · nm)`, (x) => `A semiconductor has a band gap of ${x(gap, 2)} eV. Up to which wavelength can light excite electrons (cutoff wavelength)? (h · c = 1239.84 eV · nm)`),
        a,
        Math.max(2, a * 0.01),
        'nm',
        T((x) => `λ = h · c / E_g = 1239,84 eV · nm / ${x(gap, 2)} eV ≈ ${x(a, 0)} nm. Längere Wellen haben zu wenig Energie und gehen hindurch.`, (x) => `λ = h · c / E_g = 1239.84 eV · nm / ${x(gap, 2)} eV ≈ ${x(a, 0)} nm. Longer waves have too little energy and pass through.`),
      );
    }
    case 8: {
      const nm = pick([400, 450, 500, 550, 600, 650, 700, 800, 900], rand);
      const a = photonEnergy(nm);
      return numeric(
        T((x) => `Wie groß ist die Energie eines Photons mit der Wellenlänge ${x(nm)} nm in eV? (h · c = 1239,84 eV · nm)`, (x) => `How large is the energy of a photon of wavelength ${x(nm)} nm in eV? (h · c = 1239.84 eV · nm)`),
        a,
        0.03,
        'eV',
        T((x) => `E = h · c / λ = 1239,84 eV · nm / ${x(nm)} nm ≈ ${x(a, 2)} eV.`, (x) => `E = h · c / λ = 1239.84 eV · nm / ${x(nm)} nm ≈ ${x(a, 2)} eV.`),
      );
    }
    case 9: {
      const nm = pick([400, 450, 500, 550, 600, 700, 800, 900, 1000], rand);
      const sp = photonSplit(nm);
      const a = (sp.usable / sp.energy) * 100;
      return numeric(
        T((x) => `Ein Photon mit ${x(nm)} nm trifft eine Silicium-Zelle (Bandlücke 1,12 eV). Wie viel Prozent seiner Energie sind höchstens nutzbar?`, (x) => `A photon of ${x(nm)} nm hits a silicon cell (band gap 1.12 eV). At most what percentage of its energy is usable?`),
        a,
        1,
        '%',
        T(
          (x) => `E = 1239,84 / ${x(nm)} = ${x(sp.energy, 2)} eV. Nutzbar ist nur die Bandlücke: 1,12 eV / ${x(sp.energy, 2)} eV ≈ ${x(a, 0)} %. Der Rest (${x(sp.heat, 2)} eV) wird Wärme.`,
          (x) => `E = 1239.84 / ${x(nm)} = ${x(sp.energy, 2)} eV. Only the band gap is usable: 1.12 eV / ${x(sp.energy, 2)} eV ≈ ${x(a, 0)} %. The rest (${x(sp.heat, 2)} eV) becomes heat.`,
        ),
      );
    }
    case 10: {
      const u = pick([0.45, 0.5, 0.52, 0.55, 0.58, 0.6, 0.62], rand);
      const i = pick([1.2, 1.8, 2.4, 3.0, 3.2, 3.6, 3.9], rand);
      const a = u * i;
      return numeric(
        T((x) => `Eine Solarzelle liefert am Arbeitspunkt ${x(u, 2)} V und ${x(i, 1)} A. Wie groß ist die Leistung in W?`, (x) => `A solar cell delivers ${x(u, 2)} V and ${x(i, 1)} A at its operating point. How large is the power in W?`),
        a,
        Math.max(0.02, a * 0.01),
        'W',
        T((x) => `P = U · I = ${x(u, 2)} V · ${x(i, 1)} A = ${x(a, 2)} W.`, (x) => `P = U · I = ${x(u, 2)} V × ${x(i, 1)} A = ${x(a, 2)} W.`),
      );
    }
    case 11: {
      const area = pick([100, 150, 200, 250], rand);
      const e = pick([800, 1000], rand);
      const eta = pick([15, 17, 19, 21, 23], rand);
      const p = Math.round(((eta / 100) * e * area) / 1e4 * 100) / 100;
      const pin = (e * area) / 1e4;
      const a = (p / pin) * 100;
      return numeric(
        T((x) => `Eine Zelle mit ${x(area)} cm² Fläche liefert ${x(p, 2)} W bei ${x(e)} W/m² Lichtstärke. Wie groß ist der Wirkungsgrad in Prozent?`, (x) => `A cell of ${x(area)} cm² delivers ${x(p, 2)} W at ${x(e)} W/m² light intensity. How large is the efficiency in percent?`),
        a,
        0.3,
        '%',
        T(
          (x) => `Eingestrahlt: ${x(e)} W/m² · ${x(area / 1e4, 4)} m² = ${x(pin, 2)} W. η = ${x(p, 2)} W / ${x(pin, 2)} W ≈ ${x(a, 1)} %.`,
          (x) => `Incident: ${x(e)} W/m² × ${x(area / 1e4, 4)} m² = ${x(pin, 2)} W. η = ${x(p, 2)} W / ${x(pin, 2)} W ≈ ${x(a, 1)} %.`,
        ),
      );
    }
    default: {
      const ul = pick([0.62, 0.64, 0.66, 0.68, 0.7, 0.72], rand);
      const ut = thermalVoltage(25);
      const a = ul - ut * Math.log(2);
      return numeric(
        T((x) => `Eine Zelle hat bei voller Sonne die Leerlaufspannung ${x(ul, 2)} V. Wie groß ist sie bei halber Lichtstärke? Es gilt U_L ≈ U_T · ln(I_L / I_0) mit U_T = 25,7 mV (25 °C). Antwort in V.`, (x) => `A cell has an open-circuit voltage of ${x(ul, 2)} V in full sun. How large is it at half the light intensity? U_L ≈ U_T · ln(I_L / I_0) with U_T = 25.7 mV (25 °C). Answer in V.`),
        a,
        0.003,
        'V',
        T(
          (x) => `Der Strom I_L halbiert sich, ln(I_L / I_0) sinkt um ln 2 = 0,693. Also ΔU = −U_T · ln 2 = −25,7 mV · 0,693 ≈ −${x(ut * Math.log(2) * 1000, 1)} mV. U_L ≈ ${x(ul, 2)} V − 0,018 V ≈ ${x(a, 3)} V.`,
          (x) => `The current I_L halves, ln(I_L / I_0) drops by ln 2 = 0.693. So ΔU = −U_T · ln 2 = −25.7 mV × 0.693 ≈ −${x(ut * Math.log(2) * 1000, 1)} mV. U_L ≈ ${x(ul, 2)} V − 0.018 V ≈ ${x(a, 3)} V.`,
        ),
      );
    }
  }
}

/** Antwort prüfen: Auswahl als Nummer, Zahl mit Toleranz */
export function checkTask(task: QuizTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  raw = joinThousands(raw, task.answer);
  let s = raw.trim().replace(/\s+/g, '').replace('−', '-').replace(',', '.');
  if (task.unit) s = s.replace(task.unit, '');
  s = s.replace(/(nm|eV|mV|A|V|W|%)$/i, '');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}
