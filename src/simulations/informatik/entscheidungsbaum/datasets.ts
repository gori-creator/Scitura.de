/**
 * Mitgelieferte Beispieldaten. Die Eigenschaften der Tiere stimmen, alle
 * anderen Daten sind erfunden. Jeder Datensatz hat Trainings- und Testdaten.
 */
import type { LearnExample, LearnFeature } from '../../../sim-core/info';
import type { ImageKey } from './tiles';

export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });

export interface DataFeature extends LearnFeature {
  /** Frage ohne Fragezeichen; bei Messwerten der Name der Größe. */
  ask: Txt;
  /** Kurzer Name für Spalten und kleine Kästen. */
  short: Txt;
  unit?: string;
  /** Ein Buchstabe für sehr schmale Kästen (Messwerte). */
  sign?: Txt;
}
export interface DataItem extends LearnExample {
  name: Txt;
  image: ImageKey;
}
export interface DataClass {
  /** Name der Klasse. */
  one: Txt;
  /** Mehrzahl beim Zählen („4 Säugetiere“). */
  many: Txt;
  /** Einzahl beim Zählen, wenn sie anders heißt als die Klasse („1 Spam-Mail“). */
  single?: Txt;
}
export type DataId = 'tiere' | 'wetter' | 'post' | 'obst';
export interface DataSet {
  id: DataId;
  label: Txt;
  /** Was der Baum vorhersagen soll. */
  goal: Txt;
  classes: DataClass[];
  features: DataFeature[];
  train: DataItem[];
  test: DataItem[];
}

const yesno = (id: string, ask: Txt, short: Txt): DataFeature => ({ id, kind: 'yesno', ask, short });
const item = (id: string, de: string, en: string, label: number, x: number[], image: ImageKey): DataItem => ({ id, name: txt(de, en), label, x, image });

/* Merkmale: Federn, legt Eier, lebt viel im Wasser, kann fliegen, vier Beine */
const TIERE: DataSet = {
  id: 'tiere',
  label: txt('Tiere', 'Animals'),
  goal: txt('Säugetier, Vogel oder Fisch?', 'Mammal, bird or fish?'),
  classes: [
    { one: txt('Säugetier', 'mammal'), many: txt('Säugetiere', 'mammals') },
    { one: txt('Vogel', 'bird'), many: txt('Vögel', 'birds') },
    { one: txt('Fisch', 'fish'), many: txt('Fische', 'fish') },
  ],
  features: [
    yesno('federn', txt('Hat es Federn', 'Does it have feathers'), txt('Federn', 'feathers')),
    yesno('eier', txt('Legt es Eier', 'Does it lay eggs'), txt('legt Eier', 'lays eggs')),
    yesno('wasser', txt('Ist es viel im Wasser', 'Is it often in the water'), txt('Wasser', 'water')),
    yesno('fliegt', txt('Kann es fliegen', 'Can it fly'), txt('fliegt', 'flies')),
    yesno('beine', txt('Hat es vier Beine', 'Does it have four legs'), txt('4 Beine', '4 legs')),
  ],
  train: [
    item('hund', 'Hund', 'dog', 0, [0, 0, 0, 0, 1], 'hund'),
    item('spatz', 'Spatz', 'sparrow', 1, [1, 1, 0, 1, 0], 'spatz'),
    item('karpfen', 'Karpfen', 'carp', 2, [0, 1, 1, 0, 0], 'karpfen'),
    item('fledermaus', 'Fledermaus', 'bat', 0, [0, 0, 0, 1, 0], 'fledermaus'),
    item('pinguin', 'Pinguin', 'penguin', 1, [1, 1, 1, 0, 0], 'pinguin'),
    item('forelle', 'Forelle', 'trout', 2, [0, 1, 1, 0, 0], 'forelle'),
    item('delfin', 'Delfin', 'dolphin', 0, [0, 0, 1, 0, 0], 'delfin'),
    item('strauss', 'Strauß', 'ostrich', 1, [1, 1, 0, 0, 0], 'strauss'),
    item('goldfisch', 'Goldfisch', 'goldfish', 2, [0, 1, 1, 0, 0], 'goldfisch'),
    item('katze', 'Katze', 'cat', 0, [0, 0, 0, 0, 1], 'katze'),
    item('ente', 'Ente', 'duck', 1, [1, 1, 1, 1, 0], 'ente'),
    item('hecht', 'Hecht', 'pike', 2, [0, 1, 1, 0, 0], 'hecht'),
  ],
  test: [
    item('igel', 'Igel', 'hedgehog', 0, [0, 0, 0, 0, 1], 'igel'),
    item('amsel', 'Amsel', 'blackbird', 1, [1, 1, 0, 1, 0], 'amsel'),
    item('schnabeltier', 'Schnabeltier', 'platypus', 0, [0, 1, 1, 0, 1], 'schnabeltier'),
    item('lachs', 'Lachs', 'salmon', 2, [0, 1, 1, 0, 0], 'lachs'),
    item('guppy', 'Guppy', 'guppy', 2, [0, 0, 1, 0, 0], 'guppy'),
    item('wal', 'Blauwal', 'blue whale', 0, [0, 0, 1, 0, 0], 'wal'),
  ],
};

