/**
 * Selbst geschriebene Textkörper in beiden Sprachen (keine fremden Texte, keine
 * echten Personen). Jeder Satz steht ohne Punkt; die Wörter sind durch ein
 * Leerzeichen getrennt. Der englische Text ist ein eigener Text, keine
 * Wort-für-Wort-Übersetzung.
 */
export type Lang = 'de' | 'en';
export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });

/** Texte zum Zählen und Erzeugen. */
export const CORPUS_IDS = ['wetter', 'rezept', 'maerchen', 'nachbarn'] as const;
export type CorpusId = (typeof CORPUS_IDS)[number];

/** Alle Texte, auch die der Ansicht „Grenzen“. */
export type TextId = CorpusId | 'tiere' | 'tiereMehr' | 'einseitig' | 'gemischt';

export const CORPUS_NAMES: Record<CorpusId, Txt> = {
  wetter: txt('Wetterbericht', 'Weather report'),
  rezept: txt('Kochrezept', 'Cooking recipe'),
  maerchen: txt('Märchen', 'Fairy tale'),
  nachbarn: txt('Nachbarschaft', 'Neighbourhood'),
};

type Texts = Record<TextId, readonly string[]>;

const TIERE_DE = [
  'Der Delfin lebt im Meer',
  'Der Delfin ruht im Meer',
  'Der Hai lebt im Meer',
  'Der Hai ruht im Meer',
  'Der Karpfen lebt im Teich',
  'Der Goldfisch lebt im Teich',
  'Der Goldfisch ruht im Teich',
  'Der Buntspecht lebt im Wald',
  'Das Eichhörnchen lebt im Wald',
  'Das Eichhörnchen ruht im Wald',
  'Der Fennek lebt in der Wüste',
  'Der Fennek ruht in der Wüste',
  'Das Dromedar lebt in der Wüste',
];
const TIERE_MEHR_DE = [
  'Der Buckelwal lebt im Meer',
  'Der Clownfisch lebt im Meer',
  'Das Reh lebt im Wald',
  'Das Reh ruht im Wald',
  'Der Dornteufel lebt in der Wüste',
  'Der Dornteufel ruht in der Wüste',
];
const TIERE_EN = [
  'Dolphins live in oceans',
  'Dolphins rest in oceans',
  'Sharks live in oceans',
  'Sharks rest in oceans',
  'Carp live in ponds',
  'Goldfish live in ponds',
  'Goldfish rest in ponds',
  'Nuthatches live in forests',
  'Dormice live in forests',
  'Dormice rest in forests',
  'Fennecs live in deserts',
  'Fennecs rest in deserts',
  'Dromedaries live in deserts',
];
const TIERE_MEHR_EN = [
  'Whales live in oceans',
  'Clownfish live in oceans',
  'Deer live in forests',
  'Deer rest in forests',
  'Sidewinders live in deserts',
  'Sidewinders rest in deserts',
];

