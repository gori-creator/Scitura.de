/** Übungsaufgaben „Allergien“: sieben Arten je Niveau. */
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { level, PLANTS, reaction, type Plant } from './model';
import { EMERGENCY, MONTH, PLANT, SEASON_TEXT } from './names';

export type TaskKind =
  | 'harmlos' | 'kontakt' | 'zelle' | 'antikoerper' | 'monat' | 'zuordnen' | 'notfall'
  | 'modell' | 'blocker' | 'befund' | 'dauer' | 'reihenfolge' | 'anteil' | 'kontrolle';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['harmlos', 'kontakt', 'zelle', 'antikoerper', 'monat', 'zuordnen', 'notfall'],
  erhoeht: ['modell', 'blocker', 'befund', 'dauer', 'reihenfolge', 'anteil', 'kontrolle'],
};
/** Fotos zur Aufgabe (Schlüssel aus `images`) */
export type TaskFigure = { pics: readonly string[] };

interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  pics?: readonly string[];
}

const HARMLESS: readonly Pair[] = [
  { pics: ['birch'], q: L('Was ist eine Allergie?', 'What is an allergy?'), right: L('Die Abwehr reagiert auf einen eigentlich harmlosen Stoff.', 'The immune system reacts to a substance that is actually harmless.'), wrong: [L('Die Abwehr ist zu schwach für Krankheitserreger.', 'The immune system is too weak for germs.'), L('Eine Einbildung ohne Vorgänge im Körper.', 'Imagination with nothing happening in the body.'), L('Eine Vergiftung durch den Pollen.', 'Poisoning by the pollen.')], why: L('Pollen ist für den Körper harmlos. Bei einer Allergie reagiert die Abwehr trotzdem.', 'Pollen is harmless to the body. In an allergy the immune system reacts anyway.') },
  { pics: ['hazel'], q: L('Wie heißt der harmlose Stoff, auf den die Abwehr reagiert?', 'What is the harmless substance the immune system reacts to called?'), right: L('Allergen', 'allergen'), wrong: [L('Histamin', 'histamine'), L('Antikörper', 'antibody'), L('Mastzelle', 'mast cell')], why: L('Das Allergen ist der Auslöser, zum Beispiel ein Eiweiß aus dem Pollen.', 'The allergen is the trigger, for example a protein from pollen.') },
];

const CONTACT: readonly Pair[] = [
  { pics: ['pollen'], q: L('Was passiert beim ersten Kontakt mit einem Allergen?', 'What happens at the first contact with an allergen?'), right: L('IgE entsteht und setzt sich auf Mastzellen; Beschwerden gibt es noch nicht.', 'IgE is made and sits on mast cells; there are no symptoms yet.'), wrong: [L('Man muss sofort heftig niesen.', 'One has to sneeze violently at once.'), L('Die Mastzellen platzen alle.', 'All mast cells burst.'), L('Der Körper bleibt für immer immun gegen Pollen.', 'The body stays immune to pollen for ever.')], why: L('Dieser Schritt heißt Sensibilisierung.', 'This step is called sensitisation.') },
  { pics: ['pollen'], q: L('Warum kommen die Beschwerden erst bei einem weiteren Kontakt?', 'Why do symptoms appear only at a later contact?'), right: L('Erst dann sind die Mastzellen mit passendem IgE beladen.', 'Only then are the mast cells loaded with matching IgE.'), wrong: [L('Beim ersten Mal sind die Pollen kleiner.', 'The pollen is smaller the first time.'), L('Erst dann gibt es Histamin im Körper.', 'Only then is there histamine in the body.'), L('Die Nase ist beim ersten Mal zu.', 'The nose is blocked the first time.')], why: L('Das Allergen verbindet dann zwei IgE auf der Mastzelle.', 'The allergen then links two IgE on the mast cell.') },
];

const CELL: readonly Pair[] = [
  { q: L('Welche Zelle setzt Histamin frei?', 'Which cell releases histamine?'), right: L('die Mastzelle', 'the mast cell'), wrong: [L('das rote Blutkörperchen', 'the red blood cell'), L('die Nervenzelle', 'the nerve cell'), L('die Muskelzelle', 'the muscle cell')], why: L('Die Mastzelle speichert Histamin in Bläschen.', 'The mast cell stores histamine in granules.') },
  { q: L('Wann entleert die Mastzelle ihre Bläschen?', 'When does the mast cell empty its granules?'), right: L('wenn ein Allergen zwei IgE auf ihr verbindet', 'when an allergen links two IgE on it'), wrong: [L('schon bei jedem Pollenkorn in der Luft', 'at every pollen grain in the air'), L('nur nachts', 'only at night'), L('wenn sie kein IgE trägt', 'when it carries no IgE')], why: L('Die Verbindung zweier Antikörper ist das Signal.', 'Linking two antibodies is the signal.') },
];

