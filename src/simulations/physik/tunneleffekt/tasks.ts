/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { formatNumber, seededRandom, joinThousands } from '../../../sim-core';
import { COULOMB, H2M, NUCLIDES, kappa } from './model';
import { CAPTIONS, type ImageKey, type Shot } from './tiles';

export const TASK_COUNT = 12;
export const MAX_TASK = 999;

export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });

/** Skizze ohne Lösungswerte. */
export type Sketch = 'barrier' | 'wave' | 'stm' | 'alpha' | 'count' | 'flash';

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antwortmöglichkeiten; ohne sie wird eine Zahl erwartet. */
  options?: Txt[];
  /** Nummer der richtigen Antwort (ab 0) bzw. die Zahl. */
  answer: number;
  unit?: string;
  /** Zulässige relative Abweichung bei Zahlen (Rundung von Zwischenwerten). */
  tol: number;
  solution: Txt;
  photos: Shot[];
  sketch: Sketch;
}

type Body = Omit<Task, 'n' | 'kind' | 'level'>;
type Rand = () => number;

const pick = <T>(list: readonly T[], rand: Rand): T => list[Math.floor(rand() * list.length)]!;
const both = (f: (l: 'de' | 'en') => string): Txt => ({ de: f('de'), en: f('en') });
/** Feste Nachkommastellen (Nullen bleiben stehen). */
const fx = (x: number, digits: number, l: 'de' | 'en') => formatNumber(x, l, { decimals: digits, fixed: true });
const nf = (x: number, digits: number, l: 'de' | 'en') => formatNumber(x, l, { decimals: digits });
export const roundTo = (x: number, digits: number): number => Math.round((x + Math.sign(x) * Number.EPSILON) * 10 ** digits) / 10 ** digits;
/** Drei gültige Ziffern. */
export const digitsFor = (x: number): number => (x >= 100 ? 0 : x >= 10 ? 1 : x >= 1 ? 2 : x >= 0.1 ? 3 : x >= 0.01 ? 4 : 5);
const photo = (...keys: ImageKey[]): Shot[] => keys.map((key) => ({ key, caption: CAPTIONS[key] }));

function shuffle<T>(list: readonly T[], rand: Rand): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

interface Concept {
  q: Txt;
  right: Txt;
  wrong: [Txt, Txt, Txt];
  why: Txt;
}

function conceptBody(list: readonly Concept[], rand: Rand, round: number, photos: Shot[], sketch: Sketch): Body {
  const c = list[round % list.length]!;
  const options = shuffle([c.right, ...c.wrong], rand);
  return { question: c.q, options, answer: options.indexOf(c.right), tol: 0, solution: c.why, photos, sketch };
}

/* ---------------- Grundniveau ---------------- */

