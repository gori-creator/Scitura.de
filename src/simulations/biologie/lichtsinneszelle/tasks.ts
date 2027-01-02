/** Übungsaufgaben „Vom Licht zum Nervensignal“: acht Arten je Niveau. */
import { groupThousands, joinThousands } from '../../../sim-core';
import { checkAnswer, L, mix, num, pick, taskMaker, type BiText, type BioTask, type Level } from '../../../sim-core/bio';
import { CHAIN, cgmp, voltage, I_HALF, U_DARK, U_LIGHT, transducins } from './model';
import { LINK, SENSE } from './names';

export type TaskKind = 'dunkel' | 'kanal' | 'folge' | 'botenstoff' | 'ort' | 'stimmt' | 'vitamin' | 'vergleich' | 'spannung' | 'verstaerkung' | 'lawine' | 'aenderung' | 'sperre' | 'anpassung' | 'abgestuft' | 'halb';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['dunkel', 'kanal', 'folge', 'botenstoff', 'ort', 'stimmt', 'vitamin', 'vergleich'],
  erhoeht: ['spannung', 'verstaerkung', 'lawine', 'aenderung', 'sperre', 'anpassung', 'abgestuft', 'halb'],
};
export type TaskFigure = { pic: 'rod' | 'karotten' | 'flakon' | 'gabel' | 'feder' };

interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
}

