/**
 * Übungsaufgaben „Auge und Sehen“: sieben Arten im Grundniveau, sieben im erhöhten
 * Niveau. Zahlen, Bilder und falsche Antworten wechseln mit der Aufgabennummer.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { BLIND_DEG, blindDistance, maxAccommodation, neededPower, type PartId } from './model';
import { STRINGS, type TextKey } from './strings';

export type Loc = { de: string; en: string };
export type Level = 'grund' | 'erhoeht';
export type TaskKind = 'teil' | 'funktion' | 'naheinstellung' | 'zellen' | 'folge' | 'aussage' | 'fleck' | 'brechkraft' | 'nahpunkt' | 'flaeche' | 'fernpunkt' | 'brille' | 'abstand' | 'deutung';

export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['teil', 'funktion', 'naheinstellung', 'zellen', 'folge', 'aussage', 'fleck'],
  erhoeht: ['brechkraft', 'nahpunkt', 'flaeche', 'fernpunkt', 'brille', 'abstand', 'deutung'],
};

export type TaskFigure = { type: 'liste'; items: readonly Loc[] } | { type: 'teil'; part: PartId } | { type: 'pupillen'; mm: readonly number[] } | { type: 'zeichen'; marks: number } | { type: 'auge'; acc: number };

export interface EyeTask {
  n: number;
  level: Level;
  kind: TaskKind;
  question: Loc;
  choices: Loc[] | null;
  /** Nummer der richtigen Antwort (ab 1) oder Zahlenwert */
  answer: number;
  tol: number;
  unit?: string;
  solution: Loc;
  figure?: TaskFigure;
  /** Ausgangswerte, mit denen Tests die Lösung nachrechnen */
  data: Record<string, number | string>;
}

const L = (de: string, en: string): Loc => ({ de, en });
const T = (k: TextKey): Loc => ({ de: STRINGS.de[k]!, en: STRINGS.en[k]! });
type Rand = () => number;