const CLASSIC: Concept[] = [
  {
    q: txt('Ein Ball rollt mit zu wenig Schwung auf einen Hügel zu. Was geschieht nach klassischer Physik?', 'A ball rolls towards a hill with too little speed. What happens according to classical physics?'),
    right: txt('Er kehrt vor der Kuppe um und rollt zurück, jedes Mal.', 'It turns back before the top and rolls back, every time.'),
    wrong: [txt('Manchmal ist er plötzlich auf der anderen Seite.', 'Sometimes it suddenly appears on the other side.'), txt('Er bleibt oben auf der Kuppe stehen.', 'It stops on the top of the hill.'), txt('Er holt sich die fehlende Energie aus dem Hügel.', 'It takes the missing energy from the hill.')],
    why: txt('Fehlt Bewegungsenergie für die Lageenergie der Kuppe, ist die andere Seite klassisch unerreichbar.', 'Without enough kinetic energy for the potential energy of the top, the far side is classically out of reach.'),
  },
  {
    q: txt('Elektronen mit weniger Energie als die Barriere hoch ist treffen auf eine dünne Barriere. Was beobachtet man?', 'Electrons with less energy than the barrier height hit a thin barrier. What do you observe?'),
    right: txt('Die meisten werden zurückgeworfen, ein kleiner Teil kommt durch.', 'Most are reflected, a small part gets through.'),
    wrong: [txt('Jedes Elektron kommt zur Hälfte durch.', 'Each electron gets half way through.'), txt('Keines kommt durch.', 'None gets through.'), txt('Alle kommen durch, nur langsamer.', 'All get through, only slower.')],
    why: txt('Jedes Elektron wird als Ganzes nachgewiesen, entweder links oder rechts. Nur die Häufigkeit folgt aus der Welle.', 'Each electron is detected as a whole, on the left or on the right. Only the frequency follows from the wave.'),
  },
  {
    q: txt('Was gibt |ψ|² an einer Stelle an?', 'What does |ψ|² at a position tell you?'),
    right: txt('Wie häufig man das Teilchen dort bei vielen Messungen findet (Dichte).', 'How often the particle is found there in many measurements (a density).'),
    wrong: [txt('Die Höhe, auf der das Elektron dort fliegt.', 'The height at which the electron flies there.'), txt('Die Energie, die das Elektron dort gerade hat.', 'The energy the electron has there right now.'), txt('Die Bahn des Elektrons.', 'The path of the electron.')],
    why: txt('ψ ist keine Bahn. |ψ|² ist eine Aufenthaltswahrscheinlichkeitsdichte, bei der einfallenden Welle nur im Vergleich zum Eingang.', 'ψ is not a path. |ψ|² is a probability density; for an incoming wave only relative to the input.'),
  },
];
const classicTask = (rand: Rand, round: number): Body => conceptBody(CLASSIC, rand, round, photo('rampe', 'murmelbahn', 'tennis', 'fussball', 'berg', 'zaehlrohr'), round % 3 === 2 ? 'wave' : 'barrier');

function decayTask(rand: Rand, round: number): Body {
  const k = pick([5, 6, 7, 8, 10] as const, rand) + (round % 3) * 0.5;
  const x = pick([0.1, 0.2] as const, rand) + (round % 2) * 0.05;
  const f = Math.exp(2 * k * x);
  const ans = roundTo(f, digitsFor(f));
  return {
    question: both((l) =>
      l === 'de'
        ? `In einer Barriere nimmt |ψ|² exponentiell ab, κ = ${nf(k, 1, l)} nm^{−1}. Um welchen Faktor wird |ψ|² über eine Strecke von x = ${nf(x, 2, l)} nm kleiner?`
        : `Inside a barrier |ψ|² decays exponentially, κ = ${nf(k, 1, l)} nm^{−1}. By what factor does |ψ|² get smaller over a distance x = ${nf(x, 2, l)} nm?`,
    ),
    answer: ans,
    tol: 0.02,
    solution: both((l) => (l === 'de' ? `|ψ|² ~ e^{−2κx}, also Faktor e^{2κx} = e^{2·${nf(k, 1, l)}·${nf(x, 2, l)}} = e^{${nf(2 * k * x, 2, l)}} ≈ ${nf(ans, digitsFor(f), l)}.` : `|ψ|² ~ e^{−2κx}, so the factor is e^{2κx} = e^{2·${nf(k, 1, l)}·${nf(x, 2, l)}} = e^{${nf(2 * k * x, 2, l)}} ≈ ${nf(ans, digitsFor(f), l)}.`)),
    photos: photo('oszi', 'lupe', 'wafer', 'chip', 'rtm', 'spitze'),
    sketch: 'wave',
  };
}

