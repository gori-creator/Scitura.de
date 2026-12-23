/** Inhalte: harmlose Briefe mit Botschaft, gefundene Bilder, Füllmenge der Bitebenen. */
import { txt, type Txt } from '../../../sim-core/info';
import { caesar, embed, messageBits, picture, SHIFT, type ImageId, type Pixels } from './model';

export interface Letter {
  id: string;
  name: Txt;
  de: readonly string[];
  en: readonly string[];
  /** Welcher Buchstabe jeder Zeile zählt (5 = letzter). */
  at: number;
  word: Txt;
}
export const LETTERS: readonly Letter[] = [
  {
    id: 'rad',
    name: txt('Brief 1', 'Letter 1'),
    de: ['Mein Fahrrad ist repariert.', 'Oma kommt am Sonntag.', 'Regen ist auch angesagt.', 'Gestern war ich schwimmen.', 'Es hat Spaß gemacht.', 'Nun muss ich los.'],
    en: ['Grandma is coming on Sunday.', 'All my friends were there.', 'Rain is likely later.', 'Dinner was great.', 'Everyone laughed a lot.', 'Now I have to go.'],
    at: 1,
    word: txt('MORGEN', 'GARDEN'),
  },
  {
    id: 'mia',
    name: txt('Brief 2', 'Letter 2'),
    de: ['Etwas Neues gibt es nicht.', 'Erst gestern kam dein Brief.', 'Leider war ich nicht da.', 'Oft denke ich an dich.', 'Offen ist nur noch die Uhrzeit.'],
    en: ['The weather was fine.', 'You should have been there.', 'At noon we had ice cream.', 'We walked home later.', 'All the best, Mia.'],
    at: 2,
    word: txt('TREFF', 'HOTEL'),
  },
  {
    id: 'oma',
    name: txt('Brief 3', 'Letter 3'),
    de: ['Das war ein guter Tipp.', 'Am Sonntag war ich bei Oma.', 'Dort gab es Kuchen für vier.', 'Danach hörten wir Musik.'],
    en: ['That was a good tip.', 'On Sunday I saw grandma.', 'It was a long summer.', 'Then I went for a walk.'],
    at: 5,
    word: txt('PARK', 'PARK'),
  },
];

/** Gefundene Bilder zum Auslesen. */
export interface Found {
  id: string;
  name: Txt;
  image: ImageId;
  message: Txt;
}
export const FOUND: readonly Found[] = [
  { id: 'a', name: txt('Bild A', 'Picture A'), image: 'strand', message: txt('HALLO', 'HELLO') },
  { id: 'b', name: txt('Bild B', 'Picture B'), image: 'wiese', message: txt('UM 5 AM SEE', 'AT 5 BY THE LAKE') },
  { id: 'c', name: txt('Bild C', 'Picture C'), image: 'himmel', message: txt('Ente 27', 'Duck 27') },
  // Doppelt gesichert: versteckt und um 3 verschoben
  { id: 'd', name: txt('Bild D', 'Picture D'), image: 'strand', message: txt(caesar('KINO', SHIFT), caesar('CINEMA', SHIFT)) },
];
export const foundPixels = (f: Found, lang: 'de' | 'en'): number[] => embed(picture(f.image), messageBits(f.message[lang]), 1);

/** Nachricht für die Bitebenen: keine, kurz oder so lang, dass sie den halben Speicher füllt. */
export const FILLS = ['ohne', 'kurz', 'lang'] as const;
export type Fill = (typeof FILLS)[number];
const STORY = 'Treffen am alten Leuchtturm. Bring die Karte und eine Lampe mit. ';
/** Zeichen der langen Nachricht: 1 Bit je Farbwert, halbes Bild. */
export const LONG = 288;
export const fillText = (f: Fill): string => (f === 'ohne' ? '' : f === 'kurz' ? 'Treffen um 5' : STORY.repeat(Math.ceil(LONG / STORY.length)).slice(0, LONG - 1));
export function filled(id: ImageId, f: Fill): Pixels {
  const cover = picture(id);
  return f === 'ohne' ? cover : embed(cover, messageBits(fillText(f)), 1);
}
/** Nachricht im Vergleich der Verfahren. */
export const NOTE = 'TREFFEN UM 5';
export const NOTE_EN = 'MEET ME AT 5';
export const COVER: ImageId = 'strand';
