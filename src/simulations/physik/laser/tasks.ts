/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { formatNumber, seededRandom } from '../../../sim-core';
import { boltzmannRatio, echoTime, modeSpacing, photonEnergy, thresholdGain, C, H, TRANSITIONS } from './model';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;
export const MAX_TASK = 999;

export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });

export interface TaskPhoto {
  key: ImageKey;
  caption: Txt;
}

export type Sketch = 'levels' | 'echo' | 'spot' | 'cavity' | 'photons' | 'eye';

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
  solution: Txt;
  photos: TaskPhoto[];
  /** Skizze ohne Lösungswerte. */
  sketch: Sketch;
}

type Body = Omit<Task, 'n' | 'kind' | 'level'>;
type Rand = () => number;

const pick = <T>(list: readonly T[], rand: Rand): T => list[Math.floor(rand() * list.length)]!;
const both = (f: (l: 'de' | 'en') => string): Txt => ({ de: f('de'), en: f('en') });
/** Feste Nachkommastellen (Nullen bleiben stehen). */
const fx = (x: number, digits: number, l: 'de' | 'en') => formatNumber(x, l, { decimals: digits, fixed: true });
const nf = (x: number, digits: number, l: 'de' | 'en') => formatNumber(x, l, { decimals: digits });
const photo = (key: ImageKey, de: string, en: string): TaskPhoto => ({ key, caption: txt(de, en) });
export const round2 = (x: number): number => Math.round((x + Number.EPSILON) * 100) / 100;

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

function conceptBody(list: readonly Concept[], rand: Rand, round: number, photos: TaskPhoto[], sketch: Sketch): Body {
  const c = list[round % list.length]!;
  const options = shuffle([c.right, ...c.wrong], rand);
  return { question: c.q, options, answer: options.indexOf(c.right), solution: c.why, photos, sketch };
}

/* ---------------- Grundniveau ---------------- */