const AFTER: Concept[] = [
  {
    q: txt('Links und rechts der Barriere ist das Potential gleich. Wie ist die Welle hinter der Barriere?', 'The potential is the same left and right of the barrier. What is the wave behind the barrier like?'),
    right: txt('gleiche Wellenlänge, kleinere Amplitude', 'same wavelength, smaller amplitude'),
    wrong: [txt('längere Wellenlänge, gleiche Amplitude', 'longer wavelength, same amplitude'), txt('kürzere Wellenlänge, größere Amplitude', 'shorter wavelength, larger amplitude'), txt('keine Welle, nur ein gleichmäßiger Wert', 'no wave, just a constant value')],
    why: txt('Die Energie bleibt erhalten, also bleiben k und die Wellenlänge gleich. Nur der Anteil ist kleiner.', 'Energy is conserved, so k and the wavelength stay the same. Only the share is smaller.'),
  },
  {
    q: txt('Ein Elektron ist durch eine Barriere getunnelt. Wie groß ist seine Energie danach (gleiches Potential links und rechts)?', 'An electron has tunnelled through a barrier. What is its energy afterwards (same potential on both sides)?'),
    right: txt('genauso groß wie vorher', 'the same as before'),
    wrong: [txt('um die Barrierenhöhe kleiner', 'smaller by the barrier height'), txt('halb so groß', 'half as large'), txt('größer, weil es sich Energie geliehen hat', 'larger, because it borrowed energy')],
    why: txt('Beim Tunneln geht keine Energie verloren und es wird keine geliehen.', 'No energy is lost or borrowed in tunnelling.'),
  },
  {
    q: txt('Ein Elektron hat mehr Energie als die Barriere hoch ist. Was ist richtig?', 'An electron has more energy than the barrier height. Which is right?'),
    right: txt('Trotzdem wird meist ein Teil zurückgeworfen, außer bei bestimmten Energien.', 'Still a part is usually reflected, except at certain energies.'),
    wrong: [txt('Es kommt in jedem Fall vollständig durch.', 'It always gets through completely.'), txt('Es wird immer zurückgeworfen.', 'It is always reflected.'), txt('Es bleibt in der Barriere.', 'It stays inside the barrier.')],
    why: txt('An jeder Potentialstufe wird die Welle teilweise reflektiert; nur bei Resonanz heben sich die Anteile auf.', 'At each potential step the wave is partly reflected; only at resonance do the parts cancel.'),
  },
];
const afterTask = (rand: Rand, round: number): Body => conceptBody(AFTER, rand, round, photo('wafer', 'kupfer', 'gold', 'salz', 'chip', 'germanium'), 'barrier');

function currentTask(rand: Rand, round: number): Body {
  const steps = 1 + (round % 2);
  const closer = rand() < 0.5;
  const I1 = pick([0.2, 0.3, 0.5, 0.8, 1.2, 2] as const, rand);
  const I2 = closer ? I1 * 10 ** steps : I1 / 10 ** steps;
  return {
    question: both((l) =>
      l === 'de'
        ? `Faustregel am Rastertunnelmikroskop: 0,1 nm näher bringen etwa den zehnfachen Strom. Die Spitze rückt ${nf(steps / 10, 1, l)} nm ${closer ? 'näher heran' : 'weiter weg'}; vorher flossen ${nf(I1, 2, l)} nA. Wie groß ist der Strom dann, in nA?`
        : `Rule of thumb for the tunnelling microscope: 0.1 nm closer gives about ten times the current. The tip moves ${nf(steps / 10, 1, l)} nm ${closer ? 'closer' : 'farther away'}; before, ${nf(I1, 2, l)} nA flowed. What is the current then, in nA?`,
    ),
    answer: roundTo(I2, 4),
    unit: 'nA',
    tol: 0.01,
    solution: both((l) => (l === 'de' ? `Je 0,1 nm ein Faktor 10: ${closer ? 'mal' : 'durch'} ${10 ** steps}, also ${nf(roundTo(I2, 4), 4, l)} nA.` : `A factor of 10 per 0.1 nm: ${closer ? 'times' : 'divided by'} ${10 ** steps}, so ${nf(roundTo(I2, 4), 4, l)} nA.`)),
    photos: photo('rtm', 'spitze', 'piezo', 'oszi', 'vakuum', 'wolfram'),
    sketch: 'stm',
  };
}