const DARK: readonly Pair[] = [
  { q: L('Wann ist die Membranspannung eines Stäbchens weniger negativ (etwa −35 mV im Modell)?', 'When is the membrane voltage of a rod less negative (about −35 mV in the model)?'), right: L('im Dunkeln', 'in the dark'), wrong: [L('bei sehr hellem Licht', 'in very bright light'), L('nur während eines Aktionspotenzials', 'only during an action potential'), L('nie, sie ist immer gleich', 'never, it is always the same')], why: L('Im Dunkeln halten cGMP die Kanäle offen. Na⁺ und Ca²⁺ strömen ein.', 'In the dark cGMP keeps the channels open. Na⁺ and Ca²⁺ flow in.') },
  { q: L('Was geschieht im Dunkeln im Außenglied eines Stäbchens?', 'What happens in the outer segment of a rod in the dark?'), right: L('Kanäle sind offen und Kationen strömen ein.', 'Channels are open and cations flow in.'), wrong: [L('Alle Kanäle sind zu, es strömt nichts.', 'All channels are closed, nothing flows.'), L('Licht spaltet cGMP.', 'Light splits cGMP.'), L('Die Zelle bildet Aktionspotenziale.', 'The cell fires action potentials.')], why: L('Im Dunkeln fließt der sogenannte Dunkelstrom.', 'In the dark the so-called dark current flows.') },
];
const CHANNEL: readonly Pair[] = [
  { q: L('Was passiert mit den Kationenkanälen, wenn Licht auf das Stäbchen fällt?', 'What happens to the cation channels when light falls on the rod?'), right: L('Sie schließen sich.', 'They close.'), wrong: [L('Sie öffnen sich weiter.', 'They open further.'), L('Sie bleiben genauso offen.', 'They stay just as open.'), L('Sie werden zu Natrium-Kalium-Pumpen.', 'They turn into sodium-potassium pumps.')], why: L('Das cGMP wird abgebaut. Ohne cGMP schließen die Kanäle.', 'cGMP is broken down. Without cGMP the channels close.') },
  { q: L('Wie ändert sich die Membranspannung eines Stäbchens bei Licht?', 'How does the membrane voltage of a rod change in light?'), right: L('Sie wird negativer (Hyperpolarisation).', 'It becomes more negative (hyperpolarisation).'), wrong: [L('Sie wird positiv wie bei einem Aktionspotenzial.', 'It becomes positive as in an action potential.'), L('Sie ändert sich nicht.', 'It does not change.'), L('Sie wird weniger negativ (Depolarisation).', 'It becomes less negative (depolarisation).')], why: L('Weniger Kationen strömen ein, deshalb sinkt die Spannung.', 'Fewer cations flow in, so the voltage falls.') },
];
const TRANSMITTER: readonly Pair[] = [
  { q: L('Wann schüttet ein Stäbchen viel Botenstoff (Glutamat) aus?', 'When does a rod release much transmitter (glutamate)?'), right: L('im Dunkeln', 'in the dark'), wrong: [L('bei hellem Licht', 'in bright light'), L('nur wenn es stirbt', 'only when it dies'), L('niemals, Stäbchen haben keine Synapse', 'never, rods have no synapse')], why: L('Im Dunkeln ist die Spannung weniger negativ; dann werden viele Bläschen entleert.', 'In the dark the voltage is less negative, so many vesicles are emptied.') },
  { q: L('Welche Zelle empfängt den Botenstoff des Stäbchens als nächste?', 'Which cell receives the transmitter of the rod next?'), right: L('eine Bipolarzelle', 'a bipolar cell'), wrong: [L('eine Muskelzelle', 'a muscle cell'), L('eine Zelle der Linse', 'a lens cell'), L('ein rotes Blutkörperchen', 'a red blood cell')], why: L('Bipolarzellen leiten die Information in der Netzhaut weiter.', 'Bipolar cells pass the information on within the retina.') },
];
const PLACE: readonly Pair[] = [
  { q: L('Wo sitzt das Rhodopsin in einem Stäbchen?', 'Where is rhodopsin in a rod?'), right: L('in den Membranen der Scheibchen im Außenglied', 'in the membranes of the discs in the outer segment'), wrong: [L('im Zellkern', 'in the nucleus'), L('in den Bläschen der Synapse', 'in the vesicles of the synapse'), L('in den Mitochondrien', 'in the mitochondria')], why: L('Das Außenglied ist voller Scheibchen. So ist viel Sehfarbstoff für das Licht da.', 'The outer segment is full of discs, so there is much pigment to catch light.') },
  { q: L('Welche Aufgabe haben die vielen Mitochondrien im Innenglied?', 'What are the many mitochondria in the inner segment for?'), right: L('Sie liefern Energie (ATP), auch für die Ionenpumpen.', 'They supply energy (ATP), also for the ion pumps.'), wrong: [L('Sie fangen das Licht ein.', 'They catch the light.'), L('Sie speichern das Erbgut.', 'They store the genetic material.'), L('Sie bilden Rhodopsin aus Licht.', 'They make rhodopsin from light.')], why: L('Die Pumpen bringen Ionen zurück. Das braucht ATP, auch im Dunkeln.', 'The pumps move ions back. That needs ATP, also in the dark.') },
];
const VITAMIN: readonly Pair[] = [
  { q: L('Karotten enthalten β-Carotin, aus dem der Körper Vitamin A macht. Was gilt für das Sehen?', 'Carrots contain β-carotene, from which the body makes vitamin A. What holds for vision?'), right: L('Bei Vitamin-A-Mangel leidet das Dämmerungssehen; mehr als genug macht die Augen nicht schärfer.', 'A lack of vitamin A harms vision in dim light; more than enough does not make the eyes sharper.'), wrong: [L('Je mehr Karotten, desto schärfer sehen alle.', 'The more carrots, the sharper everyone sees.'), L('Vitamin A hat mit dem Sehen nichts zu tun.', 'Vitamin A has nothing to do with vision.'), L('Vitamin A ersetzt die Linse.', 'Vitamin A replaces the lens.')], why: L('Aus Vitamin A entsteht Retinal, der Farbstoffteil des Rhodopsins.', 'Vitamin A is turned into retinal, the pigment part of rhodopsin.') },
  { q: L('Aus welchem Vitamin entsteht das Retinal im Rhodopsin?', 'From which vitamin is the retinal in rhodopsin made?'), right: L('aus Vitamin A', 'from vitamin A'), wrong: [L('aus Vitamin C', 'from vitamin C'), L('aus Vitamin D', 'from vitamin D'), L('aus Vitamin K', 'from vitamin K')], why: L('Retinal ist eine Form von Vitamin A.', 'Retinal is a form of vitamin A.') },
];
const TRUE: readonly BiText[] = [
  L('Im Dunkeln wird Botenstoff ausgeschüttet.', 'Transmitter is released in the dark.'),
  L('Die Antwort eines Stäbchens ist abgestuft.', 'The response of a rod is graded.'),
  L('Licht führt zum Schließen von Kanälen.', 'Light leads to channels closing.'),
  L('Ein Stäbchen kann auf ein einzelnes Lichtteilchen antworten.', 'A rod can respond to a single photon.'),
];
const FALSE: readonly BiText[] = [
  L('Im Dunkeln ruht das Stäbchen und schüttet nichts aus.', 'In the dark the rod rests and releases nothing.'),
  L('Stäbchen bilden Aktionspotenziale.', 'Rods fire action potentials.'),
  L('Jedes Lichtteilchen öffnet genau einen Kanal.', 'Each photon opens exactly one channel.'),
  L('Viele Karotten geben besonders scharfe Augen.', 'Lots of carrots give especially sharp eyes.'),
  L('Licht lässt die cGMP-Menge steigen.', 'Light raises the amount of cGMP.'),
];
const COMPARE: readonly (Pair & { pic: TaskFigure['pic'] })[] = [
  { pic: 'gabel', q: L('Was passiert in der Haarsinneszelle im Ohr, wenn sich das Härchenbündel in die passende Richtung biegt?', 'What happens in a hair cell of the ear when the bundle bends in the right direction?'), right: L('Kanäle öffnen sich und K⁺ strömt ein.', 'Channels open and K⁺ flows in.'), wrong: [L('Kanäle schließen wie beim Licht.', 'Channels close as with light.'), L('Rhodopsin ändert seine Form.', 'Rhodopsin changes shape.'), L('cGMP wird abgebaut.', 'cGMP is broken down.')], why: L('Beim Hören öffnen sich mechanisch gesteuerte Kanäle.', 'In hearing, mechanically gated channels open.') },
  { pic: 'feder', q: L('Wie werden die Kanäle einer Tastsinneszelle geöffnet?', 'How are the channels of a touch receptor opened?'), right: L('durch Dehnung der Membran', 'by stretching the membrane'), wrong: [L('durch Licht', 'by light'), L('durch Duftstoffe', 'by odorants'), L('durch Abbau von cGMP', 'by breakdown of cGMP')], why: L('Dehnungsempfindliche Kanäle reagieren direkt auf die Verformung.', 'Stretch-sensitive channels respond directly to the deformation.') },
  { pic: 'flakon', q: L('Welche Sinneszelle arbeitet ähnlich wie das Stäbchen über ein G-Protein und einen Botenstoff im Zellinneren?', 'Which sensory cell also works via a G protein and a messenger inside the cell, like the rod?'), right: SENSE.riechen.cell, wrong: [SENSE.hoeren.cell, SENSE.tasten.cell, L('Muskelfaser', 'muscle fibre')], why: L('Beim Riechen steigt cAMP und öffnet Kanäle.', 'In smelling cAMP rises and opens channels.') },
];
const BLOCK: readonly Pair[] = [
  { q: L('Die Phosphodiesterase ist ausgefallen. Was passiert bei Licht?', 'The phosphodiesterase has failed. What happens in light?'), right: L('cGMP bleibt hoch und die Kanäle bleiben offen.', 'cGMP stays high and the channels stay open.'), wrong: [L('Alle Kanäle schließen sofort.', 'All channels close at once.'), L('cGMP wird doppelt so schnell gespalten.', 'cGMP is broken down twice as fast.'), L('Die Spannung wird positiv.', 'The voltage becomes positive.')], why: L('Ohne das Enzym wird kein cGMP abgebaut.', 'Without the enzyme no cGMP is broken down.') },
  { q: L('Die Kationenkanäle eines Stäbchens öffnen nie (Gedankenexperiment). Wie verhält sich die Zelle?', 'The cation channels of a rod never open (thought experiment). How does the cell behave?'), right: L('auch im Dunkeln wie im Licht', 'even in the dark as in light'), wrong: [L('auch im Licht wie im Dunkeln', 'even in light as in the dark'), L('ganz normal', 'completely normally'), L('Sie bildet ständig Aktionspotenziale.', 'It fires action potentials all the time.')], why: L('Ohne offene Kanäle gibt es keinen Dunkelstrom.', 'Without open channels there is no dark current.') },
];
const ADAPT: readonly Pair[] = [
  { q: L('Du gehst vom Hellen ins Dunkle. Welche Zellen passen sich zuerst an, welche werden am Ende empfindlicher?', 'You step from light into darkness. Which cells adapt first, and which end up more sensitive?'), right: L('Zapfen passen sich schneller an, Stäbchen werden am Ende empfindlicher.', 'Cones adapt faster, rods become more sensitive in the end.'), wrong: [L('Stäbchen passen sich schneller an, Zapfen werden empfindlicher.', 'Rods adapt faster, cones become more sensitive.'), L('Beide sind sofort gleich empfindlich.', 'Both are equally sensitive at once.'), L('Nur die Pupille ändert sich.', 'Only the pupil changes.')], why: L('In der Schwellenkurve gibt es deshalb einen Knick (Kohlrausch-Knick).', 'That is why the threshold curve has a kink (Kohlrausch kink).') },
  { q: L('Was zeigt der Knick in der Kurve der Dunkelanpassung?', 'What does the kink in the dark adaptation curve show?'), right: L('Von da an bestimmen die Stäbchen die Schwelle.', 'From then on the rods set the threshold.'), wrong: [L('Die Zapfen werden ab hier empfindlicher als die Stäbchen.', 'From here the cones become more sensitive than the rods.'), L('Das Auge ist ab hier vollständig angepasst.', 'The eye is fully adapted from here on.'), L('Die Pupille schließt sich.', 'The pupil closes.')], why: L('Vor dem Knick sind die Zapfen empfindlicher, danach die Stäbchen.', 'Before the kink the cones are more sensitive, after it the rods.') },
];
const GRADED: readonly Pair[] = [
  { q: L('Warum heißt die Antwort eines Stäbchens „abgestuft“?', 'Why is the response of a rod called “graded”?'), right: L('Je mehr Licht, desto tiefer die Spannung, bis zu einer Grenze.', 'The more light, the lower the voltage, up to a limit.'), wrong: [L('Sie ist immer gleich groß, sobald eine Schwelle erreicht ist.', 'It is always the same size once a threshold is reached.'), L('Sie läuft in Stufen über die Treppe der Netzhaut.', 'It runs down steps in the retina.'), L('Die Zahl der Aktionspotenziale wächst.', 'The number of action potentials grows.')], why: L('Das ist das Gegenteil von „Alles-oder-nichts“ beim Aktionspotenzial.', 'This is the opposite of all-or-nothing in an action potential.') },
  { q: L('Warum kann ein einzelnes Lichtteilchen im Stäbchen eine messbare Antwort auslösen?', 'Why can a single photon cause a measurable response in a rod?'), right: L('Die Kette verstärkt: ein Rhodopsin wirkt über viele Moleküle auf viele Kanäle.', 'The chain amplifies: one rhodopsin acts through many molecules on many channels.'), wrong: [L('Das Lichtteilchen öffnet selbst alle Kanäle.', 'The photon itself opens all channels.'), L('Das Lichtteilchen trägt sehr viel Strom.', 'The photon carries a lot of current.'), L('Das Stäbchen zählt Teilchen mit den Mitochondrien.', 'The rod counts photons with its mitochondria.')], why: L('Aktiviertes Rhodopsin schaltet nacheinander viele Transducine ein.', 'Activated rhodopsin switches on many transducins one after another.') },
];