function energyTask(rand: Rand, round: number): Body {
  const nm = pick([405, 450, 532, 589, 632.8, 650, 694.3, 808, 1064] as const, rand) + (round % 3 === 2 ? 2 : 0);
  const E = photonEnergy(nm);
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Laser sendet Licht der Wellenlänge λ = ${nf(nm, 1, l)} nm aus. Welche Energie hat ein Photon in eV? (h·c ≈ 1239,84 eV·nm)`
        : `A laser emits light of wavelength λ = ${nf(nm, 1, l)} nm. What is the energy of one photon in eV? (h·c ≈ 1239.84 eV·nm)`,
    ),
    answer: round2(E),
    unit: 'eV',
    solution: both((l) => (l === 'de' ? `E = h·c/λ = 1239,84 eV·nm / ${nf(nm, 1, l)} nm ≈ ${fx(E, 2, l)} eV.` : `E = h·c/λ = 1239.84 eV·nm / ${nf(nm, 1, l)} nm ≈ ${fx(E, 2, l)} eV.`)),
    photos: [photo('pointer', 'Laserpointer (aus)', 'laser pointer (off)'), photo('prisma', 'Spektrum', 'spectrum'), photo('diode', 'Laserdiode', 'laser diode')],
    sketch: 'photons',
  };
}

const PROCESS_CONCEPTS: Concept[] = [
  {
    q: txt('Ein Photon passender Energie trifft ein angeregtes Atom. Was kann geschehen?', 'A photon of matching energy hits an excited atom. What can happen?'),
    right: txt('Stimulierte Emission: Ein zweites, gleiches Photon entsteht und das Atom geht in den Grundzustand.', 'Stimulated emission: a second identical photon appears and the atom drops to the ground state.'),
    wrong: [txt('Das Atom nimmt das Photon auf und wird noch stärker angeregt, das Licht verschwindet immer.', 'The atom absorbs the photon into a higher state and the light always vanishes.'), txt('Aus dem Photon entstehen zwei Photonen ohne Änderung am Atom.', 'The photon splits into two while the atom stays unchanged.'), txt('Das Atom sendet ein Photon in eine zufällige Richtung mit anderer Farbe aus.', 'The atom emits a photon of another colour in a random direction.')],
    why: txt('Das angeregte Atom gibt seine Energie ab. Richtung, Frequenz und Phase des neuen Photons gleichen dem eintreffenden.', 'The excited atom gives up its energy. Direction, frequency and phase of the new photon match the incoming one.'),
  },
  {
    q: txt('Wodurch unterscheidet sich die spontane von der stimulierten Emission?', 'How does spontaneous differ from stimulated emission?'),
    right: txt('Sie geschieht ohne Anstoß, in zufällige Richtung und mit zufälliger Phase.', 'It happens without a push, in a random direction and with random phase.'),
    wrong: [txt('Sie erzeugt Licht mit höherer Energie als der Niveauabstand.', 'It produces light with more energy than the level spacing.'), txt('Sie geschieht nur im Grundzustand.', 'It only happens in the ground state.'), txt('Sie braucht immer zwei Photonen.', 'It always needs two photons.')],
    why: txt('Nur beim Anstoß durch ein Photon sind Richtung und Phase vorgegeben.', 'Only when pushed by a photon are direction and phase fixed.'),
  },
  {
    q: txt('Woher kommt die Energie des zweiten Photons bei der stimulierten Emission?', 'Where does the energy of the second photon in stimulated emission come from?'),
    right: txt('aus dem angeregten Atom', 'from the excited atom'),
    wrong: [txt('aus dem eintreffenden Photon, das sich teilt', 'from the incoming photon splitting'), txt('sie entsteht neu, die Energie ist nicht erhalten', 'it appears from nowhere, energy is not conserved'), txt('aus den Spiegeln', 'from the mirrors')],
    why: txt('Vorher: angeregtes Atom und ein Photon. Nachher: Atom im Grundzustand und zwei Photonen. Die Summe bleibt gleich.', 'Before: excited atom and one photon. After: atom in the ground state and two photons. The total stays the same.'),
  },
];
const processTask = (rand: Rand, round: number): Body => conceptBody(PROCESS_CONCEPTS, rand, round, [photo('neon', 'Leuchtröhre', 'discharge tube'), photo('natrium', 'Natriumlampe', 'sodium lamp'), photo('hene', 'He-Ne-Röhre', 'He–Ne tube')], 'levels');

function distanceTask(rand: Rand, round: number): Body {
  const d = 5 + ((round * 3 + Math.floor(rand() * 5) * 4) % 45);
  const t = echoTime(d) * 1e9;
  const shown = Math.round(t * 10) / 10;
  const dist = (C * shown * 1e-9) / 2;
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Laser-Entfernungsmesser misst, dass ein Puls nach t = ${fx(shown, 1, l)} ns zurückkommt. Wie weit ist das Ziel entfernt (in m)? (c ≈ 3,00·10⁸ m/s reicht)`
        : `A laser distance meter finds that a pulse returns after t = ${fx(shown, 1, l)} ns. How far away is the target (in m)? (c ≈ 3.00·10⁸ m/s is enough)`,
    ),
    answer: round2(dist),
    unit: 'm',
    solution: both((l) => (l === 'de' ? `Der Puls läuft hin und zurück: d = c·t/2 = 3,00·10⁸ m/s · ${fx(shown, 1, l)}·10⁻⁹ s / 2 ≈ ${fx(dist, 2, l)} m.` : `The pulse travels there and back: d = c·t/2 = 3.00·10⁸ m/s · ${fx(shown, 1, l)}·10⁻⁹ s / 2 ≈ ${fx(dist, 2, l)} m.`)),
    photos: [photo('messer', 'Entfernungsmesser', 'distance meter'), photo('wand', 'Ziel', 'target'), photo('lineal', 'zum Vergleich', 'for comparison')],
    sketch: 'echo',
  };
}