/* Merkmale: Temperatur in °C, Regen, starker Wind */
const day = (id: string, de: string, en: string, label: number, x: number[]): DataItem => item(id, de, en, label, x, label ? 'rad' : 'bus');
const WETTER: DataSet = {
  id: 'wetter',
  label: txt('Schulweg', 'Way to school'),
  goal: txt('Mit dem Bus oder mit dem Rad?', 'By bus or by bike?'),
  classes: [
    { one: txt('Bus', 'bus'), many: txt('Bustage', 'bus days'), single: txt('Bustag', 'bus day') },
    { one: txt('Rad', 'bike'), many: txt('Radtage', 'bike days'), single: txt('Radtag', 'bike day') },
  ],
  features: [
    { id: 'temp', kind: 'number', ask: txt('Temperatur', 'Temperature'), short: txt('Temp.', 'temp.'), unit: '°C', sign: txt('T', 'T') },
    yesno('regen', txt('Regnet es', 'Is it raining'), txt('Regen', 'rain')),
    yesno('wind', txt('Ist es sehr windig', 'Is it very windy'), txt('Wind', 'wind')),
  ],
  train: [
    day('t1', 'Tag 1', 'day 1', 0, [2, 0, 0]),
    day('t2', 'Tag 2', 'day 2', 1, [16, 0, 0]),
    day('t3', 'Tag 3', 'day 3', 0, [5, 1, 1]),
    day('t4', 'Tag 4', 'day 4', 0, [18, 1, 0]),
    day('t5', 'Tag 5', 'day 5', 1, [24, 0, 1]),
    day('t6', 'Tag 6', 'day 6', 0, [8, 0, 1]),
    day('t7', 'Tag 7', 'day 7', 1, [13, 0, 0]),
    day('t8', 'Tag 8', 'day 8', 0, [22, 1, 1]),
    day('t9', 'Tag 9', 'day 9', 1, [20, 0, 0]),
    day('t10', 'Tag 10', 'day 10', 0, [12, 0, 0]),
  ],
  test: [
    day('p1', 'Tag 11', 'day 11', 0, [4, 0, 0]),
    day('p2', 'Tag 12', 'day 12', 1, [19, 0, 0]),
    day('p3', 'Tag 13', 'day 13', 1, [11, 0, 0]),
    day('p4', 'Tag 14', 'day 14', 0, [15, 1, 0]),
    day('p5', 'Tag 15', 'day 15', 0, [21, 0, 1]),
    day('p6', 'Tag 16', 'day 16', 1, [23, 0, 0]),
  ],
};