const big = (x: number): string => groupThousands(String(x));

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[], figure: TaskFigure = { pic: 'rod' }) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, figure);
  };
  switch (kind) {
    case 'dunkel':
      return ask(DARK);
    case 'kanal':
      return ask(CHANNEL);
    case 'botenstoff':
      return ask(TRANSMITTER);
    case 'ort':
      return ask(PLACE);
    case 'vitamin':
      return ask(VITAMIN, { pic: 'karotten' });
    case 'folge': {
      const i = (round * 2 + 0) % (CHAIN.length - 1);
      const a = CHAIN[i]!;
      const next = CHAIN[i + 1]!;
      const wrong = mix(r, CHAIN.filter((x) => x !== a && x !== next)).slice(0, 3);
      return choice(L(`Signalkette im Licht: Was folgt direkt auf „${LINK[a].name.de}“?`, `Signal chain in light: what comes directly after “${LINK[a].name.en}”?`), LINK[next].name, wrong.map((x) => LINK[x].name), L(`Reihenfolge: ${CHAIN.map((x) => LINK[x].name.de).join(', ')}.`, `Order: ${CHAIN.map((x) => LINK[x].name.en).join(', ')}.`), { i }, { pic: 'rod' });
    }
    case 'stimmt':
      return choice(L('Welche Aussage stimmt?', 'Which statement is true?'), TRUE[round % TRUE.length]!, mix(r, FALSE).slice(0, 3), L('Im Dunkeln fließt Strom und es wird Botenstoff frei; Licht schließt Kanäle und die Antwort ist abgestuft.', 'In the dark current flows and transmitter is released; light closes channels and the response is graded.'), {}, { pic: 'rod' });
    case 'vergleich': {
      const p = COMPARE[round % COMPARE.length]!;
      return choice(p.q, p.right, p.wrong, p.why, {}, { pic: p.pic });
    }
    case 'spannung': {
      const i = pick(r, [10, 20, 30, 60, 90, 120, 270]);
      const x = voltage(i);
      const ans = Math.round(x * 10) / 10;
      return numeric(L(`Modell: U = −35 mV − 25 mV · I / (I + 30). Welche Spannung ergibt sich bei I = ${i} Lichtteilchen? (in mV, eine Nachkommastelle)`, `Model: U = −35 mV − 25 mV · I / (I + 30). Which voltage results for I = ${i} photons? (in mV, one decimal)`), ans, 0.1, 'mV', L(`−35 − 25 · ${i}/${i + I_HALF} = ${num(ans, 'de', 1)} mV`, `−35 − 25 × ${i}/${i + I_HALF} = ${num(ans, 'en', 1)} mV`), { i }, { pic: 'rod' });
    }
    case 'verstaerkung': {
      const v1 = pick(r, [50, 100, 150, 200]);
      const v2 = pick(r, [100, 200, 300, 400]);
      const x = cgmp(1, v1, v2);
      return numeric(L(`Modell: Ein Rhodopsin aktiviert ${v1} Transducine, je Transducin werden ${v2} cGMP gespalten. Wie viele cGMP werden je Lichtteilchen gespalten?`, `Model: one rhodopsin activates ${v1} transducins, ${v2} cGMP are broken down per transducin. How many cGMP are broken down per photon?`), x, 0, '', L(`${v1} · ${v2} = ${big(x)}`, `${v1} × ${v2} = ${big(x)}`), { v1, v2 }, { pic: 'rod' });
    }
    case 'lawine': {
      const p = pick(r, [2, 3, 4, 5]);
      const v1 = pick(r, [100, 200]);
      const v2 = pick(r, [100, 300]);
      const x = cgmp(p, v1, v2);
      return numeric(L(`Modell: ${p} Lichtteilchen treffen je ein Rhodopsin. Jedes aktiviert ${v1} Transducine, je Transducin werden ${v2} cGMP gespalten. Wie viele cGMP sind das insgesamt?`, `Model: ${p} photons each hit one rhodopsin. Each activates ${v1} transducins, ${v2} cGMP are broken down per transducin. How many cGMP is that in total?`), x, 0, '', L(`${p} · ${v1} = ${big(transducins(p, v1))} Transducine, · ${v2} = ${big(x)}`, `${p} × ${v1} = ${big(transducins(p, v1))} transducins, × ${v2} = ${big(x)}`), { p, v1, v2 }, { pic: 'rod' });
    }
    case 'aenderung': {
      const i = pick(r, [30, 60, 90, 270, 570]);
      const x = Math.round((U_DARK - voltage(i)) * 10) / 10;
      return numeric(L(`Modell: Im Dunkeln −35 mV, bei I Lichtteilchen U = −35 mV − 25 mV · I / (I + 30). Um wie viele mV sinkt die Spannung bei I = ${i}?`, `Model: −35 mV in the dark, U = −35 mV − 25 mV × I / (I + 30) for I photons. By how many mV does the voltage fall for I = ${i}?`), x, 0.1, 'mV', L(`25 · ${i}/${i + I_HALF} = ${num(x, 'de', 1)} mV`, `25 × ${i}/${i + I_HALF} = ${num(x, 'en', 1)} mV`), { i }, { pic: 'rod' });
    }
    case 'sperre':
      return ask(BLOCK);
    case 'anpassung':
      return ask(ADAPT);
    case 'abgestuft':
      return ask(GRADED);
    case 'halb': {
      const p = pick(r, [50, 75, 90]);
      const x = (I_HALF * p) / (100 - p);
      return numeric(L(`Modell: U = −35 mV − 25 mV · I / (I + 30). Bei welcher Lichtstärke I ist die Änderung ${p} % des größtmöglichen Werts von ${U_DARK - U_LIGHT} mV erreicht?`, `Model: U = −35 mV − 25 mV × I / (I + 30). At which intensity I does the change reach ${p} % of the largest possible value of ${U_DARK - U_LIGHT} mV?`), x, 0.5, '', L(`I/(I + 30) = ${num(p / 100, 'de', 2)} → I = ${num(x, 'de', 0)} Lichtteilchen`, `I/(I + 30) = ${num(p / 100, 'en', 2)} → I = ${num(x, 'en', 0)} photons`), { p }, { pic: 'rod' });
    }
  }
});

/** Tausendertrennung entfernen, damit „10 000“ wie „10000“ gilt */
export function normalize(raw: string, t: Pick<BioTask, 'answer'>): string {
  return joinThousands(raw, t.answer);
}

/** Prüft eine Eingabe; null = keine Zahl. */
export function checkTask(t: Pick<BioTask, 'choices' | 'answer' | 'tol'>, raw: string): boolean | null {
  return checkAnswer(t, joinThousands(raw, t.answer));
}
