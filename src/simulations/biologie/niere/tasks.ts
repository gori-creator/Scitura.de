/** Übungsaufgaben „Niere und Haut“: sechs Arten je Niveau. */
import { L, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { heatOf, sugarLoss, THRESHOLD, urine } from './model';
import type { TaskFigure } from './scene';

export type TaskKind = 'teil' | 'passt' | 'weg' | 'harn' | 'haut' | 'stimmt' | 'zurueck' | 'schwelle' | 'kuehlen' | 'dialyse' | 'umlauf' | 'erklaere';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['teil', 'passt', 'harn', 'haut', 'weg', 'stimmt'],
  erhoeht: ['zurueck', 'erklaere', 'kuehlen', 'dialyse', 'schwelle', 'umlauf'],
};
interface Item {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  fig: TaskFigure;
}
const pics = (...p: string[]): TaskFigure => ({ pics: p });
const PART_Q = L('Wie heißt der markierte Teil der Niere?', 'What is the marked part of the kidney called?');
const PARTS: readonly Item[] = [
  { fig: { spot: 2 }, q: PART_Q, right: L('Nierenbecken', 'renal pelvis'), wrong: [L('Nierenrinde', 'cortex'), L('Harnblase', 'bladder'), L('Nierenmark', 'medulla')], why: L('Im Nierenbecken sammelt sich der fertige Harn.', 'The finished urine collects in the renal pelvis.') },
  { fig: { spot: 0 }, q: PART_Q, right: L('Nierenrinde', 'cortex'), wrong: [L('Nierenbecken', 'renal pelvis'), L('Harnleiter', 'ureter'), L('Nierenmark', 'medulla')], why: L('Die Rinde liegt außen. In ihr sitzen die Filterkörperchen.', 'The cortex lies outside. It holds the filter bodies.') },
  { fig: { spot: 3 }, q: PART_Q, right: L('Harnleiter', 'ureter'), wrong: [L('Nierenarterie', 'renal artery'), L('Harnröhre', 'urethra'), L('Nierenrinde', 'cortex')], why: L('Der Harnleiter führt von der Niere zur Blase. Die Harnröhre führt von der Blase nach außen.', 'The ureter leads from the kidney to the bladder. The urethra leads from the bladder outwards.') },
];
const FILTER: readonly Item[] = [
  { fig: { subs: [0, 2, 3, 4] }, q: L('Welcher dieser Stoffe bleibt beim Filtern im Blut?', 'Which of these substances stays in the blood during filtering?'), right: L('Eiweiß', 'protein'), wrong: [L('Wasser', 'water'), L('Zucker', 'sugar'), L('Harnstoff', 'urea')], why: L('Eiweiße sind zu groß für die Lücken in der Filterwand.', 'Proteins are too large for the gaps in the filter wall.') },
  { fig: { subs: [2, 4, 5] }, q: L('Welcher dieser Stoffe passt durch die Filterwand?', 'Which of these substances fits through the filter wall?'), right: L('nur Zucker', 'only sugar'), wrong: [L('nur Eiweiß', 'only protein'), L('nur Blutzellen', 'only blood cells'), L('keiner davon', 'none of them')], why: L('Zuckerteilchen sind klein. Sie werden danach zurückgeholt.', 'Sugar particles are small. They are taken back afterwards.') },
  { fig: pics('nierenmodell'), q: L('Wonach trennt die Filterwand der Niere?', 'How does the filter wall of the kidney sort?'), right: L('nach der Größe', 'by size'), wrong: [L('nach der Farbe', 'by colour'), L('nach nützlich und schädlich', 'by useful and harmful'), L('nach dem Geschmack', 'by taste')], why: L('Alle kleinen Teilchen gehen durch, auch nützliche.', 'All small particles pass, useful ones too.') },
];
const WAYS: readonly Item[] = [
  { fig: pics('wasserglas', 'urinprobe'), q: L('Du trinkst ein Glas Wasser. Welchen Weg nimmt es bis zum Harn?', 'You drink a glass of water. Which way does it take until it is urine?'), right: L('Darm, Blut, Niere, Blase', 'gut, blood, kidney, bladder'), wrong: [L('Magen, Blase', 'stomach, bladder'), L('Darm, Blase, Niere', 'gut, bladder, kidney'), L('Lunge, Niere, Blase', 'lungs, kidney, bladder')], why: L('Vom Darm führt kein direkter Weg zur Blase. Das Wasser geht zuerst ins Blut.', 'There is no direct way from the gut to the bladder. The water first enters the blood.') },
  { fig: pics('nierenmodell'), q: L('In welcher Reihenfolge fließt der Harn?', 'In which order does urine flow?'), right: L('Nierenbecken, Harnleiter, Blase, Harnröhre', 'renal pelvis, ureter, bladder, urethra'), wrong: [L('Blase, Harnleiter, Nierenbecken, Harnröhre', 'bladder, ureter, renal pelvis, urethra'), L('Harnröhre, Blase, Harnleiter, Nierenbecken', 'urethra, bladder, ureter, renal pelvis'), L('Harnleiter, Nierenbecken, Blase, Harnröhre', 'ureter, renal pelvis, bladder, urethra')], why: L('Die Niere bildet den Harn, die Blase speichert ihn.', 'The kidney makes the urine, the bladder stores it.') },
  { fig: pics('nierenmodell', 'dialysegeraet'), q: L('Die Nieren eines Menschen arbeiten kaum noch. Welche Aufgabe übernimmt die Dialyse?', 'A person’s kidneys hardly work any more. Which job does dialysis take over?'), right: L('Abfallstoffe aus dem Blut entfernen', 'removing waste from the blood'), wrong: [L('Blut durch den Körper pumpen', 'pumping blood through the body'), L('Sauerstoff ins Blut bringen', 'bringing oxygen into the blood'), L('Nahrung verdauen', 'digesting food')], why: L('Harnstoff und andere kleine Teilchen wandern durch eine Membran in die Spülflüssigkeit.', 'Urea and other small particles pass through a membrane into the fluid.') },
];
const SKIN_Q = L('Was zeigt die Markierung im Hautschnitt?', 'What does the mark in the skin section show?');
const SKINS: readonly Item[] = [
  { fig: { skin: 3 }, q: SKIN_Q, right: L('eine Schweißdrüse', 'a sweat gland'), wrong: [L('ein Haar', 'a hair'), L('eine Fettzelle', 'a fat cell'), L('einen Muskel', 'a muscle')], why: L('Die Drüse ist ein Knäuel mit einem Gang bis zur Pore.', 'The gland is a coil with a duct leading to the pore.') },
  { fig: { skin: 2 }, q: SKIN_Q, right: L('die Unterhaut mit Fettzellen', 'the subcutis with fat cells'), wrong: [L('die Hornschicht', 'the horny layer'), L('die Oberhaut', 'the epidermis'), L('ein Blutgefäß', 'a blood vessel')], why: L('Die Unterhaut liegt am tiefsten. Ihr Fett polstert und hält warm.', 'The subcutis lies deepest. Its fat cushions and keeps warm.') },
  { fig: pics('haut-schweiss'), q: L('Was geschieht mit den Blutgefäßen der Haut, wenn es heiß ist?', 'What happens to the blood vessels of the skin when it is hot?'), right: L('Sie werden weiter.', 'They widen.'), wrong: [L('Sie werden enger.', 'They narrow.'), L('Sie platzen.', 'They burst.'), L('Sie füllen sich mit Schweiß.', 'They fill with sweat.')], why: L('Durch weite Gefäße fließt mehr Blut. Es gibt Wärme nach außen ab.', 'More blood flows through wide vessels. It gives off heat to the outside.') },
];
const TRUE: readonly Item[] = [
  { fig: pics('haut-schweiss'), q: L('„Schwitzen reinigt den Körper von Giften.“ Was stimmt?', '“Sweating cleans the body of toxins.” What is true?'), right: L('Schweiß ist fast nur Wasser und kühlt.', 'Sweat is almost only water and cools.'), wrong: [L('Schweiß enthält mehr Abfall als Harn.', 'Sweat contains more waste than urine.'), L('Schweiß ist flüssiges Fett.', 'Sweat is liquid fat.'), L('Schweiß kommt aus der Blase.', 'Sweat comes from the bladder.')], why: L('Abfallstoffe scheidet vor allem die Niere aus.', 'Waste is mainly removed by the kidneys.') },
  { fig: pics('urinprobe'), q: L('„Die Niere siebt nur Schadstoffe heraus.“ Was stimmt?', '“The kidney only filters out harmful substances.” What is true?'), right: L('Auch Wasser und Zucker gehen zuerst durch.', 'Water and sugar pass at first too.'), wrong: [L('Nur Harnstoff geht durch.', 'Only urea passes.'), L('Nur Blutzellen gehen durch.', 'Only blood cells pass.'), L('Nichts geht durch.', 'Nothing passes.')], why: L('Nützliches wird danach ins Blut zurückgeholt.', 'Useful substances are then taken back into the blood.') },
  { fig: pics('urinprobe', 'wasserglas'), q: L('Warum ist der Harn heller, wenn man viel getrunken hat?', 'Why is urine paler after drinking a lot?'), right: L('Die Farbstoffe sind stärker verdünnt.', 'The pigments are more diluted.'), wrong: [L('Die Niere arbeitet nicht.', 'The kidney does not work.'), L('Das Wasser kommt direkt aus dem Magen.', 'The water comes directly from the stomach.'), L('Der Harn enthält mehr Salz.', 'The urine contains more salt.')], why: L('Gleich viele Stoffe verteilen sich auf mehr Wasser.', 'The same amount of substances is spread over more water.') },
];
const WHY: readonly Item[] = [
  { fig: pics('zuckerwuerfel', 'urinprobe'), q: L('Warum enthält Harn normalerweise kaum Zucker, obwohl Zucker durch die Filterwand geht?', 'Why does urine normally contain hardly any sugar although sugar passes the filter wall?'), right: L('Er wird im Kanälchen zurückgeholt.', 'It is taken back in the tubule.'), wrong: [L('Er wird in der Blase verdaut.', 'It is digested in the bladder.'), L('Er verdunstet.', 'It evaporates.'), L('Er wird zu Harnstoff.', 'It turns into urea.')], why: L('Der gewundene Anfang holt den Zucker zurück, solange der Blutzucker unter der Schwelle liegt.', 'The coiled first part takes the sugar back as long as blood sugar is below the threshold.') },
  { fig: pics('dialysegeraet'), q: L('Warum fließt bei der Dialyse ständig frische Spülflüssigkeit nach?', 'Why does fresh fluid keep flowing in during dialysis?'), right: L('Der Unterschied der Konzentrationen bleibt groß.', 'The difference in concentration stays large.'), wrong: [L('Das Blut soll röter werden.', 'The blood should become redder.'), L('Die Membran soll sich auflösen.', 'The membrane should dissolve.'), L('Blutzellen sollen hinüberwandern.', 'Blood cells should pass over.')], why: L('Harnstoff wandert nur, solange drüben weniger ist. Ohne Wechsel kommt es zum Ausgleich.', 'Urea only passes as long as there is less on the other side. Without replacement both sides become equal.') },
  { fig: pics('haut-schweiss'), q: L('Warum kühlt Schweiß in sehr feuchter Luft schlecht?', 'Why does sweat cool poorly in very humid air?'), right: L('Er verdunstet kaum.', 'It hardly evaporates.'), wrong: [L('Er wird zu Eis.', 'It turns to ice.'), L('Die Haut bildet keinen mehr.', 'The skin makes no more of it.'), L('Er enthält dann kein Salz.', 'It then contains no salt.')], why: L('Erst das Verdunsten nimmt der Haut Wärme. Abtropfender Schweiß kühlt kaum.', 'Only evaporation takes heat from the skin. Sweat that drips off hardly cools.') },
];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Item[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.fig);
  };
  switch (kind) {
    case 'teil':
      return ask(PARTS);
    case 'passt':
      return ask(FILTER);
    case 'weg':
      return ask(WAYS);
    case 'haut':
      return ask(SKINS);
    case 'stimmt':
      return ask(TRUE);
    case 'erklaere':
      return ask(WHY);
    case 'harn': {
      const tr = [2, 2.5, 3][round % 3]!;
      const sw = pick(r, [0.25, 0.5, 1]);
      const u = urine(tr, sw);
      return numeric(
        L(`Jemand trinkt ${num(tr, 'de', 2)} L und schwitzt ${num(sw, 'de', 2)} L. Essen und Atmen gleichen sich aus. Wie viel Harn entsteht?`, `A person drinks ${num(tr, 'en', 2)} L and sweats ${num(sw, 'en', 2)} L. Food and breathing balance out. How much urine forms?`),
        u,
        0.01,
        'L',
        L(`${num(tr, 'de', 2)} L − ${num(sw, 'de', 2)} L = ${num(u, 'de', 2)} L`, `${num(tr, 'en', 2)} L − ${num(sw, 'en', 2)} L = ${num(u, 'en', 2)} L`),
        { tr, sw },
        pics('wasserglas', 'haut-schweiss'),
      );
    }
    case 'zurueck': {
      const f = [180, 170, 160][round % 3]!;
      const u = pick(r, [1.5, 2]);
      const x = (100 * (f - u)) / f;
      return numeric(
        L(`Am Tag entstehen ${f} L Primärharn und ${num(u, 'de', 1)} L Harn. Wie viel Prozent des Wassers holt die Niere zurück?`, `${f} L of primary urine and ${num(u, 'en', 1)} L of urine form per day. What percentage of the water does the kidney take back?`),
        x,
        0.11,
        '%',
        L(`(${f} − ${num(u, 'de', 1)}) : ${f} = ${num(x, 'de', 1)} %`, `(${f} − ${num(u, 'en', 1)}) ÷ ${f} = ${num(x, 'en', 1)}%`),
        { f, u },
        pics('nierenmodell', 'urinprobe'),
      );
    }
    case 'schwelle': {
      const g = [260, 220, 300][round % 3]!;
      const x = sugarLoss(g);
      return numeric(
        L(`Die Niere filtert 1,25 dL je Minute. Bis ${THRESHOLD} mg/dL holt sie allen Zucker zurück. Wie viel Zucker geht bei ${g} mg/dL je Minute verloren?`, `The kidney filters 1.25 dL per minute. Up to ${THRESHOLD} mg/dL it takes back all the sugar. How much sugar is lost per minute at ${g} mg/dL?`),
        x,
        0.6,
        'mg',
        L(`1,25 · (${g} − ${THRESHOLD}) = ${num(x, 'de', 1)} mg je Minute`, `1.25 × (${g} − ${THRESHOLD}) = ${num(x, 'en', 1)} mg per minute`),
        { g },
        pics('zuckerwuerfel'),
      );
    }
    case 'kuehlen': {
      const l = [0.5, 0.8, 0.3][round % 3]!;
      const x = heatOf(l);
      return numeric(
        L(`${num(l, 'de', 1)} kg Schweiß verdunsten vollständig. Ein Kilogramm nimmt dabei 2430 kJ auf. Wie viel Wärme verliert die Haut?`, `${num(l, 'en', 1)} kg of sweat evaporate completely. One kilogram takes up 2,430 kJ. How much heat does the skin lose?`),
        x,
        1,
        'kJ',
        L(`${num(l, 'de', 1)} · 2430 kJ = ${num(x, 'de', 0)} kJ`, `${num(l, 'en', 1)} × 2,430 kJ = ${num(x, 'en', 0)} kJ`),
        { l },
        pics('haut-schweiss'),
      );
    }
    case 'dialyse': {
      const start = [160, 200, 120][round % 3]!;
      const n = pick(r, [2, 3]);
      const x = start / 2 ** n;
      return numeric(
        L(`Bei einer Dialyse halbiert sich der Harnstoffwert alle 2 Stunden. Er beginnt bei ${start} mg/dL. Wie hoch ist er nach ${2 * n} Stunden?`, `During dialysis the urea value halves every 2 hours. It starts at ${start} mg/dL. How high is it after ${2 * n} hours?`),
        x,
        0.1,
        'mg/dL',
        L(`${n}-mal halbieren: ${start} : ${2 ** n} = ${num(x, 'de', 1)} mg/dL`, `Halve ${n} times: ${start} ÷ ${2 ** n} = ${num(x, 'en', 1)} mg/dL`),
        { start, n },
        pics('dialysegeraet'),
      );
    }
    case 'umlauf': {
      const v = [3, 2.5, 3.6][round % 3]!;
      const x = 180 / v;
      return numeric(
        L(`Ein Mensch hat ${num(v, 'de', 1)} L Blutplasma. Die Nieren filtern 180 L am Tag. Wie oft wird das Plasma täglich gefiltert?`, `A person has ${num(v, 'en', 1)} L of blood plasma. The kidneys filter 180 L per day. How many times is the plasma filtered daily?`),
        x,
        0.5,
        '',
        L(`180 L : ${num(v, 'de', 1)} L = ${num(x, 'de', 0)}-mal`, `180 L ÷ ${num(v, 'en', 1)} L = ${num(x, 'en', 0)} times`),
        { v },
        pics('nierenmodell'),
      );
    }
  }
});