const ANTIBODY: readonly Pair[] = [
  { q: L('Welche Antikörper sind bei der Allergie vom Soforttyp beteiligt?', 'Which antibodies take part in the immediate type of allergy?'), right: L('IgE', 'IgE'), wrong: [L('Histamin', 'histamine'), L('Allergen', 'allergen'), L('Insulin', 'insulin')], why: L('IgE setzt sich auf Mastzellen.', 'IgE sits on mast cells.') },
  { pics: ['pollen'], q: L('Wozu passt ein IgE-Antikörper?', 'What does an IgE antibody fit?'), right: L('genau zu einem bestimmten Eiweiß', 'exactly one particular protein'), wrong: [L('zu allen Stoffen gleich', 'to all substances alike'), L('nur zu Wasser', 'only to water'), L('zu jeder Körperzelle', 'to every body cell')], why: L('Antikörper passen wie ein Schlüssel zum Schloss.', 'Antibodies fit like a key into a lock.') },
];

const SORT: readonly Pair[] = [
  { pics: ['spray'], q: L('Nach Milch hat jemand Bauchweh, weil ein Enzym zum Abbau von Milchzucker fehlt. Was ist das?', 'After milk someone has a tummy ache because an enzyme for milk sugar is missing. What is this?'), right: L('eine Unverträglichkeit, keine Allergie', 'an intolerance, not an allergy'), wrong: [L('eine Allergie mit IgE', 'an allergy with IgE'), L('eine Infektion mit Viren', 'a virus infection'), L('ein allergischer Schock', 'an allergic shock')], why: L('Beim Milchzucker fehlt ein Enzym. IgE ist nicht beteiligt.', 'With milk sugar an enzyme is missing. IgE is not involved.') },
  { pics: ['peanut'], q: L('Nach Erdnüssen schwellen Lippen an, im Blut findet sich IgE gegen Erdnusseiweiß. Was liegt nahe?', 'After peanuts the lips swell, and IgE against peanut protein is found in the blood. What is likely?'), right: L('eine Allergie', 'an allergy'), wrong: [L('eine Unverträglichkeit durch ein fehlendes Enzym', 'an intolerance due to a missing enzyme'), L('eine Erkältung', 'a cold'), L('ein Sonnenbrand', 'a sunburn')], why: L('IgE und passende Beschwerden sprechen für eine Allergie.', 'IgE and matching symptoms point to an allergy.') },
];

const EMERGENCY_Q: readonly Pair[] = [
  { pics: ['wasp'], q: L('Nach einem Stich bekommt jemand Atemnot und Schwindel. Was ist richtig?', 'After a sting someone has trouble breathing and feels dizzy. What is right?'), right: L('sofort 112 rufen und den verordneten Notfall-Pen nach Anweisung anwenden', 'call 112 at once and use the prescribed emergency pen as instructed'), wrong: [L('abwarten, ob es von allein aufhört', 'wait to see whether it stops by itself'), L('die Person nach Hause laufen lassen', 'let the person walk home'), L('etwas essen und hinlegen und niemanden rufen', 'eat something, lie down and call nobody')], why: L('Das sind Zeichen für einen Notfall. Jede Minute zählt.', 'These are signs of an emergency. Every minute counts.') },
  { pics: ['pen'], q: L('Ein allergischer Schock wird nach dem Pen besser. Was folgt?', 'An allergic shock improves after the pen. What follows?'), right: L('trotzdem ins Krankenhaus, weil die Beschwerden wiederkommen können', 'still go to hospital because the symptoms can return'), wrong: [L('nichts, alles ist erledigt', 'nothing, it is all over'), L('die Person geht zum Sport', 'the person goes to sport'), L('den Notruf abbestellen und heimgehen', 'cancel the emergency call and go home')], why: L('Der Rettungsdienst übernimmt und beobachtet weiter.', 'The ambulance crew takes over and keeps watching.') },
];