function countTask(rand: Rand, round: number): Body {
  const N = pick([200, 500, 1000, 2000, 5000] as const, rand) + (round % 3) * 100;
  const pct = pick([2, 3, 5, 8, 12, 20] as const, rand);
  const through = rand() < 0.6;
  const n = Math.round((N * (through ? pct : 100 - pct)) / 100);
  return {
    question: both((l) =>
      l === 'de'
        ? `Die Durchlasswahrscheinlichkeit einer Barriere ist T = ${pct} %. Es treffen ${N} Elektronen ein. Wie viele sind im Mittel ${through ? 'durchgekommen' : 'zurückgeworfen worden'}?`
        : `The transmission probability of a barrier is T = ${pct} %. ${N} electrons arrive. How many, on average, ${through ? 'get through' : 'are reflected'}?`,
    ),
    answer: n,
    tol: 0,
    solution: both((l) =>
      l === 'de'
        ? `${through ? 'T' : 'R = 1 − T'} = ${through ? pct : 100 - pct} %, also ${N} · ${through ? pct : 100 - pct} % = ${n}. Jeder einzelne Versuch ist zufällig, nur der Mittelwert liegt fest.`
        : `${through ? 'T' : 'R = 1 − T'} = ${through ? pct : 100 - pct} %, so ${N} · ${through ? pct : 100 - pct} % = ${n}. Every single trial is random; only the average is fixed.`,
    ),
    photos: photo('zaehlrohr', 'wafer', 'diode', 'chip', 'sdkarte', 'usbstick'),
    sketch: 'count',
  };
}

const MICRO: Concept[] = [
  {
    q: txt('Die Spitze eines Rastertunnelmikroskops fährt bei konstantem Strom über die Probe. Was macht sie über einem aufgesetzten Atom?', 'The tip of a tunnelling microscope scans at constant current. What does it do over an adatom?'),
    right: txt('Sie wird angehoben, damit der Abstand gleich bleibt.', 'It is raised so that the gap stays the same.'),
    wrong: [txt('Sie senkt sich und bleibt dort stehen.', 'It goes down and stops there.'), txt('Sie bleibt genau auf gleicher Höhe.', 'It stays at exactly the same height.'), txt('Sie berührt das Atom.', 'It touches the atom.')],
    why: txt('Näher am Atom würde mehr Strom fließen. Die Regelung zieht die Spitze zurück; die Höhe wird zum Bild.', 'Closer to the atom more current would flow. The feedback pulls the tip back; the height becomes the image.'),
  },
  {
    q: txt('Was zeigt das Bild eines Rastertunnelmikroskops eigentlich?', 'What does the image of a tunnelling microscope actually show?'),
    right: txt('vor allem die Verteilung der Elektronen an der Oberfläche', 'mainly the distribution of electrons at the surface'),
    wrong: [txt('ein Foto der Atomkerne', 'a photo of the atomic nuclei'), txt('die Farbe der einzelnen Atome', 'the colour of single atoms'), txt('die Temperatur der Probe', 'the temperature of the sample')],
    why: txt('Der Strom hängt davon ab, wie dicht die Elektronen an der Spitze sind. Eine fremde Atomsorte kann heller oder dunkler erscheinen, auch wenn sie gleich hoch sitzt.', 'The current depends on the electron density near the tip. A different kind of atom can look brighter or darker even at the same height.'),
  },
  {
    q: txt('Warum arbeitet das Mikroskop oft im Vakuum und bei tiefer Temperatur?', 'Why is the microscope often used in vacuum and at low temperature?'),
    right: txt('saubere Oberfläche und kaum Wärmebewegung der Atome', 'a clean surface and hardly any thermal motion of the atoms'),
    wrong: [txt('weil Elektronen in Luft nicht tunneln können', 'because electrons cannot tunnel in air'), txt('weil sonst kein Strom fließt', 'because otherwise no current flows'), txt('damit die Atome schwerer werden', 'so that the atoms become heavier')],
    why: txt('Tunneln geht auch in Luft, aber Gasmoleküle verschmutzen die Probe und Wärme verwackelt das Bild.', 'Tunnelling also works in air, but gas molecules contaminate the sample and heat blurs the image.'),
  },
];
const microTask = (rand: Rand, round: number): Body => conceptBody(MICRO, rand, round, photo('rtm', 'vakuum', 'spitze', 'graphit', 'piezo', 'wolfram'), 'barrier');

