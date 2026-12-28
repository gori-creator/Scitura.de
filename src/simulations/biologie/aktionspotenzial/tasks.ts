/**
 * Übungsaufgaben „Ruhe- und Aktionspotenzial“: sechs Arten je Niveau, zusammen zwölf.
 * Zahlen, Bilder und falsche Antworten wechseln mit der Aufgabennummer.
 */
import { seededRandom } from '../../../sim-core';
import { frequency, nernst, phases, secondFires, single, spikes, T_AP, train, type PhaseId } from './model';
import { STRINGS, type TextKey } from './strings';

export type Loc = { de: string; en: string };
export type Level = 'grund' | 'erhoeht';
export type TaskKind = 'phase' | 'kanal' | 'ruhe' | 'reiz' | 'zeit' | 'aussage' | 'nernst' | 'kalium' | 'refrak' | 'takt' | 'vergleich' | 'deutung';

export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['phase', 'kanal', 'ruhe', 'reiz', 'zeit', 'aussage'],
  erhoeht: ['nernst', 'kalium', 'refrak', 'takt', 'vergleich', 'deutung'],
};

export type TaskFigure = { type: 'kurve'; t: number } | { type: 'membran'; t: number } | { type: 'folge'; I: number; window: number };

export interface NerveTask {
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
  figure?: TaskFigure;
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

/** Zeitpunkt mitten in jeder Phase (Reiz 30) */
export function phaseTime(p: PhaseId): number {
  const s = phases(single(30))!;
  const ends: Record<PhaseId, number> = { ruhe: s.reiz, reiz: s.auf, auf: s.ab, ab: s.nach, nach: Math.min(T_AP, s.nach + 2) };
  return (s[p] + ends[p]) / 2;
}

const RIGHT: readonly Loc[] = [
  L('In Ruhe ist die Membran innen negativ geladen.', 'At rest the inside of the membrane is negatively charged.'),
  L('Ein stärkerer Reiz macht das Aktionspotenzial nicht höher.', 'A stronger stimulus does not make the action potential higher.'),
  L('Beim Aktionspotenzial strömt nur ein winziger Teil der Ionen durch die Membran.', 'During an action potential only a tiny share of the ions flows through the membrane.'),
  L('Für die Repolarisation strömt K⁺ nach außen.', 'For repolarisation K⁺ flows out.'),
  L('Mit Myelin leitet ein gleich dickes Axon schneller.', 'With myelin an axon of the same thickness conducts faster.'),
  L('Die Reizstärke wird durch die Häufigkeit der Aktionspotenziale verschlüsselt.', 'Stimulus strength is encoded by the frequency of action potentials.'),
];
const WRONG: readonly Loc[] = [
  L('Ein doppelt so starker Reiz macht ein doppelt so hohes Aktionspotenzial.', 'A stimulus twice as strong makes an action potential twice as high.'),
  L('Die Na⁺-K⁺-Pumpe macht die Repolarisation.', 'The Na⁺-K⁺ pump brings about repolarisation.'),
  L('Nach einem Aktionspotenzial sind alle Konzentrationen ausgeglichen.', 'After an action potential all concentrations are balanced.'),
  L('Elektronen fließen durch das Axon wie durch einen Draht.', 'Electrons flow through the axon as through a wire.'),
  L('In Ruhe ist mehr Na⁺ innen als außen.', 'At rest there is more Na⁺ inside than outside.'),
  L('Myelin leitet den Strom besonders gut.', 'Myelin conducts current especially well.'),
  L('Während der Depolarisation strömt K⁺ ein.', 'During depolarisation K⁺ flows in.'),
];

interface Meaning {
  q: Loc;
  right: Loc;
  wrong: readonly Loc[];
  why: Loc;
}
const MEANING: readonly Meaning[] = [
  {
    q: L('Ein Gift hält die Na⁺-K⁺-Pumpe an. Was geschieht mit dem nächsten Aktionspotenzial?', 'A poison stops the Na⁺-K⁺ pump. What happens to the next action potential?'),
    right: L('Es läuft fast unverändert ab.', 'It runs almost unchanged.'),
    wrong: [L('Es bleibt sofort aus.', 'It fails at once.'), L('Es wird viel höher.', 'It gets much higher.'), L('Die Repolarisation fehlt.', 'Repolarisation is missing.')],
    why: L('Kanäle und Konzentrationsunterschiede sind noch da. Erst nach sehr vielen Aktionspotenzialen gleichen sich die Konzentrationen aus.', 'Channels and concentration differences are still there. Only after a great many action potentials do the concentrations even out.'),
  },
  {
    q: L('Ein Stoff verstopft die spannungsgesteuerten Na⁺-Kanäle. Was ist die Folge?', 'A substance blocks the voltage-gated Na⁺ channels. What is the consequence?'),
    right: L('Es entsteht kein Aktionspotenzial mehr.', 'No action potential arises any more.'),
    wrong: [L('Das Aktionspotenzial dauert länger.', 'The action potential lasts longer.'), L('Das Ruhepotenzial wird positiv.', 'The resting potential becomes positive.'), L('Das Axon leitet schneller.', 'The axon conducts faster.')],
    why: L('Ohne Na⁺-Einstrom fehlt die Depolarisation. So wirken zum Beispiel örtliche Betäubungsmittel.', 'Without Na⁺ inflow there is no depolarisation. Local anaesthetics work this way, for example.'),
  },
  {
    q: L('Warum läuft ein Aktionspotenzial auf dem Axon nicht zurück?', 'Why does an action potential on the axon not run back?'),
    right: L('Der Bereich dahinter ist refraktär.', 'The region behind it is refractory.'),
    wrong: [L('Die Pumpe schiebt es nach vorn.', 'The pump pushes it forward.'), L('Myelin leitet nur in eine Richtung.', 'Myelin conducts in only one direction.'), L('Hinten fehlen die Ionen.', 'There are no ions left behind.')],
    why: L('Die Na⁺-Kanäle dahinter sind noch inaktiviert und können nicht öffnen.', 'The Na⁺ channels behind it are still inactivated and cannot open.'),
  },
  {
    q: L('Die K⁺-Kanäle werden blockiert. Wie verändert sich das Aktionspotenzial?', 'The voltage-gated K⁺ channels are blocked. How does the action potential change?'),
    right: L('Die Repolarisation dauert länger.', 'Repolarisation takes longer.'),
    wrong: [L('Die Depolarisation fällt aus.', 'There is no depolarisation.'), L('Es ändert sich nichts.', 'Nothing changes.'), L('Die Schwelle verschwindet.', 'The threshold disappears.')],
    why: L('Die Na⁺-Kanäle inaktivieren trotzdem. Ohne K⁺-Ausstrom durch diese Kanäle kehrt die Spannung aber nur langsam zurück.', 'The Na⁺ channels still inactivate. But without K⁺ outflow through these channels the voltage returns only slowly.'),
  },
  {
    q: L('Bei einer Krankheit geht Myelin verloren. Was bedeutet das für die Erregungsleitung?', 'In a disease myelin is lost. What does this mean for conduction?'),
    right: L('Sie wird langsamer oder fällt aus.', 'It becomes slower or fails.'),
    wrong: [L('Sie wird schneller.', 'It becomes faster.'), L('Die Aktionspotenziale werden höher.', 'The action potentials get higher.'), L('Sie läuft in beide Richtungen.', 'It runs in both directions.')],
    why: L('Ohne Isolierung geht Strom durch die Membran verloren. Der nächste Schnürring wird später oder gar nicht erregt.', 'Without insulation current is lost through the membrane. The next node is excited later or not at all.'),
  },
  {
    q: L('Welcher Vorgang braucht unmittelbar ATP?', 'Which process directly needs ATP?'),
    right: L('das Pumpen von Na⁺ nach außen und K⁺ nach innen', 'pumping Na⁺ out and K⁺ in'),
    wrong: [L('der Na⁺-Einstrom bei der Depolarisation', 'the Na⁺ inflow during depolarisation'), L('der K⁺-Ausstrom bei der Repolarisation', 'the K⁺ outflow during repolarisation'), L('die Ausbreitung der Spannung unter dem Myelin', 'the spread of voltage under the myelin')],
    why: L('Durch offene Kanäle strömen Ionen von selbst. Die Pumpe arbeitet gegen das Gefälle und braucht dafür ATP.', 'Ions flow through open channels by themselves. The pump works against the gradient and needs ATP for this.'),
  },
];

const FLOW: Record<'auf' | 'ab', { right: Loc; why: Loc }> = {
  auf: { right: L('Na⁺ strömt ein.', 'Na⁺ flows in.'), why: L('Die Na⁺-Kanäle sind offen. Außen ist viel Na⁺, innen ist es negativ. Beides treibt Na⁺ hinein.', 'The Na⁺ channels are open. There is a lot of Na⁺ outside and the inside is negative. Both drive Na⁺ in.') },
  ab: { right: L('K⁺ strömt aus.', 'K⁺ flows out.'), why: L('Die Na⁺-Kanäle sind inaktiviert, die K⁺-Kanäle offen. Innen ist viel K⁺, es strömt hinaus.', 'The Na⁺ channels are inactivated and the K⁺ channels open. There is a lot of K⁺ inside and it flows out.') },
};
const FLOWS: readonly Loc[] = [L('Na⁺ strömt ein.', 'Na⁺ flows in.'), L('Na⁺ strömt aus.', 'Na⁺ flows out.'), L('K⁺ strömt ein.', 'K⁺ flows in.'), L('K⁺ strömt aus.', 'K⁺ flows out.')];

const RESTQ: readonly Meaning[] = [
  {
    q: L('Welches Ion ist in Ruhe innen viel häufiger als außen?', 'Which ion is much more common inside than outside at rest?'),
    right: L('K⁺', 'potassium, K⁺'),
    wrong: [L('Na⁺', 'sodium, Na⁺'), L('Cl⁻', 'chloride, Cl⁻')],
    why: L('Innen sind es etwa 140 mmol/L K⁺, außen nur etwa 5.', 'There are about 140 mmol/L of K⁺ inside and only about 5 outside.'),
  },
  {
    q: L('Für welches Ion ist die Membran in Ruhe am durchlässigsten?', 'To which ion is the membrane most permeable at rest?'),
    right: L('für K⁺', 'K⁺'),
    wrong: [L('für Na⁺', 'Na⁺'), L('für große Eiweiß-Ionen', 'large protein ions')],
    why: L('In Ruhe sind vor allem K⁺-Kanäle offen. Deshalb liegt das Ruhepotenzial nahe beim Gleichgewicht für K⁺.', 'At rest mainly K⁺ channels are open. That is why the resting potential lies close to the equilibrium for K⁺.'),
  },
  {
    q: L('Was transportiert die Na⁺-K⁺-Pumpe in einer Runde?', 'What does the Na⁺-K⁺ pump transport in one cycle?'),
    right: L('3 Na⁺ hinaus, 2 K⁺ hinein', '3 Na⁺ out, 2 K⁺ in'),
    wrong: [L('3 Na⁺ hinein, 2 K⁺ hinaus', '3 Na⁺ in, 2 K⁺ out'), L('2 Na⁺ hinaus, 3 K⁺ hinein', '2 Na⁺ out, 3 K⁺ in'), L('1 Na⁺ hinaus, 1 K⁺ hinein', '1 Na⁺ out, 1 K⁺ in')],
    why: L('Die Pumpe schafft Na⁺ nach außen und K⁺ nach innen, je gegen das Gefälle. Dafür braucht sie ATP.', 'The pump moves Na⁺ out and K⁺ in, each against its gradient. It needs ATP for this.'),
  },
];

export function makeTask(n: number, level: Level): NerveTask {
  const nn = Math.max(1, Math.round(n));
  const kinds = KINDS[level];
  const kind = kinds[(nn - 1) % kinds.length]!;
  const round = Math.floor((nn - 1) / kinds.length);
  const r = seededRandom(nn * 7919 + (level === 'grund' ? 59 : 8011));
  const base = { n: nn, level, kind };
  const choice = (question: Loc, right: Loc, wrong: readonly Loc[], solution: Loc, data: NerveTask['data'] = {}, figure?: TaskFigure): NerveTask => {
    const all = mix(r, [right, ...wrong]);
    return { ...base, question, choices: all, answer: all.indexOf(right) + 1, tol: 0, solution, data, figure };
  };
  const numeric = (question: Loc, answer: number, tol: number, unit: string, solution: Loc, data: NerveTask['data'], figure?: TaskFigure): NerveTask => ({ ...base, question, choices: null, answer, tol, unit, solution, data, figure });
  switch (kind) {
    case 'phase': {
      const list: PhaseId[] = ['auf', 'ab', 'nach', 'ruhe'];
      const p = list[round % 4]!;
      return choice(L('Welche Phase zeigt der markierte Punkt?', 'Which phase does the marked point show?'), T(`ph_${p}`), list.filter((x) => x !== p).map((x) => T(`ph_${x}`)), T(`pt_${p}`), { p }, { type: 'kurve', t: p === 'ruhe' ? 0.4 : phaseTime(p) });
    }
    case 'kanal': {
      const p = round % 2 ? 'ab' : 'auf';
      const { right, why } = FLOW[p];
      return choice(L('Sieh dir die Kanäle an. Welcher Ionenstrom bestimmt diesen Augenblick?', 'Look at the channels. Which ion flow dominates at this moment?'), right, FLOWS.filter((x) => x.de !== right.de), why, { p }, { type: 'membran', t: p === 'auf' ? 1.82 : 2.35 });
    }
    case 'ruhe': {
      const m = RESTQ[round % RESTQ.length]!;
      return choice(m.q, m.right, m.wrong, m.why, { item: round % RESTQ.length });
    }
    case 'reiz': {
      const weak = pick(r, [20, 25, 30] as const);
      const strong = weak * 2;
      return choice(
        L(`Ein Reiz von ${weak} µA/cm² löst ein Aktionspotenzial aus. Der Reiz wird auf ${strong} verdoppelt. Was passiert?`, `A stimulus of ${weak} µA/cm² triggers an action potential. The stimulus is doubled to ${strong}. What happens?`),
        L('Das Aktionspotenzial wird fast gleich hoch.', 'The action potential is almost equally high.'),
        [L('Es wird doppelt so hoch.', 'It becomes twice as high.'), L('Es dauert doppelt so lange.', 'It lasts twice as long.'), L('Es entsteht keines mehr.', 'None arises any more.')],
        L('Über der Schwelle läuft das Aktionspotenzial immer gleich ab: alles oder nichts.', 'Above the threshold the action potential always runs in the same way: all or nothing.'),
        { weak, strong },
      );
    }
    case 'zeit': {
      const v = pick(r, [1, 2, 5, 10, 20, 40, 50, 80, 100] as const);
      const m = pick(r, [0.5, 1, 1.5, 2] as const);
      const a = (1000 * m) / v;
      return numeric(
        L(`Ein Axon leitet mit ${v} m/s. Wie viele Millisekunden braucht die Erregung für ${num(m, 'de')} m?`, `An axon conducts at ${v} m/s. How many milliseconds does the excitation take for ${num(m, 'en')} m?`),
        a,
        0.051,
        'ms',
        L(`t = s : v = ${num(m, 'de')} m : ${v} m/s = ${num(m / v, 'de', 4)} s = ${num(a, 'de', 2)} ms.`, `t = s ÷ v = ${num(m, 'en')} m ÷ ${v} m/s = ${num(m / v, 'en', 4)} s = ${num(a, 'en', 2)} ms.`),
        { v, m },
      );
    }
    case 'aussage': {
      const right = RIGHT[(round * 5 + nn) % RIGHT.length]!;
      return choice(L('Welche Aussage stimmt?', 'Which statement is correct?'), right, mix(r, WRONG).slice(0, 3), L(`Richtig ist: ${right.de}`, `Correct: ${right.en}`), { right: right.de });
    }
    case 'nernst': {
      const ion = round % 2 ? 'Na⁺' : 'K⁺';
      const [o, i] = ion === 'K⁺' ? ([pick(r, [4, 5, 10, 14] as const), 140] as const) : ([pick(r, [120, 145, 150] as const), pick(r, [10, 12, 15] as const)] as const);
      const a = nernst(o, i);
      return numeric(
        L(`Berechne das Gleichgewichtspotenzial für ${ion}: außen ${o}, innen ${i} mmol/L. Bei 37 °C gilt U = 61,5 mV · lg(außen : innen).`, `Calculate the equilibrium potential for ${ion}: ${o} outside, ${i} mmol/L inside. At 37 °C, U = 61.5 mV · lg(outside ÷ inside).`),
        a,
        0.6,
        'mV',
        L(`lg(${o} : ${i}) = ${num(Math.log10(o / i), 'de', 3)}. Mal 61,5 mV ergibt etwa ${num(a, 'de', 0)} mV.`, `lg(${o} ÷ ${i}) = ${num(Math.log10(o / i), 'en', 3)}. Times 61.5 mV gives about ${num(a, 'en', 0)} mV.`),
        { o, i },
      );
    }
    case 'kalium': {
      const more = r() < 0.6;
      const k = more ? pick(r, [15, 20, 30] as const) : pick(r, [2, 3] as const);
      const less = L('Es wird weniger negativ.', 'It becomes less negative.');
      const neg = L('Es wird noch negativer.', 'It becomes even more negative.');
      return choice(
        L(`Die K⁺-Konzentration außen ändert sich von 5 auf ${k} mmol/L. Wie verändert sich das Ruhepotenzial?`, `The K⁺ concentration outside changes from 5 to ${k} mmol/L. How does the resting potential change?`),
        more ? less : neg,
        [more ? neg : less, L('Es bleibt gleich.', 'It stays the same.')],
        more
          ? L('Der Unterschied zwischen innen und außen ist kleiner, also wandert weniger K⁺ hinaus.', 'The difference between inside and outside is smaller, so less K⁺ moves out.')
          : L('Der Unterschied zwischen innen und außen ist größer, also wandert mehr K⁺ hinaus.', 'The difference between inside and outside is larger, so more K⁺ moves out.'),
        { k },
      );
    }
    case 'refrak': {
      const [ab, r2] = pick(r, [[1.5, 120], [2, 60], [3, 30], [3, 80], [4, 60], [8, 30], [10, 30], [10, 8]] as const);
      const yes = secondFires(ab, r2);
      const y = L('Ja.', 'Yes.');
      const no = L('Nein.', 'No.');
      const why =
        ab <= 2
          ? L('Absolute Refraktärzeit: Die Na⁺-Kanäle sind noch offen oder inaktiviert. Kein Reiz wirkt.', 'Absolute refractory period: the Na⁺ channels are still open or inactivated. No stimulus works.')
          : ab < 7
            ? yes
              ? L('Relative Refraktärzeit: Der Reiz ist viel stärker als die übliche Schwelle, deshalb wirkt er.', 'Relative refractory period: the stimulus is much stronger than the usual threshold, so it works.')
              : L('Relative Refraktärzeit: Der Reiz ist zu schwach. Kurz nach einem Aktionspotenzial ist ein viel stärkerer Reiz nötig.', 'Relative refractory period: the stimulus is too weak. Shortly after an action potential a much stronger one is needed.')
            : yes
              ? L('Das Axon hat sich erholt, und der Reiz liegt über der Schwelle.', 'The axon has recovered, and the stimulus is above threshold.')
              : L('Das Axon hat sich erholt, aber der Reiz liegt unter der Schwelle von etwa 15.', 'The axon has recovered, but the stimulus is below the threshold of about 15.');
      const question = L(
        `Ein zweiter Reiz folgt ${num(ab, 'de')} ms nach dem ersten, mit ${r2} µA/cm² (Schwelle in Ruhe: etwa 15). Entsteht ein zweites Aktionspotenzial?`,
        `A second stimulus follows ${num(ab, 'en')} ms after the first, with ${r2} µA/cm² (threshold at rest: about 15). Does a second action potential arise?`,
      );
      return { ...base, question, choices: [y, no], answer: yes ? 1 : 2, tol: 0, solution: why, data: { ab, r2 } };
    }
    case 'takt': {
      const I = pick(r, [10, 15, 20, 30, 40, 50] as const);
      const window = 50;
      const c = spikes(train(I)).filter((t) => t < window).length;
      const a = (1000 * c) / window;
      return numeric(
        L(`Zähle die Aktionspotenziale in ${window} ms. Wie viele wären das pro Sekunde?`, `Count the action potentials in ${window} ms. How many would that be per second?`),
        a,
        0.5,
        'Hz',
        L(`${c} Aktionspotenziale in ${window} ms = 0,05 s: ${c} : 0,05 s = ${a} Hz.`, `${c} action potentials in ${window} ms = 0.05 s: ${c} ÷ 0.05 s = ${a} Hz.`),
        { I, c, hz: frequency(I) },
        { type: 'folge', I, window },
      );
    }
    case 'vergleich': {
      const fast = pick(r, [60, 80, 100, 120] as const);
      const slow = pick(r, [1, 2, 4] as const);
      const a = 1000 / slow - 1000 / fast;
      return numeric(
        L(`Zwei Axone sind je 1 m lang. Eines leitet mit ${fast} m/s, das andere mit ${slow} m/s. Um wie viele Millisekunden kommt die Erregung im langsamen Axon später an?`, `Two axons are 1 m long each. One conducts at ${fast} m/s, the other at ${slow} m/s. By how many milliseconds does the excitation arrive later in the slow axon?`),
        a,
        1,
        'ms',
        L(`${1000 / slow} ms − ${num(1000 / fast, 'de')} ms ≈ ${num(a, 'de', 0)} ms.`, `${1000 / slow} ms − ${num(1000 / fast, 'en')} ms ≈ ${num(a, 'en', 0)} ms.`),
        { fast, slow },
      );
    }
    case 'deutung': {
      const m = MEANING[round % MEANING.length]!;
      return choice(m.q, m.right, m.wrong, m.why, { item: round % MEANING.length });
    }
  }
}

/** Prüft eine Eingabe; null = keine Zahl */
export function checkTask(t: NerveTask, raw: string): boolean | null {
  const s = raw.trim().replace(/\s*(mV|ms|Hz)$/i, '').replace(/−/g, '-').replace(',', '.');
  if (!/^[-+]?\d+(\.\d+)?$/.test(s)) return null;
  const x = Number(s);
  return t.choices ? x === t.answer : Math.abs(x - t.answer) <= t.tol + 1e-9;
}
