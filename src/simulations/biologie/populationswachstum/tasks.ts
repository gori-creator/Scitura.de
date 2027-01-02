/** Übungsaufgaben „Populationen wachsen“: sechs Arten je Niveau. */
import { L, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { capacity, dense, FACTORS, gain, K } from './model';
import { FACTOR_NAMES, FACTOR_WHY } from './names';

export type TaskKind = 'halb' | 'verdopplung' | 'faktor' | 'gleich' | 'junge' | 'phase' | 'kapazitaet' | 'zuwachs' | 'logistisch' | 'fang' | 'herde' | 'irrtum';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['halb', 'faktor', 'verdopplung', 'gleich', 'junge', 'phase'],
  erhoeht: ['kapazitaet', 'irrtum', 'zuwachs', 'fang', 'logistisch', 'herde'],
};
export type TaskFigure = { pics: readonly string[] };
interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  pics?: readonly string[];
}
const EQUAL: readonly Pair[] = [
  { pics: ['kaninchen'], q: L('Ein Bestand hat die Kapazität erreicht. Was gilt?', 'A population has reached its capacity. What is true?'), right: L('Es gibt gleich viele Geburten und Todesfälle.', 'There are as many births as deaths.'), wrong: [L('Es werden keine Jungen mehr geboren.', 'No more young are born.'), L('Kein Tier stirbt mehr.', 'No animal dies any more.'), L('Alle Tiere wandern aus.', 'All animals leave.')], why: L('Die Zahl bleibt gleich, aber die einzelnen Tiere wechseln ständig.', 'The number stays the same, but the individual animals keep changing.') },
  { pics: ['kaninchen'], q: L('Auf einer Wiese wächst nach einem nassen Jahr mehr Gras. Was geschieht mit der Kapazität für Kaninchen?', 'After a wet year more grass grows in a meadow. What happens to the capacity for rabbits?'), right: L('Sie steigt.', 'It rises.'), wrong: [L('Sie bleibt immer gleich.', 'It always stays the same.'), L('Sie sinkt auf null.', 'It drops to zero.'), L('Sie hängt nur vom Alter der Tiere ab.', 'It only depends on the age of the animals.')], why: L('Die Kapazität gehört zur Umwelt. Mehr Futter kann mehr Tiere ernähren.', 'The capacity belongs to the environment. More food can feed more animals.') },
  { pics: ['kaninchen'], q: L('Im Jahr gibt es 120 Geburten und 150 Todesfälle. Was geschieht mit dem Bestand, wenn niemand zu- oder abwandert?', 'In one year there are 120 births and 150 deaths. What happens to the population if no animals arrive or leave?'), right: L('Er sinkt um 30.', 'It falls by 30.'), wrong: [L('Er steigt um 30.', 'It rises by 30.'), L('Er bleibt gleich.', 'It stays the same.'), L('Er sinkt um 270.', 'It falls by 270.')], why: L('120 − 150 = −30', '120 − 150 = −30') },
];
const YOUNG: readonly Pair[] = [
  { pics: ['feldmaus'], q: L('Welche Merkmale passen zur Feldmaus?', 'Which features fit the common vole?'), right: L('viele Junge, kurze Tragzeit, früh erwachsen', 'many young, short pregnancy, adult early'), wrong: [L('ein Junges, lange Tragzeit, spät erwachsen', 'one young, long pregnancy, adult late'), L('ein Junges, kurze Tragzeit, spät erwachsen', 'one young, short pregnancy, adult late'), L('viele Junge, lange Tragzeit, spät erwachsen', 'many young, long pregnancy, adult late')], why: L('Die Feldmaus trägt etwa drei Wochen und bekommt meist 5 bis 8 Junge je Wurf.', 'The vole is pregnant for about three weeks and usually has 5 to 8 young per litter.') },
  { pics: ['elefant'], q: L('Warum erholt sich ein Elefantenbestand nach starken Verlusten nur langsam?', 'Why does an elephant population recover only slowly after heavy losses?'), right: L('Ein Weibchen bekommt nur selten ein Junges.', 'A female only rarely has a calf.'), wrong: [L('Elefanten werden nur wenige Jahre alt.', 'Elephants only live a few years.'), L('Die Jungen werden nicht gepflegt.', 'The calves are not cared for.'), L('Elefanten haben sehr viele Junge.', 'Elephants have very many calves.')], why: L('Die Tragzeit dauert 22 Monate, und Elefanten bekommen erst mit etwa 12 Jahren Junge.', 'Pregnancy lasts 22 months, and elephants only have calves from about 12 years of age.') },
  { pics: ['feldmaus', 'elefant'], q: L('Die Überlebenskurve fällt am Anfang steil ab. Was bedeutet das?', 'The survivorship curve drops steeply at the start. What does this mean?'), right: L('Viele Tiere sterben sehr jung.', 'Many animals die very young.'), wrong: [L('Fast alle werden sehr alt.', 'Almost all get very old.'), L('Es werden keine Jungen geboren.', 'No young are born.'), L('Nur alte Tiere sterben.', 'Only old animals die.')], why: L('Die Kurve zeigt, wie viele von 100 Neugeborenen noch leben. Ein steiler Abfall heißt viele Verluste.', 'The curve shows how many of 100 newborns are still alive. A steep drop means many losses.') },
];
const PHASE: readonly Pair[] = [
  { pics: ['pantoffeltierchen'], q: L('Wenige Pantoffeltierchen kommen in frische Nährlösung. Wie wächst die Zahl zuerst?', 'A few paramecia are put into fresh nutrient solution. How does the number grow at first?'), right: L('immer schneller, sie verdoppelt sich regelmäßig', 'faster and faster, doubling regularly'), wrong: [L('jeden Tag um dieselbe Anzahl', 'by the same number each day'), L('gar nicht', 'not at all'), L('zuerst schnell, dann fällt sie auf null', 'fast at first, then it drops to zero')], why: L('Platz und Futter reichen noch für alle. Jede Zelle teilt sich, darum wächst die Zahl exponentiell.', 'There is still enough space and food for all. Every cell divides, so the number grows exponentially.') },
  { pics: ['pantoffeltierchen'], q: L('Nach einigen Tagen steigt die Zahl der Pantoffeltierchen kaum noch. Was ist der Grund?', 'After some days the number of paramecia hardly rises. What is the reason?'), right: L('Futter und Platz werden knapp.', 'Food and space get scarce.'), wrong: [L('Die Zellen beschließen, sich nicht mehr zu teilen.', 'The cells decide to stop dividing.'), L('Es ist nur Tag.', 'It is only daytime.'), L('Die Zellen werden größer statt mehr.', 'The cells get bigger instead of more.')], why: L('Je dichter der Bestand, desto weniger bleibt für jede Zelle. Das Wachstum ist begrenzt.', 'The denser the population, the less is left for each cell. Growth is limited.') },
  { pics: ['kaninchen'], q: L('Der Bestand liegt über der Kapazität. Was geschieht im einfachen Modell?', 'The population is above its capacity. What happens in the simple model?'), right: L('Er sinkt, bis Geburten und Todesfälle gleich sind.', 'It falls until births and deaths are equal.'), wrong: [L('Er wächst immer weiter.', 'It keeps on growing.'), L('Er bleibt, wo er ist.', 'It stays where it is.'), L('Er springt sofort auf null.', 'It jumps to zero at once.')], why: L('Über der Kapazität sterben mehr Tiere, als geboren werden.', 'Above the capacity more animals die than are born.') },
];
const HERD: readonly Pair[] = [
  { pics: ['rentier'], q: L('1944 kamen 29 Rentiere auf eine Insel ohne Raubtiere. 1963 waren es 6000, 1966 noch 42. Was ist gut belegt?', 'In 1944, 29 reindeer were brought to an island without predators. In 1963 there were 6000, in 1966 only 42. What is well supported?'), right: L('Das Winterfutter war fast abgeweidet.', 'The winter food had been almost grazed away.'), wrong: [L('Raubtiere fraßen die Herde.', 'Predators ate the herd.'), L('Die Tiere bekamen nie Junge.', 'The animals never had young.'), L('Die Herde begrenzte sich rechtzeitig selbst.', 'The herd limited itself in time.')], why: L('Dazu kam ein harter Winter. Wie groß der Anteil beider Gründe ist, wird diskutiert.', 'A harsh winter came on top. How much each cause contributed is debated.') },
  { pics: ['rentier'], q: L('Warum brach die Herde ein, statt bei der Kapazität stehen zu bleiben?', 'Why did the herd collapse instead of stopping at the capacity?'), right: L('Flechten wachsen viel langsamer nach, als sie gefressen wurden.', 'Lichens grow back much more slowly than they were eaten.'), wrong: [L('Die Kapazität ist eine feste Zahl.', 'The capacity is a fixed number.'), L('Rentiere zählen ihre Herde.', 'Reindeer count their herd.'), L('Im Sommer gab es kein Gras.', 'There was no grass in summer.')], why: L('Die Herde wuchs über das Nachwachsen hinaus. Damit sank die Kapazität der Insel selbst.', 'The herd grew beyond what could grow back. This lowered the capacity of the island itself.') },
  { pics: ['rentier'], q: L('Was lässt sich aus der Geschichte der Rentierinsel nicht ableiten?', 'What can not be concluded from the story of the reindeer island?'), right: L('wie sich die Zahl der Menschen entwickelt', 'how the number of humans develops'), wrong: [L('dass Futter begrenzt sein kann', 'that food can be limited'), L('dass ein Bestand überschießen kann', 'that a population can overshoot'), L('dass eine Kapazität sinken kann', 'that a capacity can fall')], why: L('Menschen können planen, handeln, wandern und Nahrung anbauen. Ein Modell für Tiere gilt für sie nicht.', 'Humans can plan, trade, migrate and grow food. A model for animals does not apply to them.') },
];
const MYTHS: readonly Pair[] = [
  { pics: ['kabeljau'], q: L('„Je mehr Fische im Meer, desto mehr darf man jedes Jahr fangen.“ Was stimmt im Modell?', '“The more fish in the sea, the more may be caught each year.” What is true in the model?'), right: L('Am meisten wächst beim halben Bestand nach.', 'Most grows back at half the stock.'), wrong: [L('Am meisten wächst beim vollen Bestand nach.', 'Most grows back at full stock.'), L('Der Zuwachs ist immer gleich.', 'The growth is always the same.'), L('Am meisten wächst bei ganz wenigen Fischen nach.', 'Most grows back with very few fish.')], why: L('Wenige Fische haben wenige Nachkommen. Bei vollem Meer fehlen Futter und Platz.', 'Few fish have few offspring. When the sea is full, food and space are lacking.') },
  { pics: ['feldmaus'], q: L('„Tiere bekommen weniger Junge, um ihre Art zu schonen.“ Was stimmt?', '“Animals have fewer young to protect their species.” What is true?'), right: L('Bei Futtermangel sind sie schwächer und haben weniger Junge.', 'When food is short they are weaker and have fewer young.'), wrong: [L('Tiere kennen die Kapazität.', 'Animals know the capacity.'), L('Alte Tiere verzichten freiwillig auf Futter.', 'Old animals give up food voluntarily.'), L('Tiere planen ihren Bestand.', 'Animals plan their population.')], why: L('Das geschieht ohne Absicht. Die Umwelt begrenzt, nicht ein Plan.', 'This happens without intention. The environment limits, not a plan.') },
  { pics: ['feldmaus', 'elefant'], q: L('„Jede Art ist entweder r- oder K-Stratege.“ Was stimmt?', '“Every species is either an r- or a K-strategist.” What is true?'), right: L('Das sind Enden einer Reihe, viele Arten liegen dazwischen.', 'These are the ends of a range, many species lie in between.'), wrong: [L('Alle Säugetiere sind K-Strategen.', 'All mammals are K-strategists.'), L('Alle kleinen Tiere sind K-Strategen.', 'All small animals are K-strategists.'), L('Jedes Tier wählt seine Strategie selbst.', 'Each animal chooses its own strategy.')], why: L('Die Feldmaus ist ein Säugetier und steht trotzdem nahe am r-Ende.', 'The vole is a mammal and still sits close to the r end.') },
];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.pics ? { pics: p.pics } : undefined);
  };
  switch (kind) {
    case 'gleich':
      return ask(EQUAL);
    case 'junge':
      return ask(YOUNG);
    case 'phase':
      return ask(PHASE);
    case 'herde':
      return ask(HERD);
    case 'irrtum':
      return ask(MYTHS);
    case 'halb': {
      const d = pick(r, [1, 2, 3]);
      const full = pick(r, [8, 10, 12]) * d;
      const quarter = r() < 0.4;
      const x = full - (quarter ? 2 : 1) * d;
      return numeric(
        L(`Wasserlinsen verdoppeln ihre Fläche alle ${d === 1 ? '24 Stunden' : `${d} Tage`}. Am Tag ${full} ist der Teich ganz bedeckt. An welchem Tag war er ${quarter ? 'zu einem Viertel' : 'halb'} bedeckt?`, `Duckweed doubles its area every ${d === 1 ? '24 hours' : `${d} days`}. On day ${full} the pond is completely covered. On which day was it ${quarter ? 'a quarter' : 'half'} covered?`),
        x,
        0.01,
        '',
        quarter ? L(`Zwei Verdopplungen zurück: ${full} − 2 · ${d} = ${x}`, `Two doublings back: ${full} − 2 × ${d} = ${x}`) : L(`Eine Verdopplung zurück: ${full} − ${d} = ${x}`, `One doubling back: ${full} − ${d} = ${x}`),
        { d, full, back: quarter ? 2 : 1 },
        { pics: ['wasserlinsen'] },
      );
    }
    case 'verdopplung': {
      const n = pick(r, [3, 5, 10, 20]);
      const k = pick(r, [3, 4, 5]);
      const x = n * 2 ** k;
      return numeric(L(`In einer Nährlösung sind ${n} Pantoffeltierchen. Jedes teilt sich einmal am Tag. Wie viele sind es nach ${k} Tagen, wenn keines stirbt?`, `There are ${n} paramecia in a nutrient solution. Each divides once a day. How many are there after ${k} days if none dies?`), x, 0.01, '', L(`${n} · 2${'⁰¹²³⁴⁵'[k]} = ${n} · ${2 ** k} = ${x}`, `${n} × 2${'⁰¹²³⁴⁵'[k]} = ${n} × ${2 ** k} = ${x}`), { n, k }, { pics: ['pantoffeltierchen'] });
    }
    case 'faktor': {
      const want = r() < 0.5;
      const good = FACTORS.filter((f) => dense(f) === want);
      const bad = FACTORS.filter((f) => dense(f) !== want);
      // bei „unabhängig“ gibt es drei dichteabhängige Gegenbeispiele, sonst kommt ein Waldbrand dazu
      const right = pick(r, good);
      const wrong = bad.map((f) => FACTOR_NAMES[f]);
      if (wrong.length < 3) wrong.push(L('Waldbrand', 'Forest fire'));
      return choice(want ? L('Welcher Faktor trifft eine dicht lebende Population besonders stark?', 'Which factor hits a densely living population especially hard?') : L('Welcher Faktor wirkt unabhängig davon, wie dicht die Tiere leben?', 'Which factor acts independently of how densely the animals live?'), FACTOR_NAMES[right], wrong, FACTOR_WHY[right], { want: want ? 1 : 0, right }, { pics: ['kaninchen'] });
    }
    case 'kapazitaet': {
      const b = pick(r, [0.5, 0.6, 0.7, 0.8]);
      const d = pick(r, [0.1, 0.2]);
      const x = Math.round(capacity(b, d));
      const e = (y: number, l: 'de' | 'en') => num(y, l, 4);
      return numeric(
        L(`Geburten je Tier und Jahr: ${e(b, 'de')} − 0,0004 · N. Todesfälle je Tier und Jahr: ${e(d, 'de')} + 0,0006 · N. Bei welcher Zahl N bleibt der Bestand gleich?`, `Births per animal and year: ${e(b, 'en')} − 0.0004 × N. Deaths per animal and year: ${e(d, 'en')} + 0.0006 × N. At which number N does the population stay the same?`),
        x,
        1,
        '',
        L(`${e(b, 'de')} − 0,0004 · N = ${e(d, 'de')} + 0,0006 · N, also N = ${e(Math.round((b - d) * 10) / 10, 'de')} : 0,001 = ${x}`, `${e(b, 'en')} − 0.0004 × N = ${e(d, 'en')} + 0.0006 × N, so N = ${e(Math.round((b - d) * 10) / 10, 'en')} ÷ 0.001 = ${x}`),
        { b, d },
        { pics: ['kaninchen'] },
      );
    }
    case 'zuwachs': {
      const n = pick(r, [200, 300, 400, 500]);
      const b = pick(r, [0.4, 0.5, 0.6]);
      const d = pick(r, [0.1, 0.2, 0.3]);
      const x = Math.round(n * (b - d));
      return numeric(L(`Ein Bestand hat ${n} Tiere. Im Jahr kommen auf jedes Tier ${num(b, 'de')} Geburten und ${num(d, 'de')} Todesfälle. Um wie viele Tiere wächst er in diesem Jahr?`, `A population has ${n} animals. Per animal and year there are ${num(b, 'en')} births and ${num(d, 'en')} deaths. By how many animals does it grow this year?`), x, 0.5, '', L(`(${num(b, 'de')} − ${num(d, 'de')}) · ${n} = ${x}`, `(${num(b, 'en')} − ${num(d, 'en')}) × ${n} = ${x}`), { n, b, d }, { pics: ['kaninchen'] });
    }
    case 'logistisch': {
      const n = pick(r, [100, 200, 500, 800, 900]);
      const x = Math.round(gain(n));
      return numeric(L(`Jährlicher Zuwachs eines Fischbestands: 0,4 · N · (1 − N : 1000). Wie viele Tonnen wachsen bei N = ${n} t nach?`, `Yearly growth of a fish stock: 0.4 × N × (1 − N ÷ 1000). How many tonnes grow back at N = ${n} t?`), x, 0.5, 't', L(`0,4 · ${n} · (1 − ${num(n / K, 'de')}) = ${x} t`, `0.4 × ${n} × (1 − ${num(n / K, 'en')}) = ${x} t`), { n }, { pics: ['kabeljau'] });
    }
    case 'fang': {
      const g = pick(r, [60, 80, 90]);
      const h = pick(r, [40, 120, 150, g]);
      const same = h === g;
      const right = same ? 0 : h < g ? 1 : 2;
      const list = [L('Er bleibt gleich.', 'It stays the same.'), L('Er wächst.', 'It grows.'), L('Er schrumpft.', 'It shrinks.'), L('Er verdoppelt sich.', 'It doubles.')];
      return choice(L(`In einem Jahr wachsen ${g} t Fisch nach, gefangen werden ${h} t. Was geschieht mit dem Bestand?`, `In one year ${g} t of fish grow back and ${h} t are caught. What happens to the stock?`), list[right]!, list.filter((_, i) => i !== right), L(`${g} t − ${h} t = ${g - h < 0 ? '−' : ''}${Math.abs(g - h)} t`, `${g} t − ${h} t = ${g - h < 0 ? '−' : ''}${Math.abs(g - h)} t`), { g, h }, { pics: ['kabeljau'] });
    }
  }
});