const LASER_CONCEPTS: Concept[] = [
  {
    q: txt('Welche Aussage über Laserlicht ist richtig?', 'Which statement about laser light is correct?'),
    right: txt('Es hat eine schmale Linie und eine geringe, aber nicht null betragende Strahlaufweitung.', 'It has a narrow line and a small but non-zero beam divergence.'),
    wrong: [txt('Es ist mathematisch genau eine einzige Wellenlänge.', 'It is mathematically exactly one single wavelength.'), txt('Der Strahl läuft völlig parallel, egal wie dünn er ist.', 'The beam stays perfectly parallel however thin it is.'), txt('Es ist immer weiß.', 'It is always white.')],
    why: txt('Jede Linie hat eine Breite, und Beugung öffnet jeden Strahl ein wenig.', 'Every line has a width, and diffraction opens every beam a little.'),
  },
  {
    q: txt('Was bedeutet Besetzungsinversion?', 'What does population inversion mean?'),
    right: txt('Im oberen Laserniveau sind mehr Atome als im unteren.', 'There are more atoms in the upper laser level than in the lower one.'),
    wrong: [txt('Alle Atome sind im Grundzustand.', 'All atoms are in the ground state.'), txt('Die Atome tauschen ihre Plätze.', 'The atoms swap places.'), txt('Die Photonen laufen rückwärts.', 'The photons run backwards.')],
    why: txt('Erst dann wird Licht häufiger verstärkt als absorbiert.', 'Only then is light amplified more often than absorbed.'),
  },
  {
    q: txt('Wozu dienen die Spiegel eines Lasers?', 'What are the mirrors of a laser for?'),
    right: txt('Sie führen das Licht immer wieder durch das Medium, ein Teil verlässt den Resonator.', 'They send the light through the medium again and again; a part leaves the resonator.'),
    wrong: [txt('Sie erzeugen die Energie für den Laser.', 'They generate the energy for the laser.'), txt('Sie ändern die Farbe des Lichts.', 'They change the colour of the light.'), txt('Sie pumpen die Atome an.', 'They pump the atoms.')],
    why: txt('Die Energie kommt vom Pumpen; die Spiegel sorgen für viele Durchgänge.', 'The energy comes from pumping; the mirrors provide many passes.'),
  },
];
const laserTask = (rand: Rand, round: number): Body => conceptBody(LASER_CONCEPTS, rand, round, [photo('optiklaser', 'Laser', 'laser'), photo('spiegel', 'Spiegel', 'mirror'), photo('rubin', 'Rubin', 'ruby')], 'cavity');

