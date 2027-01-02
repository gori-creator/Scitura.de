/** Übungsaufgaben „Lebewesen im Klimawandel“: sechs Arten je Niveau. */
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { BROOD, BROOD_BASE, heatWeeks, KINDS_OF_LIFE, LAPSE, LEVELS, LOSS } from './model';
import { LEVEL_NAMES, LIFE_NAMES } from './names';

export type TaskKind = 'abstand' | 'folge' | 'hoehe' | 'riff' | 'verlierer' | 'aussage' | 'gradwochen' | 'begruenden' | 'generation' | 'arten' | 'flaeche' | 'deuten';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['folge', 'abstand', 'riff', 'hoehe', 'verlierer', 'aussage'],
  erhoeht: ['gradwochen', 'begruenden', 'generation', 'flaeche', 'deuten', 'arten'],
};
export type Pic = 'trauerschnaeper' | 'raupe' | 'apfelbluete' | 'alpenschneehuhn' | 'korallen-gesund' | 'korallen-gebleicht' | 'borkenkaefer' | 'fichten-tot' | 'honigbiene';
export type TaskFigure = { pics: readonly Pic[] };

interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  pics?: readonly Pic[];
}
const EFFECT: readonly Pair[] = [
  { pics: ['raupe', 'trauerschnaeper'], q: L('Der Frühling wird wärmer, die Raupen schlüpfen früher. Der Trauerschnäpper kommt aus Afrika wie bisher zurück. Was ist die Folge?', 'Spring is getting warmer, the caterpillars hatch earlier. The pied flycatcher returns from Africa as before. What is the result?'), right: L('Für die Küken fehlen Raupen.', 'The chicks lack caterpillars.'), wrong: [L('Die Küken brauchen kein Futter.', 'The chicks need no food.'), L('Es gibt mehr Raupen für jedes Küken.', 'There are more caterpillars for each chick.'), L('Die Raupen warten auf die Vögel.', 'The caterpillars wait for the birds.')], why: L('Der Zugvogel spürt in Afrika nicht, wie warm der Frühling bei uns ist.', 'In Africa the migratory bird cannot sense how warm our spring is.') },
  { pics: ['apfelbluete'], q: L('Warum kann ein sehr warmer März für Apfelbäume gefährlich sein?', 'Why can a very warm March be dangerous for apple trees?'), right: L('Die Blüten öffnen sich früh und können erfrieren.', 'The blossoms open early and may freeze.'), wrong: [L('Die Blüten verbrennen in der Sonne.', 'The blossoms burn in the sun.'), L('Die Bäume blühen erst im Herbst.', 'The trees do not bloom until autumn.'), L('Die Äpfel werden sofort reif.', 'The apples ripen at once.')], why: L('Nach warmen Tagen kann es im April noch Frostnächte geben.', 'After warm days there can still be frosty nights in April.') },
  { pics: ['alpenschneehuhn'], q: L('Wohin weicht das Alpenschneehuhn aus, wenn die Sommer wärmer werden?', 'Where does the rock ptarmigan move when summers get warmer?'), right: L('höher den Berg hinauf', 'higher up the mountain'), wrong: [L('hinunter ins Tal', 'down into the valley'), L('in den Fichtenwald', 'into the spruce forest'), L('an einen See im Flachland', 'to a lake in the lowlands')], why: L('Oben ist es kühler. Auf dem Gipfel endet der Ausweg aber.', 'It is cooler higher up. But at the summit there is no way further.') },
  { pics: ['borkenkaefer', 'fichten-tot'], q: L('Warum sterben nach heißen, trockenen Sommern viele Fichten?', 'Why do many spruces die after hot, dry summers?'), right: L('Borkenkäfer vermehren sich stark, den Bäumen fehlt Harz.', 'Bark beetles multiply and the trees lack resin.'), wrong: [L('Die Fichten werden zu groß.', 'The spruces grow too tall.'), L('Borkenkäfer mögen nur nasse Bäume.', 'Bark beetles only like wet trees.'), L('Es gibt dann zu viele Vögel.', 'There are too many birds then.')], why: L('Wärme erlaubt mehr Generationen, Trockenheit schwächt die Abwehr.', 'Warmth allows more generations, drought weakens the defence.') },
];
const REEFS: readonly Pair[] = [
  { pics: ['korallen-gebleicht'], q: L('Warum werden Korallen bei einer Bleiche weiß?', 'Why do corals turn white during bleaching?'), right: L('Sie verlieren ihre Algen.', 'They lose their algae.'), wrong: [L('Salz lagert sich ab.', 'Salt settles on them.'), L('Sie bekommen einen neuen Panzer.', 'They grow a new shell.'), L('Die Sonne scheint zu schwach.', 'The sun is too weak.')], why: L('Ohne Algen scheint das weiße Kalkskelett durch das Gewebe.', 'Without algae the white skeleton shines through the tissue.') },
  { pics: ['korallen-gesund'], q: L('Was geben die Algen der Koralle?', 'What do the algae give the coral?'), right: L('Zucker aus der Fotosynthese', 'sugar from photosynthesis'), wrong: [L('Kalk für das Skelett', 'lime for the skeleton'), L('Schutz vor Fischen', 'protection from fish'), L('Salz aus dem Meer', 'salt from the sea')], why: L('Die Koralle bietet dafür einen geschützten Platz im Licht und Nährstoffe.', 'In return the coral offers a sheltered place in the light and nutrients.') },
  { pics: ['korallen-gebleicht'], q: L('Ist eine gebleichte Koralle tot?', 'Is a bleached coral dead?'), right: L('Nein, sie hungert und kann sich erholen.', 'No, it is starving and may recover.'), wrong: [L('Ja, immer.', 'Yes, always.'), L('Nein, sie ist gesünder als vorher.', 'No, it is healthier than before.'), L('Ja, aber sie wächst sofort nach.', 'Yes, but it grows back at once.')], why: L('Kühlt das Wasser bald ab, nimmt sie wieder Algen auf. Hält die Hitze an, stirbt sie.', 'If the water soon cools, it takes up algae again. If the heat lasts, it dies.') },
];
const LOSERS: readonly Pair[] = [
  { pics: ['alpenschneehuhn'], q: L('Welche Lebewesen trifft die Erwärmung besonders hart?', 'Which living things are hit especially hard by warming?'), right: L('solche, die nicht ausweichen können', 'those that cannot move away'), wrong: [L('solche, die Wärme lieben', 'those that love warmth'), L('solche, die überall leben', 'those that live everywhere'), L('nur sehr große Tiere', 'only very large animals')], why: L('Auf Gipfeln, Inseln oder am Riff fehlt ein kühlerer Ort in der Nähe.', 'On summits, islands or reefs there is no cooler place nearby.') },
  { pics: ['borkenkaefer'], q: L('Welches Tier hat durch wärmere Sommer in Fichtenwäldern Vorteile?', 'Which animal benefits from warmer summers in spruce forests?'), right: L('der Borkenkäfer', 'the bark beetle'), wrong: [L('das Alpenschneehuhn', 'the rock ptarmigan'), L('der Trauerschnäpper', 'the pied flycatcher'), L('die Steinkoralle', 'the stony coral')], why: L('Er schafft in warmen Jahren eine Generation mehr.', 'In warm years it completes one more generation.') },
  { pics: ['trauerschnaeper'], q: L('Warum trifft ein früher Frühling Zugvögel aus Afrika stärker als Vögel, die hier überwintern?', 'Why does an early spring hit migratory birds from Africa harder than birds that stay all winter?'), right: L('Sie merken erst spät, dass es hier warm ist.', 'They notice only late that it is warm here.'), wrong: [L('Sie fressen keine Insekten.', 'They eat no insects.'), L('Sie brüten nicht bei uns.', 'They do not breed here.'), L('Sie brauchen Schnee.', 'They need snow.')], why: L('Ihr Abflug richtet sich vor allem nach der Tageslänge, nicht nach unserem Wetter.', 'Their departure depends mainly on day length, not on our weather.') },
];
const REASON: readonly Pair[] = [
  { pics: ['alpenschneehuhn'], q: L('Die Grenze des Lebensraums rückt auf einem Berg gleichmäßig nach oben. Warum schrumpft die Fläche anfangs besonders schnell?', 'The limit of the habitat moves up a mountain at a steady rate. Why does the area shrink especially fast at first?'), right: L('Unten ist der Berg am breitesten.', 'The mountain is widest lower down.'), wrong: [L('Oben liegt immer Schnee.', 'There is always snow at the top.'), L('Der Berg wird kleiner.', 'The mountain gets smaller.'), L('Die Vögel werden größer.', 'The birds get bigger.')], why: L('Die Fläche hängt vom Quadrat des Abstands zum Gipfel ab.', 'The area depends on the square of the distance to the summit.') },
  { pics: ['raupe', 'trauerschnaeper'], q: L('In einer Studie kamen die Raupen 16 Tage früher, die Vögel brüteten 10 Tage früher. Was lässt sich folgern?', 'In one study the caterpillars came 16 days earlier, the birds bred 10 days earlier. What can be concluded?'), right: L('Die Vögel passen sich an, aber nicht schnell genug.', 'The birds adjust, but not fast enough.'), wrong: [L('Die Vögel reagieren gar nicht.', 'The birds do not react at all.'), L('Die Vögel brüten jetzt zu früh.', 'The birds now breed too early.'), L('Raupen und Vögel passen besser zusammen.', 'Caterpillars and birds match better.')], why: L('Es bleibt ein Abstand von 16 − 10 = 6 Tagen.', 'A gap of 16 − 10 = 6 days remains.') },
  { pics: ['korallen-gesund', 'korallen-gebleicht'], q: L('Zwei Wochen bei +2 °C belasten ein Riff so stark wie …', 'Two weeks at +2 °C strain a reef as much as …'), right: L('vier Wochen bei +1 °C', 'four weeks at +1 °C'), wrong: [L('zwei Wochen bei +1 °C', 'two weeks at +1 °C'), L('eine Woche bei +1 °C', 'one week at +1 °C'), L('zehn Wochen bei +0,5 °C', 'ten weeks at +0.5 °C')], why: L('Beides sind 4 Gradwochen. Unter +1 °C wird nicht gezählt.', 'Both are 4 degree weeks. Below +1 °C nothing is counted.') },
  { pics: ['fichten-tot'], q: L('Warum pflanzen Forstleute heute oft Mischwälder statt reiner Fichtenwälder?', 'Why do foresters today often plant mixed forests instead of pure spruce forests?'), right: L('Fällt eine Baumart aus, bleiben andere stehen.', 'If one tree species fails, others remain.'), wrong: [L('Mischwälder brauchen kein Wasser.', 'Mixed forests need no water.'), L('Borkenkäfer fressen dann Laub.', 'Bark beetles then eat leaves.'), L('Fichten wachsen nur allein.', 'Spruces only grow alone.')], why: L('Der Buchdrucker befällt vor allem Fichten. In Mischwäldern findet er weniger davon.', 'The spruce bark beetle mainly attacks spruces. In mixed forests it finds fewer of them.') },
];
const TRUE = [
  L('Lebewesen reagieren verschieden schnell auf Wärme.', 'Living things respond to warmth at different speeds.'),
  L('Korallen sind Tiere und leben mit Algen zusammen.', 'Corals are animals and live together with algae.'),
  L('Manche Arten profitieren von der Erwärmung.', 'Some species benefit from warming.'),
  L('Weniger Erwärmung bedeutet weniger betroffene Arten.', 'Less warming means fewer affected species.'),
] as const;
const FALSE = [
  L('Alle Arten wandern gleich schnell in kühlere Gebiete.', 'All species move to cooler areas at the same speed.'),
  L('Ein einzelner kalter Winter widerlegt den Klimawandel.', 'A single cold winter disproves climate change.'),
  L('Wärme ist für alle Pflanzen und Tiere gut.', 'Warmth is good for all plants and animals.'),
  L('Gebleichte Korallen sind nur schmutzig.', 'Bleached corals are just dirty.'),
  L('Tiere ändern ihren Körperbau innerhalb weniger Tage.', 'Animals change their body structure within a few days.'),
] as const;

