/**
 * Übungsaufgaben: zwölf Aufgabenarten auf zwei Niveaus, aus der Nummer n bestimmt
 * (gleiche Nummer = gleiche Aufgabe). Jede Aufgabe hat eine Antwortnummer oder eine Zahl,
 * eine Skizze (verrät die Antwort nicht) und passende Fotos.
 */
import {
  colorName,
  filterRgb,
  objectColorUnder,
  rayleighRatio,
  REFLECT,
  refractiveIndex,
  type ColorName,
  type LightId,
  type ObjectId,
  type Rgb,
} from './model';
import type { ImageKey } from './tiles';

export type Loc = { de: string; en: string };
export type TaskKind = 'add' | 'object' | 'sub' | 'filter' | 'pixel' | 'rainbow' | 'sky' | 'lambda' | 'angle' | 'scatter' | 'stack' | 'myth';

/** Reihenfolge der Aufgabenarten; Grund- und erhöhtes Niveau wechseln sich ab. */
export const KINDS: readonly TaskKind[] = ['add', 'sky', 'object', 'lambda', 'sub', 'angle', 'filter', 'scatter', 'pixel', 'stack', 'rainbow', 'myth'];
export const BASIC: readonly TaskKind[] = ['add', 'object', 'sub', 'filter', 'pixel', 'rainbow'];
export const MAX_TASK = 999;

/** Was die Skizze zeigt (ohne die Lösung). */
export type Sketch =
  | { type: 'spots'; lights: readonly [Rgb, Rgb] }
  | { type: 'stack'; filters: readonly [Rgb, Rgb]; percent?: readonly [number, number] }
  | { type: 'object'; object: ObjectId; light: Rgb }
  | { type: 'filter'; light: Rgb; filter: Rgb }
  | { type: 'pixel' }
  | { type: 'rainbow' }
  | { type: 'sky'; evening: boolean }
  | { type: 'wave'; lambda: number }
  | { type: 'prism'; single?: boolean }
  | { type: 'scatter'; short: number; long: number };

export interface ColorTask {
  kind: TaskKind;
  level: 'basic' | 'advanced';
  text: Loc;
  /** Antwortnummer (Auswahl) oder Zahl. */
  answer: number;
  /** Auswahl, falls die Antwort eine Nummer ist. */
  choices: Loc[] | null;
  /** Nachkommastellen der Zahlantwort. */
  digits: number;
  unit?: string;
  solution: Loc;
  sketch: Sketch;
  photos: readonly ImageKey[];
}

