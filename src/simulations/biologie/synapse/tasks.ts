/**
 * Übungsaufgaben „Synapse“: sechs Arten je Niveau, zusammen zwölf.
 * Zahlen, Bilder und falsche Antworten wechseln mit der Aufgabennummer.
 */
import { seededRandom } from '../../../sim-core';
import { PSP, STEPS, sum, type DrugId } from './model';
import { STRINGS, type TextKey } from './strings';

export type Loc = { de: string; en: string };
export type Level = 'grund' | 'erhoeht';
export type TaskKind = 'schritt' | 'danach' | 'wissen' | 'raum' | 'wirkung' | 'aussage' | 'bilanz' | 'feuer' | 'zeit' | 'wirkort' | 'folge' | 'deutung';

export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['schritt', 'danach', 'wissen', 'raum', 'wirkung', 'aussage'],
  erhoeht: ['bilanz', 'feuer', 'zeit', 'wirkort', 'folge', 'deutung'],
};

export interface SynapseTask {
  n: number;
  level: Level;
  kind: TaskKind;
  question: Loc;
  choices: Loc[] | null;
  /** Nummer der richtigen Antwort (ab 1) oder Zahlenwert */
  answer: number;
  tol: number;
  unit?: string;
  solution: Loc;
  /** Bild der Synapse zu diesem Augenblick */
  figure?: number;
  /** Ausgangswerte, mit denen Tests die Lösung nachrechnen */
  data: Record<string, number | string>;
}

const L = (de: string, en: string): Loc => ({ de, en });
const T = (k: TextKey): Loc => ({ de: STRINGS.de[k]!, en: STRINGS.en[k]! });
type Rand = () => number;
const pick = <A>(r: Rand, a: readonly A[]): A => a[Math.floor(r() * a.length) % a.length]!;

