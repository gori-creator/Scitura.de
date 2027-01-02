/** Übungsaufgaben „Stickstoffkreislauf“: sechs Arten je Niveau. */
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { nitrate, SOURCES, total, WAYS, year } from './model';
import { PLACE, SOURCE, WAY } from './names';
import type { TaskFigure } from './scene';

export type TaskKind = 'vorgang' | 'mangel' | 'sauerstoff' | 'rest' | 'knoellchen' | 'kette' | 'bilanz' | 'irrtum' | 'nitrat' | 'gleichung' | 'anteil' | 'folge';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['mangel', 'vorgang', 'rest', 'knoellchen', 'sauerstoff', 'kette'],
  erhoeht: ['bilanz', 'irrtum', 'nitrat', 'gleichung', 'anteil', 'folge'],
};
interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  fig: TaskFigure;
}
const pics = (...p: string[]): TaskFigure => ({ pics: p });
const LACK: readonly Pair[] = [
  { fig: pics('maispflanze'), q: L('Luft besteht zu 78 % aus Stickstoff. Warum kann Mais trotzdem an Stickstoffmangel leiden?', 'Air is 78% nitrogen. Why can maize still suffer from a lack of nitrogen?'), right: L('Er kann den Stickstoff der Luft nicht nutzen.', 'It cannot use the nitrogen in the air.'), wrong: [L('Die Luft ist zu dünn.', 'The air is too thin.'), L('Mais braucht keinen Stickstoff.', 'Maize needs no nitrogen.'), L('Seine Blätter sind zu klein.', 'Its leaves are too small.')], why: L('Im N₂ sind die Atome sehr fest verbunden. Pflanzen brauchen Ammonium oder Nitrat aus dem Boden.', 'In N₂ the atoms are bound very tightly. Plants need ammonium or nitrate from the soil.') },
  { fig: pics('weizenaehren'), q: L('Wofür braucht eine Pflanze Stickstoff?', 'What does a plant need nitrogen for?'), right: L('für Eiweiße, DNA und Chlorophyll', 'for proteins, DNA and chlorophyll'), wrong: [L('nur für Zucker', 'only for sugar'), L('nur für Wasser', 'only for water'), L('zum Atmen anstelle von Sauerstoff', 'for breathing instead of oxygen')], why: L('Zucker besteht nur aus Kohlenstoff, Wasserstoff und Sauerstoff. In Eiweiß, DNA und Chlorophyll steckt Stickstoff.', 'Sugar consists only of carbon, hydrogen and oxygen. Proteins, DNA and chlorophyll contain nitrogen.') },
  { fig: pics('maispflanze'), q: L('Die Blätter einer Maispflanze werden gelblich, sie wächst kaum. Was hilft, wenn Stickstoff fehlt?', 'The leaves of a maize plant turn yellowish and it hardly grows. What helps if nitrogen is lacking?'), right: L('Kompost oder Dünger', 'compost or fertiliser'), wrong: [L('mehr frische Luft', 'more fresh air'), L('ein Löffel Zucker', 'a spoonful of sugar'), L('weniger Licht', 'less light')], why: L('Kompost und Dünger liefern Ammonium und Nitrat. Die Wurzeln nehmen beides auf.', 'Compost and fertiliser supply ammonium and nitrate. The roots take up both.') },
];
const NODULE: readonly Pair[] = [
  { fig: { root: true }, q: L('An dieser Wurzel sitzen Knöllchen. Was geschieht darin?', 'There are nodules on this root. What happens inside them?'), right: L('Bakterien machen aus Luftstickstoff Ammonium.', 'Bacteria turn nitrogen from the air into ammonium.'), wrong: [L('Die Pflanze speichert Wasser.', 'The plant stores water.'), L('Schädlinge fressen die Wurzel.', 'Pests eat the root.'), L('Es wachsen neue Blüten.', 'New flowers grow.')], why: L('Nur diese Bakterien können das, nicht der Klee selbst.', 'Only these bacteria can do this, not the clover itself.') },
  { fig: { root: true }, q: L('Was bekommen die Knöllchenbakterien vom Klee?', 'What do the nodule bacteria get from the clover?'), right: L('Zucker', 'sugar'), wrong: [L('Nitrat', 'nitrate'), L('Stickstoffgas', 'nitrogen gas'), L('nichts', 'nothing')], why: L('Beide haben etwas davon: Zucker gegen Ammonium. Das ist eine Symbiose.', 'Both benefit: sugar for ammonium. This is a symbiosis.') },
  { fig: pics('klee'), q: L('Auf einem Feld wuchs Klee und wurde untergepflügt. Warum wächst der Weizen danach besser?', 'Clover grew on a field and was ploughed in. Why does the wheat grow better afterwards?'), right: L('Die Kleereste geben Stickstoff an den Boden ab.', 'The clover remains release nitrogen into the soil.'), wrong: [L('Klee vertreibt alle Bakterien.', 'Clover drives away all bacteria.'), L('Klee lässt kein Wasser im Boden.', 'Clover leaves no water in the soil.'), L('Klee hat den Boden gewärmt.', 'Clover warmed the soil.')], why: L('Zersetzer machen aus dem Eiweiß des Klees Ammonium, andere Bakterien Nitrat.', 'Decomposers turn the clover’s protein into ammonium, other bacteria make nitrate.') },
];
const OXYGEN: readonly Pair[] = [
  { fig: pics('maispflanze'), q: L('Der Boden wird gelockert und bekommt viel Luft. Welcher Vorgang läuft schneller?', 'The soil is loosened and gets plenty of air. Which process runs faster?'), right: L('Ammonium wird zu Nitrat.', 'Ammonium turns into nitrate.'), wrong: [L('Nitrat wird zu Stickstoffgas.', 'Nitrate turns into nitrogen gas.'), L('Nitrat wird zu Zucker.', 'Nitrate turns into sugar.'), L('Pflanzen nehmen N₂ auf.', 'Plants take up N₂.')], why: L('Die Bakterien der Nitrifikation brauchen Sauerstoff.', 'The bacteria of nitrification need oxygen.') },
  { fig: pics('weizenaehren'), q: L('Ein Feld steht wochenlang unter Wasser. Was geschieht mit dem Nitrat im Boden?', 'A field is under water for weeks. What happens to the nitrate in the soil?'), right: L('Bakterien machen daraus Gas.', 'Bacteria turn it into gas.'), wrong: [L('Es wird immer mehr.', 'It keeps increasing.'), L('Es wird zu Klee.', 'It turns into clover.'), L('Gar nichts.', 'Nothing at all.')], why: L('Im nassen Boden fehlt Sauerstoff. Manche Bakterien nutzen dann Nitrat.', 'Wet soil lacks oxygen. Some bacteria then use nitrate.') },
  { fig: pics('komposthaufen'), q: L('Im Kompost verrotten Blätter und Obst. Wer macht daraus Ammonium?', 'Leaves and fruit rot in the compost. Who turns them into ammonium?'), right: L('Bakterien und Pilze', 'bacteria and fungi'), wrong: [L('das Sonnenlicht', 'the sunlight'), L('der Regen', 'the rain'), L('die Bretter', 'the boards')], why: L('Zersetzer bauen Eiweiß ab. Der Stickstoff bleibt als Ammonium übrig.', 'Decomposers break down protein. The nitrogen is left over as ammonium.') },
];
const CHAIN: readonly Pair[] = [
  { fig: pics('klee', 'kuh'), q: L('Eine Kuh frisst Klee. Wo ist der Stickstoff danach?', 'A cow eats clover. Where is the nitrogen afterwards?'), right: L('im Eiweiß der Kuh, in Milch und Mist', 'in the cow’s protein, in milk and dung'), wrong: [L('er ist verschwunden', 'it has disappeared'), L('alles in der Luft, die sie ausatmet', 'all in the air it breathes out'), L('nur noch im Klee', 'only in the clover')], why: L('Atome verschwinden nicht. Sie wechseln nur den Ort und die Verbindung.', 'Atoms do not disappear. They only change place and compound.') },
  { fig: pics('guellewagen'), q: L('Nach starkem Regen fehlt im Boden Nitrat. Wohin ist es gelangt?', 'After heavy rain nitrate is missing from the soil. Where has it gone?'), right: L('ins Grundwasser und in Bäche', 'into groundwater and streams'), wrong: [L('in die Blüten', 'into the flowers'), L('es ist verbrannt', 'it has burned'), L('es ist zu Erde geworden', 'it has become soil')], why: L('Nitrat löst sich gut und wird vom Boden kaum festgehalten.', 'Nitrate dissolves well and is hardly held by the soil.') },
  { fig: pics('algenbluete'), q: L('In einen See gelangt viel Nitrat und Phosphat. Was geschieht zuerst?', 'Much nitrate and phosphate gets into a lake. What happens first?'), right: L('Algen vermehren sich stark.', 'Algae multiply strongly.'), wrong: [L('Das Wasser wird klarer.', 'The water becomes clearer.'), L('Die Fische wachsen sofort.', 'The fish grow at once.'), L('Der See trocknet aus.', 'The lake dries up.')], why: L('Später sterben die Algen ab. Beim Abbau wird Sauerstoff verbraucht.', 'Later the algae die. Breaking them down uses up oxygen.') },
];
const MYTHS: readonly Pair[] = [
  { fig: pics('guellewagen'), q: L('„Gülle ist natürlich, davon kann man nie zu viel ausbringen.“ Was stimmt?', '“Slurry is natural, you can never spread too much of it.” What is true?'), right: L('Es zählt, wie viel Stickstoff die Pflanzen aufnehmen können.', 'What counts is how much nitrogen the plants can take up.'), wrong: [L('Gülle enthält keinen Stickstoff.', 'Slurry contains no nitrogen.'), L('Nur gekaufter Dünger wird ausgewaschen.', 'Only bought fertiliser is washed out.'), L('Gülle verdunstet vollständig.', 'Slurry evaporates completely.')], why: L('Auch aus Gülle entsteht Nitrat. Ein Überschuss gelangt ins Wasser.', 'Nitrate also forms from slurry. A surplus gets into the water.') },
  { fig: pics('algenbluete'), q: L('„Denitrifikation ist nur schädlich.“ Was stimmt?', '“Denitrification is only harmful.” What is true?'), right: L('Sie entfernt auch Nitrat aus dem Wasser.', 'It also removes nitrate from the water.'), wrong: [L('Sie macht den Boden fruchtbarer.', 'It makes the soil more fertile.'), L('Sie braucht viel Sauerstoff.', 'It needs much oxygen.'), L('Sie findet nur in Fabriken statt.', 'It only takes place in factories.')], why: L('Auf dem Acker geht Dünger verloren, und es kann Lachgas entstehen. In Kläranlagen nutzt man sie gezielt.', 'On fields fertiliser is lost and nitrous oxide can form. Sewage works use it on purpose.') },
  { fig: pics('klee'), q: L('„Klee nimmt Stickstoff mit den Blättern aus der Luft auf.“ Was stimmt?', '“Clover takes up nitrogen from the air with its leaves.” What is true?'), right: L('Bakterien in den Wurzelknöllchen binden ihn.', 'Bacteria in the root nodules bind it.'), wrong: [L('Die Blüten binden ihn.', 'The flowers bind it.'), L('Nur große Blätter können das.', 'Only large leaves can do this.'), L('Klee braucht keinen Stickstoff.', 'Clover needs no nitrogen.')], why: L('Ohne diese Bakterien leidet auch Klee an Stickstoffmangel.', 'Without these bacteria clover also suffers from a lack of nitrogen.') },
];
const EQUATION: readonly Pair[] = [
  { fig: pics('duengersack'), q: L('Nitrifikation, zweiter Schritt: 2 NO₂⁻ + O₂ → 2 …', 'Nitrification, second step: 2 NO₂⁻ + O₂ → 2 …'), right: L('NO₃⁻', 'NO₃⁻'), wrong: [L('NH₄⁺', 'NH₄⁺'), L('N₂', 'N₂'), L('N₂O', 'N₂O')], why: L('Links stehen 2 N und 6 O. Das passt zu 2 NO₃⁻.', 'There are 2 N and 6 O on the left. This fits 2 NO₃⁻.') },
  { fig: { way: 'f' }, q: L('Denitrifikation: NO₃⁻ → NO₂⁻ → NO → … → N₂. Welcher Stoff fehlt?', 'Denitrification: NO₃⁻ → NO₂⁻ → NO → … → N₂. Which substance is missing?'), right: L('N₂O (Lachgas)', 'N₂O (nitrous oxide)'), wrong: [L('NH₃ (Ammoniak)', 'NH₃ (ammonia)'), L('CO₂ (Kohlenstoffdioxid)', 'CO₂ (carbon dioxide)'), L('H₂O (Wasser)', 'H₂O (water)')], why: L('Entweicht Lachgas vor dem letzten Schritt, wirkt es als Treibhausgas.', 'If nitrous oxide escapes before the last step, it acts as a greenhouse gas.') },
  { fig: { way: 'a' }, q: L('Bei der Stickstoff-Fixierung wird N₂ zu Ammonium. Was geschieht mit dem Stickstoff?', 'In nitrogen fixation N₂ becomes ammonium. What happens to the nitrogen?'), right: L('Er wird reduziert, er nimmt Elektronen auf.', 'It is reduced, it takes up electrons.'), wrong: [L('Er wird oxidiert, er gibt Elektronen ab.', 'It is oxidised, it gives off electrons.'), L('Er bleibt unverändert.', 'It stays unchanged.'), L('Er wird zu Sauerstoff.', 'It turns into oxygen.')], why: L('Die Oxidationszahl sinkt von 0 auf −III. Dafür braucht das Enzym Nitrogenase viel ATP.', 'The oxidation number falls from 0 to −III. The enzyme nitrogenase needs much ATP for this.') },
];
const EFFECT: readonly Pair[] = [
  { fig: pics('weizenaehren'), q: L('Nach der Weizenernte sät ein Betrieb im Herbst Senf als Zwischenfrucht. Was bewirkt das?', 'After the wheat harvest a farm sows mustard as a cover crop in autumn. What does this do?'), right: L('Der Senf nimmt übriges Nitrat auf, bevor Regen es auswäscht.', 'The mustard takes up leftover nitrate before rain washes it out.'), wrong: [L('Der Senf bindet Stickstoff aus der Luft.', 'The mustard fixes nitrogen from the air.'), L('Der Senf tötet die Bakterien.', 'The mustard kills the bacteria.'), L('Der Senf macht Regen seltener.', 'The mustard makes rain rarer.')], why: L('Senf gehört nicht zu den Schmetterlingsblütlern und hat keine Knöllchen.', 'Mustard is not a legume and has no nodules.') },
  { fig: pics('duengersack'), q: L('Viel Ammonium wird auf einen warmen, lockeren Boden gestreut. Was misst man einige Wochen später, wenn noch nichts wächst?', 'Much ammonium is spread on warm, loose soil. What do you measure some weeks later if nothing is growing yet?'), right: L('weniger Ammonium, mehr Nitrat', 'less ammonium, more nitrate'), wrong: [L('mehr Ammonium, weniger Nitrat', 'more ammonium, less nitrate'), L('beides unverändert', 'both unchanged'), L('nur noch Stickstoffgas', 'only nitrogen gas')], why: L('Mit Sauerstoff und Wärme läuft die Nitrifikation. Nitrat wird leichter ausgewaschen.', 'With oxygen and warmth nitrification runs. Nitrate is washed out more easily.') },
  { fig: pics('klee', 'duengersack'), q: L('Klee mit Knöllchenbakterien bekommt viel Nitratdünger. Was ist zu erwarten?', 'Clover with nodule bacteria gets much nitrate fertiliser. What can be expected?'), right: L('Er bildet weniger Knöllchen.', 'It forms fewer nodules.'), wrong: [L('Er bildet viel mehr Knöllchen.', 'It forms many more nodules.'), L('Er stirbt sofort.', 'It dies at once.'), L('Er nimmt gar kein Nitrat auf.', 'It takes up no nitrate at all.')], why: L('Die Knöllchen kosten Zucker. Ist Nitrat da, versorgt sich die Pflanze damit.', 'Nodules cost sugar. If nitrate is there, the plant supplies itself with it.') },
];