export const TEXTS: Record<Lang, Texts> = {
  de: {
    wetter: [
      'Am Morgen ist es kalt',
      'Am Morgen ist es neblig',
      'Am Mittag ist es warm',
      'Am Abend ist es kühl',
      'Am Nachmittag scheint die Sonne',
      'Am Morgen fällt leichter Regen',
      'Am Mittag scheint die Sonne',
      'Am Abend fällt starker Regen',
      'Heute ist es sonnig',
      'Heute ist es windig',
      'Heute scheint die Sonne lange',
      'Morgen fällt leichter Schnee',
      'Morgen ist es wieder warm',
      'In der Nacht ist es kalt',
      'In der Nacht fällt leichter Regen',
      'Der Wind weht aus Westen',
      'Der Wind ist heute schwach',
    ],
    rezept: [
      'Zuerst die Zwiebel schneiden',
      'Zuerst die Butter schmelzen',
      'Dann die Zwiebel in die Pfanne geben',
      'Dann das Mehl in die Schüssel geben',
      'Dann die Eier in die Schüssel geben',
      'Danach die Milch in den Topf geben',
      'Danach den Teig gut rühren',
      'Den Teig eine Stunde ruhen lassen',
      'Die Suppe eine Stunde kochen lassen',
      'Die Suppe mit Salz würzen',
      'Den Teig in die Form geben',
      'Die Form in den Ofen schieben',
      'Zum Schluss die Suppe mit Pfeffer würzen',
      'Zum Schluss den Kuchen aus dem Ofen nehmen',
    ],
    maerchen: [
      'Es war einmal ein kleiner Drache',
      'Es war einmal ein alter König',
      'Es war einmal eine kluge Müllerin',
      'Der kleine Drache lebte im dunklen Wald',
      'Der alte König lebte in einem Schloss',
      'Die kluge Müllerin lebte am Fluss',
      'Eines Tages fand der kleine Drache einen goldenen Schlüssel',
      'Eines Tages verlor der alte König seine Krone',
      'Die Müllerin fand die Krone am Fluss',
      'Der Drache brachte die Krone zum König',
      'Der König war sehr froh',
      'Die Müllerin war sehr klug',
      'Der Drache war nicht mehr allein',
      'Und alle lebten glücklich bis heute',
    ],
    nachbarn: [
      'Der Hund von der Frau von der Bäckerei bellt',
      'Der Hund von der Frau schläft',
      'Der Ball von der Frau ist rot',
      'Die Tasche von der Frau von der Post ist neu',
      'Die Katze schläft auf dem Sofa',
    ],
    tiere: TIERE_DE,
    tiereMehr: [...TIERE_DE, ...TIERE_MEHR_DE],
    einseitig: [
      'Am Montag spielen wir Fußball',
      'Am Dienstag spielen wir Fußball',
      'Nach der Schule spielen wir Fußball',
      'In der Pause spielen alle Fußball',
      'Am Wochenende spielen alle Fußball',
      'Der beste Sport ist Fußball',
      'Unser liebster Sport ist Fußball',
      'Am Freitag üben wir Klettern',
    ],
    gemischt: [
      'Am Montag spielen wir Fußball',
      'Am Dienstag spielen wir Tischtennis',
      'Nach der Schule spielen wir Basketball',
      'In der Pause spielen alle Fangen',
      'Am Wochenende spielen alle Schach',
      'Der beste Sport ist Schwimmen',
      'Unser liebster Sport ist Tanzen',
      'Am Freitag üben wir Klettern',
    ],
  },
  en: {
    wetter: [
      'In the morning it is cold',
      'In the morning it is foggy',
      'At noon it is warm',
      'In the evening it is cool',
      'In the afternoon the sun is shining',
      'In the morning light rain falls',
      'At noon the sun is shining',
      'In the evening heavy rain falls',
      'Today it is sunny',
      'Today it is windy',
      'Today the sun is shining all day',
      'Tomorrow light snow falls',
      'Tomorrow it is warm again',
      'At night it is cold',
      'At night light rain falls',
      'The wind blows from the west',
      'The wind is weak today',
    ],
    rezept: [
      'First chop the onion',
      'First melt the butter',
      'Then put the onion in the pan',
      'Then put the flour in the bowl',
      'Then put the eggs in the bowl',
      'Next pour the milk into the pot',
      'Next stir the dough well',
      'Leave the dough to rest for an hour',
      'Leave the soup to boil for an hour',
      'Season the soup with salt',
      'Put the dough into the tin',
      'Slide the tin into the oven',
      'Finally season the soup with pepper',
      'Finally take the cake out of the oven',
    ],
    maerchen: [
      'Once upon a time there was a little dragon',
      'Once upon a time there was an old king',
      'Once upon a time there was a clever miller',
      'The little dragon lived in a dark forest',
      'The old king lived in a castle',
      'The clever miller lived by the river',
      'One day the little dragon found a golden key',
      'One day the old king lost his crown',
      'The miller found the crown by the river',
      'The dragon took the crown to the king',
      'The king was very happy',
      'The miller was very clever',
      'The dragon was not alone any more',
      'And they all lived happily to this day',
    ],
    nachbarn: [
      'The dog of the friend of the baker barks',
      'The dog of the friend sleeps',
      'The ball of the friend is red',
      'The bag of the friend of the postman is new',
      'A cat sleeps on the sofa',
    ],
    tiere: TIERE_EN,
    tiereMehr: [...TIERE_EN, ...TIERE_MEHR_EN],
    einseitig: [
      'On Monday we play football',
      'On Tuesday we play football',
      'After school we play football',
      'At break they all play football',
      'At the weekend they all play football',
      'The best sport is football',
      'Our favourite sport is football',
      'On Friday we practise climbing',
    ],
    gemischt: [
      'On Monday we play football',
      'On Tuesday we play tennis',
      'After school we play basketball',
      'At break they all play tag',
      'At the weekend they all play chess',
      'The best sport is swimming',
      'Our favourite sport is dancing',
      'On Friday we practise climbing',
    ],
  },
};

/** Wahrheit der erfundenen Tierwelt: Tier → Lebensraum (letztes Wort des Satzes). */
export const HABITAT: Record<Lang, Record<string, string>> = {
  de: {
    Delfin: 'Meer',
    Hai: 'Meer',
    Karpfen: 'Teich',
    Goldfisch: 'Teich',
    Buntspecht: 'Wald',
    Eichhörnchen: 'Wald',
    Fennek: 'Wüste',
    Dromedar: 'Wüste',
    Buckelwal: 'Meer',
    Clownfisch: 'Meer',
    Reh: 'Wald',
    Dornteufel: 'Wüste',
  },
  en: {
    Dolphins: 'oceans',
    Sharks: 'oceans',
    Carp: 'ponds',
    Goldfish: 'ponds',
    Nuthatches: 'forests',
    Dormice: 'forests',
    Fennecs: 'deserts',
    Dromedaries: 'deserts',
    Whales: 'oceans',
    Clownfish: 'oceans',
    Deer: 'forests',
    Sidewinders: 'deserts',
  },
};

/** Wort, dessen Anteil beim einseitigen Text gezählt wird. */
export const BIAS_WORD: Record<Lang, string> = { de: 'Fußball', en: 'football' };

/** Vorschläge für Satzanfänge in „Gedächtnis“; der letzte steht nirgends im Text. */
export const STARTS: Record<CorpusId, Record<Lang, readonly string[]>> = {
  wetter: {
    de: ['Am Morgen', 'Heute', 'In der Nacht', 'Bald ist'],
    en: ['In the morning', 'Today', 'At night', 'Soon it'],
  },
  rezept: {
    de: ['Dann die', 'Zum Schluss', 'Die Suppe', 'Jetzt den'],
    en: ['Then put', 'Finally', 'Season the', 'Now stir'],
  },
  maerchen: {
    de: ['Es war', 'Eines Tages', 'Der kleine', 'Plötzlich die'],
    en: ['Once upon', 'One day', 'The little', 'Suddenly the'],
  },
  nachbarn: {
    de: ['Der Hund', 'Die Tasche', 'Der Ball von', 'Das Fahrrad von'],
    en: ['The dog', 'The bag', 'The ball of', 'My bike of'],
  },
};