function mix<A>(r: Rand, items: readonly A[]): A[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Zahl in beiden Sprachen, ohne überflüssige Nullen */
export function num(x: number, lang: 'de' | 'en', digits = 2): string {
  const s = String(Number(x.toFixed(digits))).replace('-', '−');
  return lang === 'de' ? s.replace('.', ',') : s;
}

interface Question {
  q: Loc;
  right: Loc;
  wrong: readonly Loc[];
  why: Loc;
}
type Row = readonly [string, string, Loc, readonly Loc[], Loc];
const questions = (rows: readonly Row[]): Question[] => rows.map(([de, en, right, wrong, why]) => ({ q: L(de, en), right, wrong, why }));

export const TEIL_PARTS: readonly PartId[] = ['hornhaut', 'iris', 'linse', 'netzhaut', 'nerv', 'muskel', 'glaskoerper', 'lederhaut', 'aderhaut', 'gelb'];
const PART = (id: PartId): Loc => T(`p_${id}` as TextKey);

const FUNCTIONS = questions([
  ['Welcher Teil bricht das Licht am stärksten?', 'Which part bends light the most?', PART('hornhaut'), [PART('linse'), PART('iris'), PART('netzhaut')], L('Die Hornhaut liefert rund zwei Drittel der Brechkraft.', 'The cornea provides about two thirds of the refractive power.')],
  ['Welcher Teil macht aus Licht elektrische Signale?', 'Which part turns light into electrical signals?', PART('netzhaut'), [PART('lederhaut'), PART('aderhaut'), PART('hornhaut')], L('Stäbchen und Zapfen in der Netzhaut tun das.', 'Rods and cones in the retina do that.')],
  ['Welcher Teil regelt, wie viel Licht ins Auge fällt?', 'Which part controls how much light enters the eye?', PART('iris'), [PART('linse'), PART('glaskoerper'), PART('nerv')], L('Die Iris macht die Pupille enger oder weiter.', 'The iris makes the pupil narrower or wider.')],
  ['Welcher Teil leitet die Signale zum Gehirn?', 'Which part carries the signals to the brain?', PART('nerv'), [PART('zonula'), PART('muskel'), PART('aderhaut')], L('Der Sehnerv hat etwa 1 Million Fasern.', 'The optic nerve has about 1 million fibres.')],
  ['Welcher Teil versorgt die Netzhaut mit Blut?', 'Which part supplies the retina with blood?', PART('aderhaut'), [PART('lederhaut'), PART('hornhaut'), PART('glaskoerper')], L('Die Aderhaut enthält viele Blutgefäße.', 'The choroid contains many blood vessels.')],
  ['Wo ist das Sehen am schärfsten?', 'Where is vision sharpest?', PART('gelb'), [PART('blind'), PART('iris'), PART('lederhaut')], L('Im gelben Fleck liegen die Zapfen sehr dicht.', 'Cones are packed very densely in the yellow spot.')],
]);

const NEAR = questions([
  [
    'Du schaust auf ein Buch ganz nah. Was passiert im Auge?',
    'You look at a book very close. What happens in the eye?',
    L('Muskel angespannt, Fasern locker, Linse rund', 'muscle contracted, fibres slack, lens round'),
    [L('Muskel angespannt, Fasern straff, Linse flach', 'muscle contracted, fibres taut, lens flat'), L('Muskel entspannt, Fasern locker, Linse flach', 'muscle relaxed, fibres slack, lens flat'), L('Muskel entspannt, Fasern straff, Linse rund', 'muscle relaxed, fibres taut, lens round')],
    L('Der Ringmuskel zieht sich zusammen. Die Fasern hängen locker, und die elastische Linse wird rund.', 'The ciliary muscle contracts. The fibres slacken and the elastic lens becomes round.'),
  ],
  [
    'Du schaust vom Buch zu einem Baum in der Ferne. Was passiert?',
    'You look from the book to a distant tree. What happens?',
    L('Muskel entspannt, Fasern straff, Linse flach', 'muscle relaxed, fibres taut, lens flat'),
    [L('Muskel entspannt, Fasern locker, Linse rund', 'muscle relaxed, fibres slack, lens round'), L('Muskel angespannt, Fasern straff, Linse flach', 'muscle contracted, fibres taut, lens flat'), L('Muskel angespannt, Fasern locker, Linse rund', 'muscle contracted, fibres slack, lens round')],
    L('In der Ferne entspannt der Ringmuskel. Die Fasern sind straff und ziehen die Linse flacher.', 'For far vision the ciliary muscle relaxes. The fibres are taut and pull the lens flatter.'),
  ],
  [
    'Wer zieht die Linse beim Fernsehen flach?',
    'What pulls the lens flat for far vision?',
    L('die straffen Zonulafasern', 'the taut zonular fibres'),
    [L('die weiche Iris des Auges', 'the soft iris of the eye'), L('die dunkle Aderhaut hinten', 'the dark choroid at the back'), L('der Glaskörper von hinten', 'the vitreous body from behind')],
    L('Ist der Ringmuskel entspannt, ziehen die Zonulafasern die Linse flach.', 'When the ciliary muscle is relaxed, the zonular fibres pull the lens flat.'),
  ],
]);

const CELLS = questions([
  ['Welche Zellen arbeiten bei Sternenlicht fast allein?', 'Which cells work almost alone in starlight?', L('die Stäbchen', 'the rods'), [L('die Zapfen', 'the cones'), L('die Irismuskeln', 'the iris muscles'), L('die Zonulafasern', 'the zonular fibres')], L('Stäbchen sind sehr lichtempfindlich, sehen aber keine Farben.', 'Rods are very sensitive to light but see no colours.')],
  ['Welche Zellen ermöglichen das Farbensehen?', 'Which cells make colour vision possible?', L('drei Arten von Zapfen', 'three kinds of cones'), [L('drei Arten von Stäbchen', 'three kinds of rods'), L('zwei Arten von Linsen', 'two kinds of lenses'), L('eine Art von Stäbchen', 'one kind of rod')], L('Die drei Zapfentypen reagieren am stärksten bei etwa 420, 535 und 565 nm.', 'The three cone types respond most at about 420, 535 and 565 nm.')],
  ['Was liegt in der Mitte des gelben Flecks?', 'What lies in the centre of the yellow spot?', L('nur Zapfen, dicht gepackt', 'only cones, densely packed'), [L('nur Stäbchen, dicht gepackt', 'only rods, densely packed'), L('Stäbchen und Zapfen gemischt', 'rods and cones mixed'), L('gar keine Sehzellen dort', 'no light cells at all there')], L('Darum sieht man nachts einen schwachen Stern besser, wenn man etwas an ihm vorbeischaut.', 'That is why you see a faint star better at night if you look slightly past it.')],
  ['Von welchen Sehzellen gibt es viel mehr?', 'Of which light cells are there far more?', L('von den Stäbchen', 'of the rods'), [L('von den Zapfen', 'of the cones'), L('beide gleich viele', 'about the same number'), L('von den Nervenfasern', 'of the nerve fibres')], L('Etwa 120 Millionen Stäbchen stehen 6 Millionen Zapfen gegenüber.', 'About 120 million rods compare with 6 million cones.')],
]);

export const LIGHT_PATH: readonly PartId[] = ['hornhaut', 'kammer', 'pupille', 'linse', 'glaskoerper', 'netzhaut'];

const STATEMENTS: readonly { right: Loc; wrong: readonly Loc[] }[] = [
  {
    right: L('Die Pupille ist ein Loch in der Iris.', 'The pupil is a hole in the iris.'),
    wrong: [L('Die Pupille ist ein schwarzer Fleck.', 'The pupil is a black spot on top.'), L('Die Pupille ist eine kleine Linse.', 'The pupil is a small lens inside.'), L('Die Pupille ist ein Teil der Netzhaut.', 'The pupil is a part of the retina.')],
  },
  {
    right: L('Licht fällt vom Gegenstand ins Auge.', 'Light falls from the object into the eye.'),
    wrong: [L('Das Auge sendet Sehstrahlen aus.', 'The eye sends out rays of sight.'), L('Die Linse erzeugt selbst das Licht.', 'The lens produces the light itself.'), L('Der Sehnerv leuchtet in das Auge.', 'The optic nerve shines into the eye.')],
  },
  {
    right: L('Die Hornhaut bricht stärker als die Linse.', 'The cornea bends more than the lens.'),
    wrong: [L('Die Linse bricht stärker als die Hornhaut.', 'The lens bends more than the cornea.'), L('Nur die Linse bricht das Licht im Auge.', 'Only the lens bends light in the eye.'), L('Nur die Netzhaut bricht das Licht.', 'Only the retina bends the light.')],
  },
  {
    right: L('Das Netzhautbild steht auf dem Kopf.', 'The image on the retina is upside down.'),
    wrong: [L('Das Netzhautbild steht immer aufrecht.', 'The image on the retina is always upright.'), L('Im Auge wird das Bild wieder gedreht.', 'The image is turned round inside the eye.'), L('Auf der Netzhaut entsteht kein Bild.', 'No image forms on the retina at all.')],
  },
];

const DOT: readonly Question[] = questions([
  [
    'Warum verschwindet beim Versuch ein Punkt?',
    'Why does a dot disappear in the experiment?',
    L('Sein Bild fällt dorthin, wo keine Sehzellen sind.', 'Its image falls where there are no light cells.'),
    [L('Die Linse kann so weit außen nicht mehr scharf stellen.', 'The lens can no longer focus that far out.'), L('Die Iris verdeckt das Licht von der Seite komplett.', 'The iris completely blocks light from the side.'), L('Das Auge sendet in diese Richtung keine Strahlen.', 'The eye sends no rays in that direction.')],
    L('Am blinden Fleck verlässt der Sehnerv das Auge. Das Gehirn füllt die Lücke mit dem Hintergrund.', 'The optic nerve leaves the eye at the blind spot. The brain fills the gap with the background.'),
  ],
  [
    'Warum merkt man den blinden Fleck meist nicht?',
    'Why do we usually not notice the blind spot?',
    L('Das andere Auge und das Gehirn ergänzen die Lücke.', 'The other eye and the brain fill in the gap.'),
    [L('Die Linse bündelt das Licht um die Lücke herum.', 'The lens bends the light round the gap.'), L('Die Netzhaut hat dort besonders viele Zapfen.', 'The retina has especially many cones there.'), L('Er liegt genau in der Mitte des gelben Flecks.', 'It lies exactly in the middle of the yellow spot.')],
    L('Das zweite Auge sieht die Stelle, und das Gehirn ergänzt das Bild.', 'The second eye sees the place and the brain completes the picture.'),
  ],
]);

const MEANING = questions([
  [
    'Warum siehst du nachts keine Farben?',
    'Why do you see no colours at night?',
    L('Die Zapfen reagieren bei wenig Licht kaum.', 'Cones hardly respond in little light.'),
    [L('Die Stäbchen reagieren bei wenig Licht kaum.', 'Rods hardly respond in little light.'), L('Die Pupille filtert die Farben aus dem Licht.', 'The pupil filters colours out of the light.'), L('Die Linse wird im Dunkeln undurchsichtig.', 'The lens turns opaque in the dark.')],
    L('Im Dunkeln arbeiten fast nur die Stäbchen. Sie liefern nur ein Signal für hell und dunkel.', 'In the dark almost only the rods work. They give only a signal for light and dark.'),
  ],
  [
    'Du gehst aus dem Hellen in einen dunklen Keller. Nach 30 min siehst du viel mehr. Warum?',
    'You go from bright light into a dark cellar. After 30 min you see much more. Why?',
    L('Vor allem die Netzhaut wird empfindlicher.', 'Mainly the retina becomes more sensitive.'),
    [L('Vor allem die Pupille wird riesengroß.', 'Mainly the pupil becomes enormous.'), L('Vor allem die Hornhaut wird gewölbter.', 'Mainly the cornea becomes more curved.'), L('Vor allem der Sehnerv wird schneller.', 'Mainly the optic nerve becomes faster.')],
    L('Die Pupille lässt nur etwa 16-mal so viel Licht durch. Die Anpassung der Netzhaut ist viel größer.', 'The pupil only lets in about 16 times more light. The adaptation of the retina is far larger.'),
  ],
  [
    'Ein 60-jähriger Mensch hält die Zeitung weit weg. Warum?',
    'A 60-year-old holds the newspaper far away. Why?',
    L('Die Linse kann sich kaum noch runden.', 'The lens can hardly become round any more.'),
    [L('Der Augapfel ist plötzlich sehr kurz.', 'The eyeball has suddenly become very short.'), L('Die Netzhaut hat keine Zapfen mehr.', 'The retina has no cones left.'), L('Die Iris lässt kaum noch Licht durch.', 'The iris lets hardly any light through.')],
    L('Mit dem Alter wird die Linse steifer. Der Nahpunkt rückt weiter weg.', 'With age the lens gets stiffer. The near point moves further away.'),
  ],
]);

export function makeTask(n: number, level: Level): EyeTask {
  const nn = Math.max(1, Math.round(n));
  const kinds = KINDS[level];
  const kind = kinds[(nn - 1) % kinds.length]!;
  const round = Math.floor((nn - 1) / kinds.length);
  const r = seededRandom(nn * 7919 + (level === 'grund' ? 53 : 6011));
  const base = { n: nn, level, kind };
  const choice = (question: Loc, right: Loc, wrong: readonly Loc[], solution: Loc, data: EyeTask['data'] = {}, figure?: TaskFigure): EyeTask => {
    const all = mix(r, [right, ...wrong]);
    return { ...base, question, choices: all, answer: all.indexOf(right) + 1, tol: 0, solution, data, figure };
  };
  const ask = (q: Question, data: EyeTask['data'] = {}, figure?: TaskFigure): EyeTask => choice(q.q, q.right, q.wrong, q.why, data, figure);
  const numeric = (question: Loc, answer: number, tol: number, unit: string, solution: Loc, data: EyeTask['data'], figure?: TaskFigure): EyeTask => ({ ...base, question, choices: null, answer, tol, unit, solution, data, figure });
  switch (kind) {
    case 'teil': {
      const part = TEIL_PARTS[(round * 3 + nn) % TEIL_PARTS.length]!;
      const others = mix(r, TEIL_PARTS.filter((x) => x !== part)).slice(0, 3);
      return choice(L('Welcher Teil des Auges ist markiert?', 'Which part of the eye is marked?'), PART(part), others.map(PART), L(`Markiert ist: ${PART(part).de}. ${STRINGS.de[`w_${part}` as TextKey]}`, `Marked: ${PART(part).en}. ${STRINGS.en[`w_${part}` as TextKey]}`), { part }, { type: 'teil', part });
    }
    case 'funktion': {
      const i = (round + Math.floor(nn / 7)) % FUNCTIONS.length;
      return ask(FUNCTIONS[i]!, { item: i });
    }
    case 'naheinstellung':
      return ask(NEAR[round % NEAR.length]!, { item: round % NEAR.length });
    case 'zellen':
      return ask(CELLS[round % CELLS.length]!, { item: round % CELLS.length });
    case 'folge': {
      // vier Stationen des Lichtwegs in gemischter Reihenfolge
      const ids = mix(r, LIGHT_PATH).slice(0, 4).sort((a, b) => LIGHT_PATH.indexOf(a) - LIGHT_PATH.indexOf(b));
      const names = ids.map(PART);
      let items = mix(r, names);
      if (items.every((x, i) => x === names[i])) items = [...items].reverse();
      const digits = names.map((x) => items.indexOf(x) + 1).join('');
      // Das Beispiel in der Frage darf nie die Lösung sein
      const example = digits === '2143' ? '3142' : '2143';
      const way = (lang: 'de' | 'en') => names.map((x) => x[lang]).join(' → ');
      return numeric(
        L(`In welcher Reihenfolge trifft das Licht diese Teile? Gib die vier Nummern ein (z. B. ${example}).`, `In which order does light reach these parts? Enter the four numbers (e.g. ${example}).`),
        Number(digits),
        0,
        '',
        L(`${way('de')}. Also ${digits}.`, `${way('en')}. So ${digits}.`),
        { ids: ids.join() },
        { type: 'liste', items },
      );
    }
    case 'aussage': {
      const s = STATEMENTS[round % STATEMENTS.length]!;
      return choice(L('Welche Aussage stimmt?', 'Which statement is correct?'), s.right, s.wrong, L(`Richtig ist: ${s.right.de}`, `Correct: ${s.right.en}`), { right: s.right.de });
    }
    case 'fleck':
      return ask(DOT[round % DOT.length]!, { item: round % DOT.length });
    case 'brechkraft': {
      const cm = [25, 10, 50, 20, 40, 100, 200][(round * 3 + nn) % 7]!;
      const res = neededPower(cm);
      const shown = cm >= 100 ? L(`${cm / 100} m`, `${cm / 100} m`) : L(`${cm} cm`, `${cm} cm`);
      return numeric(
        L(`Ein Gegenstand ist ${shown.de} entfernt. Wie viele Dioptrien muss das Auge zusätzlich zur Ferneinstellung aufbringen?`, `An object is ${shown.en} away. How many dioptres must the eye add to its far setting?`),
        res,
        0.001,
        'dpt',
        L(`1 : ${num(cm / 100, 'de')} m = ${num(res, 'de')} dpt.`, `1 : ${num(cm / 100, 'en')} m = ${num(res, 'en')} D.`),
        { cm },
      );
    }
    case 'nahpunkt': {
      const age = [10, 20, 40, 60][(round + nn) % 4]!;
      const max = maxAccommodation(age);
      const res = 100 / max;
      return numeric(
        L(`Mit ${age} Jahren kann die Linse im Modell höchstens ${num(max, 'de')} dpt zusätzlich. Wie weit ist der Nahpunkt entfernt (in cm, eine Stelle nach dem Komma)?`, `At ${age} years the lens in the model can add at most ${num(max, 'en')} D. How far away is the near point (in cm, one decimal place)?`),
        res,
        0.051,
        'cm',
        L(`1 : ${num(max, 'de')} dpt = ${num(1 / max, 'de', 3)} m ≈ ${num(res, 'de', 1)} cm.`, `1 : ${num(max, 'en')} D = ${num(1 / max, 'en', 3)} m ≈ ${num(res, 'en', 1)} cm.`),
        { age },
      );
    }
    case 'flaeche': {
      const [a, b] = ([[2, 8], [2, 4], [2, 6], [3, 6], [4, 8]] as const)[(round * 2 + nn) % 5]!;
      const res = (b / a) ** 2;
      return numeric(
        L(`Die Pupille wächst von ${a} mm auf ${b} mm Durchmesser. Auf das Wievielfache wächst ihre Fläche?`, `The pupil widens from ${a} mm to ${b} mm in diameter. By what factor does its area grow?`),
        res,
        0.001,
        '',
        L(`(${b} : ${a})² = ${num(res, 'de')}. Die Fläche wächst mit dem Quadrat des Durchmessers.`, `(${b} : ${a})² = ${num(res, 'en')}. The area grows with the square of the diameter.`),
        { a, b },
        { type: 'pupillen', mm: [a, b] },
      );
    }
    case 'fernpunkt': {
      const cm = [50, 25, 100, 20, 200][(round * 2 + nn) % 5]!;
      const res = -100 / cm;
      return numeric(
        L(`Jemand ist kurzsichtig und sieht nur bis ${cm} cm scharf. Welche Brillenstärke ist für die Ferne nötig (in dpt, mit Vorzeichen)?`, `Someone is short-sighted and sees sharply only up to ${cm} cm. What strength of glasses is needed for far vision (in D, with sign)?`),
        res,
        0.001,
        'dpt',
        L(`Zerstreuungslinse: −1 : ${num(cm / 100, 'de')} m = ${num(res, 'de')} dpt.`, `Diverging lens: −1 : ${num(cm / 100, 'en')} m = ${num(res, 'en')} D.`),
        { cm },
      );
    }
    case 'brille': {
      const short = (round + nn) % 2 === 0;
      const right = short ? L('eine Zerstreuungslinse', 'a diverging lens') : L('eine Sammellinse', 'a converging lens');
      const wrong = short
        ? [L('eine Sammellinse', 'a converging lens'), L('eine flache Glasscheibe', 'a flat pane of glass'), L('eine dunkle Glasscheibe', 'a dark pane of glass')]
        : [L('eine Zerstreuungslinse', 'a diverging lens'), L('eine flache Glasscheibe', 'a flat pane of glass'), L('eine dunkle Glasscheibe', 'a dark pane of glass')];
      return choice(
        L(
          short ? 'Beim Blick in die Ferne liegt das Bild vor der Netzhaut. Was hilft?' : 'Bei entspannter Linse läge das Bild hinter der Netzhaut. Was hilft?',
          short ? 'When looking far away the image lies in front of the retina. What helps?' : 'With the lens relaxed, the image would lie behind the retina. What helps?',
        ),
        right,
        wrong,
        short
          ? L('Die Zerstreuungslinse schiebt das Bild nach hinten auf die Netzhaut.', 'The diverging lens moves the image back onto the retina.')
          : L('Die Sammellinse holt das Bild nach vorne auf die Netzhaut.', 'The converging lens brings the image forward onto the retina.'),
        { short: short ? 1 : 0 },
      );
    }
    case 'abstand': {
      const marks = [6, 8, 10, 7, 9, 12][(round * 5 + nn) % 6]!;
      const exact = blindDistance(marks);
      return numeric(
        L(`Kreuz und Punkt sind ${marks} cm voneinander entfernt. Der blinde Fleck liegt etwa ${BLIND_DEG}° neben der Blickrichtung. In welchem Abstand zum Auge verschwindet der Punkt (ganze cm)?`, `Cross and dot are ${marks} cm apart. The blind spot lies about ${BLIND_DEG}° beside the line of sight. At what distance from the eye does the dot disappear (whole cm)?`),
        Math.round(exact),
        1,
        'cm',
        L(`${marks} cm : tan ${BLIND_DEG}° ≈ ${num(exact, 'de', 1)} cm.`, `${marks} cm : tan ${BLIND_DEG}° ≈ ${num(exact, 'en', 1)} cm.`),
        { marks },
        { type: 'zeichen', marks },
      );
    }
    case 'deutung':
      return ask(MEANING[round % MEANING.length]!, { item: round % MEANING.length });
  }
}

/** Prüft eine Eingabe; null = keine Zahl. Tausendertrennung ist erlaubt. */
export function checkTask(t: EyeTask, raw: string): boolean | null {
  const s = joinThousands(raw, t.answer)
    .trim()
    .replace(/\s*(dpt|D|cm)$/i, '')
    .replace(/\s+/g, '')
    .replace(/−/g, '-')
    .replace(',', '.');
  if (!/^[+-]?\d+(\.\d+)?$/.test(s)) return null;
  const x = Number(s);
  return t.choices ? x === t.answer : Math.abs(x - t.answer) <= t.tol + 1e-9;
}