/* Merkmale: Absender bekannt, verspricht Gewinn, enthält Link, drängt zur Eile */
const mail = (id: string, de: string, en: string, label: number, x: number[]): DataItem => item(id, de, en, label, x, label ? 'brief' : 'werbung');
const POST: DataSet = {
  id: 'post',
  label: txt('E-Mails', 'E-mails'),
  goal: txt('Spam oder erwünscht?', 'Spam or wanted?'),
  classes: [
    { one: txt('Spam', 'spam'), many: txt('Spam-Mails', 'spam mails'), single: txt('Spam-Mail', 'spam mail') },
    { one: txt('erwünscht', 'wanted'), many: txt('erwünschte Mails', 'wanted mails'), single: txt('erwünschte Mail', 'wanted mail') },
  ],
  features: [
    yesno('bekannt', txt('Ist der Absender bekannt', 'Is the sender known'), txt('bekannt', 'known')),
    yesno('gewinn', txt('Verspricht sie einen Gewinn', 'Does it promise a prize'), txt('Gewinn', 'prize')),
    yesno('link', txt('Enthält sie einen Link', 'Does it contain a link'), txt('Link', 'link')),
    yesno('eile', txt('Drängt sie zur Eile', 'Does it urge you to hurry'), txt('Eile', 'hurry')),
  ],
  train: [
    mail('m1', 'Mail 1', 'mail 1', 0, [0, 1, 1, 1]),
    mail('m2', 'Mail 2', 'mail 2', 1, [1, 0, 0, 0]),
    mail('m3', 'Mail 3', 'mail 3', 0, [0, 0, 1, 1]),
    mail('m4', 'Mail 4', 'mail 4', 1, [1, 0, 1, 0]),
    mail('m5', 'Mail 5', 'mail 5', 1, [0, 0, 1, 0]),
    mail('m6', 'Mail 6', 'mail 6', 0, [0, 1, 1, 0]),
    mail('m7', 'Mail 7', 'mail 7', 1, [1, 0, 1, 1]),
    mail('m8', 'Mail 8', 'mail 8', 0, [0, 1, 0, 1]),
    mail('m9', 'Mail 9', 'mail 9', 1, [0, 0, 0, 0]),
    mail('m10', 'Mail 10', 'mail 10', 0, [0, 0, 1, 1]),
    mail('m11', 'Mail 11', 'mail 11', 1, [1, 1, 0, 0]),
    mail('m12', 'Mail 12', 'mail 12', 0, [0, 1, 0, 0]),
  ],
  test: [
    mail('n1', 'Mail 13', 'mail 13', 0, [0, 1, 1, 1]),
    mail('n2', 'Mail 14', 'mail 14', 1, [1, 0, 1, 0]),
    mail('n3', 'Mail 15', 'mail 15', 1, [0, 0, 0, 1]),
    mail('n4', 'Mail 16', 'mail 16', 0, [0, 0, 1, 1]),
    mail('n5', 'Mail 17', 'mail 17', 0, [1, 1, 1, 1]),
    mail('n6', 'Mail 18', 'mail 18', 1, [0, 0, 1, 0]),
  ],
};

/* Breite und Höhe in mm; abwechselnd Apfel und Birne */
// prettier-ignore
const FRUIT_TRAIN: [number, number][] = [[75, 64], [64, 98], [68, 77], [63, 91], [81, 70], [67, 71], [70, 63], [71, 100], [75, 78], [59, 106], [87, 59], [61, 91], [88, 85], [72, 90], [66, 69], [73, 73], [81, 82], [74, 96], [75, 72], [64, 83], [76, 74], [71, 64], [77, 68], [73, 79], [75, 79], [70, 82], [84, 69], [75, 77], [71, 60], [67, 81], [84, 60], [69, 93], [82, 67], [58, 84], [85, 67], [71, 92], [80, 70], [69, 80], [69, 60], [74, 80]];
// prettier-ignore
const FRUIT_TEST: [number, number][] = [[71, 70], [68, 82], [80, 63], [68, 80], [77, 69], [77, 83], [83, 75], [67, 97], [84, 75], [69, 88], [79, 66], [67, 102], [85, 67], [65, 90], [77, 63], [67, 93], [73, 57], [70, 100], [68, 64], [72, 102], [75, 62], [65, 90], [78, 69], [67, 83], [73, 55], [67, 89], [75, 67], [68, 81], [86, 68], [56, 77], [73, 69], [68, 80], [80, 76], [64, 85], [74, 67], [76, 95], [75, 59], [71, 98], [75, 69], [65, 83]];
const fruit = (list: [number, number][], from: number): DataItem[] => list.map((x, i) => item(`o${from + i}`, `${i % 2 ? 'Birne' : 'Apfel'} ${from + i}`, `${i % 2 ? 'pear' : 'apple'} ${from + i}`, i % 2, x, i % 2 ? 'birne' : 'apfel'));
const OBST: DataSet = {
  id: 'obst',
  label: txt('Obst', 'Fruit'),
  goal: txt('Apfel oder Birne?', 'Apple or pear?'),
  classes: [
    { one: txt('Apfel', 'apple'), many: txt('Äpfel', 'apples') },
    { one: txt('Birne', 'pear'), many: txt('Birnen', 'pears') },
  ],
  features: [
    { id: 'breite', kind: 'number', ask: txt('Breite', 'Width'), short: txt('Breite', 'width'), unit: 'mm', sign: txt('B', 'W') },
    { id: 'hoehe', kind: 'number', ask: txt('Höhe', 'Height'), short: txt('Höhe', 'height'), unit: 'mm', sign: txt('H', 'H') },
  ],
  train: fruit(FRUIT_TRAIN, 1),
  test: fruit(FRUIT_TEST, 41),
};

export const DATASETS: readonly DataSet[] = [TIERE, WETTER, POST, OBST];
export const dataSet = (id: string): DataSet => DATASETS.find((d) => d.id === id) ?? TIERE;