function spotTask(rand: Rand, round: number): Body {
  const D = 5 + ((round * 5 + Math.floor(rand() * 4) * 5) % 50);
  const th = pick([0.5, 0.8, 1, 1.5] as const, rand);
  const d0 = pick([1, 2] as const, rand);
  const d = d0 + th * D;
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Laserstrahl tritt mit ${d0} mm Durchmesser aus und öffnet sich unter dem (vollen) Winkel θ = ${nf(th, 1, l)} mrad. Näherung d ≈ d₀ + θ·D: Wie groß ist der Fleck in ${D} m Entfernung, in mm?`
        : `A laser beam leaves with diameter ${d0} mm and opens at the (full) angle θ = ${nf(th, 1, l)} mrad. Using d ≈ d₀ + θ·D, how large is the spot ${D} m away, in mm?`,
    ),
    answer: round2(d),
    unit: 'mm',
    solution: both((l) => (l === 'de' ? `θ·D = ${nf(th, 1, l)} mrad · ${D} m = ${nf(th * D, 1, l)} mm (1 mrad·1 m = 1 mm), dazu d₀ = ${d0} mm: d ≈ ${fx(d, 1, l)} mm.` : `θ·D = ${nf(th, 1, l)} mrad · ${D} m = ${nf(th * D, 1, l)} mm (1 mrad·1 m = 1 mm), plus d₀ = ${d0} mm: d ≈ ${fx(d, 1, l)} mm.`)),
    photos: [photo('lineal', 'messen', 'measure'), photo('hene', 'He-Ne-Laser', 'He–Ne laser'), photo('wand', 'Wand', 'wall')],
    sketch: 'spot',
  };
}

const SAFETY_CONCEPTS: Concept[] = [
  {
    q: txt('Warum kann schon ein schwacher Laser für das Auge gefährlich sein?', 'Why can even a weak laser be dangerous for the eye?'),
    right: txt('Das Auge bündelt den Strahl auf einen winzigen Fleck der Netzhaut: hohe Leistung pro Fläche.', 'The eye focuses the beam onto a tiny spot on the retina: high power per area.'),
    wrong: [txt('Die Gesamtleistung ist so groß wie die einer Lampe mit 100 W.', 'Its total power equals that of a 100 W bulb.'), txt('Laserlicht ist radioaktiv.', 'Laser light is radioactive.'), txt('Nur unsichtbares Licht kann schaden.', 'Only invisible light can do harm.')],
    why: txt('Entscheidend ist die Leistungsdichte auf der Netzhaut, nicht die Gesamtleistung.', 'What counts is the power density on the retina, not the total power.'),
  },
  {
    q: txt('Ein Strahl soll gezeigt werden. Was ist richtig?', 'A beam is to be shown. What is right?'),
    right: txt('Nie in den Strahl sehen und ihn nie auf Menschen, Tiere oder Fahrzeuge richten.', 'Never look into it and never point it at people, animals or vehicles.'),
    wrong: [txt('Kurz hineinschauen ist bei jedem Laser unbedenklich.', 'A quick look into any laser is harmless.'), txt('Auf Spiegel richten ist am sichersten.', 'Pointing it at mirrors is safest.'), txt('Bei Dunkelheit kann man ihn näher ans Auge halten.', 'In the dark it can be held closer to the eye.')],
    why: txt('Auch Spiegelungen leiten den Strahl ins Auge; die Pupille ist im Dunkeln größer.', 'Reflections also send the beam into the eye; the pupil is larger in the dark.'),
  },
];
const safetyTask = (rand: Rand, round: number): Body => conceptBody(SAFETY_CONCEPTS, rand, round, [photo('warnschild', 'Warnzeichen', 'warning sign'), photo('brille', 'Schutzbrille', 'goggles'), photo('auge', 'Auge', 'eye')], 'eye');

/* ---------------- Erhöhtes Niveau ---------------- */

function boltzmannTask(rand: Rand, round: number): Body {
  const id = pick(['hene', 'rubin', 'ndyag'] as const, rand);
  const gap = Number(photonEnergy(TRANSITIONS[id].nm).toFixed(2));
  const T = pick([5000, 6000, 8000, 10000, 12000] as const, rand) + (round % 2) * 500;
  const pc = boltzmannRatio(gap, T) * 100;
  return {
    question: both((l) =>
      l === 'de'
        ? `Zwei Niveaus haben den Abstand ΔE = ${fx(gap, 2, l)} eV. Wie groß ist N₂/N₁ (in %) im Wärmegleichgewicht bei T = ${T} K? (k = 8,617·10⁻⁵ eV/K)`
        : `Two levels are ΔE = ${fx(gap, 2, l)} eV apart. What is N₂/N₁ (in %) in thermal equilibrium at T = ${T} K? (k = 8.617·10⁻⁵ eV/K)`,
    ),
    answer: round2(pc),
    unit: '%',
    solution: both((l) =>
      l === 'de'
        ? `N₂/N₁ = exp(−ΔE/(k·T)) = exp(−${fx(gap, 2, l)} / (8,617·10⁻⁵ · ${T})) ≈ ${fx(pc, 2, l)} %. Immer unter 100 %: keine Inversion.`
        : `N₂/N₁ = exp(−ΔE/(k·T)) = exp(−${fx(gap, 2, l)} / (8.617·10⁻⁵ · ${T})) ≈ ${fx(pc, 2, l)} %. Always below 100 %: no inversion.`,
    ),
    photos: [photo('sonne', 'sehr heiß', 'very hot'), photo('halogen', 'heißer Draht', 'hot wire'), photo('blech', 'Metall', 'metal')],
    sketch: 'levels',
  };
}

function pumpTask(rand: Rand, round: number): Body {
  const r = pick([2, 3, 4, 5] as const, rand) + (round % 3) * 0.5;
  const inv = ((r - 1) / (r + 1)) * 100;
  return {
    question: both((l) =>
      l === 'de'
        ? `Drei-Niveau-System (Pumpniveau leert sich sehr schnell): Die Pumprate ist das ${nf(r, 1, l)}-Fache der spontanen Rate. Wie groß ist (N₂ − N₁)/N in %?`
        : `Three-level system (the pump level empties very fast): the pump rate is ${nf(r, 1, l)} times the spontaneous rate. What is (N₂ − N₁)/N in %?`,
    ),
    answer: round2(inv),
    unit: '%',
    solution: both((l) =>
      l === 'de'
        ? `N₂/N = r/(1 + r), N₁/N = 1/(1 + r). Differenz (r − 1)/(r + 1) = ${nf(r - 1, 1, l)}/${nf(r + 1, 1, l)} ≈ ${fx(inv, 2, l)} %.`
        : `N₂/N = r/(1 + r), N₁/N = 1/(1 + r). Difference (r − 1)/(r + 1) = ${nf(r - 1, 1, l)}/${nf(r + 1, 1, l)} ≈ ${fx(inv, 2, l)} %.`,
    ),
    photos: [photo('rubin', 'Rubin', 'ruby'), photo('blitz', 'Blitzlampe', 'flash lamp'), photo('ndyag', 'Laserkristall', 'laser crystal')],
    sketch: 'levels',
  };
}

function modeTask(rand: Rand, round: number): Body {
  const L = pick([15, 20, 25, 30, 40, 50, 60, 75, 100] as const, rand) + (round % 2) * 2;
  const dnu = modeSpacing(L / 100) / 1e6;
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Resonator ist ${L} cm lang. Welchen Frequenzabstand haben benachbarte Moden, in MHz? (c ≈ 2,998·10⁸ m/s)`
        : `A resonator is ${L} cm long. What is the frequency spacing of neighbouring modes, in MHz? (c ≈ 2.998·10⁸ m/s)`,
    ),
    answer: round2(dnu),
    unit: 'MHz',
    solution: both((l) => (l === 'de' ? `Δν = c/(2L) = 2,998·10⁸ m/s / (2·${nf(L / 100, 2, l)} m) ≈ ${fx(dnu, 1, l)} MHz.` : `Δν = c/(2L) = 2.998·10⁸ m/s / (2·${nf(L / 100, 2, l)} m) ≈ ${fx(dnu, 1, l)} MHz.`)),
    photos: [photo('hene', 'He-Ne-Röhre', 'He–Ne tube'), photo('spiegel', 'Spiegel', 'mirror'), photo('oszilloskop', 'messen', 'measure')],
    sketch: 'cavity',
  };
}

