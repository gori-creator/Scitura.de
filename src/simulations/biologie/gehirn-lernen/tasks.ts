/** Übungsaufgaben „Gehirn und Lernen“: sieben Arten je Niveau. */
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { ACTS, AREA_OF, AREAS, chunks, reaction, type Act } from './model';
import { ACT, ACT_PIC, AREA, AREA_TEXT } from './names';

export type TaskKind = 'bereich' | 'aufgabe' | 'reflex' | 'weg' | 'stuecke' | 'plan' | 'aussage' | 'lineal' | 'geschwindigkeit' | 'vergleich' | 'kurve' | 'synapse' | 'faktor' | 'versuch';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['bereich', 'aufgabe', 'reflex', 'weg', 'stuecke', 'plan', 'aussage'],
  erhoeht: ['lineal', 'geschwindigkeit', 'vergleich', 'kurve', 'synapse', 'faktor', 'versuch'],
};
export type TaskFigure = { pic: string };

interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  pic?: string;
}
const REFLEX: readonly Pair[] = [
  { q: L('Warum ist der Kniesehnenreflex so schnell?', 'Why is the knee-jerk reflex so fast?'), right: L('Das Rückenmark schaltet um, ohne auf das Gehirn zu warten.', 'The spinal cord switches without waiting for the brain.'), wrong: [L('Das Gehirn denkt dabei besonders schnell.', 'The brain thinks especially fast.'), L('Der Muskel braucht keinen Nerv.', 'The muscle needs no nerve.'), L('Das Bein sieht den Hammer kommen.', 'The leg sees the hammer coming.')], why: L('Der Weg ist kurz und hat nur eine Umschaltstelle. Das Gehirn erfährt erst danach davon.', 'The path is short and has only one switching point. The brain learns about it only afterwards.') },
  { q: L('Was ist ein Reflex?', 'What is a reflex?'), right: L('eine schnelle, immer gleiche Reaktion auf einen Reiz', 'a fast reaction to a stimulus that is always the same'), wrong: [L('eine Bewegung, die man lange geplant hat', 'a movement planned for a long time'), L('eine Erinnerung an früher', 'a memory of the past'), L('eine gelernte Vokabel', 'a word that has been learned')], why: L('Reflexe laufen ab, ohne dass wir uns dafür entscheiden.', 'Reflexes happen without us deciding.') },
  { q: L('Welches Beispiel ist ein Reflex?', 'Which example is a reflex?'), right: L('Das Auge schließt sich, wenn etwas darauf zufliegt.', 'The eye closes when something flies towards it.'), wrong: [L('Du hebst im Unterricht die Hand.', 'You raise your hand in class.'), L('Du bremst mit dem Rad an der Ampel.', 'You brake your bike at the traffic lights.'), L('Du löst eine Rechenaufgabe.', 'You solve a maths problem.')], why: L('Der Lidschlussreflex schützt das Auge. Die anderen Handlungen sind bewusst.', 'The blink reflex protects the eye. The other actions are conscious.') },
];
const PLAN: readonly Pair[] = [
  { pic: 'buch', q: L('Du hast 60 Minuten für Vokabeln, der Test ist in zwei Wochen. Was hilft am meisten?', 'You have 60 minutes for words, and the test is in two weeks. What helps most?'), right: L('viermal 15 Minuten an verschiedenen Tagen', 'four times 15 minutes on different days'), wrong: [L('60 Minuten am ersten Tag', '60 minutes on the first day'), L('einmal 15 Minuten, dann nie wieder', '15 minutes once, then never again'), L('die Liste nur unter das Kopfkissen legen', 'just putting the list under the pillow')], why: L('Verteiltes Wiederholen bremst das Vergessen stärker als Lernen am Stück.', 'Spaced repetition slows forgetting more than learning in one go.') },
  { pic: 'buch', q: L('Welche Art zu wiederholen prägt Vokabeln meist am besten ein?', 'Which way of repeating usually makes words stick best?'), right: L('sich selbst abfragen', 'testing yourself'), wrong: [L('die Liste nur anschauen', 'just looking at the list'), L('die Liste schön ausmalen', 'colouring the list nicely'), L('beim Lernen ein Video schauen', 'watching a video while learning')], why: L('Beim Abfragen holst du das Wort selbst aus dem Gedächtnis. Das stärkt die Erinnerung.', 'When testing yourself you retrieve the word from memory. That strengthens the memory.') },
];
const TRUE = [
  L('Beim Lernen verändern sich Verbindungen zwischen Nervenzellen.', 'Learning changes connections between nerve cells.'),
  L('Auch im Schlaf ist das Gehirn aktiv.', 'The brain is active during sleep too.'),
  L('Bei fast jeder Tätigkeit arbeiten mehrere Bereiche zusammen.', 'In almost every activity several areas work together.'),
] as const;
const FALSE = [
  L('Wir nutzen nur 10 % unseres Gehirns.', 'We use only 10 % of our brain.'),
  L('Das Gehirn ist ein Muskel.', 'The brain is a muscle.'),
  L('Ein größeres Gehirn macht immer klüger.', 'A larger brain always makes you cleverer.'),
  L('Erwachsene können nichts mehr lernen.', 'Adults can no longer learn anything.'),
  L('Jeder Gedanke entsteht im Rückenmark.', 'Every thought arises in the spinal cord.'),
] as const;
const COMPARE: readonly Pair[] = [
  { q: L('Was haben Reflex und bewusste Reaktion gemeinsam?', 'What do a reflex and a conscious reaction have in common?'), right: L('Ein Reiz löst Signale in Nerven aus, am Ende arbeitet ein Muskel.', 'A stimulus triggers signals in nerves, and in the end a muscle works.'), wrong: [L('Beide brauchen eine Entscheidung im Großhirn.', 'Both need a decision in the cerebrum.'), L('Beide dauern gleich lang.', 'Both take the same time.'), L('Beide muss man lernen.', 'Both have to be learned.')], why: L('Der Unterschied liegt dazwischen: Umschalten im Rückenmark oder Verarbeiten im Gehirn.', 'The difference lies in between: switching in the spinal cord or processing in the brain.') },
  { q: L('Die Nerven leiten fast gleich schnell. Warum dauert eine bewusste Reaktion trotzdem viel länger?', 'The nerves conduct at almost the same speed. Why does a conscious reaction still take much longer?'), right: L('Das Gehirn verarbeitet das Signal über sehr viele Synapsen.', 'The brain processes the signal across very many synapses.'), wrong: [L('Der Weg zum Gehirn ist mehrere Kilometer lang.', 'The path to the brain is several kilometres long.'), L('Das Signal muss im Muskel umkehren.', 'The signal has to turn round in the muscle.'), L('Im Gehirn gibt es keine Nervenzellen.', 'There are no nerve cells in the brain.')], why: L('Im Modell brauchen Erkennen und Entscheiden 90 von 180 ms.', 'In the model, recognising and deciding take 90 of 180 ms.') },
];
const CURVE: readonly Pair[] = [
  { pic: 'buch', q: L('Wie verläuft das Vergessen sinnloser Silben ohne Wiederholung?', 'How does forgetting of nonsense syllables proceed without repetition?'), right: L('erst schnell, dann immer langsamer', 'fast at first, then more and more slowly'), wrong: [L('jeden Tag gleich viel', 'the same amount every day'), L('erst langsam, dann immer schneller', 'slowly at first, then faster and faster'), L('gar nicht, bis nach 30 Tagen alles weg ist', 'not at all until everything is gone after 30 days')], why: L('So fand es Ebbinghaus 1885 im Selbstversuch. Sinnvolle Inhalte behalten wir besser.', 'This is what Ebbinghaus found in 1885 in an experiment on himself. We remember meaningful content better.') },
  { pic: 'buch', q: L('Was zeigt die Kurve nach jeder verteilten Wiederholung?', 'What does the curve show after each spaced repetition?'), right: L('Sie fällt danach flacher ab als vorher.', 'It then falls less steeply than before.'), wrong: [L('Sie fällt danach steiler ab.', 'It then falls more steeply.'), L('Sie bleibt für immer bei 100 %.', 'It stays at 100 % forever.'), L('Sie ändert sich nicht.', 'It does not change.')], why: L('Jede Wiederholung stärkt die Gedächtnisspur.', 'Each repetition strengthens the memory trace.') },
];
const SYN: readonly Pair[] = [
  { q: L('Was kann beim Lernen an einer Synapse geschehen?', 'What can happen at a synapse during learning?'), right: L('Die empfangende Zelle baut mehr Empfänger ein.', 'The receiving cell adds more receptors.'), wrong: [L('Die Zellen verschmelzen zu einer.', 'The cells merge into one.'), L('Der Spalt füllt sich mit Blut.', 'The gap fills with blood.'), L('Die Nervenzelle wird zum Muskel.', 'The nerve cell becomes a muscle.')], why: L('Dadurch wirkt dieselbe Menge Botenstoff stärker. Das heißt neuronale Plastizität.', 'So the same amount of messenger has a stronger effect. This is called neuronal plasticity.') },
  { q: L('Was bedeutet neuronale Plastizität?', 'What does neuronal plasticity mean?'), right: L('Das Gehirn verändert seine Verbindungen durch Erfahrung.', 'The brain changes its connections through experience.'), wrong: [L('Nervenzellen bestehen aus Kunststoff.', 'Nerve cells consist of plastic.'), L('Das Gehirn wächst bei jeder Übung sichtbar.', 'The brain grows visibly with every practice.'), L('Verbindungen bleiben lebenslang gleich.', 'Connections stay the same for life.')], why: L('Häufig benutzte Verbindungen werden stärker, wenig benutzte schwächer.', 'Connections used often become stronger, those used little become weaker.') },
];
const TEST: readonly Pair[] = [
  { q: L('Du willst prüfen, ob Musik die Reaktionszeit ändert. Welcher Versuch ist fair?', 'You want to test whether music changes reaction time. Which experiment is fair?'), right: L('dieselben Personen je zehnmal mit und ohne Musik testen', 'test the same people ten times each with and without music'), wrong: [L('eine Person einmal mit Musik testen', 'test one person once with music'), L('Kinder mit Musik, Erwachsene ohne Musik testen', 'test children with music, adults without music'), L('nur den besten Versuch aufschreiben', 'write down only the best attempt')], why: L('Nur die Musik darf sich ändern. Viele Messungen gleichen zufällige Schwankungen aus.', 'Only the music may change. Many measurements even out random variation.') },
  { q: L('Warum misst man die Reaktionszeit mehrmals und bildet den Mittelwert?', 'Why is reaction time measured several times and averaged?'), right: L('Einzelne Messungen schwanken zufällig.', 'Single measurements vary randomly.'), wrong: [L('Der Mittelwert ist immer der kleinste Wert.', 'The mean is always the smallest value.'), L('Das Lineal fällt jedes Mal schneller.', 'The ruler falls faster each time.'), L('Nur so wird aus einer Reaktion ein Reflex.', 'This is the only way a reaction becomes a reflex.')], why: L('Der Mittelwert hängt weniger vom Zufall ab.', 'The mean depends less on chance.') },
];
const ORDER: readonly (readonly BiText[])[] = [
  [L('Sinnesorgan', 'sense organ'), L('Nerv', 'nerve'), L('Gehirn', 'brain'), L('Nerv', 'nerve'), L('Muskel', 'muscle')],
  [L('Muskel', 'muscle'), L('Nerv', 'nerve'), L('Gehirn', 'brain'), L('Nerv', 'nerve'), L('Sinnesorgan', 'sense organ')],
  [L('Gehirn', 'brain'), L('Sinnesorgan', 'sense organ'), L('Nerv', 'nerve'), L('Muskel', 'muscle'), L('Nerv', 'nerve')],
  [L('Sinnesorgan', 'sense organ'), L('Muskel', 'muscle'), L('Nerv', 'nerve'), L('Gehirn', 'brain'), L('Nerv', 'nerve')],
];
const chain = (c: readonly BiText[]): BiText => L(c.map((x) => x.de).join(' → '), c.map((x) => x.en).join(' → '));

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.pic ? { pic: p.pic } : undefined);
  };
  switch (kind) {
    case 'bereich': {
      const a: Act = ACTS[(round * 3) % ACTS.length]!;
      const c = AREA_OF[a];
      return choice(L(`${ACT[a].de}: Welcher Bereich des Gehirns ist besonders beteiligt?`, `${ACT[a].en}: which area of the brain is especially involved?`), AREA[c], mix(r, AREAS.filter((x) => x !== c)).slice(0, 3).map((x) => AREA[x]), L(`${AREA[c].de}: ${AREA_TEXT[c].de}.`, `${AREA[c].en}: ${AREA_TEXT[c].en}.`), { a }, { pic: ACT_PIC[a] });
    }
    case 'aufgabe': {
      const c = AREAS[(round * 5 + 4) % AREAS.length]!;
      return choice(L(`${AREA[c].de}: Was macht dieser Bereich vor allem?`, `${AREA[c].en}: what does this area mainly do?`), AREA_TEXT[c], mix(r, AREAS.filter((x) => x !== c)).slice(0, 3).map((x) => AREA_TEXT[x]), L('Die anderen Antworten beschreiben andere Bereiche.', 'The other answers describe other areas.'), { c });
    }
    case 'reflex':
      return ask(REFLEX);
    case 'weg':
      return choice(L('Du siehst einen Ball und schießt. Welchen Weg nimmt das Signal?', 'You see a ball and kick it. Which path does the signal take?'), chain(ORDER[0]!), ORDER.slice(1).map(chain), L('Erst nimmt ein Sinnesorgan den Reiz auf, am Ende arbeitet ein Muskel.', 'First a sense organ picks up the stimulus, in the end a muscle works.'), {}, { pic: 'fussball' });
    case 'stuecke': {
      const n = pick(r, [6, 9, 10, 12]);
      const c = chunks(n, true);
      return numeric(L(`Du merkst dir ${n} Ziffern in Dreiergruppen. Wie viele Stücke muss dein Arbeitsgedächtnis halten?`, `You remember ${n} digits in groups of three. How many chunks does your working memory have to hold?`), c, 0.01, '', L(n % 3 ? `${n} : 3 = ${num(n / 3, 'de', 2)}, also ${c} Gruppen. Die letzte ist nicht voll.` : `${n} : 3 = ${c}`, n % 3 ? `${n} ÷ 3 = ${num(n / 3, 'en', 2)}, so ${c} groups. The last one is not full.` : `${n} ÷ 3 = ${c}`), { n });
    }
    case 'plan':
      return ask(PLAN);
    case 'aussage':
      return choice(L('Welche Aussage stimmt?', 'Which statement is true?'), TRUE[round % TRUE.length]!, mix(r, FALSE).slice(0, 3), L('Die anderen Aussagen sind verbreitete Irrtümer.', 'The other statements are common mistakes.'));
    case 'lineal': {
      const s = pick(r, [10, 15, 20, 25, 30]);
      const t = Math.round(reaction(s));
      const w = num((2 * s) / 100 / 9.81, 'de', 4);
      return numeric(L(`Ein Lineal fällt ${s} cm, bevor es gefangen wird. Wie groß ist die Reaktionszeit in ms? Rechne t = √(2 · s : g) mit g = 9,81 m/s².`, `A ruler falls ${s} cm before it is caught. What is the reaction time in ms? Use t = √(2 · s ÷ g) with g = 9.81 m/s².`), t, 2, 'ms', L(`2 · ${num(s / 100, 'de', 2)} : 9,81 = ${w}. Die Wurzel ist ${num(t / 1000, 'de', 3)} s = ${t} ms.`, `2 · ${num(s / 100, 'en', 2)} ÷ 9.81 = ${w.replace(',', '.')}. The root is ${num(t / 1000, 'en', 3)} s = ${t} ms.`), { s });
    }
    case 'geschwindigkeit': {
      const d = pick(r, [0.6, 0.8, 1, 1.2]);
      const t = pick(r, [10, 12.5, 16, 20]);
      const v = (d / t) * 1000;
      return numeric(L(`Ein Signal legt in einem Nerv ${num(d, 'de', 1)} m in ${num(t, 'de', 1)} ms zurück. Wie schnell ist es in m/s?`, `A signal travels ${num(d, 'en', 1)} m in a nerve in ${num(t, 'en', 1)} ms. How fast is it in m/s?`), v, 0.11, 'm/s', L(`${num(d, 'de', 1)} m : ${num(t / 1000, 'de', 4)} s = ${num(v, 'de', 1)} m/s`, `${num(d, 'en', 1)} m ÷ ${num(t / 1000, 'en', 4)} s = ${num(v, 'en', 1)} m/s`), { d, t });
    }
    case 'vergleich':
      return ask(COMPARE);
    case 'kurve':
      return ask(CURVE);
    case 'synapse':
      return ask(SYN);
    case 'faktor': {
      const a = pick(r, [150, 180, 210, 240]);
      const k = num(a / 30, 'de', 1);
      return numeric(L(`Der Kniesehnenreflex dauert 30 ms, eine bewusste Reaktion ${a} ms. Wie viel Mal so lange dauert die bewusste Reaktion?`, `The knee-jerk reflex takes 30 ms, a conscious reaction ${a} ms. How many times as long does the conscious reaction take?`), a / 30, 0.01, '', L(`${a} : 30 = ${k}`, `${a} ÷ 30 = ${k}`), { a });
    }
    case 'versuch':
      return ask(TEST);
  }
});
