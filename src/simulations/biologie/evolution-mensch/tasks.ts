/** Übungsaufgaben „Evolution des Menschen“: sieben Arten je Niveau. */
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import type { Walker } from './bones';
import { aliveAt, BRAIN, CULTURE, DIFF, FINDS, PAIRS, PARTS, SKULLS, SPECIES, type Part, type SkullId } from './model';
import { GAIT_TEXT, NAMES, PART_NAMES, S_NAMES } from './scene-zeit';
import { C_NAMES, LAND_NAMES, PAIR_NAMES } from './scene-welt';

export type TaskKind = 'schaedel' | 'gang' | 'aussage' | 'erfindung' | 'erdteil' | 'gehirn' | 'dauer' | 'zeitgleich' | 'merkmal' | 'dna' | 'busch' | 'vielfalt' | 'kultur' | 'tempo';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['schaedel', 'gang', 'erdteil', 'aussage', 'gehirn', 'erfindung', 'dauer'],
  erhoeht: ['zeitgleich', 'merkmal', 'dna', 'busch', 'kultur', 'vielfalt', 'tempo'],
};
export type TaskFigure = { type: 'skull'; id: SkullId } | { type: 'bone'; part: Part; id: Walker };

interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
}
const SKULL_WHY: Record<SkullId, BiText> = {
  schimpanse: L('Kleiner Hirnschädel, weit vorstehender Kiefer und lange Eckzähne.', 'Small braincase, a jaw that sticks out far and long canines.'),
  afarensis: L('Kleiner Hirnschädel und vorstehender Kiefer, aber kurze Eckzähne.', 'Small braincase and a protruding jaw, but short canines.'),
  erectus: L('Flacher, mittelgroßer Hirnschädel, starker Überaugenwulst und kein Kinn.', 'Low, medium-sized braincase, a strong brow ridge and no chin.'),
  neandertaler: L('Langer, großer Hirnschädel, starker Überaugenwulst und kein Kinn.', 'Long, large braincase, a strong brow ridge and no chin.'),
  sapiens: L('Hoher, runder Hirnschädel, flaches Gesicht und ein Kinn.', 'High, round braincase, a flat face and a chin.'),
};
const RIGHT = [
  L('Mensch und Schimpanse haben gemeinsame Vorfahren.', 'Humans and chimpanzees share common ancestors.'),
  L('Mehrere Menschenarten lebten zur selben Zeit.', 'Several human species lived at the same time.'),
  L('Der aufrechte Gang entstand lange vor dem großen Gehirn.', 'Walking upright emerged long before the large brain.'),
  L('Homo sapiens entstand in Afrika.', 'Homo sapiens emerged in Africa.'),
  L('Viele heutige Menschen tragen etwas Neandertaler-DNA.', 'Many people today carry some Neanderthal DNA.'),
] as const;
const WRONG = [
  L('Der Mensch stammt vom heutigen Schimpansen ab.', 'Humans descend from today’s chimpanzees.'),
  L('Menschen und Dinosaurier lebten zur selben Zeit.', 'Humans and dinosaurs lived at the same time.'),
  L('Die Menschenarten folgten in einer geraden Reihe aufeinander.', 'The human species followed each other in a straight line.'),
  L('Die Evolution des Menschen hatte ein festes Ziel.', 'Human evolution had a fixed goal.'),
  L('Seit es Homo sapiens gibt, hat die Evolution aufgehört.', 'Evolution stopped once Homo sapiens appeared.'),
  L('Neandertaler waren die direkten Vorfahren aller Menschen.', 'Neanderthals were the direct ancestors of all humans.'),
] as const;
const LANDS: readonly Pair[] = [
  { q: L('Auf welchem Erdteil entstand Homo sapiens?', 'On which continent did Homo sapiens emerge?'), right: LAND_NAMES.afrika, wrong: [LAND_NAMES.europa, LAND_NAMES.asien, LAND_NAMES.amerika], why: L('Die ältesten Funde stammen aus Afrika. Dort ist auch die genetische Vielfalt am größten.', 'The oldest finds come from Africa. Genetic diversity is also greatest there.') },
  { q: L('Welches dieser Gebiete erreichte Homo sapiens zuletzt?', 'Which of these regions did Homo sapiens reach last?'), right: LAND_NAMES.neuseeland, wrong: [LAND_NAMES.australien, LAND_NAMES.europa, LAND_NAMES.amerika], why: L('Neuseeland wurde erst vor etwa 750 Jahren mit Booten erreicht.', 'New Zealand was only reached by boat about 750 years ago.') },
  { q: L('Wie kamen Menschen in der Eiszeit von Asien nach Amerika?', 'How did people get from Asia to America in the ice age?'), right: L('Über trockenes Land im Norden, denn der Meeresspiegel lag tiefer.', 'Over dry land in the north, because the sea level was lower.'), wrong: [L('Über das Festland von Afrika aus.', 'Over the mainland from Africa.'), L('Über eine Landbrücke bei Australien.', 'Over a land bridge near Australia.'), L('Die Erdteile berührten sich damals alle.', 'All continents touched each other then.')], why: L('Viel Wasser war als Eis gebunden. Zwischen Sibirien und Alaska lag das Land Beringia.', 'Much water was bound as ice. Between Siberia and Alaska lay the land called Beringia.') },
  { q: L('Was brauchten Menschen, um Australien zu erreichen?', 'What did people need to reach Australia?'), right: L('Boote oder Flöße', 'boats or rafts'), wrong: [L('nur lange Fußmärsche', 'only long walks'), L('gezähmte Pferde', 'tamed horses'), L('Brücken aus Stein', 'bridges of stone')], why: L('Auch in der Eiszeit blieb zwischen Asien und Australien offenes Meer.', 'Even in the ice age open sea remained between Asia and Australia.') },
];
const BUSH: readonly Pair[] = [
  { q: L('Warum ist ein verzweigter Busch ein besseres Bild als eine Leiter?', 'Why is a branching bush a better picture than a ladder?'), right: L('Mehrere Arten lebten nebeneinander, viele Zweige starben aus.', 'Several species lived side by side, many branches died out.'), wrong: [L('Jede Art wurde genau durch die nächste ersetzt.', 'Each species was replaced by exactly the next one.'), L('Alle Arten entstanden am selben Tag.', 'All species emerged on the same day.'), L('Spätere Arten sind immer besser als frühere.', 'Later species are always better than earlier ones.')], why: L('Die Zeitbalken überlappen sich. Übrig blieb nur Homo sapiens.', 'The time bars overlap. Only Homo sapiens remained.') },
  { q: L('Homo naledi hatte ein kleines Gehirn und lebte noch vor 300 000 Jahren. Was zeigt das?', 'Homo naledi had a small brain and still lived 300,000 years ago. What does this show?'), right: L('Das Gehirn wuchs nicht in allen Linien gleichmäßig.', 'The brain did not grow steadily in all lines.'), wrong: [L('Homo naledi war ein Vorfahr der Schimpansen.', 'Homo naledi was an ancestor of chimpanzees.'), L('Große Gehirne gab es damals noch nicht.', 'Large brains did not exist yet.'), L('Alle Arten haben ein gleich großes Gehirn.', 'All species have brains of the same size.')], why: L('Zur selben Zeit lebten Arten mit mehr als doppelt so großem Gehirn.', 'At the same time there were species with brains more than twice as large.') },
  { q: L('Was spricht dafür, dass Neandertaler und Homo sapiens gemeinsame Kinder hatten?', 'What suggests that Neanderthals and Homo sapiens had children together?'), right: L('Viele heutige Menschen tragen 1 bis 2 % Neandertaler-DNA.', 'Many people today carry 1 to 2 % Neanderthal DNA.'), wrong: [L('Beide hatten ein Kinn.', 'Both had a chin.'), L('Beide lebten nur in Australien.', 'Both lived only in Australia.'), L('Beide hatten lange Eckzähne.', 'Both had long canines.')], why: L('Diese DNA gelangte durch gemeinsame Nachkommen in unsere Linie.', 'This DNA entered our line through shared offspring.') },
];
const VARIETY: readonly Pair[] = [
  { q: L('Warum lassen sich Menschen biologisch nicht in Rassen einteilen?', 'Why can people not be divided into biological races?'), right: L('Die meisten Unterschiede liegen innerhalb jeder Gruppe, Übergänge sind fließend.', 'Most differences lie within every group, transitions are gradual.'), wrong: [L('Alle Menschen haben genau dieselbe DNA.', 'All people have exactly the same DNA.'), L('Es gibt zu wenige Menschen für eine Einteilung.', 'There are too few people for a division.'), L('Die DNA des Menschen wurde nie untersucht.', 'Human DNA has never been studied.')], why: L('Es gibt keine natürlichen Grenzen zwischen Gruppen. Der Begriff entstand aus Rassismus, nicht aus Messungen.', 'There are no natural boundaries between groups. The term came from racism, not from measurements.') },
  { q: L('Wo ist die genetische Vielfalt der Menschen am größten?', 'Where is human genetic diversity greatest?'), right: LAND_NAMES.afrika, wrong: [LAND_NAMES.europa, LAND_NAMES.amerika, LAND_NAMES.australien], why: L('Dort leben Menschen am längsten. Nur ein Teil der Vielfalt zog in andere Erdteile weiter.', 'People have lived there longest. Only part of the diversity moved on to other continents.') },
  { q: L('Die Hautfarbe ändert sich vom Äquator zu den Polen hin allmählich. Was erklärt das am besten?', 'Skin colour changes gradually from the equator towards the poles. What explains this best?'), right: L('Selektion durch unterschiedlich starke UV-Strahlung', 'selection by different strengths of UV radiation'), wrong: [L('getrennte Herkunft von verschiedenen Affenarten', 'separate origin from different ape species'), L('unterschiedlich große Gehirne', 'brains of different sizes'), L('ein angeborenes Ziel der Evolution', 'an inborn goal of evolution')], why: L('Dunkle Haut schützt vor starker UV-Strahlung, helle Haut bildet bei wenig Licht leichter Vitamin D.', 'Dark skin protects from strong UV radiation, light skin makes vitamin D more easily in weak light.') },
];
const CULT: readonly Pair[] = [
  { q: L('Was ist ein Beispiel für kulturelle Evolution?', 'What is an example of cultural evolution?'), right: L('Kinder lernen die Herstellung von Werkzeugen von anderen.', 'Children learn from others how to make tools.'), wrong: [L('Eine Mutation verändert ein Enzym.', 'A mutation changes an enzyme.'), L('Die Blutgruppe wird vererbt.', 'The blood group is inherited.'), L('Ein Vogel wächst schneller als sein Nachbar.', 'A bird grows faster than its neighbour.')], why: L('Kultur wird durch Lernen weitergegeben, nicht durch Gene.', 'Culture is passed on by learning, not by genes.') },
  { q: L('Warum breitet sich Gelerntes oft schneller aus als ein vererbtes Merkmal?', 'Why does something learned often spread faster than an inherited trait?'), right: L('Es kann an beliebig viele Menschen weitergegeben werden, auch ohne Verwandtschaft.', 'It can be passed on to any number of people, even if they are not related.'), wrong: [L('Es verändert sofort die DNA aller Zuhörer.', 'It changes the DNA of all listeners at once.'), L('Gene werden nur alle tausend Jahre vererbt.', 'Genes are only inherited every thousand years.'), L('Gelerntes wird nie vergessen.', 'What is learned is never forgotten.')], why: L('Gene gehen nur an eigene Kinder. Das dauert viele Generationen.', 'Genes only pass to one’s own children. This takes many generations.') },
  { q: L('Erwachsene, die Milchzucker verdauen können, sind dort häufig, wo lange Milchvieh gehalten wurde. Was zeigt das?', 'Adults who can digest milk sugar are common where dairy animals have long been kept. What does this show?'), right: L('Kultur kann die Selektion von Genen verändern.', 'Culture can change the selection of genes.'), wrong: [L('Milch erzeugt gezielt nützliche Mutationen.', 'Milk creates useful mutations on purpose.'), L('Gene spielen für die Verdauung keine Rolle.', 'Genes play no role in digestion.'), L('Kultur und Gene beeinflussen sich nie.', 'Culture and genes never influence each other.')], why: L('Die Viehhaltung machte ein zufällig entstandenes Merkmal vorteilhaft.', 'Keeping animals made a trait that arose by chance an advantage.') },
];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const d = (x: number, k = 0) => num(x, 'de', k);
  const e = (x: number, k = 0) => num(x, 'en', k);
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why);
  };
  switch (kind) {
    case 'schaedel': {
      const s = SKULLS[(round * 2 + 4) % SKULLS.length]!;
      return choice(L('Zu wem gehört dieser Schädel?', 'Whose skull is this?'), S_NAMES[s], mix(r, SKULLS.filter((x) => x !== s)).slice(0, 3).map((x) => S_NAMES[x]), SKULL_WHY[s], { s }, { type: 'skull', id: s });
    }
    case 'gang': {
      const part = PARTS[round % PARTS.length]!;
      const ape = (round + Math.floor(round / 4)) % 2 === 0;
      const id: Walker = ape ? 'schimpanse' : 'sapiens';
      const up = L('dauerhaft auf zwei Beinen', 'permanently on two legs');
      const four = L('meist auf allen vieren und kletternd', 'mostly on all fours and climbing');
      const t = GAIT_TEXT[part][id];
      return choice(L(`Das Bild zeigt: ${PART_NAMES[part].de}. Wie bewegte sich dieses Lebewesen vor allem?`, `The picture shows: ${PART_NAMES[part].en.toLowerCase()}. How did this creature mainly move?`), ape ? four : up, [ape ? up : four, L('schwimmend', 'by swimming')], t, { part }, { type: 'bone', part, id });
    }
    case 'erdteil':
      return ask(LANDS);
    case 'aussage':
      return choice(L('Welche Aussage stimmt?', 'Which statement is true?'), RIGHT[round % RIGHT.length]!, mix(r, WRONG).slice(0, 3), L('Die anderen Aussagen sind verbreitete Irrtümer.', 'The other statements are common mistakes.'));
    case 'gehirn': {
      const s = pick(r, ['schimpanse', 'afarensis', 'erectus'] as const);
      const a = BRAIN[s];
      const b = BRAIN.sapiens;
      return numeric(L(`Gehirnvolumen: ${S_NAMES[s].de} ${a} mL, Mensch heute ${b} mL. Wie viele Male so groß ist unser Gehirn? Runde auf eine Stelle nach dem Komma.`, `Brain volume: ${S_NAMES[s].en} ${a} mL, human today ${b} mL. How many times as large is our brain? Round to one decimal place.`), b / a, 0.06, '', L(`${b} mL : ${a} mL ≈ ${d(b / a, 1)}`, `${b} mL : ${a} mL ≈ ${e(b / a, 1)}`), { a, b });
    }
    case 'erfindung': {
      const i = (round * 3) % (CULTURE.length - 3);
      const four = CULTURE.slice(i, i + 4);
      const first = four[0]!;
      return choice(L('Was davon gab es zuerst?', 'Which of these came first?'), C_NAMES[first.id], four.slice(1).map((c) => C_NAMES[c.id]), first.ago >= 1e6 ? L(`Vor etwa ${d(first.ago / 1e6, 1)} Millionen Jahren, alles andere kam später.`, `About ${e(first.ago / 1e6, 1)} million years ago, everything else came later.`) : L(`Vor etwa ${d(first.ago / 1000, 1)} Tausend Jahren, alles andere kam später.`, `About ${e(first.ago / 1000, 1)} thousand years ago, everything else came later.`), { i });
    }
    case 'dauer': {
      const s = pick(r, ['afarensis', 'africanus', 'habilis', 'boisei', 'erectus'] as const);
      const f = FINDS[s];
      return numeric(L(`Funde von ${NAMES[s].de} sind ${d(f.from, 2)} bis ${d(f.to, 2)} Millionen Jahre alt. Wie viele Millionen Jahre umfasst das?`, `Finds of ${NAMES[s].en} are ${e(f.from, 2)} to ${e(f.to, 2)} million years old. How many million years does this cover?`), f.from - f.to, 0.02, '', L(`${d(f.from, 2)} − ${d(f.to, 2)} = ${d(f.from - f.to, 2)}. Homo sapiens gibt es erst seit etwa 0,3 Millionen Jahren.`, `${e(f.from, 2)} − ${e(f.to, 2)} = ${e(f.from - f.to, 2)}. Homo sapiens has only existed for about 0.3 million years.`), { from: f.from, to: f.to });
    }
    case 'zeitgleich': {
      const t = pick(r, [3.1, 2.2, 1.6, 0.3, 0.06]);
      const now = aliveAt(t);
      const s = pick(r, now);
      const wrong = mix(r, SPECIES.filter((x) => FINDS[x].to > t + 0.15 || FINDS[x].from < t - 0.03)).slice(0, 3);
      const w = { de: t < 1 ? `${d(t * 1000)} 000 Jahren` : `${d(t, 1)} Millionen Jahren`, en: t < 1 ? `${e(t * 1000)},000 years` : `${e(t, 1)} million years` };
      return choice(L(`Welche Art lebte vor ${w.de}?`, `Which species lived ${w.en} ago?`), NAMES[s], wrong.map((x) => NAMES[x]), L(`Funde von ${NAMES[s].de}: ${d(FINDS[s].from, 2)} bis ${d(FINDS[s].to, 2)} Millionen Jahre alt.`, `Finds of ${NAMES[s].en}: ${e(FINDS[s].from, 2)} to ${e(FINDS[s].to, 2)} million years old.`), { t, s, wrong: wrong.join(' ') });
    }
    case 'merkmal': {
      const s = (['sapiens', 'schimpanse', 'neandertaler', 'afarensis', 'erectus'] as const)[round % 5]!;
      return choice(L(`Ein Schädel wird beschrieben: ${SKULL_WHY[s].de} Zu wem passt das?`, `A skull is described: ${SKULL_WHY[s].en} Who does it match?`), S_NAMES[s], mix(r, SKULLS.filter((x) => x !== s)).slice(0, 3).map((x) => S_NAMES[x]), L(`Gehirnvolumen dazu: etwa ${BRAIN[s]} mL.`, `Brain volume: about ${BRAIN[s]} mL.`), { s });
    }
    case 'dna': {
      const p = PAIRS[1 + (round % 3)]!;
      const len = pick(r, [2000, 3000, 5000, 8000]);
      const a = (len / 1000) * DIFF[p];
      return numeric(L(`Verglichen: ${PAIR_NAMES[p].de}. Von 1000 DNA-Bausteinen ${DIFF[p] === 1 ? 'ist' : 'sind'} etwa ${DIFF[p]} verschieden. Wie viele sind es bei ${len} Bausteinen?`, `Compared: ${PAIR_NAMES[p].en}. Of 1000 DNA building blocks about ${DIFF[p]} ${DIFF[p] === 1 ? 'is' : 'are'} different. How many are there in ${len} building blocks?`), a, 0.5, '', L(`${len} : 1000 · ${DIFF[p]} = ${d(a)}`, `${len} : 1000 · ${DIFF[p]} = ${e(a)}`), { len, n: DIFF[p] });
    }
    case 'busch':
      return ask(BUSH);
    case 'kultur':
      return ask(CULT);
    case 'vielfalt':
      return ask(VARIETY);
    case 'tempo': {
      const g = pick(r, [20, 40, 80, 120, 200]);
      const s = pick(r, [20, 25, 30]);
      return numeric(L(`Ein vorteilhaftes Merkmal braucht ${g} Generationen, bis die Hälfte es hat. Eine Generation dauert ${s} Jahre. Wie viele Jahre sind das?`, `A favourable trait needs ${g} generations until half the people have it. One generation lasts ${s} years. How many years is that?`), g * s, 0.5, '', L(`${g} · ${s} = ${d(g * s)} Jahre. Wissen kann sich in wenigen Jahren verbreiten.`, `${g} · ${s} = ${e(g * s)} years. Knowledge can spread within a few years.`), { g, s });
    }
  }
});
