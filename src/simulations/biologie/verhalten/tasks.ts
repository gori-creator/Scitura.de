/** Übungsaufgaben „Verhalten bei Tieren“: sieben Arten je Niveau. */
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { CASES, ORIGIN, ORIGINS } from './model';
import { CASE_TEXT, ORIGIN_NAMES } from './names';

export type TaskKind = 'herkunft' | 'begriff' | 'reiz' | 'praegung' | 'aussage' | 'aufstieg' | 'erfolg' | 'versuch' | 'bilanz' | 'isoliert' | 'ursache' | 'verlernen' | 'guenstig' | 'zeit';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['herkunft', 'begriff', 'aufstieg', 'reiz', 'praegung', 'aussage', 'erfolg'],
  erhoeht: ['versuch', 'bilanz', 'isoliert', 'guenstig', 'ursache', 'verlernen', 'zeit'],
};
export type TaskFigure = { pic: string };

interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
}
const PIC: Record<(typeof CASES)[number], string> = { spinne: 'spinne', hund: 'hund', ente: 'ente-weibchen', katze: 'katze', blaumeise: 'blaumeise', amsel: 'amsel', nuss: 'eichhoernchen', biene: 'honigbiene' };

const TERMS: readonly (readonly [BiText, BiText])[] = [
  [L('Prägung', 'imprinting'), L('Ein Tier lernt in einer kurzen, empfindlichen Zeit sehr dauerhaft, wem es folgt.', 'An animal learns in a short sensitive period, and very lastingly, whom to follow.')],
  [L('Schlüsselreiz', 'key stimulus'), L('Ein einfacher Reiz löst ein angeborenes Verhalten aus.', 'A simple stimulus triggers an innate behaviour.')],
  [L('Lernen am Erfolg', 'learning by success'), L('Ein Verhalten wird häufiger, weil eine Belohnung folgt.', 'A behaviour becomes more frequent because a reward follows.')],
  [L('klassische Konditionierung', 'classical conditioning'), L('Ein vorher neutraler Reiz löst eine Reaktion aus, weil er oft zusammen mit Futter kam.', 'A previously neutral stimulus triggers a response because it often came together with food.')],
  [L('Nachahmung', 'imitation'), L('Ein Tier übernimmt eine Handlung, die es bei einem anderen gesehen hat.', 'An animal takes over an action it has seen in another one.')],
  [L('Gewöhnung', 'habituation'), L('Ein Tier reagiert auf einen harmlosen, oft wiederholten Reiz immer schwächer.', 'An animal responds more and more weakly to a harmless stimulus that is repeated often.')],
];
const BELL: readonly Pair[] = [
  { q: L('Ein Hund hört oft eine Glocke kurz vor dem Futter. Was ist die Glocke vor dem Training?', 'A dog often hears a bell just before food. What is the bell before the training?'), right: L('ein neutraler Reiz', 'a neutral stimulus'), wrong: [L('ein bedingter Reiz', 'a conditioned stimulus'), L('eine Belohnung', 'a reward'), L('ein angeborenes Verhalten', 'an innate behaviour')], why: L('Die Glocke löst zuerst keinen Speichel aus. Erst durch das Training wird sie zum bedingten Reiz.', 'At first the bell does not trigger saliva. Only through the training does it become a conditioned stimulus.') },
  { q: L('Der Hund speichelt jetzt schon beim Klang der Glocke. Wie heißt diese Reaktion?', 'The dog now already drools at the sound of the bell. What is this response called?'), right: L('bedingte Reaktion', 'conditioned response'), wrong: [L('unbedingte Reaktion', 'unconditioned response'), L('Prägung', 'imprinting'), L('Gewöhnung', 'habituation')], why: L('Sie ist durch Lernen entstanden. Speichel beim Futter selbst ist die unbedingte, angeborene Reaktion.', 'It arose through learning. Saliva at the food itself is the unconditioned, innate response.') },
  { q: L('Die Glocke klingelt nun viele Male ohne Futter. Was passiert?', 'Now the bell rings many times without food. What happens?'), right: L('Die Reaktion auf die Glocke wird schwächer.', 'The response to the bell becomes weaker.'), wrong: [L('Die Reaktion wird stärker.', 'The response becomes stronger.'), L('Der Hund speichelt auch beim Futter nicht mehr.', 'The dog no longer drools at food either.'), L('Nichts, Gelerntes bleibt immer gleich.', 'Nothing, what is learned always stays the same.')], why: L('Die Glocke kündigt kein Futter mehr an. Das nennt man Löschung.', 'The bell no longer announces food. This is called extinction.') },
];
const TRUE = [
  L('Viele Verhaltensweisen haben angeborene und erlernte Anteile.', 'Many behaviours have innate and learned parts.'),
  L('Auch ein angeborenes Verhalten braucht oft einen Auslöser.', 'Even an innate behaviour often needs a trigger.'),
  L('Küken können auch auf einen bewegten Gegenstand geprägt werden.', 'Ducklings can also be imprinted on a moving object.'),
  L('Tiere können von anderen Tieren lernen.', 'Animals can learn from other animals.'),
] as const;
const FALSE = [
  L('Alles, was ein Tier kann, hat es gelernt.', 'Everything an animal can do it has learned.'),
  L('Insekten können nichts lernen.', 'Insects cannot learn anything.'),
  L('Prägung gelingt in jedem Alter gleich gut.', 'Imprinting works equally well at any age.'),
  L('Die Krähe rechnet die beste Höhe aus.', 'The crow calculates the best height.'),
  L('Angeborenes Verhalten zeigt sich immer schon bei der Geburt.', 'Innate behaviour always shows right at birth.'),
  L('Nur Säugetiere zeigen angeborenes Verhalten.', 'Only mammals show innate behaviour.'),
] as const;
const AGE: readonly Pair[] = [
  { q: L('In welchem Alter gelang die Prägung von Entenküken im Versuch am besten?', 'At what age did the imprinting of ducklings work best in the experiment?'), right: L('nach etwa 13 bis 16 Stunden', 'after about 13 to 16 hours'), wrong: [L('nach etwa 3 Tagen', 'after about 3 days'), L('nach etwa 2 Wochen', 'after about 2 weeks'), L('in jedem Alter gleich gut', 'equally well at any age')], why: L('Nach mehr als 28 Stunden gelang sie in diesem Versuch gar nicht mehr.', 'After more than 28 hours it no longer worked at all in this experiment.') },
  { q: L('Küken sahen in der empfindlichen Zeit nur einen rollenden Ball. Was tun sie später?', 'In the sensitive period ducklings only saw a rolling ball. What do they do later?'), right: L('Sie folgen dem Ball.', 'They follow the ball.'), wrong: [L('Sie folgen trotzdem der Ente.', 'They follow the duck anyway.'), L('Sie folgen nie etwas.', 'They never follow anything.'), L('Sie fliehen vor dem Ball.', 'They flee from the ball.')], why: L('Das Nachlaufen ist angeboren. Das Ziel wird in der empfindlichen Zeit gelernt.', 'Following is innate. The target is learned in the sensitive period.') },
  { q: L('Was ist bei der Prägung angeboren?', 'What is innate in imprinting?'), right: L('die Bereitschaft, etwas Bewegtem zu folgen', 'the readiness to follow something moving'), wrong: [L('das genaue Bild der Mutter', 'the exact picture of the mother'), L('der Weg zum Teich', 'the way to the pond'), L('nichts, alles ist gelernt', 'nothing, everything is learned')], why: L('Wie die Mutter aussieht, lernen die Küken erst.', 'What the mother looks like the ducklings only learn later.') },
];
const SUCCESS: readonly Pair[] = [
  { q: L('Eine Meise öffnet eine Klappe und findet jedes Mal Futter. Wie ändert sich die Zeit bis zum Öffnen?', 'A tit opens a flap and finds food every time. How does the time until opening change?'), right: L('Sie wird von Versuch zu Versuch kürzer.', 'It becomes shorter from trial to trial.'), wrong: [L('Sie wird länger.', 'It becomes longer.'), L('Sie bleibt immer gleich.', 'It always stays the same.'), L('Sie ist schon beim ersten Mal am kürzesten.', 'It is shortest the very first time.')], why: L('Auf die Handlung folgt Erfolg. Darum zeigt das Tier sie öfter und schneller.', 'Success follows the action. So the animal shows it more often and faster.') },
  { q: L('Nach dem Lernen bleibt die Futterkiste leer. Was ist zu erwarten?', 'After learning, the food box stays empty. What is to be expected?'), right: L('Die Meise öffnet sie nach und nach seltener.', 'The tit gradually opens it less often.'), wrong: [L('Sie öffnet sie immer schneller.', 'It opens it faster and faster.'), L('Sie vergisst sofort alles.', 'It forgets everything at once.'), L('Sie öffnet sie genau gleich oft weiter.', 'It keeps opening it exactly as often.')], why: L('Ohne Belohnung wird das gelernte Verhalten schwächer. Das dauert mehrere Versuche.', 'Without a reward the learned behaviour becomes weaker. This takes several trials.') },
  { q: L('Was unterscheidet Lernen am Erfolg von der klassischen Konditionierung?', 'What is the difference between learning by success and classical conditioning?'), right: L('Das Tier tut selbst etwas, und die Folge entscheidet.', 'The animal does something itself, and the consequence decides.'), wrong: [L('Es gibt dabei nie Futter.', 'There is never any food.'), L('Es ist angeboren.', 'It is innate.'), L('Es gelingt nur bei Hunden.', 'It only works with dogs.')], why: L('Bei der klassischen Konditionierung werden zwei Reize verknüpft, hier eine Handlung und ihre Folge.', 'In classical conditioning two stimuli are linked, here an action and its consequence.') },
];
const DESIGN: readonly Pair[] = [
  { q: L('Löst die Farbe des Flecks das Picken der Möwenküken aus? Welcher Versuch prüft das am besten?', 'Does the colour of the spot trigger the pecking of gull chicks? Which experiment tests this best?'), right: L('gleiche Attrappen, nur die Farbe des Flecks ist verschieden', 'identical dummies, only the colour of the spot differs'), wrong: [L('zwei verschieden große Attrappen in zwei Farben', 'two dummies of different size in two colours'), L('eine Attrappe mit rotem Fleck', 'one dummy with a red spot'), L('eine lebende Möwe und eine Attrappe', 'a living gull and a dummy')], why: L('Nur eine Größe darf sich ändern, sonst bleibt die Ursache unklar.', 'Only one factor may change, otherwise the cause remains unclear.') },
  { q: L('Die Attrappe mit dem roten Fleck wurde viel öfter gezeigt als die anderen. Warum ist das ein Problem?', 'The dummy with the red spot was shown much more often than the others. Why is this a problem?'), right: L('Die Küken können sich an sie gewöhnen. Der Vergleich ist verzerrt.', 'The chicks can get used to it. The comparison is biased.'), wrong: [L('Rot ist keine richtige Farbe für Versuche.', 'Red is not a proper colour for experiments.'), L('Die Küken sehen kein Rot.', 'The chicks cannot see red.'), L('Es ist kein Problem, mehr Daten sind immer besser.', 'It is not a problem, more data are always better.')], why: L('So geschah es in einem berühmten Versuch. Spätere Forschung hat ihn mit gleicher Zahl wiederholt.', 'This happened in a famous experiment. Later research repeated it with equal numbers.') },
];
const ALONE: readonly Pair[] = [
  { q: L('Ein allein aufgezogenes Eichhörnchen vergräbt seine erste Nuss wie ein erfahrenes Tier. Was folgt daraus?', 'A squirrel raised alone buries its first nut like an experienced animal. What follows?'), right: L('Die Bewegungen sind weitgehend angeboren.', 'The movements are largely innate.'), wrong: [L('Es hat von der Mutter gelernt.', 'It learned from its mother.'), L('Alles Verhalten von Eichhörnchen ist angeboren.', 'All behaviour of squirrels is innate.'), L('Es plant für den Winter wie ein Mensch.', 'It plans for winter like a human.')], why: L('Ein Vorbild fehlte. Der Versuch sagt aber nur etwas über dieses eine Verhalten.', 'There was no model. But the experiment only tells us about this one behaviour.') },
  { q: L('Ein allein aufgezogener Buchfink singt, aber nur unvollständig. Was folgt daraus?', 'A chaffinch raised alone sings, but only incompletely. What follows?'), right: L('Der Gesang hat angeborene und erlernte Anteile.', 'The song has innate and learned parts.'), wrong: [L('Der Gesang ist vollständig angeboren.', 'The song is completely innate.'), L('Der Gesang ist vollständig gelernt.', 'The song is completely learned.'), L('Buchfinken können nicht lernen.', 'Chaffinches cannot learn.')], why: L('Etwas Gesang entsteht ohne Vorbild, die volle Strophe erst mit Vorbild.', 'Some song appears without a model, the full song only with one.') },
  { q: L('Ein allein aufgezogenes Tier zeigt ein Verhalten nicht. Warum beweist das noch nicht, dass es gelernt werden muss?', 'An animal raised alone does not show a behaviour. Why does this not prove that it must be learned?'), right: L('Vielleicht fehlte nur der passende Auslöser.', 'Perhaps only the right trigger was missing.'), wrong: [L('Tiere zeigen nie etwas von selbst.', 'Animals never show anything on their own.'), L('Ein Versuch sagt nie etwas aus.', 'An experiment never tells us anything.'), L('Das Tier wollte nicht.', 'The animal did not want to.')], why: L('Angeborenes Verhalten braucht oft einen Reiz, eine Reifezeit oder eine innere Bereitschaft.', 'Innate behaviour often needs a stimulus, time to mature or an inner readiness.') },
];
const CAUSE: readonly Pair[] = [
  { q: L('Warum singt ein Amselmännchen im Frühling? Welche Antwort nennt eine unmittelbare Ursache?', 'Why does a male blackbird sing in spring? Which answer names an immediate cause?'), right: L('Die Tage werden länger, der Hormonspiegel steigt.', 'The days get longer, the hormone level rises.'), wrong: [L('Singende Vorfahren hatten mehr Nachkommen.', 'Singing ancestors had more offspring.'), L('Gesang verbesserte die Chance auf ein Revier, darum blieb er erhalten.', 'Singing improved the chance of a territory, so it was preserved.'), L('Die Amsel will ihre Art erhalten.', 'The blackbird wants to preserve its species.')], why: L('Unmittelbare Ursachen wirken im Körper jetzt. Die Geschichte der Selektion ist die evolutionäre Ursache.', 'Immediate causes act in the body now. The history of selection is the evolutionary cause.') },
  { q: L('Krähen lassen Schnecken aus günstiger Höhe fallen. Welche Antwort nennt eine evolutionäre Ursache?', 'Crows drop snails from a favourable height. Which answer names an evolutionary cause?'), right: L('Sparsame Vorfahren hatten im Mittel mehr Nachkommen.', 'Economical ancestors had more offspring on average.'), wrong: [L('Die Krähe ist gerade hungrig.', 'The crow is hungry right now.'), L('Die Augen melden den Felsen ans Gehirn.', 'The eyes report the rock to the brain.'), L('Die Flugmuskeln ziehen sich zusammen.', 'The flight muscles contract.')], why: L('Die anderen Antworten nennen, was im Tier gerade geschieht.', 'The other answers name what is happening in the animal right now.') },
];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const d = (x: number, k = 0) => num(x, 'de', k);
  const e = (x: number, k = 0) => num(x, 'en', k);
  const ask = (list: readonly Pair[], pic?: string) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, pic ? { pic } : undefined);
  };
  switch (kind) {
    case 'herkunft': {
      const c = CASES[(round * 3) % CASES.length]!;
      const t = CASE_TEXT[c];
      const o = ORIGIN[c];
      return choice(L(`${t.what.de} Ist das angeboren, erlernt oder beides?`, `${t.what.en} Is this innate, learned or both?`), ORIGIN_NAMES[o], ORIGINS.filter((x) => x !== o).map((x) => ORIGIN_NAMES[x]), t.why, { c }, { pic: PIC[c] });
    }
    case 'begriff': {
      const i = round % TERMS.length;
      const [name, text] = TERMS[i]!;
      return choice(L(`Wie heißt das? ${text.de}`, `What is this called? ${text.en}`), name, mix(r, TERMS.filter((_, j) => j !== i)).slice(0, 3).map((x) => x[0]), L(`${name.de}: ${text.de}`, `${name.en[0]!.toUpperCase()}${name.en.slice(1)}: ${text.en}`), { i });
    }
    case 'aufstieg': {
      const h = pick(r, [2, 3, 4, 5, 6, 8]);
      const n = pick(r, [3, 4, 5, 6, 7, 10]);
      return numeric(L(`Eine Krähe lässt eine Schnecke ${n}-mal aus ${h} m Höhe fallen, dann zerbricht das Gehäuse. Wie viele Meter ist sie insgesamt aufgestiegen?`, `A crow drops a snail ${n} times from a height of ${h} m, then the shell breaks. How many metres has it climbed in total?`), n * h, 0, 'm', L(`${n} · ${h} m = ${n * h} m`, `${n} · ${h} m = ${n * h} m`), { n, h }, { pic: 'rabenkraehe' });
    }
    case 'reiz':
      return ask(BELL, 'hund');
    case 'praegung':
      return ask(AGE, 'ente-weibchen');
    case 'aussage':
      return choice(L('Welche Aussage stimmt?', 'Which statement is true?'), TRUE[round % TRUE.length]!, mix(r, FALSE).slice(0, 3), L('Die anderen Aussagen sind verbreitete Irrtümer.', 'The other statements are common mistakes.'));
    case 'erfolg':
      return ask(SUCCESS, 'kohlmeise');
    case 'versuch':
      return ask(DESIGN);
    case 'bilanz': {
      const gain = pick(r, [6, 8, 9, 10, 12]);
      const n = pick(r, [3, 4, 5, 6]);
      const cost = pick(r, [0.2, 0.3, 0.4, 0.5]);
      const a = Math.round((gain - n * cost) * 10) / 10;
      return numeric(L(`Eine Schnecke liefert einer Krähe ${gain} kJ. Jeder Aufstieg kostet ${d(cost, 1)} kJ, nötig sind ${n}. Wie viel Energie bleibt übrig?`, `A snail provides a crow with ${gain} kJ. Each climb costs ${e(cost, 1)} kJ, and ${n} are needed. How much energy is left?`), a, 0.051, 'kJ', L(`${gain} kJ − ${n} · ${d(cost, 1)} kJ = ${d(a, 1)} kJ`, `${gain} kJ − ${n} · ${e(cost, 1)} kJ = ${e(a, 1)} kJ`), { gain, n, cost }, { pic: 'rabenkraehe' });
    }
    case 'isoliert':
      return ask(ALONE);
    case 'guenstig': {
      // drei Höhen mit gemessener Wurfzahl, gesucht ist der kleinste Gesamtaufstieg
      const sets = [[[2, 20], [5, 6], [10, 4]], [[3, 11], [5, 5], [8, 4]], [[2, 18], [4, 8], [7, 4]], [[3, 12], [6, 5], [12, 3]], [[2, 15], [5, 6], [6, 4]]] as const;
      const s = sets[round % sets.length]!;
      const best = [...s].sort((a, b) => a[0] * a[1] - b[0] * b[1])[0]!;
      const t = (x: readonly [number, number]) => L(`${x[0]} m (im Mittel ${x[1]} Würfe)`, `${x[0]} m (${x[1]} drops on average)`);
      const all = s.map((x) => `${x[0]} · ${x[1]} = ${x[0] * x[1]}`).join('; ');
      return choice(L('Bei welcher Abwurfhöhe muss die Krähe insgesamt am wenigsten steigen?', 'At which drop height does the crow have to climb least in total?'), t(best), s.filter((x) => x !== best).map(t), L(`Höhe mal Würfe in Metern: ${all}.`, `Height times drops in metres: ${all}.`), { s: round % sets.length }, { pic: 'rabenkraehe' });
    }
    case 'ursache':
      return ask(CAUSE);
    case 'verlernen': {
      const q = pick(r, [0.8, 0.7, 0.9, 0.5]);
      const n = pick(r, [2, 3]);
      const a = Math.round(100 * q ** n * 10) / 10;
      return numeric(L(`Ein Hund reagiert mit 100 % Stärke auf eine Glocke. Nach jedem Durchgang ohne Futter bleiben ${d(q * 100)} % der vorigen Stärke. Wie viel Prozent sind es nach ${n} Durchgängen?`, `A dog responds to a bell with 100 % strength. After each trial without food ${e(q * 100)} % of the previous strength remains. What percentage is it after ${n} trials?`), a, 0.51, '%', L(`100 % · ${Array(n).fill(d(q, 1)).join(' · ')} ≈ ${d(a, 1)} %`, `100 % · ${Array(n).fill(e(q, 1)).join(' · ')} ≈ ${e(a, 1)} %`), { q, n }, { pic: 'hund' });
    }
    case 'zeit': {
      const a = pick(r, [40, 50, 60, 80]);
      const b = pick(r, [10, 12, 16, 20]);
      const x = ((a - b) / a) * 100;
      return numeric(L(`Eine Meise braucht im ersten Versuch ${a} s zum Öffnen einer Klappe, im zehnten ${b} s. Um wie viel Prozent ist die Zeit gesunken? Runde auf ganze Prozent.`, `A tit needs ${a} s to open a flap in the first trial and ${b} s in the tenth. By what percentage has the time dropped? Round to whole percent.`), x, 0.51, '%', L(`(${a} − ${b}) : ${a} ≈ ${d(x / 100, 2)} ≈ ${d(x)} %`, `(${a} − ${b}) ÷ ${a} ≈ ${e(x / 100, 2)} ≈ ${e(x)} %`), { a, b }, { pic: 'kohlmeise' });
    }
  }
});