const NAMED = ['a', 'c', 'f', 'g', 'k', 'j'] as const;

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.fig);
  };
  switch (kind) {
    case 'mangel':
      return ask(LACK);
    case 'knoellchen':
      return ask(NODULE);
    case 'sauerstoff':
      return ask(OXYGEN);
    case 'kette':
      return ask(CHAIN);
    case 'irrtum':
      return ask(MYTHS);
    case 'gleichung':
      return ask(EQUATION);
    case 'folge':
      return ask(EFFECT);
    case 'vorgang': {
      const id = NAMED[round % NAMED.length]!;
      const way = WAYS.find((w) => w.id === id)!;
      const wrong = mix(r, NAMED.filter((x) => x !== id)).slice(0, 3);
      return choice(
        L(`${PLACE[way.from].name.de} → ${PLACE[way.to].name.de}: Wie heißt dieser Vorgang?`, `${PLACE[way.from].name.en} → ${PLACE[way.to].name.en}: what is this process called?`),
        WAY[id]!.short,
        wrong.map((x) => WAY[x]!.short),
        WAY[id]!.why,
        {},
        { way: id },
      );
    }
    case 'rest': {
      const dose = pick(r, [120, 140, 160, 180, 200]);
      const crop = dose - pick(r, [10, 20, 30, 40]);
      return numeric(L(`Ein Feld bekommt ${dose} kg Stickstoff je Hektar. Mit der Ernte gehen ${crop} kg weg. Wie viel bleibt übrig?`, `A field gets ${dose} kg of nitrogen per hectare. ${crop} kg leave with the harvest. How much is left over?`), dose - crop, 0.01, 'kg', L(`${dose} − ${crop} = ${dose - crop}. Dieser Rest kann ausgewaschen werden.`, `${dose} − ${crop} = ${dose - crop}. This rest can be washed out.`), { dose, crop }, pics('guellewagen'));
    }
    case 'bilanz': {
      const dose = pick(r, [190, 200, 210, 220, 230]);
      const cover = r() < 0.5;
      const y = year('w', dose, cover);
      return numeric(
        L(`Weizen: ${dose} kg Dünger und 10 kg aus der Luft, Ernte ${y.harvest} kg Stickstoff je Hektar.${cover ? ' Die Zwischenfrucht hält 20 kg fest.' : ''} Wie viel wird ausgewaschen?`, `Wheat: ${dose} kg of fertiliser and 10 kg from the air, harvest ${y.harvest} kg of nitrogen per hectare.${cover ? ' The cover crop holds 20 kg.' : ''} How much is washed out?`),
        y.leach,
        0.01,
        'kg',
        L(`${dose} + 10 − ${y.harvest}${cover ? ' − 20' : ''} = ${y.leach}`, `${dose} + 10 − ${y.harvest}${cover ? ' − 20' : ''} = ${y.leach}`),
        { dose, cover: cover ? 1 : 0 },
        pics('weizenaehren'),
      );
    }
    case 'nitrat': {
      const leach = pick(r, [10, 15, 20, 30, 40]);
      const water = pick(r, [200, 250, 300, 400]);
      const x = nitrate(leach, water);
      return numeric(
        L(`${leach} kg Stickstoff je Hektar werden mit ${water} mm Sickerwasser ausgewaschen. Nitrat in mg je L = 443 · kg : mm. Wie viel ist das, auf ganze mg?`, `${leach} kg of nitrogen per hectare are washed out with ${water} mm of seepage. Nitrate in mg per L = 443 × kg ÷ mm. How much is that, in whole mg?`),
        Math.round(x),
        1,
        'mg/L',
        L(`443 · ${leach} : ${water} = ${num(x, 'de')}. ${x > 50 ? 'Das liegt über' : 'Das liegt unter'} dem Grenzwert von 50.`, `443 × ${leach} ÷ ${water} = ${num(x, 'en')}. ${x > 50 ? 'This is above' : 'This is below'} the limit of 50.`),
        { leach, water },
        pics('algenbluete'),
      );
    }
    case 'anteil': {
      const i = pick(r, [0, 2, 3, 4]);
      const s = SOURCES[i]!;
      const all = total('11111');
      const x = Math.round((100 * s.amount) / all);
      const n = SOURCE[s.id].name;
      return numeric(
        L(`Im Jahr werden weltweit ${all} Mio. t Stickstoff gebunden, davon ${s.amount} Mio. t: ${n.de}. Wie viel Prozent sind das, gerundet?`, `Worldwide ${all} million t of nitrogen are fixed per year, ${s.amount} million t of it: ${n.en}. What percentage is that, rounded?`),
        x,
        1,
        '%',
        L(`${s.amount} : ${all} ≈ ${num(s.amount / all, 'de', 2)}, also etwa ${x} %`, `${s.amount} ÷ ${all} ≈ ${num(s.amount / all, 'en', 2)}, so about ${x}%`),
        { i, all },
        pics(SOURCE[s.id].pic),
      );
    }
  }
});