function rng(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const NAME: Record<ColorName, Loc> = {
  black: { de: 'Schwarz', en: 'black' },
  white: { de: 'Weiß', en: 'white' },
  grey: { de: 'Grau', en: 'grey' },
  red: { de: 'Rot', en: 'red' },
  orange: { de: 'Orange', en: 'orange' },
  yellow: { de: 'Gelb', en: 'yellow' },
  green: { de: 'Grün', en: 'green' },
  cyan: { de: 'Cyan', en: 'cyan' },
  blue: { de: 'Blau', en: 'blue' },
  magenta: { de: 'Magenta', en: 'magenta' },
};

const OBJ: Record<ObjectId, { de: string; en: string; pronoun: string }> = {
  apple: { de: 'roter Apfel', en: 'red apple', pronoun: 'er' },
  leaf: { de: 'grünes Blatt', en: 'green leaf', pronoun: 'es' },
  banana: { de: 'gelbe Banane', en: 'yellow banana', pronoun: 'sie' },
  sky: { de: 'blaues Heft', en: 'blue exercise book', pronoun: 'es' },
  paper: { de: 'weißes Blatt Papier', en: 'white sheet of paper', pronoun: 'es' },
  coal: { de: 'Stück Kohle', en: 'piece of coal', pronoun: 'es' },
};
const LIGHT_NAME: Record<'red' | 'green' | 'blue', Loc> = {
  red: { de: 'rotem', en: 'red' },
  green: { de: 'grünem', en: 'green' },
  blue: { de: 'blauem', en: 'blue' },
};
const PURE: Record<'red' | 'green' | 'blue', Rgb> = { red: [1, 0, 0], green: [0, 1, 0], blue: [0, 0, 1] };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const dec = (x: number, d: number, lang: 'de' | 'en') => {
  const s = x.toFixed(d);
  return lang === 'de' ? s.replace('.', ',') : s;
};

type Pick_ = <T>(xs: readonly T[]) => T;
type Choose = (options: Loc[], correct: number) => { choices: Loc[]; answer: number; digits: number };

interface Ctx {
  pick: Pick_;
  /** Auswahl mischen; `correct` ist der Platz der richtigen Antwort in `options`. */
  choose: Choose;
  colors: (correct: ColorName, others: ColorName[]) => { choices: Loc[]; answer: number; digits: number };
}

type Body = Omit<ColorTask, 'kind' | 'level'>;

const BUILDERS: Record<TaskKind, (c: Ctx) => Body> = {
  add: ({ pick, colors }) => {
    const [a, b, res] = pick([
      ['red', 'green', 'yellow'],
      ['red', 'blue', 'magenta'],
      ['green', 'blue', 'cyan'],
    ] as ['red' | 'green' | 'blue', 'red' | 'green' | 'blue', ColorName][]);
    return {
      text: {
        de: `Zwei Scheinwerfer, ${NAME[a].de} und ${NAME[b].de}, leuchten auf dieselbe Stelle einer weißen Wand. Welche Farbe siehst du dort?`,
        en: `Two spotlights, ${NAME[a].en} and ${NAME[b].en}, shine on the same spot of a white wall. What colour do you see there?`,
      },
      ...colors(res, ['yellow', 'magenta', 'cyan', 'white']),
      solution: {
        de: `Additive Mischung: Die Lichter addieren sich. ${NAME[a].de} + ${NAME[b].de} = ${NAME[res].de}.`,
        en: `Additive mixing: the lights add up. ${cap(NAME[a].en)} + ${NAME[b].en} = ${NAME[res].en}.`,
      },
      sketch: { type: 'spots', lights: [PURE[a], PURE[b]] },
      photos: ['torch'],
    };
  },
  sub: ({ pick, colors }) => {
    const [a, b, res] = pick([
      ['cyan', 'yellow', 'green'],
      ['magenta', 'yellow', 'red'],
      ['cyan', 'magenta', 'blue'],
    ] as ['cyan' | 'magenta' | 'yellow', 'cyan' | 'magenta' | 'yellow', ColorName][]);
    return {
      text: {
        de: `Weißes Licht geht durch einen ${NAME[a].de}filter und danach durch einen ${NAME[b].de}filter (ideale Filter). Welche Farbe kommt heraus?`,
        en: `White light passes through a ${NAME[a].en} filter and then through a ${NAME[b].en} filter (ideal filters). What colour comes out?`,
      },
      ...colors(res, ['red', 'green', 'blue', 'black']),
      solution: {
        de: `Subtraktive Mischung: Jeder Filter nimmt einen Teil weg. ${NAME[a].de} und ${NAME[b].de} lassen gemeinsam nur ${NAME[res].de} durch.`,
        en: `Subtractive mixing: each filter removes a part. Together ${NAME[a].en} and ${NAME[b].en} let only ${NAME[res].en} through.`,
      },
      sketch: { type: 'stack', filters: [filterRgb(a), filterRgb(b)] },
      photos: ['torch'],
    };
  },
  object: ({ pick, colors }) => {
    const o = pick(['apple', 'leaf', 'banana', 'paper'] as ObjectId[]);
    let l = pick(['red', 'green', 'blue'] as ('red' | 'green' | 'blue')[]);
    // Blatt im blauen Licht wäre ein sehr dunkles Blau, keine klare Antwort
    if (o === 'leaf' && l === 'blue') l = 'green';
    const col = colorName(objectColorUnder(l as LightId, REFLECT[o]));
    const gender = o === 'apple' ? 'Ein' : o === 'banana' ? 'Eine' : 'Ein';
    return {
      text: {
        de: `${gender} ${OBJ[o].de} wird nur mit ${LIGHT_NAME[l].de} Licht beleuchtet. Wie sieht ${OBJ[o].pronoun} aus?`,
        en: `A ${OBJ[o].en} is lit only with ${LIGHT_NAME[l].en} light. What does it look like?`,
      },
      ...colors(col, ['black', 'red', 'green', 'blue', 'yellow']),
      solution: {
        de: `Ein Gegenstand wirft nur zurück, was im Licht enthalten ist und was er nicht schluckt. Ergebnis: ${NAME[col].de}.`,
        en: `An object only reflects what is in the light and what it does not absorb. Result: ${NAME[col].en}.`,
      },
      sketch: { type: 'object', object: o, light: PURE[l] },
      photos: ['lamp'],
    };
  },
  filter: ({ pick, colors }) => {
    const f = pick(['red', 'green', 'blue'] as const);
    const l = pick(['red', 'green', 'blue'] as const);
    const res: ColorName = f === l ? l : 'black';
    return {
      text: {
        de: `${NAME[l].de}es Licht fällt auf einen ${NAME[f].de}filter. Was kommt dahinter an?`,
        en: `${cap(NAME[l].en)} light falls on a ${NAME[f].en} filter. What arrives behind it?`,
      },
      ...colors(res, ['black', 'red', 'green', 'blue', 'white']),
      solution: {
        de: f === l ? `Der Filter lässt ${NAME[f].de} durch, es kommt also ${NAME[l].de} an.` : `Der ${NAME[f].de}filter schluckt ${NAME[l].de.toLowerCase()}es Licht. Dahinter bleibt es dunkel (Schwarz). Ein Filter kann nichts hinzufügen.`,
        en: f === l ? `The filter lets ${NAME[f].en} through.` : `The ${NAME[f].en} filter absorbs ${NAME[l].en} light, so it stays dark (black). A filter cannot add anything.`,
      },
      sketch: { type: 'filter', light: PURE[l], filter: filterRgb(f) },
      photos: ['sunglasses', 'torch'],
    };
  },
  pixel: ({ pick }) => {
    const target = pick([
      ['yellow', [100, 100, 0]],
      ['magenta', [100, 0, 100]],
      ['cyan', [0, 100, 100]],
      ['white', [100, 100, 100]],
      ['orange', [100, 50, 0]],
    ] as [ColorName, [number, number, number]][]);
    const ch = target[0] === 'orange' ? pick([0, 2]) : pick([0, 1, 2]);
    const chName: Loc[] = [
      { de: 'roten', en: 'red' },
      { de: 'grünen', en: 'green' },
      { de: 'blauen', en: 'blue' },
    ];
    const extra = target[0] === 'orange' ? { de: ' (Grün steht auf halber Stärke.)', en: ' (Green is at half strength.)' } : { de: '', en: '' };
    return {
      text: {
        de: `Ein Bildschirm soll ${NAME[target[0]].de} mit voller Helligkeit zeigen. Mit wie viel Prozent leuchten die ${chName[ch]!.de} Bildpunkte?${extra.de}`,
        en: `A screen is to show ${NAME[target[0]].en} at full brightness. At what percentage do the ${chName[ch]!.en} dots shine?${extra.en}`,
      },
      answer: target[1][ch]!,
      choices: null,
      digits: 0,
      unit: '%',
      solution: {
        de: `${NAME[target[0]].de} = Rot ${target[1][0]} %, Grün ${target[1][1]} %, Blau ${target[1][2]} %.`,
        en: `${cap(NAME[target[0]].en)} = red ${target[1][0]} %, green ${target[1][1]} %, blue ${target[1][2]} %.`,
      },
      sketch: { type: 'pixel' },
      photos: ['phone', 'tv'],
    };
  },
  rainbow: ({ pick, choose }) => {
    const variant = pick([0, 1, 2]);
    if (variant === 2) {
      const morning = pick([true, false]);
      return {
        text: {
          de: `Du siehst ${morning ? 'am Morgen' : 'am Abend'} einen Regenbogen. In welche Himmelsrichtung schaust du ungefähr?`,
          en: `You see a rainbow in the ${morning ? 'morning' : 'evening'}. In which direction are you looking, roughly?`,
        },
        ...choose(
          [
            { de: 'nach Osten', en: 'east' },
            { de: 'nach Westen', en: 'west' },
            { de: 'nach Süden', en: 'south' },
          ],
          morning ? 1 : 0,
        ),
        solution: {
          de: `Die Sonne steht ${morning ? 'im Osten' : 'im Westen'}. Den Regenbogen sieht man mit der Sonne im Rücken, also im ${morning ? 'Westen' : 'Osten'}.`,
          en: `The Sun is in the ${morning ? 'east' : 'west'}. A rainbow is seen with the Sun behind you, so in the ${morning ? 'west' : 'east'}.`,
        },
        sketch: { type: 'rainbow' },
        photos: ['sun'],
      };
    }
    const outside = variant === 0;
    return {
      text: outside
        ? { de: 'Welche Farbe steht im Regenbogen (Hauptbogen) ganz außen?', en: 'Which colour is on the very outside of a (primary) rainbow?' }
        : { de: 'Welche Farbe steht im Regenbogen (Hauptbogen) ganz innen?', en: 'Which colour is on the very inside of a (primary) rainbow?' },
      ...choose([NAME.red, NAME.yellow, NAME.green, { de: 'Violett', en: 'violet' }], outside ? 0 : 3),
      solution: outside
        ? { de: 'Rotes Licht wird im Tropfen am wenigsten gebrochen und kommt unter dem größten Winkel (etwa 42°) zurück: Es liegt außen.', en: 'Red light is refracted least in the drop and returns at the largest angle (about 42°): it is on the outside.' }
        : { de: 'Violettes Licht wird am stärksten gebrochen und kommt unter dem kleinsten Winkel (etwa 40,5°) zurück: Es liegt innen.', en: 'Violet light is refracted most and returns at the smallest angle (about 40.5°): it is on the inside.' },
      sketch: { type: 'rainbow' },
      photos: ['sun'],
    };
  },
  sky: ({ pick, choose }) => {
    const evening = pick([false, true]);
    return {
      text: evening
        ? { de: 'Warum sieht die Sonne beim Untergang rot aus?', en: 'Why does the Sun look red at sunset?' }
        : { de: 'Warum ist der Himmel am Tag blau?', en: 'Why is the sky blue during the day?' },
      ...choose(
        [
          { de: 'Die Luft streut blaues Licht viel stärker als rotes.', en: 'Air scatters blue light much more strongly than red.' },
          { de: 'Auf dem langen Weg durch die Luft wird das blaue Licht herausgestreut, rotes bleibt übrig.', en: 'On the long path through the air the blue light is scattered out, red is left.' },
          { de: 'Der Himmel spiegelt die Farbe des Meeres.', en: 'The sky reflects the colour of the sea.' },
          { de: 'Die Sonne sendet abends nur rotes Licht aus.', en: 'In the evening the Sun only emits red light.' },
        ],
        evening ? 1 : 0,
      ),
      solution: {
        de: 'Luftmoleküle streuen kurzwelliges Licht viel stärker (Rayleigh-Streuung, etwa mit 1/λ⁴). Das gestreute Blau kommt von überall am Himmel. Steht die Sonne tief, ist der Weg durch die Luft lang: Das Blau ist dann herausgestreut.',
        en: 'Air molecules scatter short-wavelength light much more strongly (Rayleigh scattering, roughly 1/λ⁴). The scattered blue comes from all over the sky. When the Sun is low, the path through the air is long: the blue has been scattered out.',
      },
      sketch: { type: 'sky', evening },
      photos: [evening ? 'dusk' : 'daysky'],
    };
  },
  lambda: ({ pick, colors }) => {
    const [nm, col] = pick([
      [470, 'blue'],
      [530, 'green'],
      [580, 'yellow'],
      [600, 'orange'],
      [650, 'red'],
    ] as [number, ColorName][]);
    return {
      text: {
        de: `Licht hat die Wellenlänge ${nm} nm (in Luft). Welche Farbe siehst du?`,
        en: `Light has a wavelength of ${nm} nm (in air). What colour do you see?`,
      },
      ...colors(col, ['blue', 'green', 'yellow', 'orange', 'red']),
      solution: {
        de: `Richtwerte: violett etwa 380–450 nm, blau 450–490 nm, grün 495–570 nm, gelb 570–590 nm, orange 590–620 nm, rot ab etwa 620 nm. ${nm} nm ist ${NAME[col].de}.`,
        en: `Rough values: violet about 380–450 nm, blue 450–490 nm, green 495–570 nm, yellow 570–590 nm, orange 590–620 nm, red from about 620 nm. ${nm} nm is ${NAME[col].en}.`,
      },
      sketch: { type: 'wave', lambda: nm },
      photos: ['eye'],
    };
  },
  angle: ({ pick }) => {
    const [nm, de, en] = pick([
      [660, 'rotes', 'red'],
      [530, 'grünes', 'green'],
      [410, 'violettes', 'violet'],
    ] as [number, string, string][]);
    const apex = pick([8, 10, 12, 15]);
    const nGlass = Math.round(refractiveIndex(nm) * 1000) / 1000;
    const exact = (nGlass - 1) * apex;
    const answer = Math.round(exact * 10) / 10;
    return {
      text: {
        de: `Bei einem schmalen Prisma ist die Ablenkung etwa δ = (n − 1) · γ. Das Glasprisma hat γ\u00a0=\u00a0${apex}° und für ${de} Licht n\u00a0=\u00a0${dec(nGlass, 3, 'de')}. Um wie viel Grad wird es abgelenkt? (Eine Nachkommastelle.)`,
        en: `For a narrow prism the deflection is about δ = (n − 1) · γ. The glass prism has γ\u00a0=\u00a0${apex}° and n\u00a0=\u00a0${nGlass.toFixed(3)} for ${en} light. By how many degrees is it deflected? (One decimal place.)`,
      },
      answer,
      choices: null,
      digits: 1,
      unit: '°',
      solution: {
        de: `δ = (${dec(nGlass, 3, 'de')} − 1) · ${apex}° ≈ ${dec(answer, 1, 'de')}°. Für Violett ist n größer als für Rot, deshalb wird Violett stärker abgelenkt.`,
        en: `δ = (${nGlass.toFixed(3)} − 1) · ${apex}° ≈ ${answer.toFixed(1)}°. For violet n is larger than for red, so violet is deflected more.`,
      },
      sketch: { type: 'prism', single: true },
      photos: ['prism'],
    };
  },
  scatter: ({ pick }) => {
    const [s, l] = pick([
      [400, 600],
      [450, 650],
      [450, 700],
      [500, 700],
      [400, 700],
    ] as [number, number][]);
    const answer = Math.round(rayleighRatio(s, l) * 10) / 10;
    return {
      text: {
        de: `An Luftmolekülen ist die Streuung ungefähr proportional zu 1/λ⁴. Wie viel Mal so stark wie Licht von ${l} nm wird Licht von ${s} nm gestreut? (Eine Nachkommastelle.)`,
        en: `For air molecules, scattering is roughly proportional to 1/λ⁴. How many times as strongly as light of ${l} nm is light of ${s} nm scattered? (One decimal place.)`,
      },
      answer,
      choices: null,
      digits: 1,
      solution: {
        de: `(${l} : ${s})⁴ ≈ ${dec(answer, 1, 'de')}. Das kurzwellige Licht wird viel stärker gestreut.`,
        en: `(${l} / ${s})⁴ ≈ ${answer.toFixed(1)}. The short-wavelength light is scattered much more strongly.`,
      },
      sketch: { type: 'scatter', short: s, long: l },
      photos: ['daysky'],
    };
  },
  stack: ({ pick }) => {
    const a = pick([80, 60, 50, 40]);
    const b = pick([50, 40, 25, 20]);
    const answer = (a * b) / 100;
    return {
      text: {
        de: `Ein Graufilter lässt ${a} % des Lichts durch, ein zweiter dahinter ${b} % von dem, was bei ihm ankommt. Wie viel Prozent des ursprünglichen Lichts kommen am Ende an?`,
        en: `A grey filter lets ${a} % of the light through, a second one behind it ${b} % of what reaches it. What percentage of the original light arrives at the end?`,
      },
      answer,
      choices: null,
      digits: answer % 1 ? 1 : 0,
      unit: '%',
      solution: {
        de: `Die Anteile werden multipliziert: ${a} % von ${b} % sind ${dec(answer, answer % 1 ? 1 : 0, 'de')} %. Filter nehmen nur weg.`,
        en: `The fractions are multiplied: ${a} % of ${b} % is ${answer} %. Filters only remove light.`,
      },
      sketch: { type: 'stack', filters: [[0.55, 0.55, 0.55], [0.55, 0.55, 0.55]], percent: [a, b] },
      photos: ['sunglasses'],
    };
  },
  myth: ({ pick, choose }) => {
    const q = pick([
      {
        text: { de: 'Welche Aussage über das Prisma ist richtig?', en: 'Which statement about the prism is true?' },
        right: { de: 'Die Farben stecken schon im weißen Licht, das Prisma trennt sie nur.', en: 'The colours are already in the white light; the prism only separates them.' },
        wrong: [
          { de: 'Das Glas färbt das weiße Licht in viele Farben ein.', en: 'The glass dyes the white light in many colours.' },
          { de: 'Die Farben entstehen erst auf dem Schirm.', en: 'The colours are only created on the screen.' },
        ],
        why: { de: 'Schickt man eine einzelne Farbe durch ein zweites Prisma, bleibt sie dieselbe Farbe (Versuch von Newton).', en: 'If a single colour is sent through a second prism, it stays the same colour (Newton’s experiment).' },
        sketch: { type: 'prism' } as Sketch,
        photos: ['prism'] as ImageKey[],
      },
      {
        text: { de: 'Was macht ein Farbfilter mit weißem Licht?', en: 'What does a colour filter do to white light?' },
        right: { de: 'Er nimmt Teile des Lichts weg, es kommt weniger an.', en: 'It takes parts of the light away, less arrives.' },
        wrong: [
          { de: 'Er gibt dem Licht Farbe dazu.', en: 'It adds colour to the light.' },
          { de: 'Er macht das Licht heller und bunt.', en: 'It makes the light brighter and colourful.' },
        ],
        why: { de: 'Ein Filter kann nur durchlassen oder verschlucken (absorbieren). Hinzufügen kann er nichts.', en: 'A filter can only transmit or absorb. It cannot add anything.' },
        sketch: { type: 'filter', light: [1, 1, 1], filter: [0.55, 0.55, 0.55] } as Sketch,
        photos: ['sunglasses'] as ImageKey[],
      },
      {
        text: { de: 'Man mischt viele Farben. Was kommt heraus?', en: 'Many colours are mixed. What comes out?' },
        right: { de: 'Bei Licht wird es heller (Richtung Weiß), bei Farbstoffen dunkler.', en: 'With light it gets brighter (towards white), with dyes it gets darker.' },
        wrong: [
          { de: 'Immer Weiß.', en: 'Always white.' },
          { de: 'Immer Braun.', en: 'Always brown.' },
        ],
        why: { de: 'Additive Mischung (Lampen) addiert Licht, subtraktive Mischung (Filter, Farbstoffe) nimmt Licht weg.', en: 'Additive mixing (lamps) adds light, subtractive mixing (filters, dyes) removes light.' },
        sketch: { type: 'spots', lights: [[0.6, 0.6, 0.6], [0.6, 0.6, 0.6]] } as Sketch,
        photos: ['paints'] as ImageKey[],
      },
      {
        text: { de: 'Ist ein roter Apfel immer rot?', en: 'Is a red apple always red?' },
        right: { de: 'Nein, unter Licht ohne Rotanteil sieht er dunkel aus.', en: 'No, under light without red it looks dark.' },
        wrong: [
          { de: 'Ja, die Farbe gehört fest zum Apfel.', en: 'Yes, the colour belongs firmly to the apple.' },
          { de: 'Nein, er nimmt immer die Farbe der Lampe an.', en: 'No, it always takes on the colour of the lamp.' },
        ],
        why: { de: 'Ein Gegenstand wirft nur zurück, was im Licht enthalten ist.', en: 'An object can only reflect what is in the light.' },
        sketch: { type: 'object', object: 'apple', light: [1, 1, 1] } as Sketch,
        photos: ['lamp'] as ImageKey[],
      },
      {
        text: { de: 'Warum ist der Himmel blau?', en: 'Why is the sky blue?' },
        right: { de: 'Die Luft streut das blaue Sonnenlicht am stärksten in alle Richtungen.', en: 'The air scatters blue sunlight most strongly in all directions.' },
        wrong: [
          { de: 'Weil sich das Meer im Himmel spiegelt.', en: 'Because the sea is reflected in the sky.' },
          { de: 'Weil die Luft selbst blau gefärbt ist.', en: 'Because the air itself is dyed blue.' },
        ],
        why: { de: 'Der Himmel ist auch mitten auf dem Festland blau. Ursache ist die Rayleigh-Streuung.', en: 'The sky is also blue far inland. The cause is Rayleigh scattering.' },
        sketch: { type: 'sky', evening: false } as Sketch,
        photos: ['daysky'] as ImageKey[],
      },
    ]);
    const right = pick([0, 1, 2]);
    const options = [...q.wrong];
    options.splice(right, 0, q.right);
    return { text: q.text, ...choose(options, right), solution: q.why, sketch: q.sketch, photos: q.photos };
  },
};

/** Übungsaufgabe Nummer n (1 … 999). */
export function makeTask(n: number): ColorTask {
  const r = rng(n * 61 + 29);
  const pick: Pick_ = (xs) => xs[Math.floor(r() * xs.length)]!;
  const kind = KINDS[(Math.max(1, Math.round(n)) - 1) % KINDS.length]!;
  const choose: Choose = (options, correct) => {
    const order = options.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [order[i], order[j]] = [order[j]!, order[i]!];
    }
    return { choices: order.map((i) => options[i]!), answer: order.indexOf(correct) + 1, digits: 0 };
  };
  const colors = (correct: ColorName, others: ColorName[]) => {
    const opts = [correct, ...others.filter((o) => o !== correct)].slice(0, 4);
    return choose(
      opts.map((o) => NAME[o]),
      0,
    );
  };
  const body = BUILDERS[kind]({ pick, choose, colors });
  return { kind, level: BASIC.includes(kind) ? 'basic' : 'advanced', ...body };
}

/** Antwort prüfen: `null` bei unlesbarer Eingabe, sonst richtig/falsch. */
export function checkTask(task: Pick<ColorTask, 'answer' | 'digits' | 'choices'>, input: string): boolean | null {
  const s = input.trim().replace(/\s*[%°]$/, '').replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  const x = Number(s);
  const tol = task.choices || task.digits === 0 ? 1e-9 : 0.5 * 10 ** -task.digits + 1e-9;
  return Math.abs(x - task.answer) <= tol;
}
