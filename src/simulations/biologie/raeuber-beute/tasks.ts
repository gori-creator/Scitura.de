/**
 * Übungsaufgaben „Räuber und Beute“: sechs Arten je Niveau, zusammen zwölf.
 * Zahlen, Bilder und falsche Antworten wechseln mit der Aufgabennummer.
 */
import { seededRandom } from '../../../sim-core';
import { balance, EFF, run, type Run } from './model';

export type Loc = { de: string; en: string };
export type Level = 'grund' | 'erhoeht';
export type TaskKind = 'gipfel' | 'folge' | 'zaehlen' | 'sprache' | 'netz' | 'felle' | 'mittelN' | 'regel' | 'mittelP' | 'grenze' | 'versuch' | 'deutung';

export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['gipfel', 'folge', 'zaehlen', 'sprache', 'netz', 'felle'],
  erhoeht: ['mittelN', 'regel', 'mittelP', 'grenze', 'versuch', 'deutung'],
};

export interface PreyTask {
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
  /** Kurven A (Beute) und B (Räuber) */
  figure?: Run;
  /** Ausgangswerte, mit denen Tests die Lösung nachrechnen */
  data: Record<string, number | string | boolean>;
}

const L = (de: string, en: string): Loc => ({ de, en });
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

const FOLLOW: readonly Item[] = [
  {
    q: L('Es gibt gerade sehr viele Füchse. Was geschieht als Nächstes mit den Hasen?', 'There are very many foxes at the moment. What happens to the hares next?'),
    right: L('Ihre Zahl sinkt.', 'Their number falls.'),
    wrong: [L('Ihre Zahl steigt.', 'Their number rises.'), L('Sie bleibt genau gleich.', 'It stays exactly the same.')],
    why: L('Viele Füchse fressen viele Hasen. Danach finden die Füchse weniger Nahrung.', 'Many foxes eat many hares. After that the foxes find less food.'),
  },
  {
    q: L('Es gibt nur noch wenige Hasen. Was geschieht als Nächstes mit den Füchsen?', 'Only a few hares are left. What happens to the foxes next?'),
    right: L('Ihre Zahl sinkt.', 'Their number falls.'),
    wrong: [L('Ihre Zahl steigt.', 'Their number rises.'), L('Sie bleibt genau gleich.', 'It stays exactly the same.')],
    why: L('Die Füchse finden wenig Nahrung und ziehen weniger Junge auf.', 'The foxes find little food and raise fewer young.'),
  },
  {
    q: L('Es gibt nur noch wenige Füchse. Was geschieht als Nächstes mit den Hasen?', 'Only a few foxes are left. What happens to the hares next?'),
    right: L('Ihre Zahl steigt.', 'Their number rises.'),
    wrong: [L('Sie sterben aus.', 'They die out.'), L('Ihre Zahl sinkt weiter.', 'Their number keeps falling.')],
    why: L('Es werden weniger Hasen gefressen als geboren.', 'Fewer hares are eaten than are born.'),
  },
];
const SAY: readonly Item[] = [
  {
    q: L('Welcher Satz stimmt?', 'Which sentence is correct?'),
    right: L('Räuber und Beute beeinflussen sich gegenseitig.', 'Predators and prey influence each other.'),
    wrong: [L('Nur die Räuber beeinflussen die Beute.', 'Only the predators influence the prey.'), L('Räuber rotten ihre Beute immer aus.', 'Predators always wipe out their prey.')],
    why: L('Weniger Beute führt zu weniger Räubern, dann erholt sich die Beute.', 'Less prey leads to fewer predators, then the prey recovers.'),
  },
  {
    q: L('Ein Gebiet hat keine Füchse mehr. Was ist im Modell zu erwarten?', 'An area has no foxes any more. What does the model lead you to expect?'),
    right: L('Die Hasen nehmen zu, bis die Nahrung knapp wird.', 'The hares increase until food runs short.'),
    wrong: [L('Die Hasen nehmen ohne Grenze zu.', 'The hares increase without limit.'), L('Die Hasen nehmen ab.', 'The hares decrease.')],
    why: L('Ohne Füchse begrenzt die Nahrung den Bestand. Die Pflanzen werden stark verbissen.', 'Without foxes food limits the population. The plants are heavily browsed.'),
  },
  {
    q: L('Warum kommt der Gipfel der Räuber später als der Gipfel der Beute?', 'Why does the predator peak come later than the prey peak?'),
    right: L('Bei viel Beute wachsen erst nach und nach mehr junge Räuber heran.', 'With plenty of prey, more young predators grow up only gradually.'),
    wrong: [L('Die Räuber warten auf genug Beute.', 'The predators wait for enough prey.'), L('Räuber leben langsamer.', 'Predators live more slowly.')],
    why: L('Solange genug Beute da ist, nimmt die Zahl der Räuber noch zu, auch wenn die Beute schon weniger wird.', 'As long as there is enough prey, the number of predators still rises, even when the prey is already declining.'),
  },
];
const WEB: readonly Item[] = [
  {
    q: L('Gras → Hase → Fuchs. Was bedeuten die Pfeile?', 'Grass → hare → fox. What do the arrows mean?'),
    right: L('„wird gefressen von“', '“is eaten by”'),
    wrong: [L('„frisst“', '“eats”'), L('„verwandelt sich in“', '“turns into”')],
    why: L('Die Pfeile zeigen, wohin Stoffe und Energie weitergegeben werden: vom Gras zum Hasen, vom Hasen zum Fuchs.', 'The arrows show where matter and energy are passed on: from grass to hare, from hare to fox.'),
  },
  {
    q: L('Füchse fressen Mäuse und Hasen. In einem Jahr gibt es sehr wenige Mäuse. Was kann zunächst geschehen?', 'Foxes eat mice and hares. One year there are very few mice. What can happen at first?'),
    right: L('Füchse fressen mehr Hasen.', 'Foxes eat more hares.'),
    wrong: [L('Füchse fressen nur noch Gras.', 'Foxes eat only grass.'), L('Hasen fressen Mäuse.', 'Hares eat mice.')],
    why: L('In einem Nahrungsnetz hat ein Räuber meist mehrere Beutearten und kann ausweichen.', 'In a food web a predator usually has several prey species and can switch.'),
  },
  {
    q: L('Luzerne, Hase, Habicht, Fuchs: Wer ist hier ein Pflanzenfresser?', 'Lucerne, hare, goshawk, fox: which one is a herbivore?'),
    right: L('der Hase', 'the hare'),
    wrong: [L('der Fuchs', 'the fox'), L('der Habicht', 'the goshawk'), L('die Luzerne', 'the lucerne')],
    why: L('Der Hase frisst Pflanzen. Fuchs und Habicht fressen Tiere, die Luzerne ist eine Pflanze.', 'The hare eats plants. Fox and goshawk eat animals, lucerne is a plant.'),
  },
];
const FUR: readonly Item[] = [
  {
    q: L('Die berühmten Kurven von Luchs und Schneeschuhhase beruhen vor allem auf …', 'The famous curves of lynx and snowshoe hare are mainly based on …'),
    right: L('der Zahl gehandelter Felle.', 'the number of furs traded.'),
    wrong: [L('einer Zählung aller Tiere.', 'a count of all animals.'), L('Satellitenbildern.', 'satellite images.')],
    why: L('Pelzhändler schrieben auf, wie viele Felle sie kauften. Das ist nur ein Hinweis auf die Zahl der Tiere.', 'Fur traders wrote down how many furs they bought. That is only a hint at the number of animals.'),
  },
  {
    q: L('Warum ist die Zahl der Felle nicht genau die Zahl der Tiere?', 'Why is the number of furs not exactly the number of animals?'),
    right: L('Sie hängt auch davon ab, wie viel gejagt wurde.', 'It also depends on how much people hunted.'),
    wrong: [L('Tiere haben mehrere Felle.', 'Animals have several furs.'), L('Felle wachsen von selbst nach.', 'Furs grow back by themselves.')],
    why: L('Mehr Fallen oder höhere Preise können mehr Felle bringen, ohne dass es mehr Tiere gibt.', 'More traps or higher prices can bring more furs without there being more animals.'),
  },
  {
    q: L('Was fehlt im einfachen Modell mit Hase und Luchs?', 'What is missing in the simple model with hare and lynx?'),
    right: L('andere Räuber und das knappe Winterfutter', 'other predators and scarce winter food'),
    wrong: [L('die Vermehrung der Hasen', 'the reproduction of the hares'), L('der Tod der Luchse', 'the death of the lynxes')],
    why: L('Vermehrung und Tod stehen in den Gleichungen. Weitere Arten und die Nahrung der Hasen nicht.', 'Reproduction and death are in the equations. Further species and the food of the hares are not.'),
  },
];
const RULE: readonly Item[] = [
  {
    q: L('Ein Mittel tötet gleich große Anteile von Blattläusen und Marienkäfern. Was sagt Regel 3 über die Zeit danach?', 'A poison kills equal shares of aphids and ladybirds. What does rule 3 say about the time afterwards?'),
    right: L('Die Blattläuse erholen sich zuerst.', 'The aphids recover first.'),
    wrong: [L('Die Marienkäfer erholen sich zuerst.', 'The ladybirds recover first.'), L('Beide bleiben gleich selten.', 'Both stay equally rare.')],
    why: L('Den Marienkäfern fehlt danach auch noch die Beute. Die Blattläuse haben weniger Feinde.', 'The ladybirds then also lack prey. The aphids have fewer enemies.'),
  },
  {
    q: L('Beide Arten werden dauernd gleich stark vermindert. Wie ändern sich die Mittelwerte?', 'Both species are reduced equally all the time. How do the means change?'),
    right: L('Beute steigt, Räuber sinkt.', 'Prey rises, predators fall.'),
    wrong: [L('Beide sinken.', 'Both fall.'), L('Beute sinkt, Räuber steigt.', 'Prey falls, predators rise.'), L('Beide bleiben gleich.', 'Both stay the same.')],
    why: L('N = (m + d) : c wird größer, P = (r − d) : a wird kleiner.', 'N = (m + d) ÷ c becomes larger, P = (r − d) ÷ a becomes smaller.'),
  },
  {
    q: L('Die Beute vermehrt sich schneller (r steigt). Welcher Mittelwert ändert sich im Modell?', 'The prey reproduces faster (r rises). Which mean changes in the model?'),
    right: L('nur der der Räuber', 'only that of the predators'),
    wrong: [L('nur der der Beute', 'only that of the prey'), L('beide', 'both'), L('keiner', 'neither')],
    why: L('P = r : a wächst mit r. N = m : c enthält r nicht.', 'P = r ÷ a grows with r. N = m ÷ c does not contain r.'),
  },
];
const TRY: readonly Item[] = [
  {
    q: L('Ohne Raubsäuger gab es im Versuch 2-mal so viele Hasen, mit mehr Futter 3-mal, mit beidem 11-mal. Was folgt daraus?', 'In the experiment there were 2 times as many hares without mammal predators, 3 times with more food, 11 times with both. What follows?'),
    right: L('Fressfeinde und Nahrung wirken zusammen.', 'Predators and food act together.'),
    wrong: [L('Nur die Räuber zählen.', 'Only predators matter.'), L('Nur das Futter zählt.', 'Only food matters.')],
    why: L('Beides zusammen wirkt stärker als jede Änderung für sich.', 'Both together have a stronger effect than each change on its own.'),
  },
  {
    q: L('Wozu braucht der Versuch Flächen, auf denen nichts geändert wird?', 'Why does the experiment need plots where nothing is changed?'),
    right: L('Nur im Vergleich sieht man, was die Änderung bewirkt.', 'Only by comparison can you see what the change does.'),
    wrong: [L('Dort erholen sich die Forschenden.', 'The researchers rest there.'), L('Dort leben die Räuber sicherer.', 'Predators live more safely there.')],
    why: L('Auch ohne Änderung schwankt der Bestand. Ohne Vergleichsfläche wüsste man nicht, woran es liegt.', 'The population fluctuates even without changes. Without a control plot you would not know the cause.'),
  },
];
const MEANING: readonly Item[] = [
  {
    q: L('Im Modell mit Kurven sterben Hasen nie ganz aus, im Lebensraum mit einzelnen Tieren manchmal. Warum?', 'In the model with curves hares never die out completely, in the habitat with single animals they sometimes do. Why?'),
    right: L('In kleinen Beständen zählt der Zufall.', 'In small populations chance matters.'),
    wrong: [L('Die Kurven sind falsch gezeichnet.', 'The curves are drawn wrongly.'), L('Im Lebensraum gibt es kein Futter.', 'There is no food in the habitat.')],
    why: L('Die Kurve kann auf 0,3 Hasen fallen und wieder steigen. Bei einzelnen Tieren ist nach dem letzten Hasen Schluss.', 'The curve can fall to 0.3 hares and rise again. With single animals it is over after the last hare.'),
  },
  {
    q: L('Füchse werden in einem Gebiet stark bejagt. Welche Aussage ist fachlich begründet?', 'Foxes are heavily hunted in an area. Which statement is scientifically justified?'),
    right: L('Die Folgen hängen auch von Nahrung und anderen Arten ab.', 'The effects also depend on food and other species.'),
    wrong: [L('Den Hasen geht es danach immer besser.', 'The hares are always better off afterwards.'), L('Füchse sind schädlich und fehlen niemandem.', 'Foxes are harmful and nobody misses them.')],
    why: L('Ein Modell mit zwei Arten reicht nicht für jede Vorhersage. „Schädlich“ ist eine Wertung, keine biologische Aussage.', 'A model with two species is not enough for every prediction. “Harmful” is a judgement, not a biological statement.'),
  },
  {
    q: L('Was ändert die begrenzte Nahrung der Beute im Modell?', 'What does limited food for the prey change in the model?'),
    right: L('Die Schwankungen klingen ab.', 'The ups and downs fade.'),
    wrong: [L('Die Schwankungen werden immer größer.', 'The ups and downs keep growing.'), L('Räuber werden überflüssig.', 'Predators become unnecessary.')],
    why: L('Bei vielen Tieren bremst die Nahrung das Wachstum. Beide Zahlen nähern sich einem festen Wert.', 'With many animals food slows down growth. Both numbers approach a fixed value.'),
  },
];