function mix<A>(r: Rand, items: readonly A[]): A[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Zahl in beiden Sprachen, ohne überflüssige Nullen */
export function num(x: number, lang: 'de' | 'en', digits = 1): string {
  const s = String(Number(x.toFixed(digits))).replace('-', '−');
  return lang === 'de' ? s.replace('.', ',') : s;
}

const RIGHT: readonly Loc[] = [
  L('Der Botenstoff bindet außen am Rezeptor und löst sich wieder.', 'The transmitter binds to the receptor from outside and comes off again.'),
  L('Durch den Spalt bewegt sich der Botenstoff durch Diffusion.', 'The transmitter moves through the cleft by diffusion.'),
  L('Ob ein Botenstoff erregt oder hemmt, hängt vom Rezeptor ab.', 'Whether a transmitter excites or inhibits depends on the receptor.'),
  L('Ca²⁺ löst das Verschmelzen der Vesikel aus.', 'Ca²⁺ triggers the fusion of the vesicles.'),
  L('Ein einzelnes EPSP reicht meist nicht für ein Aktionspotenzial.', 'A single EPSP is usually not enough for an action potential.'),
];
const WRONG: readonly Loc[] = [
  L('Der elektrische Strom springt über den Spalt.', 'The electric current jumps across the cleft.'),
  L('Der Botenstoff wandert in die nächste Zelle hinein.', 'The transmitter moves into the next cell.'),
  L('Mehr Botenstoff bedeutet immer mehr Erregung.', 'More transmitter always means more excitation.'),
  L('Vesikel sitzen auf beiden Seiten des Spalts.', 'Vesicles sit on both sides of the cleft.'),
  L('Alle Nervengifte wirken an derselben Stelle.', 'All nerve poisons act at the same place.'),
  L('Rezeptoren stellen den Botenstoff her.', 'Receptors produce the transmitter.'),
];

interface Meaning {
  q: Loc;
  right: Loc;
  wrong: readonly Loc[];
  why: Loc;
}
const KNOW: readonly Meaning[] = [
  {
    q: L('Warum läuft das Signal an der Synapse nur in eine Richtung?', 'Why does the signal at the synapse travel in only one direction?'),
    right: L('Vesikel gibt es nur auf der einen, Rezeptoren auf der anderen Seite.', 'Vesicles are only on one side, receptors on the other.'),
    wrong: [L('Der Strom fließt nur bergab.', 'The current only flows downhill.'), L('Der Spalt ist zu breit für den Rückweg.', 'The cleft is too wide for the way back.')],
    why: L('Botenstoff wird nur vom Endknöpfchen abgegeben. Nur die Zielzelle hat hier die passenden Rezeptoren.', 'Transmitter is released only by the terminal button. Only the target cell has the matching receptors here.'),
  },
  {
    q: L('Womit wird das Signal über den synaptischen Spalt gebracht?', 'What carries the signal across the synaptic cleft?'),
    right: L('mit einem Botenstoff', 'a chemical transmitter'),
    wrong: [L('mit Elektronen', 'electrons'), L('mit einem Funken', 'a spark'), L('mit Blut', 'blood')],
    why: L('An der chemischen Synapse wird das elektrische Signal in ein chemisches übersetzt und danach wieder in ein elektrisches.', 'At a chemical synapse the electrical signal is translated into a chemical one and then back into an electrical one.'),
  },
  {
    q: L('Was macht das Enzym im Spalt mit Acetylcholin?', 'What does the enzyme in the cleft do with acetylcholine?'),
    right: L('Es spaltet Acetylcholin.', 'It splits acetylcholine.'),
    wrong: [L('Es stellt Acetylcholin her.', 'It produces acetylcholine.'), L('Es bringt Acetylcholin in den Muskel.', 'It carries acetylcholine into the muscle.')],
    why: L('Durch die Spaltung endet das Signal. Cholin wird wieder aufgenommen und neu verwendet.', 'Splitting ends the signal. Choline is taken up again and reused.'),
  },
];
const EFFECT: readonly Meaning[] = [
  {
    q: L('An einer Synapse öffnen Kanäle für Na⁺. Was geschieht mit der Spannung der Zielzelle?', 'Channels for Na⁺ open at a synapse. What happens to the voltage of the target cell?'),
    right: L('Sie wird weniger negativ (EPSP).', 'It becomes less negative (EPSP).'),
    wrong: [L('Sie wird noch negativer (IPSP).', 'It becomes more negative (IPSP).'), L('Sie ändert sich nicht.', 'It does not change.')],
    why: L('Na⁺ ist positiv und strömt ein. Die Spannung rückt näher an die Schwelle.', 'Na⁺ is positive and flows in. The voltage moves closer to the threshold.'),
  },
  {
    q: L('An einer Synapse öffnen Kanäle für Cl⁻, und Cl⁻ strömt ein. Was ist die Folge?', 'Channels for Cl⁻ open at a synapse and Cl⁻ flows in. What is the consequence?'),
    right: L('Die Zelle wird gehemmt (IPSP).', 'The cell is inhibited (IPSP).'),
    wrong: [L('Die Zelle wird erregt (EPSP).', 'The cell is excited (EPSP).'), L('Es entsteht sofort ein Aktionspotenzial.', 'An action potential arises at once.')],
    why: L('Cl⁻ ist negativ. Die Spannung entfernt sich von der Schwelle.', 'Cl⁻ is negative. The voltage moves away from the threshold.'),
  },
];
const MEANING: readonly Meaning[] = [
  {
    q: L('Warum schwächt ein Hemmer der Acetylcholin-Esterase die Wirkung von Curare ab?', 'Why does an inhibitor of acetylcholinesterase weaken the effect of curare?'),
    right: L('Mehr Acetylcholin verdrängt Curare vom Rezeptor.', 'More acetylcholine displaces curare from the receptor.'),
    wrong: [L('Der Hemmer spaltet Curare.', 'The inhibitor splits curare.'), L('Der Hemmer öffnet Ca²⁺-Kanäle.', 'The inhibitor opens Ca²⁺ channels.')],
    why: L('Beide konkurrieren um dieselbe Bindungsstelle. Bleibt das Acetylcholin länger im Spalt, besetzt es wieder mehr Rezeptoren.', 'Both compete for the same binding site. If acetylcholine stays in the cleft longer, it occupies more receptors again.'),
  },
  {
    q: L('Außerhalb der Zelle fehlt Ca²⁺. Was geschieht, wenn ein Aktionspotenzial das Endknöpfchen erreicht?', 'There is no Ca²⁺ outside the cell. What happens when an action potential reaches the terminal button?'),
    right: L('Es wird kaum Botenstoff abgegeben.', 'Hardly any transmitter is released.'),
    wrong: [L('Es wird mehr Botenstoff abgegeben.', 'More transmitter is released.'), L('Der Botenstoff wird nicht mehr gespalten.', 'The transmitter is no longer split.')],
    why: L('Ohne den Einstrom von Ca²⁺ verschmelzen die Vesikel nicht mit der Membran.', 'Without the inflow of Ca²⁺ the vesicles do not fuse with the membrane.'),
  },
  {
    q: L('Botulinumtoxin und Curare haben dieselbe Folge am Muskel. Worin unterscheiden sie sich?', 'Botulinum toxin and curare have the same effect on the muscle. How do they differ?'),
    right: L('Das eine wirkt an den Vesikeln, das andere am Rezeptor.', 'One acts on the vesicles, the other on the receptor.'),
    wrong: [L('Das eine wirkt am Rezeptor, das andere am Enzym.', 'One acts on the receptor, the other on the enzyme.'), L('Nur eines davon wirkt an der Synapse.', 'Only one of them acts at the synapse.')],
    why: L('Botulinumtoxin verhindert die Abgabe des Botenstoffs, Curare besetzt den Rezeptor. In beiden Fällen bleibt der Muskel schlaff.', 'Botulinum toxin prevents the release of the transmitter, curare occupies the receptor. In both cases the muscle stays limp.'),
  },
  {
    q: L('Atropin blockiert Rezeptoren für Acetylcholin. Warum bleibt die Bewegung der Skelettmuskeln fast unverändert?', 'Atropine blocks receptors for acetylcholine. Why does the movement of skeletal muscles stay almost unchanged?'),
    right: L('Der Skelettmuskel hat einen anderen Rezeptortyp.', 'Skeletal muscle has a different type of receptor.'),
    wrong: [L('Der Skelettmuskel braucht keinen Botenstoff.', 'Skeletal muscle needs no transmitter.'), L('Atropin wird dort sofort gespalten.', 'Atropine is split there at once.')],
    why: L('Atropin passt zu Rezeptoren an Auge, Herz und Drüsen. Am Skelettmuskel sitzt ein anderer Typ.', 'Atropine fits receptors in the eye, heart and glands. Skeletal muscle has another type.'),
  },
];

const SITE: Partial<Record<DrugId, Loc>> = {
  botox: L('Verschmelzen der Vesikel', 'fusion of the vesicles'),
  curare: L('Rezeptor (wird blockiert)', 'receptor (is blocked)'),
  e605: L('Enzym im Spalt', 'enzyme in the cleft'),
  nikotin: L('Rezeptor (wird geöffnet)', 'receptor (is opened)'),
};
/** Folge am Skelettmuskel */
const RESULT: Partial<Record<DrugId, Loc>> = {
  botox: L('Der Muskel bleibt schlaff.', 'The muscle stays limp.'),
  curare: L('Der Muskel bleibt schlaff.', 'The muscle stays limp.'),
  e605: L('Der Muskel verkrampft.', 'The muscle cramps.'),
};

export function makeTask(n: number, level: Level): SynapseTask {
  const nn = Math.max(1, Math.round(n));
  const kinds = KINDS[level];
  const kind = kinds[(nn - 1) % kinds.length]!;
  const round = Math.floor((nn - 1) / kinds.length);
  const r = seededRandom(nn * 7919 + (level === 'grund' ? 83 : 6029));
  const base = { n: nn, level, kind };
  const choice = (question: Loc, right: Loc, wrong: readonly Loc[], solution: Loc, data: SynapseTask['data'] = {}, figure?: number): SynapseTask => {
    const all = mix(r, [right, ...wrong]);
    return { ...base, question, choices: all, answer: all.indexOf(right) + 1, tol: 0, solution, data, figure };
  };
  const numeric = (question: Loc, answer: number, tol: number, solution: Loc, data: SynapseTask['data']): SynapseTask => ({ ...base, question, choices: null, answer, tol, unit: 'mV', solution, data });
  const item = (list: readonly Meaning[]): SynapseTask => {
    const m = list[round % list.length]!;
    return choice(m.q, m.right, m.wrong, m.why, { item: round % list.length });
  };
  switch (kind) {
    case 'schritt': {
      const i = [2, 4, 1, 6, 3, 5][round % 6]!;
      const at = [0.6, 0.6, 0.78, 0.4, 0.65, 0.5, 0.3][i]!;
      return choice(L('Was geschieht hier gerade?', 'What is happening here right now?'), T(`st_${STEPS[i]!}`), mix(r, STEPS.filter((_, k) => Math.abs(k - i) > 1)).slice(0, 3).map((s) => T(`st_${s}`)), T(`tx_${STEPS[i]!}`), { i }, i + at);
    }
    case 'danach': {
      const i = (round * 5 + 1) % 6;
      const next = STEPS[i + 1]!;
      const now = T(`ca_${STEPS[i]!}`);
      return choice(
        L(`„${now.de}“ Was geschieht als Nächstes?`, `“${now.en}” What happens next?`),
        T(`ca_${next}`),
        mix(r, STEPS.filter((_, k) => k !== i && k !== i + 1)).slice(0, 3).map((s) => T(`ca_${s}`)),
        T(`tx_${next}`),
        { i },
      );
    }
    case 'wissen':
      return item(KNOW);
    case 'raum': {
      const e = pick(r, [1, 2, 3] as const);
      const a = PSP.rest + e * PSP.epsp;
      const yes = a >= PSP.threshold;
      return numeric(
        L(`In Ruhe sind es −70 mV. Jedes EPSP erhöht die Spannung um 6 mV. Welche Spannung ergeben ${e} EPSP gleichzeitig?`, `The resting voltage is −70 mV. Each EPSP raises the voltage by 6 mV. Which voltage results from ${e} EPSP${e > 1 ? 's' : ''} at the same time?`),
        a,
        0.01,
        L(`−70 mV + ${e} · 6 mV = ${num(a, 'de')} mV. Die Schwelle von −55 mV ist ${yes ? '' : 'nicht '}erreicht.`, `−70 mV + ${e} · 6 mV = ${num(a, 'en')} mV. The threshold of −55 mV is ${yes ? '' : 'not '}reached.`),
        { e, i: 0, dt: 0 },
      );
    }
    case 'wirkung':
      return item(EFFECT);
    case 'aussage': {
      const right = RIGHT[(round * 2 + 1) % RIGHT.length]!;
      return choice(L('Welche Aussage stimmt?', 'Which statement is correct?'), right, mix(r, WRONG).slice(0, 3), L(`Richtig ist: ${right.de}`, `Correct: ${right.en}`), { right: right.de });
    }
    case 'bilanz': {
      const e = pick(r, [2, 3, 4, 5, 6] as const);
      const i = pick(r, [1, 2, 3, 4] as const);
      const a = PSP.rest + e * PSP.epsp + i * PSP.ipsp;
      return numeric(
        L(`${e} EPSP (je +6 mV) und ${i} IPSP (je −5 mV) treffen gleichzeitig ein. In Ruhe sind es −70 mV. Welche Spannung ergibt sich?`, `${e} EPSPs (+6 mV each) and ${i} IPSP${i > 1 ? 's' : ''} (−5 mV each) arrive at the same time. The resting voltage is −70 mV. Which voltage results?`),
        a,
        0.01,
        L(`−70 + ${e} · 6 − ${i} · 5 = ${num(a, 'de')} mV.`, `−70 + ${e} · 6 − ${i} · 5 = ${num(a, 'en')} mV.`),
        { e, i, dt: 0 },
      );
    }
    case 'feuer': {
      const [e, i] = pick(r, [[3, 0], [3, 1], [4, 1], [4, 2], [5, 3], [5, 2], [6, 4], [2, 0]] as const);
      const yes = sum(e, i, 0).spike !== null;
      const a = PSP.rest + e * PSP.epsp + i * PSP.ipsp;
      return {
        ...base,
        question: L(`Gleichzeitig treffen ${e} EPSP (+6 mV) und ${i} IPSP (−5 mV) ein. Ruhe −70 mV, Schwelle −55 mV. Entsteht ein Aktionspotenzial?`, `${e} EPSPs (+6 mV) and ${i} IPSP${i === 1 ? '' : 's'} (−5 mV) arrive at the same time. Rest −70 mV, threshold −55 mV. Does an action potential arise?`),
        choices: [L('Ja.', 'Yes.'), L('Nein.', 'No.')],
        answer: yes ? 1 : 2,
        tol: 0,
        solution: L(`−70 + ${e} · 6 − ${i} · 5 = ${num(a, 'de')} mV. Das ist ${yes ? 'über' : 'unter'} der Schwelle.`, `−70 + ${e} · 6 − ${i} · 5 = ${num(a, 'en')} mV. This is ${yes ? 'above' : 'below'} the threshold.`),
        data: { e, i, dt: 0 },
      };
    }
    case 'zeit': {
      const dt = pick(r, [2, 5, 7, 10] as const);
      const left = Math.exp(-dt / PSP.tau);
      const a = PSP.rest + PSP.epsp * (1 + left);
      const pct = Math.round(left * 100);
      return numeric(
        L(`Eine Synapse löst ein EPSP von 6 mV aus. ${dt} ms später sind davon noch ${pct} % übrig, da kommt das nächste EPSP. Welche Spannung wird erreicht (Ruhe −70 mV)?`, `A synapse triggers an EPSP of 6 mV. ${dt} ms later ${pct}% of it is left when the next EPSP arrives. Which voltage is reached (rest −70 mV)?`),
        a,
        0.1,
        L(`−70 + ${num(pct / 100, 'de', 2)} · 6 + 6 = ${num(a, 'de')} mV.`, `−70 + ${num(pct / 100, 'en', 2)} · 6 + 6 = ${num(a, 'en')} mV.`),
        { e: 2, i: 0, dt },
      );
    }
    case 'wirkort': {
      const ids = ['e605', 'botox', 'curare', 'nikotin'] as const;
      const id = ids[round % 4]!;
      const name = T(`gs_${id}`);
      return choice(L(`Wo greift ${name.de} an?`, `Where does ${name.en.toLowerCase()} act?`.replace('e 605', 'E 605')), SITE[id]!, ids.filter((x) => x !== id).map((x) => SITE[x]!), T(`gw_${id}`), { id });
    }
    case 'folge': {
      const id = (['curare', 'e605', 'botox'] as const)[round % 3]!;
      const name = T(`gs_${id}`);
      const right = RESULT[id]!;
      const other = id === 'e605' ? RESULT.curare! : RESULT.e605!;
      return choice(
        L(`Was geschieht mit einem Skelettmuskel, wenn ${name.de} an der Synapse wirkt?`, `What happens to a skeletal muscle when ${name.en.toLowerCase()} acts at the synapse?`.replace('e 605', 'E 605')),
        right,
        [other, L('Er arbeitet wie immer.', 'It works as usual.')],
        T(`gw_${id}`),
        { id },
      );
    }
    case 'deutung':
      return item(MEANING);
  }
}

/** Prüft eine Eingabe; null = keine Zahl */
export function checkTask(t: SynapseTask, raw: string): boolean | null {
  const s = raw.trim().replace(/\s*mV$/i, '').replace(/−/g, '-').replace(',', '.');
  if (!/^[-+]?\d+(\.\d+)?$/.test(s)) return null;
  const x = Number(s);
  return t.choices ? x === t.answer : Math.abs(x - t.answer) <= t.tol + 1e-9;
}
