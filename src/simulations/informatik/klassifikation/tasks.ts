/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen und Beispiele wechseln mit der Aufgabennummer
 * (reproduzierbar).
 */
import { seededRandom } from '../../../sim-core';
import { shuffled, txt, type Txt } from './model';

export const TASK_COUNT = 12;
export const MAX_TASK = 999;

export interface KlTask {
  n: number;
  /** Art der Aufgabe 1 … TASK_COUNT. */
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort (0-basiert), sonst die gesuchte Zahl. */
  answer: number;
  /** Zahlenantwort in Prozent. */
  percent: boolean;
  solution: Txt;
}

/** Mischt Antworten; die erste ist die richtige. */
function choice(items: Txt[], rand: () => number): { options: Txt[]; answer: number } {
  const options = shuffled(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}

/** Eine Fälle-Sammlung für die Fehlerarten. */
const SITUATIONS: readonly { thing: Txt; positive: Txt; negative: Txt; said: readonly [Txt, Txt] }[] = [
  { thing: txt('Ein Spamfilter prüft eine Nachricht', 'A spam filter checks a message'), positive: txt('Spam', 'spam'), negative: txt('echte Post', 'real mail'), said: [txt('Spam', 'spam'), txt('echte Post', 'real mail')] },
  { thing: txt('Ein Rauchmelder misst in der Küche', 'A smoke detector measures in the kitchen'), positive: txt('ein Brand', 'a fire'), negative: txt('nur Kochdampf', 'only cooking steam'), said: [txt('Alarm (Brand)', 'alarm (fire)'), txt('kein Brand', 'no fire')] },
  { thing: txt('Eine Kamera prüft eine Schraube', 'A camera checks a screw'), positive: txt('die Schraube ist defekt', 'the screw is defective'), negative: txt('die Schraube ist in Ordnung', 'the screw is fine'), said: [txt('defekt', 'defective'), txt('in Ordnung', 'fine')] },
];

const FRUIT: readonly { a: Txt; b: Txt; av: number; bv: number; unit: string; what: Txt }[] = [
  { a: txt('Äpfel', 'apples'), b: txt('Birnen', 'pears'), av: 150, bv: 210, unit: 'g', what: txt('Gewicht', 'weight') },
  { a: txt('Katzen', 'cats'), b: txt('Hunde', 'dogs'), av: 25, bv: 55, unit: 'cm', what: txt('Schulterhöhe', 'shoulder height') },
  { a: txt('Muttern', 'nuts'), b: txt('Schrauben', 'screws'), av: 12, bv: 32, unit: 'mm', what: txt('Länge', 'length') },
];

/** Aufgabe Nummer n. */
export function makeTask(nr: number): KlTask {
  const n = Math.min(MAX_TASK, Math.max(1, Math.round(Number.isFinite(nr) ? nr : 1)));
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const rand = seededRandom(n * 211 + kind * 17 + 3);
  rand();
  const int = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
  const pick = <T>(list: readonly T[]): T => list[Math.floor(rand() * list.length)]!;
  const base = { n, kind, level: (kind <= 6 ? 'basic' : 'advanced') as KlTask['level'], options: null, percent: false };

  switch (kind) {
    case 1: {
      // N so wählen, dass der Anteil ganzzahlig ist
      const total = pick([20, 40, 60, 80, 100, 120, 200]);
      const train = pick([60, 70, 75, 80, 90]);
      const usable = total * train % 100 === 0 ? total : 200;
      const k = (usable * train) / 100;
      const m = usable - k;
      return {
        ...base,
        question: txt(`Es gibt ${usable} Beispiele. ${train} % werden zum Trainieren genommen, der Rest zum Testen. Wie viele Testbeispiele sind das?`, `There are ${usable} examples. ${train}% are used for training, the rest for testing. How many test examples is that?`),
        answer: m,
        solution: txt(`Training: ${usable} · ${train} : 100 = ${k}. Test: ${usable} − ${k} = ${m}.`, `Training: ${usable} · ${train} ÷ 100 = ${k}. Test: ${usable} − ${k} = ${m}.`),
      };
    }
    case 2: {
      const s = pick([
        txt('Du hast einem Modell 100 Fotos von Äpfeln und Birnen zum Lernen gegeben.', 'You have given a model 100 photos of apples and pears to learn from.'),
        txt('Ein Modell hat mit 500 E-Mails gelernt, Spam zu erkennen.', 'A model has learned to detect spam with 500 e-mails.'),
        txt('Eine Kamera hat mit 200 Fotos gelernt, Schrauben von Muttern zu unterscheiden.', 'A camera has learned to tell screws from nuts with 200 photos.'),
      ]);
      return {
        ...base,
        question: txt(`${s.de} Warum prüft man es danach mit anderen Beispielen als beim Lernen?`, `${s.en} Why is it checked afterwards with other examples than the ones used for learning?`),
        ...choice(
          [
            txt('Nur an neuen Beispielen sieht man, ob es auch Unbekanntes richtig einordnet.', 'Only new examples show whether it also classifies unknown cases correctly.'),
            txt('Die Lernbeispiele sind danach verbraucht und gelöscht.', 'The learning examples are used up and deleted afterwards.'),
            txt('Das Modell lernt beim Prüfen noch weiter und wird dabei besser.', 'The model keeps learning while it is checked and gets better.'),
            txt('Bei den Lernbeispielen kennt niemand die richtige Antwort.', 'Nobody knows the right answer for the learning examples.'),
          ],
          rand,
        ),
        solution: txt('Auf den Lernbeispielen kann ein Modell auch dann gut sein, wenn es sie nur auswendig kennt. Ob es verallgemeinert, zeigen erst neue Beispiele. Beim Testen wird nicht weitergelernt.', 'On the learning examples a model can be good even if it only knows them by heart. Only new examples show whether it generalises. No learning happens during testing.'),
      };
    }
    case 3: {
      const total = pick([20, 25, 50, 100]);
      const tp = int(3, Math.floor(total / 3));
      const fn = int(1, Math.floor(total / 6));
      const fp = int(1, Math.floor(total / 6));
      const tn = total - tp - fn - fp;
      const acc = ((tp + tn) * 100) / total;
      return {
        ...base,
        percent: true,
        question: txt(`Ein Modell wurde mit ${total} Beispielen getestet: richtig positiv ${tp}, falsch positiv ${fp}, falsch negativ ${fn}, richtig negativ ${tn}. Wie groß ist die Genauigkeit in Prozent?`, `A model was tested with ${total} examples: true positive ${tp}, false positive ${fp}, false negative ${fn}, true negative ${tn}. What is the accuracy in percent?`),
        answer: acc,
        solution: txt(`Richtig sind ${tp} + ${tn} = ${tp + tn} von ${total}. Genauigkeit: ${tp + tn} : ${total} = ${acc} %.`, `Correct are ${tp} + ${tn} = ${tp + tn} of ${total}. Accuracy: ${tp + tn} ÷ ${total} = ${acc}%.`),
      };
    }
    case 4: {
      const sit = pick(SITUATIONS);
      const real = rand() < 0.5;
      const said = rand() < 0.5;
      const names = [txt('richtig positiv', 'true positive'), txt('falsch positiv', 'false positive'), txt('falsch negativ', 'false negative'), txt('richtig negativ', 'true negative')];
      const right = real ? (said ? 0 : 2) : said ? 1 : 3;
      const reality = real ? sit.positive : sit.negative;
      const verdict = said ? sit.said[0] : sit.said[1];
      return {
        ...base,
        question: txt(`${sit.thing.de}. Positiv bedeutet hier „${sit.positive.de}“. Wirklich ist: ${reality.de}. Das Modell sagt: ${verdict.de}. Wie heißt dieser Fall?`, `${sit.thing.en}. Positive means “${sit.positive.en}” here. In reality: ${reality.en}. The model says: ${verdict.en}. What is this case called?`),
        ...choice([names[right]!, ...names.filter((_, i) => i !== right)], rand),
        solution: txt(`Das erste Wort sagt, ob das Modell recht hat (${real === said ? 'ja' : 'nein'}). Das zweite, was es gesagt hat (${said ? 'positiv' : 'negativ'}). Also: ${names[right]!.de}.`, `The first word says whether the model is right (${real === said ? 'yes' : 'no'}). The second says what it said (${said ? 'positive' : 'negative'}). So: ${names[right]!.en}.`),
      };
    }
    case 5: {
      const testPct = pick([48, 50, 55, 60, 62]);
      return {
        ...base,
        question: txt(`Ein Modell ordnet alle Trainingsbeispiele richtig ein (100 %), aber nur ${testPct} % der neuen Testbeispiele. Was zeigt das?`, `A model classifies all training examples correctly (100%), but only ${testPct}% of new test examples. What does this show?`),
        ...choice(
          [
            txt('Es hat die Trainingsbeispiele auswendig gelernt und verallgemeinert schlecht.', 'It has learned the training examples by heart and generalises badly.'),
            txt('Es ist perfekt, die Testbeispiele sind fehlerhaft.', 'It is perfect, the test examples must be faulty.'),
            txt('Es braucht gar keine Testdaten, 100 % genügt.', 'It needs no test data at all, 100% is enough.'),
            txt('Es versteht die Dinge genau, nur anders als wir.', 'It understands the things exactly, only differently from us.'),
          ],
          rand,
        ),
        solution: txt(`100 % auf Bekanntem sagt nichts über Neues. Der große Abstand zu ${testPct} % heißt: Das Modell hat sich Einzelfälle gemerkt (Überanpassung).`, `100% on known cases says nothing about new ones. The large gap to ${testPct}% means the model has memorised single cases (overfitting).`),
      };
    }
    case 6: {
      const f = pick(FRUIT);
      const mid = (f.av + f.bv) / 2;
      // Neuer Wert nie genau in der Mitte
      let x = int(f.av - 4, f.bv + 4);
      if (x === mid) x += 3;
      const nearA = x < mid;
      const right = nearA ? f.a : f.b;
      const wrong = nearA ? f.b : f.a;
      return {
        ...base,
        question: txt(`Ein Modell hat die Mittelwerte gelernt: ${f.a.de} ${f.av} ${f.unit}, ${f.b.de} ${f.bv} ${f.unit} (${f.what.de}). Es ordnet jedem neuen Wert die nähere Klasse zu. Was sagt es bei ${x} ${f.unit}?`, `A model has learned the averages: ${f.a.en} ${f.av} ${f.unit}, ${f.b.en} ${f.bv} ${f.unit} (${f.what.en}). It assigns each new value to the nearer class. What does it say for ${x} ${f.unit}?`),
        ...choice([right, wrong], rand),
        solution: txt(`Abstand zu ${f.a.de}: ${Math.abs(x - f.av)} ${f.unit}, zu ${f.b.de}: ${Math.abs(x - f.bv)} ${f.unit}. Näher sind die ${right.de}.`, `Distance to ${f.a.en}: ${Math.abs(x - f.av)} ${f.unit}, to ${f.b.en}: ${Math.abs(x - f.bv)} ${f.unit}. The ${right.en} are nearer.`),
      };
    }
    case 7: {
      const pos = pick([4, 5, 10, 20, 25, 50]);
      const tp = int(1, pos);
      const fn = pos - tp;
      const fp = int(0, 12);
      const rec = (tp * 100) / pos;
      return {
        ...base,
        percent: true,
        question: txt(`Beim Test: richtig positiv ${tp}, falsch negativ ${fn}, falsch positiv ${fp}. Wie groß ist die Trefferquote (Recall) in Prozent?`, `In the test: true positive ${tp}, false negative ${fn}, false positive ${fp}. What is the recall in percent?`),
        answer: rec,
        solution: txt(`Alle wirklich positiven: ${tp} + ${fn} = ${pos}. Trefferquote: ${tp} : ${pos} = ${rec} %. Die falsch positiven zählen hier nicht.`, `All real positives: ${tp} + ${fn} = ${pos}. Recall: ${tp} ÷ ${pos} = ${rec}%. False positives do not count here.`),
      };
    }
    case 8: {
      const said = pick([4, 5, 10, 20, 25, 50]);
      const tp = int(1, said);
      const fp = said - tp;
      const fn = int(0, 12);
      const pre = (tp * 100) / said;
      return {
        ...base,
        percent: true,
        question: txt(`Beim Test: richtig positiv ${tp}, falsch positiv ${fp}, falsch negativ ${fn}. Wie groß ist die Präzision in Prozent?`, `In the test: true positive ${tp}, false positive ${fp}, false negative ${fn}. What is the precision in percent?`),
        answer: pre,
        solution: txt(`Alle als positiv gemeldeten: ${tp} + ${fp} = ${said}. Präzision: ${tp} : ${said} = ${pre} %. Die falsch negativen zählen hier nicht.`, `All reported as positive: ${tp} + ${fp} = ${said}. Precision: ${tp} ÷ ${said} = ${pre}%. False negatives do not count here.`),
      };
    }
    case 9: {
      const total = pick([20, 50, 100, 200, 500]);
      const pct = pick([2, 4, 5, 8, 10]);
      // Anteil ganzzahlig: bei kleinen Mengen auf 5 % oder 10 % ausweichen
      const rate = (total * pct) % 100 === 0 ? pct : total >= 50 ? 10 : 5;
      const k = (total * rate) / 100;
      const acc = 100 - rate;
      return {
        ...base,
        percent: true,
        question: txt(`Von ${total} Teilen ${k === 1 ? 'ist' : 'sind'} ${k} defekt. Ein „Modell“ sagt immer „in Ordnung“. Wie groß ist seine Genauigkeit in Prozent?`, `Of ${total} parts ${k} ${k === 1 ? 'is' : 'are'} defective. A “model” always says “fine”. What is its accuracy in percent?`),
        answer: acc,
        solution: txt(`Richtig sind alle ${total - k} guten Teile, falsch ${k === 1 ? 'ist das eine defekte' : `die ${k} defekten`}. ${total - k} : ${total} = ${acc} %. Die Trefferquote ist 0 %: Es findet kein defektes Teil.`, `All ${total - k} good parts are right, the ${k === 1 ? 'one defective part is' : `${k} defective ones`} wrong. ${total - k} ÷ ${total} = ${acc}%. Recall is 0%: it finds no defective part.`),
      };
    }
    case 10: {
      const lower = rand() < 0.5;
      const sit = pick([txt('Rauchmelder', 'smoke detector'), txt('Spamfilter', 'spam filter'), txt('Prüfgerät für Teile', 'testing device for parts')]);
      const effectLower = txt('Es findet mindestens so viele echte Fälle wie vorher, meldet aber eher öfter falschen Alarm.', 'It finds at least as many real cases as before, but tends to raise more false alarms.');
      const effectHigher = txt('Es gibt höchstens so viele Fehlalarme wie vorher, übersieht aber eher mehr echte Fälle.', 'There are at most as many false alarms as before, but it tends to miss more real cases.');
      const others = [
        txt('Alle Fehler werden weniger.', 'All errors become fewer.'),
        txt('Nichts ändert sich, der Schwellenwert ist nur eine Anzeige.', 'Nothing changes, the threshold is only a display.'),
      ];
      return {
        ...base,
        question: txt(`Ein ${sit.de} meldet „positiv“, wenn der Messwert mindestens den Schwellenwert erreicht. Der Schwellenwert wird ${lower ? 'gesenkt' : 'erhöht'}. Was passiert?`, `A ${sit.en} reports “positive” if the measurement reaches at least the threshold. The threshold is ${lower ? 'lowered' : 'raised'}. What happens?`),
        ...choice([lower ? effectLower : effectHigher, lower ? effectHigher : effectLower, ...others], rand),
        solution: txt(
          lower ? 'Bei niedrigerem Schwellenwert wird mehr gemeldet: Trefferquote steigt oder bleibt gleich, falsch positive werden nicht weniger.' : 'Bei höherem Schwellenwert wird weniger gemeldet: falsch positive werden nicht mehr, die Trefferquote sinkt oder bleibt gleich.',
          lower ? 'With a lower threshold more is reported: recall rises or stays, false positives do not become fewer.' : 'With a higher threshold less is reported: false positives do not become more, recall falls or stays.',
        ),
      };
    }
    case 11: {
      const g = pick([
        { s: txt('Im Training gab es nur grüne Äpfel und Birnen. Rote Äpfel werden oft für Birnen gehalten.', 'The training had only green apples and pears. Red apples are often taken for pears.'), miss: txt('rote Äpfel', 'red apples') },
        { s: txt('Im Training gab es nur große Hunde und Katzen. Kleine Hunde werden oft für Katzen gehalten.', 'The training had only large dogs and cats. Small dogs are often taken for cats.'), miss: txt('kleine Hunde', 'small dogs') },
        { s: txt('Schrauben wurden nur bei Tag fotografiert, Muttern nur bei Nacht. Nachts werden Schrauben oft für Muttern gehalten.', 'Screws were only photographed by day, nuts only by night. At night screws are often taken for nuts.'), miss: txt('Schrauben bei Nacht und Muttern bei Tag', 'screws by night and nuts by day') },
      ]);
      return {
        ...base,
        question: txt(`${g.s.de} Was hilft am besten?`, `${g.s.en} What helps best?`),
        ...choice(
          [
            txt(`Beispiele aus der Lücke (${g.miss.de}) ins Training aufnehmen, neu trainieren und je Gruppe prüfen.`, `Add examples from the gap (${g.miss.en}) to the training, retrain and check per group.`),
            txt('Noch viel mehr Beispiele von den Gruppen sammeln, die schon da sind.', 'Collect many more examples of the groups that are already there.'),
            txt('Die schwierigen Beispiele aus den Testdaten streichen.', 'Remove the difficult examples from the test data.'),
            txt('Nur noch die gesamte Genauigkeit angeben, nicht je Gruppe.', 'Report only the overall accuracy, not per group.'),
          ],
          rand,
        ),
        solution: txt('Das Modell kann nur lernen, was in den Daten steckt. Mehr vom Vorhandenen schließt die Lücke nicht; Streichen oder nur Gesamtwerte verstecken sie nur.', 'The model can only learn what is in the data. More of what is there does not close the gap; removing cases or showing only totals just hides it.'),
      };
    }
    default: {
      const c = pick([
        {
          q: txt('Das Modell ist schlecht, weil im Training nur sehr kleine Früchte vorkamen. Man sammelt nun zehnmal so viele kleine Früchte. Was ist zu erwarten?', 'The model is bad because only very small fruit occurred in training. Now ten times as many small fruit are collected. What can be expected?'),
          a: txt('Der Fehler bleibt ungefähr gleich, weil die großen Früchte weiter fehlen.', 'The error stays about the same, because the large fruit are still missing.'),
        },
        {
          q: txt('Viele Beschriftungen sind vertauscht, und das Verfahren „antworte wie das ähnlichste Beispiel“ übernimmt jede davon. Man sammelt doppelt so viele Beispiele mit gleichem Anteil falscher Beschriftungen. Was ist zu erwarten?', 'Many labels are swapped and the method “answer like the most similar example” copies each of them. Twice as many examples with the same share of errors are collected. What can be expected?'),
          a: txt('Der Fehler bleibt hoch, weil ein Teil der Nachbarn weiterhin falsch beschriftet ist.', 'The error stays high, because some neighbours are still labelled wrongly.'),
        },
        {
          q: txt('Ein Modell wurde nur mit 4 Beispielen trainiert. Man sammelt 100 passende, richtig beschriftete Beispiele. Was ist zu erwarten?', 'A model was trained with only 4 examples. 100 suitable, correctly labelled examples are collected. What can be expected?'),
          a: txt('Der Fehler sinkt deutlich, bleibt aber wegen der Überschneidung der Klassen über null.', 'The error drops clearly but stays above zero because the classes overlap.'),
        },
      ]);
      return {
        ...base,
        question: c.q,
        ...choice(
          [
            c.a,
            txt('Der Fehler sinkt immer auf null, wenn die Datenmenge groß genug ist.', 'The error always falls to zero if there is enough data.'),
            txt('Der Fehler steigt, weil mehr Daten das Modell verwirren.', 'The error rises, because more data confuse the model.'),
          ],
          rand,
        ),
        solution: txt('Mehr Daten helfen nur, wenn sie passen und richtig beschriftet sind. Überschneiden sich die Klassen, bleibt immer ein Rest.', 'More data help only if they are suitable and correctly labelled. If the classes overlap, some error always remains.'),
      };
    }
  }
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

/** Antwort prüfen: Auswahlnummer (ab 1) oder Zahl; „90 %“ und „90,0“ sind erlaubt. */
export function checkTask(t: KlTask, input: string): Verdict {
  const raw = input.trim().replace(/\s*%$/, '').replace(',', '.').trim();
  if (!/^\d{1,6}(\.\d{1,3})?$/.test(raw)) return 'invalid';
  const v = Number(raw);
  if (t.options) {
    if (!Number.isInteger(v) || v < 1 || v > t.options.length) return 'invalid';
    return v - 1 === t.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - t.answer) < 1e-9 ? 'ok' : 'wrong';
}
