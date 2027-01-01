/** Übungsaufgaben „Hormone und Stress“: sieben Arten je Niveau. */
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { CELLS, HALF_A, HORMONES, ORGANS, TARGETS } from './model';
import { CELL, HORMONE, ORGAN, ORGAN_TEXT, STEPS } from './names';

export type TaskKind = 'organ' | 'schnell' | 'druese' | 'vergleich' | 'empfaenger' | 'puls' | 'aussage' | 'reihenfolge' | 'halbwert' | 'regelkreis' | 'tempo' | 'deutung' | 'tagesgang' | 'membran';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['organ', 'schnell', 'druese', 'vergleich', 'empfaenger', 'puls', 'aussage'],
  erhoeht: ['reihenfolge', 'halbwert', 'regelkreis', 'tempo', 'deutung', 'tagesgang', 'membran'],
};
export type TaskFigure = { pic: string };
interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  pic?: string;
}
const FAST: readonly Pair[] = [
  { pic: 'hund', q: L('Ein Hund bellt plötzlich. Was steigt im Blut innerhalb von Sekunden an?', 'A dog suddenly barks. What rises in the blood within seconds?'), right: L('Adrenalin', 'adrenaline'), wrong: [L('Cortisol', 'cortisol'), L('Insulin', 'insulin'), L('TSH', 'TSH')], why: L('Nerven lösen die Abgabe von Adrenalin direkt aus. Cortisol folgt erst nach Minuten.', 'Nerves trigger the release of adrenaline directly. Cortisol follows only after minutes.') },
  { pic: 'mikrofon', q: L('Das Referat ist seit 15 Minuten vorbei. Welches Stresshormon ist noch deutlich erhöht?', 'The talk ended 15 minutes ago. Which stress hormone is still clearly raised?'), right: L('Cortisol', 'cortisol'), wrong: [L('Adrenalin', 'adrenaline'), L('ein Sexualhormon', 'a sex hormone'), L('keines', 'none')], why: L('Cortisol wird langsam abgebaut. Adrenalin ist nach wenigen Minuten fast weg.', 'Cortisol is broken down slowly. Adrenaline is almost gone after a few minutes.') },
];
const GLAND: readonly Pair[] = [
  { q: L('Wo wird Adrenalin gebildet?', 'Where is adrenaline made?'), right: L('im Nebennierenmark', 'in the adrenal medulla'), wrong: [L('in der Hypophyse', 'in the pituitary gland'), L('im Herzen', 'in the heart'), L('in der Schilddrüse', 'in the thyroid')], why: L('Das Mark liegt innen, die Rinde außen. Die Rinde bildet Cortisol.', 'The medulla is inside, the cortex outside. The cortex makes cortisol.') },
  { q: L('Wo wird Cortisol gebildet?', 'Where is cortisol made?'), right: L('in der Nebennierenrinde', 'in the adrenal cortex'), wrong: [L('im Nebennierenmark', 'in the adrenal medulla'), L('in der Leber', 'in the liver'), L('im Hypothalamus', 'in the hypothalamus')], why: L('Die Rinde ist die äußere Schicht der Nebenniere.', 'The cortex is the outer layer of the adrenal gland.') },
  { q: L('Wo sitzen die Nebennieren?', 'Where are the adrenal glands?'), right: L('oben auf den Nieren', 'on top of the kidneys'), wrong: [L('im Gehirn', 'in the brain'), L('neben dem Herzen', 'next to the heart'), L('am Hals', 'at the neck')], why: L('Ihr Name beschreibt die Lage.', 'Their name describes the position.') },
];
const COMPARE: readonly Pair[] = [
  { q: L('Worin unterscheiden sich Nerven und Hormone?', 'How do nerves and hormones differ?'), right: L('Nerven wirken schnell und gezielt, Hormone langsamer und oft auf mehrere Organe.', 'Nerves act fast and precisely, hormones more slowly and often on several organs.'), wrong: [L('Hormone wirken immer schneller als Nerven.', 'Hormones always act faster than nerves.'), L('Nerven reisen mit dem Blut, Hormone nicht.', 'Nerves travel with the blood, hormones do not.'), L('Nur Nerven übertragen Informationen.', 'Only nerves transmit information.')], why: L('Hormone werden mit dem Blut verteilt und wirken, bis sie abgebaut sind.', 'Hormones are spread by the blood and act until they are broken down.') },
  { q: L('Wie kommt ein Hormon zu seiner Zielzelle?', 'How does a hormone reach its target cell?'), right: L('mit dem Blut', 'with the blood'), wrong: [L('durch Nervenfasern', 'through nerve fibres'), L('durch die Luftröhre', 'through the windpipe'), L('über die Haut', 'across the skin')], why: L('Drüsen geben Hormone ins Blut ab.', 'Glands release hormones into the blood.') },
];
const TRUE = [
  L('Stress ist eine normale Reaktion des Körpers.', 'Stress is a normal reaction of the body.'),
  L('Die Stressreaktion stellt Energie bereit.', 'The stress reaction provides energy.'),
  L('Auch Freude und Spannung können Adrenalin ansteigen lassen.', 'Joy and excitement can make adrenaline rise too.'),
] as const;
const FALSE = [
  L('Hormone wirken nur auf das Gehirn.', 'Hormones act only on the brain.'),
  L('Cortisol ist Gift für den Körper.', 'Cortisol is poison for the body.'),
  L('Ohne Stress ist kein Cortisol im Blut.', 'Without stress there is no cortisol in the blood.'),
  L('Adrenalin bleibt tagelang im Blut.', 'Adrenaline stays in the blood for days.'),
  L('Der Körper bildet Hormone nur bei Gefahr.', 'The body makes hormones only in danger.'),
] as const;
const LOOP: readonly Pair[] = [
  { q: L('Viel Cortisol ist im Blut. Was folgt daraus für CRH und ACTH?', 'There is a lot of cortisol in the blood. What does this mean for CRH and ACTH?'), right: L('Es werden weniger CRH und ACTH abgegeben.', 'Less CRH and ACTH are released.'), wrong: [L('Es werden mehr CRH und ACTH abgegeben.', 'More CRH and ACTH are released.'), L('Nur ACTH steigt.', 'Only ACTH rises.'), L('CRH und ACTH werden zu Cortisol.', 'CRH and ACTH turn into cortisol.')], why: L('Das heißt negative Rückkopplung: Das Ergebnis bremst seine eigene Ursache.', 'This is called negative feedback: the result slows its own cause.') },
  { q: L('Was geschieht im Modell, wenn die Bremse durch Cortisol fehlt?', 'What happens in the model if the brake by cortisol is missing?'), right: L('Cortisol steigt viel höher.', 'Cortisol rises much higher.'), wrong: [L('Cortisol bleibt auf dem Ruhewert.', 'Cortisol stays at the resting value.'), L('Cortisol fällt sofort auf null.', 'Cortisol falls to zero at once.'), L('Nur Adrenalin steigt.', 'Only adrenaline rises.')], why: L('Hypothalamus und Hypophyse geben dann ungebremst Hormone ab.', 'The hypothalamus and pituitary gland then release hormones without a brake.') },
];
const READ: readonly Pair[] = [
  { q: L('Eine Kurve steigt in 1 Minute auf ihren Höchstwert und fällt nach dem Ende in 10 Minuten fast auf null. Welches Hormon zeigt sie?', 'A curve rises to its maximum in 1 minute and falls almost to zero within 10 minutes of the end. Which hormone does it show?'), right: L('Adrenalin', 'adrenaline'), wrong: [L('Cortisol', 'cortisol'), L('CRH', 'CRH'), L('TSH', 'TSH')], why: L('Adrenalin wird schnell abgegeben und schnell abgebaut.', 'Adrenaline is released quickly and broken down quickly.') },
  { q: L('Warum erreicht Cortisol seinen Höchstwert erst etwa 20 bis 30 Minuten nach Beginn?', 'Why does cortisol reach its maximum only about 20 to 30 minutes after the start?'), right: L('Erst müssen CRH und ACTH abgegeben werden und wirken.', 'First CRH and ACTH have to be released and act.'), wrong: [L('Cortisol fließt nur in den Beinen.', 'Cortisol flows only in the legs.'), L('Das Blut steht bei Stress still.', 'The blood stands still during stress.'), L('Adrenalin wandelt sich langsam in Cortisol um.', 'Adrenaline slowly turns into cortisol.')], why: L('Die Kette aus drei Hormonen braucht Zeit.', 'The chain of three hormones takes time.') },
];
const DAYTIME: readonly Pair[] = [
  { q: L('Wann ist normalerweise am meisten Cortisol im Blut?', 'When is there normally most cortisol in the blood?'), right: L('morgens, um das Aufwachen', 'in the morning, around waking'), wrong: [L('mittags', 'at noon'), L('abends um 20 Uhr', 'in the evening at 8 pm'), L('um Mitternacht', 'at midnight')], why: L('Der Wert folgt der inneren Uhr und ist um Mitternacht am kleinsten.', 'The value follows the internal clock and is lowest around midnight.') },
  { q: L('Warum muss man bei einer Cortisolmessung die Uhrzeit kennen?', 'Why do you need to know the time of day when measuring cortisol?'), right: L('Der Wert schwankt im Lauf des Tages stark.', 'The value varies strongly during the day.'), wrong: [L('Das Messgerät geht sonst falsch.', 'Otherwise the device runs wrong.'), L('Cortisol gibt es nur tagsüber.', 'Cortisol exists only during the day.'), L('Die Blutgruppe ändert sich abends.', 'The blood group changes in the evening.')], why: L('Derselbe Wert kann morgens üblich und um Mitternacht ungewöhnlich sein.', 'The same value can be usual in the morning and unusual at midnight.') },
];
const MEMBRANE: readonly Pair[] = [
  { q: L('Adrenalin kann die Zellmembran kaum durchqueren. Wie wirkt es trotzdem?', 'Adrenaline can hardly cross the cell membrane. How does it act anyway?'), right: L('Es bindet außen an einen Empfänger, der ein Signal im Inneren auslöst.', 'It binds to a receptor outside, which triggers a signal inside.'), wrong: [L('Es löst die Membran auf.', 'It dissolves the membrane.'), L('Es wartet, bis sich die Zelle teilt.', 'It waits until the cell divides.'), L('Es wirkt nur auf Zellen ohne Membran.', 'It acts only on cells without a membrane.')], why: L('Im Inneren übernehmen andere Stoffe die Weitergabe (second messenger).', 'Inside, other substances pass the signal on (second messengers).') },
  { q: L('Cortisol ist fettlöslich. Wo liegen seine Empfänger?', 'Cortisol is soluble in fat. Where are its receptors?'), right: L('im Inneren der Zelle', 'inside the cell'), wrong: [L('nur an der Außenseite der Membran', 'only on the outside of the membrane'), L('im Blutplasma', 'in the blood plasma'), L('in den roten Blutkörperchen des Herzens', 'in the red blood cells of the heart')], why: L('Cortisol gelangt durch die Membran. Mit seinem Empfänger beeinflusst es, welche Gene abgelesen werden.', 'Cortisol passes through the membrane. With its receptor it influences which genes are read.') },
];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.pic ? { pic: p.pic } : undefined);
  };
  switch (kind) {
    case 'organ': {
      const o = ORGANS[(round * 5) % ORGANS.length]!;
      const first = (x: BiText): BiText => L(x.de.split('. ')[0]!.replace(/\.$/, '') + '.', x.en.split('. ')[0]!.replace(/\.$/, '') + '.');
      return choice(L(`${ORGAN[o].de}: Was ändert sich bei Alarm?`, `${ORGAN[o].en}: what changes during alarm?`), first(ORGAN_TEXT[o]), OPPOSITE[o], ORGAN_TEXT[o], { o });
    }
    case 'schnell':
      return ask(FAST);
    case 'druese':
      return ask(GLAND);
    case 'vergleich':
      return ask(COMPARE);
    case 'empfaenger': {
      const h = pick(r, HORMONES.filter((x) => TARGETS[x].length === 1));
      const c = TARGETS[h][0]!;
      const main = (x: (typeof CELLS)[number]): BiText => L(`vor allem Zellen hier: ${CELL[x].de}`, `mainly cells here: ${CELL[x].en.toLowerCase()}`);
      return choice(L(`${HORMONE[h].de} wird mit dem Blut überall verteilt. Welche Zellen reagieren darauf?`, `${HORMONE[h].en} is spread everywhere by the blood. Which cells react to it?`), main(c), [L('alle Zellen gleich stark', 'all cells equally strongly'), ...CELLS.filter((x) => x !== c).slice(0, 2).map(main)], L('Nur Zellen mit passenden Empfängern reagieren. Hormon und Empfänger passen wie Schlüssel und Schloss.', 'Only cells with matching receptors react. Hormone and receptor fit like key and lock.'), { h }, { pic: 'schluessel' });
    }
    case 'puls': {
      const a = pick(r, [60, 65, 70, 75, 80]);
      const p = pick(r, [20, 40, 60, 80]);
      const b = (a * (100 + p)) / 100;
      return numeric(L(`In Ruhe schlägt ein Herz ${a}-mal je Minute. Bei Aufregung sind es ${p} % mehr. Wie viele Schläge je Minute sind das?`, `At rest a heart beats ${a} times per minute. When excited it is ${p} % more. How many beats per minute is that?`), b, 0.5, '', L(`${a} · ${num(1 + p / 100, 'de', 1)} = ${num(b, 'de', 1)}`, `${a} · ${num(1 + p / 100, 'en', 1)} = ${num(b, 'en', 1)}`), { a, p });
    }
    case 'aussage':
      return choice(L('Welche Aussage stimmt?', 'Which statement is true?'), TRUE[round % TRUE.length]!, mix(r, FALSE).slice(0, 3), L('Die Stressreaktion läuft ständig in kleinem Maß ab. Auch Cortisol gehört zum normalen Tag.', 'The stress reaction runs all the time to a small extent. Cortisol too is part of a normal day.'));
    case 'reihenfolge': {
      const i = 1 + (round % 3);
      const s = STEPS.hormon;
      return choice(L(`„${s[i - 1]!.de}“ Was folgt als Nächstes?`, `“${s[i - 1]!.en}” What comes next?`), s[i]!, [0, 1, 2, 3, 4].filter((x) => x !== i && x !== i - 1).map((x) => s[x]!), L('Kette: Hypothalamus (CRH), Hypophyse (ACTH), Nebennierenrinde (Cortisol), dann Wirkung und Bremse.', 'Chain: hypothalamus (CRH), pituitary gland (ACTH), adrenal cortex (cortisol), then effect and brake.'), { i });
    }
    case 'halbwert': {
      const n = pick(r, [2, 3, 4]);
      const a = pick(r, [80, 160, 240, 400]);
      const b = a / 2 ** n;
      return numeric(L(`Adrenalin hat im Modell eine Halbwertszeit von ${HALF_A} Minuten. Zu Beginn sind ${a} Teilchen im Blut, neue kommen nicht dazu. Wie viele sind es nach ${n * HALF_A} Minuten?`, `In the model adrenaline has a half-life of ${HALF_A} minutes. At the start there are ${a} particles in the blood and no new ones are added. How many are there after ${n * HALF_A} minutes?`), b, 0.01, '', L(`${n * HALF_A} : ${HALF_A} = ${n} Halbwertszeiten. ${a} : ${2 ** n} = ${b}`, `${n * HALF_A} ÷ ${HALF_A} = ${n} half-lives. ${a} ÷ ${2 ** n} = ${b}`), { n, a });
    }
    case 'regelkreis':
      return ask(LOOP);
    case 'tempo': {
      const d = pick(r, [0.3, 0.6, 0.9, 1.2]);
      const s = pick(r, [5, 10, 15]);
      return numeric(L(`Ein Nervensignal läuft mit ${s} m/s über ${num(d, 'de', 1)} m zu einem Organ. Wie viele Millisekunden braucht es?`, `A nerve signal travels ${num(d, 'en', 1)} m to an organ at ${s} m/s. How many milliseconds does it take?`), (d / s) * 1000, 0.5, 'ms', L(`${num(d, 'de', 1)} : ${s} = ${num(d / s, 'de', 3)} s = ${num((d / s) * 1000, 'de', 0)} ms. Ein Hormon braucht mit dem Blut viel länger.`, `${num(d, 'en', 1)} ÷ ${s} = ${num(d / s, 'en', 3)} s = ${num((d / s) * 1000, 'en', 0)} ms. A hormone takes much longer with the blood.`), { d, s });
    }
    case 'deutung':
      return ask(READ);
    case 'tagesgang':
      return ask(DAYTIME);
    case 'membran':
      return ask(MEMBRANE);
  }
});
const OPPOSITE: Record<(typeof ORGANS)[number], readonly BiText[]> = {
  herz: [L('Das Herz schlägt langsamer und schwächer.', 'The heart beats more slowly and weakly.'), L('Das Herz bleibt kurz stehen.', 'The heart stops briefly.'), L('Am Herzschlag ändert sich nichts.', 'Nothing changes in the heartbeat.')],
  bronchien: [L('Die Bronchien werden enger.', 'The bronchi narrow.'), L('Die Bronchien füllen sich mit Blut.', 'The bronchi fill with blood.'), L('An den Bronchien ändert sich nichts.', 'Nothing changes in the bronchi.')],
  pupille: [L('Die Pupille wird kleiner.', 'The pupil becomes smaller.'), L('Die Pupille wird farbig.', 'The pupil becomes coloured.'), L('An der Pupille ändert sich nichts.', 'Nothing changes in the pupil.')],
  leber: [L('Die Leber nimmt allen Zucker aus dem Blut auf.', 'The liver takes up all sugar from the blood.'), L('Die Leber bildet Adrenalin.', 'The liver makes adrenaline.'), L('An der Leber ändert sich nichts.', 'Nothing changes in the liver.')],
  muskel: [L('Die Adern in den Muskeln werden enger.', 'The vessels in the muscles narrow.'), L('Die Muskeln bauen sofort neue Fasern auf.', 'The muscles build new fibres at once.'), L('An den Muskeln ändert sich nichts.', 'Nothing changes in the muscles.')],
  verdauung: [L('Der Darm bewegt sich schneller.', 'The intestine moves faster.'), L('Der Darm gibt Adrenalin ab.', 'The intestine releases adrenaline.'), L('Am Darm ändert sich nichts.', 'Nothing changes in the intestine.')],
};
