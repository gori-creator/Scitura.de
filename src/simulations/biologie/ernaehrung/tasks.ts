/** Übungsaufgaben „Ernährung und Energiebedarf“: sieben Arten je Niveau. */
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { CUBE, DOING, FOOD, KJ_PER_KCAL, kjOf, METHOD, NUTRIENT, NUTRIENTS, PACK, scale, type Doing, type FoodId, type Nutrients } from './model';

export type TaskKind = 'aufgabe' | 'energie' | 'quelle' | 'portion' | 'wuerfel' | 'haltbar' | 'mahlzeit' | 'brennwert' | 'umrechnen' | 'stunde' | 'anteil' | 'keime' | 'leicht' | 'deutung';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['aufgabe', 'energie', 'quelle', 'portion', 'wuerfel', 'haltbar', 'mahlzeit'],
  erhoeht: ['brennwert', 'umrechnen', 'stunde', 'anteil', 'keime', 'leicht', 'deutung'],
};
/** Bild zur Aufgabe: Lebensmittel, die Cola oder der Körper. Bei Auswahl-Fragen immer alle, damit nichts die Lösung verrät. */
export type TaskFigure = { pics: readonly (FoodId | 'cola' | 'koerper')[] };

interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  pic: FoodId | 'cola' | 'koerper';
}
const ENERGY: readonly Pair[] = [
  { pic: 'koerper', q: L('Welcher Stoff liefert dem Körper keine Energie?', 'Which substance supplies no energy to the body?'), right: L('Vitamine', 'vitamins'), wrong: [L('Fette', 'fats'), L('Kohlenhydrate', 'carbohydrates'), L('Eiweiße', 'proteins')], why: L('Vitamine sind wichtig, liefern aber keine Energie.', 'Vitamins are important, but they supply no energy.') },
  { pic: 'koerper', q: L('Welcher Nährstoff liefert je Gramm am meisten Energie?', 'Which nutrient supplies the most energy per gram?'), right: L('Fett', 'fat'), wrong: [L('Kohlenhydrate', 'carbohydrates'), L('Eiweiß', 'protein'), L('Ballaststoffe', 'fibre')], why: L('Fett liefert etwa 37 kJ je Gramm, Kohlenhydrate und Eiweiß etwa 17 kJ.', 'Fat supplies about 37 kJ per gram, carbohydrate and protein about 17 kJ.') },
  { pic: 'koerper', q: L('Was braucht der Körper, obwohl es keine Energie liefert?', 'What does the body need although it supplies no energy?'), right: L('Wasser', 'water'), wrong: [L('Traubenzucker', 'glucose'), L('Öl', 'oil'), L('Stärke', 'starch')], why: L('Wasser transportiert Stoffe und kühlt beim Schwitzen.', 'Water carries substances and cools through sweating.') },
];
const KEEP: readonly Pair[] = [
  { pic: 'haehnchen', q: L('Warum kommen Reste in den Kühlschrank?', 'Why do leftovers go into the fridge?'), right: L('Dort vermehren sich Keime viel langsamer.', 'Germs multiply much more slowly there.'), wrong: [L('Die Kälte tötet alle Keime.', 'The cold kills all germs.'), L('Im Kühlschrank gibt es keine Keime.', 'There are no germs in a fridge.'), L('Keime wachsen dort schneller.', 'Germs grow faster there.')], why: METHOD.kuehlen.text },
  { pic: 'tomate', q: L('Warum halten getrocknete Tomaten lange?', 'Why do dried tomatoes keep for a long time?'), right: L('Keime können sich ohne Wasser nicht vermehren.', 'Germs cannot multiply without water.'), wrong: [L('Beim Trocknen entsteht Gift gegen Keime.', 'Drying makes a poison against germs.'), L('Getrocknete Tomaten enthalten keine Nährstoffe.', 'Dried tomatoes contain no nutrients.'), L('Trockene Luft ist kalt wie ein Gefrierfach.', 'Dry air is as cold as a freezer.')], why: METHOD.trocknen.text },
  { pic: 'linsen', q: L('Was passiert mit den Keimen beim Einfrieren?', 'What happens to germs when food is frozen?'), right: L('Sie vermehren sich nicht, aber die meisten überleben.', 'They do not multiply, but most of them survive.'), wrong: [L('Sie sterben alle.', 'They all die.'), L('Sie vermehren sich doppelt so schnell.', 'They multiply twice as fast.'), L('Sie werden zu Vitaminen.', 'They turn into vitamins.')], why: METHOD.gefrieren.text },
  { pic: 'reis', q: L('Gekochter Reis steht den ganzen Nachmittag warm. Warum ist das ungünstig?', 'Cooked rice is left warm all afternoon. Why is that a problem?'), right: L('Keime können sich dann schnell vermehren.', 'Germs can then multiply quickly.'), wrong: [L('Die Stärke wird zu Fett.', 'The starch turns into fat.'), L('Warmer Reis zieht keine Keime an, nur kalter.', 'Warm rice attracts no germs, only cold rice does.'), L('Es verschwinden alle Mineralstoffe.', 'All minerals disappear.')], why: METHOD.warm.text },
];
const MEALS: readonly { items: readonly FoodId[]; miss: 'pflanze' | 'getreide' | 'eiweiss' | 'getraenk' }[] = [
  { items: ['nudeln', 'tofu', 'wasser'], miss: 'pflanze' },
  { items: ['linsen', 'tomate', 'wasser'], miss: 'getreide' },
  { items: ['kartoffel', 'brokkoli', 'wasser'], miss: 'eiweiss' },
  { items: ['vollkornbrot', 'kaese', 'apfel'], miss: 'getraenk' },
];
const GROUP_ANSWER = { pflanze: L('Gemüse oder Obst', 'vegetables or fruit'), getreide: L('Getreide oder Kartoffeln', 'grains or potatoes'), eiweiss: L('etwas Eiweißreiches', 'something rich in protein'), getraenk: L('ein Getränk', 'a drink') };
const THINK: readonly Pair[] = [
  { pic: 'koerper', q: L('Warum braucht der Körper auch im Schlaf Energie?', 'Why does the body need energy even during sleep?'), right: L('Herz, Atmung, Gehirn und Körperwärme arbeiten weiter.', 'Heart, breathing, brain and body heat keep working.'), wrong: [L('Im Schlaf wird keine Energie gebraucht.', 'No energy is needed during sleep.'), L('Nur die Träume brauchen Energie.', 'Only dreams need energy.'), L('Der Körper speichert dann nur Wasser.', 'The body only stores water then.')], why: L('Diesen Anteil nennt man Grundumsatz.', 'This share is called the basal metabolic rate.') },
  { pic: 'koerper', q: L('Was ist der Leistungsumsatz?', 'What is the activity energy expenditure?'), right: L('die Energie für Bewegung und andere Tätigkeiten über den Grundumsatz hinaus', 'the energy for movement and other activities beyond the basal rate'), wrong: [L('die Energie, die der Körper in Ruhe braucht', 'the energy the body needs at rest'), L('die Energie in 100 g Lebensmittel', 'the energy in 100 g of food'), L('die Energie, die Vitamine liefern', 'the energy supplied by vitamins')], why: L('Grundumsatz und Leistungsumsatz ergeben zusammen den Tagesumsatz.', 'Basal rate and activity energy add up to the daily energy use.') },
  { pic: 'cola', q: L('Auf einer Packung steht „light“. Was sagt das sicher aus?', 'A pack says “light”. What does this tell you for sure?'), right: L('Von etwas, zum Beispiel Fett oder Zucker, ist mindestens 30 % weniger drin als im Vergleichsprodukt.', 'It has at least 30 % less of something, such as fat or sugar, than the comparison product.'), wrong: [L('Es liefert keine Energie.', 'It supplies no energy.'), L('Es enthält keine Nährstoffe.', 'It contains no nutrients.'), L('Es hält länger als andere Lebensmittel.', 'It keeps longer than other food.')], why: L('Die Nährwerttabelle zeigt, wie viel Energie trotzdem drin ist.', 'The nutrition table shows how much energy it still contains.') },
];
const SOURCES: readonly { key: keyof Nutrients; foods: readonly FoodId[]; name: BiText }[] = [
  { key: 'eiweiss', foods: ['tofu', 'apfel', 'reis', 'tomate'], name: L('Eiweiß', 'protein') },
  { key: 'ballast', foods: ['vollkornbrot', 'joghurt', 'ei', 'reis'], name: L('Ballaststoffe', 'fibre') },
  { key: 'kh', foods: ['muesli', 'kaese', 'brokkoli', 'ei'], name: L('Kohlenhydrate', 'carbohydrate') },
  { key: 'fett', foods: ['nuesse', 'banane', 'kartoffel', 'linsen'], name: L('Fett', 'fat') },
];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, { pics: [p.pic] });
  };
  const dec = (x: number, lang: 'de' | 'en', d = 1) => num(x, lang, d);
  switch (kind) {
    case 'aufgabe': {
      const n = NUTRIENTS[(round * 3 + Math.floor(r() * 7)) % NUTRIENTS.length]!;
      const d = pick(r, NUTRIENT[n].duties.filter((x) => x.at !== 'darm' || n !== 'ballast'));
      const wrong = mix(r, NUTRIENTS.filter((x) => x !== n && !(n === 'wasser' && x === 'eiweiss'))).slice(0, 3);
      return choice(L(`Welcher Bestandteil der Nahrung passt? „${d.text.de}“`, `Which part of food fits? “${d.text.en}”`), NUTRIENT[n].name, wrong.map((x) => NUTRIENT[x].name), L(`${NUTRIENT[n].name.de}: ${d.text.de}`, `${NUTRIENT[n].name.en}: ${d.text.en}`), { n }, { pics: ['koerper'] });
    }
    case 'energie':
      return ask(ENERGY);
    case 'quelle': {
      const s = SOURCES[round % SOURCES.length]!;
      const [top, ...rest] = s.foods;
      const g = (f: FoodId) => FOOD[f].per100[s.key];
      return choice(L(`Welches Lebensmittel enthält je 100 g am meisten ${s.name.de}?`, `Which food contains the most ${s.name.en} per 100 g?`), FOOD[top!].name, rest.map((f) => FOOD[f].name), L(`${FOOD[top!].name.de}: etwa ${dec(g(top!), 'de')} g je 100 g (Richtwert).`, `${FOOD[top!].name.en}: about ${dec(g(top!), 'en')} g per 100 g (typical value).`), { k: s.key, f: top! }, { pics: mix(r, s.foods) });
    }
    case 'portion': {
      const p = pick(r, ['joghurt', 'muesli', 'riegel', 'cola', 'brot'] as const);
      const k = PACK[p];
      const u = k.liquid ? 'mL' : 'g';
      const m = pick(r, k.liquid ? [200, 250, 330, 500] : [30, 40, 60, 150, 200]);
      const s = (k.per100.zucker * m) / 100;
      return numeric(L(`${k.name.de}: 100 ${u} enthalten ${dec(k.per100.zucker, 'de')} g Zucker. Wie viel Gramm Zucker stecken in ${m} ${u}?`, `${k.name.en}: 100 ${u} contain ${dec(k.per100.zucker, 'en')} g of sugar. How many grams of sugar are in ${m} ${u}?`), s, 0.05, 'g', L(`${dec(k.per100.zucker, 'de')} g · ${m} : 100 = ${dec(s, 'de', 2)} g`, `${dec(k.per100.zucker, 'en')} g · ${m} ÷ 100 = ${dec(s, 'en', 2)} g`), { z: k.per100.zucker, m }, { pics: [p === 'riegel' ? 'schokoriegel' : p === 'brot' ? 'vollkornbrot' : p] });
    }
    case 'wuerfel': {
      const n = pick(r, [4, 5, 7, 9, 11, 12, 15]);
      const s = n * CUBE;
      return numeric(L(`Eine Portion enthält ${s} g Zucker. Ein Zuckerwürfel wiegt ${CUBE} g. Wie vielen Würfeln entspricht das?`, `A portion contains ${s} g of sugar. One sugar cube weighs ${CUBE} g. How many cubes is that?`), n, 0.05, '', L(`${s} g : ${CUBE} g = ${n}`, `${s} g ÷ ${CUBE} g = ${n}`), { s }, { pics: ['schokoriegel'] });
    }
    case 'haltbar':
      return ask(KEEP);
    case 'mahlzeit': {
      const m = MEALS[round % MEALS.length]!;
      const list = (l: 'de' | 'en') => m.items.map((f) => FOOD[f].short[l]).join(', ');
      const others = (Object.keys(GROUP_ANSWER) as (keyof typeof GROUP_ANSWER)[]).filter((x) => x !== m.miss);
      return choice(L(`Auf dem Tisch: ${list('de')}. Welche Gruppe würde die Mahlzeit abwechslungsreicher machen?`, `On the table: ${list('en')}. Which group would add variety to the meal?`), GROUP_ANSWER[m.miss], others.map((x) => GROUP_ANSWER[x]), L('Gemüse oder Obst, Getreide oder Kartoffeln, Eiweißreiches und ein Getränk ergänzen sich.', 'Vegetables or fruit, grains or potatoes, protein-rich food and a drink complement each other.'), { m: m.miss }, { pics: m.items });
    }
    case 'brennwert': {
      const f = pick(r, ['joghurt', 'linsen', 'reis', 'nudeln', 'apfel', 'kartoffel', 'tofu'] as const);
      const m = pick(r, [50, 100, 150]);
      const per = scale(FOOD[f].per100, m);
      const kh = Math.round(per.kh);
      const fett = Math.round(per.fett);
      const e = Math.round(per.eiweiss);
      const res = kjOf({ kh, zucker: 0, fett, eiweiss: e, ballast: 0 });
      return numeric(L(`Eine Portion ${f === 'kartoffel' ? 'Kartoffeln' : FOOD[f].short.de} enthält ${kh} g Kohlenhydrate, ${fett} g Fett und ${e} g Eiweiß. Je Gramm: 17 kJ, 37 kJ, 17 kJ. Wie viele kJ sind das?`, `A portion of ${f === 'kartoffel' ? 'potatoes' : f === 'apfel' ? 'apple' : FOOD[f].short.en} contains ${kh} g of carbohydrate, ${fett} g of fat and ${e} g of protein. Per gram: 17 kJ, 37 kJ, 17 kJ. How many kJ is that?`), res, 0.5, 'kJ', L(`${kh} · 17 + ${fett} · 37 + ${e} · 17 = ${res} kJ`, `${kh} · 17 + ${fett} · 37 + ${e} · 17 = ${res} kJ`), { kh, fett, e }, { pics: [f] });
    }
    case 'umrechnen': {
      const kcal = pick(r, [50, 80, 100, 120, 150, 200, 230]);
      const kj = kcal * KJ_PER_KCAL;
      return numeric(L(`Auf einer Packung stehen ${kcal} kcal. Wie viele kJ sind das? (1 kcal = 4,184 kJ)`, `A pack shows ${kcal} kcal. How many kJ is that? (1 kcal = 4.184 kJ)`), kj, 1, 'kJ', L(`${kcal} · 4,184 = ${dec(kj, 'de', 1)} kJ`, `${kcal} · 4.184 = ${dec(kj, 'en', 1)} kJ`), { kcal }, { pics: ['muesli'] });
    }
    case 'stunde': {
      const basal = pick(r, [50, 60, 70]);
      const d = pick(r, ['sitzen', 'gehen', 'rad', 'fussball'] as const) as Doing;
      const f = DOING[d].factor;
      const h = pick(r, [1, 2]);
      const res = basal * f * h;
      return numeric(L(`Eine Modellperson hat einen Grundumsatz von ${basal} kcal je Stunde. ${DOING[d].name.de} hat den Faktor ${dec(f, 'de')}. Wie viele kcal sind das in ${h} h?`, `A model person has a basal rate of ${basal} kcal per hour. ${DOING[d].name.en.replace(/^./, (c) => c.toUpperCase())} has the factor ${dec(f, 'en')}. How many kcal is that in ${h} h?`), res, 0.5, 'kcal', L(`${basal} · ${dec(f, 'de')} · ${h} = ${dec(res, 'de')} kcal`, `${basal} · ${dec(f, 'en')} · ${h} = ${dec(res, 'en')} kcal`), { basal, f, h }, { pics: ['koerper'] });
    }
    case 'anteil': {
      const [fett, kh, e] = pick(r, [[10, 25, 5], [20, 10, 10], [5, 30, 10], [15, 20, 5], [30, 5, 15], [4, 40, 8]] as const);
      const all = 37 * fett + 17 * (kh + e);
      const res = (3700 * fett) / all;
      return numeric(L(`Eine Portion enthält ${fett} g Fett, ${kh} g Kohlenhydrate und ${e} g Eiweiß. Wie viel Prozent der Energie liefert das Fett? Runde auf ganze Prozent.`, `A portion contains ${fett} g of fat, ${kh} g of carbohydrate and ${e} g of protein. What percentage of the energy comes from fat? Round to whole percent.`), res, 0.6, '%', L(`Fett: ${fett} · 37 = ${37 * fett} kJ. Zusammen ${all} kJ. ${37 * fett} : ${all} = ${dec(res, 'de')} %`, `Fat: ${fett} · 37 = ${37 * fett} kJ. In total ${all} kJ. ${37 * fett} ÷ ${all} = ${dec(res, 'en')} %`), { fett, kh, e }, { pics: ['nuesse'] });
    }
    case 'keime': {
      const warm = round % 2 === 0;
      const t = warm ? METHOD.warm.doubling! : METHOD.kuehlen.doubling!;
      const n = pick(r, [2, 3, 4, 5]);
      const a = pick(r, [5, 10, 20, 30]);
      const h = n * t;
      const res = a * 2 ** n;
      return numeric(L(`Auf 1 g Essen sind ${a} Keime. Sie verdoppeln sich alle ${warm ? '30 Minuten' : '8 Stunden'}. Wie viele sind es nach ${dec(h, 'de')} Stunden?`, `There are ${a} germs on 1 g of food. They double every ${warm ? '30 minutes' : '8 hours'}. How many are there after ${dec(h, 'en')} hours?`), res, 0.01, '', L(`${dec(h, 'de')} h sind ${n} Verdopplungen: ${a} · ${2 ** n} = ${res}`, `${dec(h, 'en')} h are ${n} doublings: ${a} · ${2 ** n} = ${res}`), { a, n }, { pics: [warm ? 'reis' : 'linsen'] });
    }
    case 'leicht': {
      const [a, b] = pick(r, [[20, 12], [30, 15], [10, 6], [25, 15], [40, 24], [16, 8]] as const);
      const res = (100 * (a - b)) / a;
      return numeric(L(`Ein Käse hat ${a} g Fett je 100 g, die Sorte „leicht“ ${b} g. Um wie viel Prozent ist der Fettgehalt kleiner?`, `A cheese has ${a} g of fat per 100 g, the “light” kind ${b} g. By what percentage is the fat content smaller?`), res, 0.5, '%', L(`(${a} − ${b}) : ${a} = ${dec(res, 'de')} %`, `(${a} − ${b}) ÷ ${a} = ${dec(res, 'en')} %`), { a, b }, { pics: ['kaese'] });
    }
    case 'deutung':
      return ask(THINK);
  }
});
