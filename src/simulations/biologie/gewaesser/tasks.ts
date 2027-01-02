/** Übungsaufgaben „Bach und See“: sechs Arten je Niveau. */
import { L, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { ANIMALS, CLASSES, classOf, NEED, SAPROBIC } from './model';
import { ANIMAL_NAMES, DWELLERS, HABITATS } from './names';

export type TaskKind = 'zeiger' | 'klasse' | 'eis' | 'algen' | 'lebensraum' | 'fisch' | 'index' | 'schichtung' | 'kette' | 'reinigung' | 'salz' | 'irrtum';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['zeiger', 'lebensraum', 'eis', 'algen', 'klasse', 'fisch'],
  erhoeht: ['index', 'schichtung', 'kette', 'salz', 'reinigung', 'irrtum'],
};
export type TaskFigure = { pics: readonly string[] };
interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  pics?: readonly string[];
}
const ICE: readonly Pair[] = [
  { pics: ['hecht'], q: L('Ein tiefer See ist im Winter zugefroren. Wo überlebt der Hecht?', 'A deep lake is frozen over in winter. Where does the pike survive?'), right: L('unten im etwa 4 °C kalten Wasser', 'at the bottom in water of about 4 °C'), wrong: [L('im Eis', 'in the ice'), L('unten im Wasser mit −5 °C', 'at the bottom in water of −5 °C'), L('er verlässt den See', 'it leaves the lake')], why: L('Wasser mit 4 °C ist am dichtesten. Es sinkt nach unten, das Eis schwimmt oben.', 'Water at 4 °C is densest. It sinks to the bottom, the ice floats on top.') },
  { q: L('Bei welcher Temperatur ist Süßwasser am dichtesten?', 'At which temperature is fresh water densest?'), right: L('bei etwa 4 °C', 'at about 4 °C'), wrong: [L('bei 0 °C', 'at 0 °C'), L('bei 20 °C', 'at 20 °C'), L('bei 100 °C', 'at 100 °C')], why: L('Darum liegt im Winter und im Sommer das etwa 4 °C kalte Wasser unten.', 'That is why water of about 4 °C lies at the bottom in winter and in summer.') },
  { q: L('Warum friert ein See von oben zu?', 'Why does a lake freeze from the top?'), right: L('Eis und sehr kaltes Wasser sind leichter als Wasser mit 4 °C.', 'Ice and very cold water are lighter than water at 4 °C.'), wrong: [L('Unten scheint die Sonne.', 'The sun shines at the bottom.'), L('Eis ist schwerer als Wasser.', 'Ice is heavier than water.'), L('Die Fische wärmen das Wasser.', 'The fish warm the water.')], why: L('Das leichtere Wasser bleibt oben und gefriert dort. Die Eisdecke hält den Wind ab.', 'The lighter water stays on top and freezes there. The ice cover keeps the wind away.') },
];
const ALGAE: readonly Pair[] = [
  { pics: ['algenbluete'], q: L('Ein See ist im Sommer so grün. Was ist meist die Ursache?', 'A lake is as green as this in summer. What is usually the cause?'), right: L('zu viele Nährstoffe wie Phosphat', 'too many nutrients such as phosphate'), wrong: [L('zu viele Fische', 'too many fish'), L('zu wenig Licht', 'too little light'), L('zu viel Salz', 'too much salt')], why: L('Dünger und Abwasser bringen Nährstoffe in den See. Algen wachsen dann stark.', 'Fertiliser and waste water bring nutrients into the lake. Algae then grow strongly.') },
  { pics: ['secchi-scheibe'], q: L('Die Scheibe verschwindet im See schon bei 1 m. Was zeigt das?', 'The disc vanishes at only 1 m in a lake. What does this show?'), right: L('Das Wasser ist trüb, oft durch viele Algen.', 'The water is murky, often because of many algae.'), wrong: [L('Das Wasser ist besonders sauber.', 'The water is especially clean.'), L('Der See ist nur 1 m tief.', 'The lake is only 1 m deep.'), L('Die Scheibe ist zu schwer.', 'The disc is too heavy.')], why: L('Je mehr Algen im Wasser schweben, desto weniger tief reicht die Sicht.', 'The more algae float in the water, the less far you can see down.') },
  { pics: ['wasserlinsen'], q: L('Wasserlinsen bedecken einen Teich ganz. Was fehlt den Pflanzen darunter?', 'Duckweed covers a pond completely. What do the plants below lack?'), right: L('Licht', 'light'), wrong: [L('Wasser', 'water'), L('Schlamm', 'mud'), L('Wärme im Sommer', 'warmth in summer')], why: L('Ohne Licht betreiben sie keine Fotosynthese und geben keinen Sauerstoff ab.', 'Without light they do not photosynthesise and give off no oxygen.') },
];
const LAYERS: readonly Pair[] = [
  { q: L('Warum mischt der Wind den See im Hochsommer nicht bis zum Grund?', 'Why does the wind not mix the lake down to the bottom in midsummer?'), right: L('Warmes Wasser ist leichter und bleibt über dem kalten.', 'Warm water is lighter and stays above the cold water.'), wrong: [L('Im Sommer gibt es keinen Wind.', 'There is no wind in summer.'), L('Kaltes Wasser ist fest.', 'Cold water is solid.'), L('Die Fische halten das Wasser fest.', 'The fish hold the water in place.')], why: L('Der Unterschied der Dichte ist groß. Der Wind hat nicht genug Kraft, um beides zu mischen.', 'The difference in density is large. The wind is not strong enough to mix both.') },
  { q: L('Wann bekommt der Seegrund neuen Sauerstoff von oben?', 'When does the lake bottom get new oxygen from above?'), right: L('im Frühling und im Herbst, wenn sich alles mischt', 'in spring and autumn, when everything mixes'), wrong: [L('nur im Hochsommer', 'only in midsummer'), L('unter der Eisdecke', 'under the ice cover'), L('nie', 'never')], why: L('Dann ist das Wasser überall fast gleich warm und gleich dicht.', 'Then the water has almost the same temperature and density everywhere.') },
  { q: L('In 15 m Tiefe misst du im August 5 °C und 4,5 mg/L Sauerstoff. Oben sind es 21 °C und 8,9 mg/L. Warum ist unten weniger Sauerstoff?', 'At a depth of 15 m you measure 5 °C and 4.5 mg/L oxygen in August. At the top it is 21 °C and 8.9 mg/L. Why is there less oxygen below?'), right: L('Er wird unten verbraucht und nicht nachgeliefert.', 'It is used up below and not replaced.'), wrong: [L('Kaltes Wasser kann keinen Sauerstoff lösen.', 'Cold water cannot dissolve oxygen.'), L('Sauerstoff steigt immer nach oben.', 'Oxygen always rises to the top.'), L('Unten ist das Wasser salzig.', 'The water is salty below.')], why: L('Kaltes Wasser könnte sogar mehr Sauerstoff lösen. Aber die Schichtung schneidet den Nachschub ab.', 'Cold water could even dissolve more oxygen. But the layering cuts off the supply.') },
];
const CHAIN: readonly Pair[] = [
  { pics: ['algenbluete'], q: L('Was ist die richtige Reihenfolge?', 'What is the right order?'), right: L('Nährstoffe → viele Algen → Abbau → Sauerstoff fehlt', 'nutrients → many algae → decay → oxygen missing'), wrong: [L('Sauerstoff fehlt → Nährstoffe → Abbau → viele Algen', 'oxygen missing → nutrients → decay → many algae'), L('Abbau → viele Algen → Sauerstoff fehlt → Nährstoffe', 'decay → many algae → oxygen missing → nutrients'), L('viele Algen → Nährstoffe → Sauerstoff fehlt → Abbau', 'many algae → nutrients → oxygen missing → decay')], why: L('Tote Algen sinken. Bakterien bauen sie am Grund ab und verbrauchen dabei Sauerstoff.', 'Dead algae sink. Bacteria decompose them at the bottom and use up oxygen.') },
  { pics: ['algenbluete'], q: L('Algen geben am Tag Sauerstoff ab. Warum fehlt er nach einer Algenblüte trotzdem am Grund?', 'Algae give off oxygen by day. Why is it still missing at the bottom after an algal bloom?'), right: L('Der Abbau toter Algen verbraucht ihn dort.', 'The decay of dead algae uses it up there.'), wrong: [L('Algen geben nur nachts Sauerstoff ab.', 'Algae only give off oxygen at night.'), L('Die Fische fressen den Sauerstoff.', 'The fish eat the oxygen.'), L('Sauerstoff löst sich nicht in Wasser.', 'Oxygen does not dissolve in water.')], why: L('Der Sauerstoff entsteht oben im Licht. Unten ist es dunkel, und die Schichtung verhindert das Mischen.', 'The oxygen is formed at the top in the light. It is dark below and the layering prevents mixing.') },
  { pics: ['schilf'], q: L('Was schützt einen See am besten vor Algenblüten?', 'What protects a lake best from algal blooms?'), right: L('weniger Dünger und Abwasser im Zufluss', 'less fertiliser and waste water in the inflow'), wrong: [L('Fische füttern', 'feeding the fish'), L('mehr Dünger am Ufer', 'more fertiliser on the shore'), L('Schilf am Ufer entfernen', 'removing the reeds on the shore')], why: L('Ohne zusätzliche Nährstoffe wachsen weniger Algen. Schilf nimmt selbst Nährstoffe auf.', 'Without extra nutrients fewer algae grow. Reeds take up nutrients themselves.') },
];
const CLEAN: readonly Pair[] = [
  { q: L('Abwasser fließt in einen Fluss. Warum ist der Sauerstoff nicht direkt am Rohr am niedrigsten, sondern weiter unten?', 'Waste water flows into a river. Why is oxygen lowest not right at the pipe but further downstream?'), right: L('Die Bakterien brauchen Zeit für den Abbau.', 'The bacteria need time to break it down.'), wrong: [L('Das Rohr gibt Sauerstoff ab.', 'The pipe gives off oxygen.'), L('Weiter unten ist der Fluss immer tiefer.', 'The river is always deeper downstream.'), L('Fische schwimmen zum Rohr.', 'Fish swim to the pipe.')], why: L('Der Abbau läuft über Tage. Erst später kommt mehr Sauerstoff aus der Luft, als verbraucht wird.', 'Breakdown takes days. Only later does more oxygen enter from the air than is used.') },
  { q: L('Wodurch steigt der Sauerstoff im Fluss weiter unten wieder an?', 'Why does oxygen in the river rise again further downstream?'), right: L('Neuer Sauerstoff löst sich aus der Luft.', 'New oxygen dissolves from the air.'), wrong: [L('Das Abwasser enthält viel davon.', 'The waste water contains a lot of it.'), L('Die Bakterien stellen ihn her.', 'The bacteria produce it.'), L('Das Wasser wird wärmer.', 'The water gets warmer.')], why: L('Dazu kommt Sauerstoff aus der Fotosynthese von Wasserpflanzen. Es ist immer weniger Abwasser abzubauen.', 'Oxygen from the photosynthesis of water plants is added. There is less and less waste water to break down.') },
  { pics: ['schlammroehrenwurm'], q: L('Unterhalb eines Abflusses findest du fast nur diese Würmer. Was folgt daraus?', 'Below an outflow you find almost only these worms. What follows from that?'), right: L('Das Wasser ist stark belastet und arm an Sauerstoff.', 'The water is heavily polluted and poor in oxygen.'), wrong: [L('Das Wasser ist sehr sauber.', 'The water is very clean.'), L('Das Wasser ist salzig.', 'The water is salty.'), L('Hier gibt es viele Forellen.', 'There are many trout here.')], why: L('Schlammröhrenwürmer kommen mit wenig Sauerstoff aus. Ihr roter Blutfarbstoff bindet ihn gut.', 'Sludge worms manage with little oxygen. Their red blood pigment binds it well.') },
];
const MYTHS: readonly Pair[] = [
  { pics: ['zuckmueckenlarve'], q: L('„Das Wasser ist klar, also ist es sauber.“ Was stimmt?', '“The water is clear, so it is clean.” What is true?'), right: L('Gelöste Stoffe sieht man nicht, die Tiere zeigen sie an.', 'Dissolved substances are invisible, the animals reveal them.'), wrong: [L('Klares Wasser ist immer Trinkwasser.', 'Clear water is always drinking water.'), L('Tiere leben nur in trübem Wasser.', 'Animals only live in murky water.'), L('Man erkennt es am Geräusch.', 'You can tell by the sound.')], why: L('Zeigertiere leben Monate im Bach. Sie zeigen, wie das Wasser über längere Zeit war.', 'Indicator animals live in the stream for months. They show what the water was like over a longer time.') },
  { q: L('„Ein Fluss reinigt sich immer von selbst.“ Was stimmt?', '“A river always cleans itself.” What is true?'), right: L('Nur bis zu einer Grenze, sonst fehlt Sauerstoff.', 'Only up to a limit, otherwise oxygen runs out.'), wrong: [L('Ja, auch bei beliebig viel Abwasser.', 'Yes, even with any amount of waste water.'), L('Nein, ein Fluss baut nie etwas ab.', 'No, a river never breaks anything down.'), L('Ja, weil Wasser alles auflöst.', 'Yes, because water dissolves everything.')], why: L('Schwermetalle und manche Arzneistoffe bauen Bakterien außerdem kaum ab. Darum braucht es Kläranlagen.', 'Bacteria also hardly break down heavy metals and some medicines. That is why sewage plants are needed.') },
  { pics: ['steinfliegenlarve'], q: L('„Insektenlarven im Bach sind ein Zeichen für Schmutz.“ Was stimmt?', '“Insect larvae in a stream are a sign of dirt.” What is true?'), right: L('Steinfliegenlarven zeigen sauberes Wasser an.', 'Stonefly larvae indicate clean water.'), wrong: [L('Alle Larven leben nur im Schlamm.', 'All larvae live only in mud.'), L('Im sauberen Bach lebt nichts.', 'Nothing lives in a clean stream.'), L('Larven machen das Wasser schmutzig.', 'Larvae make the water dirty.')], why: L('Sie brauchen kühles Wasser mit viel Sauerstoff. Andere Larven ertragen Belastung.', 'They need cool water with plenty of oxygen. Other larvae tolerate pollution.') },
];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.pics ? { pics: p.pics } : undefined);
  };
  switch (kind) {
    case 'eis':
      return ask(ICE);
    case 'algen':
      return ask(ALGAE);
    case 'schichtung':
      return ask(LAYERS);
    case 'kette':
      return ask(CHAIN);
    case 'reinigung':
      return ask(CLEAN);
    case 'irrtum':
      return ask(MYTHS);
    case 'zeiger': {
      const clean = r() < 0.5;
      const right = pick(r, clean ? [0, 1] : [4, 5]);
      const rest = clean ? [3, 4, 5] : [0, 1, 2];
      const names = (i: number) => ANIMAL_NAMES[i]!;
      const q = clean ? L('Du findest viele von einem dieser Tiere. Welches zeigt sehr sauberes Wasser an?', 'You find many of one of these animals. Which indicates very clean water?') : L('Du findest viele von einem dieser Tiere. Welches zeigt stark belastetes Wasser an?', 'You find many of one of these animals. Which indicates heavily polluted water?');
      const s = [num(SAPROBIC[right]!, 'de'), num(SAPROBIC[right]!, 'en')];
      return choice(q, names(right), rest.map(names), L(`Sein Zeigerwert ist ${s[0]}. Die Skala geht von 1 (sehr sauber) bis 4 (sehr stark belastet).`, `Its indicator value is ${s[1]}. The scale runs from 1 (very clean) to 4 (very heavily polluted).`), { right }, { pics: [right, ...rest].sort().map((i) => ANIMALS[i]!) });
    }
    case 'lebensraum': {
      const d = pick(r, DWELLERS);
      const where: Record<string, BiText> = { b: L('im Bach', 'in a stream'), s: L('im See oder Teich', 'in a lake or pond'), m: L('im Meer', 'in the sea') };
      const wrong = HABITATS.filter((h) => h.key !== d.group).map((h) => where[h.key]!);
      const why: Record<string, BiText> = { b: L('Im Bach strömt kühles Wasser mit viel Sauerstoff.', 'In a stream cool water with plenty of oxygen flows.'), s: L('Im See steht das Wasser fast still. Es ist süß und wird im Sommer oben warm.', 'In a lake the water is almost still. It is fresh and gets warm at the top in summer.'), m: L('Das Meer ist salzig. Diese Tiere kommen mit Süßwasser nicht zurecht.', 'The sea is salty. These animals cannot cope with fresh water.') };
      return choice(L(`${d.name.de}: ${d.clue.de} Wo ist der passende Lebensraum?`, `${d.name.en}: ${d.clue.en} Which habitat fits?`), where[d.group]!, [...wrong, L('im feuchten Waldboden', 'in damp forest soil')], why[d.group]!, { d: d.pic }, { pics: [d.pic] });
    }
    case 'klasse': {
      const s = pick(r, [1.3, 1.6, 2.1, 2.5, 3.0, 3.4, 3.7]);
      const c = classOf(s);
      const names = [0, 1, 2, 3, 4, 5, 6].filter((i) => i !== c).sort((x, y) => Math.abs(x - c) - Math.abs(y - c)).slice(0, 3);
      const q = (i: number) => L(`Klasse ${CLASSES[i]}`, `class ${CLASSES[i]}`);
      return choice(L(`Der Güteindex ist ${num(s, 'de')}. Grenzen: 1,5 · 1,8 · 2,3 · 2,7 · 3,2 · 3,5. Welche Güteklasse (I bis IV in sieben Stufen) ist das?`, `The quality index is ${num(s, 'en')}. Limits: 1.5 · 1.8 · 2.3 · 2.7 · 3.2 · 3.5. Which quality class (I to IV in seven steps) is this?`), q(c), names.map(q), L('Die Stufen heißen I, I–II, II, II–III, III, III–IV und IV. Zähle, wie viele Grenzen der Index überschreitet.', 'The steps are I, I–II, II, II–III, III, III–IV and IV. Count how many limits the index exceeds.'), { s });
    }
    case 'fisch': {
      const o = pick(r, [1, 3, 7]);
      const list = [L('Forelle und Karpfen', 'trout and carp'), L('nur der Karpfen', 'only the carp'), L('keiner von beiden', 'neither of them'), L('nur die Forelle', 'only the trout')];
      const right = o >= NEED.forelle ? 0 : o >= NEED.karpfen ? 1 : 2;
      return choice(L(`Forellen brauchen mindestens 4 mg Sauerstoff je Liter, Karpfen mindestens 2 mg. Du misst ${o} mg je Liter. Wer kann hier leben?`, `Trout need at least 4 mg of oxygen per litre, carp at least 2 mg. You measure ${o} mg per litre. Who can live here?`), list[right]!, list.filter((_, i) => i !== right), L(`Vergleiche ${o} mit 4 und mit 2. Bei warmem Wasser brauchen Fische noch mehr.`, `Compare ${o} with 4 and with 2. In warm water fish need even more.`), { o }, { pics: ['forelle', 'karpfen'] });
    }
    case 'index': {
      const a = pick(r, [0, 1, 2]);
      const b = pick(r, [3, 4, 5]);
      const na = pick(r, [1, 2, 3, 4]);
      const nb = pick(r, [1, 2, 4, 6].filter((x) => x !== na));
      const [sa, sb] = [SAPROBIC[a]!, SAPROBIC[b]!];
      const x = (na * sa + nb * sb) / (na + nb);
      const eq = Math.abs(x * 100 - Math.round(x * 100)) < 1e-6 ? '=' : '≈';
      const n = (y: number, lang: 'de' | 'en') => num(y, lang, 2);
      return numeric(
        L(`Im Kescher sind ${na}-mal Tier A (Zeigerwert ${n(sa, 'de')}) und ${nb}-mal Tier B (Zeigerwert ${n(sb, 'de')}). Wie groß ist der Güteindex? Runde auf zwei Stellen.`, `The net holds ${na} of animal A (value ${n(sa, 'en')}) and ${nb} of animal B (value ${n(sb, 'en')}). What is the quality index? Round to two decimals.`),
        x,
        0.011,
        '',
        L(`(${na} · ${n(sa, 'de')} + ${nb} · ${n(sb, 'de')}) : ${na + nb} ${eq} ${n(x, 'de')}`, `(${na} × ${n(sa, 'en')} + ${nb} × ${n(sb, 'en')}) ÷ ${na + nb} ${eq} ${n(x, 'en')}`),
        { a, b, na, nb },
        { pics: [ANIMALS[a]!, ANIMALS[b]!] },
      );
    }
    case 'salz': {
      const s = pick(r, [10, 20, 35]);
      const m = pick(r, [2, 3, 5, 8]);
      const where = s === 35 ? L('Meerwasser', 'sea water') : L('Wasser aus der Ostsee', 'water from the Baltic Sea');
      return numeric(L(`1 kg ${where.de} enthält hier ${s} g Salz. Wie viel Gramm Salz sind in ${m} kg?`, `1 kg of ${where.en} contains ${s} g of salt here. How many grams of salt are in ${m} kg?`), s * m, 0.1, 'g', L(`${m} · ${s} g = ${s * m} g`, `${m} × ${s} g = ${s * m} g`), { s, m }, { pics: [s === 35 ? 'seestern' : 'miesmuschel'] });
    }
  }
});