const BLOCK: readonly Pair[] = [
  { pics: ['spray'], q: L('Ein Blocker besetzt die Andockstellen für Histamin. Was passiert mit der Freisetzung?', 'A blocker occupies the docking sites for histamine. What happens to the release?'), right: L('Die Mastzelle gibt weiter Histamin ab, es kann aber kaum andocken.', 'The mast cell still releases histamine, but it can hardly dock.'), wrong: [L('Die Mastzelle gibt kein Histamin mehr ab.', 'The mast cell releases no histamine any more.'), L('Das Allergen wird zerstört.', 'The allergen is destroyed.'), L('IgE wird von der Mastzelle entfernt.', 'IgE is removed from the mast cell.')], why: L('Der Blocker wirkt an der Zielzelle, nicht am Allergen.', 'The blocker acts at the target cell, not on the allergen.') },
  { q: L('Warum bleiben trotz eines Histamin-Blockers manchmal Beschwerden?', 'Why can some symptoms remain despite a histamine blocker?'), right: L('Mastzellen geben auch andere Botenstoffe frei.', 'Mast cells release other messengers too.'), wrong: [L('Der Blocker erzeugt selbst Pollen.', 'The blocker produces pollen itself.'), L('Histamin wird ohne Blocker nie gebildet.', 'Histamine is never made without a blocker.'), L('Die Nase kennt den Blocker nicht.', 'The nose does not know the blocker.')], why: L('Histamin ist nur einer von mehreren Botenstoffen.', 'Histamine is only one of several messengers.') },
];

const FINDING: readonly Pair[] = [
  { pics: ['nuts'], q: L('Im Test zeigt ein Feld eine Quaddel, die Person hat aber nie Beschwerden. Wie ist das zu deuten?', 'A test field shows a wheal, but the person never has symptoms. How is this read?'), right: L('Sie ist sensibilisiert, eine Allergie im Alltag liegt damit nicht vor.', 'They are sensitised; this does not mean an everyday allergy.'), wrong: [L('Sie hat sicher eine schwere Allergie.', 'They certainly have a severe allergy.'), L('Der Test ist immer falsch.', 'The test is always wrong.'), L('Sie hat eine Erkältung.', 'They have a cold.')], why: L('Befund und Beschwerden zählen gemeinsam.', 'Finding and symptoms count together.') },
  { pics: ['mite'], q: L('Morgens Schnupfen das ganze Jahr, Quaddel beim Feld Milbe. Wie passt das?', 'A stuffy nose in the mornings all year, wheal at the mite field. How does that fit?'), right: L('Befund und Beschwerden passen zusammen.', 'Finding and symptoms fit together.'), wrong: [L('Milben sind nur im Mai unterwegs.', 'Mites are only around in May.'), L('Der Test zeigt nur Pollen.', 'The test shows only pollen.'), L('Eine Quaddel bedeutet immer Fehler.', 'A wheal always means an error.')], why: L('Hausstaubmilben leben das ganze Jahr in Betten und Polstern.', 'House dust mites live in beds and upholstery all year.') },
];

