/**
 * Übungsaufgaben „Natürliche Selektion“: sechs Arten je Niveau, zusammen zwölf.
 * Zahlen, Bilder und falsche Antworten wechseln mit der Aufgabennummer.
 */
import { seededRandom } from '../../../sim-core';
import { darkShare, FORMS, nextP, type Form } from './model';
import { STRINGS, type TextKey } from './strings';

export type Loc = { de: string; en: string };
export type Level = 'grund' | 'erhoeht';
export type TaskKind = 'baum' | 'bedingung' | 'zaehlen' | 'sprache' | 'bakterien' | 'form' | 'hw' | 'rueck' | 'naechste' | 'drift' | 'umwelt' | 'deutung';

export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['baum', 'bedingung', 'zaehlen', 'sprache', 'bakterien', 'form'],
  erhoeht: ['hw', 'umwelt', 'rueck', 'drift', 'naechste', 'deutung'],
};

export type Figure = { tree: boolean } | { form: Form };

export interface SelectionTask {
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
  figure?: Figure;
  /** Ausgangswerte, mit denen Tests die Lösung nachrechnen */
  data: Record<string, number | string | boolean>;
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
export function num(x: number, lang: 'de' | 'en', digits = 2): string {
  const s = String(Number(x.toFixed(digits))).replace('-', '−');
  return lang === 'de' ? s.replace('.', ',') : s;
}

interface Item {
  q: Loc;
  right: Loc;
  wrong: readonly Loc[];
  why: Loc;
}

const NEED: readonly Item[] = [
  {
    q: L('Ohne welche Bedingung kann Selektion nicht wirken?', 'Without which condition can selection not act?'),
    right: L('Die Tiere unterscheiden sich in erblichen Merkmalen.', 'The animals differ in heritable traits.'),
    wrong: [L('Die Tiere wollen sich verändern.', 'The animals want to change.'), L('Alle Tiere sind gleich.', 'All animals are the same.')],
    why: L('Selektion braucht vorhandene, erbliche Unterschiede. Sind alle gleich, kann keine Variante häufiger werden.', 'Selection needs existing heritable differences. If all are the same, no variant can become more common.'),
  },
  {
    q: L('Was entscheidet, welche Variante häufiger wird?', 'What decides which variant becomes more common?'),
    right: L('die Zahl der Nachkommen, die ihre Träger haben', 'the number of offspring its carriers have'),
    wrong: [L('allein die Körperkraft', 'body strength alone'), L('der Wunsch der Tiere', 'the wish of the animals'), L('das Alter der Art', 'the age of the species')],
    why: L('Wer häufiger überlebt und mehr Nachkommen hat, gibt seine Allele öfter weiter. Stärke ist nur manchmal ein Vorteil.', 'Those who survive more often and have more offspring pass on their alleles more often. Strength is only sometimes an advantage.'),
  },
  {
    q: L('Wie entstehen neue Varianten eines Gens?', 'How do new variants of a gene arise?'),
    right: L('durch zufällige Mutationen', 'by random mutations'),
    wrong: [L('durch Bedarf der Tiere', 'because the animals need them'), L('durch Übung im Leben', 'by practice during life')],
    why: L('Mutationen entstehen zufällig, nicht auf Bedarf. Die Selektion wirkt erst danach.', 'Mutations arise by chance, not on demand. Selection acts only afterwards.'),
  },
];
const RIGHT: readonly Loc[] = [
  L('Gut getarnte Falter überlebten häufiger und hatten mehr Nachkommen.', 'Well camouflaged moths survived more often and had more offspring.'),
  L('Die Anteile der Farben in der Population haben sich geändert.', 'The shares of the colours in the population have changed.'),
  L('Dunkle Falter gab es schon, bevor die Stämme rußig wurden.', 'There were dark moths before the trunks became sooty.'),
];
const WRONG: readonly Loc[] = [
  L('Die Falter wurden dunkel, um nicht gefressen zu werden.', 'The moths turned dark in order not to be eaten.'),
  L('Jeder Falter hat seine Farbe an den Stamm angepasst.', 'Each moth adapted its colour to the trunk.'),
  L('Der Ruß hat die Falter dunkel gefärbt.', 'The soot coloured the moths dark.'),
  L('Die Falter brauchten eine dunkle Farbe und bekamen sie.', 'The moths needed a dark colour and got it.'),
];
const GERM: readonly Item[] = [
  {
    q: L('Nach einer Behandlung mit einem Antibiotikum sind fast alle Bakterien resistent. Warum?', 'After treatment with an antibiotic almost all bacteria are resistant. Why?'),
    right: L('Wenige waren vorher schon resistent und blieben übrig.', 'A few were already resistant before and survived.'),
    wrong: [L('Das Mittel hat sie resistent gemacht.', 'The drug made them resistant.'), L('Sie haben sich an das Mittel gewöhnt.', 'They got used to the drug.')],
    why: L('Das Mittel tötet die empfindlichen Bakterien. Die resistenten vermehren sich danach.', 'The drug kills the sensitive bacteria. The resistant ones multiply afterwards.'),
  },
  {
    q: L('In einer Schale ist kein Bakterium resistent. Was geschieht durch das Antibiotikum?', 'In a dish no bacterium is resistant. What does the antibiotic do?'),
    right: L('Alle Bakterien sterben.', 'All bacteria die.'),
    wrong: [L('Einige werden durch das Mittel resistent.', 'Some become resistant because of the drug.'), L('Es geschieht nichts.', 'Nothing happens.')],
    why: L('Selektion kann nur auswählen, was schon da ist. Ohne resistente Zellen bleibt nichts übrig.', 'Selection can only act on what is already there. Without resistant cells nothing remains.'),
  },
  {
    q: L('Ohne Antibiotikum bleibt der Anteil resistenter Bakterien im Modell gleich. Warum?', 'Without an antibiotic the share of resistant bacteria stays the same in the model. Why?'),
    right: L('Resistenz bringt dann keinen Vorteil.', 'Resistance then gives no advantage.'),
    wrong: [L('Resistente Bakterien teilen sich nie.', 'Resistant bacteria never divide.'), L('Bakterien vererben nichts.', 'Bacteria do not pass anything on.')],
    why: L('Ob ein Merkmal ein Vorteil ist, hängt von der Umwelt ab.', 'Whether a trait is an advantage depends on the environment.'),
  },
];
const DRIFT: readonly Item[] = [
  {
    q: L('Auf einer Insel mit 10 Käfern verschwindet eine Farbe, obwohl beide gleich gut überleben. Wie heißt das?', 'On an island with 10 beetles one colour disappears although both survive equally well. What is this called?'),
    right: L('Gendrift', 'genetic drift'),
    wrong: [L('gerichtete Selektion', 'directional selection'), L('Mutation', 'mutation')],
    why: L('Ohne Vorteil entscheidet nur der Zufall. In kleinen Populationen kann ein Allel so ganz verschwinden.', 'Without an advantage only chance decides. In small populations an allele can disappear completely this way.'),
  },
  {
    q: L('Wo schwankt die Häufigkeit eines Allels durch Zufall am stärksten?', 'Where does the frequency of an allele fluctuate most by chance?'),
    right: L('in einer Population mit 10 Tieren', 'in a population of 10 animals'),
    wrong: [L('in einer Population mit 500 Tieren', 'in a population of 500 animals'), L('überall gleich stark', 'equally everywhere')],
    why: L('Je weniger Tiere, desto stärker wirkt der Zufall bei jeder Weitergabe der Allele.', 'The fewer animals, the stronger the effect of chance each time alleles are passed on.'),
  },
  {
    q: L('Sechs Inseln starten gleich und entwickeln sich ohne Vorteil verschieden. Woran erkennst du Zufall statt Selektion?', 'Six islands start the same and develop differently without any advantage. How do you recognise chance rather than selection?'),
    right: L('Die Richtung ist auf jeder Insel anders.', 'The direction differs from island to island.'),
    wrong: [L('Die Häufigkeit steigt überall.', 'The frequency rises everywhere.'), L('Die Häufigkeit bleibt genau gleich.', 'The frequency stays exactly the same.')],
    why: L('Selektion würde dieselbe Variante auf allen Inseln begünstigen. Zufall hat keine Richtung.', 'Selection would favour the same variant on all islands. Chance has no direction.'),
  },
];
const SCENE: readonly { q: Loc; f: Form; why: Loc }[] = [
  { q: L('In einem Sturm sterben vor allem Vögel mit sehr kurzen und sehr langen Flügeln. Welche Form der Selektion ist das?', 'In a storm mainly birds with very short and very long wings die. Which form of selection is this?'), f: 'stab', why: L('Mittlere Flügel sind im Vorteil, Extreme im Nachteil.', 'Medium wings have an advantage, extremes a disadvantage.') },
  { q: L('Nach einer Dürre gibt es fast nur noch harte Samen. Finken mit hohem Schnabel überleben häufiger. Welche Form ist das?', 'After a drought almost only hard seeds are left. Finches with deep beaks survive more often. Which form is this?'), f: 'richt', why: L('Ein Ende der Verteilung ist im Vorteil, der Mittelwert verschiebt sich.', 'One end of the distribution has an advantage, the mean shifts.') },
  { q: L('Es gibt nur sehr kleine und sehr große Samen. Finken mit mittlerem Schnabel finden wenig Nahrung. Welche Form ist das?', 'There are only very small and very large seeds. Finches with medium beaks find little food. Which form is this?'), f: 'auf', why: L('Beide Enden sind im Vorteil, die Mitte im Nachteil.', 'Both ends have an advantage, the middle a disadvantage.') },
];
const MEANING: readonly Item[] = [
  {
    q: L('Dunkle Falter sind lange im Vorteil. Warum gibt es das helle Allel trotzdem noch?', 'Dark moths have had an advantage for a long time. Why is the light allele still there?'),
    right: L('Es bleibt in mischerbigen dunklen Faltern verdeckt.', 'It stays hidden in heterozygous dark moths.'),
    wrong: [L('Helle Falter legen mehr Eier.', 'Light moths lay more eggs.'), L('Das dunkle Allel verwandelt sich zurück.', 'The dark allele turns back.')],
    why: L('Das helle Allel ist rezessiv. Mischerbige Falter sind dunkel, geben das helle Allel aber weiter.', 'The light allele is recessive. Heterozygous moths are dark but pass on the light allele.'),
  },
  {
    q: L('Die Luft wird sauberer, die Stämme werden wieder hell. Was sagt das Modell voraus?', 'The air becomes cleaner and the trunks become light again. What does the model predict?'),
    right: L('Helle Falter werden wieder häufiger.', 'Light moths become more common again.'),
    wrong: [L('Dunkle Falter bleiben für immer in der Mehrheit.', 'Dark moths stay in the majority for ever.'), L('Die Falter werden grau.', 'The moths turn grey.')],
    why: L('Ob eine Farbe im Vorteil ist, hängt von der Umwelt ab. Selektion hat kein Ziel.', 'Whether a colour has an advantage depends on the environment. Selection has no goal.'),
  },
  {
    q: L('Ein neues dominantes Allel mit Vorteil wird anfangs schneller häufig als ein rezessives. Warum?', 'A new dominant allele with an advantage spreads faster at first than a recessive one. Why?'),
    right: L('Es zeigt sich schon in mischerbigen Tieren.', 'It already shows in heterozygous animals.'),
    wrong: [L('Dominante Allele werden doppelt vererbt.', 'Dominant alleles are inherited twice.'), L('Dominante Allele mutieren öfter.', 'Dominant alleles mutate more often.')],
    why: L('Selektion wirkt auf das sichtbare Merkmal. Ein seltenes rezessives Allel bleibt fast immer verdeckt.', 'Selection acts on the visible trait. A rare recessive allele is almost always hidden.'),
  },
];

export function makeTask(n: number, level: Level): SelectionTask {
  const nn = Math.max(1, Math.round(n));
  const kinds = KINDS[level];
  const kind = kinds[(nn - 1) % kinds.length]!;
  const round = Math.floor((nn - 1) / kinds.length);
  const r = seededRandom(nn * 7919 + (level === 'grund' ? 131 : 5077));
  const base = { n: nn, level, kind };
  const choice = (question: Loc, right: Loc, wrong: readonly Loc[], solution: Loc, data: SelectionTask['data'] = {}, figure?: Figure): SelectionTask => {
    const all = mix(r, [right, ...wrong]);
    return { ...base, question, choices: all, answer: all.indexOf(right) + 1, tol: 0, solution, data, figure };
  };
  const numeric = (question: Loc, answer: number, tol: number, unit: string | undefined, solution: Loc, data: SelectionTask['data']): SelectionTask => ({ ...base, question, choices: null, answer, tol, unit, solution, data });
  const item = (list: readonly Item[]): SelectionTask => {
    const m = list[round % list.length]!;
    return choice(m.q, m.right, m.wrong, m.why, { item: round % list.length });
  };
  switch (kind) {
    case 'baum': {
      const dark = pick(r, [true, false]);
      const more = round % 2 === 0;
      const light = L('helle Falter', 'light moths');
      const dk = L('dunkle Falter', 'dark moths');
      // auf dunklem Stamm fallen helle Falter auf, auf hellem dunkle
      const eaten = dark ? light : dk;
      const safe = dark ? dk : light;
      return choice(
        more ? L('Welche Falter findet ein Vogel hier leichter?', 'Which moths does a bird find more easily here?') : L('Welche Falter werden hier über viele Generationen häufiger?', 'Which moths become more common here over many generations?'),
        more ? eaten : safe,
        [more ? safe : eaten, L('beide gleich', 'both the same')],
        L(`Der Stamm ist ${dark ? 'dunkel' : 'hell'}. ${dark ? 'Helle' : 'Dunkle'} Falter fallen auf und werden öfter gefressen.`, `The trunk is ${dark ? 'dark' : 'light'}. ${dark ? 'Light' : 'Dark'} moths stand out and are eaten more often.`),
        { dark, more },
        { tree: dark },
      );
    }
    case 'bedingung':
      return item(NEED);
    case 'zaehlen': {
      const [h, d] = pick(r, [[10, 30], [5, 20], [12, 28], [9, 36], [8, 32], [15, 35], [6, 24]] as const);
      const a = (100 * d) / (h + d);
      return numeric(
        L(`Von 40 hellen Faltern überleben ${h}, von 40 dunklen ${d}. Wie viel Prozent der Überlebenden sind dunkel?`, `Of 40 light moths ${h} survive, of 40 dark ones ${d}. What percentage of the survivors is dark?`),
        a,
        0.01,
        '%',
        L(`${d} : (${h} + ${d}) = ${num(a / 100, 'de')}, also ${num(a, 'de')} %.`, `${d} ÷ (${h} + ${d}) = ${num(a / 100, 'en')}, so ${num(a, 'en')}%.`),
        { h, d },
      );
    }
    case 'sprache': {
      const right = RIGHT[round % RIGHT.length]!;
      return choice(L('Die Stämme wurden rußig, dunkle Falter wurden häufiger. Welcher Satz beschreibt das richtig?', 'The trunks became sooty, dark moths became more common. Which sentence describes this correctly?'), right, mix(r, WRONG).slice(0, 2), L('Einzelne Falter ändern sich nicht. Es ändern sich die Anteile in der Population, weil manche häufiger Nachkommen haben.', 'Individual moths do not change. The shares in the population change because some have offspring more often.'), { right: right.de });
    }
    case 'bakterien':
      return item(GERM);
    case 'form': {
      const f = FORMS[(round * 2 + 1) % 3]!;
      return choice(L('Gestrichelt: vorher. Farbig: nachher. Welche Form der Selektion ist das?', 'Dashed: before. Coloured: after. Which form of selection is this?'), T(`fs_${f}`), FORMS.filter((x) => x !== f).map((x) => T(`fs_${x}`)), L(f === 'stab' ? 'Die Verteilung wird schmaler, die Mitte bleibt.' : f === 'richt' ? 'Die Verteilung verschiebt sich zu einer Seite.' : 'Aus einem Gipfel werden zwei.', f === 'stab' ? 'The distribution becomes narrower, the middle stays.' : f === 'richt' ? 'The distribution shifts to one side.' : 'One peak becomes two.'), { f }, { form: f });
    }
    case 'hw': {
      const p = pick(r, [0.1, 0.2, 0.3, 0.4, 0.5, 0.6] as const);
      const a = darkShare(p) * 100;
      const q = 1 - p;
      return numeric(
        L(`Das dunkle Allel ist dominant und hat die Häufigkeit ${num(p, 'de')}. Wie viel Prozent der Falter sind dunkel (Hardy-Weinberg)?`, `The dark allele is dominant and has the frequency ${num(p, 'en')}. What percentage of the moths is dark (Hardy-Weinberg)?`),
        a,
        0.1,
        '%',
        L(`Hell sind nur Falter mit zwei hellen Allelen: ${num(q, 'de')}² = ${num(q * q, 'de')}. Dunkel: 1 − ${num(q * q, 'de')} = ${num(a / 100, 'de')}, also ${num(a, 'de')} %.`, `Only moths with two light alleles are light: ${num(q, 'en')}² = ${num(q * q, 'en')}. Dark: 1 − ${num(q * q, 'en')} = ${num(a / 100, 'en')}, so ${num(a, 'en')}%.`),
        { p },
      );
    }
    case 'umwelt': {
      const s = SCENE[round % 3]!;
      return choice(s.q, T(`fs_${s.f}`), FORMS.filter((x) => x !== s.f).map((x) => T(`fs_${x}`)), s.why, { f: s.f });
    }
    case 'rueck': {
      const q = pick(r, [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9] as const);
      const share = Math.round(q * q * 100);
      return numeric(
        L(`${share} % der Falter sind hell (zwei rezessive Allele). Wie häufig ist das helle Allel? Gib eine Dezimalzahl an.`, `${share}% of the moths are light (two recessive alleles). How frequent is the light allele? Give a decimal number.`),
        q,
        0.005,
        undefined,
        L(`q² = ${num(q * q, 'de')}, also q = √${num(q * q, 'de')} = ${num(q, 'de')}.`, `q² = ${num(q * q, 'en')}, so q = √${num(q * q, 'en')} = ${num(q, 'en')}.`),
        { q },
      );
    }
    case 'drift':
      return item(DRIFT);
    case 'naechste': {
      const w = pick(r, [0.2, 0.4, 0.5, 0.6, 0.8] as const);
      const p = 0.5;
      const a = 1 - nextP(p, w, 1);
      const mean = 0.75 + 0.25 * w;
      return numeric(
        L(`Beide Allele haben die Häufigkeit 0,5. Alle dunklen Falter überleben, helle zu ${num(w * 100, 'de')} %. Wie häufig ist das helle Allel danach? Runde auf zwei Stellen.`, `Both alleles have the frequency 0.5. All dark moths survive, light ones at ${num(w * 100, 'en')}%. How frequent is the light allele afterwards? Round to two places.`),
        a,
        0.0055,
        undefined,
        L(`Überlebende: 0,75 + 0,25 · ${num(w, 'de')} = ${num(mean, 'de', 3)}. Helle Allele: 0,25 (mischerbig) + 0,25 · ${num(w, 'de')} = ${num(0.25 + 0.25 * w, 'de', 3)}. Anteil: ${num(a, 'de')}.`, `Survivors: 0.75 + 0.25 · ${num(w, 'en')} = ${num(mean, 'en', 3)}. Light alleles: 0.25 (heterozygous) + 0.25 · ${num(w, 'en')} = ${num(0.25 + 0.25 * w, 'en', 3)}. Share: ${num(a, 'en')}.`),
        { w },
      );
    }
    case 'deutung':
      return item(MEANING);
  }
}

/** Prüft eine Eingabe; null = keine Zahl */
export function checkTask(t: SelectionTask, raw: string): boolean | null {
  const s = raw.trim().replace(/\s*%$/, '').replace(/−/g, '-').replace(',', '.');
  if (!/^[-+]?\d+(\.\d+)?$/.test(s)) return null;
  const x = Number(s);
  return t.choices ? x === t.answer : Math.abs(x - t.answer) <= t.tol + 1e-9;
}