function thresholdTask(rand: Rand, round: number): Body {
  const R = pick([92, 94, 95, 96, 98, 99] as const, rand) + (round % 2) * 0.5;
  const g = thresholdGain(R / 100, 0) * 100;
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Resonator hat einen 100-%-Spiegel und einen Auskoppelspiegel mit R = ${fx(R, 1, l)} %, sonst keine Verluste. Wie groß muss die Verstärkung je Durchgang mindestens sein, in %?`
        : `A resonator has a 100 % mirror and an output mirror with R = ${fx(R, 1, l)} %, no other losses. What is the minimum gain per pass needed, in %?`,
    ),
    answer: round2(g),
    unit: '%',
    solution: both((l) =>
      l === 'de'
        ? `An der Schwelle gilt R·(1 + g)² = 1, also g = 1/√R − 1 = 1/√${fx(R / 100, 3, l)} − 1 ≈ ${fx(g, 2, l)} %.`
        : `At threshold R·(1 + g)² = 1, so g = 1/√R − 1 = 1/√${fx(R / 100, 3, l)} − 1 ≈ ${fx(g, 2, l)} %.`,
    ),
    photos: [photo('spiegel', 'Laserspiegel', 'laser mirror'), photo('optiklaser', 'Laser', 'laser'), photo('glasfaser', 'Faser', 'fibre')],
    sketch: 'cavity',
  };
}

function photonTask(rand: Rand, round: number): Body {
  const P = pick([1, 2, 3, 5] as const, rand) + (round % 2) * 0.5;
  const nm = pick([532, 632.8, 650, 1064] as const, rand);
  const n = (P * 1e-3 * nm * 1e-9) / (H * C) / 1e15;
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Laser gibt P = ${nf(P, 1, l)} mW bei λ = ${nf(nm, 1, l)} nm ab. Wie viele Photonen verlassen ihn pro Sekunde, in 10¹⁵? (h = 6,626·10⁻³⁴ J·s, c = 2,998·10⁸ m/s)`
        : `A laser delivers P = ${nf(P, 1, l)} mW at λ = ${nf(nm, 1, l)} nm. How many photons leave it per second, in 10¹⁵? (h = 6.626·10⁻³⁴ J·s, c = 2.998·10⁸ m/s)`,
    ),
    answer: round2(n),
    solution: both((l) =>
      l === 'de'
        ? `n = P/(h·c/λ) = P·λ/(h·c) = ${nf(P, 1, l)}·10⁻³ W · ${nf(nm, 1, l)}·10⁻⁹ m / (6,626·10⁻³⁴·2,998·10⁸ J·m) ≈ ${fx(n, 2, l)}·10¹⁵ pro Sekunde.`
        : `n = P/(h·c/λ) = P·λ/(h·c) = ${nf(P, 1, l)}·10⁻³ W · ${nf(nm, 1, l)}·10⁻⁹ m / (6.626·10⁻³⁴·2.998·10⁸ J·m) ≈ ${fx(n, 2, l)}·10¹⁵ per second.`,
    ),
    photos: [photo('pointer', 'Laserpointer (aus)', 'laser pointer (off)'), photo('diode', 'Laserdiode', 'laser diode'), photo('oszilloskop', 'Signal', 'signal')],
    sketch: 'photons',
  };
}