export function makeTask(n: number, level: Level): PreyTask {
  const nn = Math.max(1, Math.round(n));
  const kinds = KINDS[level];
  const kind = kinds[(nn - 1) % kinds.length]!;
  const round = Math.floor((nn - 1) / kinds.length);
  const r = seededRandom(nn * 7919 + (level === 'grund' ? 131 : 5077));
  const base = { n: nn, level, kind };
  const choice = (question: Loc, right: Loc, wrong: readonly Loc[], solution: Loc, data: PreyTask['data'] = {}, figure?: Run): PreyTask => {
    const all = mix(r, [right, ...wrong]);
    return { ...base, question, choices: all, answer: all.indexOf(right) + 1, tol: 0, solution, data, figure };
  };
  const numeric = (question: Loc, answer: number, tol: number, unit: string | undefined, solution: Loc, data: PreyTask['data']): PreyTask => ({ ...base, question, choices: null, answer, tol, unit, solution, data });
  const item = (list: readonly Item[]): PreyTask => {
    const m = list[round % list.length]!;
    return choice(m.q, m.right, m.wrong, m.why, { item: round % list.length });
  };
  switch (kind) {
    case 'gipfel': {
      const figure = run({ r: 0.5, a: 0.02, m: 0.4, K: 0, n0: 80 + 10 * Math.floor(r() * 5), p0: pick(r, [15, 18, 36]) }, 40);
      const prey = round % 2 === 1;
      return choice(
        prey ? L('Welche Kurve gehört zur Beute?', 'Which curve belongs to the prey?') : L('Welche Kurve gehört zu den Räubern?', 'Which curve belongs to the predators?'),
        prey ? L('Kurve A', 'curve A') : L('Kurve B', 'curve B'),
        [prey ? L('Kurve B', 'curve B') : L('Kurve A', 'curve A'), L('Das ist nicht zu erkennen.', 'You cannot tell.')],
        L('Der Gipfel von B kommt immer etwas nach dem Gipfel von A. Räuber folgen der Beute.', 'The peak of B always comes a little after the peak of A. Predators follow the prey.'),
        { prey },
        figure,
      );
    }
    case 'folge':
      return item(FOLLOW);
    case 'zaehlen': {
      const n0 = pick(r, [120, 160, 200, 240] as const);
      const born = pick(r, [60, 70, 90, 110] as const);
      const f = pick(r, [8, 10, 12, 15] as const);
      const each = pick(r, [4, 5, 6] as const);
      const a = n0 + born - f * each;
      return numeric(
        L(`In einem Gebiet leben ${n0} Hasen. In einem Jahr kommen ${born} Junge dazu. ${f} Füchse fressen je ${each} Hasen. Wie viele Hasen sind es danach?`, `${n0} hares live in an area. In one year ${born} young are added. ${f} foxes eat ${each} hares each. How many hares are there afterwards?`),
        a,
        0.01,
        undefined,
        L(`Gefressen werden ${f} · ${each} = ${f * each}. Danach: ${n0} + ${born} − ${f * each} = ${a}.`, `Eaten: ${f} · ${each} = ${f * each}. Afterwards: ${n0} + ${born} − ${f * each} = ${a}.`),
        { n0, born, f, each },
      );
    }
    case 'sprache':
      return item(SAY);
    case 'netz':
      return item(WEB);
    case 'felle':
      return item(FUR);
    case 'mittelN': {
      const m = pick(r, [0.2, 0.3, 0.4, 0.5, 0.6] as const);
      const c = pick(r, [0.004, 0.005, 0.01] as const);
      const a = m / c;
      return numeric(
        L(`Für die Räuber gilt P′ = c · N · P − m · P mit c = ${num(c, 'de', 3)} und m = ${num(m, 'de')}. Bei welcher Beutezahl N bleibt die Zahl der Räuber gleich?`, `For the predators P′ = c · N · P − m · P with c = ${num(c, 'en', 3)} and m = ${num(m, 'en')}. At which prey number N does the number of predators stay the same?`),
        a,
        0.01,
        undefined,
        L(`P′ = 0, also c · N = m. N = ${num(m, 'de')} : ${num(c, 'de', 3)} = ${num(a, 'de')}.`, `P′ = 0, so c · N = m. N = ${num(m, 'en')} ÷ ${num(c, 'en', 3)} = ${num(a, 'en')}.`),
        { m, c },
      );
    }
    case 'regel':
      return item(RULE);
    case 'mittelP': {
      const g = pick(r, [0.4, 0.5, 0.6, 0.8] as const);
      const a = pick(r, [0.01, 0.02, 0.04] as const);
      const x = g / a;
      return numeric(
        L(`Für die Beute gilt N′ = r · N − a · N · P mit r = ${num(g, 'de')} und a = ${num(a, 'de')}. Wie groß ist das Mittel der Räuber?`, `For the prey N′ = r · N − a · N · P with r = ${num(g, 'en')} and a = ${num(a, 'en')}. What is the mean number of predators?`),
        x,
        0.01,
        undefined,
        L(`Das Mittel ist der Wert mit N′ = 0: P = r : a = ${num(g, 'de')} : ${num(a, 'de')} = ${num(x, 'de')}.`, `The mean is the value with N′ = 0: P = r ÷ a = ${num(g, 'en')} ÷ ${num(a, 'en')} = ${num(x, 'en')}.`),
        { r: g, a },
      );
    }
    case 'grenze': {
      const K = pick(r, [200, 400, 500, 1000] as const);
      const e = balance({ r: 0.5, a: 0.02, m: 0.4, K });
      return numeric(
        L(`Die Nahrung reicht für K = ${K} Hasen. Im Gleichgewicht leben 80 Hasen. Berechne die Zahl der Füchse: P = 25 · (1 − N : K).`, `There is food for K = ${K} hares. At equilibrium 80 hares live there. Calculate the number of foxes: P = 25 · (1 − N ÷ K).`),
        e.p,
        0.01,
        undefined,
        L(`P = 25 · (1 − 80 : ${K}) = 25 · ${num(1 - 80 / K, 'de')} = ${num(e.p, 'de')}. Ohne Grenze wären es 25.`, `P = 25 · (1 − 80 ÷ ${K}) = 25 · ${num(1 - 80 / K, 'en')} = ${num(e.p, 'en')}. Without a limit it would be 25.`),
        { K, c: EFF * 0.02 },
      );
    }
    case 'versuch':
      return item(TRY);
    case 'deutung':
      return item(MEANING);
  }
}

/** Prüft eine Eingabe; null = keine Zahl */
export function checkTask(t: PreyTask, raw: string): boolean | null {
  const s = raw.trim().replace(/\s*%$/, '').replace(/−/g, '-').replace(',', '.');
  if (!/^[-+]?\d+(\.\d+)?$/.test(s)) return null;
  const x = Number(s);
  return t.choices ? x === t.answer : Math.abs(x - t.answer) <= t.tol + 1e-9;
}