/* ---------------- Erhöhtes Niveau ---------------- */

function kappaTask(rand: Rand, round: number): Body {
  const V = pick([4, 4.5, 5, 5.5, 6, 8] as const, rand);
  const E = pick([0.5, 1, 1.5, 2, 2.5, 3] as const, rand) + (round % 2) * 0.25;
  const k = kappa(E, V);
  const ans = roundTo(k, 2);
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Elektron mit E = ${nf(E, 2, l)} eV trifft auf eine ${nf(V, 1, l)} eV hohe Barriere. Berechne die Abklingkonstante κ in nm^{−1}. (ħ^{2}/(2m_{e}) = ${fx(H2M, 4, l)} eV·nm^{2})`
        : `An electron with E = ${nf(E, 2, l)} eV hits a barrier of height ${nf(V, 1, l)} eV. Calculate the decay constant κ in nm^{−1}. (ħ^{2}/(2m_{e}) = ${fx(H2M, 4, l)} eV·nm^{2})`,
    ),
    answer: ans,
    unit: 'nm⁻¹',
    tol: 0.005,
    solution: both((l) => `κ = √((V − E)/(ħ^{2}/2m_{e})) = √(${nf(V - E, 2, l)} / ${fx(H2M, 4, l)}) nm^{−1} ≈ ${fx(ans, 2, l)} nm^{−1}.`),
    photos: photo('germanium', 'chip', 'wafer', 'lupe', 'rtm', 'diode'),
    sketch: 'barrier',
  };
}

function approxTask(rand: Rand, round: number): Body {
  const k = pick([6, 7, 8, 9, 10] as const, rand) + (round % 2) * 0.5;
  const d = pick([0.2, 0.25, 0.3, 0.4] as const, rand);
  const T = Math.exp(-2 * k * d) * 100;
  const ans = roundTo(T, digitsFor(T));
  return {
    question: both((l) =>
      l === 'de'
        ? `Schätze die Durchlasswahrscheinlichkeit einer dicken Barriere mit der Näherung ohne Vorfaktor. κ = ${nf(k, 1, l)} nm^{−1}, Breite d = ${nf(d, 2, l)} nm. Ergebnis in %.`
        : `Estimate the transmission probability of a thick barrier with the approximation without prefactor. κ = ${nf(k, 1, l)} nm^{−1}, width d = ${nf(d, 2, l)} nm. Result in %.`,
    ),
    answer: ans,
    unit: '%',
    tol: 0.02,
    solution: both((l) => `T ≈ e^{−2κd} = e^{−2·${nf(k, 1, l)}·${nf(d, 2, l)}} = e^{−${nf(2 * k * d, 2, l)}} ≈ ${nf(ans, digitsFor(T), l)} %.`),
    photos: photo('sdkarte', 'usbstick', 'chip', 'ssd', 'wafer', 'diode'),
    sketch: 'barrier',
  };
}

function exactTask(rand: Rand, round: number): Body {
  const V = pick([4, 5, 6] as const, rand);
  const E = pick([1, 2, 3] as const, rand);
  const d = pick([0.2, 0.3, 0.4, 0.5] as const, rand) + (round % 2) * 0.05;
  const k = roundTo(kappa(E, V), 2);
  const s = Math.sinh(k * d);
  const T = 100 / (1 + (V * V * s * s) / (4 * E * (V - E)));
  const ans = roundTo(T, digitsFor(T));
  return {
    question: both((l) =>
      l === 'de'
        ? `Berechne die genaue Durchlasswahrscheinlichkeit der Rechteckbarriere: E = ${E} eV, V = ${V} eV, d = ${nf(d, 2, l)} nm, κ = ${fx(k, 2, l)} nm^{−1}. Ergebnis in %.`
        : `Calculate the exact transmission probability of the rectangular barrier: E = ${E} eV, V = ${V} eV, d = ${nf(d, 2, l)} nm, κ = ${fx(k, 2, l)} nm^{−1}. Result in %.`,
    ),
    answer: ans,
    unit: '%',
    tol: 0.02,
    solution: both((l) =>
      `T = 1 / (1 + V^{2}·sinh^{2}(κd) / (4E(V − E))), κd = ${nf(k * d, 3, l)}, sinh(κd) = ${fx(s, 3, l)} → T ≈ ${nf(ans, digitsFor(T), l)} %.`,
    ),
    photos: photo('wafer', 'chip', 'germanium', 'steckbrett', 'diode', 'batterie'),
    sketch: 'barrier',
  };
}

function ratioTask(rand: Rand, round: number): Body {
  const k = pick([7, 8, 9, 10] as const, rand) + (round % 2) * 0.5;
  const d1 = pick([0.3, 0.4, 0.5] as const, rand);
  const dd = pick([0.1, 0.2] as const, rand);
  const f = Math.exp(2 * k * dd);
  const ans = roundTo(f, digitsFor(f));
  return {
    question: both((l) =>
      l === 'de'
        ? `Eine Barriere (κ = ${nf(k, 1, l)} nm^{−1}) wird von ${nf(d1, 2, l)} nm auf ${nf(d1 + dd, 2, l)} nm verbreitert. Um welchen Faktor wird T kleiner? (Näherung für dicke Barrieren)`
        : `A barrier (κ = ${nf(k, 1, l)} nm^{−1}) is widened from ${nf(d1, 2, l)} nm to ${nf(d1 + dd, 2, l)} nm. By what factor does T get smaller? (thick barrier approximation)`,
    ),
    answer: ans,
    tol: 0.02,
    solution: both((l) => (l === 'de' ? `T ~ e^{−2κd}. Der Faktor hängt nur vom Zuwachs Δd = ${nf(dd, 2, l)} nm ab: e^{2κΔd} = e^{${nf(2 * k * dd, 2, l)}} ≈ ${nf(ans, digitsFor(f), l)}. Nicht doppelt so klein!` : `T ~ e^{−2κd}. The factor depends only on the increase Δd = ${nf(dd, 2, l)} nm: e^{2κΔd} = e^{${nf(2 * k * dd, 2, l)}} ≈ ${nf(ans, digitsFor(f), l)}. Not just twice as small!`)),
    photos: photo('berg', 'wafer', 'blei', 'papier', 'chip', 'gold'),
    sketch: 'barrier',
  };
}

function alphaTask(rand: Rand, round: number): Body {
  const n = NUCLIDES[Math.floor(rand() * NUCLIDES.length)]!;
  const Zd = n.Z - 2;
  const turn = round % 2 === 0;
  const R = 9.1;
  const value = turn ? (2 * Zd * COULOMB) / n.Q : (2 * Zd * COULOMB) / R;
  const ans = roundTo(value, 1);
  return {
    question: both((l) =>
      turn
        ? l === 'de'
          ? `${n.name} sendet ein Alphateilchen mit Q = ${nf(n.Q, 3, l)} MeV aus; der Tochterkern hat Z = ${Zd}. In welcher Entfernung r_{c} hätte ein klassisches Teilchen am Coulombwall gerade keine Bewegungsenergie mehr? (e^{2}/(4πε_{0}) = 1,44 MeV·fm) Ergebnis in fm.`
          : `${n.name} emits an alpha particle with Q = ${nf(n.Q, 3, l)} MeV; the daughter has Z = ${Zd}. At what distance r_{c} would a classical particle at the Coulomb wall have no kinetic energy left? (e^{2}/(4πε_{0}) = 1.44 MeV·fm) Result in fm.`
        : l === 'de'
          ? `${n.name}: Der Tochterkern hat Z = ${Zd}. Wie hoch ist der Coulombwall für das Alphateilchen (Ladung 2e) im Abstand R = ${nf(R, 1, l)} fm? (e^{2}/(4πε_{0}) = 1,44 MeV·fm) Ergebnis in MeV.`
          : `${n.name}: the daughter has Z = ${Zd}. How high is the Coulomb wall for the alpha particle (charge 2e) at distance R = ${nf(R, 1, l)} fm? (e^{2}/(4πε_{0}) = 1.44 MeV·fm) Result in MeV.`,
    ),
    answer: ans,
    unit: turn ? 'fm' : 'MeV',
    tol: 0.01,
    solution: both((l) => {
      const x = turn ? nf(n.Q, 3, l) : nf(R, 1, l);
      const unit = turn ? 'fm' : 'MeV';
      return `${turn ? 'r_{c} = 2·Z·e^{2}/(4πε_{0}·Q)' : 'V(R) = 2·Z·e^{2}/(4πε_{0}·R)'} = 2·${Zd}·1${l === 'de' ? ',' : '.'}44 / ${x} ≈ ${fx(ans, 1, l)} ${unit}.`;
    }),
    photos: photo('uranerz', 'gluehstrumpf', 'granit', 'zaehlrohr', 'papier', 'blei'),
    sketch: 'alpha',
  };
}

const WORLD: Concept[] = [
  {
    q: txt('Wie können Protonen in der Sonne verschmelzen, obwohl ihre Wärmeenergie weit unter der Höhe des Coulombwalls liegt?', 'How can protons fuse in the Sun although their thermal energy is far below the Coulomb wall?'),
    right: txt('Sie tunneln durch den Wall; die wenigen schnellsten haben die besten Chancen.', 'They tunnel through the wall; the few fastest have the best chance.'),
    wrong: [txt('Die Sonne ist heiß genug, alle Protonen klettern darüber.', 'The Sun is hot enough that all protons climb over it.'), txt('Protonen stoßen sich gar nicht ab.', 'Protons do not repel each other at all.'), txt('Die Gravitation hebt den Wall auf.', 'Gravity removes the wall.')],
    why: txt('kT ≈ 1,4 keV, der Wall rund 1000 keV. Ohne Tunneln wäre die Sonne viel zu kalt.', 'kT ≈ 1.4 keV, the wall about 1000 keV. Without tunnelling the Sun would be far too cold.'),
  },
  {
    q: txt('Ein Flash-Speicher hält Daten jahrelang. Warum geht die Ladung trotz Tunneleffekt kaum verloren?', 'A flash memory keeps data for years. Why is the charge hardly lost despite tunnelling?'),
    right: txt('Die Oxidschicht ist ohne angelegte Spannung so dick, dass die Wahrscheinlichkeit winzig ist.', 'Without applied voltage the oxide layer is so thick that the probability is tiny.'),
    wrong: [txt('Elektronen können durch Festkörper nie tunneln.', 'Electrons can never tunnel through solids.'), txt('Die Ladung ist magnetisch festgehalten.', 'The charge is held magnetically.'), txt('Eine Batterie im Stick ersetzt sie ständig.', 'A battery in the stick keeps replacing it.')],
    why: txt('Erst eine Spannung macht die Barriere schräg und dünner; dann tunneln die Elektronen beim Schreiben oder Löschen.', 'Only a voltage tilts and thins the barrier; then electrons tunnel during writing or erasing.'),
  },
  {
    q: txt('Warum haben Alphastrahler so verschiedene Halbwertszeiten (Mikrosekunden bis Milliarden Jahre)?', 'Why do alpha emitters have such different half-lives (microseconds to billions of years)?'),
    right: txt('Schon wenig mehr Energie macht den Wall dünner; die Tunnelwahrscheinlichkeit ändert sich exponentiell.', 'A little more energy makes the wall thinner; the tunnelling probability changes exponentially.'),
    wrong: [txt('Die Kerne warten eine feste Zeit, die von der Masse abhängt.', 'Nuclei wait a fixed time that depends on the mass.'), txt('Die Halbwertszeit hängt nur von der Temperatur ab.', 'The half-life depends only on temperature.'), txt('Alphateilchen schwererer Kerne sind langsamer und brauchen länger zum Hinausfliegen.', 'Alpha particles of heavier nuclei are slower and take longer to fly out.')],
    why: txt('Geiger und Nuttall fanden den Zusammenhang, Gamow erklärte ihn 1928 mit dem Tunneleffekt.', 'Geiger and Nuttall found the relation; Gamow explained it in 1928 with tunnelling.'),
  },
  {
    q: txt('Was ist an einer Tunneldiode besonders?', 'What is special about a tunnel diode?'),
    right: txt('In einem Bereich sinkt der Strom, wenn die Spannung steigt.', 'In one range the current falls when the voltage rises.'),
    wrong: [txt('Sie leitet überhaupt nur in Sperrrichtung.', 'It conducts only in reverse direction.'), txt('Sie leuchtet beim Tunneln hell.', 'It glows brightly while tunnelling.'), txt('Ihr Strom hängt nicht von der Spannung ab.', 'Its current does not depend on the voltage.')],
    why: txt('Stehen sich die Energiebereiche nicht mehr gegenüber, können weniger Elektronen tunneln. Man spricht von negativem differentiellem Widerstand.', 'When the energy ranges no longer face each other fewer electrons can tunnel. This is called negative differential resistance.'),
  },
];
const worldTask = (rand: Rand, round: number): Body => conceptBody(WORLD, rand, round, photo('sonne', 'usbstick', 'uranerz', 'diode', 'tokamak', 'sdkarte'), 'alpha');

const BUILDERS: ((rand: Rand, round: number) => Body)[] = [classicTask, decayTask, afterTask, currentTask, countTask, microTask, kappaTask, approxTask, exactTask, ratioTask, alphaTask, worldTask];

export function makeTask(n: number): Task {
  const nr = Number.isFinite(n) ? Math.max(1, Math.min(MAX_TASK, Math.floor(n))) : 1;
  const kind = (nr - 1) % TASK_COUNT;
  const round = Math.floor((nr - 1) / TASK_COUNT);
  const rand = seededRandom(nr * 6151 + 977);
  rand();
  return { n: nr, kind, level: kind < 6 ? 'basic' : 'advanced', ...BUILDERS[kind]!(rand, round) };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

export function checkTask(task: Task, answer: string): Verdict {
  answer = joinThousands(answer, task.answer);
  const s = String(answer).trim();
  if (task.options) {
    const i = /^\d$/.test(s) ? Number(s) - 1 : -1;
    if (i < 0 || i >= task.options.length) return 'invalid';
    return i === task.answer ? 'ok' : 'wrong';
  }
  const t = s
    .replace(/\s/g, '')
    .replace(/(nm⁻¹|nm\^-1|1\/nm|MeV|nA|fm|%)$/, '')
    .replace(',', '.')
    .replace('−', '-');
  if (!/^-?\d+(\.\d+)?$/.test(t)) return 'invalid';
  const a = Math.abs(task.answer);
  const tolerance = task.tol === 0 ? 0 : Math.max(a * task.tol, Math.min(0.0005, a * 0.02));
  return Math.abs(Number(t) - task.answer) <= tolerance + 1e-9 ? 'ok' : 'wrong';
}