const RESONATOR_CONCEPTS: Concept[] = [
  {
    q: txt('Warum arbeiten Vier-Niveau-Laser mit viel weniger Pumpleistung als Drei-Niveau-Laser?', 'Why do four-level lasers need far less pump power than three-level lasers?'),
    right: txt('Das untere Laserniveau ist fast leer, schon wenige angeregte Atome ergeben eine Inversion.', 'The lower laser level is almost empty, so a few excited atoms already give inversion.'),
    wrong: [txt('Sie haben mehr Spiegel.', 'They have more mirrors.'), txt('Sie nutzen energiereichere Photonen als Pumplicht.', 'They use more energetic pump photons.'), txt('Die Besetzungsinversion ist dort nicht nötig.', 'Population inversion is not needed there.')],
    why: txt('Beim Drei-Niveau-Laser muss man erst die halbe Besetzung aus dem Grundzustand heben.', 'A three-level laser must first lift half of the population out of the ground state.'),
  },
  {
    q: txt('Die Verstärkung liegt knapp über der Schwelle. Man nimmt einen Auskoppelspiegel mit kleinerem R. Was passiert?', 'The gain is just above threshold. You use an output mirror with smaller R. What happens?'),
    right: txt('Der Laser kann ausgehen, weil die Schwelle steigt.', 'The laser may stop, because the threshold rises.'),
    wrong: [txt('Die Ausgangsleistung wird in jedem Fall größer.', 'The output power always increases.'), txt('Die Modenabstände werden kleiner.', 'The mode spacing shrinks.'), txt('Nichts, R ist für die Schwelle egal.', 'Nothing; R does not matter for the threshold.')],
    why: txt('Mehr Licht entkommt je Umlauf, also braucht es mehr Verstärkung.', 'More light escapes per round trip, so more gain is needed.'),
  },
  {
    q: txt('Kann man durch bloßes Erhitzen eine Besetzungsinversion erzeugen?', 'Can heating alone produce population inversion?'),
    right: txt('Nein, im Wärmegleichgewicht sind oben immer weniger Atome als unten.', 'No; in thermal equilibrium there are always fewer atoms up than down.'),
    wrong: [txt('Ja, ab der Temperatur der Sonne.', 'Yes, above the temperature of the Sun.'), txt('Ja, bei sehr hohem Druck.', 'Yes, at very high pressure.'), txt('Ja, wenn die Spiegel heiß sind.', 'Yes, if the mirrors are hot.')],
    why: txt('N₂/N₁ = exp(−ΔE/kT) ist für jede endliche Temperatur kleiner als 1.', 'N₂/N₁ = exp(−ΔE/kT) is below 1 at every finite temperature.'),
  },
];
const resonatorTask = (rand: Rand, round: number): Body => conceptBody(RESONATOR_CONCEPTS, rand, round, [photo('ndyag', 'Laserkristall', 'laser crystal'), photo('spiegel', 'Spiegel', 'mirror'), photo('blitz', 'Pumpe', 'pump')], 'levels');

const BUILDERS: ((rand: Rand, round: number) => Body)[] = [energyTask, processTask, distanceTask, laserTask, spotTask, safetyTask, boltzmannTask, pumpTask, modeTask, thresholdTask, photonTask, resonatorTask];

export function makeTask(n: number): Task {
  const nr = Number.isFinite(n) ? Math.max(1, Math.min(MAX_TASK, Math.floor(n))) : 1;
  const kind = (nr - 1) % TASK_COUNT;
  const round = Math.floor((nr - 1) / TASK_COUNT);
  const rand = seededRandom(nr * 7919 + 101);
  rand();
  return { n: nr, kind, level: kind < 6 ? 'basic' : 'advanced', ...BUILDERS[kind]!(rand, round) };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

export function checkTask(task: Task, answer: string): Verdict {
  const s = String(answer).trim();
  if (task.options) {
    const i = /^\d$/.test(s) ? Number(s) - 1 : -1;
    if (i < 0 || i >= task.options.length) return 'invalid';
    return i === task.answer ? 'ok' : 'wrong';
  }
  const t = s
    .replace(/\s/g, '')
    .replace(/(MHz|eV|mm|m|%)$/, '')
    .replace(',', '.')
    .replace('−', '-');
  if (!/^-?\d+(\.\d+)?$/.test(t)) return 'invalid';
  const tolerance = Math.max(0.005, Math.abs(task.answer) * 0.005);
  return Math.abs(Number(t) - task.answer) <= tolerance + 1e-9 ? 'ok' : 'wrong';
}