/** Tage einer Borkenkäfer-Generation bei gleich bleibender Temperatur */
export const broodDays = (t: number): number => Math.round(BROOD / (t - BROOD_BASE));

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.pics ? { pics: p.pics } : undefined);
  };
  switch (kind) {
    case 'folge':
      return ask(EFFECT);
    case 'riff':
      return ask(REEFS);
    case 'verlierer':
      return ask(LOSERS);
    case 'begruenden':
      return ask(REASON);
    case 'aussage':
      return choice(L('Welche Aussage stimmt?', 'Which statement is true?'), TRUE[round % TRUE.length]!, mix(r, FALSE).slice(0, 3), L('Die anderen Aussagen sind verbreitete Irrtümer.', 'The other statements are common mistakes.'));
    case 'abstand': {
      const a = pick(r, [12, 14, 16, 18, 20]);
      const b = pick(r, [3, 5, 7, 9]);
      return numeric(L(`Früher fielen der Gipfel der Raupen und der Hunger der Küken auf denselben Tag. Jetzt kommen die Raupen ${a} Tage früher, die Küken ${b} Tage früher. Wie viele Tage liegen dazwischen?`, `The caterpillar peak and the hunger of the chicks used to fall on the same day. Now the caterpillars come ${a} days earlier, the chicks ${b} days earlier. How many days lie between them?`), a - b, 0.01, '', L(`${a} − ${b} = ${a - b} Tage`, `${a} − ${b} = ${a - b} days`), { a, b }, { pics: ['raupe', 'trauerschnaeper'] });
    }
    case 'hoehe': {
      const k = pick(r, [2, 3, 4, 5]);
      const t = k * LAPSE;
      return numeric(L(`Am Berg wird es je 100 m Höhe um 0,6 °C kühler. Die Sommer werden um ${num(t, 'de')} °C wärmer. Um wie viele Meter rückt die Grenze eines Lebensraums nach oben?`, `On a mountain it gets 0.6 °C cooler for every 100 m of height. Summers become ${num(t, 'en')} °C warmer. By how many metres does the limit of a habitat move up?`), k * 100, 0.5, 'm', L(`${num(t, 'de')} : 0,6 = ${k}, ${k} · 100 m = ${k * 100} m`, `${num(t, 'en')} ÷ 0.6 = ${k}, ${k} × 100 m = ${k * 100} m`), { t }, { pics: ['alpenschneehuhn'] });
    }
    case 'gradwochen': {
      const a = pick(r, [1, 1.5, 2]);
      const w1 = pick(r, [2, 3, 4]);
      const w2 = pick(r, [2, 3]);
      const x = heatWeeks(a, w1) + heatWeeks(1, w2);
      const say = (l: 'de' | 'en') => (x >= 8 ? (l === 'de' ? 'Empfindliche Korallen sterben.' : 'Sensitive corals die.') : x >= 4 ? (l === 'de' ? 'Das Riff bleicht.' : 'The reef bleaches.') : l === 'de' ? 'Das Riff steht unter Stress.' : 'The reef is under stress.');
      return numeric(L(`Ein Riff ist ${w1} Wochen lang ${num(a, 'de')} °C zu warm, danach ${w2} Wochen lang 1 °C zu warm. Wie viele Gradwochen sind das zusammen?`, `A reef is ${num(a, 'en')} °C too warm for ${w1} weeks, then 1 °C too warm for ${w2} weeks. How many degree weeks is that in total?`), x, 0.01, '', L(`${w1} · ${num(a, 'de')} + ${w2} · 1 = ${num(x, 'de')}. ${say('de')}`, `${w1} × ${num(a, 'en')} + ${w2} × 1 = ${num(x, 'en')}. ${say('en')}`), { a, w1, w2 }, { pics: ['korallen-gebleicht'] });
    }
    case 'generation': {
      const t = pick(r, [16.3, 18.3, 20.3, 22.3]);
      const k = num(t - BROOD_BASE, 'de');
      const d = broodDays(t);
      return numeric(L(`Eine Generation Borkenkäfer braucht 557 Gradtage über 8,3 °C. Wie viele Tage dauert sie bei gleichmäßig ${num(t, 'de')} °C? Runde auf ganze Tage.`, `One generation of bark beetles needs 557 degree days above 8.3 °C. How many days does it take at a steady ${num(t, 'en')} °C? Round to whole days.`), d, 0.6, '', L(`${num(t, 'de')} − 8,3 = ${k}, 557 : ${k} ≈ ${d} Tage`, `${num(t, 'en')} − 8.3 = ${k}, 557 ÷ ${k} ≈ ${d} days`), { t }, { pics: ['borkenkaefer'] });
    }
    case 'flaeche': {
      const top = pick(r, [3000, 3500]);
      const [old, now] = top === 3000 ? [2000, pick(r, [2200, 2400, 2500])] : [2500, pick(r, [2700, 2900, 3000])];
      const q = (top - now) / (top - old);
      const p = 100 * q * q;
      return numeric(L(`Ein kegelförmiger Berg ist ${top} m hoch. Der Lebensraum begann früher bei ${old} m, jetzt bei ${now} m. Wie viel Prozent der Fläche bleiben? Die Fläche wächst mit dem Quadrat des Abstands zum Gipfel.`, `A cone-shaped mountain is ${top} m high. The habitat used to start at ${old} m, now at ${now} m. What percentage of the area remains? The area grows with the square of the distance to the summit.`), p, 0.6, '%', L(`${top - now} : ${top - old} = ${num(q, 'de')}, ${num(q, 'de')}² = ${num(q * q, 'de', 2)} = ${num(p, 'de')} %`, `${top - now} ÷ ${top - old} = ${num(q, 'en')}, ${num(q, 'en')}² = ${num(q * q, 'en', 2)} = ${num(p, 'en')} %`), { top, old, now }, { pics: ['alpenschneehuhn'] });
    }
    case 'arten': {
      const k = KINDS_OF_LIFE[round % 3]!;
      const lv = LEVELS[Math.floor(round / 3 + r() * 3) % 3]!;
      const total = pick(r, [500, 2000, 4000, 10000]);
      const s = LOSS[lv][k];
      const x = (total * s) / 100;
      return numeric(L(`${LEVEL_NAMES[lv].de}: ${s} % der Arten verlieren mehr als die Hälfte ihres Gebiets (${LIFE_NAMES[k].de}). Wie viele sind das bei ${total} Arten?`, `${LEVEL_NAMES[lv].en}: ${s}% of species lose more than half of their range (${LIFE_NAMES[k].en.toLowerCase()}). How many is that out of ${total} species?`), x, 0.5, '', L(`${total} · ${num(s / 100, 'de', 2)} = ${x}`, `${total} × ${num(s / 100, 'en', 2)} = ${x}`), { s, total }, { pics: [k === 'insekten' ? 'honigbiene' : k === 'pflanzen' ? 'apfelbluete' : 'trauerschnaeper'] });
    }
    case 'deuten': {
      const y = pick(r, [20, 30, 40]);
      const per = pick(r, [20, 30, 40, 50]);
      const m = (per * y) / 10;
      return numeric(L(`Die mittlere Höhe einer Vogelart stieg in ${y} Jahren um ${m} m. Wie viele Meter sind das in zehn Jahren?`, `The mean height of a bird species rose by ${m} m in ${y} years. How many metres is that in ten years?`), per, 0.05, 'm', L(`${m} m : ${y} · 10 = ${per} m`, `${m} m ÷ ${y} × 10 = ${per} m`), { m, y }, { pics: ['alpenschneehuhn'] });
    }
  }
});