const CONTROL: readonly Pair[] = [
  { q: L('Wozu dient beim Hauttest das Feld mit Histamin?', 'What is the histamine field in a skin test for?'), right: L('Es muss eine Quaddel zeigen. Fehlt sie, ist der Test nicht auswertbar.', 'It must show a wheal. Without it the test cannot be read.'), wrong: [L('Es zeigt, gegen was man allergisch ist.', 'It shows what one is allergic to.'), L('Es verhindert die Allergie.', 'It prevents the allergy.'), L('Es ist ein Blocker.', 'It is a blocker.')], why: L('Histamin ist die Positivkontrolle.', 'Histamine is the positive control.') },
  { q: L('Wozu dient beim Hauttest das Feld mit Kochsalz?', 'What is the saline field in a skin test for?'), right: L('Dort darf nichts passieren. Sonst reagiert die Haut schon auf das Stechen.', 'Nothing may happen there. Otherwise the skin reacts to the prick itself.'), wrong: [L('Es macht die Haut immun.', 'It makes the skin immune.'), L('Es zeigt eine Salzallergie.', 'It shows a salt allergy.'), L('Es ersetzt die Histamin-Kontrolle.', 'It replaces the histamine control.')], why: L('Kochsalz ist die Negativkontrolle.', 'Saline is the negative control.') },
];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.pics ? { pics: p.pics } : undefined);
  };
  switch (kind) {
    case 'harmlos':
      return ask(HARMLESS);
    case 'kontakt':
      return ask(CONTACT);
    case 'zelle':
      return ask(CELL);
    case 'antikoerper':
      return ask(ANTIBODY);
    case 'zuordnen':
      return ask(SORT);
    case 'notfall':
      return ask(EMERGENCY_Q);
    case 'blocker':
      return ask(BLOCK);
    case 'befund':
      return ask(FINDING);
    case 'kontrolle':
      return ask(CONTROL);
    case 'monat': {
      const plant: Plant = PLANTS[(round + Math.floor(r() * 4)) % PLANTS.length]!;
      // Monate, in denen genau diese Gruppe in der Hauptzeit ist
      const only = Array.from({ length: 12 }, (_, i) => i + 1).filter((m) => level(plant, m) === 2 && PLANTS.every((p) => p === plant || level(p, m) < 2));
      const m = pick(r, only);
      return choice(
        L(`Laut Kalender: Wessen Pollen fliegen im ${MONTH[m - 1]!.de} in der Hauptzeit?`, `According to the calendar: whose pollen is at its peak in ${MONTH[m - 1]!.en}?`),
        PLANT[plant].name,
        PLANTS.filter((p) => p !== plant).map((p) => PLANT[p].name),
        L(`${PLANT[plant].name.de}: ${SEASON_TEXT[plant].de}. Richtwerte, je nach Wetter und Ort.`, `${PLANT[plant].name.en}: ${SEASON_TEXT[plant].en}. Guide values, depending on weather and place.`),
        { plant, m },
        { pics: plant === 'birke' ? ['birch'] : plant === 'hasel' ? ['hazel'] : ['pollen'] },
      );
    }
    case 'modell': {
      const b = pick(r, [1, 2, 3, 4]);
      const e = pick(r, [1, 0.5]);
      const x = reaction(b, e);
      return numeric(
        L(`Modell: R = b·e / (1 + b·e). Berechne R für b = ${b} und e = ${num(e, 'de', 2)}. (zwei Nachkommastellen)`, `Model: R = b·e / (1 + b·e). Work out R for b = ${b} and e = ${num(e, 'en', 2)}. (two decimals)`),
        x,
        0.006,
        '',
        L(`b·e = ${num(b * e, 'de', 2)}; R = ${num(b * e, 'de', 2)} : ${num(1 + b * e, 'de', 2)} = ${num(x, 'de', 2)}. R hat keine Einheit und misst keine echten Beschwerden.`, `b·e = ${num(b * e, 'en', 2)}; R = ${num(b * e, 'en', 2)} ÷ ${num(1 + b * e, 'en', 2)} = ${num(x, 'en', 2)}. R has no unit and does not measure real symptoms.`),
        { b, e },
      );
    }
    case 'dauer': {
      const plant = pick(r, ['birke', 'graeser'] as const);
      const months = Array.from({ length: 12 }, (_, i) => i + 1).filter((m) => level(plant, m) === 2);
      return numeric(
        L(`In wie vielen Monaten ist laut Kalender die Hauptzeit für ${PLANT[plant].name.de}?`, `In how many months is the peak for ${PLANT[plant].name.en.toLowerCase()} according to the calendar?`),
        months.length,
        0,
        '',
        L(`${months.map((m) => MONTH[m - 1]!.de).join(', ')}: ${months.length}. Richtwerte, je nach Wetter und Ort.`, `${months.map((m) => MONTH[m - 1]!.en).join(', ')}: ${months.length}. Guide values, depending on weather and place.`),
        { plant },
        { pics: [plant === 'birke' ? 'birch' : 'pollen'] },
      );
    }
    case 'reihenfolge': {
      const i = round % 4;
      const next = EMERGENCY[i + 1]!;
      // Anruf und Pen dürfen getauscht sein: was dann folgen könnte, ist keine falsche Wahl
      const also = [2, 3, 1][i];
      const wrong = mix(r, EMERGENCY.filter((_, k) => k !== i && k !== i + 1 && k !== also)).slice(0, 3);
      const options = wrong.map((x) => x.title);
      if (options.length < 3) options.push(L('Abwarten', 'Wait and see'));
      return choice(
        L(`Notfall: Was folgt nach „${EMERGENCY[i]!.title.de}“?`, `Emergency: what follows “${EMERGENCY[i]!.title.en}”?`),
        next.title,
        options,
        L(`Reihenfolge: ${EMERGENCY.map((x) => x.title.de).join(', ')}. Anruf und Pen am besten gleichzeitig.`, `Order: ${EMERGENCY.map((x) => x.title.en).join(', ')}. Call and pen best at the same time.`),
        { i },
        { pics: ['pen'] },
      );
    }
    case 'anteil': {
      const n = pick(r, [250, 500, 750, 1000]);
      const x = Math.round(n * 0.088);
      return numeric(
        L(`Laut Robert Koch-Institut hatten 8,8 % der Kinder und Jugendlichen in zwölf Monaten Heuschnupfen. Wie viele wären das bei ${n}? (gerundet)`, `According to the Robert Koch Institute, 8.8 % of children and adolescents had hay fever within twelve months. How many would that be out of ${n}? (rounded)`),
        x,
        0.5,
        '',
        L(`${n} · 0,088 = ${num(n * 0.088, 'de', 1)}, also etwa ${x}. (KiGGS Welle 2)`, `${n} × 0.088 = ${num(n * 0.088, 'en', 1)}, so about ${x}. (KiGGS wave 2)`),
        { n },
      );
    }
  }
});

export type { Level };
