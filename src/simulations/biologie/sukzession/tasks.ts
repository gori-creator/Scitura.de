/** Übungsaufgaben „Sukzession“: acht Arten im Grundniveau, acht im erhöhten. */
import { L, mix, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { speciesModel, undisturbedShare } from './model';

export type TaskKind =
  | 'begriff'
  | 'neubeginn'
  | 'pionier'
  | 'reihenfolge'
  | 'licht'
  | 'mahdlos'
  | 'zaehlen'
  | 'spaet'
  | 'mosaik'
  | 'formel'
  | 'abnahme'
  | 'artenzahl'
  | 'strategie'
  | 'stoerung'
  | 'pflege'
  | 'endzustand';

export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['begriff', 'neubeginn', 'pionier', 'reihenfolge', 'licht', 'mahdlos', 'zaehlen', 'spaet'],
  erhoeht: ['mosaik', 'artenzahl', 'formel', 'strategie', 'abnahme', 'stoerung', 'pflege', 'endzustand'],
};
export type TaskFigure = { pics: readonly string[] };

interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  pics?: readonly string[];
}

const BEGRIFF: readonly Pair[] = [
  { q: L('Was bedeutet Sukzession?', 'What does succession mean?'), right: L('Lebensgemeinschaften folgen an einem Ort im Lauf der Zeit aufeinander.', 'Communities follow one another at one place over time.'), wrong: [L('Tiere ziehen jedes Jahr in den Süden und zurück.', 'Animals migrate south and back every year.'), L('Eine Art bildet sich in zwei Arten um.', 'One species splits into two species.'), L('Pflanzen wachsen im Frühling und welken im Herbst.', 'Plants grow in spring and wither in autumn.')], why: L('Es geht um die Abfolge von Gemeinschaften über viele Jahre, nicht um Jahreszeiten.', 'It is about the sequence of communities over many years, not about seasons.') },
  { pics: ['flechten-fels'], q: L('Welche Lebewesen sind auf nacktem Fels oft früh da?', 'Which living things often appear early on bare rock?'), right: L('Flechten', 'lichens'), wrong: [L('große Buchen', 'large beeches'), L('Regenwürmer', 'earthworms'), L('Himbeersträucher', 'raspberry bushes')], why: L('Flechten kommen auch ohne Boden aus. Sie sind aber nicht Bedingung für alle späteren Arten.', 'Lichens manage without soil. They are not a precondition for all later species, though.') },
];
const NEU: readonly Pair[] = [
  { pics: ['gletschervorfeld'], q: L('Ein Gletscher zieht sich zurück und legt Fels frei. Was beginnt dort?', 'A glacier retreats and exposes rock. What starts there?'), right: L('ein Neubeginn ohne Boden (Primärsukzession)', 'a fresh start without soil (primary succession)'), wrong: [L('eine Wiederbesiedlung mit vorhandenem Boden (Sekundärsukzession)', 'a recolonisation with existing soil (secondary succession)'), L('eine Mahd', 'a mowing'), L('ein Wachstum der Bäume ohne Vorstufen', 'trees growing without earlier stages')], why: L('Es gibt weder Boden noch Samenvorrat im Boden.', 'There is neither soil nor a seed bank in the soil.') },
  { pics: ['kahlflaeche'], q: L('Nach einem Kahlschlag kommen wieder Pflanzen. Warum geht das schneller als auf nacktem Fels?', 'After clear-felling plants return. Why is this faster than on bare rock?'), right: L('Boden, Samen und Wurzeln sind noch da.', 'Soil, seeds and roots are still there.'), wrong: [L('Die Sonne scheint dort länger.', 'The sun shines longer there.'), L('Auf Fels gibt es keinen Regen.', 'No rain falls on rock.'), L('Die Bäume wachsen dort ohne Wasser.', 'Trees grow there without water.')], why: L('Das ist eine Wiederbesiedlung (Sekundärsukzession).', 'This is a recolonisation (secondary succession).') },
];
const PIONIER: readonly Pair[] = [
  { pics: ['weidenroeschen'], q: L('Welche Eigenschaft ist für Pionierarten typisch?', 'Which property is typical of pioneer species?'), right: L('Sie wachsen im vollen Licht und verbreiten viele leichte Samen.', 'They grow in full light and spread many light seeds.'), wrong: [L('Ihre Keimlinge brauchen tiefen Schatten.', 'Their seedlings need deep shade.'), L('Sie werden sehr langsam groß und sehr alt.', 'They grow up very slowly and get very old.'), L('Sie brauchen dicken, reifen Boden.', 'They need thick, mature soil.')], why: L('So besiedeln sie offene Flächen schnell.', 'This lets them colonise open ground quickly.') },
  { pics: ['vorwald-birken'], q: L('Warum keimt die Birke in einem dichten Buchenwald kaum?', 'Why does birch hardly sprout in a dense beech forest?'), right: L('Am Boden ist es zu dunkel für ihre Keimlinge.', 'It is too dark at ground level for its seedlings.'), wrong: [L('Birken brauchen Salzwasser.', 'Birches need salt water.'), L('Buchen fressen die Samen.', 'Beeches eat the seeds.'), L('Birken wachsen nur auf Fels.', 'Birches grow only on rock.')], why: L('Birken brauchen Licht und offenen Boden.', 'Birches need light and open soil.') },
];
const ORDER: readonly Pair[] = [
  { q: L('Welche Reihenfolge ist auf einer Sturmfläche im Wald typisch?', 'Which order is typical on a storm-damaged forest area?'), right: L('Kräuter, dann Gebüsch, dann Pionierwald, dann später Wald', 'herbs, then scrub, then pioneer forest, then late forest'), wrong: [L('später Wald, dann Kräuter, dann Flechten', 'late forest, then herbs, then lichens'), L('Pionierwald, dann nackter Fels, dann Gebüsch', 'pioneer forest, then bare rock, then scrub'), L('Gebüsch, dann nackter Fels, dann Kräuter', 'scrub, then bare rock, then herbs')], why: L('Das ist typisch, aber nicht zwingend. Flächen können Stufen überspringen.', 'This is typical but not inevitable. Areas can skip stages.') },
  { q: L('Was nimmt auf nacktem Fels im Lauf vieler Jahre zu?', 'What increases on bare rock over many years?'), right: L('die Bodenschicht', 'the soil layer'), wrong: [L('das Licht am Boden', 'the light on the ground'), L('die Fläche des nackten Gesteins', 'the area of bare rock'), L('der Abstand zwischen den Samen', 'the distance between the seeds')], why: L('Verwitterung und abgestorbene Pflanzenreste bauen Boden auf.', 'Weathering and dead plant material build up soil.') },
];
const LICHT: readonly Pair[] = [
  { pics: ['buchenwald'], q: L('Wie ändert sich das Licht am Boden, wenn aus Gebüsch ein dichter Wald wird?', 'How does the light on the ground change when scrub becomes dense forest?'), right: L('Es wird dunkler.', 'It gets darker.'), wrong: [L('Es wird viel heller.', 'It gets much brighter.'), L('Es bleibt immer gleich.', 'It always stays the same.'), L('Nachts wird es heller als tags.', 'It is brighter at night than by day.')], why: L('Die Kronen fangen den größten Teil des Lichts ab.', 'The crowns catch most of the light.') },
];
const MAHDLOS: readonly Pair[] = [
  { pics: ['vorwald-birken'], q: L('Eine Wiese wird viele Jahre nicht gemäht und nicht beweidet. Was ist zu erwarten?', 'A meadow is not mown or grazed for many years. What is to be expected?'), right: L('Sträucher und Bäume kommen auf.', 'Shrubs and trees come up.'), wrong: [L('Sie bleibt unverändert eine Wiese.', 'It remains a meadow unchanged.'), L('Sie wird zu nacktem Fels.', 'It turns into bare rock.'), L('Alle Pflanzen verschwinden für immer.', 'All plants disappear for good.')], why: L('Gehölze werden ohne Mahd nicht mehr zurückgeschnitten.', 'Without mowing, woody plants are no longer cut back.') },
];
const SPAET: readonly Pair[] = [
  { pics: ['buchenwald'], q: L('Warum setzt sich die Buche später im Wald durch?', 'Why does beech take over later in the forest?'), right: L('Ihre Jungbäume kommen mit Schatten zurecht.', 'Its saplings cope with shade.'), wrong: [L('Ihre Samen fliegen am weitesten.', 'Its seeds fly farthest.'), L('Sie wächst auf nacktem Fels am schnellsten.', 'It grows fastest on bare rock.'), L('Sie braucht keinen Boden.', 'It needs no soil.')], why: L('Unter Pionierbäumen wachsen junge Buchen hoch und beschatten diese später.', 'Young beeches grow up under pioneer trees and later shade them.') },
];
const ARTEN: readonly Pair[] = [
  { q: L('Warum kann die Artenzahl in einem dichten Wald wieder sinken?', 'Why can the number of species fall again in a dense forest?'), right: L('Lichtliebende Arten kommen im Schatten nicht mehr vor.', 'Light-loving species no longer occur in the shade.'), wrong: [L('Bäume sind keine Arten.', 'Trees are not species.'), L('Alle Arten sterben mit 100 Jahren.', 'All species die at 100 years.'), L('Im Wald fällt kein Regen auf den Boden.', 'No rain reaches the ground in a forest.')], why: L('Älter heißt nicht immer artenreicher. Wie stark die Zahl sinkt, hängt vom Ort ab.', 'Older does not always mean richer in species. How much the number falls depends on the site.') },
  { q: L('Wann sind in vielen Modellen besonders viele Arten zu finden?', 'When are especially many species found in many models?'), right: L('in mittleren Stadien mit hellen und schattigen Stellen', 'in middle stages with both bright and shady spots'), wrong: [L('im Augenblick nach der Störung', 'the moment after the disturbance'), L('immer im ältesten, dichtesten Wald', 'always in the oldest, densest forest'), L('nur auf nacktem Fels', 'only on bare rock')], why: L('Dann kommen Arten des Lichts und des Schattens zusammen vor. Das gilt nicht überall.', 'Then species of light and of shade occur together. This is not true everywhere.') },
];
const STRATEGIE: readonly Pair[] = [
  { pics: ['weidenroeschen', 'buchenwald'], q: L('Welcher Vergleich von Pionierarten und Arten später Stadien passt?', 'Which comparison of pioneer and late-stage species fits?'), right: L('Pionierarten: viele kleine Samen, viel Licht; späte Arten: schwerere Samen, Schatten möglich.', 'Pioneers: many small seeds, much light; late species: heavier seeds, shade possible.'), wrong: [L('Pionierarten: Schatten, wenige große Samen; späte Arten: nur volles Licht.', 'Pioneers: shade, few large seeds; late species: only full light.'), L('Beide haben immer gleich große Samen und gleiche Ansprüche.', 'Both always have equal seeds and equal needs.'), L('Pionierarten leben nur im Wasser, späte Arten nur an Land.', 'Pioneers live only in water, late species only on land.')], why: L('Es sind Tendenzen, keine Regeln ohne Ausnahme.', 'These are tendencies, not rules without exception.') },
];
const STOER: readonly Pair[] = [
  { q: L('Auf einer großen Fläche stürmt es immer wieder an anderen Stellen. Was entsteht?', 'Storms hit different spots of a large area again and again. What results?'), right: L('ein Mosaik aus Flächen verschiedenen Alters', 'a mosaic of patches of different ages'), wrong: [L('überall derselbe Zustand', 'the same state everywhere'), L('nur nackter Fels', 'only bare rock'), L('ein Wald, der sich nie mehr ändert', 'a forest that never changes again')], why: L('Störungen sind neue Anfänge. Der Endzustand ist nicht festgelegt.', 'Disturbances are fresh starts. The end state is not fixed.') },
];
const PFLEGE: readonly Pair[] = [
  { q: L('Eine Gemeinde möchte eine blütenreiche Wiese erhalten. Welche Pflege passt im Modell am besten?', 'A community wants to keep a meadow rich in flowers. Which care fits best in the model?'), right: L('ein- bis zweimal im Jahr mähen', 'mowing once or twice a year'), wrong: [L('nie mähen', 'never mowing'), L('jede Woche mähen', 'mowing every week'), L('die Wiese dicht mit Bäumen bepflanzen', 'planting the meadow densely with trees')], why: L('Die Mahd hält Gehölze zurück. Wie oft es nötig ist, hängt vom Boden ab.', 'Mowing holds back woody plants. How often depends on the soil.') },
  { q: L('Warum ist „nichts tun“ trotzdem eine Entscheidung?', 'Why is “doing nothing” still a decision?'), right: L('Die Fläche entwickelt sich weiter, oft zu Gebüsch und Wald.', 'The area keeps developing, often into scrub and forest.'), wrong: [L('Die Fläche bleibt dann genau so, wie sie ist.', 'The area then stays exactly as it is.'), L('Dann wachsen dort nie wieder Pflanzen.', 'Then no plants ever grow there again.'), L('Dann gibt es keine Tiere mehr.', 'Then there are no animals anymore.')], why: L('Welches Ziel besser ist, ist eine Abwägung, z. B. für Wiesenblumen oder Vögel im Gebüsch.', 'Which goal is better is a trade-off, e.g. meadow flowers or birds in scrub.') },
];
const END: readonly Pair[] = [
  { q: L('Welche Aussage zum Endzustand der Sukzession ist am besten begründet?', 'Which statement about the end state of succession is best supported?'), right: L('Er ist nicht fest vorgegeben; Störungen und Nutzung verändern den Verlauf.', 'It is not fixed; disturbances and land use change the course.'), wrong: [L('Jede Fläche wird sicher zum selben Wald.', 'Every area is certain to become the same forest.'), L('Die Natur will ein Gleichgewicht erreichen.', 'Nature wants to reach a balance.'), L('Nach 50 Jahren ist jede Fläche fertig.', 'After 50 years every area is finished.')], why: L('Die Abfolge ist typisch, nicht zwingend. Es gibt kein Ziel.', 'The sequence is typical, not inevitable. There is no goal.') },
];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, mix(r, p.wrong), p.why, {}, p.pics ? { pics: p.pics } : undefined);
  };
  switch (kind) {
    case 'begriff':
      return ask(BEGRIFF);
    case 'neubeginn':
      return ask(NEU);
    case 'pionier':
      return ask(PIONIER);
    case 'reihenfolge':
      return ask(ORDER);
    case 'licht':
      return ask(LICHT);
    case 'mahdlos':
      return ask(MAHDLOS);
    case 'spaet':
      return ask(SPAET);
    case 'artenzahl':
      return ask(ARTEN);
    case 'strategie':
      return ask(STRATEGIE);
    case 'stoerung':
      return ask(STOER);
    case 'pflege':
      return ask(PFLEGE);
    case 'endzustand':
      return ask(END);
    case 'zaehlen': {
      const a = pick(r, [4, 5, 6, 7]);
      const b = pick(r, [3, 4, 5]);
      const c = pick(r, [1, 2]);
      const total = a + b - c;
      return numeric(
        L(`In Fläche A findest du ${a} Arten, in Fläche B ${b} Arten. ${c} davon kommen in beiden vor. Wie viele verschiedene Arten sind es?`, `Plot A has ${a} species, plot B has ${b}. ${c} of them occur in both. How many different species are there?`),
        total,
        0,
        '',
        L(`${a} + ${b} − ${c} = ${total}`, `${a} + ${b} − ${c} = ${total}`),
        { a, b, c },
      );
    }
    case 'mosaik': {
      const h = pick(r, [1, 2, 3, 5]);
      const t = pick(r, [10, 20, 30, 50]);
      const pct = Math.round(undisturbedShare(h, t) * 100);
      return numeric(
        L(`Eine Störung trifft jedes Feld jedes Jahr mit ${h} % Wahrscheinlichkeit. Wie viel Prozent der Felder sind nach ${t} Jahren noch ungestört? (ganze Zahl)`, `A disturbance hits each field each year with a probability of ${h} %. What percentage of fields are still undisturbed after ${t} years? (whole number)`),
        pct,
        0.5,
        '%',
        L(`(1 − ${String(h / 100).replace('.', ',')})^${t} ≈ ${String(undisturbedShare(h, t).toFixed(2)).replace('.', ',')}, also ${pct} %.`, `(1 − ${h / 100})^${t} ≈ ${undisturbedShare(h, t).toFixed(2)}, so ${pct} %.`),
        { h, t },
      );
    }
    case 'formel': {
      const t = pick(r, [20, 40, 60, 100]);
      const s = Math.round(speciesModel(t));
      return numeric(
        L(`Modell: S(t) = 25 · (1 − e^(−t/20)) + 35 · (t/60) · e^(1 − t/60). Wie viele Arten ergibt es für t = ${t} Jahre? (ganze Zahl)`, `Model: S(t) = 25 · (1 − e^(−t/20)) + 35 · (t/60) · e^(1 − t/60). How many species does it give for t = ${t} years? (whole number)`),
        s,
        0.5,
        '',
        L(`S(${t}) ≈ ${s}. Die Zahlen sind gewählt und gelten für keine echte Fläche.`, `S(${t}) ≈ ${s}. The numbers are chosen and do not apply to any real area.`),
        { t },
      );
    }
    case 'abnahme': {
      const [t1, t2] = pick(r, [[60, 200], [40, 200], [60, 150], [80, 200]] as const);
      const a = Math.round(speciesModel(t1));
      const b = Math.round(speciesModel(t2));
      return numeric(
        L(`Im Modell leben auf einer Fläche nach ${t1} Jahren ${a} Arten, nach ${t2} Jahren ${b}. Um wie viele Arten ist die Zahl gesunken?`, `In the model an area has ${a} species after ${t1} years and ${b} after ${t2} years. By how many species has the number fallen?`),
        a - b,
        0,
        '',
        L(`${a} − ${b} = ${a - b}. Älter heißt nicht immer artenreicher.`, `${a} − ${b} = ${a - b}. Older does not always mean richer in species.`),
        { a, b },
      );
    }
  }
});
