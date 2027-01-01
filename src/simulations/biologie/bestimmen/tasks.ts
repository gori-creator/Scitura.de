/** Übungsaufgaben „Bestimmen und Ordnen“: sieben Arten je Niveau. */
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { has, RANKS, shared, sharedRank, SYSTEM, THINGS, TRAITS, type Kind, type Rank, type SetId, type Thing } from './model';
import { LEAF_INFO, NAMES, QUESTIONS, RANK_NAMES, TAXA } from './names';

export type TaskKind = 'blatt' | 'merkmal' | 'trennt' | 'rang' | 'fach' | 'anzahl' | 'aussage' | 'gemeinsam' | 'naeher' | 'mindest' | 'doppel' | 'aehnlich' | 'frage' | 'mittel';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['blatt', 'merkmal', 'trennt', 'fach', 'anzahl', 'aussage', 'rang'],
  erhoeht: ['gemeinsam', 'mindest', 'naeher', 'doppel', 'mittel', 'aehnlich', 'frage'],
};
export type TaskFigure = { ids: readonly string[] };

interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
}
const RIGHT = [
  L('Ein Bestimmungsschlüssel führt mit einfachen Fragen zum Namen.', 'An identification key leads to the name with simple questions.'),
  L('Tiere mit ähnlicher Form müssen nicht nah verwandt sein.', 'Animals with a similar shape need not be closely related.'),
  L('Alle Säugetiere säugen ihre Jungen mit Milch.', 'All mammals feed their young with milk.'),
  L('Eine Spinne ist kein Insekt, denn sie hat acht Beine.', 'A spider is not an insect because it has eight legs.'),
  L('Zu einer Familie können mehrere Gattungen gehören.', 'A family can contain several genera.'),
] as const;
const WRONG = [
  L('Der Delfin ist ein Fisch, weil er im Wasser lebt.', 'The dolphin is a fish because it lives in water.'),
  L('Die Fledermaus ist ein Vogel, weil sie fliegt.', 'The bat is a bird because it flies.'),
  L('Nadelbäume haben keine Blätter.', 'Conifers have no leaves.'),
  L('Alle Tiere ohne Wirbelsäule sind eng miteinander verwandt.', 'All animals without a backbone are closely related.'),
  L('Zu einer Art gehören mehrere Familien.', 'A species contains several families.'),
  L('Ein Schlüssel funktioniert nur, wenn man den Namen schon kennt.', 'A key only works if you already know the name.'),
] as const;
const SORT: readonly Pair[] = [
  { q: L('Welches Tier gehört nicht zu den Insekten?', 'Which animal is not an insect?'), right: NAMES.spinne, wrong: [NAMES.ameise, NAMES.marienkaefer, NAMES.heuschrecke], why: L('Spinnen haben acht Beine, Insekten sechs.', 'Spiders have eight legs, insects have six.') },
  { q: L('Zu welcher Gruppe gehört der Delfin?', 'Which group does the dolphin belong to?'), right: L('Säugetiere', 'mammals'), wrong: [L('Fische', 'fish'), L('Amphibien', 'amphibians'), L('Weichtiere', 'molluscs')], why: L('Er atmet mit Lungen und säugt seine Jungen.', 'It breathes with lungs and feeds its young with milk.') },
  { q: L('Welches Tier hat eine Wirbelsäule?', 'Which animal has a backbone?'), right: NAMES.grasfrosch, wrong: [NAMES.regenwurm, NAMES.schnecke, NAMES.honigbiene], why: L('Der Grasfrosch ist ein Amphibium und damit ein Wirbeltier.', 'The common frog is an amphibian and so a vertebrate.') },
  { q: L('Welches Tier gehört zu den Weichtieren?', 'Which animal is a mollusc?'), right: NAMES.schnecke, wrong: [NAMES.regenwurm, NAMES.spinne, NAMES.zauneidechse], why: L('Schnecken, Muscheln und Tintenfische sind Weichtiere. Der Regenwurm ist ein Ringelwurm.', 'Snails, mussels and squid are molluscs. The earthworm is an annelid.') },
];
const DOUBLE: readonly Pair[] = [
  { q: L('Amsel: Turdus merula. Singdrossel: Turdus philomelos. Was sagt das Wort Turdus?', 'Blackbird: Turdus merula. Song thrush: Turdus philomelos. What does the word Turdus tell you?'), right: L('Beide gehören zur selben Gattung.', 'Both belong to the same genus.'), wrong: [L('Beide gehören zur selben Art.', 'Both belong to the same species.'), L('Beide leben im selben Nest.', 'Both live in the same nest.'), L('Beide wurden im selben Jahr entdeckt.', 'Both were discovered in the same year.')], why: L('Das erste Wort nennt die Gattung, beide Wörter zusammen die Art.', 'The first word names the genus, both words together the species.') },
  { q: L('Warum benutzt die Biologie lateinische Doppelnamen?', 'Why does biology use Latin double names?'), right: L('Sie sind in allen Sprachen gleich und eindeutig.', 'They are the same in all languages and unambiguous.'), wrong: [L('Sie sind immer kürzer als deutsche Namen.', 'They are always shorter than everyday names.'), L('Sie verraten das Alter des Tieres.', 'They reveal the age of the animal.'), L('Sie nennen immer den Lebensraum.', 'They always name the habitat.')], why: L('Umgangsnamen wechseln von Ort zu Ort. Der Doppelname bleibt gleich.', 'Everyday names change from place to place. The double name stays the same.') },
  { q: L('Welcher Name ist richtig geschrieben?', 'Which name is written correctly?'), right: L('Apis mellifera', 'Apis mellifera'), wrong: [L('apis Mellifera', 'apis Mellifera'), L('Apis Mellifera', 'Apis Mellifera'), L('apis mellifera', 'apis mellifera')], why: L('Die Gattung schreibt man groß, den zweiten Teil klein.', 'The genus starts with a capital letter, the second part does not.') },
];
const ALIKE: readonly Pair[] = [
  { q: L('Hai und Delfin haben beide eine Stromlinienform. Warum?', 'Shark and dolphin both have a streamlined shape. Why?'), right: L('Die Form entstand in beiden Linien unabhängig, weil sie im Wasser vorteilhaft war.', 'The shape evolved independently in both lines because it was an advantage in water.'), wrong: [L('Delfine stammen von Haien ab.', 'Dolphins descend from sharks.'), L('Beide gehören zur selben Ordnung.', 'Both belong to the same order.'), L('Der Delfin ahmt den Hai nach.', 'The dolphin imitates the shark.')], why: L('Ähnlichkeit durch gleiche Umwelt heißt Konvergenz. Der Delfin ist ein Säugetier.', 'Similarity due to the same environment is called convergence. The dolphin is a mammal.') },
  { q: L('Welches Merkmal spricht am besten für Verwandtschaft?', 'Which feature is the best evidence of relationship?'), right: L('ähnliche DNA', 'similar DNA'), wrong: [L('gleiche Farbe', 'the same colour'), L('gleicher Lebensraum', 'the same habitat'), L('gleiche Körpergröße', 'the same body size')], why: L('DNA wird vererbt. Farbe, Größe und Lebensraum können unabhängig gleich sein.', 'DNA is inherited. Colour, size and habitat can be the same independently.') },
  { q: L('Warum ist „Wirbellose“ keine natürliche Verwandtschaftsgruppe?', 'Why are “invertebrates” not a natural group of relatives?'), right: L('Der Name fasst nur alle Tiere zusammen, denen etwas fehlt.', 'The name just lumps together all animals that lack something.'), wrong: [L('Es gibt nur sehr wenige Arten davon.', 'There are only very few species of them.'), L('Sie leben alle im Wasser.', 'They all live in water.'), L('Sie haben keine Vorfahren.', 'They have no ancestors.')], why: L('Seesterne sind zum Beispiel näher mit uns verwandt als mit Insekten.', 'Starfish, for example, are more closely related to us than to insects.') },
];
const ASK: readonly Pair[] = [
  { q: L('Welche Frage passt am besten in einen Bestimmungsschlüssel?', 'Which question fits best into an identification key?'), right: L('Ist der Blattrand gesägt?', 'Is the edge of the leaf toothed?'), wrong: [L('Ist das Blatt schön?', 'Is the leaf beautiful?'), L('Ist das Blatt eher groß?', 'Is the leaf rather large?'), L('Gefällt dir die Farbe?', 'Do you like the colour?')], why: L('Die Frage ist klar mit Ja oder Nein zu beantworten, auch von anderen.', 'The question can clearly be answered with yes or no, by others too.') },
  { q: L('Warum ist „Ist es grün?“ bei Laubblättern eine schlechte Frage?', 'Why is “Is it green?” a poor question for leaves?'), right: L('Sie teilt die Gruppe nicht, und die Farbe ändert sich im Jahr.', 'It does not split the group, and the colour changes during the year.'), wrong: [L('Farben darf man nicht beschreiben.', 'Colours must not be described.'), L('Kein Blatt ist grün.', 'No leaf is green.'), L('Die Frage ist zu lang.', 'The question is too long.')], why: L('Im Sommer sind fast alle Blätter grün, im Herbst nicht mehr.', 'In summer almost all leaves are green, in autumn they no longer are.') },
  { q: L('Welche erste Frage spart bei 8 Arten die meisten Schritte?', 'Which first question saves the most steps with 8 species?'), right: L('eine, die 4 und 4 Arten trennt', 'one that separates 4 and 4 species'), wrong: [L('eine, die 7 und 1 Art trennt', 'one that separates 7 and 1 species'), L('eine, die 6 und 2 Arten trennt', 'one that separates 6 and 2 species'), L('eine, die alle 8 zusammen lässt', 'one that keeps all 8 together')], why: L('Halbieren bringt am meisten: 8, 4, 2, 1. Nach drei Fragen ist die Art gefunden.', 'Halving helps most: 8, 4, 2, 1. After three questions the species is found.') },
];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const d = (x: number, k = 0) => num(x, 'de', k);
  const e = (x: number, k = 0) => num(x, 'en', k);
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why);
  };
  switch (kind) {
    case 'blatt': {
      const all = THINGS.blaetter;
      const t = all[(round * 3) % all.length]!;
      const i = LEAF_INFO[t]!;
      return choice(L('Zu welchem Baum gehört dieses Blatt?', 'Which tree does this leaf belong to?'), NAMES[t], mix(r, all.filter((x) => x !== t)).slice(0, 3).map((x) => NAMES[x]), L(`${NAMES[t].de}. Form: ${i.form.de}. Rand: ${i.rand.de}.`, `${NAMES[t].en}. Shape: ${i.form.en}. Edge: ${i.rand.en}.`), { t }, { ids: [t] });
    }
    case 'merkmal': {
      const all = THINGS.tiere;
      const t = all[(round * 3 + 1) % all.length]!;
      const ok = TRAITS.tiere.filter((x) => x.yes.includes(t));
      const no = TRAITS.tiere.filter((x) => !x.yes.includes(t));
      const S = (id: string) => QUESTIONS.tiere[id]!.short;
      // ohne zutreffendes Merkmal (Regenwurm) ist die richtige Antwort „keines davon“
      const none = L('keines davon', 'none of these');
      const best = ok[ok.length - 1];
      return choice(L('Welches Merkmal trifft auf dieses Tier zu?', 'Which feature applies to this animal?'), best ? S(best.id) : none, [...mix(r, no).slice(0, best ? 2 : 3).map((x) => S(x.id)), ...(best ? [none] : [])], L(`Das Bild zeigt: ${NAMES[t].de}.`, `The picture shows: ${NAMES[t].en.toLowerCase()}.`), { t, right: best?.id ?? '' }, { ids: [t] });
    }
    case 'trennt': {
      const set: SetId = round % 2 ? 'tiere' : 'blaetter';
      const all: readonly Thing[] = THINGS[set];
      const a = pick(r, all);
      const b = pick(r, all.filter((x) => x !== a));
      const ok = TRAITS[set].filter((x) => x.yes.includes(a) !== x.yes.includes(b));
      const no = TRAITS[set].filter((x) => x.yes.includes(a) === x.yes.includes(b));
      const right = pick(r, ok);
      const yes = has(set, a, right.id) ? a : b;
      const Q = (id: string) => QUESTIONS[set][id]!.q;
      return choice(L('Welche Frage unterscheidet diese beiden?', 'Which question tells these two apart?'), Q(right.id), mix(r, no).slice(0, 2).map((x) => Q(x.id)), L(`${NAMES[yes].de}: ja. ${NAMES[yes === a ? b : a].de}: nein.`, `${NAMES[yes].en}: yes. ${NAMES[yes === a ? b : a].en}: no.`), { set, a, b, right: right.id }, { ids: [a, b] });
    }
    case 'fach':
      return ask(SORT);
    case 'anzahl': {
      const n = 2 + Math.floor(r() * 5);
      return numeric(L(`Jede Frage im Schlüssel hat zwei Antworten: ja oder nein. Wie viele Arten lassen sich mit ${n} Fragen nacheinander höchstens unterscheiden?`, `Each question in the key has two answers: yes or no. How many species can be told apart at most with ${n} questions one after another?`), 2 ** n, 0, '', L(`Jede Frage verdoppelt die Zahl der Wege: 2 hoch ${n} = ${2 ** n}.`, `Each question doubles the number of paths: 2 to the power of ${n} = ${2 ** n}.`), { n });
    }
    case 'aussage':
      return choice(L('Welche Aussage stimmt?', 'Which statement is true?'), RIGHT[round % RIGHT.length]!, mix(r, WRONG).slice(0, 3), L('Die anderen Aussagen sind verbreitete Irrtümer.', 'The other statements are common mistakes.'));
    case 'rang': {
      const i = (round * 5 + 3) % 6;
      const big = RANKS[i]!;
      const small = RANKS[i + 1]!;
      const wrong: readonly Rank[] = mix(r, RANKS.filter((x) => x !== big && x !== small)).slice(0, 3);
      return choice(L(`Welche Stufe kommt im System direkt unter ${RANK_NAMES[big].de}?`, `Which level comes directly below ${RANK_NAMES[big].en.toLowerCase()} in the system?`), RANK_NAMES[small], wrong.map((x) => RANK_NAMES[x]), L('Reihenfolge: Reich, Stamm, Klasse, Ordnung, Familie, Gattung, Art.', 'Order: kingdom, phylum, class, order, family, genus, species.'), { i });
    }
    case 'gemeinsam': {
      const pairs: readonly (readonly [Kind, Kind])[] = [['katze', 'hund'], ['amsel', 'singdrossel'], ['katze', 'delfin'], ['loewenzahn', 'sonnenblume'], ['amsel', 'forelle'], ['honigbiene', 'hund']];
      const [a, b] = pairs[round % pairs.length]!;
      const s = sharedRank(a, b)!;
      const g = TAXA[SYSTEM[a][shared(a, b) - 1]!]!;
      return choice(L('Welches ist die unterste Stufe, zu der beide gemeinsam gehören?', 'What is the lowest level that both share?'), RANK_NAMES[s], mix(r, RANKS.filter((x) => x !== s)).slice(0, 3).map((x) => RANK_NAMES[x]), L(`${RANK_NAMES[s].de}: ${g.de}. Darunter trennen sich die Wege.`, `${RANK_NAMES[s].en}: ${g.en}. Below that the paths separate.`), { a, b, s }, { ids: [a, b] });
    }
    case 'mindest': {
      const n = pick(r, [5, 7, 10, 12, 20, 30, 50, 60]);
      const a = Math.ceil(Math.log2(n) - 1e-9);
      return numeric(L(`Ein Ja-Nein-Schlüssel soll ${n} Arten trennen. Wie viele Fragen braucht man für die ungünstigste Art mindestens, auch beim besten Schlüssel?`, `A yes-no key is to separate ${n} species. How many questions are needed at least for the least favourable species, even with the best key?`), a, 0, '', L(`2 hoch ${a - 1} = ${2 ** (a - 1)} reicht nicht für ${n}, 2 hoch ${a} = ${2 ** a} reicht.`, `2 to the power of ${a - 1} = ${2 ** (a - 1)} is not enough for ${n}, 2 to the power of ${a} = ${2 ** a} is.`), { n });
    }
    case 'naeher': {
      const list: readonly (readonly [Kind, Kind, Kind, Kind])[] = [['delfin', 'katze', 'forelle', 'honigbiene'], ['hund', 'delfin', 'amsel', 'forelle'], ['amsel', 'singdrossel', 'honigbiene', 'hund'], ['forelle', 'delfin', 'honigbiene', 'sonnenblume'], ['loewenzahn', 'sonnenblume', 'honigbiene', 'amsel']];
      const [x, near, f1, f2] = list[round % list.length]!;
      const g = TAXA[SYSTEM[x][shared(x, near) - 1]!]!;
      return choice(L('Mit wem ist dieses Lebewesen am nächsten verwandt?', 'Which one is this living thing most closely related to?'), NAMES[near], [NAMES[f1], NAMES[f2]], L(`Beide gehören zur Gruppe: ${g.de}.`, `Both belong to the group: ${g.en}.`), { x, near, far: `${f1} ${f2}` }, { ids: [x] });
    }
    case 'doppel':
      return ask(DOUBLE);
    case 'mittel': {
      const sets = [[1, 2, 3, 3], [2, 2, 2, 2], [1, 2, 3, 4, 4], [2, 2, 2, 3, 3], [1, 3, 3, 3, 3], [2, 2, 3, 3, 3, 3]] as const;
      const s = pick(r, sets);
      const sum = s.reduce((a: number, b) => a + b, 0);
      const t = s.join(', ');
      return numeric(L(`Ein Schlüssel führt zu ${s.length} Arten. Die Zahl der Fragen ist: ${t}. Wie viele Fragen sind es im Durchschnitt? Runde auf eine Stelle nach dem Komma.`, `A key leads to ${s.length} species. The numbers of questions are: ${t}. How many questions is that on average? Round to one decimal place.`), sum / s.length, 0.051, '', L(`Summe ${sum}, geteilt durch ${s.length} ≈ ${d(sum / s.length, 1)}`, `Sum ${sum}, divided by ${s.length} ≈ ${e(sum / s.length, 1)}`), { sum, n: s.length });
    }
    case 'aehnlich':
      return ask(ALIKE);
    case 'frage':
      return ask(ASK);
  }
});
